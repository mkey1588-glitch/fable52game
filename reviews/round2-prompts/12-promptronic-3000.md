# 12. Promptronic 3000 (`promptronic-3000-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/promptronic-3000-v2`
- **架构形态**：`vite_assets` | **分类**：`tools` | **存档命名空间**：`promptronic.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 62 FPS · 22,447 行 / 3126.2 KB
- **核心代码诊断**：项目包含 203 个文件（3,201,205 B，22,447 行未压缩模块源码），基于 Vite 构建，入口 `index.html` 加载 `assets/index-HzGtoJ_5.js` 与 `assets/index-CHWlmNs8.css`，并配备 `api/modules` 及数十个独立合成器模块（如 `808-B8Kt58Zj.js`、`clock-CtgS2Y3g.js`、`adsr-Wn1KzCxK.js`、`additive-D02dlW3N.js` 等）。每个模块遵循标准声明式契约（`id`、`inputs`/`outputs`、`params` 含 `exp`/线性映射、`init(sr)`、`tick(i, o, p, s)` 每采样 DSP 计算与 `looks.svga` Canvas 2D 面板绘制），并支持通过 `rt()` 与 `hn()` 校验并动态加载 Agent 生成的新模块。
- **V1 已知痛点**：静态分析显示 `disposeCount: 0`，长时间高频添加/删除大量自定义模块时缺少显式的 Canvas 与音频节点清理跟踪。；`rt()` 通过 `new Function(t)()` 动态执行模块源码（触发静态检测 `eval: true`），若未来接入公开社区分享模块需加强沙箱隔离。；Agent MCP 工坊面板在无本地后端服务（WebSocket/MCP 桥接）的纯静态镜像下无法联网生成新模块。

## P0 稳定性、离线化、中文适配与基线修复
1. Build a modular v2/companion.js loaded by index.html that supplies an Offline Curated Preset Patch Bank & Reference DSP Module Library (so static local deployments without the /api MCP backend immediately offer rich playable synth patches and editable starter templates).
2. Add a visibilitychange CPU/Audio Eco-Pause toggle (suspending Web Audio context when backgrounded if enabled) and EN / 中文 quick-start guide & control tooltips.

## P1 核心玩法/工具深度升级
1. In v2/companion.js, add Preset/State JSON Export & Import (localStorage 'promptronic.v2.patches') so custom patches survive reloads.
2. Add a Live WebAudio Stereo Loop Recorder exporting genuine downloadable .wav audio captures directly from the browser audio graph / destination stream.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 203 个文件)
- `api/modules` (1.1 KB)
- `assets/808-B8Kt58Zj.js` (17.8 KB)
- `assets/MODULE_SPEC-Df6VzF43.js` (18.2 KB)
- `assets/STYLE-CPgdp5Kc.js` (4.2 KB)
- `assets/__sheet-DZq0W5Z0.js` (1.9 KB)
- `assets/__ui_io-DG_zcD1x.js` (1.6 KB)
- `assets/acid-prism-CHZ1HDEn.js` (1.4 KB)
- `assets/acid-prism-CQ0lViEC.js` (1.5 KB)
- `assets/additive-D02dlW3N.js` (34.0 KB)
- `assets/adsr-Wn1KzCxK.js` (26.9 KB)
- `assets/atten-Ck-dmVp2.js` (10.1 KB)
- `assets/bundle-D56To0-0.js` (2.2 KB)
- `assets/cascade-CycaeRwx.js` (17.2 KB)
- `assets/cascade-gong-DegR3Isb.js` (1.1 KB)
- `assets/cascade-gong-DnzYVOXQ.js` (2.9 KB)
- `assets/chamber-CI4tZuQk.js` (14.0 KB)
- `assets/chord-BfVd3XCZ.js` (41.0 KB)
- `assets/clock-CtgS2Y3g.js` (24.2 KB)
- `assets/complex-BFpeGbFe.js` (37.7 KB)
- `assets/compressor-De1GMUJh.js` (12.3 KB)
- `assets/corrosion-D9-tNDFj.js` (15.7 KB)
- `assets/default-BusMPD5R.js` (1.9 KB)
- `assets/default-CgU231H-.js` (1.3 KB)
- `assets/delay-CN74PIc3.js` (25.8 KB)
- `assets/drive-CF2a_BKU.js` (12.2 KB)