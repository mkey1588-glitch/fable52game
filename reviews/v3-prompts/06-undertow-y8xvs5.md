# [任务书 06/10] Undertow — V2.1 阻断修复 + V3 核心升级指令

- **目标迭代目录（仅允许修改此目录）**：`/Users/paulrock/Antigravity/fable52game/iterations/undertow-y8xvs5-v2/`
- **隔离铁律**：**严禁修改** `games/`、`data/`、`reviews/`、`server.mjs`、`public/` 及其他 9 个 `iterations/` 目录。
- **参考审计文件（只读）**：`/Users/paulrock/Antigravity/fable52game/reviews/v2-audit/undertow-y8xvs5-v2.json`

> **执行顺序铁律**：先 100% 清零 **Phase 1 全部缺陷**，再完成 **Phase 2（V3 升级）**，最后跑通 **Phase 3 回归验证**。

---

## Phase 1：V2.1 阻断与关键缺陷清零（必做，全部修复）

1. **[High] 修复无尽模式高分覆写、评级过宽与 localStorage 防护**（`js/i18n.js:75-86,121-181`、`js/game.js:977,1050-1055,1645-1651`）
   - `UTRating.saveShift()`（`js/i18n.js:159`）计算 `bestRatingScore` 必须对比 `prev.bestRatingScore` 而非上次成绩 `prev.score`（修复 90→40→50 后最高分被覆写为 50 的致命 Bug）。
   - 收紧 `evaluateShift()`：S 级硬性要求救箱达标（如 `boxesSaved >= 8 && snaps <= 1`）且高分，防止仅救 2 箱混 A 或救 4 箱绕过拿 S；`getOverallGrade()` 仅在全部 5 章均有有效评级时给出战役总评（否则显示已完成章数进度）；第 5 章通关也展示独立单章评级明细。
   - `loadAllRatings()` 与 `storeNum()` 补齐白名单 grade 校验与 `Number.isFinite` 防护，根治非法存档渲染出 `INVALID · NaNs` 或锁死章节解锁。
2. **[High] 重构移动端 390×844 竖屏 HUD 与虚拟按键防重叠布局**（`index.html:373-524`、`js/game.js:830-837,1700`）
   - 为 `<=760px` 窄屏彻底重构 HUD 与触控区：缩小雷达至 `~112px`、紧凑排布顶部目标与倒计时、左下固定虚拟摇杆、右下安全区独立排列加速/鸣笛/挂缆三键，消除实测中全部 5 处重度矩形重叠与电台/突发事件横幅互相遮挡；
   - 在 `#ut-touch` 补齐显式移动端暂停按钮；暂停态压暗/隐藏背景活跃 HUD 与章节标题卡，消除 `03_feature.png` 文字穿帮。
3. **[High] 修复第 1 章重开浮标 Mesh/Geometry 持续泄漏**（`js/game.js:1277,1294-1304,389-394,2137-2143`）
   - 将第 1 章门标浮标与永久航道浮标分离存储，`resetWorld()` 必须从 `root` 场景树移除、从 `buoys[]` 剔除并遍历释放所有子网格 `geometry.dispose()`（连续重开第 1 章 5 次 `buoys.length` 保持恒定不变）。
4. **[High] 重调双拖船物理数值分化并修复巨鲸号泊位穿模**（`js/i18n.js:18-44`、`js/game.js:1864-1874,1920-1927,2723`）
   - 重调两船操控参数（提高巨鲸号 Boreas 角阻尼 `dragW` 并适当拉开海燕号 Petrel 极速与转向加速度），确保两船真实形成「海燕：敏捷+极速（+30% 转向/航速优势）」vs「巨鲸：重载+抗浪+高缆绳承重」的清晰策略分化，与卡片数值条真实吻合。
   - 将主界面选船出生点移离泊位码头碰撞盒（如 `W.berth.x - 2.2`），消除选择 Boreas 时出生穿模弹开。
5. **[Medium] 修复多语言热切换、Storm Shift 事件联动、插值与后台暂停细节**
   - 第 1/2 章进度副标题改走带参数的 `S.subKey`（根治切换语言清空 `0 / 3`）；`refreshCurrentRadioText()` 按原显示比例（`ratio = radioShown / oldLen`）映射新译文长度，不再按中文字符数截断英文；补全加载页、`s` 后缀与大标题卡本地化。
   - 浓雾事件中鸣笛 `[H]` 真正接入 `drawRadar()`（绘制扩张声纳脉冲圈并临时点亮被浓雾淡化的雷达回波）；`twin_drift` 双箱拆解交付后立即提前结束警报横幅，修正初始生成偏移符号与铁链原长让双箱联动更紧实。
   - 固定步长插值补全 `updateCamera()` 与拖缆/铁链端点插值，多步累加碰撞按碰撞对去重防单帧双重扣血；`visibilitychange` 同步复位 `ptr.drag`、摇杆 `knobEl`、挂起 `fail()` 1400ms 定时器，结局总耗时改用游戏内累加时钟而非墙钟 `performance.now() - S.startTime`；为 `clearCriticalVisuals()` 补齐 `if (tow.crit > 0)` 守卫；清理 `index.html` 中 330 行 Saltline 死 FPS CSS。

---

## Phase 2：V3 核心架构与玩法升级

1. **消除每帧 `TubeGeometry` 重建 GC + 模块细分 + 离线去外部字体**：
   - 将每帧 `new TubeGeometry()` 的拖缆/吊机缆/铁链改为预分配顶点缓冲的动态更新分段柱体/条带（零每帧 Geometry 创建与销毁）。
   - 将 `js/game.js`（2,733 行）拆分为清晰的 `js/physics.js`、`js/vessels.js`、`js/chapters.js`、`js/shift.js`、`js/hud.js`、`js/main.js`；移除外链 Google Fonts 改用高质量本地系统等宽/中文字体栈，实现 **100% 离线零外部请求**。
2. **新增第 3 艘专业援救拖轮 + 设置面板 + 每日风暴种子**：
   - 新增第 3 艘可解锁/可选特色拖船（如「**全回转消防援救艇·Aegis**」：支持 `Q/E` 独立侧推横移精确靠泊，并可在 Storm Shift 新增的「**起火货柜 / 潮汐横流**」突发事件中按快捷键喷射水炮压制火情）。
   - 新增简洁设置入口（主音量/发动机/电台分轨滑块 + 画质档位）与「**每日风暴挑战（Daily Storm Seed）**」及本地历史 Top 5 航次成绩单。

---

## Phase 3：强制自测与交付门禁（必须全部执行并实证）

1. **静态与自动化回归验证**：
   - 所有 `.js` 文件 `node --check` 零报错。
   - 新增 `test/verify.mjs` 断言：① `saveShift()` 90→40→50 后 `bestRatingScore === 90` 且 `evaluateShift()` 救 2 箱不得拿 A；② 非法 localStorage 数据不渲染 `NaN`/`INVALID`；③ 3 艘拖船极速/角速度差异达标（Petrel 满油转向速率高于 Boreas ≥ 25%）且出生零穿模；④ 连续重开第 1 章 5 次 `buoys.length` 零增长；⑤ 第 2 章热切语言进度不清空且电台英文不截断。
2. **独立端口实机浏览器回归（端口 `3506`）**：
   - Playwright 实测桌面 `1280×720` 与移动端竖屏 `390×844`：零 error / 零 warn / 零 404 / **零外部请求**、FPS ≥ 58；竖屏 DOM 矩形交集检测确认 **0 处 HUD/摇杆/按钮重叠** 且移动端暂停键可点击；验证浓雾鸣笛雷达脉冲与断缆预警。
3. **交付回执**：汇报 Phase 1 修复行号、Phase 2 V3 特性清单、`test/verify.mjs` 与桌面/竖屏布局实测数据。
