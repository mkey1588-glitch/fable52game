# [任务书 04/10] The Tallow Deep — V2.1 阻断修复 + V3 核心升级指令

- **目标迭代目录（仅允许修改此目录）**：`/Users/paulrock/Antigravity/fable52game/iterations/the-tallow-deep-v2/`
- **隔离铁律**：**严禁修改** `games/`、`data/`、`reviews/`、`server.mjs`、`public/` 及其他 9 个 `iterations/` 目录。
- **参考审计文件（只读）**：`/Users/paulrock/Antigravity/fable52game/reviews/v2-audit/the-tallow-deep-v2.json`

> **背景**：本游戏是 10 款中唯一拿到 **A 级（9.0）** 的标杆版本，本轮目标是补平仅剩的 1 项 High 与关键 Medium 缺陷，并把架构、每日挑战与 V3 玩法打磨至 **S 级可发布水准**。

---

## Phase 1：V2.1 阻断与关键缺陷清零（必做，全部修复）

1. **[High] 根治 Pointer Lock 回退模式下左键拖拽视角误攻击/误开火**（`js/core.js:275-278`、`js/player.js:409-428`）
   - 在 `lockFallback` 模式下，`mousedown(button===0)` 仅记录 `dragStart` 与 `dragMoved = 0`，**不立即写入** `Input.down/pressed('Mouse0')`；仅在 `mouseup` 且 `dragMoved <= 8` 时派发一次点击攻击（同时支持右键/空格或快捷键攻击，避免拖拽环顾浪费稀缺铅弹并惊动食芯者）。
2. **[Medium] 清理第 10 层 Boss 房幽蓝楼梯冷光与空凹室泄漏**（`js/level.js:461-470,705`）
   - `bossLevel()` 不再挖出多余下行楼梯或显式移除 `L.stairLight` 并将 `C_STAIRS` 恢复为 `C_SOLID`，保持圣母 Boss 战纯粹暖橙烛火氛围。
3. **[Medium] 闭环 Daily Descent 确定性与公平性**（`js/data.js:300`、`js/ui.js:961`、`js/player.js:52-67`、`js/meta.js:123`、`js/i18n.js:1241`）
   - `dailySeed()` 恢复使用 UTC 日期（`getUTCFullYear/Month/Date`），保证全球跨时区共享同一每日种子；
   - `UI.levelUp()` 恩赐洗牌与每日模式开局家传遗物统一走 `runRng()`，每日模式隔离守夜祭坛永久外挂加成保证榜单绝对公平；
   - 补齐 `gilded` 预兆商贩必带/高概率珍品的实际逻辑（让中文文案承诺兑现）；修复 `recordRunEnd()` 当日已通关记录被后续失败局覆盖 `cls`/`relic` 的缺陷。
4. **[Medium] 解耦视觉声呐与 Web Audio 初始化守卫 + 完善后台暂停与热路径**（`js/audio.js:77-88`、`js/main.js:77-88,450-473`）
   - `Sfx.play()` 在 `if (!this.ok)` 早退前先派发 `UI.caption()` 与 `UI.pushSonar()`，确保静音或无音频设备环境下声呐与空间字幕 100% 正常工作；
   - `visibilitychange` 同步复位 `Input.dragging`、`Input.pressed/released` 与触控状态，并用游戏内时钟替代关键切层/死亡/钟声原生 `setTimeout`（或切后台/退主菜单时集中取消清理）；
   - 将 Trap/Door/Blessed Salt 与下楼判定迁入 60Hz 固定步长循环，并为 Enemy/Boss/Proj 补齐 `prevPos` 渲染插值；修复卡顿多子步时 `player.js:323` 首子步放大 `dyaw` 导致提灯乱甩。
5. **[Medium/Low] 补全双语动态姓名、确认框状态与 HUD 排版防重叠**
   - `Player.name` 读取改为按 `P.nameIdx` 动态随语言映射（根治「Dear 马蒂亚斯」语种撕裂）；`UI.confirm()` 纳入 `_screenState` 并在 `refreshCurrentScreen()` 支持 `case 'confirm'` 防止切语言关闭弹窗；
   - 调整 `css/style.css:196,363-369,398-424` 消除 `#onboard-guide` 与 `#subs`/触控键重叠、消除 `<=1120px` 时 `#lang-switch` 压盖弹窗信息；第 1 层开局引导演练首次信号耀斑免费不扣油/理智，进度条改增量更新平滑过渡；`hudLockErrSub` 动态读取 `actKey()`；启动时按 `SETTINGS.showFps` 初始化 `#fps` 显隐；`#sense-canvas` 乘以 `Math.min(devicePixelRatio, 2)` 锐化；修复 `serve.mjs:24` 目录边界加 `path.sep`。

---

## Phase 2：V3 核心架构与玩法升级

1. **打破 49 条 ESM 循环依赖 + 独立可测内核**：
   - 引入轻量 `js/bus.js`（事件总线与共享状态容器）做依赖倒置，将 `js/` 下 14 个模块间的 **49 条循环 import 彻底清零（0 cycles）**，使 `core/data/level/daily/meta` 能够在 Node 环境下零 DOM/零 WebGL 直接运行自动化单元测试！
   - 渲染热路径（`player.js`、`enemies.js`、`renderer.js`）复用预分配矩阵池与索引数组，减少每帧 `Float32Array(16)` 与 `Array.from().sort()` GC 分配。
2. **无尽深渊（Endless Abyss）+ 种子分享码**：
   - 通关第 10 层圣母战后开放「**继续深入无尽深渊（Floor 11+）**」循环挑战（层数递增词缀与食芯者狂化压力），并在主菜单增加「**自定义种子粘贴 / 一键复制今日种子与战报摘要**」入口；在 `#scr-loading` 提供语义化 `<button>` 入口打通无障碍与端到端实测。

---

## Phase 3：强制自测与交付门禁（必须全部执行并实证）

1. **静态、依赖与单元测试**：
   - `node --check` 全部 `.js`/`.mjs` 零错误。
   - 新增 `test/verify.mjs`（Node 运行），断言：① 扫描 `js/*.js` 静态 import 图，**循环依赖数量 === 0**；② `dailySeed()` 使用 UTC 且同种子连续生成关卡/恩赐/家传遗物 100% 确定一致；③ 第 10 层 `bossLevel()` 无 `staircold` 光源且无 `C_STAIRS` 格；④ `meta.js` 通关记录不被失败局覆写。
2. **独立端口实机浏览器回归（端口 `3504`）**：
   - Playwright 实测真正跳过 `#scr-loading` 进入 **Floor 1 3D 局内实战**，验证：零 error / 零 warn / 零 404 / 零外部请求、FPS ≥ 60、回退模式拖拽视角 50px 不触发开火/扣弹、局内按 `F` 切灯与 `visibilitychange` 自动暂停、中英热切换行者姓名同步且无确认框关闭、桌面 `1280×720` 与移动端 `390×844` 截图无 HUD 重叠。
3. **交付回执**：汇报 Phase 1 修复行号、循环依赖清零结果、`test/verify.mjs` 输出与局内实测数据。
