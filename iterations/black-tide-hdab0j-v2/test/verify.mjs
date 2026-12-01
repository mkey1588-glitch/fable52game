import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const indexPath = path.join(rootDir, "index.html");
const corePath = path.join(rootDir, "v2", "core.js");

const html = fs.readFileSync(indexPath, "utf8");
const coreCode = fs.readFileSync(corePath, "utf8");

// 1. Syntax checks: v2/core.js and all inline <script> blocks in index.html
execFileSync(process.execPath, ["--check", corePath], { stdio: "pipe" });
new vm.Script(coreCode, { filename: "v2/core.js" });

const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let scriptMatch;
let inlineCount = 0;
let srcCount = 0;
while ((scriptMatch = scriptRe.exec(html)) !== null) {
  const attrs = scriptMatch[1] || "";
  const body = scriptMatch[2] || "";
  const srcM = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
  if (srcM) {
    srcCount++;
    const ref = srcM[1];
    assert.ok(!/^https?:\/\//i.test(ref), `External script src forbidden: ${ref}`);
    const resolved = path.resolve(rootDir, ref);
    assert.ok(fs.existsSync(resolved), `Missing local script reference: ${ref}`);
  } else {
    inlineCount++;
    new vm.Script(body, { filename: `index-inline-${inlineCount}.js` });
  }
}
assert.ok(srcCount >= 1, "Expected v2/core.js script reference in index.html");
assert.ok(inlineCount >= 1, "Expected inline game script in index.html");

// Check relative <link href="..."> assets
const linkRe = /<link\b([^>]*)>/gi;
let linkMatch;
while ((linkMatch = linkRe.exec(html)) !== null) {
  const attrs = linkMatch[1] || "";
  const hrefM = /\bhref\s*=\s*["']([^"']+)["']/i.exec(attrs);
  if (hrefM) {
    const href = hrefM[1];
    assert.ok(!/^https?:\/\//i.test(href), `External link href forbidden: ${href}`);
    const resolved = path.resolve(rootDir, href);
    assert.ok(fs.existsSync(resolved), `Missing local link asset: ${href}`);
  }
}

// 2. Offline & security assertions
assert.equal((html.match(/https:\/\//gi) || []).length, 0, "index.html must contain zero https:// URLs");
assert.equal((coreCode.match(/https?:\/\//gi) || []).length, 0, "v2/core.js must contain zero http(s):// URLs");
assert.equal(
  (html.match(/fonts\.google|Big Shoulders|IBM Plex|Barlow Condensed|document\.fonts\.load/gi) || []).length,
  0,
  "index.html must not reference Google Fonts or document.fonts.load"
);
assert.equal((html.match(/innerHTML/g) || []).length, 0, "index.html must contain zero innerHTML usages");
assert.equal((coreCode.match(/innerHTML/g) || []).length, 0, "v2/core.js must contain zero innerHTML usages");
assert.deepEqual(
  html.match(/blacktide\.(?!v2\.)[a-z0-9_.]+/gi) || [],
  [],
  "All blacktide.* storage keys must use blacktide.v2.* namespace"
);

// 3. Load v2/core.js in isolated VM sandbox
const sandbox = { globalThis: {} };
sandbox.globalThis = sandbox;
vm.runInNewContext(coreCode, sandbox, { filename: "v2/core.js" });
const V2 = sandbox.BlackTideV2;
assert.ok(V2, "BlackTideV2 must be exposed by v2/core.js");

// P0-2: visibilitychange, audio suspend/mute, KeyM, clearHeld in index.html
assert.ok(html.includes('document.addEventListener("visibilitychange"'), "visibilitychange handler present");
assert.ok(html.includes("suspendAudio") && html.includes("clearHeld"), "Audio suspend and clearHeld wired");
assert.ok(html.includes('KeyM:"mute"') && html.includes('KeyG:"gadget"'), "KeyM and KeyG input mappings present");
assert.ok(html.includes("h-mute-btn") && html.includes("toggleMute"), "HUD mute toggle wired");

// P0-3: Quality presets, shadow map <= 2048, shader loops, clamped fixed substeps
assert.deepEqual(Array.from(V2.QUALITY_UI_KEYS), ["low", "medium", "high"]);
assert.equal(V2.QUALITY_PRESETS.low.shadow, 1024);
assert.equal(V2.QUALITY_PRESETS.medium.shadow, 1536);
assert.equal(V2.QUALITY_PRESETS.high.shadow, 2048);
assert.equal(V2.QUALITY_PRESETS.low.rainLoops, 1);
assert.equal(V2.QUALITY_PRESETS.low.armBump, false);
assert.equal(V2.QUALITY_PRESETS.high.rainLoops, 2);
assert.equal(V2.QUALITY_PRESETS.high.armBump, true);
assert.equal(V2.resolveQualityPreset("ultra").shadow, 2048);

assert.ok(html.includes("uArmBeadLoops") && html.includes("uArmBumpOn"), "Arm shader loop uniforms present");
assert.ok(html.includes("uDropLoops") && html.includes("v2SyncQualityShaderUniforms"), "Weapon droplet uniforms synced");

const s60 = V2.clampAndSplitDt(1 / 60);
assert.equal(s60.substeps, 1);
assert.ok(Math.abs(s60.dt - 1 / 60) < 1e-6);

const sSlow = V2.clampAndSplitDt(0.25); // clamped to 0.05s, split into 3 substeps <= 1/60
assert.equal(sSlow.dt, 0.05);
assert.equal(sSlow.substeps, 3);
assert.ok(sSlow.stepDt <= 1 / 60 + 1e-6);

const sInvalid = V2.clampAndSplitDt(NaN);
assert.equal(sInvalid.dt, 0);
assert.equal(sInvalid.substeps, 0);

// P0-4: i18n EN / 中文 alignment + crate deduction clues
const align = V2.validateI18nAlignment();
assert.equal(align.ok, true, `i18n alignment failed: missingInZh=${align.missingInZh}, missingInEn=${align.missingInEn}`);
assert.ok(align.enCount >= 200, "Expected rich bilingual dictionary");
assert.equal(V2.getText("en", "modeMission"), "Mission");
assert.equal(V2.getText("zh", "modeMission"), "潜入劫案");
assert.equal(V2.getText("zh", "warnEmpDeployed", { n: 3 }), "电磁烟雾已部署 — 瘫痪 3 个单位");

const sampleBoxes = [
  { code: "U41" },
  { code: "J48" },
  { code: "U71" },
  { code: "J41" },
  { code: "U48" },
  { code: "J71" }
];
const clue1 = V2.computeCrateClues(sampleBoxes, ["U"], new Set());
assert.deepEqual(Array.from(clue1.candidateCodes), ["U41", "U71", "U48"]);
assert.equal(clue1.remainingCount, 3);
assert.equal(clue1.verifiedCount, 4);

const clue2 = V2.computeCrateClues(sampleBoxes, ["U", "4", "8"], new Set());
assert.deepEqual(Array.from(clue2.candidateCodes), ["U48"]);
assert.equal(clue2.remainingCount, 1);
assert.equal(clue2.verifiedCount, 6);
assert.equal(clue2.pattern, "KTW·U 48");

// P1-1: Tactical EMP / Smoke Decoy Gadget
const gadget = V2.createGadgetState("hard");
assert.equal(gadget.canActivate(), true);
assert.equal(gadget.activate({ x: 10, y: 0, z: 5 }), true);
assert.equal(gadget.canActivate(), false);
assert.equal(gadget.state.smokeActive, true);
assert.equal(gadget.isPointMasked({ x: 12, y: 0, z: 7 }), true);
assert.equal(gadget.isPointMasked({ x: 30, y: 0, z: 30 }), false);
gadget.recordStun(2);
assert.equal(gadget.state.enemiesStunned, 2);
gadget.update(6.5);
assert.equal(gadget.state.smokeActive, false);
assert.equal(gadget.canActivate(), false);
gadget.update(10.0);
assert.equal(gadget.canActivate(), true);
assert.ok(html.includes("stunRadius") && html.includes("setSmokeDecoy") && html.includes("deployEmpSmoke"));

// P1-2: Post-Heist Tactical S/A/B/C Debrief & Leaderboard in blacktide.v2.records
function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); }
  };
}

const mem = createMemoryStorage();
const runS = V2.computeDebrief({
  time: 185,
  accuracy: 0.56,
  kills: 14,
  retries: 0,
  decoys: 0,
  haul: 180000,
  loot: 4,
  lootTotal: 4,
  cratesVerified: 6,
  alerts: 0,
  damageTaken: 10,
  enemiesStunned: 3,
  difficulty: "brutal",
  ts: 1000
});
assert.equal(runS.grade, "S");
assert.ok(runS.stealthRating >= 85);
assert.equal(runS.cratesVerified, 6);

const runB = V2.computeDebrief({
  time: 360,
  accuracy: 0.25,
  kills: 9,
  retries: 1,
  decoys: 1,
  haul: 40000,
  loot: 1,
  lootTotal: 4,
  cratesVerified: 4,
  alerts: 2,
  damageTaken: 90,
  enemiesStunned: 0,
  difficulty: "standard",
  ts: 2000
});
assert.ok(["B", "C"].includes(runB.grade));

V2.saveRecord(runB, mem);
const savedS = V2.saveRecord(runS, mem);
assert.equal(savedS.rank, 0);
assert.equal(savedS.records.length, 2);
assert.equal(savedS.records[0].grade, "S");

// Resilient against corrupted localStorage JSON
mem.setItem(V2.STORAGE_KEYS.records, "{bad json");
assert.equal(V2.loadRecords(mem).length, 0);
mem.setItem(V2.STORAGE_KEYS.settings, "{bad json");
const fallbackSettings = V2.loadSettings(mem);
assert.equal(fallbackSettings.lang, "en");
assert.equal(fallbackSettings.quality, "auto");

console.log(
  `[verify] PASS: ${inlineCount} inline script(s), ${srcCount} module(s), i18n (${align.enCount} keys), P0+P1+P2 assertions passed.`
);
