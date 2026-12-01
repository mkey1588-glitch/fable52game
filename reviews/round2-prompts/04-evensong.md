# 04. Evensong (`evensong-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/evensong-v2`
- **架构形态**：`clean_modular_js` | **分类**：`action` | **存档命名空间**：`evensong.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 61 FPS · 117,004 行 / 85700.6 KB
- **核心代码诊断**：高度工业化的模块化架构（301 个文件、85.7MB），通过 `Bus` 事件总线串联核心模块：`core/loop.js` 提供 `DT = 1/60` 固定逻辑步长与帧间插值 `alpha`（`step(dt)` + `frame(dt, alpha)`），支持顿帧 `hitStop()` 与慢动作 `slow()`；`gfx/renderer.js` 实现自定义 HDR 半浮点多采样渲染管线（`QUALITY` / `PHONE` 质量档位与动态降级阶梯 `_ladder()`），串联环境光遮蔽、体积光柱（shafts）、多级泛光与色调映射；`gfx/water.js` 结合平面镜像反射（`Mirror`）、GPU 波纹模拟场（`Ripples`）与 7 厘米积水表面着色器，监听脚步/翻滚/剑刃拖水自动触发水花；`chars/combat.js` 基于分段线段胶囊扫描（`segSeg`）实现精准挥剑与石柱弹刀（`bladeStopped`）；`audio/audio.js` 以 48kHz Opus 无损解码、24 世音+3 UI 声道池、大教堂卷积混响（`naveImpulse`）、动态人声闪避（`VOICE_DUCK`）与动态压缩器实现无缝音乐切片衔接。
- **V1 已知痛点**：首屏资源体量较大（301 个文件约 85.7MB，含大量高精度 `.webp` 法线/ORM 贴图与 48kHz 音频），弱网环境下首次加载耗时较长。；为实现“不可失败（CANT LOSE）”体验而设计的战败救援循环（`rescue.js`）虽降低挫败感，但对追求高惩罚紧张感的传统魂系硬核玩家而言，缺少可选的“经典死亡重置”模式。

## P0 稳定性、离线化、中文适配与基线修复
1. Add document.visibilitychange listener to pause simulation loop + AudioContext.suspend() when backgrounded, avoiding elapsed time / stamina drift.
2. Add an explicit loading progress indicator on the boot screen during asset decode/shader warmup plus a Challenge Mode toggle ('Pilgrim (Rescue)' vs 'Hardcore (Classic Death Reset)') saved in evensong.v2.
3. Add an accessible EN / 中文 UI & subtitle toggle in pause/title menu covering menus, combat hints, bosses, and narrative subtitles.

## P1 核心玩法/工具深度升级
1. Add a Boss Trial / Modifier Mode (e.g., Double Parry Window Practice, No-Rescue Duel, Accelerated Aggression) accessible after or alongside the main bout.
2. Add a Post-Battle Telemetry Debrief & S/A/B/C Rank screen (clear time, hits taken, parries landed, rescue count) persisted in localStorage ('evensong.v2.stats').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 301 个文件)
- `__origin__/https:/evensong-phi.vercel.app/19c652f1-2aab-40f4-bf59-fe7442845fb8` (393.5 KB)
- `__origin__/https:/evensong-phi.vercel.app/2ff52e89-ca4f-4034-9d20-1c01812dd09d` (1271.0 KB)
- `__origin__/https:/evensong-phi.vercel.app/3fb614af-461e-4ffb-9824-737bcfbbff2a` (0.4 KB)
- `__origin__/https:/evensong-phi.vercel.app/4e32f6a7-d53a-460c-a7ba-71a4c87c3103` (6.8 KB)
- `__origin__/https:/evensong-phi.vercel.app/74d7f2aa-c7c3-4589-a4fd-bf21439fce31` (1778.9 KB)
- `__origin__/https:/evensong-phi.vercel.app/86f0418d-af9d-40cd-8136-69d7257f1b88` (786.6 KB)
- `__origin__/https:/evensong-phi.vercel.app/8b145b24-d98f-4be6-9dc0-9961f2c58ec6` (3.9 KB)
- `__origin__/https:/evensong-phi.vercel.app/916a2e4f-4bfc-42a1-a8e6-6730500589dc` (809.3 KB)
- `__origin__/https:/evensong-phi.vercel.app/9c06b88a-ba76-4e62-8756-628ee5bdf753` (0.3 KB)
- `__origin__/https:/evensong-phi.vercel.app/b4023dcc-09be-4907-8159-234781363fcc` (24.6 KB)
- `__origin__/https:/evensong-phi.vercel.app/b9b780a7-8d74-487b-9273-912b9bb55294` (179.4 KB)
- `__origin__/https:/evensong-phi.vercel.app/ddac4636-3e58-4db6-b91e-0995a3a763b2` (14.0 KB)
- `apple-touch-icon.png` (22.9 KB)
- `assets/art/textures/dark_oak.webp` (275.4 KB)
- `assets/art/textures/dark_oak_n.webp` (367.6 KB)
- `assets/art/textures/dark_oak_orm.webp` (457.2 KB)
- `assets/art/textures/flagstones.webp` (630.6 KB)
- `assets/art/textures/flagstones_n.webp` (1377.0 KB)
- `assets/art/textures/flagstones_orm.webp` (403.9 KB)
- `assets/art/textures/floor_inlay.webp` (1027.0 KB)
- `assets/art/textures/limestone_ashlar.webp` (1345.2 KB)
- `assets/art/textures/limestone_ashlar_n.webp` (1708.8 KB)
- `assets/art/textures/limestone_ashlar_orm.webp` (488.0 KB)
- `assets/art/textures/limestone_plain.webp` (323.0 KB)
- `assets/art/textures/limestone_plain_n.webp` (515.5 KB)