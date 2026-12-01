import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const ITER_ROOT = path.join(ROOT, "iterations");
const SHOT_ROOT = path.join(ROOT, "playtest_v2_screenshots");
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 3599;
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
        const safe = path.resolve(ITER_ROOT, p.replace(/^\/+/, ""));
        if (!safe.startsWith(ITER_ROOT)) {
          res.writeHead(403);
          return res.end("Forbidden");
        }
        let target = safe;
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
          target = path.join(target, "index.html");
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
    const els = [...document.querySelectorAll("button, a, [role='button'], .btn, label, select option")];
    const match = els.find((el) => {
      if (el.tagName === "OPTION") return false;
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) return false;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
      const txt = (el.innerText || el.title || el.getAttribute("aria-label") || "").trim();
      return re.test(txt);
    });
    if (!match) return null;
    const txt = (match.innerText || match.title || match.getAttribute("aria-label") || "").trim().slice(0, 60);
    match.click();
    return txt;
  }, regex.source);
}

async function inspectDomSummary(page) {
  return page.evaluate(() => {
    const canvases = [...document.querySelectorAll("canvas")].map((c) => {
      const r = c.getBoundingClientRect();
      return {
        id: c.id || null,
        w: c.width,
        h: c.height,
        cssW: Math.round(r.width),
        cssH: Math.round(r.height),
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
      .slice(0, 35);
    const inputs = [...document.querySelectorAll("input, select")].map((el) => ({
      tag: el.tagName.toLowerCase(),
      type: el.type || null,
      id: el.id || null,
      name: el.name || null,
    }));
    const storageKeys = [];
    try {
      for (let i = 0; i < localStorage.length; i++) storageKeys.push(localStorage.key(i));
    } catch {}
    const text = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 500);
    return { canvases, visibleButtons, inputs, storageKeys, text, dpr: window.devicePixelRatio };
  });
}

async function testVisibilityChange(page) {
  return page.evaluate(() => {
    try {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
      const textHidden = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260);
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
      return { dispatched: true, textWhileHidden: textHidden };
    } catch (e) {
      return { dispatched: false, error: e.message };
    }
  });
}

async function createTrackedContext(browser, opts = {}) {
  const ctx = await browser.newContext({
    viewport: opts.viewport || { width: 1280, height: 720 },
    deviceScaleFactor: opts.deviceScaleFactor || 1,
    hasTouch: Boolean(opts.hasTouch),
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
  return { ctx, page, telemetry };
}

async function runGameAudit(browser, slug) {
  const dir = `${slug}-v2`;
  const url = `${BASE}/${dir}/`;
  const shotDir = path.join(SHOT_ROOT, dir);
  await fsp.mkdir(shotDir, { recursive: true });

  const retinaGames = new Set(["ushiro-no-haniwa", "hitotsubu-teien"]);
  const { ctx, page, telemetry } = await createTrackedContext(browser, {
    deviceScaleFactor: retinaGames.has(slug) ? 2 : 1,
  });

  const featureChecks = {};

  try {
    const t0 = Date.now();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2600);
    const loadMs = Date.now() - t0;

    const initialDom = await inspectDomSummary(page);
    const fpsInitial = await measureFps(page);
    await page.screenshot({ path: path.join(shotDir, "01_initial.png") });

    // Game-specific interactive checks
    if (slug === "sublevel-07-fps-repro") {
      featureChecks.rangeInputsCount = initialDom.inputs.filter((i) => i.type === "range").length;
      featureChecks.clickedStart = await clickMatching(page, /enter|deploy|start|play|campaign|开始/i);
      await page.waitForTimeout(1500);
      await page.keyboard.press("Digit2");
      await page.waitForTimeout(300);
      await page.mouse.click(640, 360);
      await page.waitForTimeout(400);
      await page.keyboard.press("KeyR");
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      featureChecks.visibilityTest = await testVisibilityChange(page);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      featureChecks.pauseDom = await inspectDomSummary(page);
    } else if (slug === "duel-knights") {
      featureChecks.clickedTrainOrPlay = await clickMatching(page, /train|practice|dummy|duel|fight|start|play/i);
      await page.waitForTimeout(1800);
      // If we entered a selection screen, click fight/enter
      const secondClick = await clickMatching(page, /begin|fight|enter|start duel|practice|train|confirm|ready/i);
      if (secondClick) {
        featureChecks.secondClick = secondClick;
        await page.waitForTimeout(1500);
      }
      await page.mouse.click(640, 360);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(250);
      await page.keyboard.up("KeyW");
      await page.keyboard.press("Space");
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      featureChecks.visibilityTest = await testVisibilityChange(page);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      featureChecks.afterHiddenDom = await inspectDomSummary(page);
    } else if (slug === "emberdeep-tomoshimori") {
      featureChecks.langClick = await clickMatching(page, /中文|简体|ZH|EN|English|言語/i);
      await page.waitForTimeout(350);
      featureChecks.afterLangDom = await inspectDomSummary(page);
      featureChecks.startClick = await clickMatching(page, /开始|每日|daily|start|play|出撃|始める|進入|潜入/i);
      await page.waitForTimeout(1200);
      await page.keyboard.down("KeyD");
      await page.waitForTimeout(350);
      await page.keyboard.up("KeyD");
      await page.keyboard.press("Space");
      await page.mouse.click(720, 360);
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.visibilityTest = await testVisibilityChange(page);

      // Mobile landscape touch check
      const mob = await createTrackedContext(browser, { viewport: { width: 844, height: 390 }, hasTouch: true });
      try {
        await mob.page.goto(url, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1200);
        await clickMatching(mob.page, /开始|start|play|出撃|始める|潜入/i);
        await mob.page.waitForTimeout(1000);
        await mob.page.screenshot({ path: path.join(shotDir, "03_feature.png") });
        featureChecks.mobileDom = await inspectDomSummary(mob.page);
        featureChecks.mobileErrors = mob.telemetry.consoleErrors;
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "the-tallow-deep") {
      featureChecks.langClick = await clickMatching(page, /中文|简体|ZH|语言|Lang/i);
      await page.waitForTimeout(400);
      featureChecks.afterLangDom = await inspectDomSummary(page);
      featureChecks.startClick = await clickMatching(page, /descend|enter|start|play|深入|开始|进入|下潜/i);
      await page.waitForTimeout(2200);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      await page.keyboard.press("KeyF");
      await page.waitForTimeout(500);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(300);
      await page.keyboard.up("KeyW");
      featureChecks.visibilityTest = await testVisibilityChange(page);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
    } else if (slug === "crash-quota") {
      featureChecks.initialButtons = initialDom.visibleButtons;
      featureChecks.mapSwitch = await clickMatching(page, /harbor|port|dock|港口|集装箱|map|track|arena/i);
      await page.waitForTimeout(700);
      featureChecks.modeClick = await clickMatching(page, /free|endless|sandbox|自由|无尽/i);
      await page.waitForTimeout(500);
      featureChecks.startClick = await clickMatching(page, /drive|play|start|launch|go|race|shift|clock in|开始/i);
      await page.waitForTimeout(1800);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(700);
      await page.keyboard.down("KeyD");
      await page.waitForTimeout(300);
      await page.keyboard.up("KeyD");
      await page.keyboard.up("KeyW");
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      // Pause & switch back to check dispose/reload stability
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
      const back = await clickMatching(page, /menu|garage|exit|quit|restart|map|返回|车库/i);
      featureChecks.backToMenu = back;
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
    } else if (slug === "undertow-y8xvs5") {
      featureChecks.langClick = await clickMatching(page, /中文|简体|ZH|EN/i);
      await page.waitForTimeout(400);
      featureChecks.afterLangDom = await inspectDomSummary(page);
      featureChecks.boatClick = await clickMatching(page, /heavy|twin|titan|重型|双推|tug/i);
      await page.waitForTimeout(350);
      featureChecks.startClick = await clickMatching(page, /cast off|start|play|deploy|storm|出航|开始|进入/i);
      await page.waitForTimeout(2200);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(600);
      await page.keyboard.up("KeyW");
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      featureChecks.visibilityTest = await testVisibilityChange(page);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
    } else if (slug === "tianshi-yaoren") {
      featureChecks.meritInProd = await page.evaluate(() => typeof window.__merit);
      featureChecks.startClick = await clickMatching(page, /开始|镇妖|无尽|天劫|摇|start|play/i);
      await page.waitForTimeout(1000);
      featureChecks.spinClick = await clickMatching(page, /摇人|开摇|spin|抽|转/i);
      await page.waitForTimeout(1200);
      featureChecks.speedClick = await clickMatching(page, /1×|2×|3×|倍速/i);
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      featureChecks.visibilityTest = await testVisibilityChange(page);

      // Check ?debug=1 exposes __merit + check mobile portrait viewport
      const dbg = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true });
      try {
        await dbg.page.goto(`${url}?debug=1`, { waitUntil: "domcontentloaded" });
        await dbg.page.waitForTimeout(1200);
        featureChecks.meritInDebug = await dbg.page.evaluate(() => typeof window.__merit);
        await dbg.page.screenshot({ path: path.join(shotDir, "03_feature.png") });
        featureChecks.mobileErrors = dbg.telemetry.consoleErrors;
      } finally {
        await dbg.ctx.close();
      }
    } else if (slug === "hamster-colony") {
      featureChecks.langClick = await clickMatching(page, /中文|简体|ZH|EN/i);
      await page.waitForTimeout(400);
      featureChecks.afterLangDom = await inspectDomSummary(page);
      featureChecks.feedClick = await clickMatching(page, /seed|snack|feed|treat|葵花籽|投喂|零食|清理/i);
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.pedigreeClick = await clickMatching(page, /pedigree|family|tree|谱系|家谱|家族/i);
      await page.waitForTimeout(700);
      await page.setViewportSize({ width: 960, height: 600 });
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      featureChecks.afterResizeDom = await inspectDomSummary(page);
    } else if (slug === "ushiro-no-haniwa") {
      featureChecks.langClick = await clickMatching(page, /中文|简体|ZH|EN|English/i);
      await page.waitForTimeout(400);
      featureChecks.afterLangDom = await inspectDomSummary(page);
      featureChecks.startClick = await clickMatching(page, /开始|start|play|入る|はじめる|探索|继续/i);
      await page.waitForTimeout(1200);
      await page.keyboard.press("ArrowUp");
      await page.waitForTimeout(400);
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      featureChecks.visibilityTest = await testVisibilityChange(page);
      // Try opening level editor
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      featureChecks.editorClick = await clickMatching(page, /editor|工坊|编辑|作成|build/i);
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      featureChecks.editorDom = await inspectDomSummary(page);
    } else if (slug === "hitotsubu-teien") {
      featureChecks.debugHandleInProd = await page.evaluate(() => typeof window.__t);
      featureChecks.langClick = await clickMatching(page, /中文|简体|ZH|EN|English/i);
      await page.waitForTimeout(400);
      featureChecks.afterLangDom = await inspectDomSummary(page);
      featureChecks.startClick = await clickMatching(page, /开始|继续|つづき|はじめ|start|play|continue|第/i);
      await page.waitForTimeout(1200);
      // Pour some grains inside jar
      await page.mouse.move(640, 260);
      await page.mouse.down();
      await page.waitForTimeout(600);
      await page.mouse.up();
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      featureChecks.gameplayDom = await inspectDomSummary(page);
      featureChecks.visibilityTest = await testVisibilityChange(page);
      featureChecks.editorOrCardClick = await clickMatching(page, /editor|工坊|编辑|自由|∞|纪念卡|card|ノート|图鉴/i);
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      featureChecks.featureDom = await inspectDomSummary(page);

      // Verify ?debug=1 exposes window.__t
      const dbg = await createTrackedContext(browser);
      try {
        await dbg.page.goto(`${url}?debug=1`, { waitUntil: "domcontentloaded" });
        await dbg.page.waitForTimeout(800);
        featureChecks.debugHandleInDebug = await dbg.page.evaluate(() => typeof window.__t);
      } finally {
        await dbg.ctx.close();
      }
    }

    const fpsFinal = await measureFps(page);
    const finalDom = await inspectDomSummary(page);

    return {
      slug,
      url,
      loadMs,
      fpsInitial,
      fpsFinal,
      fps: Math.max(fpsInitial, fpsFinal),
      initialDom,
      finalDom,
      telemetry,
      featureChecks,
      screenshots: ["01_initial.png", "02_gameplay.png", "03_feature.png"],
    };
  } catch (err) {
    return {
      slug,
      url,
      error: err.message,
      telemetry,
      featureChecks,
    };
  } finally {
    await ctx.close();
  }
}

async function main() {
  const SLUGS = [
    "sublevel-07-fps-repro",
    "duel-knights",
    "emberdeep-tomoshimori",
    "the-tallow-deep",
    "crash-quota",
    "undertow-y8xvs5",
    "tianshi-yaoren",
    "hamster-colony",
    "ushiro-no-haniwa",
    "hitotsubu-teien",
  ];

  const server = await startStaticServer();
  console.log(`Audit server running at ${BASE}`);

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

  const results = [];
  try {
    for (let i = 0; i < SLUGS.length; i++) {
      const slug = SLUGS[i];
      console.log(`[${i + 1}/10] Testing ${slug}-v2...`);
      const r = await runGameAudit(browser, slug);
      results.push(r);
      console.log(
        `  -> fps=${r.fps ?? 0}, err=${r.telemetry?.consoleErrors?.length || 0}, warn=${r.telemetry?.consoleWarnings?.length || 0}, pageErr=${r.telemetry?.pageErrors?.length || 0}, local404=${r.telemetry?.local404s?.length || 0}, extReq=${r.telemetry?.externalRequests?.length || 0}, dialogs=${r.telemetry?.dialogs?.length || 0}${r.error ? ` [ERR: ${r.error}]` : ""}`
      );
    }
  } finally {
    await browser.close();
    server.close();
  }

  await fsp.writeFile(
    path.join(ROOT, "data/v2-playtest-results.json"),
    JSON.stringify({ testedAt: new Date().toISOString(), results }, null, 2)
  );
  console.log("Saved data/v2-playtest-results.json");
}

main().catch((err) => {
  console.error("FATAL in 06_audit_v2_playtest:", err);
  process.exit(1);
});
