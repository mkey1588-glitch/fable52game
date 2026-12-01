# [任务书 05/10] Crash Quota — V2.1 阻断修复 + V3 核心升级指令

- **目标迭代目录（仅允许修改此目录）**：`/Users/paulrock/Antigravity/fable52game/iterations/crash-quota-v2/`
- **隔离铁律**：**严禁修改** `games/`、`data/`、`reviews/`、`server.mjs`、`public/` 及其他 9 个 `iterations/` 目录。
- **参考审计文件（只读）**：`/Users/paulrock/Antigravity/fable52game/reviews/v2-audit/crash-quota-v2.json`

> **执行顺序铁律**：先 100% 清零 **Phase 1 全部缺陷**，再推进 **Phase 2（V3 升级）**，最后通过 **Phase 3 实机驾驶与回归验收**。

---

## Phase 1：V2.1 阻断与关键缺陷清零（必做，全部修复）

1. **[High] 修复 `world.dispose()` 闭包重赋值失效与 `minimap` 悬挂引用**（`src/game/world.js:1089,1120`、`src/game/world-harbor.js:668,696`、`src/ui/minimap.js:51,203`）
   - `dispose()` 必须直接覆写返回对象属性 `worldObj.queryColliders = () => 0` 并清空 `ramps`/`checkpoints`/`spawns`/空间哈希表，确保 `dispose()` 后调用 `worldObj.queryColliders(...)` 返回 `0`。
   - `minimap.js` 新增 `clearWorld()` 并在地图卸载时调用，彻底释放旧地图引用。
2. **[High] 修正暴雨港口 2 号跳台被龙门吊支腿阻挡**（`src/game/world-harbor.js:122-128,207`）
   - 调整 `Gantry Rail Vault` 跳台横向位置（或调整对应龙门吊支腿坐标），确保全部 5 座跳台入口前 18m × 完整宽度内零静态障碍物，并写入自动化几何检测断言。
3. **[High] 修复沙盒/无尽模式全清 40 假人后 12 秒空场真空期**（`src/game/game.js:347-357,617-625`、`src/game/dummies.js:1156-1180`）
   - `respawnGoneDummies({ forceAll })` 在全清波次奖励触发时强制复活全部非 `alive`（`fly`/`down`/`gone`）假人，同时重置 `pathIndex`/`pathDir`/`stuck`/`detour`/`d.anim.splay`/`tumble` 并经 `resolveStatic()` 校验落点；将常规定时补刷与全清波次机制解耦，确保全清 +3,000 奖励可达且零空场断连。
4. **[High] 修复标题页地图卡片文字裁切与移动端折行**（`style.css:868,1383-1422,3085-3156,3223-3259,3522-3543`）
   - 修正 `.pill-map .pill-title` 溢框裁切（取消不当 `nowrap` 或合理收缩字号/折行 + `overflow: hidden`），在 `@media (max-width: 759px)` 补齐 `.map-pills` 单列布局；
   - 优化 `.title-actions` 底栏让 `SOUND` / `MUSIC` 恢复 V1 单行清爽横排；调高车库 3D 机位或略收紧 `.garage-subbar` 消除压皮卡车顶，并平衡 `.car-id` 栏宽；默认隐藏右下角调试黑条 `.perf-stamp`（改为 `?perf=1` 或快捷键切换）并停止生产态每 1.5s 轮询 `gl.getError()`。
5. **[Medium] 修复高速侧撞墙体/边界 ≥2° 不掉门与车库键盘导航**（`src/game/vehicle.js:396-409,515-533,713-733`、`src/ui/ui.js:909-911,956-965`、`src/main.js:92-115,286-297`）
   - 放宽侧撞判定：当碰撞法线在车体局部侧轴投影占比够高（`|nxCar| > 0.72`）且相对侧向速度达标时，不因单角点 `supportPoint` 退化跳过车门区，确保 0°–25° 高速擦墙/撞护栏与边界碰撞均能稳定触发车门受损与飞散。
   - 车库界面仅当焦点不在顶部地图切换按钮时才把左右键拦截为切车；暂停页仅在 `game.state === 'racing'` 时显示提前结算按钮；`switchMap()` 补齐非菜单态安全防护；修正后置引擎车（`TAILGATER`）黑烟发射点改至车尾引擎区与龙门吊支腿配色跟随配置（`world-art.js:1427`）。

---

## Phase 2：V3 核心功能与体验升级

1. **完整中英双语 i18n 字典（根治中英混杂）**：
   - 新增 `src/sys/i18n.js`，彻底消灭 V2 硬拼中文与英文残片混杂的问题，提供顶部一键「简体中文 / English」实时切换（覆盖标题页、模式/地图卡、车库简介与属性条、局内 HUD/Toast、暂停键位（动态区分沙盒免扣时修复/复位）与结算页）。
2. **进阶物理破坏（爆胎拉偏漂移 + 可二次撞击残骸）**：
   - 在现有 4 部位损毁基础上新增**前后轮损伤/爆胎机制**（侧撞受损严重时触发单侧爆胎火星、转向拉偏与低抓地力甩尾，修复后恢复）；让撞飞的车门/保险杠残骸在地面短暂保留物理碰撞体，高速冲过可二次击飞。
3. **轻量班次生涯与改装成长（复用 3D 旋转展台）**：
   - 利用三模式 + 双地图产出的累计破坏积分（独立持久化在 `crash-quota-v2-fable:`），在车库右侧新增 3 项可解锁并实时预览在 3D 展台上的轻量改装件：① **重型撞击防撞杠**（提升 `ramPower` 与正面抗损）、② **雨地赛事胎**（大幅补偿港口湿滑/积水抓地力）、③ **自定义实验涂装配色**。

---

## Phase 3：强制自测与交付门禁（必须全部执行并实证）

1. **静态与 Node 物理/几何回归测试**：
   - 所有 `.js` 执行 `node --check` 零报错。
   - 新增 `test/verify.mjs`（Node 运行），断言：① `Bashwell` 与 `Stormharbor` 全部跳台入口前 18m 走廊零静态碰撞体阻挡；② `world.dispose()` 后 `world.queryColliders(...) === 0`；③ 全清 40 假人立即触发全员复活且无 12s 真空期；④ 以 0°/10°/20° 高速侧撞墙体与边界均可稳定触发车门损伤与脱落；⑤ 中英 i18n 键位 100% 对齐。
2. **独立端口实机驾驶浏览器回归（端口 `3505`）**：
   - Playwright **必须真正点击 `LAUNCH SHIFT` 进入局内实际驾驶**（覆盖 Bashwell + Stormharbor 双图切换、沙盒与无尽模式），实测：零 error / 零 warn / 零 404 / 零外部请求、FPS ≥ 60、`visibilitychange` 切后台暂停、默认生产态无 `.perf-stamp`、1280×720 与 390×844 标题页/车库/局内截图零裁切溢出。
3. **交付回执**：汇报 Phase 1 修复行号、Phase 2 特性清单、`test/verify.mjs` 全绿结果与局内驾驶实测数据。
