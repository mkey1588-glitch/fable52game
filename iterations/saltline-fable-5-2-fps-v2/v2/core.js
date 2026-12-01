(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SaltlineV2 = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const STORAGE_SETTINGS_KEY = "saltline.v2.settings";
  const STORAGE_RECORDS_KEY = "saltline.v2.records";
  const LEGACY_SETTINGS_KEY = "saltline.settings.v1";

  const QUALITY_KEYS = ["low", "medium", "high", "ultra"];
  const DIFFICULTY_ORDER = ["recruit", "operative", "veteran"];
  const LANG_ORDER = ["en", "zh"];

  const DEFAULT_SETTINGS = Object.freeze({
    quality: "auto",
    sens: 1,
    invertY: false,
    volume: 0.8,
    fov: 74,
    muted: false,
    lang: "en",
    difficulty: "operative"
  });

  const DIFFICULTIES = Object.freeze({
    recruit: Object.freeze({
      id: "recruit",
      playerMaxHp: 130,
      playerDmgScale: 0.72,
      regenMult: 1.3,
      enemyHpScale: 0.8,
      houndShield: 25,
      enemySpreadScale: 1.25,
      enemyCooldownScale: 1.15,
      empCharges: 3,
      empMaxCharges: 3,
      empCooldown: 7
    }),
    operative: Object.freeze({
      id: "operative",
      playerMaxHp: 100,
      playerDmgScale: 1.0,
      regenMult: 1.0,
      enemyHpScale: 1.0,
      houndShield: 45,
      enemySpreadScale: 1.0,
      enemyCooldownScale: 1.0,
      empCharges: 2,
      empMaxCharges: 2,
      empCooldown: 8
    }),
    veteran: Object.freeze({
      id: "veteran",
      playerMaxHp: 85,
      playerDmgScale: 1.3,
      regenMult: 0.75,
      enemyHpScale: 1.25,
      houndShield: 65,
      enemySpreadScale: 0.82,
      enemyCooldownScale: 0.85,
      empCharges: 2,
      empMaxCharges: 2,
      empCooldown: 9
    })
  });

  const EMP_CONFIG = Object.freeze({
    radius: 8.5,
    gullStunSec: 4.5,
    houndStunSec: 2.8,
    houndOverloadSec: 6.0,
    houndOverloadDmg: 35,
    gullDmg: 12,
    stunnedDamageMult: 1.35,
    fuseSec: 1.15,
    throwSpeed: 19,
    throwUp: 3.4,
    rechargeSec: 22
  });

  const I18N = {
    en: {
      "app.title": "Saltline",
      "boot.raising": "Raising the terminal",
      "boot.renderer": "Waking the renderer",
      "boot.mats": "Mixing paint, rust and rain",
      "boot.containers": "Stacking containers",
      "boot.cranes": "Raising the cranes",
      "boot.apron": "Flooding the apron",
      "boot.fx": "Loading tracers and smoke",
      "boot.rifle": "Checking the rifle",
      "boot.enemies": "Waking the Harbormaster",
      "boot.light": "Waiting for first light",
      "boot.ready": "Ready",
      "boot.fatal": "Saltline could not start: {msg}",

      "title.tag": "B4",
      "title.unit": "Port Authority Breach Unit",
      "title.location": "Saltline Terminal · 05:42",
      "title.premise": "The port’s security net has gone feral. Cut its three uplinks. Reach the boat.",
      "title.deploy": "Deploy",
      "title.settings": "Settings",
      "title.controls": "Controls",
      "title.note": "Every surface, machine and sound is generated in your browser. Offline-ready.",
      "title.difficulty": "Difficulty",
      "title.bestNone": "Best ({diff}): —",
      "title.bestFmt": "Best ({diff}): {time} · {rating}",
      "title.langBtn": "中文",
      "title.legendMove": "Move",
      "title.legendLook": "Look",
      "title.legendFire": "Fire",
      "title.legendAim": "Aim",
      "title.legendReload": "Reload",
      "title.legendCut": "Cut relay",
      "title.legendEmp": "EMP",
      "title.legendJump": "Jump",
      "title.legendSprint": "Sprint",
      "title.legendCrouch": "Crouch",
      "title.legendMute": "Mute",
      "title.legendPause": "Pause",
      "title.legendTouchLabel": "Touch",
      "title.legendTouchMove": "Left thumb moves",
      "title.legendTouchLook": "Right thumb looks",
      "title.legendTouchBtns": "Fire · Aim · Reload · EMP · Jump on screen",

      "diff.recruit": "Recruit",
      "diff.operative": "Operative",
      "diff.veteran": "Veteran",
      "diff.recruitDesc": "130 HP · Light Hound shields · 3 EMP charges",
      "diff.operativeDesc": "100 HP · Standard threat & shields · 2 EMP charges",
      "diff.veteranDesc": "85 HP · Heavy Hound shields · Lethal fire",

      "pause.k": "Operation on hold",
      "pause.h": "Paused",
      "pause.resume": "Resume",
      "pause.settings": "Settings",
      "pause.controls": "Controls",
      "pause.restart": "Restart mission",
      "pause.resumeLock": "Resume recaptures the mouse.",

      "dead.k": "Breacher down",
      "dead.h": "Signal lost",
      "dead.time": "Time survived",
      "dead.relays": "Relays cut",
      "dead.retry": "Retry",

      "debrief.k": "Berth 4 · Debrief",
      "debrief.h": "Saltline is dark",
      "debrief.rating": "Rating",
      "debrief.difficulty": "Difficulty",
      "debrief.time": "Time",
      "debrief.best": "Best record",
      "debrief.newBest": "NEW BEST",
      "debrief.acc": "Accuracy",
      "debrief.kills": "Machines destroyed",
      "debrief.retries": "Retries",
      "debrief.redeploy": "Redeploy",

      "rating.messy": "Messy",
      "rating.loud": "Loud",
      "rating.steady": "Steady",
      "rating.clean": "Clean",
      "rating.sharp": "Sharp",
      "rating.surgical": "Surgical",

      "panel.settings": "Settings",
      "panel.controls": "Controls",
      "panel.close": "Close",
      "panel.quality": "Graphics quality",
      "panel.q.low": "Low",
      "panel.q.medium": "Medium",
      "panel.q.high": "High",
      "panel.q.ultra": "Ultra",
      "panel.qnoteAuto": "Quality was picked for this device ({q}). Lower it if the frame rate struggles.",
      "panel.qnoteManual": "Quality changes apply at once; shadows and reflections may take a moment to rebuild.",
      "panel.sens": "Mouse sensitivity",
      "panel.invertY": "Invert Y",
      "panel.on": "On",
      "panel.off": "Off",
      "panel.volume": "Master volume",
      "panel.mute": "Audio mute (M)",
      "panel.muted": "Muted",
      "panel.active": "Active",
      "panel.fov": "Field of view",
      "panel.language": "Language / 语言",
      "panel.display": "Display",
      "panel.enterFs": "Enter fullscreen",
      "panel.exitFs": "Exit fullscreen",
      "panel.fsUnavailable": "Fullscreen is not available here",

      "ctrl.kbTitle": "Keyboard · Mouse",
      "ctrl.move": "Move",
      "ctrl.look": "Look",
      "ctrl.mouse": "Mouse",
      "ctrl.fire": "Fire",
      "ctrl.leftBtn": "Left button",
      "ctrl.aim": "Aim",
      "ctrl.rightBtn": "Right button",
      "ctrl.reload": "Reload",
      "ctrl.cutRelay": "Cut relay",
      "ctrl.holdE": "Hold E",
      "ctrl.emp": "EMP Stun",
      "ctrl.jump": "Jump",
      "ctrl.space": "Space",
      "ctrl.sprint": "Sprint",
      "ctrl.shift": "Shift",
      "ctrl.crouch": "Crouch",
      "ctrl.cOrCtrl": "C or Ctrl",
      "ctrl.melee": "Melee",
      "ctrl.mute": "Mute audio",
      "ctrl.pause": "Pause",
      "ctrl.escOrP": "Esc or P",
      "ctrl.kbNote": "If the browser will not capture the mouse, move or drag to look (left fires, right aims). Arrow keys or IJKL turn, Enter fires.",
      "ctrl.touchTitle": "Touch",
      "ctrl.tMove": "Left thumb, anywhere",
      "ctrl.tLook": "Drag the right side",
      "ctrl.tFire": "Hold FIRE, drag to track",
      "ctrl.tAim": "AIM toggles",
      "ctrl.tReload": "RLD",
      "ctrl.tEmp": "EMP",
      "ctrl.tJump": "JUMP",
      "ctrl.tCut": "Hold USE at a relay",
      "ctrl.tSprint": "Push the stick fully forward",
      "ctrl.gamepadTitle": "Gamepad",
      "ctrl.gamepadNote": "Sticks move and look · RT fire · LT aim · A jump · B crouch · X reload · Y cut relay · LB EMP · L3 sprint · Start pause.",

      "hud.objective": "Objective",
      "hud.relays": "Relays",
      "hud.vitals": "Vitals",
      "hud.emp": "EMP [G]",
      "hud.empReady": "READY",
      "hud.empEmpty": "EMPTY",
      "hud.empCooldown": "{sec}s",
      "hud.pulse": "PULSE",
      "hud.pulseAligned": "LOCK",
      "hud.reloading": "Reloading",
      "hud.reloadCue": "R — Reload",
      "hud.reloadTouch": "Reload",
      "hud.empty": "Empty",
      "hud.lowAmmo": "Low ammo",
      "hud.holdInteract": "Hold {key} — {label}",
      "hud.cutRelay": "Cut relay {short}",
      "hud.objCutThree": "Cut the three uplink relays",
      "hud.objCutLast": "Cut the last relay",
      "hud.objCutRem": "Cut the remaining {n} relays",
      "hud.objExtract": "Get to the boat",
      "hud.boat": "Boat",
      "hud.relayName": "Relay {short}",
      "hud.weakPoint": "Weak point",
      "hud.empOverload": "EMP Overload",
      "hud.empStun": "EMP Stun",
      "hud.shieldDown": "Shield overloaded",
      "hud.destroyed": "destroyed",
      "hud.gull": "GULL",
      "hud.hound": "HOUND",
      "hud.machine": "MACHINE",
      "hud.contact": "Contact — {dir}",
      "hud.rescued": "Hauled out of the water",
      "hud.relaysLive": "Relays still live — the boat will not wait under fire",
      "hud.mutedMsg": "Audio muted (M)",
      "hud.unmutedMsg": "Audio active (M)",
      "hud.empNoCharge": "EMP recharging",
      "hud.empResupply": "+1 EMP charge recovered",
      "hud.pointerLockNotice": "Mouse capture blocked by browser — drag or move cursor to look, IJKL / Arrows also turn",
      "hud.lookDrag": "Mouse capture unavailable — move the mouse to look, rest it at a screen edge to keep turning · click fires · arrows or IJKL also turn",
      "hud.lookLocked": "Mouse captured — Esc releases it",
      "hud.lookClick": "Click the view to capture the mouse",
      "hud.lookTouch": "Touch controls active",

      "dir.0": "NORTH",
      "dir.1": "NORTH-EAST",
      "dir.2": "EAST",
      "dir.3": "SOUTH-EAST",
      "dir.4": "SOUTH",
      "dir.5": "SOUTH-WEST",
      "dir.6": "WEST",
      "dir.7": "NORTH-WEST",

      "touch.fire": "FIRE",
      "touch.aim": "AIM",
      "touch.reload": "RLD",
      "touch.jump": "JUMP",
      "touch.emp": "EMP",
      "touch.interact": "USE",
      "touch.pause": "II",

      "loc.title": "Saltline Terminal · Berth 4 · 05:42",
      "loc.sub": "Port Authority Breach Unit — one breacher, no backup",

      "radio.who": "Control",
      "radio.intro": "Breacher, this is Control. The Harbormaster holds the berth. Cut its three uplinks — yard, shed, quay.",
      "radio.contact": "It has seen you. Gulls fly, Hounds walk. Use G for EMP against shields and drones.",
      "radio.cut0": "One relay dark. It felt that — machines inbound.",
      "radio.cut1": "Two dark. It is throwing everything it has left at you.",
      "radio.all": "All three dark. The boat is holding at the quay ladder, south end. Run.",
      "radio.low": "You are hit hard. Get behind steel and breathe.",
      "radio.done": "Breacher is aboard. Saltline is dark. Good work."
    },
    zh: {
      "app.title": "盐线突袭 · Saltline",
      "boot.raising": "正在启动终端",
      "boot.renderer": "正在唤醒渲染器",
      "boot.mats": "正在调配涂层、锈迹与雨幕",
      "boot.containers": "正在堆叠集装箱",
      "boot.cranes": "正在升起港口吊机",
      "boot.apron": "正在铺设湿滑码头地坪",
      "boot.fx": "正在加载曳光弹与烟雾",
      "boot.rifle": "正在校验步枪机匣",
      "boot.enemies": "正在唤醒港务中枢",
      "boot.light": "正在等待破晓微光",
      "boot.ready": "准备就绪",
      "boot.fatal": "Saltline 无法启动：{msg}",

      "title.tag": "B4",
      "title.unit": "港务局破门小队",
      "title.location": "盐线码头 · 05:42",
      "title.premise": "港口安保网络已全面失控。切断三处上行中继，突围前往接应艇。",
      "title.deploy": "立即部署",
      "title.settings": "系统设置",
      "title.controls": "操作说明",
      "title.note": "所有表面材质、机械单位与音效均在浏览器本地实时生成，支持完全离线运行。",
      "title.difficulty": "行动难度",
      "title.bestNone": "最佳纪录（{diff}）：—",
      "title.bestFmt": "最佳纪录（{diff}）：{time} · {rating}",
      "title.langBtn": "EN",
      "title.legendMove": "移动",
      "title.legendLook": "视角",
      "title.legendFire": "开火",
      "title.legendAim": "瞄准",
      "title.legendReload": "换弹",
      "title.legendCut": "切断中继",
      "title.legendEmp": "EMP 弹",
      "title.legendJump": "跳跃",
      "title.legendSprint": "冲刺",
      "title.legendCrouch": "蹲伏",
      "title.legendMute": "静音",
      "title.legendPause": "暂停",
      "title.legendTouchLabel": "触屏",
      "title.legendTouchMove": "左手控制移动",
      "title.legendTouchLook": "右手滑动瞄准",
      "title.legendTouchBtns": "屏幕按键：开火 · 瞄准 · 换弹 · EMP · 跳跃",

      "diff.recruit": "新兵",
      "diff.operative": "干员",
      "diff.veteran": "老兵",
      "diff.recruitDesc": "130 生命 · 较弱机械犬护盾 · 3 枚 EMP",
      "diff.operativeDesc": "100 生命 · 标准威胁与护盾 · 2 枚 EMP",
      "diff.veteranDesc": "85 生命 · 高强度护盾 · 致命火力",

      "pause.k": "行动暂停",
      "pause.h": "已暂停",
      "pause.resume": "继续行动",
      "pause.settings": "系统设置",
      "pause.controls": "操作说明",
      "pause.restart": "重新开始",
      "pause.resumeLock": "点击继续将重新锁定鼠标视角。",

      "dead.k": "突击手倒下",
      "dead.h": "信号丢失",
      "dead.time": "存活时间",
      "dead.relays": "已切断中继",
      "dead.retry": "再次尝试",

      "debrief.k": "4号泊位 · 行动简报",
      "debrief.h": "盐线已静默",
      "debrief.rating": "行动评级",
      "debrief.difficulty": "行动难度",
      "debrief.time": "通关用时",
      "debrief.best": "最佳纪录",
      "debrief.newBest": "新纪录",
      "debrief.acc": "命中率",
      "debrief.kills": "摧毁机械",
      "debrief.retries": "重试次数",
      "debrief.redeploy": "再次部署",

      "rating.messy": "狼狈突围",
      "rating.loud": "强攻破局",
      "rating.steady": "稳健推进",
      "rating.clean": "干净利落",
      "rating.sharp": "精准高效",
      "rating.surgical": "外科手术级",

      "panel.settings": "系统设置",
      "panel.controls": "操作说明",
      "panel.close": "关闭",
      "panel.quality": "画质预设",
      "panel.q.low": "低",
      "panel.q.medium": "中",
      "panel.q.high": "高",
      "panel.q.ultra": "极高",
      "panel.qnoteAuto": "已根据当前设备自动选择画质（{q}）。若帧率偏低，可手动调低。",
      "panel.qnoteManual": "画质修改将立即生效；阴影与反射可能需要片刻重建。",
      "panel.sens": "鼠标灵敏度",
      "panel.invertY": "反转 Y 轴",
      "panel.on": "开启",
      "panel.off": "关闭",
      "panel.volume": "主音量",
      "panel.mute": "全局静音 (M)",
      "panel.muted": "已静音",
      "panel.active": "开启中",
      "panel.fov": "视野角度 (FOV)",
      "panel.language": "语言 / Language",
      "panel.display": "显示模式",
      "panel.enterFs": "进入全屏",
      "panel.exitFs": "退出全屏",
      "panel.fsUnavailable": "当前环境不支持全屏",

      "ctrl.kbTitle": "键盘 · 鼠标",
      "ctrl.move": "移动",
      "ctrl.look": "视角",
      "ctrl.mouse": "鼠标",
      "ctrl.fire": "开火",
      "ctrl.leftBtn": "鼠标左键",
      "ctrl.aim": "瞄准",
      "ctrl.rightBtn": "鼠标右键",
      "ctrl.reload": "换弹",
      "ctrl.cutRelay": "切断中继",
      "ctrl.holdE": "长按 E",
      "ctrl.emp": "EMP 震撼弹",
      "ctrl.jump": "跳跃",
      "ctrl.space": "空格键",
      "ctrl.sprint": "冲刺",
      "ctrl.shift": "Shift",
      "ctrl.crouch": "蹲伏",
      "ctrl.cOrCtrl": "C 或 Ctrl",
      "ctrl.melee": "近战",
      "ctrl.mute": "全局静音",
      "ctrl.pause": "暂停",
      "ctrl.escOrP": "Esc 或 P",
      "ctrl.kbNote": "若浏览器未锁定鼠标，可按住或移动鼠标转向（左键开火，右键瞄准），也可用方向键或 IJKL 转向、Enter 开火。",
      "ctrl.touchTitle": "触屏操作",
      "ctrl.tMove": "左手在左侧区域滑动",
      "ctrl.tLook": "右手在右侧滑动",
      "ctrl.tFire": "按住 FIRE 并拖动跟瞄",
      "ctrl.tAim": "点按 AIM 切换开镜",
      "ctrl.tReload": "点按 RLD",
      "ctrl.tEmp": "点按 EMP",
      "ctrl.tJump": "点按 JUMP",
      "ctrl.tCut": "靠近中继长按 USE",
      "ctrl.tSprint": "将摇杆推至最前方",
      "ctrl.gamepadTitle": "手柄操作",
      "ctrl.gamepadNote": "双摇杆移动与视角 · RT 开火 · LT 瞄准 · A 跳跃 · B 蹲伏 · X 换弹 · Y 切断中继 · LB EMP 弹 · L3 冲刺 · Start 暂停。",

      "hud.objective": "当前目标",
      "hud.relays": "中继节点",
      "hud.vitals": "生命体征",
      "hud.emp": "EMP [G]",
      "hud.empReady": "就绪",
      "hud.empEmpty": "充能中",
      "hud.empCooldown": "{sec}秒",
      "hud.pulse": "脉冲引导",
      "hud.pulseAligned": "正前方",
      "hud.reloading": "换弹中",
      "hud.reloadCue": "按 R 换弹",
      "hud.reloadTouch": "换弹",
      "hud.empty": "弹匣已空",
      "hud.lowAmmo": "弹药偏低",
      "hud.holdInteract": "按住 {key} — {label}",
      "hud.cutRelay": "切断中继 {short}",
      "hud.objCutThree": "切断三处上行中继",
      "hud.objCutLast": "切断最后一处中继",
      "hud.objCutRem": "切断剩余 {n} 处中继",
      "hud.objExtract": "前往南侧码头登船撤离",
      "hud.boat": "接应艇",
      "hud.relayName": "中继 {short}",
      "hud.weakPoint": "弱点命中",
      "hud.empOverload": "EMP 过载",
      "hud.empStun": "EMP 瘫痪",
      "hud.shieldDown": "护盾过载击穿",
      "hud.destroyed": "已摧毁",
      "hud.gull": "海鸥无人机",
      "hud.hound": "猎犬机甲",
      "hud.machine": "机械单位",
      "hud.contact": "发现敌情 — {dir}",
      "hud.rescued": "已从海中拉回码头",
      "hud.relaysLive": "中继尚未切断 — 接应艇无法在火力下靠岸",
      "hud.mutedMsg": "已全局静音 (M)",
      "hud.unmutedMsg": "已恢复音频 (M)",
      "hud.empNoCharge": "EMP 尚未就绪",
      "hud.empResupply": "已回收 +1 枚 EMP 震撼弹",
      "hud.pointerLockNotice": "浏览器阻止了鼠标锁定 — 请拖动或移动指针转向，也可用 IJKL / 方向键",
      "hud.lookDrag": "鼠标锁定不可用 — 移动鼠标即可转向（移至边缘可持续旋转）· 点击开火 · 方向键或 IJKL 亦可转向",
      "hud.lookLocked": "鼠标已锁定 — 按 Esc 释放",
      "hud.lookClick": "点击画面以锁定鼠标视角",
      "hud.lookTouch": "触屏控制已启用",

      "dir.0": "正北",
      "dir.1": "东北",
      "dir.2": "正东",
      "dir.3": "东南",
      "dir.4": "正南",
      "dir.5": "西南",
      "dir.6": "正西",
      "dir.7": "西北",

      "touch.fire": "开火",
      "touch.aim": "瞄准",
      "touch.reload": "换弹",
      "touch.jump": "跳跃",
      "touch.emp": "EMP",
      "touch.interact": "交互",
      "touch.pause": "暂停",

      "loc.title": "盐线码头 · 4号泊位 · 05:42",
      "loc.sub": "港务局破门小队 — 单兵突击，无后援",

      "radio.who": "指挥中心",
      "radio.intro": "突击手，这里是指挥中心。港务中枢控制了整座泊位。切断它的三处上行中继——堆场、货棚、码头。",
      "radio.contact": "你已被发现。海鸥盘旋侦察，猎犬地面突进。按 G 投掷 EMP 瘫痪无人机并过载猎犬护盾。",
      "radio.cut0": "已切断一处中继。中枢有反应了——增援机械正在逼近。",
      "radio.cut1": "两处已失效。它正调动全部残余力量扑向你。",
      "radio.all": "三处中继全部静默。接应艇正在南端码头阶梯处等待。立刻撤离！",
      "radio.low": "你受了重伤。快躲到钢体掩体后喘息恢复。",
      "radio.done": "突击手已登艇，盐线全网静默。干得漂亮。"
    }
  };

  function normalizeLang(lang) {
    return lang === "zh" ? "zh" : "en";
  }

  function t(lang, key, vars) {
    const dict = I18N[normalizeLang(lang)] || I18N.en;
    let str = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : Object.prototype.hasOwnProperty.call(I18N.en, key)
        ? I18N.en[key]
        : String(key);
    if (vars && typeof vars === "object") {
      for (const k of Object.keys(vars)) {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
      }
    }
    return str;
  }

  function getDifficulty(id) {
    return Object.prototype.hasOwnProperty.call(DIFFICULTIES, id)
      ? DIFFICULTIES[id]
      : DIFFICULTIES.operative;
  }

  function clampDt(rawDt, maxDt = 0.05) {
    if (!Number.isFinite(rawDt) || rawDt <= 0) return 0;
    return Math.min(rawDt, maxDt);
  }

  function stepSpring(spring, target, k, c, dt, maxSubstep = 0.008) {
    const clampedDt = clampDt(dt, 0.05);
    if (!spring || clampedDt <= 0) return spring ? spring.x : 0;
    const steps = Math.max(1, Math.ceil(clampedDt / maxSubstep));
    const subDt = clampedDt / steps;
    for (let i = 0; i < steps; i++) {
      const accel = (target - spring.x) * k - spring.v * c;
      spring.v += accel * subDt;
      spring.x += spring.v * subDt;
    }
    return spring.x;
  }

  function stepFixedSubsteps(dt, fixedStep, maxSteps, fn) {
    const clamped = clampDt(dt, 0.05);
    if (clamped <= 0 || typeof fn !== "function") return { steps: 0, subDt: 0 };
    const step = Number.isFinite(fixedStep) && fixedStep > 0 ? fixedStep : 1 / 60;
    const cap = Math.max(1, maxSteps | 0);
    const steps = Math.min(cap, Math.max(1, Math.ceil(clamped / step)));
    const subDt = clamped / steps;
    for (let i = 0; i < steps; i++) {
      fn(subDt, i, steps);
    }
    return { steps, subDt };
  }

  function createEmpState(difficultyId) {
    const diff = getDifficulty(difficultyId);
    const state = {
      charges: diff.empCharges,
      maxCharges: diff.empMaxCharges,
      cooldown: 0,
      maxCooldown: diff.empCooldown,
      rechargeT: 0,
      rechargeSec: EMP_CONFIG.rechargeSec,
      reset(newDiffId) {
        const d = getDifficulty(newDiffId || diff.id);
        state.maxCharges = d.empMaxCharges;
        state.charges = d.empCharges;
        state.maxCooldown = d.empCooldown;
        state.cooldown = 0;
        state.rechargeT = 0;
      },
      canThrow() {
        return state.charges > 0 && state.cooldown <= 0;
      },
      consume() {
        if (!state.canThrow()) return false;
        state.charges = Math.max(0, state.charges - 1);
        state.cooldown = state.maxCooldown;
        return true;
      },
      grant(amount = 1) {
        const before = state.charges;
        state.charges = Math.min(state.maxCharges, state.charges + Math.max(0, amount | 0));
        if (state.charges >= state.maxCharges) state.rechargeT = 0;
        return state.charges - before;
      },
      tick(dt) {
        const s = clampDt(dt, 0.05);
        if (s <= 0) return;
        if (state.cooldown > 0) {
          state.cooldown = Math.max(0, state.cooldown - s);
        }
        if (state.charges === 0) {
          state.rechargeT += s;
          if (state.rechargeT >= state.rechargeSec) {
            state.rechargeT = 0;
            state.charges = 1;
          }
        } else {
          state.rechargeT = 0;
        }
      }
    };
    return state;
  }

  function computeDirectionalPulse({ playerX = 0, playerZ = 0, playerYaw = 0, relays = [], extraction = null, allCut = false }) {
    let target = null;
    let bestDist = Infinity;

    if (!allCut && Array.isArray(relays)) {
      for (let i = 0; i < relays.length; i++) {
        const r = relays[i];
        if (!r || r.cut || !r.pos) continue;
        const d = Math.hypot(r.pos.x - playerX, r.pos.z - playerZ);
        if (d < bestDist) {
          bestDist = d;
          target = { id: r.id, short: r.short || "R", kind: "relay", pos: r.pos, dist: d };
        }
      }
    } else if (allCut && extraction && extraction.pos) {
      const d = Math.hypot(extraction.pos.x - playerX, extraction.pos.z - playerZ);
      bestDist = d;
      target = { id: "extract", short: "EX", kind: "extract", pos: extraction.pos, dist: d };
    }

    if (!target) return null;

    const dx = target.pos.x - playerX;
    const dz = target.pos.z - playerZ;
    let headingDeg = (-playerYaw * 180) / Math.PI;
    headingDeg = ((headingDeg % 360) + 360) % 360;
    let bearingDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
    bearingDeg = ((bearingDeg % 360) + 360) % 360;
    const relDeg = ((bearingDeg - headingDeg + 540) % 360) - 180;

    let dir = "ahead";
    if (Math.abs(relDeg) <= 18) dir = "ahead";
    else if (Math.abs(relDeg) >= 135) dir = "behind";
    else if (relDeg < 0) dir = "left";
    else dir = "right";

    const pulseHz = Math.max(0.85, Math.min(2.6, 2.6 - Math.min(target.dist, 90) / 55));

    return {
      id: target.id,
      short: target.short,
      kind: target.kind,
      dist: Math.round(target.dist),
      bearingDeg: Math.round(bearingDeg),
      relDeg: Math.round(relDeg),
      dir,
      aligned: Math.abs(relDeg) <= 18,
      pulseHz: +pulseHz.toFixed(2)
    };
  }

  function computeRating({ time, accuracy, retries }) {
    const tSec = Number.isFinite(time) ? time : 999;
    const acc = Number.isFinite(accuracy) ? accuracy : 0;
    const ret = Number.isFinite(retries) ? retries : 0;
    const score =
      (tSec < 270 ? 2 : tSec < 400 ? 1 : 0) +
      (acc >= 0.5 ? 2 : acc >= 0.3 ? 1 : 0) +
      (ret === 0 ? 1 : 0);
    const codes = ["messy", "loud", "steady", "clean", "sharp", "surgical"];
    const code = codes[Math.max(0, Math.min(codes.length - 1, score))];
    return {
      code,
      labelKey: "rating." + code
    };
  }

  function fmtTime(secs) {
    const s = Number.isFinite(secs) ? Math.max(0, Math.floor(secs)) : 0;
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function sanitizeSettings(raw) {
    const out = { ...DEFAULT_SETTINGS };
    if (!raw || typeof raw !== "object") return out;
    if (raw.quality === "auto" || QUALITY_KEYS.includes(raw.quality)) out.quality = raw.quality;
    if (Number.isFinite(raw.sens)) out.sens = Math.min(3, Math.max(0.2, raw.sens));
    out.invertY = !!raw.invertY;
    if (Number.isFinite(raw.volume)) out.volume = Math.min(1, Math.max(0, raw.volume));
    if (Number.isFinite(raw.fov)) out.fov = Math.min(95, Math.max(60, raw.fov));
    out.muted = !!raw.muted;
    if (LANG_ORDER.includes(raw.lang)) out.lang = raw.lang;
    if (DIFFICULTY_ORDER.includes(raw.difficulty)) out.difficulty = raw.difficulty;
    return out;
  }

  function getSafeStorage(storageOverride) {
    if (storageOverride) return storageOverride;
    try {
      return typeof localStorage !== "undefined" ? localStorage : null;
    } catch {
      return null;
    }
  }

  function loadSettings(storageOverride) {
    const store = getSafeStorage(storageOverride);
    if (!store) return { ...DEFAULT_SETTINGS };
    try {
      const v2Raw = store.getItem(STORAGE_SETTINGS_KEY);
      if (v2Raw) {
        return sanitizeSettings(JSON.parse(v2Raw));
      }
      const legacyRaw = store.getItem(LEGACY_SETTINGS_KEY);
      if (legacyRaw) {
        return sanitizeSettings(JSON.parse(legacyRaw));
      }
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
    return { ...DEFAULT_SETTINGS };
  }

  function saveSettings(settings, storageOverride) {
    const clean = sanitizeSettings(settings);
    const store = getSafeStorage(storageOverride);
    if (store) {
      try {
        store.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(clean));
      } catch {
        // Ignore storage quota or private-mode errors
      }
    }
    return clean;
  }

  function sanitizeRecordEntry(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (!Number.isFinite(raw.bestTime) || raw.bestTime <= 0 || raw.bestTime > 86400) return null;
    const validCodes = ["messy", "loud", "steady", "clean", "sharp", "surgical"];
    const ratingCode = validCodes.includes(raw.ratingCode) ? raw.ratingCode : "clean";
    return {
      bestTime: +Number(raw.bestTime).toFixed(2),
      ratingCode,
      accuracy: Number.isFinite(raw.accuracy) ? Math.max(0, Math.min(1, raw.accuracy)) : null,
      kills: Number.isFinite(raw.kills) ? Math.max(0, raw.kills | 0) : 0,
      retries: Number.isFinite(raw.retries) ? Math.max(0, raw.retries | 0) : 0,
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt.slice(0, 40) : ""
    };
  }

  function loadRecords(storageOverride) {
    const out = {};
    const store = getSafeStorage(storageOverride);
    if (!store) return out;
    try {
      const raw = store.getItem(STORAGE_RECORDS_KEY);
      if (!raw) return out;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return out;
      for (const diffId of DIFFICULTY_ORDER) {
        const entry = sanitizeRecordEntry(parsed[diffId]);
        if (entry) out[diffId] = entry;
      }
    } catch {
      return {};
    }
    return out;
  }

  function saveRecordIfBest(difficultyId, runData, storageOverride) {
    const diff = getDifficulty(difficultyId).id;
    const records = loadRecords(storageOverride);
    if (!runData || !Number.isFinite(runData.time) || runData.time <= 0) {
      return { isNewBest: false, record: records[diff] || null, records };
    }
    const rating = computeRating({
      time: runData.time,
      accuracy: runData.accuracy,
      retries: runData.retries
    });
    const candidate = sanitizeRecordEntry({
      bestTime: runData.time,
      ratingCode: runData.ratingCode || rating.code,
      accuracy: runData.accuracy,
      kills: runData.kills,
      retries: runData.retries,
      updatedAt: new Date().toISOString()
    });
    const prev = records[diff];
    const isNewBest = !!(candidate && (!prev || candidate.bestTime < prev.bestTime));
    if (isNewBest && candidate) {
      records[diff] = candidate;
      const store = getSafeStorage(storageOverride);
      if (store) {
        try {
          store.setItem(STORAGE_RECORDS_KEY, JSON.stringify(records));
        } catch {
          // Ignore storage write errors
        }
      }
    }
    return {
      isNewBest,
      record: records[diff] || null,
      records
    };
  }

  return {
    STORAGE_SETTINGS_KEY,
    STORAGE_RECORDS_KEY,
    QUALITY_KEYS,
    DIFFICULTY_ORDER,
    LANG_ORDER,
    DEFAULT_SETTINGS,
    DIFFICULTIES,
    EMP_CONFIG,
    I18N,
    normalizeLang,
    t,
    getDifficulty,
    clampDt,
    stepSpring,
    stepFixedSubsteps,
    createEmpState,
    computeDirectionalPulse,
    computeRating,
    fmtTime,
    sanitizeSettings,
    loadSettings,
    saveSettings,
    loadRecords,
    saveRecordIfBest
  };
});
