# 16. The Last Good Pelican (`the-last-good-pelican-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/the-last-good-pelican-v2`
- **架构形态**：`clean_modular_js` | **分类**：`animation` | **存档命名空间**：`pelican.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 61 FPS · 20,599 行 / 1887.6 KB
- **核心代码诊断**：本地完整镜像共 25 个文件（静态分析统计 1,932,902 字节、20,599 行源码），通过 tools/build.mjs 将 src/00-core.js 至 src/90-player.js 按序拼接为可离线运行的单文件 index.html（614.1 KB，与 pelican.html 一致）。核心渲染采用纯时间函数 PEL.render(ctx, t)（60 FPS、人物一拍二 TWOS=12），00-core.js 与 18-paintkit.js 提供确定性哈希噪声（h1/h2/rng/fbm2）、纸张纹理与铅笔水粉笔刷；05-stage.js 统一维护 18 个分镜（PEL.CUTS / PEL.SHOTS）、剧情节拍 PEL.T 与单车运动学 PEL.ride（WR=0.33、GEAR=2.1）；50-sound.js 纯用 Web Audio API 实时合成 D 大调配乐与海浪、钟声、刹车等拟音并严格对齐 PEL.T；90-player.js 负责 DPR 上限钳制（clamp 至 2）、基于渲染耗时的自适应分辨率降档 maxK 与音频时钟主同步 filmTime()。
- **V1 已知痛点**：静态分析指标检测到 hasWebSocket=true 实为审查截图脚本 tools/shoot.mjs 连接 Chrome CDP 的误报；但正片播放器 90-player.js 确实缺少 visibilitychange 切后台自动暂停机制（hasVisibilityPause=false）与触屏手势支持（hasTouchSupport=false）。；由于画面由音频时钟驱动且 PEL.render 为无状态纯时间函数，未实现基于 deltaTime 的慢帧钳制（hasDeltaClamp=false）；低性能设备在复杂多图层水粉合成阶段仅靠 maxK 步进降档可能出现短暂掉帧。

## P0 稳定性、离线化、中文适配与基线修复
1. Inspect tools/ and src/ to ensure all edits in src/ rebuild/sync cleanly into both index.html and pelican.html so http://127.0.0.1:3452/iterations/the-last-good-pelican-v2/ directly runs V2.
2. Add document.visibilitychange auto-pause + Web Audio suspend in src/90-player.js so background tabs pause playback cleanly.
3. Add an auto-hiding touch-friendly Cinema Transport Bar (Play/Pause, Scrub Timeline, Mute, Loop, Speed, Fullscreen) and EN / 中文 bilingual subtitle & title card toggle.

## P1 核心玩法/工具深度升级
1. Add an 18-Shot Chapter Strip Jumper & Storyboard Shot Inspector panel (displaying current shot title, timestamp, and procedural paint/rig layer breakdown).
2. Add a 1-Click Painted Cel Frame PNG Snapshot Export button.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 25 个文件)
- `.gitignore` (0.0 KB)
- `LICENSE` (1.0 KB)
- `README.md` (4.2 KB)
- `docs/CONTRACT.md` (19.4 KB)
- `index.html` (614.1 KB)
- `pelican.html` (614.1 KB)
- `src/00-core.js` (35.6 KB)
- `src/05-stage.js` (6.5 KB)
- `src/06-staging.js` (11.3 KB)
- `src/10-rig.js` (54.3 KB)
- `src/18-paintkit.js` (11.2 KB)
- `src/20-bg-a.js` (96.6 KB)
- `src/22-bg-b.js` (68.2 KB)
- `src/30-act-hero.js` (27.7 KB)
- `src/31-act-hero-b.js` (65.5 KB)
- `src/32-act-misfits.js` (61.0 KB)
- `src/35-fx.js` (92.2 KB)
- `src/40-shots.js` (17.0 KB)
- `src/50-sound.js` (58.5 KB)
- `src/90-player.js` (7.5 KB)
- `tools/audit.sh` (1.3 KB)
- `tools/build.mjs` (2.3 KB)
- `tools/critic-pack.sh` (3.0 KB)
- `tools/shoot.mjs` (11.0 KB)
- `tools/sndcheck.py` (4.1 KB)