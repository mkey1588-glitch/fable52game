import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { chromium } from "playwright-core";

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const ITER_ROOT = path.join(ROOT, "iterations");
const SHOT_ROOT = path.join(ROOT, "playtest_round2_v2_screenshots");
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 3698;
const BASE = `http://127.0.0.1:${PORT}`;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".wasm": "application/wasm",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      try {
        const u = new URL(req.url || "/", BASE);
        const p = decodeURIComponent(u.pathname);
        if (p === "/favicon.ico") {
          res.writeHead(204);
          return res.end();
        }
        let target = path.resolve(ITER_ROOT, p.replace(/^\/+/, ""));
        if (target !== ITER_ROOT && !target.startsWith(ITER_ROOT + path.sep)) {
          res.writeHead(403);
          return res.end("Forbidden");
        }
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
          target = path.join(target, "index.html");
        }
        // Check __origin__ inside /<dirName>/<rel> first
        if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
          const directDirMatch = p.match(/^\/([^/]+-v2)\/(.+)$/);
          if (directDirMatch) {
            const dirRoot = path.join(ITER_ROOT, directDirMatch[1]);
            const originCandidate = path.resolve(dirRoot, "__origin__", directDirMatch[2]);
            if (originCandidate.startsWith(dirRoot + path.sep) && fs.existsSync(originCandidate) && fs.statSync(originCandidate).isFile()) {
              target = originCandidate;
            }
          }
        }
        // Referer-aware fallback for any relative root asset requests inside an iteration dir
        if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
          const ref = req.headers.referer || "";
          const m = ref.match(/\/([^/]+-v2)(?:\/|$)/);
          if (m) {
            const dirRoot = path.join(ITER_ROOT, m[1]);
            const relClean = p.replace(/^\/+/, "");
            const candidate = path.resolve(dirRoot, relClean);
            const originCandidate = path.resolve(dirRoot, "__origin__", relClean);
            if (candidate.startsWith(dirRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              target = candidate;
            } else if (originCandidate.startsWith(dirRoot + path.sep) && fs.existsSync(originCandidate) && fs.statSync(originCandidate).isFile()) {
              target = originCandidate;
            }
          }
        }
        if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
          res.writeHead(404);
          return res.end("Not found");
        }
        const data = await fsp.readFile(target);
        const ext = path.extname(target).toLowerCase();
        res.writeHead(200, {
          "Content-Type": MIME[ext] || "application/octet-stream",
          "Content-Length": data.length,
          "Cache-Control": "no-store",
        });
        res.end(data);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    server.listen(PORT, "127.0.0.1", () => resolve(server));
  });
}

async function runUnitTests(targets) {
  const unitResults = [];
  for (const spec of targets) {
    const dir = spec.dstDir;
    const changelogPath = path.join(dir, "V2_CHANGELOG.json");
    const verifyPath = path.join(dir, "test", "verify.mjs");
    const entry = {
      slug: spec.slug,
      hasChangelog: fs.existsSync(changelogPath),
      hasVerifyScript: fs.existsSync(verifyPath),
      verifyExitCode: -1,
      stdoutTail: "",
      stderrTail: "",
    };
    if (entry.hasVerifyScript) {
      try {
        const { stdout, stderr } = await execFileAsync("node", ["test/verify.mjs"], {
          cwd: dir,
          timeout: 30000,
        });
        entry.verifyExitCode = 0;
        entry.stdoutTail = (stdout || "").trim().slice(-300);
        entry.stderrTail = (stderr || "").trim().slice(-200);
      } catch (err) {
        entry.verifyExitCode = typeof err.code === "number" ? err.code : 1;
        entry.stdoutTail = (err.stdout || "").trim().slice(-300);
        entry.stderrTail = (err.stderr || err.message || "").trim().slice(-300);
      }
    }
    unitResults.push(entry);
  }
  return unitResults;
}

async function measureFps(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const t0 = performance.now();
        let done = false;
        const guard = setTimeout(() => {
          if (!done) {
            done = true;
            resolve(frames);
          }
        }, 2000);
        function tick() {
          if (done) return;
          frames++;
          const dt = performance.now() - t0;
          if (dt >= 550) {
            done = true;
            clearTimeout(guard);
            resolve(Math.round((frames * 1000) / dt));
          } else {
            requestAnimationFrame(tick);
          }
        }
        requestAnimationFrame(tick);
      })
  );
}

async function clickMatching(page, regex) {
  return page.evaluate((reSrc) => {
    const re = new RegExp(reSrc, "i");
    const els = [...document.querySelectorAll("button, a, [role='button'], .btn, label")];
    const match = els.find((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) return false;
      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false;
      const txt = (el.innerText || el.title || el.getAttribute("aria-label") || "").trim();
      return re.test(txt);
    });
    if (!match) return null;
    const txt = (match.innerText || match.title || match.getAttribute("aria-label") || "").trim().slice(0, 60);
    match.click();
    return txt;
  }, regex.source);
}

async function inspectDom(page) {
  return page.evaluate(() => {
    const canvases = [...document.querySelectorAll("canvas")].map((c) => {
      const r = c.getBoundingClientRect();
      return {
        id: c.id || null,
        w: c.width,
        h: c.height,
        cssW: Math.round(r.width),
        cssH: Math.round(r.height),
        effDpr: r.width > 0 ? Number((c.width / r.width).toFixed(2)) : 0,
      };
    });
    const visibleButtons = [...document.querySelectorAll("button, [role='button'], a.btn")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 5 && r.height > 5 && s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0;
      })
      .map((el) => (el.innerText || el.title || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 50))
      .filter(Boolean)
      .slice(0, 40);
    const storageKeys = [];
    try {
      for (let i = 0; i < localStorage.length; i++) storageKeys.push(localStorage.key(i));
    } catch {}
    const text = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 500);
    return { canvases, visibleButtons, storageKeys, text, dpr: window.devicePixelRatio };
  });
}

async function testVisibilityChange(page) {
  return page.evaluate(() => {
    try {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
      const textWhileHidden = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260);
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
      const textAfterVisible = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260);
      return { dispatched: true, textWhileHidden, textAfterVisible };
    } catch (e) {
      return { dispatched: false, error: e.message };
    }
  });
}

async function computeImageMetrics(metricsPage, buf1, buf2) {
  const b1 = buf1.toString("base64");
  const b2 = buf2 ? buf2.toString("base64") : null;
  return metricsPage.evaluate(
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

      let nonDark = 0;
      const uniq = new Set();
      for (let i = 0; i < d1.length; i += 4) {
        const r = d1[i], gr = d1[i + 1], bl = d1[i + 2];
        if (r > 12 || gr > 12 || bl > 12) nonDark++;
        if (uniq.size < 40) uniq.add(`${r >> 4},${gr >> 4},${bl >> 4}`);
      }
      const nonBlankPct = (nonDark / (160 * 90)) * 100;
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
        diffPct = Number(((changed / (160 * 90)) * 100).toFixed(2));
      }
      return { isBlank, nonBlankPct: Number(nonBlankPct.toFixed(2)), uniqueColorBuckets: uniq.size, diffPct };
    },
    { b1, b2 }
  );
}

async function auditOne(browser, metricsPage, spec) {
  const slug = spec.slug;
  const dir = `${slug}-v2`;
  const url = `${BASE}/${dir}/`;
  const shotDir = path.join(SHOT_ROOT, dir);
  await fsp.mkdir(shotDir, { recursive: true });

  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: true,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);

  const telemetry = {
    consoleErrors: [],
    consoleWarnings: [],
    pageErrors: [],
    local404s: [],
    externalRequests: [],
    externalFailures: [],
    dialogs: [],
  };
  page.on("dialog", (d) => {
    telemetry.dialogs.push({ type: d.type(), message: d.message() });
    d.dismiss().catch(() => {});
  });
  page.on("console", (m) => {
    const t = m.text();
    if (m.type() === "error") telemetry.consoleErrors.push(t.slice(0, 320));
    else if (m.type() === "warning") telemetry.consoleWarnings.push(t.slice(0, 320));
  });
  page.on("pageerror", (e) => telemetry.pageErrors.push(String(e.message || e).slice(0, 320)));
  page.on("response", (res) => {
    const u = res.url();
    const st = res.status();
    if (u.startsWith(BASE)) {
      if (st >= 400) telemetry.local404s.push({ url: u.slice(BASE.length), status: st });
    } else if (!u.startsWith("data:") && !u.startsWith("blob:")) {
      if (telemetry.externalRequests.length < 40) telemetry.externalRequests.push({ url: u.slice(0, 180), status: st });
      if (st >= 400) telemetry.externalFailures.push({ url: u.slice(0, 180), status: st });
    }
  });
  page.on("requestfailed", (req) => {
    const u = req.url();
    if (u.startsWith(BASE)) telemetry.local404s.push({ url: u.slice(BASE.length), error: req.failure()?.errorText });
    else if (!u.startsWith("data:") && !u.startsWith("blob:")) {
      telemetry.externalFailures.push({ url: u.slice(0, 180), error: req.failure()?.errorText });
    }
  });

  const checks = {};
  const screenshots = ["01_initial.png", "02_gameplay.png", "03_feature.png"];
  try {
    const t0 = Date.now();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2400);
    const loadMs = Date.now() - t0;

    const initialDom = await inspectDom(page);
    const fpsInitial = await measureFps(page);
    const buf1 = await page.screenshot({ path: path.join(shotDir, "01_initial.png") });

    // Start / primary interaction
    checks.startClick = await clickMatching(
      page,
      /^(play|start|begin|launch|enter|deploy|ignite|new game|continue|explore|dive|start shift|start watch|start mission|new wave|开始|启动|进入|部署|启航|驾驶|开始巡逻|点火|进入场景)/i
    );
    if (!checks.startClick) {
      checks.startClick = await clickMatching(page, /start|play|begin|launch|enter|deploy|explore|开始|进入|启动/i);
    }
    await page.waitForTimeout(1000);

    // Generic gameplay inputs (center click + keys + pointer drag)
    await page.mouse.click(640, 360);
    await page.keyboard.press("Space");
    await page.waitForTimeout(220);
    await page.keyboard.press("KeyW");
    await page.keyboard.press("Digit1");
    await page.waitForTimeout(250);
    await page.mouse.move(540, 380);
    await page.mouse.down();
    await page.mouse.move(740, 340, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(900);
    const buf2 = await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
    const gameplayDom = await inspectDom(page);

    // Bilingual toggle + visibilitychange pause/resume
    checks.langToggleClick = await clickMatching(page, /^(中文|EN|ENG|ENGLISH|简体中文|繁\/简|中\/EN|ZH\/EN|语言|Lang)/i);
    if (!checks.langToggleClick) {
      checks.langToggleClick = await clickMatching(page, /中文|EN|语言|Language/i);
    }
    await page.waitForTimeout(450);
    checks.visibilityTest = await testVisibilityChange(page);
    await page.waitForTimeout(450);
    const buf3 = await page.screenshot({ path: path.join(shotDir, "03_feature.png") });

    const fpsFinal = await measureFps(page);
    const finalDom = await inspectDom(page);
    const img1 = await computeImageMetrics(metricsPage, buf1, buf2);
    const img3 = await computeImageMetrics(metricsPage, buf1, buf3);

    const hasZeroErrors =
      telemetry.consoleErrors.length === 0 &&
      telemetry.pageErrors.length === 0 &&
      telemetry.local404s.length === 0 &&
      telemetry.externalRequests.length === 0 &&
      telemetry.externalFailures.length === 0 &&
      telemetry.dialogs.length === 0;

    return {
      slug,
      title: spec.title,
      category: spec.category,
      archType: spec.archType,
      url,
      loadMs,
      fpsInitial,
      fpsFinal,
      fps: Math.max(fpsInitial, fpsFinal),
      imageMetrics: {
        initialIsBlank: img1.isBlank,
        nonBlankPct: img1.nonBlankPct,
        gameplayDiffPct: img1.diffPct,
        featureDiffPct: img3.diffPct,
      },
      initialDom,
      gameplayDom,
      finalDom,
      telemetry,
      checks,
      screenshots,
      passedRuntime: hasZeroErrors && !img1.isBlank && (initialDom.canvases.length > 0 || finalDom.text.length > 20),
    };
  } catch (err) {
    return {
      slug,
      title: spec.title,
      url,
      error: err.message,
      telemetry,
      checks,
      screenshots,
      passedRuntime: false,
    };
  } finally {
    await ctx.close();
  }
}

async function main() {
  const specs = JSON.parse(await fsp.readFile(path.join(ROOT, "data", "round2-v2-specs.json"), "utf8")).targets;
  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const onlySet = onlyArg ? new Set(onlyArg.slice(7).split(",").filter(Boolean)) : null;

  console.log("=== Step 1: Running standalone node test/verify.mjs across targets ===");
  const selectedSpecs = onlySet ? specs.filter((s) => onlySet.has(s.slug)) : specs;
  const unitResults = await runUnitTests(selectedSpecs);
  for (const u of unitResults) {
    console.log(`  [unit] ${u.slug}: changelog=${u.hasChangelog}, verify=${u.hasVerifyScript}, exit=${u.verifyExitCode}`);
  }
  const testsOutPath = path.join(ROOT, "data", "round2-v2-tests.json");
  if (onlySet && fs.existsSync(testsOutPath)) {
    const prev = JSON.parse(await fsp.readFile(testsOutPath, "utf8"));
    const mergedMap = new Map((prev.results || []).map((r) => [r.slug, r]));
    for (const u of unitResults) mergedMap.set(u.slug, u);
    await fsp.writeFile(testsOutPath, JSON.stringify({ testedAt: new Date().toISOString(), results: [...mergedMap.values()] }, null, 2));
  } else {
    await fsp.writeFile(testsOutPath, JSON.stringify({ testedAt: new Date().toISOString(), results: unitResults }, null, 2));
  }

  console.log("\n=== Step 2: Running sequential Chrome WebGL/WebGPU E2E Playtest ===");
  const server = await startStaticServer();
  console.log(`Round-2 Playtest static server listening at ${BASE}`);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--enable-webgl",
      "--enable-unsafe-webgpu",
      "--ignore-gpu-blocklist",
      "--use-gl=angle",
      "--use-angle=metal",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });

  const metricsCtx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  const metricsPage = await metricsCtx.newPage();

  const outPath = path.join(ROOT, "data", "round2-v2-playtest.json");
  const existingMap = new Map();
  if (onlySet && fs.existsSync(outPath)) {
    const prev = JSON.parse(await fsp.readFile(outPath, "utf8"));
    for (const r of prev.results || []) existingMap.set(r.slug, r);
  }

  const results = [];
  try {
    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i];
      if (onlySet && !onlySet.has(spec.slug)) {
        if (existingMap.has(spec.slug)) results.push(existingMap.get(spec.slug));
        continue;
      }
      console.log(`[${i + 1}/${specs.length}] Playtesting ${spec.slug}-v2 (${spec.archType})...`);
      const r = await auditOne(browser, metricsPage, spec);
      results.push(r);
      console.log(
        `  -> pass=${r.passedRuntime}, fps=${r.fps ?? 0}, diff=${r.imageMetrics?.gameplayDiffPct ?? "?"}%, err=${r.telemetry?.consoleErrors?.length || 0}, pageErr=${r.telemetry?.pageErrors?.length || 0}, 404=${r.telemetry?.local404s?.length || 0}, ext=${r.telemetry?.externalRequests?.length || 0}${r.error ? ` [ERR: ${r.error}]` : ""}`
      );
    }
  } finally {
    await metricsCtx.close();
    await browser.close();
    server.close();
  }

  await fsp.writeFile(outPath, JSON.stringify({ testedAt: new Date().toISOString(), results }, null, 2));
  console.log("Saved data/round2-v2-tests.json and data/round2-v2-playtest.json");
}

main().catch((err) => {
  console.error("FATAL in 16_audit_round2_playtest:", err);
  process.exit(1);
});
