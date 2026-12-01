# 14. Last Return (`last-return-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/last-return-v2`
- **架构形态**：`single_html` | **分类**：`explore` | **存档命名空间**：`lastreturn.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 56 FPS · 32,443 行 / 3904.6 KB
- **核心代码诊断**：尽管单文件 index.html 体积达 3,904.6 KB（32,443 行未混淆源码，构建版本 1.39.0），其内部由 build.js 按严格模块化结构打包了 00-config.js 至 13-start.js 共 36 个以上清晰注释的源文件及设计的房间、物件与生物定义（静态分析误判含 Three.js，实查 06-renderer.js 为手写原生 WebGL2 渲染管线）。核心渲染中所有实体仅以纯黑深度缓冲遮挡背景，可见世界全由 20 字节步长环形缓冲区（POINT_STRIDE_BYTES = 20）与 GLSL ES 3.00 着色器（POINT_VERTEX_SHADER 支持 4 套色板、距离衰减、受干扰坐标抖动 uInterference 与点寿命淡出）驱动；03-levelgen.js 在 512x512 网格构建固定站 Kessel-9 及种子随机地下设施；08-hollow.js 与 08-director.js 实现盲眼声学猎手五态 AI（钻通风管、顶棚活板门、砸门、被激光束激怒与减速）；07-audio.js 纯程序化合成柴油发电机、升降机电机、脚步声与 3D 空间音效；11-together.js 与 11-voice.js 更内置了 30Hz/10Hz WebSocket 联机同步与语音通信系统。
- **V1 已知痛点**：页面静态引入了外部 Google Fonts（https://fonts.googleapis.com），在离线或网络受限地区会导致字体请求阻塞或退化为系统默认字体。；静态分析未检测到常规全局 resize 监听器与 WebGL 资源 disposeCount，需注意长时间多局重开时的缓冲区管理及 webglcontextlost 恢复机制。；在 02_active.png 刚进入电梯、点云数量尚不多（974 个点）时桌面端实测帧率为 56 FPS（未跑满 60），后续深入复杂多室区域积累上万个点云后存在一定 GPU 点精灵填充率压力。

## P0 稳定性、离线化、中文适配与基线修复
1. Strip external Google Fonts links/imports and fall back to crisp offline monospace/sans stacks (0 external network requests).
2. Add document.visibilitychange auto-pause (suspending audio & freezing timer), window resize handler, and webglcontextlost / restored safety handling.
3. Add an Adaptive LiDAR Point-Budget / Quality selector (Capping active points & point-sprite size to lock 60 FPS on mid-range GPUs) plus an EN / 中文 bilingual toggle for HUD, sonar alerts, and mission logs.

## P1 核心玩法/工具深度升级
1. Add an Acoustic Decoy Lure tool (G key, limited charges) that emits a distant ping to distract the blind acoustic hunter during tight escapes.
2. Add a LiDAR Color Palette switcher ('Cold White' / 'Phosphor Green' / 'Thermal Amber') and persistent Escape Run Statistics in localStorage ('lastreturn.v2.stats').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 1 个文件)
- `index.html` (3904.6 KB)