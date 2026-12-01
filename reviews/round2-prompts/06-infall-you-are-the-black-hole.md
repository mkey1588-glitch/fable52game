# 06. INFALL — you are the black hole (`infall-you-are-the-black-hole-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/infall-you-are-the-black-hole-v2`
- **架构形态**：`single_html` | **分类**：`action` | **存档命名空间**：`infall.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 61 FPS · 5,018 行 / 2518.5 KB
- **核心代码诊断**：项目共 15 个本地文件（总计 2,578,922 字节、5,018 行，未混淆），核心逻辑与内联 Three.js r187 均集成于 741.9KB 的 index.html，辅以 9 张行星 .webp 贴图与本地 STIX Two Text 字体。渲染管线由后处理类 il 驱动：采用 rtBack/rtScene（含 DepthTexture）与分帧更新的 envRT 环境立方体贴图，在片段着色器 A2 中执行史瓦西光线弯曲积分、diskShade() 吸积盘多普勒束聚与黑体辐射着色及 segHit() 深度二分遮挡判定，并串联 6 级降/升采样 Bloom（P2/I2）与 ACES 色调映射（L2）。
- **V1 已知痛点**：manifest.status 为 partial_assets（1 处外部引用返回非 200），且 index.html 头部引用了 guscastillo.com 与 gus-pulse.vercel.app 外链遥测脚本，离线环境存在外链冗余。；全量 Three.js 与 5,000 余行代码耦合在单份 index.html 中，且 toggleList()/update() 等处使用了 8 次 innerHTML 拼接 DOM，不利于长期模块化维护。；UI 仅暴露基础开关而未提供引力透镜采样步数（uSteps）或闪烁减弱选项，仅能通过 URL 参数 ?low=1 或 ?nolens 调整画质。

## P0 稳定性、离线化、中文适配与基线修复
1. Strip all external scripts/beacons (guscastillo.com/id.js, gus-pulse.vercel.app) and inspect/fix any missing relative asset refs for 0 external requests and 0 local 404s.
2. Add document.visibilitychange pause + audio suspend when tab loses focus.
3. Expose Gravitational Lensing Quality ('uSteps' High/Med/Low) and Reduced-Flash accessibility toggles directly inside the pause/settings UI instead of hidden URL query params.
4. Replace the 8 innerHTML DOM splices with safe DOM updates and add an EN / 中文 bilingual toggle covering cosmic object names, eat feed, menus, and milestones.

## P1 核心玩法/工具深度升级
1. Add a Nearest-Edible Mass Gravitational Compass arrow on the HUD pointing toward growable targets when the player reaches sparse stellar/galactic scales.
2. Add a Cosmic Scale Speedrun Timer with tier split times and persistent personal bests in localStorage ('infall.v2.splits').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 15 个文件)
- `favicon.svg` (0.4 KB)
- `fonts/stix-two-text-latin-400-italic.woff2` (17.8 KB)
- `fonts/stix-two-text-latin-400-normal.woff2` (16.4 KB)
- `fonts/stix-two-text-latin-600-normal.woff2` (16.7 KB)
- `index.html` (741.9 KB)
- `manifest.webmanifest` (0.2 KB)
- `tex/earth-2k.webp` (170.1 KB)
- `tex/earth-night.webp` (54.9 KB)
- `tex/earth-patch.webp` (386.8 KB)
- `tex/earth.webp` (566.0 KB)
- `tex/jupiter.webp` (38.0 KB)
- `tex/mars.webp` (160.2 KB)
- `tex/moon.webp` (275.9 KB)
- `tex/neptune.webp` (36.4 KB)
- `tex/saturn.webp` (37.0 KB)