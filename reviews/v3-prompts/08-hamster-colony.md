# [任务书 08/10] Hamster Colony — V2.1 阻断修复 + V3 核心升级指令

- **目标迭代目录（仅允许修改此目录）**：`/Users/paulrock/Antigravity/fable52game/iterations/hamster-colony-v2/`
- **隔离铁律**：**严禁修改** `games/`、`data/`、`reviews/`、`server.mjs`、`public/` 及其他 9 个 `iterations/` 目录。
- **参考审计文件（只读）**：`/Users/paulrock/Antigravity/fable52game/reviews/v2-audit/hamster-colony-v2.json`

> **执行顺序铁律**：先 100% 清零 **Phase 1 安全、3D 几何与排版回归缺陷**，再完成 **Phase 2（V3 升级）**，最后通过 **Phase 3 验收**。

---

## Phase 1：V2.1 阻断缺陷清零（必做，全部修复）

1. **[High] 根治快照导入 DOM XSS 与异常数据崩溃**（`js/state.js:401-404,446,498`、`js/main.js:254-262,383,876-889`）
   - 在 `normalizeAndValidateState()` 中对 `events`、`milestones`、`hist` 逐项执行严格 Schema 清洗：`e.icon` 必须严格校验属于 `icons.js` 白名单键集合（否则回退默认安全图标），`t` 为有限数、`key`/`text` 为纯字符串且转义渲染，`hist` 每项校验为定长 3 有限数数组。
   - `parseAndMigrateSnapshot()` 用 `try/catch` 兜底全部归一化异常，返回结构化错误提示而非抛出未捕获 `TypeError`；仅在 `?debug=1` 暴露 `window.__BURROW__` 测试钩子并补齐 `residents.length < CAPACITY` 校验防损毁存档。
2. **[High] 统一透明管道 3D 网格与仿真寻路曲线**（`js/world.js:700-706,738-745`、`js/sim.js:34-61,108-111`）
   - 将 `js/world.js:700-704` 生成管体的 `THREE.CatmullRomCurve3` 替换为与 `sim.js` 数学完全一致的 `THREE.QuadraticBezierCurve3`（抽为共享几何函数），彻底消除中段 0.19 Y / 0.25 Z 穿壁与支架底座悬浮错位。
3. **[High] 修复跑轮仓鼠抢食穿墙与离世解绑僵直**（`js/sim.js:916-938,970-982`）
   - `spawnTreat()` 候选过滤排除 `wheel` 的 `active` 状态（或调用标准离轮复位至 `z = -0.34` 后再启动 `treat`），杜绝仓鼠跌入跑轮底座穿柱而出；
   - 仓鼠自然离世循环在 `splice` 前调用 `endPair(state, h)` 与 `releaseTreatClaim(state, h)`，根治伴侣原地发呆 21 秒与幽灵零食认领。
4. **[High] 全面修复桌面英文与移动端/平板响应式排版回归**（`css/style.css:1004-1007,1128-1138,1433-1435,1487-1503,1603-1607,1997-2006`）
   - 清理 `style.css` 末尾覆盖前方 `@media` 断点的无条件规则；收紧英文 `.carebar` 标签与间距使其在 1280px 下**保持单行不折行**，并优化 `.workbench` 高度使 1280×720 首屏能完整露出底部 4 张 KPI 卡且左右分栏底边齐平；
   - 移动端（`<=850px` / `375px` 竖屏）合理增加 `.viewer` 高度确保 `.scene` 3D 观察窗高度 ≥ 260px，修复 491–850px 平板侧栏 `.resourcegrid` 挤压。
5. **[Medium] 修复显存克隆、快照残留、防死亡螺旋、音频暂停与多语言遗漏**
   - `js/world.js:1202-1234` 改为仓鼠实例共享 `hamTemplates` 不可变几何体与材质（仅池化 `Object3D` 容器与共享阴影），销毁 `toNonIndexed()` 前的原始 `SphereGeometry`；`syncAfterSnapshot()` 先 `dispose` 并清空 `treatMeshes`/`spotMeshes`/`sparkles` 且重置 `pedigree.js` 的 `selectedLineageId`；`disposeWorld()` 完整清理监听与缓存并接入卸载钩子；`resize()` 改调不推进导演计时器的 `updateProjection()`。
   - `advance()` 对持久化前的 `pendingSeconds` 封顶（如 `<= 600s`），根治长时间挂机返回前台卡死；`visibilitychange` 同步调用 `audio.js` 新增的 `suspend()`/`resume()` 并清空 `world.js` 拖拽状态；`updateSparkles()` 改用真实帧间隔 `dt`。
   - 统一 `cleanliness` 在工具栏与补给栏均使用 `Math.round`；为 `cleanBedding()` 增加清洁度 `>= 99%` 防刷拦截；补全 12+ 按钮的 `data-i18n-title`/`data-i18n-aria` 与缺省 `'a neighbor'` 双语化；修复 `#snapReset` 更新子 `<span>` 保留 SVG 图标；剪贴板复制失败时降级 `execCommand('copy')` 并在真实失败时如实报错。

---

## Phase 2：V3 核心功能与体验升级

1. **毛色/表型收集图鉴 + 定向配对窝 + 谱系树长期归档**：
   - 基于现有双等位基因系统，新增「**毛色与罕见表型图鉴**」（覆盖 8 种基础毛色 + 2 种稀有突变如双色花斑/金绒，展示解锁进度与首次诞生日），并允许为两位成年在世仓鼠点击「推荐筑巢互动」温和提升配对倾向。
   - 为 `state.lineage` 增加超过 80 条记录时的老世代折叠/分页虚拟化展示，支持一键将家族谱系导出为 **高清 PNG 纪念海报**，避免百年世家拖慢存档与渲染。
2. **多主题生态箱切换 + 离线归来摘要弹窗**：
   - 新增至少 **2 套可一键切换的生态箱主题材质/光影方案**（默认「向日葵暖木箱」+ 新增「樱花青苔箱」与「冬日暖绒箱」，零外部贴图、全程序化配色与地面颗粒变化，实时重用/释放材质不泄漏显存）。
   - 离线补算 `advance()` 超过 60 秒返回前台时，弹出温馨极简的「**离开期间生态简报**」（如：离开期间诞生了 X 只宝宝、消耗了多少食物、最高滚轮纪录）与一键拍照截图按钮。

---

## Phase 3：强制自测与交付门禁（必须全部执行并实证）

1. **静态与安全/几何单元测试**：
   - 所有 `.js` 文件 `node --check` 零报错。
   - 新增 `test/verify.mjs`（Node 运行），断言：① 导入含恶意 `events: [{ icon: 'x"/><img src=x onerror=alert(1)>' }]`、含 `null`、含畸形 `hist` 的快照时安全拦截/清洗零抛错零 XSS；② `world` 与 `sim` 管道曲线在 `u = 0, 0.25, 0.5, 0.75, 1` 最大偏差 `< 1e-4`；③ `spawnTreat` 不抢断跑轮中仓鼠；④ `cleanBedding` 在 100% 时不刷日志/愉悦度；⑤ `pendingSeconds` 永不超过 600s；⑥ 中英 i18n 键位 100% 对齐。
2. **独立端口实机浏览器回归（端口 `3508`）**：
   - Playwright 实测桌面 `1280×720`（中/英双语）与手机竖屏 `390×844`：零 error / 零 warn / 零 404 / 零外部请求、FPS ≥ 60；验证英文 `.carebar` 单行不折行、首屏 KPI 可见、手机 `.scene` 高度 ≥ 260px、主题切换与谱系 PNG 导出无报错、导入快照后 `selectedLineageId` 自动有效且无幽灵零食。
3. **交付回执**：汇报 Phase 1 修复行号、Phase 2 新特性清单、`test/verify.mjs` 输出及中/英/竖屏布局实测数值。
