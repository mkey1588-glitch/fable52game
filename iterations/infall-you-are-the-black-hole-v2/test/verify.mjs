import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

import {
  H2,
  LENSING_PRESETS,
  LANDMARK_I18N,
  LY,
  MICRO_I18N,
  NS,
  SPEEDRUN_TIERS,
  STORAGE_KEYS,
  VR,
  assertI18nParity,
  comparisonForDiam,
  createSplitTracker,
  findNearestEdibleTarget,
  formatDelta,
  formatLength,
  formatObjectDimension,
  formatTime,
  loadSave,
  loadSplits,
  persistSave,
  persistSplits,
  runSummaryText,
  t
} from "../v2/core.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    _map: map
  };
}

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

const htmlPath = path.join(rootDir, "index.html");
const corePath = path.join(rootDir, "v2", "core.js");
const html = fs.readFileSync(htmlPath, "utf8");
const coreSrc = fs.readFileSync(corePath, "utf8");

check("1. Required local files and assets exist", () => {
  const required = [
    "index.html",
    "v2/core.js",
    "favicon.svg",
    "manifest.webmanifest",
    "fonts/stix-two-text-latin-400-normal.woff2",
    "fonts/stix-two-text-latin-400-italic.woff2",
    "fonts/stix-two-text-latin-600-normal.woff2",
    "tex/earth.webp",
    "tex/earth-2k.webp",
    "tex/earth-patch.webp",
    "tex/earth-night.webp",
    "tex/moon.webp",
    "tex/mars.webp",
    "tex/jupiter.webp",
    "tex/saturn.webp",
    "tex/neptune.webp"
  ];
  for (const rel of required) {
    const full = path.join(rootDir, rel);
    assert.ok(fs.existsSync(full), `Missing local asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 0, `Empty local asset: ${rel}`);
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "manifest.webmanifest"), "utf8"));
  for (const icon of manifest.icons || []) {
    assert.ok(fs.existsSync(path.join(rootDir, icon.src)), `Manifest icon missing: ${icon.src}`);
  }

  // Check relative href/src/url(...) references inside index.html
  const relRefs = [];
  for (const m of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) relRefs.push(m[1]);
  for (const m of html.matchAll(/url\(([^)]+)\)/g)) {
    const val = m[1].replace(/^["']|["']$/g, "");
    if (!val.startsWith("data:")) relRefs.push(val);
  }
  for (const ref of relRefs) {
    assert.ok(!/^https?:\/\//i.test(ref), `External ref found: ${ref}`);
    assert.ok(fs.existsSync(path.join(rootDir, ref)), `Referenced asset missing on disk: ${ref}`);
  }
});

check("2. Offline safety: zero external HTTP(S) URLs, zero beacons, zero innerHTML", () => {
  const urls = [...html.matchAll(/https?:\/\/[^\s"'<>`)]+/g), ...coreSrc.matchAll(/https?:\/\/[^\s"'<>`)]+/g)]
    .map((m) => m[0])
    .filter((u) => u !== "http://www.w3.org/1999/xhtml" && u !== "http://www.w3.org/2000/svg");
  assert.deepEqual(urls, [], `Unexpected external URLs: ${urls.join(", ")}`);

  for (const forbidden of ["guscastillo.com", "gus-pulse.vercel.app", "fonts.googleapis", "infall-game.vercel.app", "innerHTML", "decodeURIComponent"]) {
    assert.ok(!html.includes(forbidden), `Forbidden token in index.html: ${forbidden}`);
    assert.ok(!coreSrc.includes(forbidden), `Forbidden token in v2/core.js: ${forbidden}`);
  }

  // Ensure localStorage writes only target infall.v2.*
  assert.ok(!html.includes("infall-save-v1"), "index.html must not reference legacy storage key directly");
  assert.equal(STORAGE_KEYS.save, "infall.v2.save");
  assert.equal(STORAGE_KEYS.splits, "infall.v2.splits");
});

check("3. Syntax check v2/core.js and every <script> block in index.html", () => {
  const coreCheck = spawnSync(process.execPath, ["--check", corePath], { encoding: "utf8" });
  assert.equal(coreCheck.status, 0, `node --check failed on v2/core.js: ${coreCheck.stderr}`);

  const scriptRegex = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let count = 0;
  for (const match of html.matchAll(scriptRegex)) {
    count++;
    const attrs = match[1] || "";
    const code = match[2] || "";
    assert.ok(code.trim().length > 0, `Empty script block #${count}`);
    if (/type\s*=\s*["']module["']/i.test(attrs)) {
      const modCheck = spawnSync(process.execPath, ["--check", "--input-type=module"], {
        input: code,
        encoding: "utf8"
      });
      assert.equal(modCheck.status, 0, `Module script #${count} syntax error: ${modCheck.stderr}`);
    } else {
      new vm.Script(code, { filename: `inline-script-${count}.js` });
    }
  }
  assert.ok(count >= 3, `Expected >= 3 script blocks, found ${count}`);
});

check("4. P0/P1 DOM hooks and visibilitychange pause/audio suspend wiring", () => {
  for (const id of [
    "compass", "splitNext", "splitToast", "tLang", "optLang",
    "optLensHigh", "optLensMed", "optLensLow", "optFlash", "optSpeedrun",
    "sSplitsGrid", "eSplitsGrid", "resetSplitsBtn"
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing DOM element #${id}`);
  }
  assert.ok(html.includes('addEventListener("visibilitychange"'), "Missing visibilitychange listener");
  assert.ok(html.includes('an.pause(!0)'), "Missing audio suspend on pause/hidden");
  assert.ok(html.includes("setLensingPreset"), "Missing lensing preset setter");
  assert.ok(html.includes("reduced-flash"), "Missing reduced-flash class toggle");
  assert.ok(html.includes("findNearestEdibleTarget"), "Missing gravitational compass wiring");
});

check("5. i18n EN/中文 dictionary parity and 100% landmark/micro coverage", () => {
  const parity = assertI18nParity();
  assert.ok(parity.ok, `i18n mismatch: ${JSON.stringify(parity)}`);

  // Extract all landmark ids from xn = [...] in index.html
  const xnMatch = html.match(/var xn = \[([\s\S]*?)\];\s*xn\.sort/);
  assert.ok(xnMatch, "Could not locate xn landmark table in index.html");
  const lmIds = [...xnMatch[1].matchAll(/id:\s*"([a-z0-9]+)"/g)].map((m) => m[1]);
  assert.equal(lmIds.length, 46, `Expected 46 landmarks, found ${lmIds.length}`);
  for (const id of lmIds) {
    assert.ok(LANDMARK_I18N.en[id]?.name, `Missing EN landmark name for ${id}`);
    assert.ok(LANDMARK_I18N.zh[id]?.name, `Missing ZH landmark name for ${id}`);
  }

  // Extract all micro-object ids from O2 = [...] in index.html
  const o2Match = html.match(/var O2 = \[([\s\S]*?)\];/);
  assert.ok(o2Match, "Could not locate O2 micro-object table in index.html");
  const microIds = [...o2Match[1].matchAll(/\[\s*[^,]+,\s*[^,]+,\s*"([a-z_]+)"/g)].map((m) => m[1]);
  assert.equal(microIds.length, 10, `Expected 10 micro-objects, found ${microIds.length}`);
  for (const id of microIds) {
    assert.ok(MICRO_I18N.en[id], `Missing EN micro name for ${id}`);
    assert.ok(MICRO_I18N.zh[id], `Missing ZH micro name for ${id}`);
  }
});

check("6. Scale formatting, comparisons, and time/delta helpers (EN & 中文)", () => {
  assert.equal(formatLength(0.01, "en"), "1 cm");
  assert.equal(formatLength(0.01, "zh"), "1 厘米");
  assert.equal(formatLength(2 * LY, "en"), "2 light-years");
  assert.equal(formatLength(2 * LY, "zh"), "2 光年");
  assert.equal(comparisonForDiam(12742e3, "en"), "Earth");
  assert.equal(comparisonForDiam(12742e3, "zh"), "地球");
  assert.equal(formatObjectDimension({ r: 54.5, dim: [109, "wide"] }, "zh"), "宽 109 米");
  assert.equal(formatObjectDimension({ r: 1000, kind: "hole" }, "en"), "event horizon 2 km wide");
  assert.equal(formatTime(65.43, false), "1:05");
  assert.equal(formatTime(65.43, true), "1:05.4");
  assert.equal(formatDelta(-3.24), "-3.2s");
  assert.equal(formatDelta(1.85), "+1.9s");
  assert.ok(runSummaryText(50, 32, "zh").includes("100 米"));
  assert.ok(t("zh", "lensing_high").includes("110"));
  assert.ok(LENSING_PRESETS.high.uSteps > LENSING_PRESETS.med.uSteps);
  assert.ok(LENSING_PRESETS.med.uSteps > LENSING_PRESETS.low.uSteps);
});

check("7. Safe localStorage persistence, validation, and v1->v2 migration", () => {
  const broken = createMemoryStorage({
    [STORAGE_KEYS.save]: "{not valid json",
    [STORAGE_KEYS.splits]: "{corrupt"
  });
  const s1 = loadSave(broken, { defaultLang: "zh", defaultLensing: "med", defaultReducedFlash: true });
  assert.equal(s1.v, 2);
  assert.equal(s1.lang, "zh");
  assert.equal(s1.lensing, "med");
  assert.equal(s1.reducedFlash, true);
  assert.equal(s1.run, null);

  const sp1 = loadSplits(broken);
  assert.equal(sp1.bestRunTime, null);
  assert.deepEqual(sp1.tiers, {});

  // Corrupted numeric fields should be sanitized safely
  const weird = createMemoryStorage({
    [STORAGE_KEYS.save]: JSON.stringify({
      v: 2, best: -100, bestSize: Infinity, lang: "fr", lensing: "ultra",
      reducedFlash: "yes", run: { rs: -5, t: "bad" }
    })
  });
  const s2 = loadSave(weird, { defaultLang: "en", defaultLensing: "high", defaultReducedFlash: false });
  assert.equal(s2.best, 0);
  assert.equal(s2.bestSize, 0);
  assert.equal(s2.lang, "en");
  assert.equal(s2.lensing, "high");
  assert.equal(s2.run, null);

  // Legacy v1 migration
  const legacy = createMemoryStorage({
    [STORAGE_KEYS.legacyV1]: JSON.stringify({
      v: 1, best: 300, bestSize: 12345, cat: { earth: 2 }, mute: true, drains: 3,
      run: { rs: 10, t: 42.5, eaten: ["hubble"], count: 9, deaths: 0, peak: 10 }
    })
  });
  const migrated = loadSave(legacy);
  assert.equal(migrated.bestSize, 12345);
  assert.equal(migrated.cat.earth, 2);
  assert.equal(migrated.mute, true);
  assert.equal(migrated.run.rs, 10);
  persistSave(migrated, legacy);
  assert.ok(legacy.getItem(STORAGE_KEYS.save), "Should persist into infall.v2.save");
});

check("8. P1.1 Nearest-Edible Mass Gravitational Compass logic", () => {
  // Inactive in early Earth orbit while actively eating
  const early = findNearestEdibleTarget(
    { x: 0, z: 0, rs: 0.01, S: 0.025, sinceEat: 1 },
    [{ x: 1, y: 0, z: 0, r: 0.01, state: 0, kind: "rock" }]
  );
  assert.equal(early, null);

  // Active when lost even at small scale
  const lost = findNearestEdibleTarget(
    { x: 0, z: 0, rs: 0.01, S: 0.025, sinceEat: 8 },
    [{ x: 2, y: 0, z: 0, r: 0.015, state: 0, kind: "rock" }]
  );
  assert.ok(lost && lost.swallowable === true);

  // Active at sparse stellar/galactic scale (rs >= 5e7)
  const player = { x: 0, z: 0, rs: 1e8, S: 2.5e8, sinceEat: 0.2 };
  const ents = [
    { x: 10, y: 0, z: 0, r: 2e8, state: 0, kind: "hole", lm: { id: "cygx1" } },        // Lethal bigger hole -> MUST IGNORE
    { x: 20, y: 0, z: 0, r: 1e8 * H2 * 2, state: 0, kind: "star" },                    // Too large to drain -> IGNORE
    { x: 30, y: 0, z: 0, r: 1e8 * 0.5, state: 3, kind: "rocky" },                      // Removed -> IGNORE
    { x: 500, y: 0, z: 300, r: 1e8 * 4, state: 0, kind: "star" },                      // Drainable (4x)
    { x: 400, y: 0, z: 0, r: 1e8 * 0.9, state: 0, kind: "star", lm: { id: "sun" } }    // Swallowable landmark
  ];
  const target = findNearestEdibleTarget(player, ents);
  assert.ok(target, "Should find nearest edible target at stellar scale");
  assert.equal(target.ent.lm.id, "sun");
  assert.equal(target.swallowable, true);
  assert.equal(target.isLandmark, true);
  assert.ok(target.ratio < VR);

  // Fallback to drainable target when no swallowable target exists
  const drainOnly = findNearestEdibleTarget(player, [ents[0], ents[1], ents[3]]);
  assert.ok(drainOnly, "Should fall back to drainable target");
  assert.equal(drainOnly.swallowable, false);
  assert.ok(drainOnly.ratio >= VR && drainOnly.ratio < H2);
});

check("9. P1.2 Cosmic Scale Speedrun Timer & persistent splits (infall.v2.splits)", () => {
  const mem = createMemoryStorage();
  const store1 = loadSplits(mem);
  const tracker1 = createSplitTracker(store1, null, mem);

  const hit1 = tracker1.evaluate(60, 14.24, false);
  assert.equal(hit1.length, 1);
  assert.equal(hit1[0].tier.id, "station");
  assert.equal(hit1[0].time, 14.2);
  assert.equal(hit1[0].isPB, true);
  assert.equal(hit1[0].delta, null);

  // Complete all remaining tiers up to universe end
  const hitAll = tracker1.evaluate(NS, 240.55, false);
  assert.equal(hitAll.length, SPEEDRUN_TIERS.length - 1);
  assert.equal(tracker1.getNextTier(NS), null);

  const persisted = loadSplits(mem);
  assert.equal(persisted.bestRunTime, 240.6);
  assert.equal(persisted.tiers.station.best, 14.2);
  assert.equal(persisted.tiers.complete.best, 240.6);

  // Second run faster on station -> negative delta PB
  const tracker2 = createSplitTracker(persisted, null, mem);
  const hit2 = tracker2.evaluate(60, 11.0, false);
  assert.equal(hit2[0].isPB, true);
  assert.ok(Math.abs(hit2[0].delta - (-3.2)) < 1e-6);

  // Cheated run (?rs=) must NOT overwrite PBs
  const trackerCheat = createSplitTracker(loadSplits(mem), null, mem);
  const hitCheat = trackerCheat.evaluate(60, 1.0, true);
  assert.equal(hitCheat[0].isPB, false);
  assert.equal(loadSplits(mem).tiers.station.best, 11.0);

  // Reset PBs
  tracker2.resetAll();
  const afterReset = loadSplits(mem);
  assert.equal(afterReset.bestRunTime, null);
  assert.deepEqual(afterReset.tiers, {});

  // Also test persistSplits directly
  assert.equal(persistSplits({ v: 2, bestRunTime: 180, tiers: { station: { best: 9.5 } } }, mem), true);
  assert.equal(loadSplits(mem).tiers.station.best, 9.5);
});

if (process.exitCode) {
  process.exit(process.exitCode);
} else {
  console.log(`\nAll ${passed} verification checks passed.`);
}
