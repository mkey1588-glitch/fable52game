# 18. Uno com Escada: a Fiat Uno with a ladder on a race circuit (`uno-com-escada-a-fiat-uno-with-a-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/uno-com-escada-a-fiat-uno-with-a-v2`
- **架构形态**：`single_html` | **分类**：`racing` | **存档命名空间**：`unoescada.v2.`
- **V1 评测基线**：综合 **8.5/10** · Chrome 63 FPS · 8,183 行 / 603.1 KB
- **核心代码诊断**：单文件独立工程（`index.html` 603.1 KB、8183 行，未压缩 `isMinified: false`），零外部引擎、贴图或 3D 模型。内部按模块清晰划分：自定义 WGSL 预处理与延迟渲染管线（`01_gpu.js` / `20_renderer.js` / `21_post.js`，含 3 级动态阴影级联、静态世界阴影、Rayleigh+Mie 大气与体积云烘焙 `skybake`、TAA、Karis 降采样 Bloom、基于区块速度的运动模糊 `mblur`）；由平滑最小并集与裁剪场程序化雕刻的 Fiat Uno Mille EP 车体及车顶铝梯与橙色棘轮绑带（`carShapeInit` / `carLadder`）；120 Hz 固定步长四轮动力学（`40_vehicle.js`）；以及基于 `AudioWorklet` 的零分配实时音频合成器（`50_som.js`）。
- **V1 已知痛点**：强依赖浏览器 WebGPU 支持（`gpuInit`），在未开启或不支持 WebGPU 的环境及移动端触控设备（`touch: false`）上无法游玩。；首次启动需实时执行噪声、天空 SH 辐照度与树木 impostor 预烘焙（`skyInit`、`renderStaticShadow`、`gamePrewarm`），且默认游玩态下画面仅左下角保留葡语按键提示，缺少常驻速度/圈速/转速表 HUD 展示（`hudInit` 需特定 UI 模式触发）。

## P0 稳定性、离线化、中文适配与基线修复
1. Add a friendly, styled WebGPU capability check & fallback card (instead of silent fail on non-WebGPU browsers) with clear launch guidance while preserving the full WebGPU engine untouched when supported.
2. Add document.visibilitychange pause + Web Audio engine synth suspend/resume, and ensure 'gerando cenário...' overlay hides reliably on first rendered frame.
3. Enable an Always-On compact Rally Telemetry HUD (km/h, gear/RPM bar, current/best lap timer, Roof-Ladder drag badge), responsive mobile touch buttons, and PT / 中文 / EN trilingual toggle.

## P1 核心玩法/工具深度升级
1. Surface the built-in AI / Ghost Rival mode as an optional selectable Time-Trial Opponent directly from the HUD/menu, plus Track Condition toggle (Dry Asphalt vs Wet Post-Rain grip using mat_track wetness channel).
2. Persist best lap times & top speed records per track condition in localStorage ('unoescada.v2.laps').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (603.1 KB)