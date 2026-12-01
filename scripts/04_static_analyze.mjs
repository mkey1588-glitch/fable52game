import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();

async function walkDir(dir, base = dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out = out.concat(await walkDir(full, base));
    } else if (ent.isFile()) {
      const st = await fsp.stat(full);
      out.push({
        rel: path.relative(base, full).split(path.sep).join("/"),
        abs: full,
        bytes: st.size,
        ext: path.extname(ent.name).toLowerCase(),
      });
    }
  }
  return out;
}

function isVendorChunk(text) {
  if (!text) return false;
  const head = text.slice(0, 600);
  if (
    /three(?:\.module)?\.min\.js|THREE\.REVISION|Copyright.*Three\.js authors|The MIT License.*mrdoob|PixiJS|@dimforge\/rapier|cannon-es/i.test(
      head
    )
  ) {
    return true;
  }
  // Single massive minified line > 35 KB
  const firstNl = text.indexOf("\n");
  if ((firstNl === -1 && text.length > 35000) || firstNl > 35000) {
    // Check if it looks like bundled vendor library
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
  const addEng = (name) => {
    if (!engines.includes(name)) engines.push(name);
  };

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
  if (/createRoot\(|React\.createElement|react-dom/i.test(allText)) addEng("React");
  if (files.some((f) => f.ext === ".wasm") || /WebAssembly\.instantiate/i.test(allText)) addEng("WebAssembly");
  if (files.some((f) => f.ext === ".glb" || f.ext === ".gltf") || /GLTFLoader/i.test(allText)) addEng("glTF / 3D Assets");
  if (/mediapipe|HandLandmarker|FaceLandmarker/i.test(allText)) addEng("MediaPipe");
  if (/navigator\.gpu|requestAdapter\s*\(/i.test(allText)) addEng("WebGPU");
  else if (/getContext\(\s*['"]webgl2['"]/i.test(allText)) addEng("WebGL2");
  else if (/getContext\(\s*['"]webgl['"]|WebGLRenderer/i.test(allText)) addEng("WebGL");
  if (/getContext\(\s*['"]2d['"]/i.test(allText)) addEng("Canvas 2D");
  if (/<svg[\s>]/i.test(allText) && !engines.some((e) => e.includes("Three") || e.includes("Canvas"))) {
    addEng("SVG");
  }
  if (/AudioContext|webkitAudioContext/i.test(allText)) addEng("Web Audio API");

  const hasAudioApi = /AudioContext|webkitAudioContext|createOscillator/i.test(allText);
  const hasWebSocket = /\bnew\s+WebSocket\b|\bsocket\.io\b/i.test(allText);
  const hasWebRTC = /\bRTCPeerConnection\b|\bPeerJS\b/i.test(allText);
  const hasGetUserMedia = /getUserMedia\s*\(/i.test(allText);
  const hasLocalStorage = /\blocalStorage\b|\bindexedDB\b/i.test(allText);
  const hasRafLoop = /\brequestAnimationFrame\b/.test(allText);
  const hasDeltaClamp = /Math\.min\s*\([^)]*(?:0\.0\d|0\.1|1\s*\/\s*30|1\s*\/\s*20)/.test(allText);
  const hasFixedTimestep = /fixedStep|FIXED_DT|accumulator\s*[-+]=/i.test(allText);
  const disposeCount = (allText.match(/\.dispose\s*\(/g) || []).length;
  const hasDprClamp = /Math\.min\s*\([^)]*devicePixelRatio/i.test(allText);
  const hasResizeHandler = /addEventListener\s*\(\s*['"]resize['"]/i.test(allText);
  const hasVisibilityPause = /visibilitychange|document\.hidden/i.test(allText);
  const hasPointerLock = /requestPointerLock/i.test(allText);
  const hasPointerLockError = /pointerlockerror/i.test(allText);
  const hasTouchSupport = /touchstart|touchmove|pointerdown|ontouchstart/i.test(allText);
  const hasMuteToggle = /mute|muted|KeyM/i.test(allText);
  const hasEval = /\beval\s*\(|new\s+Function\s*\(/.test(allText);
  const innerHtmlCount = (allText.match(/\.innerHTML\s*[+=]?=/g) || []).length;

  return {
    engines,
    hasAudioApi,
    hasWebSocket,
    hasWebRTC,
    hasGetUserMedia,
    hasLocalStorage,
    hasRafLoop,
    hasDeltaClamp,
    hasFixedTimestep,
    disposeCount,
    hasDprClamp,
    hasResizeHandler,
    hasVisibilityPause,
    hasPointerLock,
    hasPointerLockError,
    hasTouchSupport,
    hasMuteToggle,
    hasEval,
    innerHtmlCount,
  };
}

function buildDigest(slug, files, gameCodeBlocks, metrics, isMinified, totalLines, totalBytes) {
  const parts = [];
  parts.push(`=== CODE DIGEST: ${slug} ===`);
  parts.push(
    `Files: ${files.length} | Total Bytes: ${totalBytes} (${(totalBytes / 1024).toFixed(1)} KB) | Lines: ${totalLines} | Minified: ${isMinified}`
  );
  parts.push(`Engines: ${metrics.engines.join(", ") || "Vanilla DOM"}`);
  parts.push(
    `Metrics: rAF=${metrics.hasRafLoop}, dtClamp=${metrics.hasDeltaClamp}, fixedStep=${metrics.hasFixedTimestep}, dprClamp=${metrics.hasDprClamp}, disposeCount=${metrics.disposeCount}, resize=${metrics.hasResizeHandler}, visibilityPause=${metrics.hasVisibilityPause}, pointerLock=${metrics.hasPointerLock} (errHandler=${metrics.hasPointerLockError}), touch=${metrics.hasTouchSupport}, audio=${metrics.hasAudioApi}, mute=${metrics.hasMuteToggle}, storage=${metrics.hasLocalStorage}, ws=${metrics.hasWebSocket}, webrtc=${metrics.hasWebRTC}, cam=${metrics.hasGetUserMedia}, innerHTML=${metrics.innerHtmlCount}, eval=${metrics.hasEval}`
  );
  parts.push(
    `File Tree (top 25): ${files
      .slice(0, 25)
      .map((f) => `${f.rel} (${(f.bytes / 1024).toFixed(1)}KB)`)
      .join(", ")}`
  );

  // Extract readable symbols and slices from gameCodeBlocks
  const allCleanLines = [];
  for (const blk of gameCodeBlocks) {
    if (blk.kept.length > 0) {
      allCleanLines.push(`--- [${blk.label}] (${blk.totalLines} lines, skipped ${blk.skippedLines} minified lines) ---`);
      for (const l of blk.kept) {
        allCleanLines.push(`${l.lineNo}: ${l.text}`);
      }
    }
  }

  // Extract top-level definitions / constants
  const defs = [];
  for (const line of allCleanLines) {
    if (
      /^\d+:\s*(?:export\s+)?(?:async\s+)?(?:function\s+\w+|class\s+\w+|const\s+[A-Z0-9_]{3,}\s*=|const\s+\w+\s*=\s*(?:\{|function|\([^)]*\)\s*=>))/.test(
        line
      )
    ) {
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
    const sliceRanges =
      n <= 180
        ? [[0, n]]
        : [
            [0, 65],
            [Math.floor(n * 0.42), Math.floor(n * 0.42) + 65],
            [Math.max(0, n - 65), n],
          ];
    for (const [s, e] of sliceRanges) {
      parts.push(`[Slice lines ${s}..${e} of ${n} readable lines]`);
      parts.push(allCleanLines.slice(s, e).join("\n"));
    }
  } else {
    parts.push("\n--- NOTE: Primary JS bundle is heavily minified / single-line (e.g., Vite/Next.js/WASM build) ---");
  }

  let digest = parts.join("\n");
  if (digest.length > 8200) {
    digest = digest.slice(0, 8200) + "\n... [digest truncated at 8.2 KB]";
  }
  return digest;
}

async function analyzeGame(game) {
  const gameDir = path.join(ROOT, "games", game.slug);
  const files = await walkDir(gameDir);
  if (files.length === 0) {
    const digest = `=== CODE DIGEST: ${game.slug} ===\nNo local files downloaded (external URL unreachable or blocked).`;
    await fsp.writeFile(path.join(ROOT, "data/code-digests", `${game.slug}.txt`), digest);
    return {
      slug: game.slug,
      fileCount: 0,
      totalBytes: 0,
      totalLines: 0,
      isMinified: false,
      engines: [],
      hasAudioApi: false,
      hasTouchSupport: false,
      hasDeltaClamp: false,
      disposeCount: 0,
      digestFile: `data/code-digests/${game.slug}.txt`,
    };
  }

  let totalBytes = 0;
  let totalLines = 0;
  const textSamples = [];
  const gameCodeBlocks = [];

  // Sort index.html first, then JS/MJS, then CSS
  files.sort((a, b) => {
    if (a.rel === "index.html") return -1;
    if (b.rel === "index.html") return 1;
    return a.rel.localeCompare(b.rel);
  });

  let minifiedDetected = false;

  for (const f of files) {
    totalBytes += f.bytes;
    if ([".html", ".htm", ".js", ".mjs", ".cjs", ".css", ".glsl", ".vert", ".frag"].includes(f.ext)) {
      if (f.bytes > 15 * 1024 * 1024) continue;
      const content = await fsp.readFile(f.abs, "utf8").catch(() => "");
      if (!content) continue;
      const lineCount = content.split("\n").length;
      totalLines += lineCount;

      if (f.rel === "index.html") {
        textSamples.push(content);
        const $ = cheerio.load(content);
        $("script:not([src])").each((idx, el) => {
          const js = $(el).html() || "";
          if (!js.trim()) return;
          if (isVendorChunk(js)) {
            textSamples.push(js.slice(0, 2000));
            return;
          }
          const stripped = stripMinifiedLines(js);
          if (stripped.skippedLines > 0 && stripped.kept.length < 15) minifiedDetected = true;
          gameCodeBlocks.push({
            label: `index.html <script #${idx + 1}>`,
            ...stripped,
          });
        });
        // If no inline scripts (e.g. multi-file Vite/Next), save index.html head/body structure
        if (gameCodeBlocks.length === 0) {
          gameCodeBlocks.push({
            label: "index.html",
            ...stripMinifiedLines(content.slice(0, 12000)),
          });
        }
      } else if ([".js", ".mjs", ".cjs"].includes(f.ext)) {
        if (isVendorChunk(content)) {
          textSamples.push(content.slice(0, 4000));
          continue;
        }
        textSamples.push(content.slice(0, 600000));
        if (gameCodeBlocks.length < 8) {
          const stripped = stripMinifiedLines(content);
          if (stripped.skippedLines > 0 && stripped.kept.length < 15) minifiedDetected = true;
          gameCodeBlocks.push({
            label: f.rel,
            ...stripped,
          });
        }
      } else if (f.ext === ".css" || f.ext === ".glsl") {
        textSamples.push(content.slice(0, 50000));
      }
    }
  }

  const allText = textSamples.join("\n");
  const metrics = detectTechAndMetrics(allText, files);
  const isMinified =
    minifiedDetected ||
    (gameCodeBlocks.length > 0 && gameCodeBlocks.every((b) => b.kept.length < 10 && b.skippedBytes > 8000));

  const digest = buildDigest(game.slug, files, gameCodeBlocks, metrics, isMinified, totalLines, totalBytes);
  await fsp.writeFile(path.join(ROOT, "data/code-digests", `${game.slug}.txt`), digest);

  return {
    slug: game.slug,
    fileCount: files.length,
    totalBytes,
    totalLines,
    isMinified,
    ...metrics,
    digestFile: `data/code-digests/${game.slug}.txt`,
  };
}

async function main() {
  const catalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  await fsp.mkdir(path.join(ROOT, "data/code-digests"), { recursive: true });

  console.log(`Analyzing ${catalog.games.length} downloaded games...`);
  const entries = [];
  for (let i = 0; i < catalog.games.length; i++) {
    const res = await analyzeGame(catalog.games[i]);
    entries.push(res);
    if ((i + 1) % 25 === 0 || i + 1 === catalog.games.length) {
      console.log(`  Analyzed ${i + 1}/${catalog.games.length}...`);
    }
  }

  const engineStats = {};
  for (const e of entries) {
    for (const eng of e.engines) {
      engineStats[eng] = (engineStats[eng] || 0) + 1;
    }
  }

  const out = {
    analyzedAt: new Date().toISOString(),
    totalGames: entries.length,
    engineStats,
    entries,
  };
  await fsp.writeFile(path.join(ROOT, "data/static-analysis.json"), JSON.stringify(out, null, 2));
  console.log("Static analysis complete! Engine breakdown:", engineStats);
}

main().catch((err) => {
  console.error("FATAL in 04_static_analyze:", err);
  process.exit(1);
});
