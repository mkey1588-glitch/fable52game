# 08. Saltline (`saltline-fable-5-2-fps-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/saltline-fable-5-2-fps-v2`
- **架构形态**：`single_html` | **分类**：`shooter` | **存档命名空间**：`saltline.v2.`
- **V1 评测基线**：综合 **8.5/10** · Chrome 47 FPS · 6,194 行 / 1390.2 KB
- **核心代码诊断**：项目采用 1390.2 KB（6194 行）单文件 HTML 打包结构，内嵌 Three.js r180 与完整自研子系统。渲染层通过 low 到 ultra 四档预设动态调节分辨率缩放（scale 0.7–1.0）、MSAA（0–4x）、阴影贴图（2048–4096）、体积光步进（volSteps 12–40）、AO 与平面水洼反射；角色方面以程序化骨骼构建器 iu 驱动四旋翼无人机 Gull（Q_）与四足机械犬 Hound（Z_，内置双连杆逆运动学解算器 q_）；武器模块 dm 基于弹簧阻尼（pa/ma）处理 PAC-9 步枪后坐力、视角晃动与多段换弹关键帧，并全链路使用 Web Audio API 合成空间音效与枪声。
- **V1 已知痛点**：主循环缺少时间步长钳位（dtClamp=false）与固定物理步长（fixedStep=false），在浏览器切换标签恢复或低帧率卡顿时可能造成位移穿透或弹簧系统（ma）失稳风险。；未实现独立音频静音快捷键/开关（hasMuteToggle=false），且依赖外部 Google Fonts CDN；单文件 6194 行 esbuild 打包形态缺乏独立模块边界，后续多人或内容扩展维护成本偏高。

## P0 稳定性、离线化、中文适配与基线修复
1. Remove external Google Fonts links/imports and use offline system display/mono font stacks (0 external network requests).
2. Add dt = Math.min(rawDt, 0.05) + fixed physics/spring substeps + document.visibilitychange auto-pause (and friendly pointerlockerror notice).
3. Add M key global mute + volume slider syncing with Web Audio master gain, and fix title watermark overlap & radio subtitle wrapping.
4. Add an EN / 中文 bilingual UI toggle covering main menu, controls, radio dialogue subtitles, relay prompts, and debrief.

## P1 核心玩法/工具深度升级
1. Add an EMP Stun Grenade secondary tactical ability (G key, limited charges/cooldown) to stun Gulls and overload Hound shields.
2. Add a subtle HUD Relay Directional Pulse compass + Recruit / Operative / Veteran difficulty tiers with persistent best speedrun records in localStorage ('saltline.v2.records').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (1390.2 KB)