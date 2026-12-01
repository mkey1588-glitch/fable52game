# 02. One Heartbeat (`one-heartbeat-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/one-heartbeat-v2`
- **架构形态**：`clean_modular_js` | **分类**：`tools` | **存档命名空间**：`oneheartbeat.v2.`
- **V1 评测基线**：综合 **9.5/10** · Chrome 61 FPS · 3,742 行 / 475.3 KB
- **核心代码诊断**：非压缩全可读源码共 13 个文件（486,743 字节，总计 3,742 行），零第三方引擎与外部模型依赖。js/geometry.js（858 行）基于椭球、蛋形体与胶囊体等有向距离场（SDF）原语配合手写 Surface-Nets 网格化器生成四腔室、四大瓣膜、乳头肌、冠脉及希氏束-浦肯野传导网络；js/physio.js（558 行）以 DT=0.0002 s 固定积分步长求解闭环集中参数循环系统 ODE，基于时间可变弹性模量与伯努利压差自发驱动瓣膜开合（支持正常、房颤 af、完全性房室传导阻滞 chb 与主动脉瓣狭窄 as），并写入 8,192 样本环形缓冲区；js/renderer.js（393 行）为纯 WebGL2（#version 300 es）着色器管线，在顶点着色器 deform() 中按腔室容积实时形变心脏与切面，片元着色器支持瓣膜钙化噪声与电传导荧光脉冲；js/blood.js（135 行）执行体积守恒的血液粒子平流；js/charts.js（248 行）在 Canvas 2D 实时绘制同轴 Wiggers 曲线；js/audio.js（85 行）用 Web Audio API 合成 S1/S2 瓣膜闭合音与主动脉狭窄杂音；js/app.js（480 行）与 js/i18n.js 统筹双语（含阿拉伯语 RTL）与交互状态。
- **V1 已知痛点**：静态分析显示未监听 visibilitychange 后台暂停（hasVisibilityPause=false），切换标签页后 ODE 积分与 WebGL 渲染仍持续空转消耗资源。；未显式编写 WebGL Buffer/Program 的清理释放逻辑（disposeCount=0），且 js/app.js 与 i18n 渲染存在 29 处 innerHTML 模板拼接。

## P0 稳定性、离线化、中文适配与基线修复
1. Add document.visibilitychange listener in js/app.js + js/audio.js: pause rAF/ODE simulation when document.hidden, mute/suspend AudioContext & zero murmurGain, and resume cleanly without dt spikes.
2. Add WebGL context lost / restored handlers and explicit buffer/program/texture disposal helper in js/renderer.js (handling webglcontextlost cleanly).
3. Add Simplified Chinese ('zh' / 简体中文) to js/i18n.js with 100% key parity across phases, pathologies, controls, Wiggers labels, and disclaimer.
4. Replace unnecessary innerHTML template concatenations in js/app.js with safe DOM element updates / textContent.

## P1 核心玩法/工具深度升级
1. Add an interactive Wiggers waveform time-scrubber in js/charts.js + js/app.js: clicking/dragging across the ECG/pressure plot freezes/seeks the 3D heart & valve geometry and blood particles to that exact cardiac instant inside the 8,192-sample ring buffer.
2. Add 2 new clinical pathologies in js/physio.js ('mr' Mitral Regurgitation / 二尖瓣反流 and 'vsd' Ventricular Septal Defect / 室间隔缺损) plus a live Normal-vs-Current hemodynamic delta comparison badge.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 13 个文件)
- `css/style.css` (33.7 KB)
- `fonts/alyamama-variable.woff2` (87.8 KB)
- `fonts/geist-variable.woff2` (67.9 KB)
- `fonts/instrumentsans-variable.woff2` (86.8 KB)
- `index.html` (15.6 KB)
- `js/app.js` (27.9 KB)
- `js/audio.js` (4.5 KB)
- `js/blood.js` (8.0 KB)
- `js/charts.js` (13.3 KB)
- `js/geometry.js` (46.0 KB)
- `js/i18n.js` (38.3 KB)
- `js/physio.js` (22.9 KB)
- `js/renderer.js` (22.6 KB)