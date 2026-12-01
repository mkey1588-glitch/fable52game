# 07. Black Tide (`black-tide-hdab0j-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/black-tide-hdab0j-v2`
- **架构形态**：`single_html` | **分类**：`shooter` | **存档命名空间**：`blacktide.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 56 FPS · 6,450 行 / 1619.9 KB
- **核心代码诊断**：全作以 1.62MB（6450 行）单文件 index.html 交付，内联完整 Three.js r180 引擎及全部 3D 资产生成管线（无外部模型/贴图文件依赖）。在 Saltline 原版工业港口基础上重构为海盗劫案任务（Mission：破解 3 座中继站读取货单、从 6 个集装箱中识别真保险箱并守住舷梯撤离）与波次坚守模式（Holdout），支持 Standard/Hard/Brutal 三档难度。工程上实现了全程序化几何构造（PAC-9 Longshore 突击步枪与 PAC-4 Bosun 手枪均由几何基元拼装并带枪身刻字）、双骨反向运动学与 15 自由度手指关节混合系统（Nd/YL）、基于 onBeforeCompile 注入的自定义手臂织物/皮革与动态雨水聚珠着色器（armSurface/armMicro/armBump），以及纯程序化风雷海浪/枪声/无线电合成音频管线。
- **V1 已知痛点**：1.62MB 单文件将 Three.js 库、海量程序化几何函数、着色器与 UI 样式全量打包进单个 HTML，首屏解析编译与着色器首次编译卡顿风险较高。；armMicro 片元着色器中的双层雨滴（for int o=0; o<2）与屏幕空间导数法线（armBump 的 dFdx/dFdy）、2048 阴影贴图对中低端移动设备 GPU 压力较大，且强依赖外链 Google Fonts（Big Shoulders Display / IBM Plex Mono）。；UI 构建包含 7 处模板字符串 innerHTML 渲染，且主更新循环采用可变 dt 而未切分固定物理步长，低帧率下弹道或角色碰撞步进精度略有浮动。

## P0 稳定性、离线化、中文适配与基线修复
1. Remove external Google Fonts links/imports and fall back to crisp local/system condensed & mono font stacks (0 external network requests).
2. Add document.visibilitychange auto-pause (suspending Web Audio & unlocking held inputs) plus a working M key & HUD mute toggle.
3. Add Low / Med / High Graphics Preset scaling 2048 shadow map & raindrop fragment shader loops so mid/low devices hit 60 FPS, plus clamped fixed substeps (dt = Math.min(raw, 0.05)).
4. Replace template innerHTML strings with safe DOM nodes and add EN / 中文 bilingual switcher for briefing, objectives, crate deduction clues, and HUD.

## P1 核心玩法/工具深度升级
1. Add a Tactical EMP / Smoke Decoy Gadget (G key with cooldown) to stun port patrols or mask infiltration during crate verification.
2. Add a Post-Heist Tactical S/A/B/C Debrief & Leaderboard persisted in localStorage ('blacktide.v2.records') tracking time, stealth rating, accuracy, and crates verified.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (1619.9 KB)