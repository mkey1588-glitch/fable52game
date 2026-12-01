# 05. LANTERNFALL (`lanternfall-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/lanternfall-v2`
- **架构形态**：`single_html` | **分类**：`action` | **存档命名空间**：`lanternfall.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 47 FPS · 3,834 行 / 4732.2 KB
- **核心代码诊断**：整部作品打包于单个可读的 `index.html`（4,732.2 KB、3,834 行，`isMinified: false`），内部分模块清晰标注（`util`、`kit`、`humanoid rig`、`heroes`、`monsters`、`animation`、`world`、`render pipeline`、`effects`、`game data`、`game logic`、`interface`、`audio`、`main`）。角色与怪物全部由自定义 `Geo` 放样几何与 CPU 蒙皮 `Figure` 骨骼驱动（`HumanAnim`、`QuadAnim`、`WispAnim`，自带 IK 与步态平稳度统计工具 `LF.ikReport`/`LF.gaitReport`/`LF.rootReport`）；渲染管线（`LF.gfx`）使用 MSAA 半浮点离屏缓冲 `rtScene`，经 `mFog`（8 采样 AO + 指数高度雾 + 4 光源解析点光散射）、4 级 `mDown` 降采样泛光至 `mFinal`（22 采样景深 + AgX 色调映射 + 冷暖分离调色）输出。逻辑层（`LF.game`）严格运行在 `DT = 1/60` 固定步长累加器上并支持切屏追赶模拟（`catchUp`）；音频层（`LF.audio`）零振荡器，全部采用内嵌 157 段真实录音采样（`LF.SFX`）与两首内嵌 OGG 音轨（`MUSIC_B64`）。
- **V1 已知痛点**：将 157 段音频采样与 2 首 OGG 曲目全部以 Base64 内嵌在单文件 HTML 中，导致首包体积膨胀至约 4.73 MB，在弱网环境下首次加载会有一定等待开销。；由于采用高规格 HalfFloat MSAA 与多 Pass 全屏着色器，虽已配置 `cap = 2.1e6` 总像素上限保护，但在开启高倍速或软件渲染时帧率会降至约 47 FPS，缺少显式的图形画质（如关闭景深/降低 MSAA）调节入口。

## P0 稳定性、离线化、中文适配与基线修复
1. Add document.visibilitychange auto-pause + Web Audio suspend/resume and input clearing when hidden.
2. Add a 3-tier Graphics Quality Preset ('High HDR' / 'Balanced' / 'Performance' disabling heavy post/volumetric resolution scaling) in the top HUD/menu so 47 FPS systems easily lock 60 FPS.
3. Add EN / 中文 bilingual switcher translating stage headers, the 4 hero classes (Warden/Reaver/Fletcher/Lamplighter), controls, skills, and relics.

## P1 核心玩法/工具深度升级
1. Add an inter-stage Campfire 3-Pick-1 Relic / Blessing draft between stages modifying squad fire/flare/stamina/crit stats.
2. Add a Tactical Squad Formation toggle ('Wedge 楔形' / 'Circle 护卫圈' / 'Spread 散开') plus a persistent Run Chronicle & Best Depth record in localStorage ('lanternfall.v2.records').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (4732.2 KB)