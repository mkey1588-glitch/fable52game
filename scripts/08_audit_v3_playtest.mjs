import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const ITER_ROOT = path.join(ROOT, "iterations");
const SHOT_ROOT = path.join(ROOT, "playtest_v3_screenshots");
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 3699;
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
        if (safe !== ITER_ROOT && !safe.startsWith(ITER_ROOT + path.sep)) {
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
    const text = (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 450);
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

async function runV3Audit(browser, slug) {
  const dir = `${slug}-v2`;
  const url = `${BASE}/${dir}/`;
  const shotDir = path.join(SHOT_ROOT, dir);
  await fsp.mkdir(shotDir, { recursive: true });

  const dpr = slug === "hitotsubu-teien" ? 3 : slug === "ushiro-no-haniwa" ? 2 : 1;
  const { ctx, page, telemetry } = await createTrackedContext(browser, { deviceScaleFactor: dpr });
  const checks = {};
  const screenshots = ["01_initial.png", "02_gameplay.png", "03_feature.png"];

  try {
    const t0 = Date.now();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2400);
    const loadMs = Date.now() - t0;

    const initialDom = await inspectDom(page);
    const fpsInitial = await measureFps(page);
    await page.screenshot({ path: path.join(shotDir, "01_initial.png") });

    if (slug === "sublevel-07-fps-repro") {
      checks.langClick = await clickMatching(page, /^(ENGLISH|中文|简体中文)$/i);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(shotDir, "01_initial.png") });
      checks.startClick = await clickMatching(page, /^(DEPLOY|开始部署|进入|突入|开始行动|部署)/i);
      if (!checks.startClick) checks.startClick = await clickMatching(page, /deploy|部署|突入|开始/i);
      await page.waitForTimeout(1600);
      await page.keyboard.press("Digit2");
      await page.waitForTimeout(300);
      await page.mouse.click(640, 360);
      await page.waitForTimeout(450);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.gameplayDom = await inspectDom(page);
      checks.visibilityTest = await testVisibilityChange(page);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      checks.pauseBannerHidden = await page.evaluate(() => {
        const b = document.getElementById("banner");
        return b ? getComputedStyle(b).opacity === "0" || getComputedStyle(b).display === "none" : true;
      });
    } else if (slug === "duel-knights") {
      checks.langClick = await clickMatching(page, /^(中文|简体|ZH)$/i);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(shotDir, "01_initial.png") });
      checks.modeClick = await clickMatching(page, /自由训练场|practice/i);
      await page.waitForTimeout(300);
      checks.enterClick = await clickMatching(page, /步入决斗场|进入训练场|enter the ring|enter training/i);
      await page.waitForTimeout(1800);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(300);
      await page.keyboard.up("KeyW");
      await page.keyboard.press("Space");
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.parryTipOverlap = await page.evaluate(() => {
        const tip = document.getElementById("parryTip");
        const sides = [...document.querySelectorAll(".side")];
        if (!tip || !sides.length) return { ok: true, note: "missing element" };
        const tr = tip.getBoundingClientRect();
        if (tr.width === 0 || tr.height === 0 || getComputedStyle(tip).display === "none") return { ok: true, hidden: true };
        const overlaps = sides.map((s) => {
          const sr = s.getBoundingClientRect();
          const ox = Math.max(0, Math.min(tr.right, sr.right) - Math.max(tr.left, sr.left));
          const oy = Math.max(0, Math.min(tr.bottom, sr.bottom) - Math.max(tr.top, sr.top));
          return Math.round(ox * oy);
        });
        return { ok: overlaps.every((a) => a === 0), tipRect: tr.toJSON(), overlaps };
      });
      checks.visibilityTest = await testVisibilityChange(page);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
    } else if (slug === "emberdeep-tomoshimori") {
      checks.langClick = await clickMatching(page, /中文|简体|ZH/i);
      await page.waitForTimeout(300);
      checks.startClick = await clickMatching(page, /每日|daily|开始|start|冒险|play/i);
      await page.waitForTimeout(700);
      // Skip intro crawl cleanly with Space/Enter/Click
      for (let k = 0; k < 3; k++) {
        await page.keyboard.press("Space");
        await page.keyboard.press("Enter");
        await page.mouse.click(640, 360);
        await page.waitForTimeout(450);
      }
      await page.keyboard.down("KeyD");
      await page.waitForTimeout(400);
      await page.keyboard.up("KeyD");
      await page.mouse.click(740, 360);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.visibilityTest = await testVisibilityChange(page);
      // Open Equip menu ('I' or 'Tab' or 'E')
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      await page.keyboard.press("KeyI");
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });

      const mob = await createTrackedContext(browser, { viewport: { width: 844, height: 390 }, hasTouch: true });
      try {
        await mob.page.goto(url, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1200);
        await clickMatching(mob.page, /开始|每日|start|play|冒险/i);
        await mob.page.waitForTimeout(600);
        await mob.page.keyboard.press("Space");
        await mob.page.mouse.click(420, 200);
        await mob.page.waitForTimeout(900);
        await mob.page.screenshot({ path: path.join(shotDir, "04_mobile.png") });
        screenshots.push("04_mobile.png");
        checks.mobileErrors = mob.telemetry.consoleErrors;
        checks.mobileDom = await inspectDom(mob.page);
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "the-tallow-deep") {
      checks.enterIntroBtn = await clickMatching(page, /enter|begin|continue|click|进入|开始|唤醒|点亮|press/i);
      if (!checks.enterIntroBtn) await page.mouse.click(640, 360);
      await page.waitForTimeout(1200);
      checks.langClick = await clickMatching(page, /中文|简体|ZH/i);
      await page.waitForTimeout(350);
      checks.descendClick = await clickMatching(page, /新的降临|深入|降临|descend|new descent/i);
      await page.waitForTimeout(1000);
      // Confirm class/relic modal
      const confirmStart = await clickMatching(page, /开启降临|启程|开始降临|确认|begin descent|enter the deep/i);
      if (confirmStart) {
        checks.confirmStart = confirmStart;
        await page.waitForTimeout(1200);
        // Skip opening story crawl into live 3D corridor
        for (let k = 0; k < 3; k++) {
          await page.keyboard.press("Space");
          await page.mouse.click(640, 360);
          await page.waitForTimeout(450);
        }
        await page.waitForTimeout(1000);
      }
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.gameplayDom = await inspectDom(page);
      await page.keyboard.press("KeyF");
      await page.waitForTimeout(400);
      checks.visibilityTest = await testVisibilityChange(page);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });

      const mob = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true });
      try {
        await mob.page.goto(url, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1400);
        await mob.page.mouse.click(195, 420);
        await mob.page.waitForTimeout(1000);
        await mob.page.screenshot({ path: path.join(shotDir, "04_mobile.png") });
        screenshots.push("04_mobile.png");
        checks.mobileErrors = mob.telemetry.consoleErrors;
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "crash-quota") {
      checks.perfStampHiddenInProd = await page.evaluate(() => {
        const el = document.querySelector(".perf-stamp");
        return !el || getComputedStyle(el).display === "none" || el.hidden;
      });
      checks.mapCardOverflow = await page.evaluate(() => {
        const cards = [...document.querySelectorAll(".pill-map")];
        return cards.map((c) => {
          const cr = c.getBoundingClientRect();
          const children = [...c.querySelectorAll("*")].map((ch) => ch.getBoundingClientRect().right - cr.right);
          return { text: (c.innerText || "").slice(0, 40), maxRightOverflowPx: Math.round(Math.max(0, ...children)) };
        });
      });
      checks.langClick = await clickMatching(page, /中文|简体|ZH|EN/i);
      await page.waitForTimeout(350);
      checks.mapClick = await clickMatching(page, /harbor|stormharbor|港口|集装箱/i);
      await page.waitForTimeout(450);
      checks.garageClick = await clickMatching(page, /select car|garage|选车|车库|start|play|开始/i);
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") }); // garage + upgrades + 3D turntable
      checks.launchClick = await clickMatching(page, /launch|drive|start shift|发车|出车|开始考核|开始驾驶|go/i);
      await page.waitForTimeout(2400);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(900);
      await page.keyboard.down("KeyD");
      await page.waitForTimeout(350);
      await page.keyboard.up("KeyD");
      await page.keyboard.up("KeyW");
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.gameplayDom = await inspectDom(page);
      checks.visibilityTest = await testVisibilityChange(page);

      const mob = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true });
      try {
        await mob.page.goto(url, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1400);
        await mob.page.screenshot({ path: path.join(shotDir, "04_mobile.png") });
        screenshots.push("04_mobile.png");
        checks.mobileErrors = mob.telemetry.consoleErrors;
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "undertow-y8xvs5") {
      checks.langClick = await clickMatching(page, /中文|简体|ZH/i);
      await page.waitForTimeout(350);
      checks.boatClick = await clickMatching(page, /aegis|fire|消防|援救|heavy|巨鲸/i);
      await page.waitForTimeout(350);
      checks.startClick = await clickMatching(page, /storm|无尽|风暴|cast off|start|出航|开始/i);
      await page.waitForTimeout(2200);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(700);
      await page.keyboard.up("KeyW");
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.visibilityTest = await testVisibilityChange(page);

      const mob = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true });
      try {
        await mob.page.goto(url, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1600);
        await clickMatching(mob.page, /storm|无尽|风暴|cast off|start|出航|开始/i);
        await mob.page.waitForTimeout(2000);
        await mob.page.screenshot({ path: path.join(shotDir, "03_feature.png") });
        checks.mobileHudAudit = await mob.page.evaluate(() => {
          const ids = ["ut-touch", "ut-radar", "ut-pause-btn", "ut-obj", "ut-timer"];
          const btns = [...document.querySelectorAll("#ut-touch button, #ut-touch [data-act], button")]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 5 && r.height > 5 && getComputedStyle(el).display !== "none";
            })
            .map((el) => ({ id: el.id, text: (el.innerText || "").slice(0, 20), r: el.getBoundingClientRect().toJSON() }));
          const hasPause = btns.some((b) => /pause|暂停|☰|❚❚/i.test(b.id + " " + b.text));
          return { hasPause, visibleControlCount: btns.length, sample: btns.slice(0, 10) };
        });
        checks.mobileErrors = mob.telemetry.consoleErrors;
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "tianshi-yaoren") {
      checks.meritInProd = await page.evaluate(() => typeof window.__merit);
      // Select Tianjie or Standard then click #go explicitly!
      checks.modeClick = await clickMatching(page, /天劫|无尽|标准/i);
      await page.waitForTimeout(300);
      checks.goClicked = await page.evaluate(() => {
        const go = document.getElementById("go");
        if (go) {
          go.click();
          return go.innerText.trim();
        }
        return null;
      });
      await page.waitForTimeout(1200);
      checks.spinClick = await clickMatching(page, /摇|spin|抽/i);
      await page.waitForTimeout(1000);
      checks.dpsToggle = await clickMatching(page, /DPS|伤害|统计/i);
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.gameplayDom = await inspectDom(page);
      checks.visibilityTest = await testVisibilityChange(page);

      const mob = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true });
      try {
        await mob.page.goto(`${url}?debug=1`, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1000);
        checks.meritInDebug = await mob.page.evaluate(() => typeof window.__merit);
        await clickMatching(mob.page, /天劫/i);
        await mob.page.evaluate(() => document.getElementById("go")?.click());
        await mob.page.waitForTimeout(1000);
        await clickMatching(mob.page, /DPS|伤害|统计/i);
        await mob.page.waitForTimeout(400);
        await mob.page.screenshot({ path: path.join(shotDir, "03_feature.png") });
        checks.mobileErrors = mob.telemetry.consoleErrors;
        checks.mobileOverlap = await mob.page.evaluate(() => {
          const ids = ["affixBar", "dpsPanel", "banner", "tip"];
          const rects = {};
          for (const id of ids) {
            const el = document.getElementById(id);
            if (el && getComputedStyle(el).display !== "none" && Number(getComputedStyle(el).opacity) > 0.05) {
              rects[id] = el.getBoundingClientRect().toJSON();
            }
          }
          return rects;
        });
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "hamster-colony") {
      // Check EN layout & KPI visibility
      checks.langClick = await clickMatching(page, /EN|English/i);
      await page.waitForTimeout(450);
      checks.enLayout = await page.evaluate(() => {
        const cb = document.querySelector(".carebar");
        const scene = document.querySelector(".scene canvas, canvas");
        const kpi = document.querySelector(".kpis, .kpi, .stats");
        return {
          carebarH: cb ? Math.round(cb.getBoundingClientRect().height) : null,
          sceneH: scene ? Math.round(scene.getBoundingClientRect().height) : null,
          kpiBottom: kpi ? Math.round(kpi.getBoundingClientRect().bottom) : null,
        };
      });
      await page.screenshot({ path: path.join(shotDir, "01_initial.png") }); // capture EN layout!
      checks.langZhClick = await clickMatching(page, /中文|简体|ZH/i);
      await page.waitForTimeout(350);
      checks.feedClick = await clickMatching(page, /葵花籽|草莓|投喂|seed|treat|主题|樱花|冬日/i);
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.pedigreeClick = await clickMatching(page, /谱系|家谱|家族|pedigree|family/i);
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });

      const mob = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true });
      try {
        await mob.page.goto(url, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1600);
        await mob.page.screenshot({ path: path.join(shotDir, "04_mobile.png") });
        screenshots.push("04_mobile.png");
        checks.mobileSceneH = await mob.page.evaluate(() => {
          const s = document.querySelector(".scene");
          return s ? Math.round(s.getBoundingClientRect().height) : 0;
        });
        checks.mobileErrors = mob.telemetry.consoleErrors;
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "ushiro-no-haniwa") {
      // CRITICAL TEST: Fresh title screen -> Level Editor -> verify zero crash & rAF still alive!
      checks.editorFromTitleClick = await clickMatching(page, /工坊|workshop|editor|编辑|作成/i);
      await page.waitForTimeout(900);
      checks.editorFps = await measureFps(page);
      checks.editorErrorsAfterOpen = [...telemetry.pageErrors, ...telemetry.consoleErrors];
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      // Close editor back to title
      checks.closeEditorClick = await clickMatching(page, /back to game|返回游戏|返回标题|ゲームへ戻る/i);
      await page.waitForTimeout(600);
      // Switch to Simplified Chinese & Enter gameplay
      checks.langClick = await clickMatching(page, /简体中文/i);
      await page.waitForTimeout(300);
      checks.startClick = await clickMatching(page, /从头开始|继续探索|new descent|新的探索|开始探索|はじめる/i);
      await page.waitForTimeout(1200);
      await page.keyboard.press("ArrowUp");
      await page.waitForTimeout(350);
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.gameplayDom = await inspectDom(page);
      checks.visibilityTest = await testVisibilityChange(page);

      const mob = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
      try {
        await mob.page.goto(url, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1200);
        await clickMatching(mob.page, /简体中文/i);
        await mob.page.waitForTimeout(250);
        await clickMatching(mob.page, /从头开始|继续探索|new descent|新的探索|开始探索|はじめる/i);
        await mob.page.waitForTimeout(1000);
        await mob.page.screenshot({ path: path.join(shotDir, "04_mobile.png") });
        screenshots.push("04_mobile.png");
        checks.mobileErrors = mob.telemetry.consoleErrors;
      } finally {
        await mob.ctx.close();
      }
    } else if (slug === "hitotsubu-teien") {
      checks.debugHandleInProd = await page.evaluate(() => typeof window.__t);
      checks.langClick = await clickMatching(page, /^(中文|简体中文)$/i);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(shotDir, "01_initial.png") });
      // Open Workshop first for 03_feature.png, then close & enter Jar 1 for 02_gameplay.png
      checks.editorOrCard = await clickMatching(page, /工坊|workshop|编辑/i);
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(shotDir, "03_feature.png") });
      checks.closeWorkshop = await clickMatching(page, /木架|返回|关闭|shelf|close|back|×/i);
      if (!checks.closeWorkshop) await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
      checks.startClick = await clickMatching(page, /开始|继续|begin|continue|第一滴|first drop/i);
      if (!checks.startClick) {
        await page.mouse.click(640, 649);
        checks.startClick = "canvas(640,649)";
      }
      await page.waitForTimeout(1100);
      // Pour grains inside jar
      await page.mouse.move(640, 260);
      await page.mouse.down();
      await page.waitForTimeout(500);
      await page.mouse.up();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(shotDir, "02_gameplay.png") });
      checks.visibilityTest = await testVisibilityChange(page);

      const mob = await createTrackedContext(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
      try {
        await mob.page.goto(`${url}?debug=1`, { waitUntil: "domcontentloaded" });
        await mob.page.waitForTimeout(1100);
        checks.debugHandleInDebug = await mob.page.evaluate(() => typeof window.__t);
        await clickMatching(mob.page, /开始|继续|begin|continue|first drop/i);
        await mob.page.waitForTimeout(1000);
        await mob.page.screenshot({ path: path.join(shotDir, "04_mobile.png") });
        screenshots.push("04_mobile.png");
        checks.mobileDom = await inspectDom(mob.page);
        checks.mobileErrors = mob.telemetry.consoleErrors;
      } finally {
        await mob.ctx.close();
      }
    }

    const fpsFinal = await measureFps(page);
    const finalDom = await inspectDom(page);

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
      checks,
      screenshots,
    };
  } catch (err) {
    return { slug, url, error: err.message, telemetry, checks, screenshots };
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
  console.log(`V3 Audit server running at ${BASE}`);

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

  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const onlySet = onlyArg ? new Set(onlyArg.slice(7).split(",").filter(Boolean)) : null;
  const outPath = path.join(ROOT, "data/v3-playtest-results.json");
  const existingMap = new Map();
  if (onlySet && fs.existsSync(outPath)) {
    const prev = JSON.parse(await fsp.readFile(outPath, "utf8"));
    for (const r of prev.results || []) existingMap.set(r.slug, r);
  }

  const results = [];
  try {
    for (let i = 0; i < SLUGS.length; i++) {
      const slug = SLUGS[i];
      if (onlySet && !onlySet.has(slug)) {
        if (existingMap.has(slug)) results.push(existingMap.get(slug));
        continue;
      }
      console.log(`[${i + 1}/10] Testing V3 ${slug}-v2...`);
      const r = await runV3Audit(browser, slug);
      results.push(r);
      console.log(
        `  -> fps=${r.fps ?? 0}, err=${r.telemetry?.consoleErrors?.length || 0}, warn=${r.telemetry?.consoleWarnings?.length || 0}, pageErr=${r.telemetry?.pageErrors?.length || 0}, local404=${r.telemetry?.local404s?.length || 0}, extReq=${r.telemetry?.externalRequests?.length || 0}, dialogs=${r.telemetry?.dialogs?.length || 0}${r.error ? ` [ERR: ${r.error}]` : ""}`
      );
    }
  } finally {
    await browser.close();
    server.close();
  }

  await fsp.writeFile(outPath, JSON.stringify({ testedAt: new Date().toISOString(), results }, null, 2));
  console.log("Saved data/v3-playtest-results.json");
}

main().catch((err) => {
  console.error("FATAL in 08_audit_v3_playtest:", err);
  process.exit(1);
});
