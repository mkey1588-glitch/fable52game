import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const coreSrc = fs.readFileSync(path.join(ROOT, "v2", "core.js"), "utf8");
const sandbox = { globalThis: null, Math, Number, String, Object, Array, Date, JSON, RegExp };
sandbox.globalThis = sandbox;
vm.runInNewContext(coreSrc, sandbox, { filename: "v2/core.js" });
const core = sandbox.SaltlineV2;
assert.ok(core && typeof core === "object", "SaltlineV2 failed to initialize");

function test(name, fn) {
  try {
    fn();
    console.log(`PASS  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}`);
    throw err;
  }
}

function makeMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    }
  };
}

const indexPath = path.join(ROOT, "index.html");
const html = fs.readFileSync(indexPath, "utf8");

test("1. Syntax check v2/core.js via node --check", () => {
  execFileSync(process.execPath, ["--check", path.join(ROOT, "v2", "core.js")], { stdio: "pipe" });
});

test("2. Syntax check all inline <script> blocks in index.html via vm.Script", () => {
  const re = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
  let match;
  let count = 0;
  while ((match = re.exec(html)) !== null) {
    count++;
    const code = match[1];
    if (code.trim().length > 0) {
      new vm.Script(code, { filename: `index.html#script-${count}` });
    }
  }
  assert.ok(count >= 2, "Expected at least 2 <script> tags in index.html");
});

test("3. Offline asset integrity: zero external http(s) URLs & local refs exist", () => {
  assert.equal(/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html), false, "Google Fonts URL must be removed");
  assert.equal(/<script[^>]+src=["']https?:\/\//i.test(html), false, "No external <script src>");
  assert.equal(/<link[^>]+href=["']https?:\/\//i.test(html), false, "No external <link href>");

  const urlRe = /https?:\/\/[^\s"'`<>)]+/gi;
  const matches = html.match(urlRe) || [];
  const disallowed = matches.filter((u) => u !== "http://www.w3.org/1999/xhtml");
  assert.deepEqual(disallowed, [], `Unexpected external URLs: ${disallowed.join(", ")}`);

  const localRefs = [];
  const srcRe = /<(?:script|link|img|audio|video)\b[^>]*(?:src|href)=["']([^"']+)["']/gi;
  let m;
  while ((m = srcRe.exec(html)) !== null) {
    const ref = m[1];
    if (!ref.startsWith("data:") && !ref.startsWith("#")) {
      localRefs.push(ref);
    }
  }
  assert.ok(localRefs.includes("v2/core.js"), "index.html must reference v2/core.js");
  for (const ref of localRefs) {
    const resolved = path.resolve(ROOT, ref);
    assert.ok(resolved.startsWith(ROOT), `Relative ref escapes root: ${ref}`);
    assert.ok(fs.existsSync(resolved), `Referenced local asset missing: ${ref}`);
  }
});

test("4. I18N EN/ZH dictionary 100% key and placeholder parity", () => {
  const enKeys = Object.keys(core.I18N.en).sort();
  const zhKeys = Object.keys(core.I18N.zh).sort();
  assert.deepEqual(zhKeys, enKeys, "EN and ZH dictionary keys must match 100%");
  for (const k of enKeys) {
    assert.ok(typeof core.I18N.en[k] === "string" && core.I18N.en[k].length > 0, `Empty EN key: ${k}`);
    assert.ok(typeof core.I18N.zh[k] === "string" && core.I18N.zh[k].length > 0, `Empty ZH key: ${k}`);
    const enVars = (core.I18N.en[k].match(/\{[^}]+\}/g) || []).sort();
    const zhVars = (core.I18N.zh[k].match(/\{[^}]+\}/g) || []).sort();
    assert.deepEqual(zhVars, enVars, `Placeholder mismatch for key: ${k}`);
  }
  assert.equal(core.t("zh", "hud.objCutRem", { n: 2 }), "切断剩余 2 处中继");
  assert.equal(core.t("en", "hud.objCutRem", { n: 2 }), "Cut the remaining 2 relays");
});

test("5. dt clamping, fixed substeps, and spring numerical stability", () => {
  assert.equal(core.clampDt(0.016), 0.016);
  assert.equal(core.clampDt(12.5), 0.05);
  assert.equal(core.clampDt(-1), 0);
  assert.equal(core.clampDt(NaN), 0);
  assert.equal(core.clampDt(Infinity), 0);

  let totalSubDt = 0;
  const res = core.stepFixedSubsteps(0.05, 1 / 60, 4, (subDt) => {
    totalSubDt += subDt;
  });
  assert.equal(res.steps, 3);
  assert.ok(Math.abs(totalSubDt - 0.05) < 1e-9);

  // High stiffness spring at large frame dt=0.05 must stay bounded and converge toward target=1
  const spring = { x: 0, v: 0 };
  for (let i = 0; i < 40; i++) {
    core.stepSpring(spring, 1, 160, 17, 0.05, 0.008);
    assert.ok(Number.isFinite(spring.x) && Math.abs(spring.x) < 2, "Spring diverged");
  }
  assert.ok(Math.abs(spring.x - 1) < 0.05, "Spring failed to converge");
});

test("6. EMP state charges, cooldown, recharge, and difficulty scaling", () => {
  const rec = core.getDifficulty("recruit");
  const vet = core.getDifficulty("veteran");
  assert.ok(rec.playerMaxHp > vet.playerMaxHp);
  assert.ok(vet.houndShield > rec.houndShield);
  assert.equal(rec.empCharges, 3);

  const emp = core.createEmpState("operative");
  assert.equal(emp.charges, 2);
  assert.equal(emp.canThrow(), true);
  assert.equal(emp.consume(), true);
  assert.equal(emp.charges, 1);
  assert.equal(emp.canThrow(), false, "Cannot throw during cooldown");

  // Tick past cooldown
  for (let i = 0; i < 200; i++) emp.tick(0.05);
  assert.equal(emp.canThrow(), true);
  assert.equal(emp.consume(), true);
  assert.equal(emp.charges, 0);

  // Tick passive recharge when at 0 charges
  for (let i = 0; i < 450; i++) emp.tick(0.05);
  assert.equal(emp.charges, 1, "Passive recharge should restore 1 charge");

  // Grant capped at maxCharges
  assert.equal(emp.grant(5), 1);
  assert.equal(emp.charges, 2);
});

test("7. HUD Relay Directional Pulse compass calculations", () => {
  const relays = [
    { id: "rA", short: "A", pos: { x: 0, y: 0, z: -40 }, cut: false },
    { id: "rB", short: "B", pos: { x: 60, y: 0, z: 0 }, cut: false }
  ];
  const ahead = core.computeDirectionalPulse({
    playerX: 0,
    playerZ: 0,
    playerYaw: 0,
    relays,
    extraction: { pos: { x: 0, y: 0, z: 50 } },
    allCut: false
  });
  assert.equal(ahead.short, "A");
  assert.equal(ahead.dist, 40);
  assert.equal(ahead.dir, "ahead");
  assert.equal(ahead.aligned, true);

  const extract = core.computeDirectionalPulse({
    playerX: 0,
    playerZ: 0,
    playerYaw: 0,
    relays,
    extraction: { pos: { x: 0, y: 0, z: 50 } },
    allCut: true
  });
  assert.equal(extract.short, "EX");
  assert.equal(extract.dir, "behind");
});

test("8. Rating & saltline.v2.* localStorage resilience", () => {
  assert.equal(core.computeRating({ time: 180, accuracy: 0.65, retries: 0 }).code, "surgical");
  assert.equal(core.computeRating({ time: 500, accuracy: 0.1, retries: 2 }).code, "messy");

  const corruptStore = makeMockStorage({
    [core.STORAGE_SETTINGS_KEY]: "{bad json",
    [core.STORAGE_RECORDS_KEY]: "{broken"
  });
  const s = core.loadSettings(corruptStore);
  assert.equal(s.difficulty, "operative");
  assert.equal(s.lang, "en");
  assert.equal(s.muted, false);
  assert.equal(Object.keys(core.loadRecords(corruptStore)).length, 0);

  const weird = core.sanitizeSettings({ sens: 99, volume: -5, fov: NaN, lang: "xx", difficulty: "god", muted: 1 });
  assert.equal(weird.sens, 3);
  assert.equal(weird.volume, 0);
  assert.equal(weird.fov, 74);
  assert.equal(weird.lang, "en");
  assert.equal(weird.difficulty, "operative");
  assert.equal(weird.muted, true);

  const recStore = makeMockStorage();
  const r1 = core.saveRecordIfBest("veteran", { time: 210.5, accuracy: 0.55, kills: 12, retries: 0 }, recStore);
  assert.equal(r1.isNewBest, true);
  assert.equal(r1.record.bestTime, 210.5);

  const r2 = core.saveRecordIfBest("veteran", { time: 245, accuracy: 0.7, kills: 15, retries: 0 }, recStore);
  assert.equal(r2.isNewBest, false);
  assert.equal(r2.record.bestTime, 210.5);

  const r3 = core.saveRecordIfBest("veteran", { time: 175.25, accuracy: 0.6, kills: 14, retries: 0 }, recStore);
  assert.equal(r3.isNewBest, true);
  assert.equal(r3.record.bestTime, 175.25);
});

test("9. index.html contains required V2 runtime hooks", () => {
  const requiredTokens = [
    "visibilitychange",
    "pointerlockerror",
    "KeyG",
    "KeyM",
    "setMuted",
    "empBlast",
    "computeDirectionalPulse",
    "SaltlineV2.loadSettings",
    "SaltlineV2.saveRecordIfBest",
    "h-pulse",
    "h-emp",
    "t-emp",
    "saltline.v2."
  ];
  // Note: storage keys live in v2/core.js; verify index.html wires SaltlineV2 + all UI/gameplay hooks
  for (const tok of requiredTokens) {
    if (tok === "saltline.v2.") continue;
    assert.ok(html.includes(tok), `index.html missing required V2 hook: ${tok}`);
  }
  const coreSrc = fs.readFileSync(path.join(ROOT, "v2", "core.js"), "utf8");
  assert.ok(coreSrc.includes("saltline.v2.settings"));
  assert.ok(coreSrc.includes("saltline.v2.records"));
  assert.equal(html.includes("saltline.settings.v1"), false, "Legacy v1 storage key should not remain in index.html");
});

console.log("\nAll Saltline V2 checks passed.");
