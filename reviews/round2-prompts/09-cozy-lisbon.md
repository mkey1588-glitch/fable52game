# 09. Cozy Lisbon (`cozy-lisbon-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/cozy-lisbon-v2`
- **架构形态**：`vite_assets` | **分类**：`racing` | **存档命名空间**：`cozylisbon.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 27 FPS · 5,174 行 / 1098.7 KB
- **核心代码诊断**：项目共 12 个文件（`index.html` 6.5 KB、`assets/index-BYpiA--F.js` 807.8 KB / 5,076 行、样式 `index-Do1JnShh.css` 26.8 KB 及本土风格字体 `Caprasimo`、`Shantell Sans`）。核心渲染管线 `Iu` 基于 WebGL 2 多渲染目标（MRT `gbuf`：同时输出颜色 `tColor` 与法线/深度 `tGeo`）实现屏幕空间钢笔墨线描边（`inkU`）、双通道 Bloom（`bloomA`/`bloomB`）、2048px 阴影贴图（`shadowRT`）与穿云淡出效果（`uFade`）；地理系统涵盖两万八千余栋红瓦屋顶、松树与 45+ 真实地标；音频子系统 `oh`/`ah`/`th` 纯手工通过 Web Audio API 合成发动机、风声、擦水声、海鸥、教堂钟声与 4 套风格迥异的里斯本电台。
- **V1 已知痛点**：图形管线像素填充压力较高：WebGL 2 MRT 双通道渲染 + 屏幕空间描边 + 2048px 阴影 + Bloom 在集成显卡或无头软件光栅化模式下负荷较重，即便触发自适应降采样仍可能掉至 30 FPS 以下。；部分细节仍有打磨空间：`01_initial.png` 中加载遮罩与葡式蓝白瓷砖底纹叠加导致标题页文字偏淡；核心业务逻辑全部打包在单一 807 KB JS 文件中（另有少量 `innerHTML` 模板拼接），未单独拆分地理数据与音频引擎。

## P0 稳定性、离线化、中文适配与基线修复
1. Keep all existing root assets working offline via relative ./ paths (no external CDN leaks), and add a clean high-contrast paper backing card under the loading/title overlay so buttons read crisply over the blue azulejo tile backdrop.
2. Create a modular v2/companion.js imported from index.html providing: Performance/60FPS Scaler (capping canvas pixelRatio/backing store resolution so integrated GPUs rise from 27 to 50+ FPS), document.visibilitychange auto-pause/audio mute guard, and EN / 中文 bilingual HUD overlay.

## P1 核心玩法/工具深度升级
1. In v2/companion.js, add a Lisbon Landmark Passport & Sightseeing Checklist (25 de Abril Bridge, Belem Tower, Alfama, Cristo Rei, etc.) with Quick-Teleport / Camera Angle presets or guided bearing compass and visited persistence in cozylisbon.v2.
2. Add a 1-Click Lisbon Postcard PNG Export button (capturing the WebGL canvas with optional minimalist vintage stamp frame).

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 12 个文件)
- `assets/caprasimo-latin-400-normal-CPOhBPz8.woff` (24.0 KB)
- `assets/caprasimo-latin-400-normal-u3avbpQ7.woff2` (20.4 KB)
- `assets/index-BYpiA--F.js` (807.8 KB)
- `assets/index-Do1JnShh.css` (26.8 KB)
- `assets/shantell-sans-cyrillic-ext-wght-normal-C5IA4B3w.woff2` (30.0 KB)
- `assets/shantell-sans-cyrillic-wght-normal-C3g4RRlc.woff2` (57.3 KB)
- `assets/shantell-sans-latin-ext-wght-normal-CkCuiz5d.woff2` (36.3 KB)
- `assets/shantell-sans-latin-wght-normal-B8jqu5lV.woff2` (77.4 KB)
- `assets/shantell-sans-vietnamese-wght-normal-0TYE14Fi.woff2` (11.2 KB)
- `favicon.svg` (0.4 KB)
- `index.html` (6.5 KB)
- `manifest.webmanifest` (0.4 KB)