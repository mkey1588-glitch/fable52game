# 19. Liquid Labyrinth (`liquid-labyrinth-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/liquid-labyrinth-v2`
- **架构形态**：`vite_assets` | **分类**：`puzzle` | **存档命名空间**：`liquidlab.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 61 FPS · 4,497 行 / 633.3 KB
- **核心代码诊断**：Vite 构建包共 6 个文件（648,504 字节，其中主脚本 `assets/index-Sj6uXun5.js` 含 4,484 行未高度压缩源码）。采用双 WebGL 渲染器分层叠加架构：`#bg` 画布驱动动态低多边形三角背景与悬浮晶体（`Wl`），`#c` 主画布承载 3D 迷宫。核心类职责高度凝聚：`Ll()` 基于确定性哈希 PRNG（`jl`/`Ml`）在立方体、球体、菱形（`Il`）拓扑中生成迷宫并做 BFS 最短路径求解；`Yl` 用自定义 GLSL 着色器实现液滴形变与菲涅尔高光（同时提供体素点阵 `dot` 模式）；`ru` 渲染透明玻璃外壳与液体近距离高亮内墙（`wallMat`）；`uu`、`Kl`、`Zl`、`au` 分别管理轨迹、指引点、出口箭头与粒子；`Cl` 合成 Web Audio 音效；`Ld`/`Rd` 提供完整回放进度条。
- **V1 已知痛点**：主循环 `$d` 虽有 `Math.min(.05, (e - Jd)/1e3)` 时间钳位（静态指标正则未识别压缩变量写法），但缺少 `visibilitychange` 失焦暂停逻辑，切走标签页后竞速计时器 `ed` 仍持续累加。；声音开关隐藏在左侧 `DISPLAY` 抽屉内（`hasMuteToggle` 主 HUD 无一键静音），不方便桌面玩家快速静音；同时在 `11×11×11` 与 `13×13×13` 的 Normal 无指引模式下，旋转三维滚转轴（`Shift+Drag` 或 `Q/E`）的上手门槛对新手偏陡。

## P0 稳定性、离线化、中文适配与基线修复
1. Ensure all local asset links in index.html use relative ./ paths (zero 404s / zero external requests) and keep the core Three.js cube & BFS engine functioning smoothly.
2. Add a modular v2/companion.js (with minimal verified visibilitychange hook if safe or document-hidden timer freeze / mute pause) supplying: Top-Bar 1-Click Mute & Pause button, interactive Roll-Axis Onboarding Overlay (Q/E & Shift+Drag / Touch arrows), and EN / 中文 HUD localization.

## P1 核心玩法/工具深度升级
1. In v2/companion.js, add a Daily Cube Seed & Par-Move Medal Tracker (Gold/Silver/Bronze medal based on recorded moves/time saved in liquidlab.v2.records) plus optional Touch Rotate D-Pad for mobile players.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 6 个文件)
- `assets/index-DqJ3yy5c.css` (11.4 KB)
- `assets/index-Sj6uXun5.js` (567.2 KB)
- `assets/outfit-latin-ext-wght-normal-DdQaqQDo.woff2` (14.5 KB)
- `assets/outfit-latin-wght-normal-Bc-8i84L.woff2` (31.5 KB)
- `favicon.svg` (0.3 KB)
- `index.html` (8.5 KB)