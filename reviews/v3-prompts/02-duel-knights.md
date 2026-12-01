# [任务书 02/10] Duel Knights 骑士决斗 — V2.1 阻断修复 + V3 核心升级指令

- **目标迭代目录（仅允许修改此目录）**：`/Users/paulrock/Antigravity/fable52game/iterations/duel-knights-v2/`
- **隔离铁律**：**严禁修改** `games/`、`data/`、`reviews/`、`server.mjs`、`public/` 及其他 9 个 `iterations/` 目录。
- **参考审计文件（只读）**：`/Users/paulrock/Antigravity/fable52game/reviews/v2-audit/duel-knights-v2.json`

> **执行顺序铁律**：先 100% 清零 **Phase 1 全部缺陷**，再完成 **Phase 2（V3 升级）**，最后通过 **Phase 3 回归门禁**。

---

## Phase 1：V2.1 阻断缺陷清零（必做，全部修复）

1. **[High] 修正重击弹反预警窗口偏移与 90Hz DOM 刷写**（`src/combat.js:104-120`、`src/main.js:530`）
   - 将 `rem` 重算为距离实际受击触碰帧的剩余时间（`wind + act * 0.55 - foe.st`），并在 `active` 前半段保持刀刃金星闪光与提示音对齐真实 `PARRY_WINDOW`（保证看到金闪后 0–150ms 内按 Space 必能成功弹反）。
   - 将 `#parryTip` DOM 更新移出 90Hz 子步热路径，改为状态/文案变化时才写入，并移除高频刷写的 `aria-live='polite'` 噪声。
2. **[High] 修复 `#parryTip` 遮挡血耐栏问题**（`index.html:147-148`、`src/main.js:137,150`）
   - 将 `#parryTip` 移至 `top: 108px`（避开左右 `.side` 底部 `105px`），移除 `white-space: nowrap` 并设为 `max-width: min(90vw, 560px)` 允许优雅居中换行，1280×720 下零重叠。
3. **[High] 重写手柄边沿输入锁存与防菜单穿透**（`src/main.js:606-613`、`src/gamepad.js:57-67`）
   - 将 `Pad.poll()` 的 rising-edge 按键锁存进独立待消费缓冲，确保 70–200ms `hitStop` 顿帧期间按键不丢失、多子步帧不重复触发；
   - `padMenuStep(gp)` 消费确认/返回切界面后，当帧彻底阻断进入 `playerIntent()`（根治按 B 退暂停同帧翻滚）；在练习场支持手柄十字键切换 6 档木桩钻研。
4. **[High] 修复火盆/岩浆覆写处决硬直与双重击飞**（`src/combat.js:84-96`、`src/arena.js:341-345,411-412`）
   - `hazardHit()` 当目标已处于 `parried` 或 `broken` 高价值处决硬直态时，保留原状态与剩余较长硬直（仅附加灼烧伤害与轻微受击反馈，不得降级为 `0.28s` 普通受击）；
   - 移除调用方（`arena.js:345,412`）的重复 `addScaledVector` 二次击飞，统一击退速度避免将敌人弹飞出斩杀距离。
5. **[High] 修复 Starfall 圣柱隔人弹刀与镜头前跳穿体**（`src/combat.js:131-139`、`src/arena.js:282-290`、`src/main.js:568-570`）
   - `sweep()` 先执行角色受击胶囊判定（或使用纯 2D 水平距离比较 `xz` 消除 `D.pos.y === 0` 的 `+1.79` 偏差），命中敌人后跳过其身后圣柱弹刀。
   - `clipCameraArena()` 射线起点改为玩家自身坐标 `P_`（加合理肩高）而非前方 2.6m 注视点 `_cl`，彻底根治面朝圣柱时镜头前跳穿体。
6. **[High] 修复 PracticeBrain 轻击连段断链与练习场鼠标操控**（`src/brain.js:198`、`src/main.js:71-78,358,406`）
   - `PracticeBrain` 改为在接近连段派生窗口时按招式 `serial` 触发二段轻击（修复 `2 Light` 与 `4 Feint Mix` 600 子步 0 次出 `l2` 的问题）。
   - Practice Yard 不再强制一进场即锁死无法点底部栏（支持 `Tab` 快速释放/锁定光标或允许非 Pointer Lock 鼠标点击 `#practiceBar`）。
7. **[Medium] 补齐后台音频挂起、`roundEnd` 暂停与 `restNote` XSS 防护**（`src/main.js:271,361,441-449,585`、`src/audio.js:26-31`、`src/lists.js:151-153`）
   - `src/audio.js` 增加 `suspend()`/`resume()`，切后台与暂停时挂起音频上下文、调用 `Snd.stopTell()` 并覆盖 `roundEnd` 阶段；暂停期间停止倒扣 `tipTimer`。
   - `ui.restCamp` 渲染 `run.restNote` 严禁 `innerHTML` 拼接（改用 `textContent`），并在 `validRun()` 严格校验 `run.boons` 去重且 `length <= 3`。
   - 补齐 `resetPractice()` 清空 `FX.hitStop/slowT`、`step()` 互推后再做一次 `collideArena()` 约束及 `Brain.punish` 接入 `arenaAiSteer()`。

---

## Phase 2：V3 核心功能与体验升级

1. **The Lists 锦标赛真·战略休整 + 冠军词条**：
   - 引入跨回合「**盔甲耐久 / 疲劳伤势**」轻量持久资源：每场胜出后在营地休整界面可做三选一策略抉择（① 修复护甲回满韧性 ② 磨砺武器下场攻击 +15% ③ 抽取 3 选 1 骑士赐福），并为半决赛与总决赛对手赋予专属可见词条（如「铁壁」「狂风」「炽刃」）。
2. **练习场可视化弹反时间轴（Parry Timing Bar）**：
   - 在 Practice Yard 顶部居中下方新增一条轻量 Canvas/DOM **实时招式时间轴**，直观标出红段（起手蓄力）→ 金段（真实 `PARRY_WINDOW`）→ 白点（玩家按下弹反的精确毫秒位置），将教学体验拉升到格斗游戏训练房水准。
3. **中英双语切换 + 本地离线 Three.js + 光源优化**：
   - 新增 `src/i18n.js` 支持「简体中文 / English」实时切换（含 7 位骑士名号、三座竞技场机制说明、8 项赐福与训练房 HUD）。
   - 将 Three.js 0.160.0 ESM 放入本地 `vendor/`（`importmap` 本地优先），实现 100% 离线零外部请求；优化 Ashen Courtyard 内场 4 座火盆光效（用程序化地面叠加光晕贴片替代冗余动态 PointLight，降低低端 GPU 着色压力）。

---

## Phase 3：强制自测与交付门禁（必须全部执行并实证）

1. **静态与逻辑回归验证**：
   - 所有 `.js` 文件 `node --check` 零报错。
   - 新增 `test/verify.mjs`（Node 脚本或 Playwright 探针）实证：① Varkos 重击金闪后 0ms/60ms 按弹反成功率 100%；② PracticeBrain `2 Light` 600 子步稳定派生 `l2`；③ 敌人站在 Starfall 圣柱前被长矛命中 `damaged === true` 且不误弹刀；④ 火盆爆发不覆写 `parried` 状态；⑤ `validRun()` 过滤重复/超长 boons 且 `restNote` 无 XSS。
2. **独立端口实机浏览器回归（端口 `3502`）**：
   - 实测真正点击 `ENTER THE RING` 进入三座竞技场、Practice Yard 与 The Lists 休整页，验证：零 `console.error`、零 `console.warn`（保持 0 PMREM 警告）、零 `404`、零外部请求、FPS ≥ 58、连续 7 次切场纹理/几何体零泄漏、1280×720 下 `#parryTip` 与左右 `.side` 零重叠、中英切换完整无溢框。
3. **交付回执**：按「Phase 1 修复行号 + Phase 2 特性清单 + 回归实测数据」格式回报总控。
