# 13. Cinderwatch: a tower defense in a single HTML file (`cinderwatch-a-tower-defense-in-a-single-html-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/cinderwatch-a-tower-defense-in-a-single-html-v2`
- **架构形态**：`single_html` | **分类**：`strategy` | **存档命名空间**：`cinderwatch.v2.`
- **V1 评测基线**：综合 **8.5/10** · Chrome 33 FPS · 5,634 行 / 1084.7 KB
- **核心代码诊断**：整部作品以单一未压缩 `index.html`（1084.7 KB、5,634 行）自洽交付，基于 Three.js `WebGLRenderer` 与 `OrthographicCamera` 构建 3D 等距棋盘。核心采用高度工程化的自定义合批架构（`Soup` 顶点批处理、`SpriteBatch`、`SegBatch`、`DecalBatch`）和程序化 11 层细节纹理图集（`makeDetailTextures()`）；渲染管线包含 `PCFShadowMap` 实时阴影与两段全屏后处理（`M.atmo` 实现 10 采样深度屏幕空间环境光遮蔽、动态高度雾与点光源散射，`M.dof` 实现 40 采样散景景深）。玩法逻辑涵盖 `buildBoard()` 地形与路线生成、4 类防御塔（`archer`、`bombard`、`spire`、`guard`）、`shatter()` 物理碎裂粒子、Web Audio 合成音效与 `aiThink()` 自动布防指挥官。
- **V1 已知痛点**：40 采样 `M.dof` 景深、10 采样 `M.atmo` AO 加上实时阴影在无硬件加速或软件渲染环境下 GPU 负担较重，实测帧率降至 33 FPS；且 `step(rdt)` 在倍速模式下仅循环执行可变步长而非严格固定步长累加器，高倍速时物理/弹道步进精度会随帧率波动。；全量逻辑与着色器耦合在 5,634 行单一 IIFE 闭包中（虽源码可读），后期若扩展更多地形生态与联机排行榜会受限于单文件可维护性。

## P0 稳定性、离线化、中文适配与基线修复
1. Add an in-HUD Post-Processing Quality toggle allowing players to disable/reduce the 40-tap M.dof depth-of-field and 10-tap M.atmo atmospheric passes, boosting FPS from 33 to 55-60 FPS cleanly.
2. Convert step(rdt) speed multiplier loop into a deterministic 60Hz fixed-timestep accumulator (FIXED_DT = 1/60) across 1x / 2x / 3x speeds.
3. Add document.visibilitychange auto-pause + Web Audio suspend/resume, and an EN / 中文 bilingual switcher covering HUD, towers, commander banners, and waves.

## P1 核心玩法/工具深度升级
1. Add interactive Tower Build Range Preview Ring + Target Priority selector ('First' / 'Strongest' / 'Lowest HP') when inspecting/commanding towers.
2. Add a collapsible Live Tower DPS / Kills Telemetry Drawer plus persistent Best Wave & Frostfall Victory records in localStorage ('cinderwatch.v2.records').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (1084.7 KB)