import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { normalizeHtmlRootPaths } from "../server.mjs";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, ".vercel", "output");
const STATIC_DIR = path.join(OUT_DIR, "static");
const FUNC_DIR = path.join(OUT_DIR, "functions", "index.func");
const LARGE_GAME_ASSET_BYTES = 3.5 * 1024 * 1024;
const SLIM_STATIC = process.env.VERCEL_SLIM_STATIC === "1";

function readJsonSafe(relPath, fallback = null) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(abs, "utf8"));
  } catch {
    return fallback;
  }
}

async function copyFileEnsureDir(src, dst) {
  await fsp.mkdir(path.dirname(dst), { recursive: true });
  await fsp.copyFile(src, dst);
}

async function copyDirFiltered(srcDir, dstDir, filterFn = null) {
  if (!fs.existsSync(srcDir)) return 0;
  let count = 0;
  const entries = await fsp.readdir(srcDir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.name === ".DS_Store" || ent.name === "node_modules") continue;
    const srcPath = path.join(srcDir, ent.name);
    const dstPath = path.join(dstDir, ent.name);
    if (filterFn && !filterFn(srcPath, ent)) continue;
    if (ent.isDirectory()) {
      count += await copyDirFiltered(srcPath, dstPath, filterFn);
    } else if (ent.isFile()) {
      await copyFileEnsureDir(srcPath, dstPath);
      count++;
    }
  }
  return count;
}

async function walkTreeFiles(dirRoot, baseDir = dirRoot, skipNodeModules = true) {
  const out = {};
  if (!fs.existsSync(dirRoot)) return out;
  async function walk(cur) {
    const entries = await fsp.readdir(cur, { withFileTypes: true });
    for (const ent of entries) {
      if (ent.name === ".DS_Store" || (skipNodeModules && ent.name === "node_modules")) continue;
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        await walk(full);
      } else if (ent.isFile()) {
        const st = await fsp.stat(full);
        const relPosix = path.relative(baseDir, full).split(path.sep).join("/");
        out[relPosix] = st.size;
      }
    }
  }
  await walk(dirRoot);
  return out;
}

async function buildRepoIndex() {
  const games = {};
  const gamesRoot = path.join(ROOT, "games");
  if (fs.existsSync(gamesRoot)) {
    for (const ent of await fsp.readdir(gamesRoot, { withFileTypes: true })) {
      if (!ent.isDirectory() || ent.name === ".DS_Store") continue;
      games[ent.name] = await walkTreeFiles(path.join(gamesRoot, ent.name));
    }
  }

  const iterations = {};
  const iterRoot = path.join(ROOT, "iterations");
  if (fs.existsSync(iterRoot)) {
    for (const ent of await fsp.readdir(iterRoot, { withFileTypes: true })) {
      if (!ent.isDirectory() || ent.name === ".DS_Store") continue;
      iterations[ent.name] = await walkTreeFiles(path.join(iterRoot, ent.name));
    }
  }

  const screenshots = await walkTreeFiles(path.join(ROOT, "playtest_screenshots"));
  return { games, iterations, screenshots };
}

async function main() {
  console.log(`Building Vercel Build Output v3 (SLIM_STATIC=${SLIM_STATIC})...`);
  await fsp.rm(OUT_DIR, { recursive: true, force: true });
  await fsp.mkdir(STATIC_DIR, { recursive: true });
  await fsp.mkdir(FUNC_DIR, { recursive: true });

  const manifest = readJsonSafe("data/download-manifest.json", { entries: [] });
  const manifestMap = new Map((manifest.entries || []).map((e) => [e.slug, e]));

  // 1. Build repository index for serverless remote fallback & catalog inspection
  const repoIndex = await buildRepoIndex();
  const gameCount = Object.keys(repoIndex.games).length;
  const iterCount = Object.keys(repoIndex.iterations).length;
  console.log(`Indexed ${gameCount} games, ${iterCount} iterations, ${Object.keys(repoIndex.screenshots).length} playtest screenshots.`);

  // 2. Populate .vercel/output/static/ with portal frontend
  let staticFiles = 0;
  const pubRoot = path.join(ROOT, "public");
  const rootPublicFiles = ["index.html", "play.html", "reviews.html", "app.js", "play.js", "reviews.js", "styles.css", "favicon.svg"];
  for (const f of rootPublicFiles) {
    const src = path.join(pubRoot, f);
    if (fs.existsSync(src)) {
      await copyFileEnsureDir(src, path.join(STATIC_DIR, "public", f));
      staticFiles++;
    }
  }
  await copyFileEnsureDir(path.join(pubRoot, "index.html"), path.join(STATIC_DIR, "index.html"));
  await copyFileEnsureDir(path.join(pubRoot, "index.html"), path.join(STATIC_DIR, "zh", "index.html"));
  await copyFileEnsureDir(path.join(pubRoot, "reviews.html"), path.join(STATIC_DIR, "reviews.html"));
  await copyFileEnsureDir(path.join(pubRoot, "reviews.html"), path.join(STATIC_DIR, "reviews", "index.html"));
  await copyFileEnsureDir(path.join(pubRoot, "favicon.svg"), path.join(STATIC_DIR, "favicon.svg"));
  await copyFileEnsureDir(path.join(pubRoot, "favicon.svg"), path.join(STATIC_DIR, "favicon.ico"));
  staticFiles += 6;

  for (const mediaDir of ["icons", "thumbs", "videos"]) {
    staticFiles += await copyDirFiltered(path.join(pubRoot, mediaDir), path.join(STATIC_DIR, mediaDir));
  }

  // 3. Copy all 30 V2/V3 iterations into static CDN with normalized root index.html paths
  const iterRoot = path.join(ROOT, "iterations");
  if (fs.existsSync(iterRoot)) {
    for (const ent of await fsp.readdir(iterRoot, { withFileTypes: true })) {
      if (!ent.isDirectory() || ent.name === ".DS_Store") continue;
      const dirName = ent.name;
      const srcDir = path.join(iterRoot, dirName);
      const dstDir = path.join(STATIC_DIR, "iterations", dirName);
      staticFiles += await copyDirFiltered(srcDir, dstDir);
      const idxPath = path.join(dstDir, "index.html");
      if (fs.existsSync(idxPath)) {
        const baseSlug = dirName.replace(/-v[23]$/, "");
        const entry = manifestMap.get(baseSlug);
        const rawHtml = await fsp.readFile(idxPath, "utf8");
        const normalized = normalizeHtmlRootPaths(rawHtml, `/iterations/${dirName}/`, srcDir, entry?.baseDir || "/");
        await fsp.writeFile(idxPath, normalized, "utf8");
      }
    }
  }

  // 4. Copy >3.5MB MIME/nosniff-sensitive game files directly to static CDN (unless slim mode)
  const MIME_SENSITIVE_EXTS = new Set([".html", ".htm", ".js", ".mjs", ".cjs", ".css", ".wasm", ".svg", ""]);
  let largeAssetsCopied = 0;
  if (!SLIM_STATIC && fs.existsSync(path.join(ROOT, "games"))) {
    for (const [slug, fileMap] of Object.entries(repoIndex.games)) {
      const entry = manifestMap.get(slug);
      const srcGameDir = path.join(ROOT, "games", slug);
      for (const [relPosix, size] of Object.entries(fileMap)) {
        if (size <= LARGE_GAME_ASSET_BYTES) continue;
        const ext = path.posix.extname(relPosix).toLowerCase();
        if (!MIME_SENSITIVE_EXTS.has(ext)) continue;
        const srcAbs = path.join(srcGameDir, ...relPosix.split("/"));
        const dstAbs = path.join(STATIC_DIR, "games", slug, ...relPosix.split("/"));
        if (relPosix === "index.html") {
          await fsp.mkdir(path.dirname(dstAbs), { recursive: true });
          const rawHtml = await fsp.readFile(srcAbs, "utf8");
          const normalized = normalizeHtmlRootPaths(rawHtml, `/games/${slug}/`, srcGameDir, entry?.baseDir || "/");
          await fsp.writeFile(dstAbs, normalized, "utf8");
        } else {
          await copyFileEnsureDir(srcAbs, dstAbs);
        }
        largeAssetsCopied++;
        staticFiles++;
      }
    }
  }

  // 5. Assemble .vercel/output/functions/index.func (zero external dependencies)
  await fsp.writeFile(path.join(FUNC_DIR, "package.json"), JSON.stringify({ type: "module" }, null, 2));
  await copyFileEnsureDir(path.join(ROOT, "server.mjs"), path.join(FUNC_DIR, "server.mjs"));
  await fsp.writeFile(
    path.join(FUNC_DIR, "index.mjs"),
    `import handleRequest from "./server.mjs";\nexport default handleRequest;\n`
  );

  for (const f of ["index.html", "play.html", "reviews.html", "favicon.svg"]) {
    const src = path.join(pubRoot, f);
    if (fs.existsSync(src)) {
      await copyFileEnsureDir(src, path.join(FUNC_DIR, "public", f));
    }
  }

  const dataRoot = path.join(ROOT, "data");
  let dataBytes = 0;
  for (const ent of await fsp.readdir(dataRoot, { withFileTypes: true })) {
    if (!ent.isFile() || !ent.name.endsWith(".json")) continue;
    if (ent.name.endsWith(".backup.json") || ent.name === "local-state.json" || ent.name === "repo-files-index.json") continue;
    const src = path.join(dataRoot, ent.name);
    await copyFileEnsureDir(src, path.join(FUNC_DIR, "data", ent.name));
    dataBytes += fs.statSync(src).size;
  }

  const idxJsonStr = JSON.stringify(repoIndex);
  await fsp.writeFile(path.join(FUNC_DIR, "data", "repo-files-index.json"), idxJsonStr, "utf8");
  dataBytes += Buffer.byteLength(idxJsonStr, "utf8");

  await fsp.writeFile(
    path.join(FUNC_DIR, ".vc-config.json"),
    JSON.stringify(
      {
        runtime: "nodejs22.x",
        handler: "index.mjs",
        launcherType: "Nodejs",
        maxDuration: 30,
        shouldAddHelpers: false,
      },
      null,
      2
    )
  );

  // 6. Write .vercel/output/config.json routing rules
  const routesConfig = {
    version: 3,
    routes: [
      { src: "^/games/([^/]+)$", headers: { Location: "/games/$1/" }, status: 308 },
      { src: "^/iterations/([^/]+)$", headers: { Location: "/iterations/$1/" }, status: 308 },
      { src: "^/iterations/([^/]+)/$", dest: "/iterations/$1/index.html", check: true },
      { src: "^/games/([^/]+)/$", dest: "/games/$1/index.html", check: true },
      { handle: "filesystem" },
      { src: "^/(.*)$", dest: "/index" },
    ],
  };
  await fsp.writeFile(path.join(OUT_DIR, "config.json"), JSON.stringify(routesConfig, null, 2));

  console.log(
    `Done! staticFiles=${staticFiles} (incl. ${largeAssetsCopied} >3.5MB game files), funcDataMB=${(dataBytes / 1048576).toFixed(2)} MB`
  );
}

main().catch((err) => {
  console.error("vercel_build failed:", err);
  process.exit(1);
});
