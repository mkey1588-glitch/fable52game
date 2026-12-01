import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";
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
  let rel = pathname.startsWith(baseDir)
    ? pathname.slice(baseDir.length).replace(/^\/+/, "")
    : path.posix.join("__origin__", pathname.replace(/^\/+/, ""));
  if (!rel || rel.endsWith("/")) return null;
  return rel.split("/").filter((s) => s && s !== "." && s !== "..").join("/") || null;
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
        const r = d1[i], gr = d1[i + 1], bl = d1[i + 2];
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
          const delta = Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]);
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
  if (!game.externalUrl || /github\.com/i.test(manifestEntry.finalUrl || "")) return 0;
  const gameDir = path.join(ROOT, "games", game.slug);
  let finalOrigin;
  try {
    finalOrigin = new URL(manifestEntry.finalUrl || game.externalUrl).origin;
  } catch {
    return 0;
  }
  const baseDir = manifestEntry.baseDir || "/";
  const existingFiles = new Set(manifestEntry.files || []);
  let totalBytes = manifestEntry.totalBytes || 0;
  let rescuedCount = 0;

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  page.on("dialog", (d) => d.dismiss().catch(() => {}));

  const pendingWrites = [];
  let antiBotHit = false;

  page.on("response", (res) => {
    try {
      const url = new URL(res.url());
      if (url.origin !== finalOrigin || res.status() !== 200) return;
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
    await page.goto(game.externalUrl, { waitUntil: "domcontentloaded", timeout: 14000 }).catch(() => {});
    await page.waitForTimeout(2500);
    if (!antiBotHit) {
      await page.evaluate(() => {
        const re = /play|start|launch|begin|continue|enter|explore|open|generate|开始|进入/i;
        const btns = [...document.querySelectorAll("button, a, [role='button']")];
        const target = btns.find((b) => re.test((b.innerText || "").trim()) && b.offsetParent !== null);
        if (target) target.click();
      }).catch(() => {});
      await page.waitForTimeout(2200);
    }
    await Promise.all(pendingWrites);
  } finally {
    await ctx.close();
  }

  if (rescuedCount > 0) {
    manifestEntry.files = [...existingFiles];
    manifestEntry.fileCount = existingFiles.size;
    manifestEntry.totalBytes = totalBytes;
    if (manifestEntry.status === "partial_assets") manifestEntry.status = "downloaded_multifile";
    manifestEntry.notes = `${manifestEntry.notes || ""}; rescued ${rescuedCount} runtime assets`.replace(/^;\s*/, "");
  }
  return rescuedCount;
}

async function runSinglePlaytest(browser, metricsPage, game, manifestEntry) {
  const shotDir = path.join(ROOT, "playtest_screenshots", game.slug);
  await fsp.mkdir(shotDir, { recursive: true });
  const url = `${LOCAL_BASE}/games/${game.slug}/`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);

  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const local404s = [];
  const externalFailures = [];

  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("console", (msg) => {
    const t = msg.text();
    if (msg.type() === "error" && consoleErrors.length < 20) consoleErrors.push(t.slice(0, 300));
    else if (msg.type() === "warning" && consoleWarnings.length < 15) consoleWarnings.push(t.slice(0, 200));
  });
  page.on("pageerror", (err) => {
    if (pageErrors.length < 15) pageErrors.push(String(err.message || err).slice(0, 300));
  });
  page.on("response", (res) => {
    const status = res.status();
    if (status >= 400) {
      const rUrl = res.url();
      if (rUrl.startsWith(LOCAL_BASE)) {
        if (!rUrl.endsWith("/favicon.ico") && local404s.length < 30) local404s.push({ url: rUrl.slice(LOCAL_BASE.length), status });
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
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 14000 });
    await page.waitForTimeout(2200);

    const probe1 = await page.evaluate(async () => {
      const canvases = [...document.querySelectorAll("canvas")].map((c) => {
        const rect = c.getBoundingClientRect();
        return { w: c.width, h: c.height, cssW: Math.round(rect.width), cssH: Math.round(rect.height) };
      });
      const svgs = document.querySelectorAll("svg").length;
      const bodyText = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400);
      const fps = await new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        let done = false;
        const safety = setTimeout(() => { if (!done) { done = true; resolve(frames); } }, 2000);
        function tick() {
          if (done) return;
          frames++;
          const elapsed = performance.now() - start;
          if (elapsed >= 550) { done = true; clearTimeout(safety); resolve(Math.round((frames * 1000) / elapsed)); }
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      const buttons = [...document.querySelectorAll("button, a, [role='button'], .btn, [onclick]")]
        .filter((el) => el.offsetParent !== null)
        .map((el) => ({ text: (el.innerText || el.value || "").trim().slice(0, 40), rect: el.getBoundingClientRect().toJSON() }))
        .slice(0, 25);
      return { canvases, svgs, bodyText, fps, buttons };
    });

    const buf1 = await page.screenshot({ path: path.join(shotDir, "01_initial.png"), timeout: 10000 });

    const startRegex = /deploy|play|start|launch|begin|continue|enter|go|dive|explore|embark|ready|fight|new game|open|generate|开始|进入/i;
    const matchedBtn = probe1.buttons.find((b) => startRegex.test(b.text) && b.rect.width > 10 && b.rect.height > 10);
    let clickedStart = null;
    if (matchedBtn) {
      clickedStart = matchedBtn.text;
      await page.mouse.click(matchedBtn.rect.left + matchedBtn.rect.width / 2, matchedBtn.rect.top + matchedBtn.rect.height / 2).catch(() => {});
    } else if (probe1.canvases.length > 0) {
      const c = probe1.canvases[0];
      await page.mouse.click(Math.min(640, Math.max(100, c.cssW / 2)), Math.min(360, Math.max(100, c.cssH / 2))).catch(() => {});
    } else {
      await page.mouse.click(640, 360).catch(() => {});
    }

    await page.waitForTimeout(800);
    await page.mouse.move(640, 360).catch(() => {});
    await page.mouse.down().catch(() => {});
    await page.mouse.move(740, 320, { steps: 6 }).catch(() => {});
    await page.mouse.up().catch(() => {});
    await page.mouse.click(640, 360).catch(() => {});

    for (const key of ["KeyW", "KeyD", "ArrowRight", "ArrowUp", "Space", "Enter"]) {
      await page.keyboard.down(key).catch(() => {});
      await page.waitForTimeout(70);
      await page.keyboard.up(key).catch(() => {});
    }
    await page.waitForTimeout(850);

    const probe2 = await page.evaluate(async () => {
      const fps = await new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        let done = false;
        const safety = setTimeout(() => { if (!done) { done = true; resolve(frames); } }, 2000);
        function tick() {
          if (done) return;
          frames++;
          const elapsed = performance.now() - start;
          if (elapsed >= 550) { done = true; clearTimeout(safety); resolve(Math.round((frames * 1000) / elapsed)); }
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      const bodyText = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400);
      return { fps, bodyText };
    });

    const buf2 = await page.screenshot({ path: path.join(shotDir, "02_active.png"), timeout: 10000 });
    const imgMetrics = await computeImageMetrics(metricsPage, buf1, buf2);

    const backendDeps = manifestEntry?.detectedBackendDeps || [];
    const needsMediaOrBackend = backendDeps.some((d) => /WebSocket|WebRTC|Camera|Microphone/i.test(d));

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
      isBlank: true,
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

function runWithTimeout(promise, ms, slug) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`Hard timeout ${ms}ms on ${slug}`)), ms))]);
}

/* ==================== Static Analysis (matching 04_static_analyze.mjs) ==================== */
async function walkDir(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...(await walkDir(full, base)));
    else if (ent.isFile()) {
      const st = await fsp.stat(full);
      out.push({ rel: path.relative(base, full).split(path.sep).join("/"), abs: full, bytes: st.size, ext: path.extname(ent.name).toLowerCase() });
    }
  }
  return out;
}

function isVendorChunk(text) {
  if (!text) return false;
  const head = text.slice(0, 600);
  if (/three(?:\.module)?\.min\.js|THREE\.REVISION|Copyright.*Three\.js authors|The MIT License.*mrdoob|PixiJS|@dimforge\/rapier|cannon-es/i.test(head)) return true;
  const firstNl = text.indexOf("\n");
  if ((firstNl === -1 && text.length > 35000) || firstNl > 35000) {
    if (/THREE\.|WebGLRenderer|BufferGeometry/.test(head) && text.length > 150000) return true;
  }
  return false;
}

function stripMinifiedLines(code) {
  const lines = code.split("\n");
  const kept = [];
  let skippedBytes = 0;
  let skippedLines = 0;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (ln.length > 2200) {
      skippedBytes += ln.length;
      skippedLines++;
      continue;
    }
    kept.push({ lineNo: i + 1, text: ln });
  }
  return { kept, skippedBytes, skippedLines, totalLines: lines.length };
}

function detectTechAndMetrics(allText, files) {
  const engines = [];
  const addEng = (name) => { if (!engines.includes(name)) engines.push(name); };
  if (/THREE\.|from\s+['"]three['"]|three\.min\.js|three\.module/i.test(allText)) {
    const rev = allText.match(/REVISION\s*[:=]\s*['"]?(\d+r?\w*)['"]?|three@(\d+\.\d+\.\d+)/i);
    addEng(rev ? `Three.js (${rev[1] || rev[2]})` : "Three.js");
  }
  if (/PIXI\.|pixi\.min\.js|from\s+['"]pixi\.js['"]/i.test(allText)) addEng("PixiJS");
  if (/Phaser\./i.test(allText)) addEng("Phaser");
  if (/BABYLON\./i.test(allText)) addEng("Babylon.js");
  if (/RAPIER|@dimforge\/rapier/i.test(allText)) addEng("Rapier Physics");
  if (/CANNON\./i.test(allText)) addEng("Cannon.js");
  if (/Matter\.Engine/i.test(allText)) addEng("Matter.js");
  if (/__NEXT_DATA__|__next_f|_next\/static/i.test(allText)) addEng("Next.js");
  if (/createRoot\(|React\.createElement|react-dom|from\s+['"]react['"]/i.test(allText)) addEng("React");
  if (files.some((f) => f.ext === ".wasm") || /WebAssembly\.instantiate/i.test(allText)) addEng("WebAssembly");
  if (files.some((f) => f.ext === ".glb" || f.ext === ".gltf") || /GLTFLoader/i.test(allText)) addEng("glTF / 3D Assets");
  if (/mediapipe|HandLandmarker|FaceLandmarker/i.test(allText)) addEng("MediaPipe");
  if (/navigator\.gpu|requestAdapter\s*\(/i.test(allText)) addEng("WebGPU");
  else if (/getContext\(\s*['"]webgl2['"]/i.test(allText)) addEng("WebGL2");
  else if (/getContext\(\s*['"]webgl['"]|WebGLRenderer/i.test(allText)) addEng("WebGL");
  if (/getContext\(\s*['"]2d['"]/i.test(allText)) addEng("Canvas 2D");
  if (/<svg[\s>]/i.test(allText) && !engines.some((e) => e.includes("Three") || e.includes("Canvas"))) addEng("SVG");
  if (/AudioContext|webkitAudioContext/i.test(allText)) addEng("Web Audio API");

  return {
    engines,
    hasAudioApi: /AudioContext|webkitAudioContext|createOscillator/i.test(allText),
    hasWebSocket: /\bnew\s+WebSocket\b|\bsocket\.io\b/i.test(allText),
    hasWebRTC: /\bRTCPeerConnection\b|\bPeerJS\b/i.test(allText),
    hasGetUserMedia: /getUserMedia\s*\(/i.test(allText),
    hasLocalStorage: /\blocalStorage\b|\bindexedDB\b/i.test(allText),
    hasRafLoop: /\brequestAnimationFrame\b/.test(allText),
    hasDeltaClamp: /Math\.min\s*\([^)]*(?:0\.0\d|0\.1|1\s*\/\s*30|1\s*\/\s*20)/.test(allText),
    hasFixedTimestep: /fixedStep|FIXED_DT|accumulator\s*[-+]=/i.test(allText),
    disposeCount: (allText.match(/\.dispose\s*\(/g) || []).length,
    hasDprClamp: /Math\.min\s*\([^)]*devicePixelRatio/i.test(allText),
    hasResizeHandler: /addEventListener\s*\(\s*['"]resize['"]/i.test(allText),
    hasVisibilityPause: /visibilitychange|document\.hidden/i.test(allText),
    hasPointerLock: /requestPointerLock/i.test(allText),
    hasPointerLockError: /pointerlockerror/i.test(allText),
    hasTouchSupport: /touchstart|touchmove|pointerdown|ontouchstart/i.test(allText),
    hasMuteToggle: /mute|muted|KeyM/i.test(allText),
    hasEval: /\beval\s*\(|new\s+Function\s*\(/.test(allText),
    innerHtmlCount: (allText.match(/\.innerHTML\s*[+=]?=/g) || []).length,
  };
}

function buildDigest(slug, files, gameCodeBlocks, metrics, isMinified, totalLines, totalBytes) {
  const parts = [];
  parts.push(`=== CODE DIGEST: ${slug} ===`);
  parts.push(`Files: ${files.length} | Total Bytes: ${totalBytes} (${(totalBytes / 1024).toFixed(1)} KB) | Lines: ${totalLines} | Minified: ${isMinified}`);
  parts.push(`Engines: ${metrics.engines.join(", ") || "Vanilla DOM"}`);
  parts.push(`Metrics: rAF=${metrics.hasRafLoop}, dtClamp=${metrics.hasDeltaClamp}, fixedStep=${metrics.hasFixedTimestep}, dprClamp=${metrics.hasDprClamp}, disposeCount=${metrics.disposeCount}, resize=${metrics.hasResizeHandler}, visibilityPause=${metrics.hasVisibilityPause}, pointerLock=${metrics.hasPointerLock} (errHandler=${metrics.hasPointerLockError}), touch=${metrics.hasTouchSupport}, audio=${metrics.hasAudioApi}, mute=${metrics.hasMuteToggle}, storage=${metrics.hasLocalStorage}, ws=${metrics.hasWebSocket}, webrtc=${metrics.hasWebRTC}, cam=${metrics.hasGetUserMedia}, innerHTML=${metrics.innerHtmlCount}, eval=${metrics.hasEval}`);
  parts.push(`File Tree (top 25): ${files.slice(0, 25).map((f) => `${f.rel} (${(f.bytes / 1024).toFixed(1)}KB)`).join(", ")}`);

  const allCleanLines = [];
  for (const blk of gameCodeBlocks) {
    if (blk.kept.length > 0) {
      allCleanLines.push(`--- [${blk.label}] (${blk.totalLines} lines, skipped ${blk.skippedLines} minified lines) ---`);
      for (const l of blk.kept) allCleanLines.push(`${l.lineNo}: ${l.text}`);
    }
  }
  const defs = [];
  for (const line of allCleanLines) {
    if (/^\d+:\s*(?:export\s+)?(?:async\s+)?(?:function\s+\w+|class\s+\w+|const\s+[A-Z0-9_]{3,}\s*=|const\s+\w+\s*=\s*(?:\{|function|\([^)]*\)\s*=>))/.test(line)) {
      defs.push(line.slice(0, 140));
    }
    if (defs.length >= 45) break;
  }
  if (defs.length > 0) {
    parts.push("\n--- KEY SYMBOLS & CONSTANTS ---");
    parts.push(defs.join("\n"));
  }
  if (allCleanLines.length > 0) {
    parts.push("\n--- CODE SLICES ---");
    const n = allCleanLines.length;
    const sliceRanges = n <= 180 ? [[0, n]] : [[0, 65], [Math.floor(n * 0.42), Math.floor(n * 0.42) + 65], [Math.max(0, n - 65), n]];
    for (const [s, e] of sliceRanges) {
      parts.push(`[Slice lines ${s}..${e} of ${n} readable lines]`);
      parts.push(allCleanLines.slice(s, e).join("\n"));
    }
  } else {
    parts.push("\n--- NOTE: Primary JS bundle is heavily minified / single-line (e.g., Vite/Next.js/WASM build) ---");
  }
  let digest = parts.join("\n");
  if (digest.length > 8200) digest = digest.slice(0, 8200) + "\n... [digest truncated at 8.2 KB]";
  return digest;
}

async function analyzeGame(game, mEntry) {
  const gameDir = path.join(ROOT, "games", game.slug);
  const files = await walkDir(gameDir);
  if (files.length === 0) {
    const digest = `=== CODE DIGEST: ${game.slug} ===\nNo local files mirrored (status=${mEntry?.status || "unreachable"}; ${mEntry?.notes || ""}).`;
    await fsp.writeFile(path.join(ROOT, "data/code-digests", `${game.slug}.txt`), digest);
    return {
      slug: game.slug, fileCount: 0, totalBytes: 0, totalLines: 0, isMinified: false, engines: [],
      hasAudioApi: false, hasTouchSupport: false, hasDeltaClamp: false, disposeCount: 0, digestFile: `data/code-digests/${game.slug}.txt`,
    };
  }
  files.sort((a, b) => (a.rel === "index.html" ? -1 : b.rel === "index.html" ? 1 : a.rel.localeCompare(b.rel)));
  let totalBytes = 0, totalLines = 0, minifiedDetected = false;
  const textSamples = [], gameCodeBlocks = [];

  for (const f of files) {
    totalBytes += f.bytes;
    if ([".html", ".htm", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".css", ".glsl", ".vert", ".frag", ".py"].includes(f.ext)) {
      if (f.bytes > 15 * 1024 * 1024) continue;
      const content = await fsp.readFile(f.abs, "utf8").catch(() => "");
      if (!content) continue;
      totalLines += content.split("\n").length;
      if (f.rel === "index.html") {
        textSamples.push(content);
        const $ = cheerio.load(content);
        $("script:not([src])").each((idx, el) => {
          const js = $(el).html() || "";
          if (!js.trim()) return;
          if (isVendorChunk(js)) { textSamples.push(js.slice(0, 2000)); return; }
          const stripped = stripMinifiedLines(js);
          if (stripped.skippedLines > 0 && stripped.kept.length < 15) minifiedDetected = true;
          gameCodeBlocks.push({ label: `index.html <script #${idx + 1}>`, ...stripped });
        });
        if (gameCodeBlocks.length === 0) gameCodeBlocks.push({ label: "index.html", ...stripMinifiedLines(content.slice(0, 12000)) });
      } else if ([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py"].includes(f.ext)) {
        if (isVendorChunk(content)) { textSamples.push(content.slice(0, 4000)); continue; }
        textSamples.push(content.slice(0, 600000));
        if (gameCodeBlocks.length < 8) {
          const stripped = stripMinifiedLines(content);
          if (stripped.skippedLines > 0 && stripped.kept.length < 15) minifiedDetected = true;
          gameCodeBlocks.push({ label: f.rel, ...stripped });
        }
      } else if (f.ext === ".css" || f.ext === ".glsl") {
        textSamples.push(content.slice(0, 50000));
      }
    }
  }
  const allText = textSamples.join("\n");
  const metrics = detectTechAndMetrics(allText, files);
  const isMinified = minifiedDetected || (gameCodeBlocks.length > 0 && gameCodeBlocks.every((b) => b.kept.length < 10 && b.skippedBytes > 8000));
  const digest = buildDigest(game.slug, files, gameCodeBlocks, metrics, isMinified, totalLines, totalBytes);
  await fsp.writeFile(path.join(ROOT, "data/code-digests", `${game.slug}.txt`), digest);
  return { slug: game.slug, fileCount: files.length, totalBytes, totalLines, isMinified, ...metrics, digestFile: `data/code-digests/${game.slug}.txt` };
}

async function main() {
  const catalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  const manifest = JSON.parse(await fsp.readFile(path.join(ROOT, "data/download-manifest.json"), "utf8"));
  const prevPt = JSON.parse(await fsp.readFile(path.join(ROOT, "data/playtest-results.v1-112.backup.json"), "utf8"));
  const prevSa = JSON.parse(await fsp.readFile(path.join(ROOT, "data/static-analysis.v1-112.backup.json"), "utf8"));

  const manifestMap = new Map((manifest.entries || []).map((e) => [e.slug, e]));
  const prevPtMap = new Map((prevPt.results || []).map((r) => [r.slug, r]));
  const prevSaMap = new Map((prevSa.entries || []).map((a) => [a.slug, a]));

  const todo = catalog.games.filter((g) => !prevPtMap.has(g.slug));
  console.log(`[1/3] Headless Chrome playtests for ${todo.length} incremental works...`);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=metal", "--autoplay-policy=no-user-gesture-required"],
  });
  const metricsCtx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  const metricsPage = await metricsCtx.newPage();

  const newPtResults = new Array(todo.length);
  let idx = 0, rescuedTotal = 0;

  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= todo.length) break;
      const game = todo[i];
      const mEntry = manifestMap.get(game.slug);
      let res;
      if (!mEntry || mEntry.status === "blocked_antibot" || mEntry.status === "auth_gated" || mEntry.status === "unreachable" || mEntry.status === "source_only_unbuilt" || !mEntry.entryFile) {
        res = {
          slug: game.slug,
          runtimeStatus: mEntry?.status === "blocked_antibot" || mEntry?.status === "auth_gated" || mEntry?.status === "source_only_unbuilt" ? mEntry.status : "broken",
          fps: 0, canvasCount: 0, isBlank: true, pixelDiffPct: 0,
          consoleErrors: [], pageErrors: [], local404s: [], externalFailures: [], screenshots: [],
          notes: mEntry?.notes || "Unavailable locally",
        };
      } else {
        try {
          res = await runWithTimeout(runSinglePlaytest(browser, metricsPage, game, mEntry), 36000, game.slug);
          if (res.local404s?.length > 0 && game.externalUrl && !/github\.com/i.test(mEntry.finalUrl || "")) {
            const rescued = await runWithTimeout(rescueDynamicAssets(browser, game, mEntry), 20000, game.slug).catch(() => 0);
            if (rescued > 0) {
              rescuedTotal += rescued;
              res = await runWithTimeout(runSinglePlaytest(browser, metricsPage, game, mEntry), 36000, game.slug);
              res.rescuedAssets = rescued;
            }
          }
        } catch (err) {
          res = { slug: game.slug, runtimeStatus: "broken", fps: 0, consoleErrors: [err.message], pageErrors: [err.message], local404s: [], screenshots: [] };
        }
      }
      newPtResults[i] = res;
      const doneCount = newPtResults.filter(Boolean).length;
      if (doneCount % 15 === 0 || doneCount === todo.length) {
        console.log(`  [${doneCount}/${todo.length}] ${game.slug} -> ${res.runtimeStatus} (fps=${res.fps}, diff=${res.pixelDiffPct ?? 0}%, 404=${res.local404s?.length || 0})`);
      }
    }
  }

  try {
    await Promise.all(Array.from({ length: 3 }, worker));
  } finally {
    await metricsCtx.close();
    await browser.close();
  }

  if (rescuedTotal > 0) {
    manifest.totalFiles = manifest.entries.reduce((s, e) => s + (e.fileCount || 0), 0);
    manifest.totalBytes = manifest.entries.reduce((s, e) => s + (e.totalBytes || 0), 0);
    manifest.byStatus = {};
    for (const e of manifest.entries) manifest.byStatus[e.status] = (manifest.byStatus[e.status] || 0) + 1;
    await fsp.writeFile(path.join(ROOT, "data/download-manifest.json"), JSON.stringify(manifest, null, 2));
    console.log(`Rescued ${rescuedTotal} dynamic runtime assets.`);
  }

  const ptBySlug = new Map(newPtResults.map((r) => [r.slug, r]));
  const mergedPtResults = catalog.games.map((g) => prevPtMap.get(g.slug) || ptBySlug.get(g.slug));
  const byRuntimeStatus = {};
  for (const r of mergedPtResults) byRuntimeStatus[r.runtimeStatus] = (byRuntimeStatus[r.runtimeStatus] || 0) + 1;

  await fsp.writeFile(path.join(ROOT, "data/playtest-results.json"), JSON.stringify({ testedAt: new Date().toISOString(), totalGames: mergedPtResults.length, byRuntimeStatus, results: mergedPtResults }, null, 2));
  console.log("Playtest breakdown (unified):", byRuntimeStatus);

  console.log(`\n[2/3] Static analysis for ${todo.length} incremental works...`);
  await fsp.mkdir(path.join(ROOT, "data/code-digests"), { recursive: true });
  const newSaMap = new Map();
  for (let i = 0; i < todo.length; i++) {
    const g = todo[i];
    const sa = await analyzeGame(g, manifestMap.get(g.slug));
    newSaMap.set(g.slug, sa);
    // Enrich incremental catalog tags/size/platform
    g.fileSizeKb = sa.totalBytes > 0 ? Math.max(1, Math.round(sa.totalBytes / 1024)) : null;
    if (sa.hasTouchSupport) {
      g.platform = "mobile";
      g.touch = 1;
    }
    const tags = new Set(g.techTags || []);
    for (const eng of sa.engines || []) tags.add(eng.split(" (")[0]);
    if (sa.hasAudioApi) tags.add("Web Audio API");
    if (sa.fileCount === 1) tags.add("Single File");
    g.techTags = [...tags];
  }

  const mergedSaEntries = catalog.games.map((g) => prevSaMap.get(g.slug) || newSaMap.get(g.slug));
  const engineStats = {};
  for (const e of mergedSaEntries) {
    for (const eng of e.engines || []) engineStats[eng] = (engineStats[eng] || 0) + 1;
  }
  await fsp.writeFile(path.join(ROOT, "data/static-analysis.json"), JSON.stringify({ analyzedAt: new Date().toISOString(), totalGames: mergedSaEntries.length, engineStats, entries: mergedSaEntries }, null, 2));

  console.log("[3/3] Updating catalog.json with enriched techTags & sizes...");
  await fsp.writeFile(path.join(ROOT, "data/catalog.json"), JSON.stringify(catalog, null, 2));
  console.log("Done! Engine stats (unified):", engineStats);
}

main().catch((err) => {
  console.error("FATAL in 12_playtest_and_analyze_incremental:", err);
  process.exit(1);
});
