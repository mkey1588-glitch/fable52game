import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function extractJsImports(jsText) {
  const refs = new Set();
  for (const m of jsText.matchAll(/\b(?:import|export)\s*(?:[\w*{}\s,$]+?\s+from\s*)?(['"])([^'"]+)\1/g)) {
    const s = m[2];
    if (s.startsWith(".") || s.startsWith("/")) refs.add(s);
  }
  for (const m of jsText.matchAll(/\bimport\s*\(\s*(['"])([^'"]+)\1\s*\)/g)) {
    const s = m[2];
    if (s.startsWith(".") || s.startsWith("/")) refs.add(s);
  }
  return [...refs];
}

function mapUrlToLocalRelPath(resolvedUrl, finalOrigin, baseDir) {
  if (resolvedUrl.origin !== finalOrigin) return null;
  const pathname = decodeURIComponent(resolvedUrl.pathname);
  if (pathname.includes("..")) return null;
  let rel = pathname.startsWith(baseDir)
    ? pathname.slice(baseDir.length).replace(/^\/+/, "")
    : path.posix.join("__origin__", pathname.replace(/^\/+/, ""));
  if (!rel || rel.endsWith("/")) return null;
  return rel.split("/").filter((s) => s && s !== "." && s !== "..").join("/");
}

async function rescueForGame(ptEntry, mEntry) {
  if (!mEntry?.finalUrl || !ptEntry.local404s?.length) return 0;
  const gameDir = path.join(ROOT, "games", ptEntry.slug);
  const finalBase = mEntry.finalUrl.endsWith("/")
    ? mEntry.finalUrl
    : new URL(".", mEntry.finalUrl).href;
  const finalOrigin = new URL(finalBase).origin;
  const baseDir = mEntry.baseDir || "/";
  const existing = new Set(mEntry.files || []);
  const queue = [];
  const seen = new Set();

  for (const item of ptEntry.local404s) {
    if (!item.url) continue;
    // item.url starts with /games/<slug>/...
    const prefix = `/games/${ptEntry.slug}/`;
    if (!item.url.startsWith(prefix)) continue;
    let rel = item.url.slice(prefix.length);
    let targetUrl;
    if (rel.startsWith("__origin__/")) {
      targetUrl = `${finalOrigin}/${rel.slice("__origin__/".length)}`;
    } else {
      targetUrl = new URL(rel, finalBase).href;
    }
    if (!seen.has(targetUrl)) {
      seen.add(targetUrl);
      queue.push(targetUrl);
    }
  }

  let saved = 0;
  let totalBytes = mEntry.totalBytes || 0;
  while (queue.length > 0 && saved < 250) {
    const url = queue.shift();
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(url, { signal: controller.signal, headers: { "User-Agent": UA } });
      clearTimeout(t);
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      const resolved = new URL(res.url || url);
      const relPath = mapUrlToLocalRelPath(resolved, finalOrigin, baseDir);
      if (!relPath) continue;
      const dest = path.join(gameDir, relPath);
      await fsp.mkdir(path.dirname(dest), { recursive: true });
      await fsp.writeFile(dest, buf);
      if (!existing.has(relPath)) {
        existing.add(relPath);
        totalBytes += buf.length;
      }
      saved++;

      if (/\.(?:js|mjs|cjs)$/i.test(relPath)) {
        const js = buf.toString("utf8");
        for (const imp of extractJsImports(js)) {
          try {
            const nextUrl = new URL(imp, resolved.href);
            nextUrl.hash = "";
            if (nextUrl.origin === finalOrigin && !seen.has(nextUrl.href)) {
              seen.add(nextUrl.href);
              queue.push(nextUrl.href);
            }
          } catch {}
        }
      }
    } catch {}
  }

  if (saved > 0) {
    mEntry.files = [...existing];
    mEntry.fileCount = existing.size;
    mEntry.totalBytes = totalBytes;
    if (mEntry.status === "partial_assets") mEntry.status = "downloaded_multifile";
  }
  return saved;
}

async function main() {
  const manifest = JSON.parse(await fsp.readFile(path.join(ROOT, "data/download-manifest.json"), "utf8"));
  const playtests = JSON.parse(await fsp.readFile(path.join(ROOT, "data/playtest-results.json"), "utf8"));
  const mMap = new Map(manifest.entries.map((e) => [e.slug, e]));

  const targets = playtests.results.filter((r) => (r.local404s || []).length > 0);
  console.log(`Attempting targeted 404 rescue for ${targets.length} games...`);

  let totalSaved = 0;
  const rescuedSlugs = [];
  for (const pt of targets) {
    const m = mMap.get(pt.slug);
    const n = await rescueForGame(pt, m);
    if (n > 0) {
      totalSaved += n;
      rescuedSlugs.push(pt.slug);
      console.log(`  Rescued ${n} assets for ${pt.slug}`);
    }
  }

  manifest.totalFiles = manifest.entries.reduce((s, e) => s + (e.fileCount || 0), 0);
  manifest.totalBytes = manifest.entries.reduce((s, e) => s + (e.totalBytes || 0), 0);
  manifest.byStatus = {};
  for (const e of manifest.entries) manifest.byStatus[e.status] = (manifest.byStatus[e.status] || 0) + 1;
  await fsp.writeFile(path.join(ROOT, "data/download-manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`Done! Rescued ${totalSaved} files across ${rescuedSlugs.length} games.`);
  console.log("Rescued slugs:", rescuedSlugs.join(","));
}

main();
