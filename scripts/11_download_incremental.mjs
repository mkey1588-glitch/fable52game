import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const MAX_FILES_PER_GAME = 400;
const MAX_BYTES_PER_GAME = 80 * 1024 * 1024; // 80 MB
const MAX_SOURCE_ONLY_FILES = 200;
const MAX_SOURCE_ONLY_BYTES = 25 * 1024 * 1024; // 25 MB

const ASSET_EXT_RE =
  /\.(?:js|mjs|cjs|css|wasm|glb|gltf|bin|png|jpe?g|webp|gif|svg|ico|mp3|ogg|wav|m4a|json|woff2?|ttf|otf|data|pck|hdr|exr|mp4|webm|glsl|vert|frag|obj|mtl|fbx|csv)(?:[?#][^"'`\s)]*)?$/i;

function isAntiBotResponse(status, text, finalUrl = "") {
  const lower = (text || "").slice(0, 8000).toLowerCase();
  if (
    lower.includes("cf-turnstile") ||
    lower.includes("challenges.cloudflare.com") ||
    lower.includes("just a moment...") ||
    lower.includes("attention required! | cloudflare") ||
    lower.includes("verify you are human") ||
    lower.includes("checking your browser before accessing")
  ) {
    return "blocked_antibot";
  }
  if ((status === 401 || status === 403 || status === 503) && (lower.includes("cloudflare") || lower.includes("captcha"))) {
    return "blocked_antibot";
  }
  if ((status === 401 || status === 403) && /claude\.ai/i.test(finalUrl)) {
    return "blocked_antibot";
  }
  if (/accounts\.google|login|sign in to claude/i.test(lower) && /claude\.ai/i.test(finalUrl) && lower.length < 30000) {
    return "auth_gated";
  }
  return null;
}

async function fetchBytesWithRetry(url, timeoutMs = 15000, retries = 2) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": UA,
          Accept: "*/*",
          "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8",
        },
      });
      if (!res.ok && res.status >= 500 && attempt < retries) {
        clearTimeout(timer);
        await new Promise((r) => setTimeout(r, 600 * attempt));
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      clearTimeout(timer);
      return { ok: res.ok, status: res.status, url: res.url || url, headers: res.headers, buf };
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < retries) await new Promise((r) => setTimeout(r, 600 * attempt));
    }
  }
  throw lastErr;
}

function runWithTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout after ${ms}ms (${label})`)), ms)),
  ]);
}

function cleanRef(raw) {
  if (!raw) return null;
  let s = raw.trim().replace(/^['"]|['"]$/g, "");
  if (
    !s ||
    s.startsWith("data:") ||
    s.startsWith("blob:") ||
    s.startsWith("javascript:") ||
    s.startsWith("mailto:") ||
    s.startsWith("#") ||
    s.includes("${") ||
    s.length > 500
  ) {
    return null;
  }
  return s;
}

function extractCssRefs(cssText) {
  const refs = new Set();
  for (const m of cssText.matchAll(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/gi)) {
    const c = cleanRef(m[2]);
    if (c) refs.add(c);
  }
  for (const m of cssText.matchAll(/@import\s+(?:url\()?(['"])([^'"]+)\1\)?/gi)) {
    const c = cleanRef(m[2]);
    if (c) refs.add(c);
  }
  return [...refs];
}

function extractJsRefs(jsText) {
  const refs = new Set();
  for (const m of jsText.matchAll(/\bimport\s*(?:[\w*{}\s,$]+?\s+from\s*)?(['"])([^'"]+)\1/g)) {
    const c = cleanRef(m[2]);
    if (c && (c.startsWith(".") || c.startsWith("/") || c.startsWith("http"))) refs.add(c);
  }
  for (const m of jsText.matchAll(/\bimport\s*\(\s*(['"])([^'"]+)\1\s*\)/g)) {
    const c = cleanRef(m[2]);
    if (c && (c.startsWith(".") || c.startsWith("/") || c.startsWith("http"))) refs.add(c);
  }
  for (const m of jsText.matchAll(/(['"`])((?:\.\.?\/|\/|assets\/|_next\/static\/|static\/|models\/|textures\/|audio\/|sounds\/|images\/|img\/|fonts\/|data\/|wasm\/)[^'"`\s\\<>]{1,220})\1/g)) {
    if (ASSET_EXT_RE.test(m[2])) {
      const c = cleanRef(m[2]);
      if (c) refs.add(c);
    }
  }
  for (const m of jsText.matchAll(/(['"])([A-Za-z0-9_.\-/]{1,160}\.(?:wasm|glb|gltf|bin|pck|data|json|png|jpg|jpeg|webp|mp3|ogg|wav|css|mjs))\1/gi)) {
    const c = cleanRef(m[2]);
    if (c && !c.includes("node_modules") && !c.startsWith("http://") && !c.startsWith("https://")) {
      refs.add(c);
    }
  }
  return [...refs];
}

function extractHtmlRefs(html, currentUrl) {
  const $ = cheerio.load(html);
  const refs = new Set();
  let baseHref = null;
  const baseEl = $("base[href]").first().attr("href");
  if (baseEl) {
    try {
      baseHref = new URL(baseEl, currentUrl).href;
    } catch {}
  }
  const add = (val) => {
    const c = cleanRef(val);
    if (c) refs.add(c);
  };
  $("script[src]").each((_, el) => add($(el).attr("src")));
  $("link[href]").each((_, el) => {
    const rel = ($(el).attr("rel") || "").toLowerCase();
    if (rel.includes("stylesheet") || rel.includes("modulepreload") || rel.includes("preload") || rel.includes("icon") || rel.includes("manifest") || !rel) {
      add($(el).attr("href"));
    }
  });
  $("img[src], source[src], audio[src], video[src], track[src], embed[src], iframe[src]").each((_, el) => add($(el).attr("src")));
  $("[srcset]").each((_, el) => {
    for (const part of ($(el).attr("srcset") || "").split(",")) {
      add(part.trim().split(/\s+/)[0]);
    }
  });
  $("script[type='importmap']").each((_, el) => {
    try {
      const json = JSON.parse($(el).html() || "{}");
      for (const v of Object.values(json.imports || {})) add(v);
      for (const scope of Object.values(json.scopes || {})) {
        for (const v of Object.values(scope || {})) add(v);
      }
    } catch {}
  });
  $("script:not([src])").each((_, el) => {
    const t = $(el).html();
    if (t) for (const r of extractJsRefs(t)) refs.add(r);
  });
  $("style").each((_, el) => {
    const css = $(el).html() || "";
    for (const r of extractCssRefs(css)) refs.add(r);
  });
  return { refs: [...refs], baseHref };
}

function detectExternalAndBackendDeps(codeSamples, selfOrigin = null) {
  const cdnSet = new Set();
  const backend = new Set();
  const combined = codeSamples.join("\n");
  for (const m of combined.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})(?:\/[^"'`\s<>)]*)?/gi)) {
    try {
      const u = new URL(m[0]);
      if (selfOrigin && u.origin === selfOrigin) continue;
      if (/cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh|skypack\.dev|threejs\.org|fonts\.googleapis\.com|fonts\.gstatic\.com|ajax\.googleapis\.com|cdn\.tailwindcss\.com|mediapipe/i.test(u.hostname)) {
        cdnSet.add(u.origin);
      }
    } catch {}
  }
  if (/\bnew\s+WebSocket\s*\(|\bsocket\.io\b|wss?:\/\//i.test(combined)) backend.add("WebSocket / Realtime Multiplayer");
  if (/\bRTCPeerConnection\b|\bPeer\s*\(|peerjs/i.test(combined)) backend.add("WebRTC / P2P");
  if (/navigator\.mediaDevices\.getUserMedia|getUserMedia\s*\(/i.test(combined)) backend.add("Camera / Microphone (getUserMedia)");
  if (/api\.open-meteo|openstreetmap|overpass-api|nominatim|nasa\.gov|tiles\./i.test(combined)) backend.add("External Public Data / Map API");
  return { externalCdnDeps: [...cdnSet], detectedBackendDeps: [...backend] };
}

function mapUrlToLocalRelPath(resolvedUrl, finalOrigin, baseDir) {
  if (resolvedUrl.origin !== finalOrigin) return null;
  const pathname = decodeURIComponent(resolvedUrl.pathname);
  if (pathname.includes("..")) return null;
  let rel = pathname.startsWith(baseDir)
    ? pathname.slice(baseDir.length).replace(/^\/+/, "")
    : path.posix.join("__origin__", pathname.replace(/^\/+/, ""));
  if (!rel || rel.endsWith("/")) return null;
  const cleanRel = rel.split("/").filter((s) => s && s !== "." && s !== "..").join("/");
  return cleanRel || null;
}

function parseGitHubUrl(raw) {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.hostname.toLowerCase() !== "github.com") return null;
    const parts = u.pathname.replace(/^\/+|\/+$/g, "").split("/");
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, "");
    if (parts[2] === "blob" && parts.length >= 5) {
      return { kind: "blob", owner, repo, ref: parts[3], filePath: parts.slice(4).join("/") };
    }
    if (parts[2] === "tree" && parts.length >= 4) {
      return { kind: "repo", owner, repo, ref: parts[3], subpath: parts.slice(4).join("/") };
    }
    return { kind: "repo", owner, repo, ref: "HEAD", subpath: "" };
  } catch {
    return null;
  }
}

async function listFilesWalk(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...(await listFilesWalk(full, base)));
    } else if (ent.isFile()) {
      const st = await fsp.stat(full);
      out.push({ rel: path.relative(base, full).split(path.sep).join("/"), abs: full, bytes: st.size });
    }
  }
  return out;
}

function isUnbuiltDevIndex(html) {
  return /src=["']\/?(?:\.\/)?src\/(?:main|index|app)\.(?:tsx|jsx|ts)["']/i.test(html);
}

async function downloadGitHubRepo(game, gh, gameDir, origUrl) {
  const tarUrl = `https://codeload.github.com/${gh.owner}/${gh.repo}/tar.gz/${gh.ref === "HEAD" ? "HEAD" : encodeURIComponent(gh.ref)}`;
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "fable52-gh-"));
  const tarFile = path.join(tmpDir, "repo.tar.gz");
  try {
    const res = await fetchBytesWithRetry(tarUrl, 25000, 2);
    if (!res.ok) {
      return {
        slug: game.slug,
        hostingType: "author-hosted",
        status: "unreachable",
        externalUrl: origUrl,
        finalUrl: tarUrl,
        baseDir: "/",
        entryFile: null,
        fileCount: 0,
        totalBytes: 0,
        files: [],
        externalCdnDeps: [],
        detectedBackendDeps: [],
        notes: `GitHub archive HTTP ${res.status} (${gh.owner}/${gh.repo})`,
      };
    }
    const buf = res.buf;
    await fsp.writeFile(tarFile, buf);
    const extractDir = path.join(tmpDir, "src");
    await fsp.mkdir(extractDir, { recursive: true });
    execFileSync("tar", ["-xzf", tarFile, "-C", extractDir, "--strip-components=1"], { timeout: 25000 });

    const rootSub = gh.subpath ? path.join(extractDir, gh.subpath) : extractDir;
    const inspectRoot = fs.existsSync(rootSub) && fs.statSync(rootSub).isDirectory() ? rootSub : extractDir;

    let copyRoot = null;
    let status = null;
    let entryFile = "index.html";
    let notes = "";

    const rootIndex = path.join(inspectRoot, "index.html");
    const rootHtmlExists = fs.existsSync(rootIndex);
    const rootIndexContent = rootHtmlExists ? await fsp.readFile(rootIndex, "utf8").catch(() => "") : "";

    // Check prebuilt dist/build/docs subdirectories first if root index is missing or unbuilt TS/JSX
    const prebuiltCandidates = ["dist", "build", "docs", "public", "out"];
    if (rootHtmlExists && !isUnbuiltDevIndex(rootIndexContent)) {
      copyRoot = inspectRoot;
    } else {
      for (const cand of prebuiltCandidates) {
        const ci = path.join(inspectRoot, cand, "index.html");
        if (fs.existsSync(ci)) {
          const cc = await fsp.readFile(ci, "utf8").catch(() => "");
          if (!isUnbuiltDevIndex(cc)) {
            copyRoot = path.join(inspectRoot, cand);
            notes = `Mirrored prebuilt '${cand}/' from GitHub ${gh.owner}/${gh.repo}`;
            break;
          }
        }
      }
    }

    // Single non-index .html fallback (e.g. crimson-loong.html or game.html)
    let promoteHtml = null;
    if (!copyRoot) {
      const topEntries = await fsp.readdir(inspectRoot, { withFileTypes: true });
      const topHtmls = topEntries.filter((e) => e.isFile() && /\.html?$/i.test(e.name) && e.name !== "index.html");
      if (topHtmls.length >= 1) {
        const chosen = topHtmls.find((h) => !isUnbuiltDevIndex(fs.readFileSync(path.join(inspectRoot, h.name), "utf8")));
        if (chosen) {
          copyRoot = inspectRoot;
          promoteHtml = chosen.name;
          notes = `Mirrored GitHub ${gh.owner}/${gh.repo} (${chosen.name} -> index.html)`;
        }
      }
    }

    if (!copyRoot) {
      // Check nested demo folders (e.g. demo/index.html) or mark as source_only_unbuilt
      const allFiles = await listFilesWalk(inspectRoot);
      const nestedHtml = allFiles.find((f) => f.rel.endsWith("index.html") && !isUnbuiltDevIndex(fs.readFileSync(f.abs, "utf8")));
      if (nestedHtml) {
        copyRoot = path.dirname(nestedHtml.abs);
        notes = `Mirrored subfolder '${path.dirname(nestedHtml.rel)}' from GitHub ${gh.owner}/${gh.repo}`;
      } else {
        copyRoot = inspectRoot;
        status = "source_only_unbuilt";
        entryFile = null;
        notes = `GitHub source repository mirrored (${gh.owner}/${gh.repo}; unbuilt app or offline script)`;
      }
    }

    const filesToCopy = await listFilesWalk(copyRoot);
    const maxF = status === "source_only_unbuilt" ? MAX_SOURCE_ONLY_FILES : MAX_FILES_PER_GAME;
    const maxB = status === "source_only_unbuilt" ? MAX_SOURCE_ONLY_BYTES : MAX_BYTES_PER_GAME;

    await fsp.mkdir(gameDir, { recursive: true });
    const saved = [];
    let totalBytes = 0;
    const codeSamples = [];

    for (const f of filesToCopy) {
      if (saved.length >= maxF || totalBytes + f.bytes > maxB) break;
      const dest = path.join(gameDir, f.rel);
      await fsp.mkdir(path.dirname(dest), { recursive: true });
      await fsp.copyFile(f.abs, dest);
      saved.push(f.rel);
      totalBytes += f.bytes;
      if (codeSamples.length < 15 && /\.(html?|js|mjs|ts|tsx|jsx|css)$/i.test(f.rel) && f.bytes < 600000) {
        codeSamples.push(await fsp.readFile(f.abs, "utf8").catch(() => ""));
      }
    }

    if (promoteHtml && fs.existsSync(path.join(gameDir, promoteHtml))) {
      await fsp.copyFile(path.join(gameDir, promoteHtml), path.join(gameDir, "index.html"));
      if (!saved.includes("index.html")) saved.push("index.html");
    }

    if (!status) {
      status = saved.length === 1 ? "downloaded_single_file" : "downloaded_multifile";
      if (!notes) notes = `Mirrored ${saved.length} file(s) from GitHub ${gh.owner}/${gh.repo}`;
    }

    const deps = detectExternalAndBackendDeps(codeSamples);
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status,
      externalUrl: origUrl,
      finalUrl: `https://github.com/${gh.owner}/${gh.repo}`,
      baseDir: "/",
      entryFile,
      fileCount: saved.length,
      totalBytes,
      files: saved,
      ...deps,
      notes,
    };
  } catch (err) {
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: "unreachable",
      externalUrl: origUrl,
      finalUrl: tarUrl,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: `GitHub mirror error: ${err.message}`,
    };
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function downloadWebEntry(game, gameDir) {
  let entryUrl = game.externalUrl;
  if (!entryUrl) {
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: "unreachable",
      externalUrl: null,
      finalUrl: null,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: "No externalUrl recorded",
    };
  }

  // Handle direct GitHub repository or blob links
  const gh = parseGitHubUrl(entryUrl);
  if (gh && gh.kind === "repo") {
    return await downloadGitHubRepo(game, gh, gameDir, entryUrl);
  }
  if (gh && gh.kind === "blob") {
    entryUrl = `https://raw.githubusercontent.com/${gh.owner}/${gh.repo}/${gh.ref}/${gh.filePath}`;
  }

  let res;
  try {
    res = await fetchBytesWithRetry(entryUrl, 15000, 2);
  } catch (err) {
    if (game.sourceRepoUrl) {
      const ghFb = parseGitHubUrl(game.sourceRepoUrl);
      if (ghFb && ghFb.kind === "repo") return await downloadGitHubRepo(game, ghFb, gameDir, entryUrl);
    }
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: "unreachable",
      externalUrl: game.externalUrl,
      finalUrl: entryUrl,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: `Fetch error: ${err.message}`,
    };
  }

  const finalUrl = res.url || entryUrl;
  const buf = res.buf;
  const htmlText = buf.toString("utf8");

  const gateStatus = isAntiBotResponse(res.status, htmlText, finalUrl);
  if (gateStatus) {
    if (game.sourceRepoUrl) {
      const ghFb = parseGitHubUrl(game.sourceRepoUrl);
      if (ghFb && ghFb.kind === "repo") return await downloadGitHubRepo(game, ghFb, gameDir, game.externalUrl);
    }
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: gateStatus,
      externalUrl: game.externalUrl,
      finalUrl,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: `Blocked by anti-bot / auth gate (HTTP ${res.status})`,
    };
  }

  if (!res.ok) {
    if (game.sourceRepoUrl) {
      const ghFb = parseGitHubUrl(game.sourceRepoUrl);
      if (ghFb && ghFb.kind === "repo") return await downloadGitHubRepo(game, ghFb, gameDir, game.externalUrl);
    }
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: "unreachable",
      externalUrl: game.externalUrl,
      finalUrl,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: `HTTP ${res.status} from ${finalUrl}`,
    };
  }

  const parsedFinal = new URL(finalUrl);
  const finalOrigin = parsedFinal.origin;

  await fsp.mkdir(gameDir, { recursive: true });
  await fsp.writeFile(path.join(gameDir, "index.html"), buf);

  const { refs: initialRefs, baseHref } = extractHtmlRefs(htmlText, finalUrl);
  const effectiveBaseUrl = baseHref || finalUrl;
  const baseDir = new URL(".", effectiveBaseUrl).pathname;

  const savedFiles = new Set(["index.html"]);
  const visitedUrls = new Set([finalUrl]);
  const failedAssets = [];
  const codeSamples = [htmlText.slice(0, 500000)];
  let totalBytes = buf.length;

  const queue = [];
  const enqueueRefs = (refs, fromUrl) => {
    for (const ref of refs) {
      try {
        const resolved = new URL(ref, fromUrl);
        resolved.hash = "";
        if (resolved.origin !== finalOrigin) continue;
        if (visitedUrls.has(resolved.href)) continue;
        const relPath = mapUrlToLocalRelPath(resolved, finalOrigin, baseDir);
        if (!relPath) continue;
        visitedUrls.add(resolved.href);
        queue.push({ url: resolved.href, relPath });
      } catch {}
    }
  };
  enqueueRefs(initialRefs, effectiveBaseUrl);

  let hitCap = false;
  while (queue.length > 0) {
    if (savedFiles.size >= MAX_FILES_PER_GAME || totalBytes >= MAX_BYTES_PER_GAME) {
      hitCap = true;
      break;
    }
    const item = queue.shift();
    try {
      const aRes = await fetchBytesWithRetry(item.url, 12000, 2);
      if (!aRes.ok) {
        failedAssets.push({ url: item.url, status: aRes.status });
        continue;
      }
      const aBuf = aRes.buf;
      if (totalBytes + aBuf.length > MAX_BYTES_PER_GAME) {
        hitCap = true;
        break;
      }
      const destPath = path.join(gameDir, item.relPath);
      await fsp.mkdir(path.dirname(destPath), { recursive: true });
      await fsp.writeFile(destPath, aBuf);
      savedFiles.add(item.relPath);
      totalBytes += aBuf.length;

      const lower = item.relPath.toLowerCase();
      const ct = (aRes.headers.get("content-type") || "").toLowerCase();
      if ((lower.endsWith(".css") || ct.includes("text/css")) && aBuf.length < 1500000) {
        enqueueRefs(extractCssRefs(aBuf.toString("utf8")), item.url);
      } else if ((lower.endsWith(".js") || lower.endsWith(".mjs") || lower.endsWith(".cjs") || ct.includes("javascript")) && aBuf.length < 2500000) {
        const js = aBuf.toString("utf8");
        if (codeSamples.length < 15) codeSamples.push(js.slice(0, 300000));
        if (!/three(?:\.module)?\.min\.js|THREE\.REVISION/i.test(js.slice(0, 400))) {
          enqueueRefs(extractJsRefs(js), item.url);
        }
      } else if (lower.endsWith(".gltf") && aBuf.length < 5000000) {
        try {
          const gltf = JSON.parse(aBuf.toString("utf8"));
          const uris = [...(gltf.buffers || []).map((b) => b.uri), ...(gltf.images || []).map((im) => im.uri)].filter(
            (u) => u && !u.startsWith("data:")
          );
          enqueueRefs(uris, item.url);
        } catch {}
      }
    } catch (err) {
      failedAssets.push({ url: item.url, error: err.message });
    }
  }

  const deps = detectExternalAndBackendDeps(codeSamples, finalOrigin);
  const status =
    savedFiles.size === 1 && failedAssets.length === 0
      ? "downloaded_single_file"
      : failedAssets.length > 0 || hitCap
        ? "partial_assets"
        : "downloaded_multifile";

  return {
    slug: game.slug,
    hostingType: "author-hosted",
    status,
    externalUrl: game.externalUrl,
    finalUrl,
    baseDir,
    entryFile: "index.html",
    fileCount: savedFiles.size,
    totalBytes,
    files: [...savedFiles],
    failedAssets: failedAssets.slice(0, 30),
    ...deps,
    notes:
      failedAssets.length > 0
        ? `Downloaded ${savedFiles.size} files; ${failedAssets.length} asset refs returned non-200`
        : `Mirrored ${savedFiles.size} file(s) from ${parsedFinal.hostname}`,
  };
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let idx = 0;
  async function runOne() {
    while (true) {
      const i = idx++;
      if (i >= items.length) break;
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, runOne));
  return results;
}

async function main() {
  const catalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  const manifest = JSON.parse(await fsp.readFile(path.join(ROOT, "data/download-manifest.v1-112.backup.json"), "utf8"));
  const existingMap = new Map((manifest.entries || []).map((e) => [e.slug, e]));

  const todo = catalog.games.filter((g) => !existingMap.has(g.slug));
  console.log(`Downloading ${todo.length} incremental FableList works (concurrency 10, 45s per-item cap)...`);

  let done = 0;
  const newEntries = await runPool(todo, 10, async (game) => {
    const gameDir = path.join(ROOT, "games", game.slug);
    let rec;
    try {
      rec = await runWithTimeout(downloadWebEntry(game, gameDir), 45000, game.slug);
    } catch (err) {
      rec = {
        slug: game.slug,
        hostingType: "author-hosted",
        status: "unreachable",
        externalUrl: game.externalUrl,
        finalUrl: game.externalUrl,
        baseDir: "/",
        entryFile: fs.existsSync(path.join(gameDir, "index.html")) ? "index.html" : null,
        fileCount: fs.existsSync(path.join(gameDir, "index.html")) ? 1 : 0,
        totalBytes: 0,
        files: fs.existsSync(path.join(gameDir, "index.html")) ? ["index.html"] : [],
        externalCdnDeps: [],
        detectedBackendDeps: [],
        notes: err.message,
      };
    }
    done++;
    if (done % 15 === 0 || done === todo.length) {
      console.log(`  [${done}/${todo.length}] ${game.slug} -> ${rec.status} (${rec.fileCount} files)`);
    }
    return rec;
  });

  const mergedEntries = catalog.games.map((g) => existingMap.get(g.slug) || newEntries.find((n) => n.slug === g.slug));
  const byStatus = {};
  const newByStatus = {};
  let totalFiles = 0;
  let totalBytes = 0;
  for (const e of mergedEntries) {
    byStatus[e.status] = (byStatus[e.status] || 0) + 1;
    totalFiles += e.fileCount || 0;
    totalBytes += e.totalBytes || 0;
  }
  for (const e of newEntries) {
    newByStatus[e.status] = (newByStatus[e.status] || 0) + 1;
  }

  const out = {
    downloadedAt: new Date().toISOString(),
    totalGames: mergedEntries.length,
    byStatus,
    incrementalByStatus: newByStatus,
    totalFiles,
    totalBytes,
    entries: mergedEntries,
  };
  await fsp.writeFile(path.join(ROOT, "data/download-manifest.json"), JSON.stringify(out, null, 2));
  console.log("\nIncremental download breakdown:", newByStatus);
  console.log("Unified download manifest breakdown:", byStatus, `Total=${totalFiles} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error("FATAL in 11_download_incremental:", err);
  process.exit(1);
});
