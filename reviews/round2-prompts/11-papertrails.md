# 11. Papertrails (`papertrails-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/papertrails-v2`
- **架构形态**：`vite_assets` | **分类**：`explore` | **存档命名空间**：`papertrails.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 53 FPS · 5,698 行 / 20250.3 KB
- **核心代码诊断**：共包含 21 个文件（总计约 20.25 MB），核心逻辑打包为 Vite 产物 assets/index-D1PC4J-z.js（1,026.3 KB，5,665 行），配合 models/tiles.glb（6.0 MB）、models/traveller.glb（83 KB）及纸张法线/纤维/木桌纹理与艺术图集。采用 Wave Function Collapse（WFC）生成包含 Heartland、Desert、Snow、Blossom、Pinewood 五大生物群系的无尽立体书世界；核心模块涵盖子步进弹簧铰链折叠与风摆物理（T(e) 与 applyWind）、多通道自定义后处理管线 ly（Screen-Space AO、Tile 散景景深 gather/fill、Bloom 与光溢 spill、ACES 色调映射、胶片颗粒、色散、边缘轮廓与草地偏色抑制）、实时烘焙 2048px 手绘地图册 Xx，以及纯代码合成的 Web Audio 音效与钢琴配乐引擎（Vy/By/ab/Xy）。（注：因代码经过打包压缩，静态分析未检出内置的 Web Audio 与源码末行 window.addEventListener('resize', D) 逻辑。）
- **V1 已知痛点**：总资源体积高达 20.25 MB（其中 models/tiles.glb 占 6.0 MB，animals.png 占 4.5 MB，atlas.webp 占 2.8 MB），首次加载耗时较长，且抓取清单显示 7 处冗余相对路径引用在静态分析时曾返回 404（运行时被正确路径的 19 个资源兜底）。；默认 high 画质开启全套 AO + 多遍 Bokeh 景深 + Bloom 后处理，在 1280x720 桌面无头环境中仅跑出 53 FPS，缺少激进的动态分辨率或自动降级策略，中低端移动设备帧率承压。；index.html 将 html/body 及 canvas#atlas 设为 cursor: none 且仅在底部提供纯键盘操作提示（Tab/N/M/V），手机与平板用户缺少直观的触控快捷键图标。

## P0 稳定性、离线化、中文适配与基线修复
1. Restore a crisp visible cursor (override global cursor:none with a subtle custom origami/pointer cursor toggle) and add a modular v2/companion.js touch/quick-action dock (Map, Day/Night, Music, Camera, Mute) so phone/tablet & mouse users do not rely solely on hidden keyboard shortcuts.
2. Add a Quality/60FPS pixelRatio & post-FX scaler, document.visibilitychange pause guard, and clean up the 7 broken texture path aliases if inspectable or intercept gracefully for zero 404 warnings.
3. Add an EN / 中文 bilingual UI dock & biome guide overlay saved in papertrails.v2.lang.

## P1 核心玩法/工具深度升级
1. In v2/companion.js, add an Origami Biome Field Journal & Discovery Tracker logging visited biomes/landmarks/time-of-day milestones in papertrails.v2.
2. Add a 1-Click Folded Pop-Up Postcard PNG Export button capturing the canvas with an optional paper border stamp.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 21 个文件)
- `assets/index-D1PC4J-z.js` (1026.3 KB)
- `index.html` (2.5 KB)
- `models/assets_meta.json` (102.8 KB)
- `models/tiles.glb` (6003.1 KB)
- `models/traveller.glb` (83.0 KB)
- `textures/art/animals.json` (6.7 KB)
- `textures/art/animals.png` (4511.1 KB)
- `textures/art/atlas.json` (156.9 KB)
- `textures/art/atlas.webp` (2846.9 KB)
- `textures/art/game_icons.json` (2.3 KB)
- `textures/art/game_icons.png` (1139.9 KB)
- `textures/manifest.json` (7.5 KB)
- `textures/paper/blue_noise.png` (48.2 KB)
- `textures/paper/card_albedo.png` (652.0 KB)
- `textures/paper/card_normal.jpg` (640.9 KB)
- `textures/paper/edge_strip.png` (172.1 KB)
- `textures/paper/page_albedo.png` (603.9 KB)
- `textures/paper/page_normal.jpg` (625.6 KB)
- `textures/paper/paper_rough.png` (35.8 KB)
- `textures/paper/print_atlas.png` (1507.4 KB)
- `textures/paper/table_wood.jpg` (75.3 KB)