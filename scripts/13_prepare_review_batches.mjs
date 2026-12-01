import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const BATCH_DIR = path.join(ROOT, "data/review-batches-v2");
const BATCH_SIZE = 7;

async function main() {
  const catalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  const manifest = JSON.parse(await fsp.readFile(path.join(ROOT, "data/download-manifest.json"), "utf8"));
  const playtests = JSON.parse(await fsp.readFile(path.join(ROOT, "data/playtest-results.json"), "utf8"));
  const analysis = JSON.parse(await fsp.readFile(path.join(ROOT, "data/static-analysis.json"), "utf8"));

  const mMap = new Map((manifest.entries || []).map((e) => [e.slug, e]));
  const ptMap = new Map((playtests.results || []).map((p) => [p.slug, p]));
  const saMap = new Map((analysis.entries || []).map((a) => [a.slug, a]));

  const todo = catalog.games.filter((g) => !fs.existsSync(path.join(ROOT, "reviews/per-game", `${g.slug}.json`)));
  await fsp.rm(BATCH_DIR, { recursive: true, force: true });
  await fsp.mkdir(BATCH_DIR, { recursive: true });

  const batches = [];
  for (let i = 0; i < todo.length; i += BATCH_SIZE) {
    const slice = todo.slice(i, i + BATCH_SIZE).map((g) => {
      const m = mMap.get(g.slug) || {};
      const pt = ptMap.get(g.slug) || {};
      const sa = saMap.get(g.slug) || {};
      return {
        catalog: {
          slug: g.slug,
          title: g.title,
          titleZh: g.titleZh,
          tagline: g.tagline,
          taglineZh: g.taglineZh,
          track: g.track,
          fablelistSection: g.fablelistSection,
          genres: g.genres,
          hostingType: g.hostingType,
          externalUrl: g.externalUrl,
          sourceRepoUrl: g.sourceRepoUrl,
          creatorHandle: g.creatorHandle,
          xLikes: g.xLikes,
          hasPrompt: g.hasPrompt,
          techTags: g.techTags,
        },
        manifest: {
          status: m.status,
          fileCount: m.fileCount,
          totalBytes: m.totalBytes,
          externalCdnDeps: m.externalCdnDeps,
          detectedBackendDeps: m.detectedBackendDeps,
          notes: m.notes,
        },
        playtest: {
          runtimeStatus: pt.runtimeStatus,
          fps: pt.fps,
          pixelDiffPct: pt.pixelDiffPct,
          nonBlankPct: pt.nonBlankPct,
          isBlank: pt.isBlank,
          consoleErrors: pt.consoleErrors,
          pageErrors: pt.pageErrors,
          local404s: pt.local404s,
          screenshots: pt.screenshots,
          initialTextSnippet: pt.initialTextSnippet,
          activeTextSnippet: pt.activeTextSnippet,
        },
        staticAnalysis: sa,
      };
    });
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const file = path.join(BATCH_DIR, `batch_${String(batchNum).padStart(2, "0")}.json`);
    await fsp.writeFile(file, JSON.stringify(slice, null, 2));
    batches.push({ batchNum, count: slice.length });
  }

  console.log(`Prepared ${todo.length} incremental works into ${batches.length} review batches in data/review-batches-v2/`);
}

main().catch((err) => {
  console.error("FATAL in 13_prepare_review_batches:", err);
  process.exit(1);
});
