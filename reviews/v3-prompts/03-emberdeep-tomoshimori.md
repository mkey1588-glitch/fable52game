# [任务书 03/10] EMBERDEEP ― 燈守りの坑道 — V2.1 阻断修复 + V3 核心升级指令

- **目标迭代目录（仅允许修改此目录）**：`/Users/paulrock/Antigravity/fable52game/iterations/emberdeep-tomoshimori-v2/`
- **隔离铁律**：**严禁修改** `games/`、`data/`、`reviews/`、`server.mjs`、`public/` 及其他 9 个 `iterations/` 目录。
- **参考审计文件（只读）**：`/Users/paulrock/Antigravity/fable52game/reviews/v2-audit/emberdeep-tomoshimori-v2.json`

> **执行顺序铁律**：先 100% 清零 **Phase 1 全部阻断缺陷**并用 `test/sim.test.js` 锁死回归断言，再完成 **Phase 2（V3 升级）**，最后通过 **Phase 3 验收**。

---

## Phase 1：V2.1 阻断缺陷清零（必做，全部修复）

1. **[High] 根治每日深渊刷怪卡死油桶/火盆与矿车压宝箱**（`js/data.js:358-401`）
   - 在 `buildDailyAbyss()` 中为每个房间建立精确占位表（`Set` / `Uint8Array`，涵盖全部 3 座火盆、矿车轨道全段及起终点、全部燃油桶、柱石障碍、木箱、宝箱、祭坛与出入口安全区），确保矿车轨道与木箱/宝箱错行、所有怪物仅生成在无实心物且非轨道格内。
   - 在 `test/sim.test.js` 新增**连续 100 天每日种子全量扫描断言**：0 只怪物重叠实心格、0 辆矿车重叠木箱/宝箱/火盆。
2. **[High] 为装备栏/大灯菜单增加裁剪滚动机制**（`js/main.js:464,481-495`）
   - 重构 `drawMenu()` 与 `menuInput()`：当菜单条目超过可视区（如 > 8 项，含 3 武器 + 10 护符 + 关闭共 14 项）时，使用 `ctx.clip()` 视窗裁剪、绘制侧边滚动条、支持鼠标滚轮/触屏滑动与上下键自动跟随滚动，确保所有 14 项条目与页脚零重叠、零溢出 720px 画布。
3. **[High] 修复战役实体 ID 偏移破坏 V1 存档兼容**（`js/data.js:114-116`、`js/main.js:7,35,71`）
   - 将实体 ID 改为稳定坐标/语义键（或为 V1 旧存档编写一次性坐标映射迁移表，将 `emberdeep.save.v1` 精确迁移至 `emberdeep.save.v2`），并保留原 V1 存档键只读不污染；在 `test/sim.test.js` 增加 V1 旧存档迁移单测。
4. **[High] 每日深渊祭坛 3 选 1 构筑独立确定性 RNG**（`js/sim.js:36,811-855`）
   - `openDraft(sourceId)` 改为独立派生的 `EMB.makeRng(this._seed ^ hashStr(sourceId))`，彻底脱离战斗/掉晶共享 `this.rng`，保证同日种子下无论先打碎多少木箱、先走什么路线，每个祭坛的 3 选 1 池 100% 确定一致。
5. **[High] 堵死第 5 层 Boss 房重燃火盆无限刷分/刷血漏洞**（`js/sim.js:625-656,1280,1288`）
   - 区分“首次点燃”与“被吞火者吹灭后的重燃”：`relight` 重燃时恢复照明与压制 Boss 护盾/微弱回能，但不再无限累加 `chain.count`、不再重复发放连锁积分与高额矿晶/回血（或设每座火盆首次点燃领奖标记）。
6. **[Medium] 修复顿帧吞输入、触控粘连、音频后台复响与 HUD 叠压**
   - `js/sim.js:275-279,312-314`：顿帧 `hs > 0` 早退期间保留 `_latched` 或仍写入 `p.bufAtk`/`p.bufRoll`，绝不吞掉翻滚/攻击/油瓶输入。
   - `js/main.js:151-170,279-289,991-997,1033`：任何离开 `S.mode === 'play'` 的切换强制调用 `resetTouch()`；`isTouchEnvironment()` 必须结合真实触屏能力检测（`pointer: coarse` / `maxTouchPoints > 0`），禁止仅凭 `innerWidth <= 960` 误伤桌面分屏；切回前台若仍处 `S.mode === 'menu'` 暂停态不得恢复 BGM，`A.tick()` 在暂停态跳过，`window.blur` 也自动暂停。
   - `index.html:20-30` & `js/main.js:700,746-759,925`：全屏地图与移动横屏标题态自动收起/角落化 `#top-bar` 避免压标题；`emberBuff` 与武器框使用 `measureText()` 动态定宽防止英文溢框；修复每日结算第 6 行文案与数值错配并用矢量图标替换原生 emoji；修复燃油桶飞越坑洞（`js/sim.js:731` 允许掉坑引爆/坠毁）与移动端 `#btn-lantern` 被 `nearest()` 劫持的问题（`js/sim.js:552-557`）。

---

## Phase 2：V3 核心功能与体验升级

1. **确定性输入流录像（Input Replay）+ 种子分享码**：
   - 基于 `js/sim.js` 零 DOM 1/60s 确定性仿真优势，记录每日深渊/单局的紧凑输入流（RLE 编码），支持结算页一键**回放本次通关录像**与导出/导入自定义种子码（`#seed=...` 或粘贴框），并在 `test/sim.test.js` 验证同一输入流重放结果与原局分数/血量 100% 按位一致。
2. **60Hz 固定步长渲染插值 + 护符羁绊共鸣**：
   - 在 `js/sim.js` / `js/render.js` 为玩家、怪物与投射物记录 `prevX`/`prevY` 并按 `alpha = g.acc / g.fixedDt` 插值渲染，彻底消除 120Hz/144Hz 屏幕相机与角色微抖动。
   - 为 10 枚护符新增 **3 组双护符羁绊共鸣**（如「爆燃+余烬」使火盆飞火与油桶引爆连锁半径大幅提升，让主线战役与每日深渊也能高频触发华丽火盆飞火链；「疾风+追火」翻滚后首击必暴；「铁壁+矿工护佑」格挡反震引爆附近油桶），并在装备栏与 HUD 显示激活羁绊徽章。
3. **代码结构清理 + 语义化主菜单按钮**：
   - 将膨胀至 1,064 行的 `js/main.js` 合理拆出 `js/ui-menus.js` 与 `js/touch.js`，同时为标题页主要入口提供可点击/无障碍 DOM 覆盖或明确 `data-action` 测试钩子以便端到端自动进入实战测试。

---

## Phase 3：强制自测与交付门禁（必须全部执行并实证）

1. **Node 确定性测试全覆盖**：
   - `node --check` 全部 `.js` 零错误。
   - 扩展并运行 `node --test test/sim.test.js`（必须包含新增的 100 天每日深渊零重叠断言、顿帧不吞输入断言、打木箱不改变同日祭坛池断言、Boss 重燃火盆禁刷分断言、V1 存档迁移断言、输入流 Replay 按位一致断言，全部 PASS）。
2. **独立端口实机浏览器回归（端口 `3503`）**：
   - Playwright 实测：桌面 `1280×720` 与移动端横屏 `844×390` **真正进入战斗态与每日深渊**，验证零 error / 零 warn / 零 404 / 零外部请求、FPS ≥ 60、14 项装备菜单滚屏无溢出、三语热切换无溢框、战斗态 `visibilitychange` 切后台暂停且回前台暂停页 BGM 不偷跑。
3. **交付回执**：汇报 Phase 1 修复行号、Phase 2 V3 特性清单、`test/sim.test.js` 全绿输出与浏览器实测数据。
