import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();

const SPECS_BY_SLUG = {
  "boo-mas": {
    archType: "clean_modular_js",
    storagePrefix: "boomas.v2.",
    p0: [
      "Add an auto-FPS dynamic quality scaler (drop HalfFloat HDR / shadowMap 2048->1024 / Bloom passes if sustained FPS < 50) plus a manual Low / Med / High graphics toggle in settings/menu so 720p/mobile runs cleanly at 55-60 FPS instead of 47 FPS.",
      "Add document.visibilitychange auto-pause (freezing timers/simulation loop and suspending AudioEngine AudioContext when hidden) with clean dt recovery.",
      "Replace the 12 innerHTML splices in UI/error fallback paths with safe DOM node creation / textContent.",
      "Add a bilingual EN / 中文 UI toggle persisted in localStorage ('boomas.v2.lang') covering title, settings, HUD, notifications, and debrief."
    ],
    p1: [
      "Upgrade main animation loop in src/main.js to a clamped 60Hz fixed-timestep accumulator (dt = Math.min(raw, 0.05), spiral cap <= 5 substeps) so spherical collisions stay frame-rate independent.",
      "Add a Daily Seed challenge mode with boomas.v2 localStorage best-night / fastest-clear leaderboard & score history.",
      "Add unlockable/selectable ghost companion skins and festive garland color palettes persisted in boomas.v2."
    ]
  },
  "one-heartbeat": {
    archType: "clean_modular_js",
    storagePrefix: "oneheartbeat.v2.",
    p0: [
      "Add document.visibilitychange listener in js/app.js + js/audio.js: pause rAF/ODE simulation when document.hidden, mute/suspend AudioContext & zero murmurGain, and resume cleanly without dt spikes.",
      "Add WebGL context lost / restored handlers and explicit buffer/program/texture disposal helper in js/renderer.js (handling webglcontextlost cleanly).",
      "Add Simplified Chinese ('zh' / 简体中文) to js/i18n.js with 100% key parity across phases, pathologies, controls, Wiggers labels, and disclaimer.",
      "Replace unnecessary innerHTML template concatenations in js/app.js with safe DOM element updates / textContent."
    ],
    p1: [
      "Add an interactive Wiggers waveform time-scrubber in js/charts.js + js/app.js: clicking/dragging across the ECG/pressure plot freezes/seeks the 3D heart & valve geometry and blood particles to that exact cardiac instant inside the 8,192-sample ring buffer.",
      "Add 2 new clinical pathologies in js/physio.js ('mr' Mitral Regurgitation / 二尖瓣反流 and 'vsd' Ventricular Septal Defect / 室间隔缺损) plus a live Normal-vs-Current hemodynamic delta comparison badge."
    ]
  },
  "go-for-launch": {
    archType: "single_html",
    storagePrefix: "goforlaunch.v2.",
    p0: [
      "In Cockpit.build(k), explicitly release old offscreen body/glowCv canvas dimensions (width=0; height=0) before reallocating on resize, and add webgl/canvas safety cleanup.",
      "Add document.visibilitychange auto-pause + Snd AudioContext.suspend()/resume() and clear held keys when backgrounded.",
      "Add EN / 中文 bilingual toggle (default or switcher button in HUD/menu) translating cockpit callouts, stage briefings, alerts, and debrief.",
      "Add an optional CADET interactive instrument highlight overlay ('?' button) spotlighting the active panel needed for the current pre-launch/flight step."
    ],
    p1: [
      "Add an Emergency Fault Drill / Custom Stage Jump selector allowing players to practice any of the 8 mission phases or inject randomized anomalies (bus drop, cabin leak, thruster stuck).",
      "Add a Post-Flight Blackbox Telemetry & S/A/B/C Astronaut Rating card saved to localStorage ('goforlaunch.v2.records') with time, fuel margin, alarm count, and touchdown velocity."
    ]
  },
  "evensong": {
    archType: "clean_modular_js",
    storagePrefix: "evensong.v2.",
    p0: [
      "Add document.visibilitychange listener to pause simulation loop + AudioContext.suspend() when backgrounded, avoiding elapsed time / stamina drift.",
      "Add an explicit loading progress indicator on the boot screen during asset decode/shader warmup plus a Challenge Mode toggle ('Pilgrim (Rescue)' vs 'Hardcore (Classic Death Reset)') saved in evensong.v2.",
      "Add an accessible EN / 中文 UI & subtitle toggle in pause/title menu covering menus, combat hints, bosses, and narrative subtitles."
    ],
    p1: [
      "Add a Boss Trial / Modifier Mode (e.g., Double Parry Window Practice, No-Rescue Duel, Accelerated Aggression) accessible after or alongside the main bout.",
      "Add a Post-Battle Telemetry Debrief & S/A/B/C Rank screen (clear time, hits taken, parries landed, rescue count) persisted in localStorage ('evensong.v2.stats')."
    ]
  },
  "lanternfall": {
    archType: "single_html",
    storagePrefix: "lanternfall.v2.",
    p0: [
      "Add document.visibilitychange auto-pause + Web Audio suspend/resume and input clearing when hidden.",
      "Add a 3-tier Graphics Quality Preset ('High HDR' / 'Balanced' / 'Performance' disabling heavy post/volumetric resolution scaling) in the top HUD/menu so 47 FPS systems easily lock 60 FPS.",
      "Add EN / 中文 bilingual switcher translating stage headers, the 4 hero classes (Warden/Reaver/Fletcher/Lamplighter), controls, skills, and relics."
    ],
    p1: [
      "Add an inter-stage Campfire 3-Pick-1 Relic / Blessing draft between stages modifying squad fire/flare/stamina/crit stats.",
      "Add a Tactical Squad Formation toggle ('Wedge 楔形' / 'Circle 护卫圈' / 'Spread 散开') plus a persistent Run Chronicle & Best Depth record in localStorage ('lanternfall.v2.records')."
    ]
  },
  "infall-you-are-the-black-hole": {
    archType: "single_html",
    storagePrefix: "infall.v2.",
    p0: [
      "Strip all external scripts/beacons (guscastillo.com/id.js, gus-pulse.vercel.app) and inspect/fix any missing relative asset refs for 0 external requests and 0 local 404s.",
      "Add document.visibilitychange pause + audio suspend when tab loses focus.",
      "Expose Gravitational Lensing Quality ('uSteps' High/Med/Low) and Reduced-Flash accessibility toggles directly inside the pause/settings UI instead of hidden URL query params.",
      "Replace the 8 innerHTML DOM splices with safe DOM updates and add an EN / 中文 bilingual toggle covering cosmic object names, eat feed, menus, and milestones."
    ],
    p1: [
      "Add a Nearest-Edible Mass Gravitational Compass arrow on the HUD pointing toward growable targets when the player reaches sparse stellar/galactic scales.",
      "Add a Cosmic Scale Speedrun Timer with tier split times and persistent personal bests in localStorage ('infall.v2.splits')."
    ]
  },
  "black-tide-hdab0j": {
    archType: "single_html",
    storagePrefix: "blacktide.v2.",
    p0: [
      "Remove external Google Fonts links/imports and fall back to crisp local/system condensed & mono font stacks (0 external network requests).",
      "Add document.visibilitychange auto-pause (suspending Web Audio & unlocking held inputs) plus a working M key & HUD mute toggle.",
      "Add Low / Med / High Graphics Preset scaling 2048 shadow map & raindrop fragment shader loops so mid/low devices hit 60 FPS, plus clamped fixed substeps (dt = Math.min(raw, 0.05)).",
      "Replace template innerHTML strings with safe DOM nodes and add EN / 中文 bilingual switcher for briefing, objectives, crate deduction clues, and HUD."
    ],
    p1: [
      "Add a Tactical EMP / Smoke Decoy Gadget (G key with cooldown) to stun port patrols or mask infiltration during crate verification.",
      "Add a Post-Heist Tactical S/A/B/C Debrief & Leaderboard persisted in localStorage ('blacktide.v2.records') tracking time, stealth rating, accuracy, and crates verified."
    ]
  },
  "saltline-fable-5-2-fps": {
    archType: "single_html",
    storagePrefix: "saltline.v2.",
    p0: [
      "Remove external Google Fonts links/imports and use offline system display/mono font stacks (0 external network requests).",
      "Add dt = Math.min(rawDt, 0.05) + fixed physics/spring substeps + document.visibilitychange auto-pause (and friendly pointerlockerror notice).",
      "Add M key global mute + volume slider syncing with Web Audio master gain, and fix title watermark overlap & radio subtitle wrapping.",
      "Add an EN / 中文 bilingual UI toggle covering main menu, controls, radio dialogue subtitles, relay prompts, and debrief."
    ],
    p1: [
      "Add an EMP Stun Grenade secondary tactical ability (G key, limited charges/cooldown) to stun Gulls and overload Hound shields.",
      "Add a subtle HUD Relay Directional Pulse compass + Recruit / Operative / Veteran difficulty tiers with persistent best speedrun records in localStorage ('saltline.v2.records')."
    ]
  },
  "cozy-lisbon": {
    archType: "vite_assets",
    storagePrefix: "cozylisbon.v2.",
    p0: [
      "Keep all existing root assets working offline via relative ./ paths (no external CDN leaks), and add a clean high-contrast paper backing card under the loading/title overlay so buttons read crisply over the blue azulejo tile backdrop.",
      "Create a modular v2/companion.js imported from index.html providing: Performance/60FPS Scaler (capping canvas pixelRatio/backing store resolution so integrated GPUs rise from 27 to 50+ FPS), document.visibilitychange auto-pause/audio mute guard, and EN / 中文 bilingual HUD overlay."
    ],
    p1: [
      "In v2/companion.js, add a Lisbon Landmark Passport & Sightseeing Checklist (25 de Abril Bridge, Belem Tower, Alfama, Cristo Rei, etc.) with Quick-Teleport / Camera Angle presets or guided bearing compass and visited persistence in cozylisbon.v2.",
      "Add a 1-Click Lisbon Postcard PNG Export button (capturing the WebGL canvas with optional minimalist vintage stamp frame)."
    ]
  },
  "escape-the-fable": {
    archType: "clean_modular_js",
    storagePrefix: "escapefable.v2.",
    p0: [
      "Add document.visibilitychange listener in js/main.js to pause Game elapsed timer and audio when hidden, resuming without time jump.",
      "Add a Lighting/Shadow Quality toggle (High 1024px shadows vs Balanced 512px vs Fast no extra point shadows) lifting headless/low-GPU FPS from 43 toward 60 FPS.",
      "Add a mobile/touch overlay (left virtual stick + right tap-to-interact crosshair button) for touch viewports, replace the 4 innerHTML splices safely, and add EN / 中文 localization persisted in escapefable.v2.lang."
    ],
    p1: [
      "Add a Daily Seeded Escape Room mode alongside randomized rooms, persisting streak and daily best time in localStorage ('escapefable.v2.daily').",
      "Add a Per-Lock Split Timer & Hint Breakdown summary on the room-cleared debrief panel."
    ]
  },
  "papertrails": {
    archType: "vite_assets",
    storagePrefix: "papertrails.v2.",
    p0: [
      "Restore a crisp visible cursor (override global cursor:none with a subtle custom origami/pointer cursor toggle) and add a modular v2/companion.js touch/quick-action dock (Map, Day/Night, Music, Camera, Mute) so phone/tablet & mouse users do not rely solely on hidden keyboard shortcuts.",
      "Add a Quality/60FPS pixelRatio & post-FX scaler, document.visibilitychange pause guard, and clean up the 7 broken texture path aliases if inspectable or intercept gracefully for zero 404 warnings.",
      "Add an EN / 中文 bilingual UI dock & biome guide overlay saved in papertrails.v2.lang."
    ],
    p1: [
      "In v2/companion.js, add an Origami Biome Field Journal & Discovery Tracker logging visited biomes/landmarks/time-of-day milestones in papertrails.v2.",
      "Add a 1-Click Folded Pop-Up Postcard PNG Export button capturing the canvas with an optional paper border stamp."
    ]
  },
  "promptronic-3000": {
    archType: "vite_assets",
    storagePrefix: "promptronic.v2.",
    p0: [
      "Build a modular v2/companion.js loaded by index.html that supplies an Offline Curated Preset Patch Bank & Reference DSP Module Library (so static local deployments without the /api MCP backend immediately offer rich playable synth patches and editable starter templates).",
      "Add a visibilitychange CPU/Audio Eco-Pause toggle (suspending Web Audio context when backgrounded if enabled) and EN / 中文 quick-start guide & control tooltips."
    ],
    p1: [
      "In v2/companion.js, add Preset/State JSON Export & Import (localStorage 'promptronic.v2.patches') so custom patches survive reloads.",
      "Add a Live WebAudio Stereo Loop Recorder exporting genuine downloadable .wav audio captures directly from the browser audio graph / destination stream."
    ]
  },
  "cinderwatch-a-tower-defense-in-a-single-html": {
    archType: "single_html",
    storagePrefix: "cinderwatch.v2.",
    p0: [
      "Add an in-HUD Post-Processing Quality toggle allowing players to disable/reduce the 40-tap M.dof depth-of-field and 10-tap M.atmo atmospheric passes, boosting FPS from 33 to 55-60 FPS cleanly.",
      "Convert step(rdt) speed multiplier loop into a deterministic 60Hz fixed-timestep accumulator (FIXED_DT = 1/60) across 1x / 2x / 3x speeds.",
      "Add document.visibilitychange auto-pause + Web Audio suspend/resume, and an EN / 中文 bilingual switcher covering HUD, towers, commander banners, and waves."
    ],
    p1: [
      "Add interactive Tower Build Range Preview Ring + Target Priority selector ('First' / 'Strongest' / 'Lowest HP') when inspecting/commanding towers.",
      "Add a collapsible Live Tower DPS / Kills Telemetry Drawer plus persistent Best Wave & Frostfall Victory records in localStorage ('cinderwatch.v2.records')."
    ]
  },
  "last-return": {
    archType: "single_html",
    storagePrefix: "lastreturn.v2.",
    p0: [
      "Strip external Google Fonts links/imports and fall back to crisp offline monospace/sans stacks (0 external network requests).",
      "Add document.visibilitychange auto-pause (suspending audio & freezing timer), window resize handler, and webglcontextlost / restored safety handling.",
      "Add an Adaptive LiDAR Point-Budget / Quality selector (Capping active points & point-sprite size to lock 60 FPS on mid-range GPUs) plus an EN / 中文 bilingual toggle for HUD, sonar alerts, and mission logs."
    ],
    p1: [
      "Add an Acoustic Decoy Lure tool (G key, limited charges) that emits a distant ping to distract the blind acoustic hunter during tight escapes.",
      "Add a LiDAR Color Palette switcher ('Cold White' / 'Phosphor Green' / 'Thermal Amber') and persistent Escape Run Statistics in localStorage ('lastreturn.v2.stats')."
    ]
  },
  "hidden-layers-a-glasswing-butterfly-in-a-glasshouse": {
    archType: "vite_assets",
    storagePrefix: "hiddenlayers.v2.",
    p0: [
      "Ensure relative ./ asset paths in index.html cleanly match mirrored files and eliminate broken manifest/meta/icon 404s by creating tiny valid local fallback stubs if missing.",
      "Add a modular v2/companion.js supplying a Glasshouse Quality Scaler (Low / Med / High pixelRatio & blur load control lifting 38->60 FPS), document.visibilitychange audio/frame guard, smooth touch vertical glide bar for mobile, and EN / 中文 poetic layer captions."
    ],
    p1: [
      "In v2/companion.js, add a 01-06 Layer Quick-Navigator & Specimen Field Note drawer allowing visitors to inspect botanical/optical lore and jump between unlocked conservatory tiers.",
      "Add a HUD-Free Conservatory Specimen Photo Card PNG Export."
    ]
  },
  "the-last-good-pelican": {
    archType: "clean_modular_js",
    storagePrefix: "pelican.v2.",
    p0: [
      "Inspect tools/ and src/ to ensure all edits in src/ rebuild/sync cleanly into both index.html and pelican.html so http://127.0.0.1:3452/iterations/the-last-good-pelican-v2/ directly runs V2.",
      "Add document.visibilitychange auto-pause + Web Audio suspend in src/90-player.js so background tabs pause playback cleanly.",
      "Add an auto-hiding touch-friendly Cinema Transport Bar (Play/Pause, Scrub Timeline, Mute, Loop, Speed, Fullscreen) and EN / 中文 bilingual subtitle & title card toggle."
    ],
    p1: [
      "Add an 18-Shot Chapter Strip Jumper & Storyboard Shot Inspector panel (displaying current shot title, timestamp, and procedural paint/rig layer breakdown).",
      "Add a 1-Click Painted Cel Frame PNG Snapshot Export button."
    ]
  },
  "pine-hollow-a-living-ski-hill": {
    archType: "single_html",
    storagePrefix: "pinehollow.v2.",
    p0: [
      "Remove any external discourse.threejs.org / CDN references and resolve missing relative asset probes so local runtime has 0 external requests and 0 404s.",
      "Add document.visibilitychange listener in r15_main.js pausing rAF & audio scheduler cleanly and resetting clock on return, plus a smooth fade-in curtain hiding first-frame shader compilation.",
      "Replace tags() el.innerHTML writes with textContent updates on persistent span/b nodes, and add an EN / 中文 bilingual HUD/UI switcher."
    ],
    p1: [
      "Add an on-screen Time-of-Day ('Dawn' / 'Noon' / 'Golden' / 'Night Lights') & Snowfall Density control dock (replacing hidden ?tod= URL params).",
      "Add a Resident Skier Roster & Follow-Cam Selector panel plus a 1-Click Tilt-Shift Ski Postcard PNG Export."
    ]
  },
  "uno-com-escada-a-fiat-uno-with-a": {
    archType: "single_html",
    storagePrefix: "unoescada.v2.",
    p0: [
      "Add a friendly, styled WebGPU capability check & fallback card (instead of silent fail on non-WebGPU browsers) with clear launch guidance while preserving the full WebGPU engine untouched when supported.",
      "Add document.visibilitychange pause + Web Audio engine synth suspend/resume, and ensure 'gerando cenário...' overlay hides reliably on first rendered frame.",
      "Enable an Always-On compact Rally Telemetry HUD (km/h, gear/RPM bar, current/best lap timer, Roof-Ladder drag badge), responsive mobile touch buttons, and PT / 中文 / EN trilingual toggle."
    ],
    p1: [
      "Surface the built-in AI / Ghost Rival mode as an optional selectable Time-Trial Opponent directly from the HUD/menu, plus Track Condition toggle (Dry Asphalt vs Wet Post-Rain grip using mat_track wetness channel).",
      "Persist best lap times & top speed records per track condition in localStorage ('unoescada.v2.laps')."
    ]
  },
  "liquid-labyrinth": {
    archType: "vite_assets",
    storagePrefix: "liquidlab.v2.",
    p0: [
      "Ensure all local asset links in index.html use relative ./ paths (zero 404s / zero external requests) and keep the core Three.js cube & BFS engine functioning smoothly.",
      "Add a modular v2/companion.js (with minimal verified visibilitychange hook if safe or document-hidden timer freeze / mute pause) supplying: Top-Bar 1-Click Mute & Pause button, interactive Roll-Axis Onboarding Overlay (Q/E & Shift+Drag / Touch arrows), and EN / 中文 HUD localization."
    ],
    p1: [
      "In v2/companion.js, add a Daily Cube Seed & Par-Move Medal Tracker (Gold/Silver/Bronze medal based on recorded moves/time saved in liquidlab.v2.records) plus optional Touch Rotate D-Pad for mobile players."
    ]
  },
  "sugar-vs-ants-a-picnic-tower-defense": {
    archType: "clean_modular_js",
    storagePrefix: "sugarants.v2.",
    p0: [
      "Inspect and fix/stub the 5 missing non-critical asset references noted in download-manifest so Chrome loads with 0 local 404s and 0 console errors.",
      "Add document.visibilitychange auto-pause + audio.js AudioContext suspend/resume when hidden.",
      "Refactor main.js update(dt) to use a clamped 60Hz fixed-timestep accumulator (dt = Math.min(raw, 0.05)) for consistent fire rates and ant movement at 60/120Hz.",
      "Add keyboard shortcuts (Enter/Space on title, 1/2 speed, M mute) + an accessible DOM Overlay Quick Bar (Play/Retry, 1x/2x Speed, Send Early Wave, Field Guide, Mute, EN/中文) without breaking canvas pointer alignment."
    ],
    p1: [
      "Add an Interactive Candy & Ant Field Guide Modal showcasing all 8 candy towers and 13 ant types with counters & tips.",
      "Add Early-Wave Sugar Bonus rewards and persistent campaign star/high-score records in localStorage ('sugarants.v2.save')."
    ]
  }
};

function sanitizeHtmlForSubfolder(html, iterDir) {
  // Rewrite root-absolute /assets/, /favicon..., /manifest..., /apple-touch... to ./ if file exists in iterDir
  return html.replace(/(\b(?:src|href|content)=["'])\/(?!\/)([^"']+)(["'])/gi, (full, pre, rel, suf) => {
    const clean = rel.split(/[?#]/)[0];
    if (fs.existsSync(path.join(iterDir, clean)) || fs.existsSync(path.join(iterDir, "__origin__", clean))) {
      return `${pre}./${rel}${suf}`;
    }
    return full;
  });
}

async function listFilesWalk(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of await fsp.readdir(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...(await listFilesWalk(full, base)));
    else if (ent.isFile()) {
      const st = await fsp.stat(full);
      out.push({ rel: path.relative(base, full).split(path.sep).join("/"), bytes: st.size });
    }
  }
  return out;
}

async function main() {
  const topData = JSON.parse(await fsp.readFile(path.join(ROOT, "data/top20-selection.json"), "utf8"));
  const fresh17 = topData.top20.filter((x) => !x.round1Iterated);
  const final20 = [...fresh17, ...topData.freshRunnerUpBench.slice(0, 20 - fresh17.length)];
  if (final20.length !== 20) throw new Error(`Expected 20 fresh targets, got ${final20.length}`);

  const promptDir = path.join(ROOT, "reviews/round2-prompts");
  await fsp.mkdir(promptDir, { recursive: true });

  const specRecords = [];
  for (let i = 0; i < final20.length; i++) {
    const item = final20[i];
    const slug = item.slug;
    const spec = SPECS_BY_SLUG[slug];
    if (!spec) throw new Error(`Missing spec definition for ${slug}`);

    const srcDir = path.join(ROOT, "games", slug);
    const dstDir = path.join(ROOT, "iterations", `${slug}-v2`);
    if (!fs.existsSync(srcDir)) throw new Error(`Source game dir missing: ${srcDir}`);

    let copiedFresh = false;
    if (!fs.existsSync(dstDir)) {
      await fsp.cp(srcDir, dstDir, { recursive: true, force: false });
      copiedFresh = true;
      // Rewrite root-absolute paths in vite_assets index.html on initial seed
      if (spec.archType === "vite_assets") {
        const idxFile = path.join(dstDir, "index.html");
        if (fs.existsSync(idxFile)) {
          const orig = await fsp.readFile(idxFile, "utf8");
          const fixed = sanitizeHtmlForSubfolder(orig, dstDir);
          if (fixed !== orig) await fsp.writeFile(idxFile, fixed);
        }
      }
    }

    const rv = JSON.parse(await fsp.readFile(path.join(ROOT, "reviews/per-game", `${slug}.json`), "utf8"));
    const files = await listFilesWalk(dstDir);
    const num = String(i + 1).padStart(2, "0");

    const promptMd = [
      `# ${num}. ${item.title} (\`${slug}-v2\`) — V2 迭代开发任务书`,
      "",
      `- **工作目录（唯一可写区域）**：\`${dstDir}\``,
      `- **架构形态**：\`${spec.archType}\` | **分类**：\`${item.primaryCat}\` | **存档命名空间**：\`${spec.storagePrefix}\``,
      `- **V1 评测基线**：综合 **${item.scores.overall}/10** · Chrome ${item.fps} FPS · ${item.totalLines.toLocaleString()} 行 / ${(item.totalBytes / 1024).toFixed(1)} KB`,
      `- **核心代码诊断**：${rv.codeReview.architecture}`,
      `- **V1 已知痛点**：${(rv.codeReview.issues || []).join("；")}`,
      "",
      "## P0 稳定性、离线化、中文适配与基线修复",
      ...spec.p0.map((x, k) => `${k + 1}. ${x}`),
      "",
      "## P1 核心玩法/工具深度升级",
      ...spec.p1.map((x, k) => `${k + 1}. ${x}`),
      "",
      "## P2 通用上线门禁与 `test/verify.mjs` 自检要求",
      "- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。",
      "- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：",
      "  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。",
      "  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。",
      "  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。",
      "- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。",
      "",
      `## 当前目录文件样例 (共 ${files.length} 个文件)`,
      files.slice(0, 25).map((f) => `- \`${f.rel}\` (${(f.bytes / 1024).toFixed(1)} KB)`).join("\n"),
    ].join("\n");

    const promptPath = path.join(promptDir, `${num}-${slug}.md`);
    await fsp.writeFile(promptPath, promptMd);

    specRecords.push({
      num,
      slug,
      title: item.title,
      titleZh: item.titleZh,
      primaryCat: item.primaryCat,
      sourceKind: item.sourceKind,
      xLikes: item.xLikes,
      archType: spec.archType,
      storagePrefix: spec.storagePrefix,
      v1Fps: item.fps,
      v1Scores: item.scores,
      dstDir,
      promptPath,
      copiedFresh,
      fileCount: files.length,
    });
  }

  await fsp.writeFile(path.join(ROOT, "data/round2-v2-specs.json"), JSON.stringify({ generatedAt: new Date().toISOString(), targets: specRecords }, null, 2));
  console.log(`Prepared ${specRecords.length} isolated V2 workspaces in iterations/<slug>-v2/ (${specRecords.filter((x) => x.copiedFresh).length} freshly seeded).`);
  console.log("Arch breakdown:", specRecords.reduce((a, b) => { a[b.archType] = (a[b.archType] || 0) + 1; return a; }, {}));
}

main().catch((err) => {
  console.error("FATAL in 15_prepare_round2_v2:", err);
  process.exit(1);
});
