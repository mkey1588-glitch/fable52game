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
      return { isBlank, nonBlankPct: Number(nonBlankPct.toFixed(2)), diffPct };
    },
    { b1, b2 }
  );
}

async function rescueDynamicAssets(browser, game, manifestEntry) {
  if (!game.externalUrl) return 0;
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

  const consoleErrors = [], consoleWarnings = [], pageErrors = [], local404s = [], externalFailures = [];
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("console", (m) => {
    const t = m.text();
    if (m.type() === "error" && consoleErrors.length < 20) consoleErrors.push(t.slice(0, 300));
    else if (m.type() === "warning" && consoleWarnings.length < 15) consoleWarnings.push(t.slice(0, 200));
  });
  page.on("pageerror", (e) => { if (pageErrors.length < 15) pageErrors.push(String(e.message || e).slice(0, 300)); });
  page.on("response", (res) => {
    const s = res.status();
    if (s >= 400) {
      const u = res.url();
      if (u.startsWith(LOCAL_BASE)) {
        if (!u.endsWith("/favicon.ico") && local404s.length < 30) local404s.push({ url: u.slice(LOCAL_BASE.length), status: s });
      } else if (externalFailures.length < 20) externalFailures.push({ url: u.slice(0, 200), status: s });
    }
  });
  page.on("requestfailed", (req) => {
    const u = req.url();
    if (u.startsWith(LOCAL_BASE) && !u.endsWith("/favicon.ico") && local404s.length < 30) {
      local404s.push({ url: u.slice(LOCAL_BASE.length), error: req.failure()?.errorText || "failed" });
    }
  });

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 14000 });
    await page.waitForTimeout(2200);
    const probe1 = await page.evaluate(async () => {
      const canvases = [...document.querySelectorAll("canvas")].map((c) => {
        const r = c.getBoundingClientRect();
        return { w: c.width, h: c.height, cssW: Math.round(r.width), cssH: Math.round(r.height) };
      });
      const svgs = document.querySelectorAll("svg").length;
      const bodyText = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400);
      const fps = await new Promise((resolve) => {
        let frames = 0; const start = performance.now(); let done = false;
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
      await page.waitForTimeout(60);
      await page.keyboard.up(key).catch(() => {});
    }
    await page.waitForTimeout(850);

    const probe2 = await page.evaluate(async () => {
      const fps = await new Promise((resolve) => {
        let frames = 0; const start = performance.now(); let done = false;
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
    if (/Page not found|Claude can help with many things/i.test(probe1.bodyText)) {
      runtimeStatus = "blocked_antibot";
    } else if (imgMetrics.isBlank && probe1.canvases.length === 0 && probe1.svgs === 0 && probe1.bodyText.length < 20) {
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
      slug: game.slug, runtimeStatus, fps: Math.max(probe1.fps || 0, probe2.fps || 0),
      canvasCount: probe1.canvases.length, primaryCanvas: probe1.canvases[0] || null, svgCount: probe1.svgs,
      isBlank: imgMetrics.isBlank, nonBlankPct: imgMetrics.nonBlankPct,
      pixelDiffPct: imgMetrics.diffPct != null ? Number(imgMetrics.diffPct.toFixed(2)) : 0,
      clickedStart, initialTextSnippet: probe1.bodyText, activeTextSnippet: probe2.bodyText,
      consoleErrors: [...new Set(consoleErrors)].slice(0, 15),
      consoleWarnings: [...new Set(consoleWarnings)].slice(0, 10),
      pageErrors: [...new Set(pageErrors)].slice(0, 10),
      local404s, externalFailures, screenshots: ["01_initial.png", "02_active.png"],
    };
  } catch (err) {
    return {
      slug: game.slug, runtimeStatus: "broken", fps: 0, canvasCount: 0, isBlank: true,
      consoleErrors: [err.message], pageErrors: [err.message], local404s, externalFailures,
      screenshots: fs.existsSync(path.join(shotDir, "01_initial.png")) ? ["01_initial.png"] : [],
      notes: `Playtest timeout/error: ${err.message}`,
    };
  } finally {
    await ctx.close();
  }
}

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
  let skippedBytes = 0, skippedLines = 0;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (ln.length > 2200) { skippedBytes += ln.length; skippedLines++; continue; }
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
    if (/^\d+:\s*(?:export\s+)?(?:async\s+)?(?:function\s+\w+|class\s+\w+|const\s+[A-Z0-9_]{3,}\s*=|const\s+\w+\s*=\s*(?:\{|function|\([^)]*\)\s*=>))/.test(line)) defs.push(line.slice(0, 140));
    if (defs.length >= 45) break;
  }
  if (defs.length > 0) { parts.push("\n--- KEY SYMBOLS & CONSTANTS ---"); parts.push(defs.join("\n")); }
  if (allCleanLines.length > 0) {
    parts.push("\n--- CODE SLICES ---");
    const n = allCleanLines.length;
    const sliceRanges = n <= 180 ? [[0, n]] : [[0, 65], [Math.floor(n * 0.42), Math.floor(n * 0.42) + 65], [Math.max(0, n - 65), n]];
    for (const [s, e] of sliceRanges) { parts.push(`[Slice lines ${s}..${e} of ${n} readable lines]`); parts.push(allCleanLines.slice(s, e).join("\n")); }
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
    return { slug: game.slug, fileCount: 0, totalBytes: 0, totalLines: 0, isMinified: false, engines: [], hasAudioApi: false, hasTouchSupport: false, hasDeltaClamp: false, disposeCount: 0, digestFile: `data/code-digests/${game.slug}.txt` };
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
  const pt = JSON.parse(await fsp.readFile(path.join(ROOT, "data/playtest-results.json"), "utf8"));
  const sa = JSON.parse(await fsp.readFile(path.join(ROOT, "data/static-analysis.json"), "utf8"));

  const mMap = new Map(manifest.entries.map((e) => [e.slug, e]));
  const ptMap = new Map(pt.results.map((p) => [p.slug, p]));
  const saMap = new Map(sa.entries.map((a) => [a.slug, a]));

  // 1. Cleanly mark all claude.ai SPA/CF gated items as blocked_antibot & scrub CF shell digests
  const blockedSlugs = new Set();
  for (const g of catalog.games) {
    if (!g.sources?.includes("fablelist") || g.sources.includes("aiarcade")) continue;
    const m = mMap.get(g.slug);
    const p = ptMap.get(g.slug);
    if ((g.externalUrl || "").includes("claude.ai") && !g.sourceRepoUrl) {
      m.status = "blocked_antibot";
      m.entryFile = null;
      m.notes = "claude.ai artifact gated by Cloudflare / SPA auth frame (not mirrorable offline)";
      p.runtimeStatus = "blocked_antibot";
      p.fps = 0;
      p.isBlank = true;
      p.notes = m.notes;
      blockedSlugs.add(g.slug);
    }
  }
  console.log(`Marked ${blockedSlugs.size} claude.ai artifact shells as blocked_antibot.`);

  // 2. Rescue & re-playtest timed-out entries that DO have games/<slug>/index.html
  const rescueTargets = catalog.games.filter((g) => {
    if (!g.sources?.includes("fablelist") || g.sources.includes("aiarcade")) return false;
    const m = mMap.get(g.slug);
    return m.status === "unreachable" && fs.existsSync(path.join(ROOT, "games", g.slug, "index.html"));
  });
  console.log(`Rescuing & re-testing ${rescueTargets.length} timed-out entries that have local index.html...`);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH, headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=metal", "--autoplay-policy=no-user-gesture-required"],
  });
  const metricsCtx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  const metricsPage = await metricsCtx.newPage();

  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= rescueTargets.length) break;
      const g = rescueTargets[i];
      const m = mMap.get(g.slug);
      m.entryFile = "index.html";
      const rescued = await Promise.race([rescueDynamicAssets(browser, g, m), new Promise((r) => setTimeout(() => r(0), 22000))]).catch(() => 0);
      const res = await Promise.race([runSinglePlaytest(browser, metricsPage, g, m), new Promise((r) => setTimeout(() => r({ slug: g.slug, runtimeStatus: "broken", fps: 0, consoleErrors: ["timeout"], pageErrors: [], local404s: [], screenshots: [] }), 32000))]);
      if (rescued > 0) res.rescuedAssets = rescued;
      if (res.runtimeStatus === "blocked_antibot") {
        m.status = "blocked_antibot";
        m.entryFile = null;
        m.notes = "Gated by external auth / SPA 404 shell";
        blockedSlugs.add(g.slug);
      } else if (res.runtimeStatus === "playable" || res.runtimeStatus === "playable_with_warnings" || res.runtimeStatus === "needs_backend_or_media") {
        m.status = res.local404s?.length > 0 ? "partial_assets" : "downloaded_multifile";
        m.notes = `Mirrored + rescued ${m.fileCount} files`;
      } else {
        m.status = "partial_assets";
      }
      ptMap.set(g.slug, res);
      if ((i + 1) % 10 === 0 || i + 1 === rescueTargets.length) {
        console.log(`  [${i + 1}/${rescueTargets.length}] ${g.slug} -> ${res.runtimeStatus} (fps=${res.fps}, rescued=${rescued}, 404=${res.local404s?.length || 0})`);
      }
    }
  }

  try {
    await Promise.all(Array.from({ length: 4 }, worker));
  } finally {
    await metricsCtx.close();
    await browser.close();
  }

  // 3. Refresh static analysis, clean digests, and catalog metadata for blocked & rescued items
  for (const slug of blockedSlugs) {
    const cleanDigest = `=== CODE DIGEST: ${slug} ===\nNo local runnable source mirrored (gated by claude.ai / external auth frame).`;
    await fsp.writeFile(path.join(ROOT, "data/code-digests", `${slug}.txt`), cleanDigest);
    saMap.set(slug, {
      slug, fileCount: 0, totalBytes: 0, totalLines: 0, isMinified: false, engines: [],
      hasAudioApi: false, hasTouchSupport: false, hasDeltaClamp: false, disposeCount: 0, digestFile: `data/code-digests/${slug}.txt`,
    });
    const g = catalog.games.find((x) => x.slug === slug);
    if (g) {
      g.fileSizeKb = null;
      g.techTags = [g.fablelistSection === "world3d" ? "3D Worlds & Scenes" : g.fablelistSection === "tools" ? "Web Pages & Tools" : g.fablelistSection === "animation" ? "Animation & Film" : "Games", "External Artifact (Gated)"];
    }
  }
  for (const g of rescueTargets) {
    if (blockedSlugs.has(g.slug)) continue;
    const m = mMap.get(g.slug);
    const updatedSa = await analyzeGame(g, m);
    saMap.set(g.slug, updatedSa);
    g.fileSizeKb = updatedSa.totalBytes > 0 ? Math.max(1, Math.round(updatedSa.totalBytes / 1024)) : null;
    if (updatedSa.hasTouchSupport) { g.platform = "mobile"; g.touch = 1; }
    const tags = new Set(g.techTags || []);
    for (const eng of updatedSa.engines || []) tags.add(eng.split(" (")[0]);
    if (updatedSa.hasAudioApi) tags.add("Web Audio API");
    g.techTags = [...tags];
  }

  // Recompute summaries cleanly
  manifest.byStatus = {};
  manifest.totalFiles = 0;
  manifest.totalBytes = 0;
  for (const e of manifest.entries) {
    manifest.byStatus[e.status] = (manifest.byStatus[e.status] || 0) + 1;
    manifest.totalFiles += e.fileCount || 0;
    manifest.totalBytes += e.totalBytes || 0;
  }
  pt.results = catalog.games.map((g) => ptMap.get(g.slug));
  pt.byRuntimeStatus = {};
  for (const r of pt.results) pt.byRuntimeStatus[r.runtimeStatus] = (pt.byRuntimeStatus[r.runtimeStatus] || 0) + 1;

  sa.entries = catalog.games.map((g) => saMap.get(g.slug));
  sa.engineStats = {};
  for (const e of sa.entries) for (const eng of e.engines || []) sa.engineStats[eng] = (sa.engineStats[eng] || 0) + 1;

  await fsp.writeFile(path.join(ROOT, "data/download-manifest.json"), JSON.stringify(manifest, null, 2));
  await fsp.writeFile(path.join(ROOT, "data/playtest-results.json"), JSON.stringify(pt, null, 2));
  await fsp.writeFile(path.join(ROOT, "data/static-analysis.json"), JSON.stringify(sa, null, 2));
  await fsp.writeFile(path.join(ROOT, "data/catalog.json"), JSON.stringify(catalog, null, 2));
  console.log("Updated manifest byStatus:", manifest.byStatus);
  console.log("Updated playtest byRuntimeStatus:", pt.byRuntimeStatus);
}

main().catch((err) => {
  console.error("FATAL in 12b:", err);
  process.exit(1);
});
