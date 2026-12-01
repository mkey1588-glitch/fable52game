import fs from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const BASE = "https://aiarcade.games";
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const MAX_FILES_PER_GAME = 400;
const MAX_BYTES_PER_GAME = 80 * 1024 * 1024; // 80 MB

const ASSET_EXT_RE =
  /\.(?:js|mjs|cjs|css|wasm|glb|gltf|bin|png|jpe?g|webp|gif|svg|ico|mp3|ogg|wav|m4a|json|woff2?|ttf|otf|data|pck|hdr|exr|mp4|webm|glsl|vert|frag|obj|mtl|fbx|csv)(?:[?#][^"'`\s)]*)?$/i;

function isAntiBotResponse(status, text) {
  const lower = (text || "").slice(0, 6000).toLowerCase();
  const hasTurnstile =
    lower.includes("cf-turnstile") ||
    lower.includes("challenges.cloudflare.com") ||
    lower.includes("just a moment...") ||
    lower.includes("attention required! | cloudflare") ||
    lower.includes("verify you are human") ||
    lower.includes("checking your browser before accessing");
  if (hasTurnstile) return true;
  if ((status === 403 || status === 503) && (lower.includes("cloudflare") || lower.includes("captcha"))) {
    return true;
  }
  return false;
}

async function fetchWithRetry(url, timeoutMs = 20000, retries = 2) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(url, {
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": UA,
          "Accept": "*/*",
          "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8",
        },
      });
      clearTimeout(timer);
      if (!res.ok && res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 700 * attempt));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 700 * attempt));
      }
    }
  }
  throw lastErr;
}

function mapUrlToLocalRelPath(resolvedUrl, finalOrigin, baseDir) {
  if (resolvedUrl.origin !== finalOrigin) return null;
  let pathname = decodeURIComponent(resolvedUrl.pathname);
  if (pathname.includes("..")) return null;
  let rel;
  if (pathname.startsWith(baseDir)) {
    rel = pathname.slice(baseDir.length).replace(/^\/+/, "");
  } else {
    rel = path.posix.join("__origin__", pathname.replace(/^\/+/, ""));
  }
  if (!rel || rel.endsWith("/")) return null;
  // Prevent illegal filenames on macOS / path length overflows
  const cleanRel = rel
    .split("/")
    .filter((seg) => seg && seg !== "." && seg !== "..")
    .join("/");
  return cleanRel || null;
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
    if (
      rel.includes("stylesheet") ||
      rel.includes("modulepreload") ||
      rel.includes("preload") ||
      rel.includes("icon") ||
      rel.includes("manifest") ||
      !rel
    ) {
      add($(el).attr("href"));
    }
  });
  $("img[src], source[src], audio[src], video[src], track[src], embed[src], iframe[src]").each(
    (_, el) => add($(el).attr("src"))
  );
  $("[srcset]").each((_, el) => {
    const ss = $(el).attr("srcset") || "";
    for (const part of ss.split(",")) {
      const token = part.trim().split(/\s+/)[0];
      add(token);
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

  // Inline scripts & styles
  const inlineJs = [];
  $("script:not([src])").each((_, el) => {
    const t = $(el).html();
    if (t) inlineJs.push(t);
  });
  for (const js of inlineJs) {
    for (const r of extractJsRefs(js)) refs.add(r);
  }
  $("style").each((_, el) => {
    const css = $(el).html() || "";
    for (const r of extractCssRefs(css)) refs.add(r);
  });

  return { refs: [...refs], baseHref };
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
  // ES module static & dynamic imports
  for (const m of jsText.matchAll(/\bimport\s*(?:[\w*{}\s,$]+?\s+from\s*)?(['"])([^'"]+)\1/g)) {
    const c = cleanRef(m[2]);
    if (c && (c.startsWith(".") || c.startsWith("/") || c.startsWith("http"))) refs.add(c);
  }
  for (const m of jsText.matchAll(/\bimport\s*\(\s*(['"])([^'"]+)\1\s*\)/g)) {
    const c = cleanRef(m[2]);
    if (c && (c.startsWith(".") || c.startsWith("/") || c.startsWith("http"))) refs.add(c);
  }
  // Vite / Next / generic asset string literals matching asset extensions
  for (const m of jsText.matchAll(/(['"`])((?:\.\.?\/|\/|assets\/|_next\/static\/|static\/|models\/|textures\/|audio\/|sounds\/|images\/|img\/|fonts\/|data\/|wasm\/)[^'"`\s\\<>]{1,220})\1/g)) {
    const val = m[2];
    if (ASSET_EXT_RE.test(val)) {
      const c = cleanRef(val);
      if (c) refs.add(c);
    }
  }
  // Relative filenames with asset extensions like "game.wasm", "scene.glb"
  for (const m of jsText.matchAll(/(['"])([A-Za-z0-9_.\-/]{1,160}\.(?:wasm|glb|gltf|bin|pck|data|json|png|jpg|jpeg|webp|mp3|ogg|wav|css|mjs))\1/gi)) {
    const c = cleanRef(m[2]);
    if (c && !c.includes("node_modules") && !c.startsWith("http://") && !c.startsWith("https://")) {
      refs.add(c);
    }
  }
  return [...refs];
}

function detectExternalAndBackendDeps(codeSamples, selfOrigin = null) {
  const cdnSet = new Set();
  const backend = new Set();
  const combined = codeSamples.join("\n");

  for (const m of combined.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})(?:\/[^"'`\s<>)]*)?/gi)) {
    try {
      const u = new URL(m[0]);
      if (selfOrigin && u.origin === selfOrigin) continue;
      if (
        /cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh|skypack\.dev|threejs\.org|fonts\.googleapis\.com|fonts\.gstatic\.com|ajax\.googleapis\.com|cdn\.tailwindcss\.com|mediapipe/i.test(
          u.hostname
        )
      ) {
        cdnSet.add(u.origin);
      }
    } catch {}
  }

  if (/\bnew\s+WebSocket\s*\(|\bsocket\.io\b|wss?:\/\//i.test(combined)) {
    backend.add("WebSocket / Realtime Multiplayer");
  }
  if (/\bRTCPeerConnection\b|\bPeer\s*\(|peerjs/i.test(combined)) {
    backend.add("WebRTC / P2P");
  }
  if (/navigator\.mediaDevices\.getUserMedia|getUserMedia\s*\(/i.test(combined)) {
    backend.add("Camera / Microphone (getUserMedia)");
  }
  if (/api\.open-meteo|openstreetmap|overpass-api|nominatim|nasa\.gov|tiles\./i.test(combined)) {
    backend.add("External Public Data / Map API");
  }

  return {
    externalCdnDeps: [...cdnSet],
    detectedBackendDeps: [...backend],
  };
}

async function downloadSelfHosted(game, gameDir) {
  const url = `${BASE}/api/sandbox/${game.slug}?download=1`;
  let res = await fetchWithRetry(url, 25000, 3);
  if (!res.ok) {
    res = await fetchWithRetry(`${BASE}/api/sandbox/${game.slug}?raw=1`, 25000, 2);
  }
  if (!res.ok) {
    return {
      slug: game.slug,
      hostingType: "self-hosted",
      status: "unreachable",
      externalUrl: null,
      finalUrl: url,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: `HTTP ${res.status} fetching sandbox HTML`,
    };
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const html = buf.toString("utf8");
  if (!html.trim()) {
    return {
      slug: game.slug,
      hostingType: "self-hosted",
      status: "unreachable",
      externalUrl: null,
      finalUrl: url,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: "Empty response body from sandbox",
    };
  }

  await fs.mkdir(gameDir, { recursive: true });
  await fs.writeFile(path.join(gameDir, "index.html"), buf);
  const deps = detectExternalAndBackendDeps([html]);

  return {
    slug: game.slug,
    hostingType: "self-hosted",
    status: "downloaded_single_file",
    externalUrl: null,
    finalUrl: url,
    baseDir: "/",
    entryFile: "index.html",
    fileCount: 1,
    totalBytes: buf.length,
    files: ["index.html"],
    ...deps,
    notes: "Single-file HTML downloaded from aiarcade.games sandbox",
  };
}

async function downloadAuthorHosted(game, gameDir) {
  const entryUrl = game.externalUrl;
  let res;
  try {
    res = await fetchWithRetry(entryUrl, 20000, 2);
  } catch (err) {
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: "unreachable",
      externalUrl: entryUrl,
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
  const parsedFinal = new URL(finalUrl);
  const finalOrigin = parsedFinal.origin;
  const buf = Buffer.from(await res.arrayBuffer());
  const htmlText = buf.toString("utf8");

  if (isAntiBotResponse(res.status, htmlText)) {
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: "blocked_antibot",
      externalUrl: entryUrl,
      finalUrl,
      baseDir: "/",
      entryFile: null,
      fileCount: 0,
      totalBytes: 0,
      files: [],
      externalCdnDeps: [],
      detectedBackendDeps: [],
      notes: `Anti-bot or CAPTCHA challenge detected (HTTP ${res.status})`,
    };
  }

  if (!res.ok) {
    return {
      slug: game.slug,
      hostingType: "author-hosted",
      status: "unreachable",
      externalUrl: entryUrl,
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

  await fs.mkdir(gameDir, { recursive: true });
  await fs.writeFile(path.join(gameDir, "index.html"), buf);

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
      const aRes = await fetchWithRetry(item.url, 15000, 2);
      if (!aRes.ok) {
        failedAssets.push({ url: item.url, status: aRes.status });
        continue;
      }
      const aBuf = Buffer.from(await aRes.arrayBuffer());
      if (totalBytes + aBuf.length > MAX_BYTES_PER_GAME) {
        hitCap = true;
        break;
      }
      const destPath = path.join(gameDir, item.relPath);
      await fs.mkdir(path.dirname(destPath), { recursive: true });
      await fs.writeFile(destPath, aBuf);
      savedFiles.add(item.relPath);
      totalBytes += aBuf.length;

      const lower = item.relPath.toLowerCase();
      const ct = (aRes.headers.get("content-type") || "").toLowerCase();
      if (lower.endsWith(".css") || ct.includes("text/css")) {
        const css = aBuf.toString("utf8");
        enqueueRefs(extractCssRefs(css), item.url);
      } else if (
        lower.endsWith(".js") ||
        lower.endsWith(".mjs") ||
        lower.endsWith(".cjs") ||
        ct.includes("javascript")
      ) {
        const js = aBuf.toString("utf8");
        if (codeSamples.length < 15) codeSamples.push(js.slice(0, 300000));
        enqueueRefs(extractJsRefs(js), item.url);
      } else if (lower.endsWith(".gltf")) {
        try {
          const gltf = JSON.parse(aBuf.toString("utf8"));
          const uris = [
            ...(gltf.buffers || []).map((b) => b.uri),
            ...(gltf.images || []).map((img) => img.uri),
          ].filter((u) => u && !u.startsWith("data:"));
          enqueueRefs(uris, item.url);
        } catch {}
      }
    } catch (err) {
      failedAssets.push({ url: item.url, error: err.message });
    }
  }

  const deps = detectExternalAndBackendDeps(codeSamples, finalOrigin);
  let status;
  if (savedFiles.size === 1 && failedAssets.length === 0) {
    status = "downloaded_single_file";
  } else if (failedAssets.length > 0 || hitCap) {
    status = "partial_assets";
  } else {
    status = "downloaded_multifile";
  }

  return {
    slug: game.slug,
    hostingType: "author-hosted",
    status,
    externalUrl: entryUrl,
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
        ? `Downloaded ${savedFiles.size} files; ${failedAssets.length} static asset refs returned non-200`
        : hitCap
          ? `Downloaded ${savedFiles.size} files (reached safety cap)`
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
  const catalog = JSON.parse(await fs.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  const games = catalog.games;
  console.log(`Downloading ${games.length} games (concurrency 6)...`);

  let done = 0;
  const entries = await runPool(games, 6, async (game) => {
    const gameDir = path.join(ROOT, "games", game.slug);
    let record;
    if (game.hostingType === "self-hosted") {
      record = await downloadSelfHosted(game, gameDir);
    } else {
      record = await downloadAuthorHosted(game, gameDir);
    }
    done++;
    if (done % 15 === 0 || done === games.length) {
      console.log(`  [${done}/${games.length}] ${game.slug} -> ${record.status} (${record.fileCount} files)`);
    }
    return record;
  });

  const summary = {
    downloadedAt: new Date().toISOString(),
    totalGames: entries.length,
    byStatus: {},
    totalFiles: 0,
    totalBytes: 0,
    entries,
  };
  for (const e of entries) {
    summary.byStatus[e.status] = (summary.byStatus[e.status] || 0) + 1;
    summary.totalFiles += e.fileCount;
    summary.totalBytes += e.totalBytes;
  }

  await fs.writeFile(path.join(ROOT, "data/download-manifest.json"), JSON.stringify(summary, null, 2));
  console.log("Download complete:", summary.byStatus, `Total: ${summary.totalFiles} files, ${(summary.totalBytes / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error("FATAL in 02_download_games:", err);
  process.exit(1);
});
