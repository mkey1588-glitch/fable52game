import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const LOCAL_BASE = process.env.LOCAL_BASE || "http://127.0.0.1:3452";
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const MAX_BYTES_PER_GAME = 80 * 1024 * 1024;

function isAntiBotText(text) {
  const lower = (text || "").slice(0, 6000).toLowerCase();
  return (
    lower.includes("cf-turnstile") ||
    lower.includes("challenges.cloudflare.com") ||
    lower.includes("just a moment...") ||
    lower.includes("verify you are human") ||
    lower.includes("attention required! | cloudflare")
  );
}

function mapUrlToLocalRelPath(resolvedUrl, finalOrigin, baseDir) {
  if (resolvedUrl.origin !== finalOrigin) return null;
  const pathname = decodeURIComponent(resolvedUrl.pathname);
  if (pathname.includes("..")) return null;
  let rel;
  if (pathname.startsWith(baseDir)) {
    rel = pathname.slice(baseDir.length).replace(/^\/+/, "");
  } else {
    rel = path.posix.join("__origin__", pathname.replace(/^\/+/, ""));
  }
  if (!rel || rel.endsWith("/")) return null;
  return rel
    .split("/")
    .filter((s) => s && s !== "." && s !== "..")
    .join("/");
}

async function computeImageMetrics(metricsPage, buf1, buf2) {
  const b1 = buf1.toString("base64");
  const b2 = buf2 ? buf2.toString("base64") : null;
  return await metricsPage.evaluate(
    async ({ b1, b2 }) => {
      const load = (b64) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = "data:image/png;base64," + b64;
        });
      const c = document.createElement("canvas");
      c.width = 160;
      c.height = 90;
      const g = c.getContext("2d", { willReadFrequently: true });

      const img1 = await load(b1);
      g.drawImage(img1, 0, 0, 160, 90);
      const d1 = g.getImageData(0, 0, 160, 90).data;

      let nonDark1 = 0;
      const uniq = new Set();
      for (let i = 0; i < d1.length; i += 4) {
        const r = d1[i],
          gr = d1[i + 1],
          bl = d1[i + 2];
        if (r > 12 || gr > 12 || bl > 12) nonDark1++;
        if (uniq.size < 40) uniq.add(`${r >> 4},${gr >> 4},${bl >> 4}`);
      }
      const nonBlankPct = (nonDark1 / (160 * 90)) * 100;
      const isBlank = uniq.size <= 2 && nonBlankPct < 2;

      let diffPct = null;
      if (b2) {
        const img2 = await load(b2);
        g.clearRect(0, 0, 160, 90);
        g.drawImage(img2, 0, 0, 160, 90);
        const d2 = g.getImageData(0, 0, 160, 90).data;
        let changed = 0;
        for (let i = 0; i < d1.length; i += 4) {
          const delta =
            Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]);
          if (delta > 24) changed++;
        }
        diffPct = (changed / (160 * 90)) * 100;
      }
      return { isBlank, nonBlankPct: Number(nonBlankPct.toFixed(2)), uniqueColorBuckets: uniq.size, diffPct };
    },
    { b1, b2 }
  );
}

async function rescueDynamicAssets(browser, game, manifestEntry) {
  if (!game.externalUrl || manifestEntry.status === "blocked_antibot" || manifestEntry.status === "unreachable") {
    return 0;
  }
  const gameDir = path.join(ROOT, "games", game.slug);
  const finalOrigin = new URL(manifestEntry.finalUrl || game.externalUrl).origin;
  const baseDir = manifestEntry.baseDir || "/";
  const existingFiles = new Set(manifestEntry.files || []);
  let totalBytes = manifestEntry.totalBytes || 0;
  let rescuedCount = 0;

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on("dialog", (d) => d.dismiss().catch(() => {}));

  const pendingWrites = [];
  let antiBotHit = false;

  page.on("response", (res) => {
    try {
      const url = new URL(res.url());
      if (url.origin !== finalOrigin) return;
      if (res.status() !== 200) return;
      const relPath = mapUrlToLocalRelPath(url, finalOrigin, baseDir);
      if (!relPath || existingFiles.has(relPath)) return;
      existingFiles.add(relPath);
      pendingWrites.push(
        (async () => {
          const body = await res.body();
          if (totalBytes + body.length > MAX_BYTES_PER_GAME) return;
          if (relPath.endsWith(".html") && isAntiBotText(body.toString("utf8"))) {
            antiBotHit = true;
            return;
          }
          const dest = path.join(gameDir, relPath);
          await fsp.mkdir(path.dirname(dest), { recursive: true });
          await fsp.writeFile(dest, body);
          totalBytes += body.length;
          rescuedCount++;
        })().catch(() => {})
      );
    } catch {}
  });

  try {
    await page.goto(game.externalUrl, { waitUntil: "domcontentloaded", timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3000);
    if (!antiBotHit) {
      // Try clicking start button so lazy chunks/assets load too
      await page.evaluate(() => {
        const re = /play|start|launch|begin|continue|enter|开始|进入|出发|试玩|プレイ/i;
        const btns = [...document.querySelectorAll("button, a, [role='button']")];
        const target = btns.find((b) => re.test((b.innerText || "").trim()) && b.offsetParent !== null);
        if (target) target.click();
      }).catch(() => {});
      await page.waitForTimeout(2500);
    }
    await Promise.all(pendingWrites);
  } finally {
    await ctx.close();
  }

  if (rescuedCount > 0) {
    manifestEntry.files = [...existingFiles];
    manifestEntry.fileCount = existingFiles.size;
    manifestEntry.totalBytes = totalBytes;
    if (manifestEntry.status === "partial_assets") {
      manifestEntry.status = "downloaded_multifile";
    }
    manifestEntry.notes = `${manifestEntry.notes || ""}; rescued ${rescuedCount} runtime assets`.replace(/^;\s*/, "");
  }
  return rescuedCount;
}

async function runSingleLocalPlaytest(browser, metricsPage, game, manifestEntry) {
  const shotDir = path.join(ROOT, "playtest_screenshots", game.slug);
  await fsp.mkdir(shotDir, { recursive: true });

  const url = `${LOCAL_BASE}/games/${game.slug}/`;
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);

  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const local404s = [];
  const externalFailures = [];

  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error") consoleErrors.push(text.slice(0, 300));
    else if (msg.type() === "warning" && consoleWarnings.length < 20) consoleWarnings.push(text.slice(0, 200));
  });
  page.on("pageerror", (err) => {
    pageErrors.push(String(err.message || err).slice(0, 300));
  });
  page.on("response", (res) => {
    const status = res.status();
    if (status >= 400) {
      const rUrl = res.url();
      if (rUrl.startsWith(LOCAL_BASE)) {
        if (!rUrl.endsWith("/favicon.ico") && local404s.length < 30) {
          local404s.push({ url: rUrl.slice(LOCAL_BASE.length), status });
        }
      } else if (externalFailures.length < 20) {
        externalFailures.push({ url: rUrl.slice(0, 200), status });
      }
    }
  });
  page.on("requestfailed", (req) => {
    const rUrl = req.url();
    if (rUrl.startsWith(LOCAL_BASE) && !rUrl.endsWith("/favicon.ico") && local404s.length < 30) {
      local404s.push({ url: rUrl.slice(LOCAL_BASE.length), error: req.failure()?.errorText || "failed" });
    }
  });

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.waitForTimeout(2500);

    const probe1 = await page.evaluate(async () => {
      const canvases = [...document.querySelectorAll("canvas")].map((c) => {
        const rect = c.getBoundingClientRect();
        return {
          w: c.width,
          h: c.height,
          cssW: Math.round(rect.width),
          cssH: Math.round(rect.height),
        };
      });
      const svgs = document.querySelectorAll("svg").length;
      const bodyText = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400);

      const fps = await new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        let done = false;
        const safety = setTimeout(() => {
          if (!done) {
            done = true;
            resolve(frames);
          }
        }, 2500);
        function tick() {
          if (done) return;
          frames++;
          const elapsed = performance.now() - start;
          if (elapsed >= 550) {
            done = true;
            clearTimeout(safety);
            resolve(Math.round((frames * 1000) / elapsed));
          } else {
            requestAnimationFrame(tick);
          }
        }
        requestAnimationFrame(tick);
      });

      const buttons = [...document.querySelectorAll("button, a, [role='button'], .btn, [onclick]")]
        .filter((el) => el.offsetParent !== null)
        .map((el) => ({
          text: (el.innerText || el.value || "").trim().slice(0, 40),
          rect: el.getBoundingClientRect().toJSON(),
        }))
        .slice(0, 25);

      return { canvases, svgs, bodyText, fps, buttons };
    });

    const buf1 = await page.screenshot({ path: path.join(shotDir, "01_initial.png"), timeout: 10000 });

    // Interactive Playtest Simulation
    const startRegex = /deploy|play|start|launch|begin|continue|enter|go|dive|embark|ready|fight|new game|开始|进入|出发|试玩|继续|挑战|プレイ|始める|スタート|jugar/i;
    const matchedBtn = probe1.buttons.find((b) => startRegex.test(b.text) && b.rect.width > 10 && b.rect.height > 10);
    let clickedStart = null;
    if (matchedBtn) {
      clickedStart = matchedBtn.text;
      await page.mouse
        .click(matchedBtn.rect.left + matchedBtn.rect.width / 2, matchedBtn.rect.top + matchedBtn.rect.height / 2)
        .catch(() => {});
    } else if (probe1.canvases.length > 0) {
      const c = probe1.canvases[0];
      await page.mouse.click(Math.min(640, Math.max(100, c.cssW / 2)), Math.min(360, Math.max(100, c.cssH / 2))).catch(() => {});
    } else {
      await page.mouse.click(640, 360).catch(() => {});
    }

    await page.waitForTimeout(900);
    // Mouse sweep & drag across center
    await page.mouse.move(640, 360).catch(() => {});
    await page.mouse.down().catch(() => {});
    await page.mouse.move(740, 320, { steps: 6 }).catch(() => {});
    await page.mouse.up().catch(() => {});
    await page.mouse.click(640, 360).catch(() => {});

    // Realistic game keys
    for (const key of ["KeyW", "KeyD", "ArrowRight", "ArrowUp", "Space", "Enter"]) {
      await page.keyboard.down(key).catch(() => {});
      await page.waitForTimeout(80);
      await page.keyboard.up(key).catch(() => {});
    }

    await page.waitForTimeout(1000);

    const probe2 = await page.evaluate(async () => {
      const fps = await new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        let done = false;
        const safety = setTimeout(() => {
          if (!done) {
            done = true;
            resolve(frames);
          }
        }, 2500);
        function tick() {
          if (done) return;
          frames++;
          const elapsed = performance.now() - start;
          if (elapsed >= 550) {
            done = true;
            clearTimeout(safety);
            resolve(Math.round((frames * 1000) / elapsed));
          } else {
            requestAnimationFrame(tick);
          }
        }
        requestAnimationFrame(tick);
      });
      const bodyText = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400);
      return { fps, bodyText };
    });

    const buf2 = await page.screenshot({ path: path.join(shotDir, "02_active.png"), timeout: 10000 });
    const imgMetrics = await computeImageMetrics(metricsPage, buf1, buf2);

    const backendDeps = manifestEntry?.detectedBackendDeps || [];
    const needsMediaOrBackend = backendDeps.some((d) =>
      /WebSocket|WebRTC|Camera|Microphone/i.test(d)
    );

    let runtimeStatus;
    if (imgMetrics.isBlank && probe1.canvases.length === 0 && probe1.svgs === 0 && probe1.bodyText.length < 20) {
      runtimeStatus = "broken";
    } else if (needsMediaOrBackend && (externalFailures.length > 0 || consoleErrors.some((e) => /websocket|media|camera|getUserMedia/i.test(e)))) {
      runtimeStatus = "needs_backend_or_media";
    } else if (local404s.length > 0) {
      runtimeStatus = imgMetrics.isBlank ? "partial_assets" : "playable_with_warnings";
    } else if (pageErrors.length > 0 || consoleErrors.length > 0) {
      runtimeStatus = imgMetrics.isBlank ? "broken" : "playable_with_warnings";
    } else if (needsMediaOrBackend) {
      runtimeStatus = "needs_backend_or_media";
    } else if (imgMetrics.isBlank) {
      runtimeStatus = "broken";
    } else {
      runtimeStatus = "playable";
    }

    return {
      slug: game.slug,
      runtimeStatus,
      fps: Math.max(probe1.fps || 0, probe2.fps || 0),
      canvasCount: probe1.canvases.length,
      primaryCanvas: probe1.canvases[0] || null,
      svgCount: probe1.svgs,
      isBlank: imgMetrics.isBlank,
      nonBlankPct: imgMetrics.nonBlankPct,
      pixelDiffPct: imgMetrics.diffPct != null ? Number(imgMetrics.diffPct.toFixed(2)) : 0,
      clickedStart,
      initialTextSnippet: probe1.bodyText,
      activeTextSnippet: probe2.bodyText,
      consoleErrors: [...new Set(consoleErrors)].slice(0, 15),
      consoleWarnings: [...new Set(consoleWarnings)].slice(0, 10),
      pageErrors: [...new Set(pageErrors)].slice(0, 10),
      local404s,
      externalFailures,
      screenshots: ["01_initial.png", "02_active.png"],
    };
  } catch (err) {
    return {
      slug: game.slug,
      runtimeStatus: "broken",
      fps: 0,
      canvasCount: 0,
      consoleErrors: [err.message],
      pageErrors: [err.message],
      local404s,
      externalFailures,
      screenshots: fs.existsSync(path.join(shotDir, "01_initial.png")) ? ["01_initial.png"] : [],
      notes: `Playtest timeout/error: ${err.message}`,
    };
  } finally {
    await ctx.close();
  }
}

async function runWithTimeout(promise, ms, slug) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Hard timeout ${ms}ms on ${slug}`)), ms)),
  ]);
}

async function main() {
  const args = process.argv.slice(2);
  const isSmoke = args.includes("--smoke");
  const slugArg = args.find((a) => a.startsWith("--slug="))?.slice(7);
  const slugsArg = args.find((a) => a.startsWith("--slugs="))?.slice(8);

  const catalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  const manifest = JSON.parse(await fsp.readFile(path.join(ROOT, "data/download-manifest.json"), "utf8"));
  const manifestMap = new Map(manifest.entries.map((e) => [e.slug, e]));

  let targetGames = catalog.games;
  let mergeMode = false;
  if (isSmoke) {
    targetGames = catalog.games.filter((g) => ["sublevel-07-fps-repro", "saltline-fable-5-2-fps"].includes(g.slug));
  } else if (slugArg) {
    targetGames = catalog.games.filter((g) => g.slug === slugArg);
  } else if (slugsArg) {
    const slugSet = new Set(slugsArg.split(",").map((s) => s.trim()).filter(Boolean));
    targetGames = catalog.games.filter((g) => slugSet.has(g.slug));
    mergeMode = true;
  }

  console.log(`Launching Chrome for ${targetGames.length} game playtest(s)...`);
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--use-gl=angle",
      "--use-angle=metal",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });

  const metricsCtx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  const metricsPage = await metricsCtx.newPage();

  const results = [];
  let idx = 0;
  let rescuedTotal = 0;

  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= targetGames.length) break;
      const game = targetGames[i];
      const mEntry = manifestMap.get(game.slug);

      let res;
      if (!mEntry || mEntry.status === "blocked_antibot" || mEntry.status === "unreachable" || !mEntry.entryFile) {
        res = {
          slug: game.slug,
          runtimeStatus: mEntry?.status === "blocked_antibot" ? "blocked_antibot" : "broken",
          fps: 0,
          canvasCount: 0,
          isBlank: true,
          pixelDiffPct: 0,
          consoleErrors: [],
          pageErrors: [],
          local404s: [],
          externalFailures: [],
          screenshots: [],
          notes: mEntry?.notes || "Game files unavailable locally",
        };
      } else {
        try {
          res = await runWithTimeout(runSingleLocalPlaytest(browser, metricsPage, game, mEntry), 40000, game.slug);
          // Dynamic Asset Rescue Pass if local 404s occurred on an author-hosted game
          if (game.hostingType === "author-hosted" && res.local404s && res.local404s.length > 0) {
            const rescued = await runWithTimeout(rescueDynamicAssets(browser, game, mEntry), 22000, game.slug).catch(() => 0);
            if (rescued > 0) {
              rescuedTotal += rescued;
              res = await runWithTimeout(runSingleLocalPlaytest(browser, metricsPage, game, mEntry), 40000, game.slug);
              res.rescuedAssets = rescued;
            }
          }
        } catch (err) {
          res = {
            slug: game.slug,
            runtimeStatus: "broken",
            fps: 0,
            consoleErrors: [err.message],
            pageErrors: [err.message],
            local404s: [],
            screenshots: [],
          };
        }
      }

      results[i] = res;
      const count = results.filter(Boolean).length;
      if (isSmoke || count % 10 === 0 || count === targetGames.length) {
        console.log(
          `  [${count}/${targetGames.length}] ${game.slug} -> ${res.runtimeStatus} (fps=${res.fps}, diff=${res.pixelDiffPct ?? 0}%, err=${res.consoleErrors?.length || 0}, 404=${res.local404s?.length || 0})`
        );
      }
    }
  }

  try {
    const concurrency = isSmoke ? 1 : 3;
    await Promise.all(Array.from({ length: concurrency }, worker));
  } finally {
    await metricsCtx.close();
    await browser.close();
  }

  if (isSmoke) {
    console.log("Smoke test results:", JSON.stringify(results, null, 2));
    return;
  }

  // Persist updated manifest if dynamic rescue added files
  if (rescuedTotal > 0) {
    manifest.totalFiles = manifest.entries.reduce((s, e) => s + (e.fileCount || 0), 0);
    manifest.totalBytes = manifest.entries.reduce((s, e) => s + (e.totalBytes || 0), 0);
    manifest.byStatus = {};
    for (const e of manifest.entries) {
      manifest.byStatus[e.status] = (manifest.byStatus[e.status] || 0) + 1;
    }
    await fsp.writeFile(path.join(ROOT, "data/download-manifest.json"), JSON.stringify(manifest, null, 2));
    console.log(`Updated download-manifest.json after rescuing ${rescuedTotal} runtime assets.`);
  }

  let finalResults = results;
  if (mergeMode && fs.existsSync(path.join(ROOT, "data/playtest-results.json"))) {
    const prev = JSON.parse(await fsp.readFile(path.join(ROOT, "data/playtest-results.json"), "utf8"));
    const updatedMap = new Map(results.map((r) => [r.slug, r]));
    finalResults = (prev.results || []).map((r) => updatedMap.get(r.slug) || r);
  }

  const byRuntimeStatus = {};
  for (const r of finalResults) {
    byRuntimeStatus[r.runtimeStatus] = (byRuntimeStatus[r.runtimeStatus] || 0) + 1;
  }
  const output = {
    testedAt: new Date().toISOString(),
    totalGames: finalResults.length,
    byRuntimeStatus,
    results: finalResults,
  };
  await fsp.writeFile(path.join(ROOT, "data/playtest-results.json"), JSON.stringify(output, null, 2));
  console.log("Playtest complete:", byRuntimeStatus);
}

main().catch((err) => {
  console.error("FATAL in 03_dynamic_capture:", err);
  process.exit(1);
});
