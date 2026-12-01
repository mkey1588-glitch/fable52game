# 17. Pine Hollow — a living ski hill (`pine-hollow-a-living-ski-hill-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/pine-hollow-a-living-ski-hill-v2`
- **架构形态**：`single_html` | **分类**：`world3d` | **存档命名空间**：`pinehollow.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 56 FPS · 3,169 行 / 13713.9 KB
- **核心代码诊断**：采用单文件 `index.html`（14,042,993 字节，3,168 行）封装，除第 48 行内联 Three.js 引擎与第 2845 行 13.1 MB 编码音频包 `window.__snd` 外，业务源码完全可读且通过 IIFE 清晰划分为配置（`a00_config.js`）、地形与实体生态（`World`、`ChairLift`、`Carpet`、`Snowcat`、`SnowmanProject`）、智能导演与脚本短片（`SH.Director`、`SH.Hook`）、实例化渲染（`r10_core.js`）、空间音效（`r14_audio.js`）、移轴泛光后处理（`r14_post.js`）及主循环（`r15_main.js`）。仿真层严格解耦 DOM 与 Three.js，使用固定步长 `DT = 1/60`（单帧最多步进 5 次）与插值绘制，并内置约 210 万像素渲染上限与 `webglcontextlost` 保护。
- **V1 已知痛点**：单文件内联全部音频导致体积高达 13.7 MB，且首个渲染帧因着色器编译、实例化批次初始化与后处理管线建置在实测初始画面呈现 `1 fps`。；未实现 `visibilitychange` 后台暂停（`hasVisibilityPause: false`），切换标签页后仍持续运行仿真与渲染；`tags()` 随角色状态切换直接重写 `el.innerHTML`；抓取清单记录 39 处外部/备用路径引用返回非 200（所幸运行时由内联 `__snd` 兜底而无报错）。

## P0 稳定性、离线化、中文适配与基线修复
1. Remove any external discourse.threejs.org / CDN references and resolve missing relative asset probes so local runtime has 0 external requests and 0 404s.
2. Add document.visibilitychange listener in r15_main.js pausing rAF & audio scheduler cleanly and resetting clock on return, plus a smooth fade-in curtain hiding first-frame shader compilation.
3. Replace tags() el.innerHTML writes with textContent updates on persistent span/b nodes, and add an EN / 中文 bilingual HUD/UI switcher.

## P1 核心玩法/工具深度升级
1. Add an on-screen Time-of-Day ('Dawn' / 'Noon' / 'Golden' / 'Night Lights') & Snowfall Density control dock (replacing hidden ?tod= URL params).
2. Add a Resident Skier Roster & Follow-Cam Selector panel plus a 1-Click Tilt-Shift Ski Postcard PNG Export.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (13713.9 KB)