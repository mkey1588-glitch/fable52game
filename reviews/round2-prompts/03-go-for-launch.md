# 03. Go for Launch (`go-for-launch-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/go-for-launch-v2`
- **架构形态**：`single_html` | **分类**：`racing` | **存档命名空间**：`goforlaunch.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 61 FPS · 2,656 行 / 210.0 KB
- **核心代码诊断**：全作浓缩于单个非压缩 index.html（210.0 KB、2656 行）。需纠正标签误判：源码全文未使用 Three.js/WebGL，而是纯粹依靠 HTML5 Canvas 2D、DOM 菜单与 Web Audio/Speech API 构建。工程分层极度清晰：核心状态 newShip() 与 Script 生成器协程驱动 8 个飞行阶段（stBoard 至月面降落）；Input 总线统一收敛键盘（1-8 开关、QWEASD 制导计算机、方向键姿态等）、触摸热区 ZONES 与内置自动试玩代理（?auto=good）；Cockpit.build(k) 按逻辑分辨率 1600×900 预烘焙静态金属底板 body 与夜光图例 glowCv；View 负责舷窗外蓝天、发射塔架、星场、地月缩放与月表着陆视效；Snd 模块构建了带 DynamicsCompressorNode 的五路混音总线（eng/amb/sfx/alarm/radio）及全程序化音频。
- **V1 已知痛点**：单文件 2656 行随着任务种类（TK 中 10 种交互模型）与阶段剧本扩充已略显臃肿，未拆分独立 ES 模块不利于大型团队协作维护。；静态分析显示 disposeCount 为 0：窗口尺寸频繁变化时 Cockpit.build(k) 会重绘两张高分屏离屏 Canvas 却未显式释放旧位图引用；此外全套 Web Audio 常驻循环振荡器在会话期间持续挂载。

## P0 稳定性、离线化、中文适配与基线修复
1. In Cockpit.build(k), explicitly release old offscreen body/glowCv canvas dimensions (width=0; height=0) before reallocating on resize, and add webgl/canvas safety cleanup.
2. Add document.visibilitychange auto-pause + Snd AudioContext.suspend()/resume() and clear held keys when backgrounded.
3. Add EN / 中文 bilingual toggle (default or switcher button in HUD/menu) translating cockpit callouts, stage briefings, alerts, and debrief.
4. Add an optional CADET interactive instrument highlight overlay ('?' button) spotlighting the active panel needed for the current pre-launch/flight step.

## P1 核心玩法/工具深度升级
1. Add an Emergency Fault Drill / Custom Stage Jump selector allowing players to practice any of the 8 mission phases or inject randomized anomalies (bus drop, cabin leak, thruster stuck).
2. Add a Post-Flight Blackbox Telemetry & S/A/B/C Astronaut Rating card saved to localStorage ('goforlaunch.v2.records') with time, fuel margin, alarm count, and touchdown velocity.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (210.0 KB)