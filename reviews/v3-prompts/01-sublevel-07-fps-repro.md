# [任务书 01/10] SUBLEVEL 07 — V2.1 阻断修复 + V3 核心升级指令

- **目标迭代目录（仅允许修改此目录）**：`/Users/paulrock/Antigravity/fable52game/iterations/sublevel-07-fps-repro-v2/`
- **隔离铁律**：**严禁修改** `games/`、`data/`、`reviews/`、`server.mjs`、`public/` 及其他 9 个 `iterations/` 目录。
- **参考审计文件（只读）**：`/Users/paulrock/Antigravity/fable52game/reviews/v2-audit/sublevel-07-fps-repro-v2.json`

> **执行顺序铁律**：必须先完整修完 **Phase 1 全部缺陷**并验证通过，再推进 **Phase 2（V3 升级）**，最后必须跑通 **Phase 3 全部自动化与浏览器回归门禁**。

---

## Phase 1：V2.1 阻断缺陷清零（必做，全部修复）

1. **[High] 修复 Zone 2 刷怪竖井撞柱与工业穿帮**（原定位 `index.html:422,443-448,460,479,589-590,898,1929,1938`）
   - 调整 `HOLES_Z2` 坐标彻底避开承重柱 `P1`/`P4` 及全部静态碰撞体（建议移至走廊安全空旷中轴如 `[19.2, 0]` 与 `[35.2, 0]`，并写启动/单测几何防重叠校验确保所有刷怪点与柱体/箱体距离 ≥ 1.6m）。
   - 修复 Zone 2 冷却泵两对悬空竖管坐标（上下真实接入泵体与顶管）以及防爆门滑开时门叶穿插门框立柱的问题。
2. **[High] 彻底堵死暂停回血漏洞并修复暂停态叠字**（原定位 `index.html:51-53,74-75,1624,1677-1685,1968,1992,2101`）
   - 在 `tick(dt)` 中于 `state === 'paused'` 时彻底冻结 `TIME += dt` 以及防爆门、粒子、弹壳物理等全部世界更新，阻断“受伤暂停 5 秒白嫖回血”漏洞。
   - `pause()` 时强制重置 `mdx/mdy = 0`、调用 `document.exitPointerLock()`，并隐藏 `#banner`/`#wcard`/`#hint` 且提高 `#menu` 背板不透明度/模糊度，彻底消除暂停态与背景横幅叠字；为 `#banner p` 补齐清晰 `text-shadow` 保证高亮灯管前可读。
3. **[High] 修复无尽模式 `noAO` 内存泄漏与 `bakeEnv` CubeRT 泄漏**（原定位 `index.html:927,1004-1008,1349,1377,1642`）
   - 在无人机对象上记录加入 `noAO` 的旋翼圆盘 Mesh，在 `removeDrone()` 与 `resetGame()` 清理 `bolts` 时成对移出 `noAO`；在 `bakeEnv()` 结束后调用 `rt.dispose()` 释放 256×256 HalfFloat CubeRenderTarget；同时 `resetGame()` 补齐清空 `puffs`/`sparks`/`tracers`/`dynLights`/`hud.feed` 与 `wcardTO`。
4. **[High] 修复 SG-12 霰弹命中音效/闪光漏播与拉泵细节**（原定位 `index.html:1855,1867,1872,1886`）
   - 8 颗弹丸循环改用每枪独立的 `playedHitSfx` / `playedWallSfx` 标记替代 `if (p === 0)` 判定，确保任意弹丸命中即触发受击闪光与 EMP/金属撞击音。
   - 修复 SG-12 拉泵与切枪/换弹的 `setTimeout` 竞态，并支持**单发泵动装填与中途开火打断**。
5. **[High] 修复 KR-4 自爆车自爆读条穿墙、车轮陷地与弱点过宽**（原定位 `index.html:1473-1481,1504-1509,1860`）
   - `prime` 阶段继续执行障碍物碰撞与墙体边界钳位，震动动画改为作用于车身子网格局部偏移而非篡改 `b.pos.y`；收紧背部核心暴击判定（按背面/顶部核心局部坐标判定而非仅靠高度差 > 0.40）；为地面追踪加入简单障碍物侧向绕障 Steering 避免卡箱子。
6. **[Medium] 加固输入降级、静音同步、存档校验、评级与动态分辨率**（原定位 `index.html:970-983,1352,1370,1699-1718,1744-1775,1791,2107`）
   - `plBlocked` 降级模式下点击开火不再重复调用 `lock()` 刷报错条，并在 `mouseleave` 时重置 `lastMX/lastMY` 防止视角突跳。
   - `CFG`/`REC` 读档做严格有限数值与范围 clamp（防损坏存档阻塞启动）；按 `M` 静音同步更新音量滑块 UI；取消生成敌人 `hum` 音频节点的静音跳过判断（改为创建并受主增益控制）。
   - 修复 `endScreen()` `rankFor()` 真实传入本局承伤与模式对应时间基准，防止败局改写通关评级或高分低评级覆写旧高评级。
   - 拆分动态分辨率缩放与阴影贴图销毁（`Q.level` 未变时不销毁重建阴影贴图、不写盘，并支持帧率回稳后分辨率平滑回升与按 `G` 恢复 100%）。

---

## Phase 2：V3 核心架构与玩法升级

1. **模块化与 100% 离线化重构**：
   - 将单体 2,124 行 `index.html` 拆分为清晰的原生 ES 模块目录（`css/style.css`、`js/config.js`、`js/engine.js`、`js/world.js`、`js/entities.js`、`js/weapons.js`、`js/audio.js`、`js/ui.js`、`js/i18n.js`、`js/main.js`），**内置本地 `vendor/` Three.js r170 模块与后处理插件**（优先从本地加载，彻底消除对 `cdn.jsdelivr.net` 的外网依赖，实现 100% 离线启动！可从 `iterations/hamster-colony-v2/vendor/` 或下载 r170 标准 ESM 放入本地 `vendor/`，不得改动其他游戏目录）。
   - 引入 60Hz 固定时间步长物理累加器（含防 spiral-of-death 上限与暂停清零），确保不同刷新率下移动、跳跃、射速与回血计时严格一致。
2. **Zone 2 视觉补齐 + Sector 08 终局 Boss / 战术玩法深化**：
   - 为 Zone 2 涡轮机补充实时投影 SpotLight 与局域光照氛围，消除与 Zone 1 的视觉落差；场景内加入 3–4 个**可引爆红漆冷却剂压力罐**（击爆造成范围冰雾/EMP 震荡）。
   - 在战役第 5 波（或打通东侧 Sector 08 气闸）新增 **重型护盾机甲 Boss（AEGIS-09）**——需先用 SG-12 电磁霰弹破除正面脉冲护盾或绕背打击散热核心，形成两把武器真正的战术闭环。
   - 在无尽模式每清除 2 波提供一次「**3 选 1 战术模组**」（如 EMP 连锁电弧、快速泵动装填、滑铲加速、穿甲弹头），并加入**中英双语（简体中文 / English）实时切换**与响应式 HUD 断点。

---

## Phase 3：强制自测与交付门禁（必须全部执行并实证）

1. **静态与单元验证**：
   - 对所有 `.js`/`.mjs` 执行 `node --check` 零报错。
   - 新增 `test/verify.mjs`（可在 Node 中运行），断言：① 全部刷怪点与柱体/掩体/墙体零空间重叠；② `rankFor` / `CFG` 损坏存档校验健壮性；③ 固定步长累加器与暂停态时间冻结断言；④ 中英 i18n 词典键位 100% 对齐。
2. **独立端口实机浏览器回归（端口 `3501`）**：
   - 使用 Playwright + Chrome 启动 `iterations/sublevel-07-fps-repro-v2/`，实测验证：
     - 离线/本地零外部请求（`externalRequests === 0`）、零 `console.error`、零 `console.warn`、零 `pageerror`、零 `404`、FPS ≥ 55；
     - 实测切枪 `1`/`2`、SG-12 单发装填与开火打断、暂停 6 秒后回血未提前触发、暂停态截图无叠字、中英切换正常、重开局 `noAO.length` 无增长。
3. **标准化交付回执**：完成后请按以下格式输出回执以便总控复审：
   - Phase 1 每项修复对应的 `文件:行号`；
   - Phase 2 新增模块与特性清单；
   - `node test/verify.mjs` 与 Playwright 实测数据（FPS、Error/Warn/404、外部请求数、内存数组检查结果）。
