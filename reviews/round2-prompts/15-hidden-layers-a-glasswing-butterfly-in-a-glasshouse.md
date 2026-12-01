# 15. Hidden Layers: a glasswing butterfly in a glasshouse (`hidden-layers-a-glasswing-butterfly-in-a-glasshouse-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/hidden-layers-a-glasswing-butterfly-in-a-glasshouse-v2`
- **架构形态**：`vite_assets` | **分类**：`world3d` | **存档命名空间**：`hiddenlayers.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 38 FPS · 14,736 行 / 2073.6 KB
- **核心代码诊断**：项目共 31 个文件（约 2.07 MB、14,736 行），由 Vite 拆分为核心调度 `assets/index-BKHgp9l7.js`（4,680 行）、蝴蝶程序化生成与着色模块 `butterfly-BiMebKa3.js`（1,071 行）、轨道摄影 `shots-CxMNW-ee.js` 及六大世界分包（`conservatory`、`latent`、`corpus`、`descent`、`loom`、`mirror`）。零外部模型与位图贴图：透翅蝶翅膀通过多段样条轮廓、叶脉距离场与离屏图集 `mt()` 烘焙，配合 `bfWingLocal`/`bfPigmentBand` 着色器还原半透明膜、橙黑鳞片边缘与翅脉光学散射，并独创 3-tap 运动模糊射线投影阴影 `bfShadow`；温室植物（龟背竹、蕨类、棕榈、兰花等）与 6,800+ 根胸毛亦全部数学构建。内置自适应分辨率缩放控制器 `_adaptResolution` 与多总线 Web Audio 合成器。
- **V1 已知痛点**：镜像状态显示 `partial_assets`（8 个非关键外围/分享卡片资源未拉取），且复杂玻璃雾化与全屏多通道后处理在本地实测下帧率为 38 fps，对集成显卡有一定压力；静态指标 `touch=false` 与 `resize=false` 提示触屏手势支持相对薄弱（虽核心调度监听了 `resize` 与 `coarse` 指针，但整体飞行操控仍以桌面滚轮与键鼠为核心）

## P0 稳定性、离线化、中文适配与基线修复
1. Ensure relative ./ asset paths in index.html cleanly match mirrored files and eliminate broken manifest/meta/icon 404s by creating tiny valid local fallback stubs if missing.
2. Add a modular v2/companion.js supplying a Glasshouse Quality Scaler (Low / Med / High pixelRatio & blur load control lifting 38->60 FPS), document.visibilitychange audio/frame guard, smooth touch vertical glide bar for mobile, and EN / 中文 poetic layer captions.

## P1 核心玩法/工具深度升级
1. In v2/companion.js, add a 01-06 Layer Quick-Navigator & Specimen Field Note drawer allowing visitors to inspect botanical/optical lore and jump between unlocked conservatory tiers.
2. Add a HUD-Free Conservatory Specimen Photo Card PNG Export.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 31 个文件)
- `apple-touch-icon.png` (4.7 KB)
- `assets/butterfly-BiMebKa3.js` (92.2 KB)
- `assets/conservatory-D_cYOlLi.js` (198.0 KB)
- `assets/corpus-CLVnLDon.js` (132.6 KB)
- `assets/descent-DNC2ItLo.js` (119.5 KB)
- `assets/geist-cyrillic-ext-wght-normal-DjL33-gN.woff2` (7.2 KB)
- `assets/geist-cyrillic-wght-normal-BEAKL7Jp.woff2` (14.7 KB)
- `assets/geist-latin-ext-wght-normal-DC-KSUi6.woff2` (16.1 KB)
- `assets/geist-latin-wght-normal-BgDaEnEv.woff2` (28.7 KB)
- `assets/geist-mono-cyrillic-ext-wght-normal-X_5orZeX.woff2` (6.0 KB)
- `assets/geist-mono-cyrillic-wght-normal-DiZS0aHC.woff2` (12.6 KB)
- `assets/geist-mono-latin-ext-wght-normal-Bwz-egvJ.woff2` (14.4 KB)
- `assets/geist-mono-latin-wght-normal-XN7g48iV.woff2` (22.6 KB)
- `assets/geist-mono-symbols2-wght-normal-CO5SzqOn.woff2` (5.7 KB)
- `assets/geist-mono-vietnamese-wght-normal-DadHysG0.woff2` (7.5 KB)
- `assets/geist-vietnamese-wght-normal-6IgcOCM7.woff2` (7.8 KB)
- `assets/index-2IyLJIsH.css` (26.6 KB)
- `assets/index-BKHgp9l7.js` (826.7 KB)
- `assets/latent-EHqXBUzR.js` (102.5 KB)
- `assets/loom-P3G-7q_H.js` (79.7 KB)
- `assets/mirror-Dyte8QrP.js` (114.3 KB)
- `assets/newsreader-latin-ext-wght-italic-DFS986qL.woff2` (38.8 KB)
- `assets/newsreader-latin-ext-wght-normal-C-3rgBeH.woff2` (35.4 KB)
- `assets/newsreader-latin-wght-italic-Bxi8ein9.woff2` (63.0 KB)
- `assets/newsreader-latin-wght-normal-CCVVNp6i.woff2` (56.7 KB)