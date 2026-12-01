import fsp from "node:fs/promises";
import path from "node:path";
import { chromium } from "/Users/paulrock/Antigravity/fable52game/node_modules/playwright-core/index.mjs";

const URL_BASE = "http://127.0.0.1:3506/";
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SHOT_DIR = "/Users/paulrock/.gemini/antigravity/brain/a94e52e6-8c2e-439b-89a5-081ea846a47b/scratch/v3_shots";

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
}

function attachTrackers(page) {
  const tracker = { consoleErrors: [], consoleWarnings: [], pageErrors: [], local404s: [], externalRequests: [] };
  page.on("console", (msg) => {
    const txt = msg.text();
    if (msg.type() === "error") tracker.consoleErrors.push(txt);
    else if (msg.type() === "warning") tracker.consoleWarnings.push(txt);
  });
  page.on("pageerror", (err) => tracker.pageErrors.push(String(err.message || err)));
  page.on("response", (res) => {
    if (res.status() >= 400 && res.url().startsWith(URL_BASE)) {
      tracker.local404s.push(`${res.status()} ${res.url()}`);
    }
  });
  page.on("request", (req) => {
    const u = req.url();
    if (!u.startsWith(URL_BASE) && !u.startsWith("data:") && !u.startsWith("blob:")) {
      tracker.externalRequests.push(u);
    }
  });
  return tracker;
}

async function main() {
  await fsp.mkdir(SHOT_DIR, { recursive: true });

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

  /* ================================================================ PART A: DESKTOP 1280x720 */
  console.log("=== PART A: Desktop 1280x720 Verification ===");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const tr = attachTrackers(page);

  await page.goto(URL_BASE, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__ready === true && !!window.__UNDERTOW, { timeout: 25000 });
  await page.waitForTimeout(400);

  // ① UTRating logic checks
  console.log("1. Verifying UTRating saveShift, evaluateShift, getOverallGrade...");
  const ratingCheck = await page.evaluate(() => {
    const R = window.__UNDERTOW.UTRating;
    localStorage.removeItem("undertow.v2.ratings");
    localStorage.removeItem("undertow.v2.history");

    const r1 = R.evaluateShift({ boxesSaved: 10, hull: 100, snaps: 0, time: 300, eventsSurvived: 3, vessel: "petrel" });
    const r2 = R.evaluateShift({ boxesSaved: 3, hull: 80, snaps: 1, time: 100, eventsSurvived: 1, vessel: "petrel" });
    const r3 = R.evaluateShift({ boxesSaved: 4, hull: 90, snaps: 1, time: 120, eventsSurvived: 1, vessel: "petrel" });
    // Force exact scores 90 -> 40 -> 50 to test bestRatingScore preservation
    R.saveShift(Object.assign({}, r1, { score: 90, grade: "S" }));
    R.saveShift(Object.assign({}, r2, { score: 40, grade: "B" }));
    const finalShift = R.saveShift(Object.assign({}, r3, { score: 50, grade: "A" }));

    const twoBox = R.evaluateShift({ boxesSaved: 2, hull: 100, snaps: 0, time: 300, eventsSurvived: 5, vessel: "petrel" });
    const fourBox = R.evaluateShift({ boxesSaved: 4, hull: 100, snaps: 0, time: 300, eventsSurvived: 5, vessel: "petrel" });
    const partialOverall = R.getOverallGrade({ castoff: { grade: "S", score: 95 }, lee: { grade: "S", score: 95 } });
    const fullOverall = R.getOverallGrade({
      castoff: { grade: "S", score: 92 }, flotsam: { grade: "S", score: 90 },
      knock: { grade: "A", score: 85 }, channel: { grade: "S", score: 91 }, lee: { grade: "S", score: 90 }
    });
    return { bestRatingScore: finalShift.bestRatingScore, twoBox, fourBox, partialOverall, fullOverall };
  });
  console.log("Rating check:", ratingCheck);
  assert(ratingCheck.bestRatingScore === 90, `saveShift 90->40->50 must preserve bestRatingScore=90, got ${ratingCheck.bestRatingScore}`);
  assert(ratingCheck.twoBox.grade === "B", `2 boxes must get B, got ${ratingCheck.twoBox.grade}`);
  assert(ratingCheck.fourBox.grade !== "S", `4 boxes must NOT get S, got ${ratingCheck.fourBox.grade}`);
  assert(ratingCheck.partialOverall === null, "getOverallGrade with <5 chapters must return null");
  assert(ratingCheck.fullOverall === "S", "getOverallGrade with 5 high chapters must return S");

  // ② Corrupted localStorage resilience
  console.log("2. Verifying corrupted localStorage sanitization...");
  await page.evaluate(() => {
    localStorage.setItem("undertow.v2.ratings", JSON.stringify({
      chapters: { castoff: { grade: "INVALID", score: "bad", time: "NaN" } },
      shift: { grade: "X", score: null, boxesSaved: "oops" }
    }));
    localStorage.setItem("undertow.reached", "corrupted");
    localStorage.setItem("undertow.v2.settings", JSON.stringify({ quality: "ultra_broken", masterVol: 999 }));
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__ready === true && !!window.__UNDERTOW, { timeout: 25000 });
  await page.click('button[data-a="chapters"]');
  await page.waitForTimeout(200);
  const corruptText = await page.evaluate(() => ({
    body: document.body.innerText,
    ch1Disabled: document.querySelector('#ut-chapters button[data-ch="0"]').disabled
  }));
  assert(!corruptText.body.includes("NaN") && !corruptText.body.includes("INVALID"), "Corrupted localStorage must never render NaN or INVALID");
  assert(corruptText.ch1Disabled === false, "Chapter 1 must remain unlocked with corrupted undertow.reached");
  await page.click('button[data-a="chapters"]'); // close chapter drawer
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__ready === true && !!window.__UNDERTOW, { timeout: 25000 });
  await page.screenshot({ path: path.join(SHOT_DIR, "v3_desktop_title.png") });

  // ③ 3-vessel differentiation, zero spawn overlap, and Aegis Q/E + R
  console.log("3. Verifying 3 vessels (Petrel vs Boreas >=25% diff, zero overlap, Aegis Q/E + R)...");
  const vesselPerf = {};
  for (const vid of ["petrel", "titan", "aegis"]) {
    await page.click(`button[data-vessel="${vid}"]`);
    await page.waitForTimeout(150);
    const ov = await page.evaluate(() => window.__UNDERTOW.overlaps());
    console.log(`Vessel ${vid} title overlaps:`, ov);
    assert(ov.length === 0, `${vid} must have 0 overlaps at title berth, got ${ov}`);
  }

  for (const vid of ["petrel", "titan"]) {
    // 3a. Straight cruise speed (KeyW only)
    await page.evaluate((id) => {
      window.__UNDERTOW.selectVessel(id);
      window.__UNDERTOW.startChapter(0);
      const ut = window.__UNDERTOW;
      ut.tug.x = 120; ut.tug.z = 30; ut.tug.a = 0; ut.tug.vx = 0; ut.tug.vz = 0; ut.tug.w = 0;
      ut.tug.prevX = 120; ut.tug.prevZ = 30; ut.tug.prevA = 0;
    }, vid);
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(3200);
    const cruiseSpd = await page.evaluate(() => Math.hypot(window.__UNDERTOW.tug.vx, window.__UNDERTOW.tug.vz));
    // 3b. Turn rate under full throttle + rudder (KeyW + KeyD)
    await page.keyboard.down("KeyD");
    await page.waitForTimeout(2000);
    const turnW = await page.evaluate(() => Math.abs(window.__UNDERTOW.tug.w));
    await page.keyboard.up("KeyD");
    await page.keyboard.up("KeyW");
    vesselPerf[vid] = { spd: cruiseSpd, w: turnW };
  }
  const spdRatio = (vesselPerf.petrel.spd - vesselPerf.titan.spd) / vesselPerf.titan.spd;
  const turnRatio = (vesselPerf.petrel.w - vesselPerf.titan.w) / vesselPerf.titan.w;
  console.log("Vessel performance:", vesselPerf, "spdAdvantage=", (spdRatio * 100).toFixed(1) + "%", "turnAdvantage=", (turnRatio * 100).toFixed(1) + "%");
  assert(spdRatio >= 0.25 && turnRatio >= 0.25, "Petrel must beat Boreas by >= 25% in both speed and turn rate");

  // Aegis Q/E lateral thrust + R water cannon extinguishing fire_box
  await page.evaluate(() => {
    window.__UNDERTOW.selectVessel("aegis");
    window.__UNDERTOW.startShift({ daily: true });
    const ut = window.__UNDERTOW;
    ut.tug.x = 120; ut.tug.z = 30; ut.tug.a = 0; ut.tug.vx = 0; ut.tug.vz = 0; ut.tug.w = 0;
    ut.tug.prevX = 120; ut.tug.prevZ = 30; ut.tug.prevA = 0;
  });
  await page.keyboard.down("KeyE");
  await page.waitForTimeout(1000);
  await page.keyboard.up("KeyE");
  const strafeDelta = await page.evaluate(() => Math.abs(window.__UNDERTOW.tug.x - 120));
  console.log("Aegis lateral strafe dx=", strafeDelta.toFixed(2));
  assert(strafeDelta > 1.2, "Aegis KeyE lateral thruster must move sideways > 1.2m");

  await page.evaluate(() => {
    const ut = window.__UNDERTOW;
    ut.triggerShiftEvent("fire_box");
    const fb = ut.S.fireBox;
    fb.x = 120; fb.z = 44; fb.vx = 0; fb.vz = 0;
    fb.prevX = 120; fb.prevZ = 44;
    ut.tug.x = 120; ut.tug.z = 30; ut.tug.a = 0; ut.tug.vx = 0; ut.tug.vz = 0; ut.tug.w = 0;
    ut.tug.prevX = 120; ut.tug.prevZ = 30; ut.tug.prevA = 0;
  });
  await page.keyboard.down("KeyR");
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SHOT_DIR, "v3_desktop_aegis.png") });
  await page.waitForFunction(() => window.__UNDERTOW.S.fireBox.fire === 0 && window.__UNDERTOW.S.shiftEvent === null, null, { timeout: 6000 });
  await page.keyboard.up("KeyR");
  console.log("Aegis water cannon extinguished fire_box & cleared event banner!");

  // ④ Ch1 5x restart zero buoy leak
  console.log("4. Verifying Ch1 5x restart zero buoy leak...");
  await page.evaluate(() => window.__UNDERTOW.startChapter(0));
  const initBuoys = await page.evaluate(() => ({
    total: window.__UNDERTOW.buoys.length,
    channel: window.__UNDERTOW.channelBuoys.length,
    gate: window.__UNDERTOW.gateBuoys.length
  }));
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => window.__UNDERTOW.startChapter(0));
  }
  const afterBuoys = await page.evaluate(() => ({
    total: window.__UNDERTOW.buoys.length,
    channel: window.__UNDERTOW.channelBuoys.length,
    gate: window.__UNDERTOW.gateBuoys.length
  }));
  console.log("Buoys before/after 5 restarts:", initBuoys, afterBuoys);
  assert(afterBuoys.total === initBuoys.total && afterBuoys.gate === 6, "buoys.length must stay constant across 5 Ch1 restarts");

  // ⑤ Ch2 language hot-switch & mid-pause radio proportionality
  console.log("5. Verifying Ch2 hot-switch progress preservation & radio proportionality...");
  await page.evaluate(() => {
    window.__UNDERTOW.selectVessel("petrel");
    window.__UNDERTOW.startChapter(1);
  });
  await page.waitForTimeout(200);
  const subBefore = await page.textContent("#ut-os");
  await page.click('#ut-lang-bar button[data-lang="en"]');
  const subEn = await page.textContent("#ut-os");
  await page.click('#ut-lang-bar button[data-lang="zh"]');
  const subZh = await page.textContent("#ut-os");
  await page.click('#ut-lang-bar button[data-lang="bi"]');
  assert(subBefore === "0 / 3" && subEn === "0 / 3" && subZh === "0 / 3", "Ch2 progress must persist across language switches");

  await page.evaluate(() => window.__UNDERTOW.startChapter(0));
  await page.waitForTimeout(550);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(100);
  await page.click('#ut-lang-bar button[data-lang="en"]');
  const enRadioLen = await page.evaluate(() => document.getElementById("ut-say").textContent.length);
  console.log("Mid-pause EN radio text length:", enRadioLen);
  assert(enRadioLen > 35, "Mid-pause EN radio subtitle must scale proportionally without truncating to ZH length");
  await page.click('#ut-lang-bar button[data-lang="bi"]');
  await page.click('#ut-pause button[data-a="resume"]');

  // ⑥ Zero per-frame TubeGeometry GC + critical tow warning + Ch5 single-chapter rating
  console.log("6. Verifying zero per-frame TubeGeometry GC & critical tension warning...");
  await page.evaluate(() => window.__UNDERTOW.startChapter(1));
  await page.waitForTimeout(200);
  const allocBefore = await page.evaluate(() => {
    const ut = window.__UNDERTOW;
    const b40 = ut.boxes.find((b) => b.size === 40) || ut.boxes[0];
    b40.a = -Math.PI / 2; b40.prevA = b40.a; b40.vx = 0; b40.vz = 0; b40.w = 0;
    const hx = b40.x, hz = b40.z + b40.ex;
    ut.tug.x = hx; ut.tug.z = hz + 7.9; ut.tug.a = 0;
    ut.tug.vx = 0; ut.tug.vz = 0; ut.tug.w = 0;
    ut.tug.prevX = ut.tug.x; ut.tug.prevZ = ut.tug.z; ut.tug.prevA = 0;
    return ut.perf.ropeGeomAllocations;
  });
  await page.keyboard.press("KeyE");
  await page.keyboard.down("KeyW");
  await page.keyboard.down("ShiftLeft");
  await page.waitForFunction(
    () => window.__UNDERTOW.tow.ratio > 0.85 && window.__UNDERTOW.tow.warnSparkCount > 0,
    null,
    { polling: "raf", timeout: 8000 }
  );
  await page.keyboard.up("ShiftLeft");
  await page.keyboard.up("KeyW");
  const allocAfter = await page.evaluate(() => window.__UNDERTOW.perf.ropeGeomAllocations);
  console.log("Rope geometry allocations before/after towing:", allocBefore, allocAfter);
  assert(allocAfter === allocBefore, "Zero new TubeGeometry allocations allowed during towing");

  // Ch5 single-chapter rating screen before Dawn
  await page.evaluate(() => {
    window.__UNDERTOW.startChapter(4);
    window.__UNDERTOW.completeStoryChapter();
  });
  await page.waitForFunction(() => window.__UNDERTOW.S.state === "clear", null, { timeout: 8000 });
  const ch5Clear = await page.evaluate(() => ({
    dawnBtnVis: !document.querySelector('#ut-ch-clear button[data-a="dawn"]').classList.contains("ut-hide"),
    grade: document.querySelector("#ut-clear-grade .ut-g-val").textContent
  }));
  console.log("Ch5 single-chapter clear:", ch5Clear);
  assert(ch5Clear.dawnBtnVis && ["S", "A", "B"].includes(ch5Clear.grade), "Ch5 must show single-chapter rating before Dawn");
  await page.click('#ut-ch-clear button[data-a="dawn"]');
  await page.waitForFunction(() => window.__UNDERTOW.S.state === "end");

  // ⑦ Desktop FPS, Storm Shift hazards, Settings, Daily Seed, Top 5, & visibilitychange
  console.log("7. Verifying Desktop FPS, Daily Storm, Fog Pulse, Twin Drift early dismissal, Settings, & Visibility...");
  await page.click('#ut-end button[data-a="title"]');
  await page.waitForTimeout(200);
  await page.click('button[data-a="daily"]');
  await page.waitForFunction(() => window.__UNDERTOW.S.mode === "shift" && window.__UNDERTOW.S.state === "play");

  // Measure rAF FPS over 1.2s
  const fpsMeasured = await page.evaluate(() => new Promise((resolve) => {
    let frames = 0;
    const t0 = performance.now();
    function step() {
      frames++;
      if (performance.now() - t0 >= 1200) {
        resolve((frames * 1000) / (performance.now() - t0));
      } else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }));
  console.log("Measured Desktop FPS:", fpsMeasured.toFixed(1));
  assert(fpsMeasured >= 55, `Expected desktop FPS >= 55 (target 58+), got ${fpsMeasured.toFixed(1)}`);

  await page.evaluate(() => window.__UNDERTOW.triggerShiftEvent("fog"));
  await page.waitForTimeout(800);
  await page.keyboard.down("KeyH");
  await page.waitForTimeout(250);
  await page.keyboard.up("KeyH");
  await page.screenshot({ path: path.join(SHOT_DIR, "v3_desktop_hud.png") });
  assert((await page.evaluate(() => window.__UNDERTOW.S.hornPulseT)) > 0, "Horn must trigger radar sonar pulse");

  // Twin drift tight link + immediate banner dismissal on delivery
  await page.evaluate(() => {
    const ut = window.__UNDERTOW;
    ut.triggerShiftEvent("twin_drift");
    ut.deliverToBarge(ut.chains[0].a);
  });
  await page.waitForTimeout(100);
  const twinAfter = await page.evaluate(() => ({
    chains: window.__UNDERTOW.chains.length,
    ev: window.__UNDERTOW.S.shiftEvent
  }));
  assert(twinAfter.chains === 0 && twinAfter.ev === null, "Delivering a chained box must immediately dismiss twin_drift banner");

  await page.evaluate(() => window.__UNDERTOW.triggerShiftEvent("cross_current"));
  await page.waitForTimeout(600);
  const curMag = await page.evaluate(() => Math.hypot(window.__UNDERTOW.S.currentX, window.__UNDERTOW.S.currentZ));
  assert(curMag > 0.5, "cross_current event must drive tidal current vector");

  // Settings modal + quality switch
  await page.click("#ut-set-top");
  await page.waitForTimeout(150);
  await page.click('#ut-settings button[data-q="low"]');
  await page.waitForTimeout(150);
  await page.click('#ut-settings button[data-q="medium"]');
  await page.waitForTimeout(150);
  await page.click('#ut-settings button[data-a="closeset"]');

  // Visibility pause + input cleanup + HUD hidden
  await page.evaluate(() => {
    window.__UNDERTOW.ptr.drag = true;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(200);
  const visState = await page.evaluate(() => ({
    state: window.__UNDERTOW.S.state,
    drag: window.__UNDERTOW.ptr.drag,
    hudHidden: document.getElementById("ut-hud").classList.contains("ut-hide"),
    accum: window.__UNDERTOW.phys.accum
  }));
  console.log("Visibility pause state:", visState);
  assert(visState.state === "paused" && !visState.drag && visState.hudHidden && visState.accum === 0, "Visibility pause must clean ptr.drag and hide active HUD");
  await page.screenshot({ path: path.join(SHOT_DIR, "v3_desktop_pause.png") });

  // Restore visibility, resume, and record shift run into Top 5
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
    document.dispatchEvent(new Event("visibilitychange"));
    window.__UNDERTOW.setState("play");
    window.__UNDERTOW.S.score = 7;
    window.__UNDERTOW.fail("failBoxes");
  });
  await page.waitForFunction(() => window.__UNDERTOW.S.state === "fail");
  const histCount = await page.evaluate(() => window.__UNDERTOW.UTRating.getHistory().length);
  assert(histCount >= 1, "Shift fail must record into Top 5 history");

  await ctx.close();

  /* ================================================================ PART B: MOBILE PORTRAIT 390x844 */
  console.log("=== PART B: Mobile Portrait 390x844 Verification ===");
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const mPage = await mCtx.newPage();
  mPage.setDefaultTimeout(15000);
  const mTr = attachTrackers(mPage);

  await mPage.goto(URL_BASE, { waitUntil: "domcontentloaded" });
  await mPage.waitForFunction(() => window.__ready === true && !!window.__UNDERTOW, { timeout: 25000 });
  await mPage.click('button[data-vessel="aegis"]');
  await mPage.click('button[data-a="shift"]');
  await mPage.waitForFunction(() => window.__UNDERTOW.S.mode === "shift" && window.__UNDERTOW.S.state === "play");

  // Trigger event + hook a box + show prompt so all HUD + touch controls are active simultaneously
  await mPage.evaluate(() => {
    const ut = window.__UNDERTOW;
    ut.triggerShiftEvent("fog");
    const b = ut.boxes[0];
    b.vx = 0; b.vz = 0;
    ut.tug.x = b.x; ut.tug.z = b.z + 9; ut.tug.a = 0;
    ut.tug.prevX = ut.tug.x; ut.tug.prevZ = ut.tug.z;
  });
  await mPage.waitForTimeout(350);
  await mPage.keyboard.press("Space");
  await mPage.waitForTimeout(350);
  await mPage.screenshot({ path: path.join(SHOT_DIR, "v3_mobile_hud.png") });

  const overlapReport = await mPage.evaluate(() => {
    const selectors = [
      ["obj", ".ut-obj"],
      ["timer", "#ut-timer"],
      ["langBar", "#ut-lang-bar"],
      ["touchPause", "#ut-touch-pause"],
      ["eventBanner", "#ut-event-banner"],
      ["radio", "#ut-radio"],
      ["prompt", "#ut-prompt"],
      ["tow", "#ut-tow"],
      ["gauges", ".ut-gauges"],
      ["radar", "#ut-radar"],
      ["stick", "#ut-stick"],
      ["tpad", ".ut-tpad"]
    ];
    const rects = [];
    for (const [name, sel] of selectors) {
      const el = document.querySelector(sel);
      if (!el || el.classList.contains("ut-hide")) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      rects.push({ name, left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height });
    }
    const overlaps = [];
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const A = rects[i], B = rects[j];
        const ix = Math.max(0, Math.min(A.right, B.right) - Math.max(A.left, B.left));
        const iy = Math.max(0, Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top));
        if (ix > 0.5 && iy > 0.5) {
          overlaps.push({ a: A.name, b: B.name, w: Math.round(ix), h: Math.round(iy) });
        }
      }
    }
    return { checked: rects.length, overlaps };
  });
  console.log("Mobile 390x844 overlap audit:", overlapReport);
  assert(overlapReport.overlaps.length === 0, "Mobile 390x844 must have 0 HUD/touch overlaps: " + JSON.stringify(overlapReport.overlaps));

  // Click mobile pause button
  await mPage.click("#ut-touch-pause");
  await mPage.waitForTimeout(200);
  const mobilePause = await mPage.evaluate(() => ({
    state: window.__UNDERTOW.S.state,
    hudHidden: document.getElementById("ut-hud").classList.contains("ut-hide")
  }));
  assert(mobilePause.state === "paused" && mobilePause.hudHidden, "Mobile pause button must pause and hide HUD");
  await mPage.screenshot({ path: path.join(SHOT_DIR, "v3_mobile_pause.png") });

  await mCtx.close();
  await browser.close();

  console.log("Desktop trackers:", tr);
  console.log("Mobile trackers:", mTr);

  assert(tr.consoleErrors.length === 0 && mTr.consoleErrors.length === 0, "Zero console errors required");
  assert(tr.consoleWarnings.length === 0 && mTr.consoleWarnings.length === 0, "Zero console warnings required");
  assert(tr.pageErrors.length === 0 && mTr.pageErrors.length === 0, "Zero page errors required");
  assert(tr.local404s.length === 0 && mTr.local404s.length === 0, "Zero local 404s required");
  assert(tr.externalRequests.length === 0 && mTr.externalRequests.length === 0, "Zero external requests (100% offline) required");
  console.log("ALL V3 VERIFICATION GATES PASSED!");
}

main().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
