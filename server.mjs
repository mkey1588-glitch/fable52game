import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || 3452);
const GH_RAW_BASE = process.env.GH_RAW_BASE || "https://raw.githubusercontent.com/mkey1588-glitch/fable52game/main";
const STATE_FILE = process.env.VERCEL ? "/tmp/fable52-local-state.json" : path.join(ROOT, "data/local-state.json");
const MAX_SERVERLESS_PROXY_BYTES = 3.8 * 1024 * 1024;

let memLocalState = null;
let cachedRepoIndex = undefined;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".cjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".data": "application/octet-stream",
  ".pck": "application/octet-stream",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".glsl": "text/plain; charset=utf-8",
  ".vert": "text/plain; charset=utf-8",
  ".frag": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
};

function getMime(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}

function readJsonSafe(relPath, fallback = null) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(abs, "utf8"));
  } catch {
    return fallback;
  }
}

function loadLocalState() {
  if (memLocalState) return memLocalState;
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
      if (parsed && typeof parsed === "object") {
        memLocalState = { plays: parsed.plays || {}, likes: parsed.likes || {} };
        return memLocalState;
      }
    }
  } catch {}
  memLocalState = { plays: {}, likes: {} };
  return memLocalState;
}

function saveLocalState(state) {
  memLocalState = state;
  try {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
  } catch {}
}

function getRepoIndex() {
  if (cachedRepoIndex !== undefined) return cachedRepoIndex;
  cachedRepoIndex = readJsonSafe("data/repo-files-index.json", null);
  return cachedRepoIndex;
}

function getCatalogData() {
  const catalog = readJsonSafe("data/catalog.json", { games: [], featuredSlugs: [], faqEn: [], faqZh: [] });
  const manifest = readJsonSafe("data/download-manifest.json", { entries: [] });
  const playtests = readJsonSafe("data/playtest-results.json", { results: [] });
  const analysis = readJsonSafe("data/static-analysis.json", { entries: [] });
  const reviews = readJsonSafe("data/reviews.json", { reviews: [], summary: null });
  const localState = loadLocalState();
  const repoIdx = getRepoIndex();

  const manifestMap = new Map((manifest.entries || []).map((e) => [e.slug, e]));
  const playtestMap = new Map((playtests.results || []).map((p) => [p.slug, p]));
  const analysisMap = new Map((analysis.entries || []).map((a) => [a.slug, a]));
  const reviewMap = new Map((reviews.reviews || []).map((r) => [r.slug, r]));

  const games = (catalog.games || []).map((g) => {
    const m = manifestMap.get(g.slug) || null;
    const pt = playtestMap.get(g.slug) || null;
    const sa = analysisMap.get(g.slug) || null;
    const rv = reviewMap.get(g.slug) || null;
    const localPlays = localState.plays[g.slug] || 0;
    const localLikes = localState.likes[g.slug] || 0;
    const iterDirName = `${g.slug}-v2`;
    const iterDir = path.join(ROOT, "iterations", iterDirName);
    const iterFileMap = repoIdx?.iterations?.[iterDirName] || null;
    const hasIteratedBuild =
      fs.existsSync(path.join(iterDir, "index.html")) ||
      Boolean(iterFileMap && Object.prototype.hasOwnProperty.call(iterFileMap, "index.html"));
    const iteratedVersion = hasIteratedBuild
      ? fs.existsSync(path.join(iterDir, "V3_CHANGELOG.json")) ||
        fs.existsSync(path.join(iterDir, "v3-audit.json")) ||
        Boolean(iterFileMap && (Object.prototype.hasOwnProperty.call(iterFileMap, "V3_CHANGELOG.json") || Object.prototype.hasOwnProperty.call(iterFileMap, "v3-audit.json")))
        ? "V3"
        : "V2"
      : null;
    return {
      ...g,
      hasIteratedBuild,
      iteratedUrl: hasIteratedBuild ? `/iterations/${iterDirName}/` : null,
      iteratedVersion,
      localPlays,
      localLikes,
      download: m
        ? {
            status: m.status,
            fileCount: m.fileCount,
            totalBytes: m.totalBytes,
            baseDir: m.baseDir,
            externalCdnDeps: m.externalCdnDeps || [],
            detectedBackendDeps: m.detectedBackendDeps || [],
            notes: m.notes,
          }
        : null,
      playtest: pt
        ? {
            runtimeStatus: pt.runtimeStatus,
            fps: pt.fps,
            consoleErrorCount: pt.consoleErrors?.length || 0,
            pageErrorCount: pt.pageErrors?.length || 0,
            local404Count: pt.local404s?.length || 0,
            pixelDiffPct: pt.pixelDiffPct ?? null,
            screenshots: pt.screenshots || [],
          }
        : null,
      staticSummary: sa
        ? {
            engines: sa.engines || [],
            totalLines: sa.totalLines || 0,
            totalBytes: sa.totalBytes || 0,
            isMinified: Boolean(sa.isMinified),
            hasAudioApi: Boolean(sa.hasAudioApi),
            hasTouchSupport: Boolean(sa.hasTouchSupport),
          }
        : null,
      reviewSummary: rv
        ? {
            scores: rv.scores,
            oneLineVerdict: rv.oneLineVerdict,
            localRunStatus: rv.localRunStatus,
            techStack: rv.techStack,
          }
        : null,
    };
  });

  return {
    catalog,
    manifestMap,
    playtestMap,
    analysisMap,
    reviewMap,
    reviewsSummary: reviews.summary || null,
    games,
  };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function sendText(res, status, text, contentType = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": contentType });
  res.end(text);
}

function safeResolveWithin(baseDir, relPath) {
  const decoded = decodeURIComponent(relPath).replace(/^\/+/, "");
  const resolved = path.resolve(baseDir, decoded);
  const baseWithSep = baseDir.endsWith(path.sep) ? baseDir : baseDir + path.sep;
  if (resolved !== baseDir && !resolved.startsWith(baseWithSep)) {
    return null;
  }
  return resolved;
}

async function listFilesRecursive(dir, base = dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out = out.concat(await listFilesRecursive(full, base));
    } else if (ent.isFile()) {
      const st = await fsp.stat(full);
      out.push({
        path: path.relative(base, full).split(path.sep).join("/"),
        bytes: st.size,
      });
    }
  }
  return out;
}

function hasIndexedFile(fileMap, relPosix) {
  return Boolean(fileMap && relPosix && Object.prototype.hasOwnProperty.call(fileMap, relPosix));
}

function rewriteRootAssetUrl(rawPath, urlPrefix, gameDir, baseDir, fileMap = null) {
  if (!rawPath.startsWith("/") || rawPath.startsWith("//") || rawPath.startsWith(urlPrefix)) {
    return rawPath;
  }
  const cleanUrlPath = rawPath.split(/[?#]/)[0];
  const suffix = rawPath.slice(cleanUrlPath.length);
  const normBase = baseDir && baseDir !== "/" ? baseDir : null;

  if (normBase && cleanUrlPath.startsWith(normBase)) {
    const stripped = cleanUrlPath.slice(normBase.length).replace(/^\/+/, "");
    return `${urlPrefix}${stripped}${suffix}`;
  }
  const noLead = cleanUrlPath.replace(/^\/+/, "");
  if (gameDir && fs.existsSync(gameDir)) {
    const direct = safeResolveWithin(gameDir, cleanUrlPath);
    if (direct && fs.existsSync(direct) && fs.statSync(direct).isFile()) {
      return `${urlPrefix}${noLead}${suffix}`;
    }
    const originRel = path.posix.join("__origin__", noLead);
    const originAbs = safeResolveWithin(gameDir, originRel);
    if (originAbs && fs.existsSync(originAbs) && fs.statSync(originAbs).isFile()) {
      return `${urlPrefix}${originRel}${suffix}`;
    }
  } else if (fileMap) {
    if (hasIndexedFile(fileMap, noLead)) {
      return `${urlPrefix}${noLead}${suffix}`;
    }
    const originRel = path.posix.join("__origin__", noLead);
    if (hasIndexedFile(fileMap, originRel)) {
      return `${urlPrefix}${originRel}${suffix}`;
    }
  }
  return `${urlPrefix}${noLead}${suffix}`;
}

function normalizeHtmlRootPaths(html, urlPrefix, gameDir, baseDir, fileMap = null) {
  // Rewrite root-absolute src="/..." and href="/..." (excluding "//..." protocol-relative)
  let out = html.replace(
    /(\b(?:src|href|poster|data-src)\s*=\s*)(["'])(\/(?!\/)[^"']*)\2/gi,
    (_, prefix, quote, urlPath) => {
      const rewritten = rewriteRootAssetUrl(urlPath, urlPrefix, gameDir, baseDir, fileMap);
      return `${prefix}${quote}${rewritten}${quote}`;
    }
  );
  // Rewrite importmap entries starting with "/"
  out = out.replace(
    /(<script\b[^>]*type=["']importmap["'][^>]*>)([\s\S]*?)(<\/script>)/gi,
    (full, openTag, jsonStr, closeTag) => {
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed.imports) {
          for (const [k, v] of Object.entries(parsed.imports)) {
            if (typeof v === "string" && v.startsWith("/") && !v.startsWith("//")) {
              parsed.imports[k] = rewriteRootAssetUrl(v, urlPrefix, gameDir, baseDir, fileMap);
            }
          }
        }
        return `${openTag}${JSON.stringify(parsed)}${closeTag}`;
      } catch {
        return full;
      }
    }
  );
  return out;
}

function resolveAssetFileInDir(gameDir, reqPathname, manifestEntry) {
  if (!fs.existsSync(gameDir)) return null;

  const candidates = [];
  const noLead = reqPathname.replace(/^\/+/, "");
  if (noLead) candidates.push(noLead);
  const baseDir = manifestEntry?.baseDir;
  if (baseDir && baseDir !== "/" && reqPathname.startsWith(baseDir)) {
    const stripped = reqPathname.slice(baseDir.length).replace(/^\/+/, "");
    if (stripped) candidates.push(stripped);
  }
  if (noLead) candidates.push(path.posix.join("__origin__", noLead));

  for (const rel of candidates) {
    const abs = safeResolveWithin(gameDir, rel);
    if (abs && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      return abs;
    }
  }
  return null;
}

function resolveIndexedRelPath(fileMap, reqPathname, manifestEntry) {
  if (!fileMap) return null;
  let clean = reqPathname;
  try {
    clean = decodeURIComponent(reqPathname);
  } catch {}
  const noLead = clean.replace(/^\/+/, "");
  const candidates = [];
  if (noLead) {
    candidates.push(noLead);
    candidates.push(noLead.replace(/\/+$/, "") + "/index.html");
  }
  const baseDir = manifestEntry?.baseDir;
  if (baseDir && baseDir !== "/" && clean.startsWith(baseDir)) {
    const stripped = clean.slice(baseDir.length).replace(/^\/+/, "");
    if (stripped) candidates.push(stripped);
  }
  if (noLead) candidates.push(path.posix.join("__origin__", noLead));

  for (const rel of candidates) {
    if (hasIndexedFile(fileMap, rel)) return rel;
  }
  return null;
}

async function serveRemoteGitHubFile(res, repoRelPosix, sizeBytes = 0, extraHeaders = {}, htmlTransform = null) {
  const encodedRel = repoRelPosix
    .split("/")
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  const rawUrl = `${GH_RAW_BASE}/${encodedRel}`;
  if (!htmlTransform && sizeBytes > MAX_SERVERLESS_PROXY_BYTES) {
    res.writeHead(302, {
      Location: rawUrl,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    });
    return res.end();
  }
  const upstream = await fetch(rawUrl);
  if (!upstream.ok) {
    return sendText(res, upstream.status === 404 ? 404 : 502, `Asset not found: ${repoRelPosix}`);
  }
  if (htmlTransform) {
    const rawHtml = await upstream.text();
    const transformed = htmlTransform(rawHtml);
    const buf = Buffer.from(transformed, "utf8");
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": buf.length,
      "Cache-Control": "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800",
      ...extraHeaders,
    });
    return res.end(buf);
  }
  const data = Buffer.from(await upstream.arrayBuffer());
  res.writeHead(200, {
    "Content-Type": getMime(repoRelPosix),
    "Content-Length": data.length,
    "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    ...extraHeaders,
  });
  return res.end(data);
}

function resolveGameAssetFile(slug, reqPathname, manifestEntry) {
  return resolveAssetFileInDir(path.join(ROOT, "games", slug), reqPathname, manifestEntry);
}

async function serveFile(res, absPath, extraHeaders = {}) {
  const data = await fsp.readFile(absPath);
  res.writeHead(200, {
    "Content-Type": getMime(absPath),
    "Content-Length": data.length,
    ...extraHeaders,
  });
  res.end(data);
}

async function handleRequest(req, res) {
  try {
    const parsedUrl = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);
    const method = req.method || "GET";
    const repoIdx = getRepoIndex();

    // 1. UI Page Routes
    if (method === "GET" && (pathname === "/" || pathname === "/zh")) {
      return await serveFile(res, path.join(ROOT, "public/index.html"));
    }
    if (method === "GET" && pathname === "/reviews") {
      return await serveFile(res, path.join(ROOT, "public/reviews.html"));
    }
    if (method === "GET" && /^\/play\/[^/]+$/.test(pathname)) {
      return await serveFile(res, path.join(ROOT, "public/play.html"));
    }

    // 2. Public & Media Assets
    if (method === "GET" && pathname === "/favicon.ico") {
      return await serveFile(res, path.join(ROOT, "public/favicon.svg"), {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600",
      });
    }
    if (method === "GET" && (pathname === "/favicon.svg" || pathname.startsWith("/icons/") || pathname.startsWith("/thumbs/") || pathname.startsWith("/videos/"))) {
      const abs = safeResolveWithin(path.join(ROOT, "public"), pathname);
      if (abs && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        return await serveFile(res, abs, { "Cache-Control": "public, max-age=3600" });
      }
      return sendText(res, 404, "Asset not found");
    }
    if (method === "GET" && pathname.startsWith("/public/")) {
      const abs = safeResolveWithin(path.join(ROOT, "public"), pathname.slice("/public/".length));
      if (abs && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        return await serveFile(res, abs);
      }
      return sendText(res, 404, "Not found");
    }
    if (method === "GET" && pathname.startsWith("/playtest_screenshots/")) {
      const relShot = pathname.slice("/playtest_screenshots/".length);
      const abs = safeResolveWithin(path.join(ROOT, "playtest_screenshots"), relShot);
      if (abs && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        return await serveFile(res, abs);
      }
      const relPosix = relShot.replace(/^\/+/, "");
      if (hasIndexedFile(repoIdx?.screenshots, relPosix)) {
        return await serveRemoteGitHubFile(res, `playtest_screenshots/${relPosix}`, repoIdx.screenshots[relPosix]);
      }
      return sendText(res, 404, "Screenshot not found");
    }

    // 3. API Routes
    if (method === "GET" && pathname === "/api/catalog") {
      const { catalog, reviewsSummary, games } = getCatalogData();
      return sendJson(res, 200, {
        scrapedAt: catalog.scrapedAt,
        totalGames: games.length,
        selfHostedCount: catalog.selfHostedCount,
        authorHostedCount: catalog.authorHostedCount,
        videoDemosCount: catalog.videoDemosCount || 0,
        sourceCounts: catalog.sourceCounts || null,
        categoryCounts: catalog.categoryCounts,
        featuredSlugs: catalog.featuredSlugs,
        faqEn: catalog.faqEn,
        faqZh: catalog.faqZh,
        aboutText: catalog.aboutText,
        reviewsSummary,
        games,
      });
    }

    if (method === "GET" && pathname === "/api/video-demos") {
      const demos = readJsonSafe("data/video-demos.json", { total: 0, byTheme: {}, items: [] });
      return sendJson(res, 200, demos);
    }

    if (method === "GET" && pathname.startsWith("/api/game/")) {
      const slug = pathname.slice("/api/game/".length).replace(/\/+$/, "");
      const { games, manifestMap, playtestMap, analysisMap, reviewMap } = getCatalogData();
      const idx = games.findIndex((g) => g.slug === slug);
      if (idx === -1) return sendJson(res, 404, { error: "Game not found" });
      const game = games[idx];
      const nextGame = games[(idx + 1) % games.length];
      return sendJson(res, 200, {
        game,
        manifest: manifestMap.get(slug) || null,
        playtest: playtestMap.get(slug) || null,
        staticAnalysis: analysisMap.get(slug) || null,
        review: reviewMap.get(slug) || null,
        nextGameSlug: nextGame?.slug || null,
      });
    }

    if (method === "GET" && /^\/api\/source\/[^/]+$/.test(pathname)) {
      const slug = pathname.slice("/api/source/".length);
      const gameDir = path.join(ROOT, "games", slug);
      if (fs.existsSync(gameDir)) {
        const files = await listFilesRecursive(gameDir);
        files.sort((a, b) => {
          if (a.path === "index.html") return -1;
          if (b.path === "index.html") return 1;
          return a.path.localeCompare(b.path);
        });
        return sendJson(res, 200, { slug, files });
      }
      const fileMap = repoIdx?.games?.[slug];
      if (!fileMap) return sendJson(res, 404, { error: "Game files not found", files: [] });
      const files = Object.entries(fileMap)
        .map(([p, bytes]) => ({ path: p, bytes }))
        .sort((a, b) => {
          if (a.path === "index.html") return -1;
          if (b.path === "index.html") return 1;
          return a.path.localeCompare(b.path);
        });
      return sendJson(res, 200, { slug, files });
    }

    if (method === "GET" && /^\/api\/source\/[^/]+\/file$/.test(pathname)) {
      const slug = pathname.split("/")[3];
      const rel = parsedUrl.searchParams.get("path") || "index.html";
      const gameDir = path.join(ROOT, "games", slug);
      if (fs.existsSync(gameDir)) {
        const abs = safeResolveWithin(gameDir, rel);
        if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
          return sendText(res, 404, "Source file not found");
        }
        const stat = fs.statSync(abs);
        if (stat.size > 12 * 1024 * 1024) {
          return sendText(res, 200, `// File too large to preview inline (${(stat.size / 1024 / 1024).toFixed(2)} MB): ${rel}`);
        }
        return await serveFile(res, abs, { "Content-Type": "text/plain; charset=utf-8" });
      }
      const fileMap = repoIdx?.games?.[slug];
      const relPosix = path.posix.normalize(rel).replace(/^\/+/, "");
      if (!fileMap || relPosix.startsWith("..") || !hasIndexedFile(fileMap, relPosix)) {
        return sendText(res, 404, "Source file not found");
      }
      const size = fileMap[relPosix] || 0;
      if (size > 12 * 1024 * 1024) {
        return sendText(res, 200, `// File too large to preview inline (${(size / 1024 / 1024).toFixed(2)} MB): ${rel}`);
      }
      if (size > MAX_SERVERLESS_PROXY_BYTES) {
        return sendText(
          res,
          200,
          `// File too large for serverless inline preview (${(size / 1024 / 1024).toFixed(2)} MB). View raw file on GitHub:\n// ${GH_RAW_BASE}/games/${encodeURIComponent(slug)}/${relPosix.split("/").map(encodeURIComponent).join("/")}`
        );
      }
      return await serveRemoteGitHubFile(res, `games/${slug}/${relPosix}`, size, {
        "Content-Type": "text/plain; charset=utf-8",
      });
    }

    if (method === "GET" && pathname.startsWith("/api/sandbox/")) {
      const slug = pathname.slice("/api/sandbox/".length).replace(/\/+$/, "");
      const indexFile = path.join(ROOT, "games", slug, "index.html");
      if (fs.existsSync(indexFile)) {
        if (parsedUrl.searchParams.get("download") === "1") {
          return await serveFile(res, indexFile, {
            "Content-Disposition": `attachment; filename="${slug}.html"`,
            "Content-Type": "text/html; charset=utf-8",
          });
        }
        if (parsedUrl.searchParams.get("raw") === "1") {
          return await serveFile(res, indexFile, { "Content-Type": "text/plain; charset=utf-8" });
        }
        res.writeHead(302, { Location: `/games/${slug}/` });
        return res.end();
      }
      const fileMap = repoIdx?.games?.[slug];
      if (!fileMap || !hasIndexedFile(fileMap, "index.html")) {
        return sendText(res, 404, "Game HTML not downloaded locally");
      }
      const size = fileMap["index.html"] || 0;
      if (parsedUrl.searchParams.get("download") === "1") {
        return await serveRemoteGitHubFile(res, `games/${slug}/index.html`, size, {
          "Content-Disposition": `attachment; filename="${slug}.html"`,
          "Content-Type": "text/html; charset=utf-8",
        });
      }
      if (parsedUrl.searchParams.get("raw") === "1") {
        return await serveRemoteGitHubFile(res, `games/${slug}/index.html`, size, {
          "Content-Type": "text/plain; charset=utf-8",
        });
      }
      res.writeHead(302, { Location: `/games/${slug}/` });
      return res.end();
    }

    if (method === "POST" && pathname.startsWith("/api/play/")) {
      const slug = pathname.slice("/api/play/".length);
      const state = loadLocalState();
      state.plays[slug] = (state.plays[slug] || 0) + 1;
      saveLocalState(state);
      return sendJson(res, 200, { slug, localPlays: state.plays[slug] });
    }

    if (method === "POST" && pathname.startsWith("/api/like/")) {
      const slug = pathname.slice("/api/like/".length);
      const state = loadLocalState();
      state.likes[slug] = (state.likes[slug] || 0) + 1;
      saveLocalState(state);
      return sendJson(res, 200, { slug, localLikes: state.likes[slug] });
    }

    // 4. Local Game Hosting (/games/:slug/...)
    if (pathname.startsWith("/games/")) {
      const rest = pathname.slice("/games/".length);
      const slashIdx = rest.indexOf("/");
      if (slashIdx === -1) {
        // Redirect /games/<slug> -> /games/<slug>/
        res.writeHead(302, { Location: `/games/${rest}/${parsedUrl.search}` });
        return res.end();
      }
      const slug = rest.slice(0, slashIdx);
      const rel = rest.slice(slashIdx + 1) || "index.html";
      const manifest = readJsonSafe("data/download-manifest.json", { entries: [] });
      const entry = (manifest.entries || []).find((e) => e.slug === slug);
      const gameDir = path.join(ROOT, "games", slug);

      if (fs.existsSync(gameDir)) {
        let abs = safeResolveWithin(gameDir, rel);
        if (abs && fs.existsSync(abs) && fs.statSync(abs).isDirectory()) {
          abs = path.join(abs, "index.html");
        }
        if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
          // Try resolving with baseDir or __origin__ fallback
          abs = resolveGameAssetFile(slug, "/" + rel, entry);
        }
        if (!abs) {
          return sendText(res, 404, `File not found in game '${slug}': ${rel}`);
        }

        if (path.basename(abs) === "index.html" && abs === path.join(gameDir, "index.html")) {
          const rawHtml = await fsp.readFile(abs, "utf8");
          const normalized = normalizeHtmlRootPaths(rawHtml, `/games/${slug}/`, gameDir, entry?.baseDir || "/");
          res.writeHead(200, {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          });
          return res.end(normalized);
        }
        return await serveFile(res, abs);
      }

      const fileMap = repoIdx?.games?.[slug];
      if (!fileMap) {
        return sendText(res, 404, `Game '${slug}' is not available`);
      }
      const relPosix = resolveIndexedRelPath(fileMap, "/" + rel, entry);
      if (!relPosix) {
        return sendText(res, 404, `File not found in game '${slug}': ${rel}`);
      }
      const size = fileMap[relPosix] || 0;
      if (relPosix === "index.html" && size <= MAX_SERVERLESS_PROXY_BYTES) {
        return await serveRemoteGitHubFile(res, `games/${slug}/index.html`, size, {}, (rawHtml) =>
          normalizeHtmlRootPaths(rawHtml, `/games/${slug}/`, "", entry?.baseDir || "/", fileMap)
        );
      }
      return await serveRemoteGitHubFile(res, `games/${slug}/${relPosix}`, size);
    }

    // 4b. Local Iterated Build Hosting (/iterations/:dirName/...)
    if (pathname.startsWith("/iterations/")) {
      const rest = pathname.slice("/iterations/".length);
      const slashIdx = rest.indexOf("/");
      if (slashIdx === -1) {
        res.writeHead(302, { Location: `/iterations/${rest}/${parsedUrl.search}` });
        return res.end();
      }
      const dirName = rest.slice(0, slashIdx);
      const rel = rest.slice(slashIdx + 1) || "index.html";
      const baseSlug = dirName.replace(/-v[23]$/, "");
      const manifest = readJsonSafe("data/download-manifest.json", { entries: [] });
      const entry = (manifest.entries || []).find((e) => e.slug === baseSlug);
      const iterDir = path.join(ROOT, "iterations", dirName);

      if (fs.existsSync(iterDir)) {
        let abs = safeResolveWithin(iterDir, rel);
        if (abs && fs.existsSync(abs) && fs.statSync(abs).isDirectory()) {
          abs = path.join(abs, "index.html");
        }
        if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
          abs = resolveAssetFileInDir(iterDir, "/" + rel, entry);
        }
        if (!abs) {
          return sendText(res, 404, `File not found in iteration '${dirName}': ${rel}`);
        }

        if (path.basename(abs) === "index.html" && abs === path.join(iterDir, "index.html")) {
          const rawHtml = await fsp.readFile(abs, "utf8");
          const normalized = normalizeHtmlRootPaths(rawHtml, `/iterations/${dirName}/`, iterDir, entry?.baseDir || "/");
          res.writeHead(200, {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          });
          return res.end(normalized);
        }
        return await serveFile(res, abs);
      }

      const fileMap = repoIdx?.iterations?.[dirName];
      if (!fileMap) {
        return sendText(res, 404, `Iterated build '${dirName}' not found`);
      }
      const relPosix = resolveIndexedRelPath(fileMap, "/" + rel, entry);
      if (!relPosix) {
        return sendText(res, 404, `File not found in iteration '${dirName}': ${rel}`);
      }
      const size = fileMap[relPosix] || 0;
      if (relPosix === "index.html" && size <= MAX_SERVERLESS_PROXY_BYTES) {
        return await serveRemoteGitHubFile(res, `iterations/${dirName}/index.html`, size, {}, (rawHtml) =>
          normalizeHtmlRootPaths(rawHtml, `/iterations/${dirName}/`, "", entry?.baseDir || "/", fileMap)
        );
      }
      return await serveRemoteGitHubFile(res, `iterations/${dirName}/${relPosix}`, size);
    }

    // 5. Referer-aware fallback for hardcoded root-absolute JS/CSS/WASM/asset fetches
    const referer = req.headers.referer || "";
    const iterRefMatch = referer.match(/\/iterations\/([^/?#]+)/);
    if (iterRefMatch && method === "GET") {
      const dirName = decodeURIComponent(iterRefMatch[1]);
      const baseSlug = dirName.replace(/-v[23]$/, "");
      const manifest = readJsonSafe("data/download-manifest.json", { entries: [] });
      const entry = (manifest.entries || []).find((e) => e.slug === baseSlug);
      const abs = resolveAssetFileInDir(path.join(ROOT, "iterations", dirName), pathname, entry);
      if (abs) {
        return await serveFile(res, abs);
      }
      const fileMap = repoIdx?.iterations?.[dirName];
      const relPosix = resolveIndexedRelPath(fileMap, pathname, entry);
      if (relPosix) {
        return await serveRemoteGitHubFile(res, `iterations/${dirName}/${relPosix}`, fileMap[relPosix] || 0);
      }
    }
    const refMatch = referer.match(/\/(?:games|play)\/([^/?#]+)/);
    if (refMatch && method === "GET") {
      const slug = decodeURIComponent(refMatch[1]);
      const manifest = readJsonSafe("data/download-manifest.json", { entries: [] });
      const entry = (manifest.entries || []).find((e) => e.slug === slug);
      const abs = resolveGameAssetFile(slug, pathname, entry);
      if (abs) {
        return await serveFile(res, abs);
      }
      const fileMap = repoIdx?.games?.[slug];
      const relPosix = resolveIndexedRelPath(fileMap, pathname, entry);
      if (relPosix) {
        return await serveRemoteGitHubFile(res, `games/${slug}/${relPosix}`, fileMap[relPosix] || 0);
      }
    }

    return sendText(res, 404, "Not found");
  } catch (err) {
    console.error("Server error:", err);
    return sendText(res, 500, "Internal Server Error");
  }
}

export { getMime, normalizeHtmlRootPaths, handleRequest };
export default handleRequest;

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isMain && !process.env.VERCEL) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`Fable 5.2 Local Arcade server running at http://127.0.0.1:${PORT}`);
  });
}
