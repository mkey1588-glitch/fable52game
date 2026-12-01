# fable52.games 10 款重点游戏 V3 总控终审复验报告

> 终审时间：2026-11-25T06:36:20.686Z | 审查对象：`iterations/<slug>-v2/`（V2.1 Bug清零 + V3 核心升级交付版） | 隔离校验：`games/`、`public/`、`server.mjs`、V1/V2 审查文档 **100% 未被修改**，全部 10 款源码 `node --check` **0 语法错误**

## 一、10 款游戏 V1 → V2 → V3 终审记分板与放行结论

| # | 分类 / 类型 | 游戏 | 放行决策 | V2 → V3 评级 | V1 → V2 → V3 综合分 | Phase 1 修复 (修/部/未/退) | Phase 2 特性 (过/部/败) | 自测 / Chrome (FPS/Err/404/外网) | 残余缺陷 (C/H/M/L) | 一句话终审定论 |
|---:|---|---|---|---|---:|---:|---:|---|---:|---|
| 1 | Shooter · 3D 战术 FPS | [SUBLEVEL 07 V3](#v3-sublevel-07-fps-repro) | **SHIP_WITH_MINOR** | B → **A** | 8.5 → 8.2 → **8.8** (+0.6) | 6/1/0/0 | 6/1/0 | PASS · 61/0/0/0 | 0/1/2/1 | V3完成模块化与100%离线化跃升且稳跑61FPS零报错，但自爆车弱点暴击误伤不可达与触控遮挡仍待热修，准予带小瑕放行。 |
| 2 | Action & Adventure · 3D 冷兵器弹反格斗 | [Duel Knights V3](#v3-duel-knights) | **SHIP_WITH_MINOR** | B → **A** | 8.5 → 8.5 → **9.0** (+0.5) | 9/2/0/0 | 3/1/0 | PASS* · 60/0/0/0 | 0/0/6/1 | 达有条件放行标准：V2高危战斗缺陷清零，离线化与锦标赛休整跃升显著，仅余中文底栏裁切、测试外置端口等轻度瑕疵。 |
| 3 | Action & Adventure · 2D 俯视角地牢 ARPG | [EMBERDEEP ― 燈守りの坑道 V3](#v3-emberdeep-tomoshimori) | **HOLD** | B → **B** | 8.5 → 8.2 → **8.6** (+0.4) | 9/0/0/0 | 2/1/0 | PASS · 61/0/0/0 | 0/1/1/3 | V2全部阻断缺陷已清零且V3羁绊/插值/重构扎实，但浏览器录像回放缺flags.hints会冻死主循环，须修补后放行。 |
| 4 | Action & Adventure · 3D 第一人称哥特恐怖肉鸽 | [The Tallow Deep V3](#v3-the-tallow-deep) | **SHIP_WITH_MINOR** | A → **A** | 9.0 → 9.0 → **9.1** (+0.1) | 14/1/0/0 | 2/1/0 | PASS · 62/0/0/0 | 0/0/2/3 | V3 零环架构与无尽深渊扎实，V2 阻断清零、62FPS 零错；余种子输入拦空格、窄屏HUD重叠及实测止步序幕，带小瑕放行。 |
| 5 | Racing & Flying · 3D 车辆形变破坏德比 | [Crash Quota V3](#v3-crash-quota) | **SHIP** | B → **S** | 9.0 → 8.8 → **9.2** (+0.4) | 12/0/0/0 | 3/0/0 | PASS · 62/0/0/0 | 0/0/0/4 | V2十二项缺陷全数根治且三大V3升级扎实落地，零报错稳锁62FPS，准予正式SHIP；仅余拆件双板与触屏英文标签等极轻微瑕疵。 |
| 6 | Racing & Flying · 3D 暴雨航海拖船物理模拟 | [Undertow V3](#v3-undertow-y8xvs5) | **SHIP_WITH_MINOR** | B → **A** | 8.5 → 8.6 → **9.0** (+0.4) | 8/0/0/0 | 3/1/0 | PASS · 61/0/0/0 | 0/0/3/3 | V2高危缺陷全面清零，零外链、零GC拖缆与竖屏零重叠落地扎实，仅余神盾号Q/E侧推反向及测试端口依赖等微瑕，达标可放行。 |
| 7 | Strategy & Sim · 民俗老虎机 + 合成塔防 | [天师摇人 V3](#v3-tianshi-yaoren) | **SHIP_WITH_MINOR** | B → **A** | 8.5 → 8.5 → **9.1** (+0.6) | 8/2/0/0 | 5/0/0 | PASS · 62/0/0/0 | 0/0/3/5 | V3架构拆解与平衡重构跃升显著，V2五大高危全数闭环，准予带小疵放行；补修续打无尽顶栏遮挡、图鉴未暂停与竖屏压格即可冲S。 |
| 8 | Strategy & Sim · 3D 低多边形 AI 生态模拟 | [Hamster Colony V3](#v3-hamster-colony) | **SHIP_WITH_MINOR** | B → **A** | 8.5 → 8.3 → **9.0** (+0.7) | 9/0/0/0 | 3/2/0 | PASS · 62/0/0/0 | 0/0/3/3 | 达到带轻微瑕疵放行标准：V2 全部安全、几何与排版缺陷彻底清零，三主题与图鉴谱系跃升亮眼，仅余离线简报触发与配对校验短板。 |
| 9 | Puzzle & Casual · 第一人称视线解谜迷宫 | [うしろのハニワ V3](#v3-ushiro-no-haniwa) | **SHIP_WITH_MINOR** | B → **A** | 9.0 → 8.4 → **8.8** (+0.4) | 12/1/0/0 | 2/2/0 | PASS · 61/0/0/0 | 0/1/2/4 | V2阻断全清、阴风双关与ARIA闭环扎实，达到有条件放行标准；唯工坊演示退回软锁、Worker回退失效及键名拼错待热修。 |
| 10 | Explore & Sandbox · 落沙细胞自动机微观生态沙盒 | [ひとつぶ庭園 (One-Grain Garden) V3](#v3-hitotsubu-teien) | **SHIP_WITH_MINOR** | B → **A** | 8.5 → 8.3 → **9.0** (+0.7) | 8/2/0/0 | 2/1/0 | PASS · 61/0/0/0 | 0/0/3/4 | V2五项高危缺陷全部根治，工坊2.0与月相生态扎实，达有条件放行标准；仅余移动端弹窗热区小、倾倒DOM重建等非阻塞短板。 |

### 整体量化跃升与闭环统计

- **放行分布**：`SHIP` **1** 款 · `SHIP_WITH_MINOR` **8** 款 · `HOLD` **1** 款。
- **综合分演进**：V1 均分 **8.65** → V2 均分 **8.48** → V3 均分 **8.96**（较 V2 **+0.48**，较 V1 **+0.31**）。
- **Phase 1 V2 缺陷关闭率**：共复验 **104** 项（完全修复 **95** · 部分修复 **9** · 未修复 **0** · 回归 **0**）；其中 Critical/High 级关闭率 **40/42 (95.2%)**。
- **Phase 2 V3 特性达成**：共验收 **41** 项（PASS **31** · PARTIAL **10** · FAIL **0**）。
- **自动化自测与零残留缺陷**：内置测试脚本通过 **10/10**（注：`PASS*` 表示脚本未自带本地服务器，需由总控起静态端口复测）；残余/新增缺陷共 **59** 条（Critical 0 · High 3 · Medium 25 · Low 31，对比 V2 的 1C/43H/62M/24L 共 130 条）。

## 二、逐款游戏终审复验详情

<a id="v3-sublevel-07-fps-repro"></a>
### SUBLEVEL 07 V3 (`sublevel-07-fps-repro-v2`) — **SHIP_WITH_MINOR** | 评级：**B → A**

- **分类**：Shooter / 3D 战术 FPS | **源码目录**：[iterations/sublevel-07-fps-repro-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/sublevel-07-fps-repro-v2)
- **代码规模演进**：V2 (1 文件 / 2,124 行) → V3 (28 文件 / 4,984 行，1052.6 KB，语法错误 0)
- **四维评分演进**：综合 **8.5 → 8.2 → 8.8**（玩法 7.5→8.2→8.6 · 视听 9→8.6→9.2 · 手感 8.5→8→8.7 · 代码 9→7.8→8.8）
- **自带验证脚本**：`test/verify.mjs` PASS (52ms)（质量评级：**Medium** — 项目自带 test/verify.mjs 可在 Node 下完全独立运行（exitCode=0，耗时 52ms，零外部端口依赖），且所有 4 个测试套件均直接导入真实生产模块 js/config.js 与 js/i18n.js，实质验证了刷怪点与静态碰撞体清障（>=1.6m / 距柱体 >=2.0m）、存档损坏清洗与评级单调性、FixedStepper 60Hz/144Hz/卡顿封顶/暂停时间冻结，以及 107 条中英字典键位与占位符对齐，远非表面正则匹配测试。但覆盖局限同样明显：由于战斗逻辑与 DOM/WebGL 耦合在 weapons.js/entities.js，缺乏射线命中与弱点暴击数学单测（直接放跑了自爆车 0% 暴击回归与 Boss VK-9 破盾瞬回 Bug），且未在仓库内沉淀任务书要求的 Playwright 端到端回归脚本，config.js 与 world.js 的压力罐碰撞半径也存在手写同步偏差（0.34 vs 0.24）。）
- **Chrome 端到端遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/sublevel-07-fps-repro-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/sublevel-07-fps-repro-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/sublevel-07-fps-repro-v2/03_feature.png)
- **终审定论**：V3完成模块化与100%离线化跃升且稳跑61FPS零报错，但自爆车弱点暴击误伤不可达与触控遮挡仍待热修，准予带小瑕放行。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] Zone 2 刷怪竖井撞柱与工业穿帮（水泵悬空竖管、防爆门叶穿插门框立柱） | High | **FIXED** | js/config.js:33 将 HOLES_Z2 移至走廊空旷中轴 [19.2, 0] 与 [35.2, 0]（距 P1..P4 承重柱 >= 4.3m），并通过 js/world.js:417-421 启动校验与 test/verify.mjs:17-45 单测断言全部刷怪点与静态碰撞体距离 >= 1.6m；js/world.js:289-302 为两台冷却泵重建连续立管+弯头球+水平桥接管直连顶部双主管（y=4.90/4.35）；js/world.js:135-167 将防爆门框拆为 x=12.44/13.24 双侧立柱留出 0.54m 门槽，门叶（x=12.61..13.005）滑开无穿插。 |
| [High] 暂停白嫖回血漏洞、暂停态严重叠字及横幅副标题发白 | High | **FIXED** | js/main.js:804-806 与 js/config.js:326-340 在 state==='paused' \|\| modPickerOpen 时彻底停止 FixedStepper 步进并清零 acc，完全冻结 stepper.time、世界动画、粒子与脱战回血计时（test/verify.mjs:147-169 已验证暂停 6.5s 后 0 回血）；js/main.js:226-247 暂停时清空键鼠与 mdx/mdy、退出 Pointer Lock 并调用 js/ui.js:85-103 clearHudOverlays() 即刻隐藏 #banner/#wcard/#hint；css/style.css:55-56 为 #banner p 补齐三层 text-shadow，css/style.css:94 为 #menu.paused 增加 0.93 不透明度+10px 模糊背板，V3 02_gameplay.png 与 03_feature.png 实测彻底消除叠字与发白（pauseBannerHidden=true）。 |
| [High] 无尽模式 noAO 内存泄漏、bakeEnv CubeRT 泄漏与 resetGame 清理不全 | High | **FIXED** | js/engine.js:77-88 封装成对 addNoAO/removeNoAO；js/entities.js:295-300,335,349,364,374,528,725 对无人机双旋翼圆盘、Boss 护盾及等离子弹丸实现完整成对移除与 per-instance 材质 dispose；js/engine.js:502-503 在 bakeEnv() 结束时调用 rt.dispose() 与 pm.dispose()；js/entities.js:138-147 resetFxPools() 与 js/ui.js:85-103 clearHudOverlays(true) 在 resetGame() 时完整清空火花/烟雾/弹孔/弹壳/碎片/曳光弹/动态光/击杀播报与定时器。 |
| [High] SG-12 霰弹命中音效/闪光漏播（p===0）、拉泵 setTimeout 竞态及整匣换弹 | High | **FIXED** | js/weapons.js:349,368,388,406,418,428,437,443-448 改用每枪独立的 playedHitSfx / playedWallSfx / chainedThisShot 标记替代 p===0；js/weapons.js:463,494-497 用确定性固定步长计时器 WP.pumpSfxT 取代 setTimeout 并在切枪/换弹/暂停清零；js/weapons.js:255-259,315-318,503-521 实现单发泵动装填（支持 fastPump 每次 2 发）且剩余弹药 > 0 时按左键立即打断装填开火；js/weapons.js:128-159 与 js/main.js:587-589 将左手与腕表编入 leftHandGrp 随泵动同步位移。 |
| [High] KR-4 自爆车 prime 读条穿墙、车轮陷地、弱点过宽与缺绕障 | High | **PARTIAL** | 三项已闭环：js/entities.js:609-612 在 prime 阶段持续调用 resolveGroundCircleColliders(b.pos, 0.44, maxBX) 防止穿墙穿掩体；js/entities.js:309-319,616 将震动移至局部 chassis 子组确保车轮不陷地；js/entities.js:483-494 新增 +/-48° 侧向触须绕障 steerGroundAvoidance。但弱点收紧引入严重几何回归：js/weapons.js:282-286 以半径 0.47m 球体求交，核心 b.core 位于局部 (0,0.47,0.04) 距球心仅 0.136m，命中点 _hp 距核心最小距离恒 >= 0.334m（prime 震动极限 0.3186m），永远无法满足 js/weapons.js:381 `_hp.distanceTo(_cw) < 0.205`（十万次直瞄蒙特卡洛验证 0 暴击），导致自爆车暴击与 chainCrit 连锁殉爆完全失效。 |
| [Medium] 输入降级重复报错、静音不同步滑块、存档缺校验、敌人静默 hum、评级失真与动态分辨率误毁阴影 | Medium | **FIXED** | js/main.js:191,668-669,677,701 在 plBlocked 下不再重复调用 lock() 且 mouseleave 重置 lastMX/lastMY；js/config.js:202-262 sanitizeCfg/sanitizeRec 对存档做严格有限数与范围 clamp；js/main.js:637-643 与 js/ui.js:192-196 按 M 静音实时同步 #slVol 滑块与静音态样式；js/audio.js:142-164 移除静音跳过逻辑使 hum 始终创建并受 master 增益控制；js/config.js:280-310 与 js/main.js:273-275 传入真实 G.totalDmg 与模式时间基准、禁止败局改写战役纪录并保证 bestRank 单调不降；js/engine.js:449-473 拆分 applyScale() 与阴影重建，js/main.js:631,811-821 支持帧率回稳自动升档及按 G 恢复 100%。 |
| [Low] CSS 选择器拼写错误 #menu . acts 与 SG-12 缺低备弹保底回复 | Low | **FIXED** | css/style.css:109 已修正为 .acts；js/main.js:483-486 为 SG-12 新增备弹 < 6 且弹匣为空时每 2 秒自动回复 1 发的保底机制。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 原生 ES 模块化重构与 100% 离线本地 vendor 打包 | **PASS** | 2124 行单文件重构为 index.html + css/style.css + js/{config,engine,world,entities,weapons,audio,ui,i18n,main}.js 共 11 个职责清晰的原生 ESM 模块，内置 vendor/ Three.js r170 核心及 15 个 JSM 插件并由 importmap 映射；v3-playtest-results.json 实证 externalRequests=[]、local404s=[]，全源码零外部 CDN 链接。 |
| 60Hz 固定时间步长物理累加器（FixedStepper） | **PASS** | js/config.js:313-341 实现纯模块 FixedStepper（FIXED_DT=1/60、maxDt 封顶、steps<8 防 spiral-of-death 及暂停清零），由 js/main.js:80,804-806 驱动全部物理、射速、AI 与回血逻辑，并经 test/verify.mjs:119-169 在 60Hz/144Hz/2.5s 卡顿尖峰下验证通过。 |
| Zone 2 涡轮机实时投影 SpotLight 与局域光照补齐 | **PASS** | js/world.js:614-619 新增 2048×2048 实时阴影 SpotLight fanSpot2（位于 x=27.2 上方对应第二座旋转涡轮 fan2 与体积光锥 cone2），接入 engine.js:431,465-481 统一画质与隔帧阴影更新管线，并搭配 4 盏多色局域 PointLight（z2Lights）彻底消除双区光照落差。 |
| 可引爆红漆冷却剂压力罐（冰雾 / EMP 范围震荡） | **PASS** | js/config.js:49-54 与 js/world.js:382-414 在双区部署 4 个带脉冲发光环的红漆冷却压力罐（V3 01_initial.png 前景左右清晰可见）；js/weapons.js:296-305,433-438 支持精确圆柱射线命中，击爆后 js/entities.js:440-471 释放 5.4-6.0m 范围冰雾粒子、EMP 瘫痪与 75-130 点破盾/高伤冲击波，无尽模式每波自动复位。 |
| Sector 08 气闸舱与重型护盾机甲 Boss（AEGIS-09） | **PASS** | js/world.js:49-74,170-177,543-551 扩建东侧 Sector 08 升降井气闸与竖滑门；js/entities.js:252-276,326-345,661-704 与 js/ui.js:168-178 实现 AEGIS-09 重装机甲（双肩三连等离子炮、正面脉冲护盾、背部散热核心弱点及双血条 Boss HUD），在战役第 5 波与无尽每 5 波登场，与 SG-12 破盾 / 绕背击核构成战术闭环（存在 1 项 VK-9 破盾瞬回的中等边界瑕疵）。 |
| 无尽模式每 2 波「3 选 1 战术模组」与战术滑铲 | **PASS** | js/config.js:145-152、js/main.js:125-152,349-359,532 与 js/ui.js:180-189,269-283 实现 6 种战术模组（过载连锁电弧、快速泵动装填、战术滑铲推进、钨芯穿甲弹头、低温虹吸装甲、超频散射电容），每清 2 波冻结模拟并弹出三选一卡片（支持 1/2/3 快捷键与点击）及左下徽章展示，[C] 滑铲自带低姿镜头压低与加速冲击。 |
| 中英双语（EN/ZH）实时切换与响应式 HUD / 移动端触控 | **PARTIAL** | js/i18n.js 定义 107 组 100% 对称中英词条，支持设置按钮与 L 键实时切换并持久化（V3 01_initial.png / 02_gameplay.png / 03_feature.png 全中文无溢出）；css/style.css:145-169 提供 <=860px 与 <=620px 响应式断点。但移动端触控层 #touchUI（css/style.css:130-139）直接与左下 #hp 及右下 #am 坐标重叠遮挡，开火键缺 touchcancel，且波次横幅 WAVE 前缀与触控按钮 JUMP/FIRE 遗漏中文化。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：从 V2 膨胀失控的 2,124 行单文件重构为 11 个原生 ES 模块 + 本地 vendor/，是本轮最成功的工程跃升。js/config.js 做到零 DOM/WebGL 依赖从而同时服务运行时与 Node 单测；资源生命周期显著规范（成对 addNoAO/removeNoAO、CubeRT 释放、全池 resetFxPools、全静态字典安全渲染无 XSS 风险）；固定时间步长 FixedStepper 彻底解耦了帧率与物理/计时耦合。主要短板在于战斗射线求交与实体几何常量尚未抽离为纯函数可测单元，导致新改动的弱点判定公式与 Boss 破盾分支缺少单测守门；触控层布局亦未与 HUD 面板做互斥排布。
- **核心工程亮点**：
  - 彻底实现 100% 离线原生 ES 模块化：index.html:9-16 importmap 全量指向本地 vendor/ Three.js r170 与后处理链，Chrome 实测 externalRequests=0、local404s=0，零构建依赖且首帧即稳跑 61 FPS。
  - js/config.js:313-341 FixedStepper 与 js/main.js:804-806 彻底根治暂停偷时与刷新率漂移，在 paused 与 modPickerOpen 双冻结态下确保零物理步进、零时钟累加与零回血漏洞。
  - js/weapons.js:128-159,255-259,315-318,494-521 打磨出极具质感的第一人称武器状态机：SG-12 单发泵动装填、随时开火无缝打断、确定性泵动音效计时器（零 setTimeout 竞态）及左手腕表同步拉泵动画。
  - js/engine.js:77-88,449-473,502-503 实现无泄漏的 noAO 成对注册与 Bake CubeRT 释放，并彻底解耦动态分辨率缩放（applyScale）与阴影贴图销毁重建，支持帧率回稳自动平滑恢复。
- **残余 / 新检出缺陷**：
  - **[High] `js/weapons.js:282-286,378-382; js/entities.js:312`**：Phase 1.5 收紧 KR-4 自爆车弱点时引入数学不可达回归：traceRay() 对自爆车以半径 0.47m 球体（球心 y=b.pos.y+0.34）求交，而电弧核心 b.core 位于局部 (0,0.47,0.04) 距球心仅 0.136m。由三角不等式，球面命中点 _hp 到核心球心 _cw 的最小距离恒 >= 0.47-0.136 = 0.334m（prime 震动极限 0.3186m），永远无法满足 L381 `_hp.distanceTo(_cw) < 0.205`（十万发直瞄核心射线测试暴击数为 0）。（影响：KR-4 自爆车弱点暴击（2x 伤害）及其标志性的 4m 范围 55 伤 chainCrit 连锁 EMP 殉爆在 V3 中 100% 无法触发，直接损失地面战术反制手段并拉低速通暴击率评级（常规躯干击杀与通关流程不受阻断）。）
  - **[Medium] `js/weapons.js:413-419; js/entities.js:664-667`**：使用 VK-9 卡宾枪将 AEGIS-09 Boss 正面脉冲护盾耗至 0 时（L414 `bs.shieldHp = Math.max(0, bs.shieldHp - 6)`），遗漏了类似 SG-12（L407-411）与冷却罐（entities.js:466）的破盾触发块（未设置 bs.shieldRegenT=8.5、bs.empT 与 shieldBreak 播报）。因 bs.shieldRegenT 初始为 0，下一帧 60Hz tick 执行 entities.js:666-667 时会立即判定 <=0 并瞬间将护盾恢复至 65%（143 HP）。（影响：玩家用 VK-9 补掉 Boss 残余护盾时护盾会在 16.7ms 内凭空弹回 65% 且无瘫痪窗口，造成明显的战斗反馈错乱。）
  - **[Medium] `css/style.css:22-24,130-163; js/main.js:738,767-768`**：移动端触控层 #touchUI（z-index:3）中的虚拟摇杆 #tMove（left:24px; bottom:28px; 132×132）与动作区 #tActs（right:22px; bottom:28px）直接压在左下生命面板 #hp（left:18px; bottom:20px）与右下弹药面板 #am（right:18px; bottom:20px）之上；同时 #tbFire 仅监听 touchstart/touchend 而缺 touchcancel，且进入暂停/结算/主菜单时从未移除 touchUI.on 导致触控控件透出半透明菜单背景。（影响：触屏设备上游玩时血量与弹药读数被摇杆和按钮遮挡，系统手势打断触控易导致持续自动开火卡键。）
  - **[Low] `js/main.js:308; index.html:47,49; js/weapons.js:369-375,389-395; js/config.js:131`**：① js/main.js:308 波次横幅硬编码英文前缀 `WAVE ${G.wave} · ...`（V3 02_gameplay.png 实拍呈现中英混排 `WAVE 1 · 变电站前哨肃清`），且 index.html:47,49 触控按钮 JUMP/FIRE 未纳入 i18n；② empChain 模组仅在同类敌机间跃迁（无人机→无人机、自爆车→自爆车），未跨敌种或对 Boss 传导；③ js/config.js:131 压力罐校验碰撞半宽（0.34）与 js/world.js:404 实际碰撞半宽（0.24）存在轻微数值漂移。（影响：不影响核心运行与稳定性，仅造成轻微中英文案一致性与数值说明偏差。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：内置单测 node test/verify.mjs 耗时 52ms 全量 4/4 通过（exitCode=0，无需外部端口）；所有 JS/MJS 文件 node --check 零语法错误。Chrome 实测（v3-playtest-results.json）表现极稳：冷加载 3748ms，初/末帧率稳定 61 FPS，全程 0 consoleError、0 consoleWarning、0 pageError、0 local404、0 externalRequest、0 阻塞弹窗；visibilitychange 切后台事件派发成功并准确触发中文自动暂停与横幅隐藏（pauseBannerHidden=true）。需注：本次全局自动化实测未包含独立移动端截图（04_mobile.png）采集，移动端触控重叠为源码/CSS 静态核验发现。
- **视觉、HUD 与移动端**：对比 V2 与 V3 实测截图，视觉与 UI 完成度实现大幅跃升：V3 01_initial.png 完整呈现中文主菜单、双模式高亮按钮、新增红漆发光冷却压力罐及其湿地面反射与语言切换栏，字距与层级干净无溢出；V3 02_gameplay.png 展示切换后的 SG-12 青色导轨与全息准星，#banner p 三层阴影在强光混凝土墙与灯管前清晰锐利（彻底根治 V2 02_gameplay.png 横幅发白问题），仅存 `WAVE 1` 英文前缀混排小瑕；V3 03_feature.png 采用高不透明度暗色磨砂背板并瞬隐底层横幅，彻底根治 V2 03_feature.png 的 PAUSED/SUBLEVEL 07 严重叠字。桌面窄屏断点（<=860px / <=620px）规则合理，但触控态下 #touchUI 与 #hp/#am 重叠仍待调整。
- **玩法深度与手感**：V3 的战术纵深与手感较 V2 迈上全新台阶：60Hz 固定步长与 SG-12 单发装填+随时开火打断显著改善近战节奏；可引爆冰雾冷却罐、Sector 08 气闸 Boss AEGIS-09（逼迫玩家在 SG-12 电磁破盾与绕背击核间做战术抉择）以及无尽模式 6 种 3 选 1 模组和 [C] 滑铲大幅拉长了重玩寿命。美中不足在于自爆车弱点判定阈值过严导致核心暴击与连锁殉爆完全失效，加之 VK-9 破盾触发 Boss 瞬回护盾的边界 Bug，削弱了部分高技巧正反馈；修补这两处小改动即可达到 S 级打磨水准。

#### 5. 后续建议
- 【高优热修】修复 KR-4 自爆车核心暴击不可达（js/weapons.js:282-286,379-382）：在 traceRay() 中单独对 b.core 球体（半径 ~0.18m）做射线求交标记 coreHit，或将球面判定改为射线到 _cw 的点线距 < 0.19m，恢复自爆车暴击与 chainCrit 连锁 EMP 殉爆并补入 Node 几何单测。
- 【中优热修】修复 Boss AEGIS-09 被 VK-9 破盾瞬间回盾（js/weapons.js:414）：在 VK-9 护盾扣血分支补齐 `if (bs.shieldHp <= 0)` 破盾瘫痪、8.5s 护盾再生冷却与 shieldBreak 播报逻辑（建议抽取共用 damageBossShield() 函数）。
- 【中优热修】优化移动端触控层防遮挡（css/style.css:130-163; js/main.js:226,249,264,767）：触控模式激活时将 #hp/#am 上移至顶部副栏或避让摇杆/按钮区域，为 #tbFire 补齐 touchcancel 监听，并在 pause/endScreen/toTitleMenu 时隐藏 #touchUI。
- 【低优打磨】补齐 js/main.js:308 波次横幅 `WAVE {w}` 与触控按钮 JUMP/FIRE 的 i18n 词条，扩展 empChain 模组支持跨敌种电弧传导，并让 world.js 与 config.js 共用同一套压力罐碰撞尺寸常量。

---

<a id="v3-duel-knights"></a>
### Duel Knights V3 (`duel-knights-v2`) — **SHIP_WITH_MINOR** | 评级：**B → A**

- **分类**：Action & Adventure / 3D 冷兵器弹反格斗 | **源码目录**：[iterations/duel-knights-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/duel-knights-v2)
- **代码规模演进**：V2 (21 文件 / 3,948 行) → V3 (34 文件 / 4,935 行，1580.4 KB，语法错误 0)
- **四维评分演进**：综合 **8.5 → 8.5 → 9**（玩法 8.5→8.8→9.2 · 视听 8.5→8.7→8.9 · 手感 8.5→8.2→8.8 · 代码 8.5→8.3→8.9）
- **自带验证脚本**：`test/verify.mjs` PASS (11063ms, 需外部端口 3502)（质量评级：**Medium** — test/verify.mjs（423 行）并非表面字符串测试，而是基于真实 Headless Chrome + Metal WebGL 的高密度回归套件，覆盖 61 FPS、7 次切场显存泄漏、Varkos 0ms/60ms 弹反、火盆保处决硬直、roundEnd 后台暂停与音频挂起、PracticeBrain l2 连段、手柄 hitStop 锁存与防穿透、Starfall 刺柱与相机点积、Wyrmfire 喷发、validRun/XSS 注入及锦标赛营地词条，在存在 :3502 静态服务时 11.06s 全部通过（exitCode=0）。但存在两项明显工程短板：（1）未自启 HTTP 服务，直接执行 `node test/verify.mjs` 因硬编码 `http://127.0.0.1:3502` 报 ERR_CONNECTION_REFUSED（standaloneExitCode=1，requiredExternalServerOnPort=3502），且首行硬编码本机绝对路径 playwright-core 与 macOS Chrome 路径，脱离环境即不可复现；（2）遗漏关键断言——zhTitleCheck 仅测水平 scrollWidth 未测垂直裁切、listsCampRes 测得 overflowY=true 却未断言、hudOverlap 仅测单人决斗未测锦标赛带赐福/词条徽章场景，亦缺少移动端视口与 #ptbDot 显示校验。）
- **Chrome 端到端遥测**：FPS=60 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/duel-knights-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/duel-knights-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/duel-knights-v2/03_feature.png)
- **终审定论**：达有条件放行标准：V2高危战斗缺陷清零，离线化与锦标赛休整跃升显著，仅余中文底栏裁切、测试外置端口等轻度瑕疵。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] 重击弹反预警窗口偏移与 90Hz DOM 刷写 | High | **FIXED** | src/combat.js:112-136 将 hitEta 改为 wind+act*0.55、inWin 改为 rem<=pw*0.85，并在 active 前 75% 维持刀刃金闪与 enemyTrack；引入 lastTipStage 去重且 src/main.js:38-47 缓存文案/类名，index.html:257 移除 aria-live='polite' 消除 90Hz DOM 刷写。test/verify.mjs 实证 Varkos 重击金闪后 0ms/60ms 按 Space 弹反成功率 100%（parryResults.t0/t60 均为 parried=true）。 |
| [High] #parryTip 遮挡血耐栏问题 | High | **PARTIAL** | index.html:156 将 #parryTip 移至 top:112px 并改为 max-width:min(90vw,520px)、white-space:normal；单人决斗与训练场下血条/耐力条与 .side（bottom:105px）均实现 0 重叠（hudOverlap: overlapLeft=0, overlapRight=0）。但实机复测锦标赛半决赛首回合时，.side 内渲染 #boonPills/#eAffixPills 使 .side 底部下延至 132px，#parryTip（x:386..894, y:112..142）仍与左右赐福/词条徽章各重叠 82×20px（1646px²），未遮挡血耐条但存在残留 HUD 压边。 |
| [High] 手柄边沿输入丢失/重复与退出暂停误翻滚 | High | **FIXED** | src/gamepad.js:14,73-84 新增独立 latch 缓冲与 latchCombat()/consumeCombat()/clearLatch()，由 90Hz 物理子步 playerIntent()（src/main.js:608）单次消费，彻底消除 hitStop 吞键与多子步重复；src/main.js:786-792 在 padMenuStep() 消费菜单操作后清空 latch 并置 menuConsumed=true，阻断同帧战斗输入；src/main.js:794-801 补齐练习场十字键切 6 档钻研/开关时间轴/重置。test/verify.mjs 实证 hitStopAttacked=true、pauseNoDodge={paused:false,state:'free'}、padDrillAfter='heavy'。 |
| [High] 火盆/岩浆覆写处决硬直与 7.2~7.8m/s 双重击飞 | High | **FIXED** | src/combat.js:94-100 在 burst=true 时判断 open=(D.state==='parried'\|\|D.state==='broken')，保留原处决状态与较长 stDur，仅施加 1.8m/s 轻推；非处决/非霸体时统一为 3.2m/s 单次击退；src/arena.js:347-351 与 414-419 均已移除调用方二次 addScaledVector 叠加。test/verify.mjs 实证火盆爆发后敌方保持 state='parried'、stDur=1.1、speed=1.8、hp=92。 |
| [High] PracticeBrain 轻击连段断链（600 子步 0 次派生 l2） | High | **FIXED** | src/brain.js:182,198-201,218,229,235 改为追踪 chainTarget 与 chainSerial，仅在 st>=wind+act-0.04 临近派生窗时写入 I.light，避免 0.30s 预输入缓冲提前过期。test/verify.mjs 实证 2 Light 模式 600 子步稳定打出 uniqueAtks=['l1','l2','l3']，4 Feint Mix 轻连段同步修复。 |
| [High] Starfall 圣柱隔人弹刀（D.pos.y===0 距离偏差） | High | **FIXED** | src/combat.js:12,158-180 调整为先测拼刀/盾防/受击胶囊得到精确 hitPt，再用纯 2D 水平距离 dist2XZ(_a,pHit.pt)<dist2XZ(_a,hitPt)-0.08 比较前后，命中敌人后直接结算并 return，跳过身后圣柱弹刀。test/verify.mjs 实证 Corvin 长矛刺中圣柱前敌人返回 damaged=true、deflected=false（hp 100->93）。 |
| [Medium] 后台音频挂起、roundEnd 暂停、Snd.stopTell 与 tipTimer 冻结 | Medium | **PARTIAL** | src/audio.js:55-57 补齐 suspend()/resume()/suspended；src/main.js:505,590,594-597 在 setPause 与 visibilitychange 中覆盖 roundEnd、调用 Snd.stopTell() 与 Snd.suspend()；src/main.js:762 暂停时停止倒扣 tipTimer。但存在新引入边界缺陷：src/audio.js:56 的 resume() 依赖 !muted，而 toggle()/mute(false)（src/audio.js:58,61）未调用 ctx.resume()，实机复测「按 M 静音→按 P 暂停→恢复→再按 M 取消静音」后 Snd.suspended 仍为 true，战斗无声。 |
| [Medium] Starfall 面朝圣柱镜头前跳穿体 | Medium | **FIXED** | src/main.js:722 将 clipCameraArena 起点由前方 2.6m 注视点 _cl 改为玩家自身肩高坐标 _co.set(P_.x,1.45,P_.z)。test/verify.mjs 实证玩家在 r=3.5m 面朝 r=4.55m 圣柱时 camDot=-3.973<0，相机稳居身后无穿体。 |
| [Medium] 练习场强制 Pointer Lock 与手柄无法切换木桩 | Medium | **FIXED** | src/main.js:552-554,598 取消练习场进场与点击画布的自动 Pointer Lock，放行 #practiceBar 鼠标直点；src/main.js:92-95,498,579 新增 Tab 与按钮切换锁定并配合 manualUnlock 避免误弹暂停；src/main.js:794-801 接入十字键切钻研。test/verify.mjs 实证可直接点击 #practiceBar button[data-drill='light'] 且十字键切至 heavy。 |
| [Medium] restNote innerHTML XSS 与 validRun boons 去重/上限校验 | Medium | **FIXED** | src/main.js:324-328 改为 document.createElement('p') + sub.textContent=r.restNote；src/lists.js:205-207 在 validRun() 严格校验 boons/offer 去重（Set.size）、长度 <=3、BOON_MAP 合法性及 armor 有限值区间。test/verify.mjs 实证 dupRejected=true、over4Rejected=true、xssTriggered=false 且 imgCount=0。 |
| [Low] 边角打磨项（resetPractice 清顿帧、互推二次碰撞、punish 避障、鼠标防抖、火盆光源、V1 存档迁移） | Low | **FIXED** | src/fx.js:50-53 与 src/main.js:98 新增 FX.reset() 清理 hitStop/slowT/glints；src/main.js:669-672 互推后补做 ARENA_R 与 collideArena() 二次约束；src/brain.js:167 将 arenaAiSteer() 接入 punish 追击；src/main.js:544 提高鼠标切换阈值至 >6px；src/arena.js:156-174 移除内场火盆动态 PointLight；src/save.js:35-38 实现 V1 只读一次性迁移。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| The Lists 锦标赛真·战略休整与对手冠军词条 | **PASS** | src/lists.js:59-65,108-146,180-188 实现跨回合护甲完好度（run.armor，每战磨损 20%–52%，按缺损折减最大生命并提高格挡耗耐）、战间三选一策略（修补护甲回满+8 MaxHP / 磨砺兵刃下场+15%伤+12%甲 / 3选1赐福）及 4 种实战生效的对手词条（ironwall/tempest/emberblade/juggernaut，半决赛 1 条、总决赛 2 条）；src/main.js:56-61,311-374 在休整营地与战斗 HUD（#boonPills/#eAffixPills）同步展示并经 verify.mjs 实证生效（sfAffixes 1条、fnAffixes 2条、磨砺与铁壁徽章实装）。 |
| 练习场可视化弹反时间轴（Parry Timing Bar） | **PASS** | index.html:149-155,253-256、src/combat.js:112-119 与 src/main.js:619-621,730-754 落地顶部居中实时招式时间轴，直观区分红段起手蓄力、金段真实 PARRY_WINDOW 与白线播放头，并在 02_gameplay.png 实测截图清晰呈现、与上下 HUD 零遮挡；支持 G 键与手柄上键开关。需指出同帧极限弹反时因 enemyTrack.active 即时关闭且 else 分支未显示 #ptbDot，白点会出现漏显瑕疵（已记入 remainingOrNewBugs）。 |
| 中英双语实时切换（src/i18n.js） | **PARTIAL** | src/i18n.js（222 行）完整覆盖 7 位骑士名号/传记/4 招专属技、3 座竞技场、8 项赐福、4 项对手词条、营地策略与训练房 HUD，顶栏按钮与设置页均可即时切换并持久化。但存在两处真实缺陷：（1）01_initial.png 与实机测量确认 1280×720 简体中文标题页 scrollHeight=748px，底部「战斗指南 / 设置」被裁切 14px；（2）实机复测战斗中通过「暂停→设置」切语时，#pName/#eName/#roundLabel/#boonPills/#eAffixPills 未同步刷新，且 applyI18n() 调用 refreshArena() 错误地把锦标赛星陨回廊标签覆写为单人选场灰烬庭院。 |
| Three.js 本地离线化与 Courtyard 火盆光源优化 | **PASS** | vendor/three/ 完整内置 Three.js 0.160.0 ESM 与 10 个 postprocessing/shader 插件，index.html:233-236 importmap 纯本地指向，v3-playtest-results.json 与本次实机复测均确认 externalRequests=0、local404=0；src/arena.js:156-174 为 Courtyard 4 座内场火盆改用程序化径向渐变贴片（ibGlowTex）+ 地面光环替代动态 PointLight（intensity=0），clearArena() 连续 7 次跨场切换纹理数严格回归 36/36，零显存泄漏且稳定 60–61 FPS。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V2→V3 保持了零构建工具、高内聚原生 ES 模块架构（21 文件 3948 行扩展至 34 文件 4935 行，其中 11 个为 vendor/three 本地库），成功补齐离线运行、双语词典、手柄 90Hz 子步锁存解耦、程序化火盆光晕降耗及 V1→V2 只读存档迁移，clearArena() 依旧保持零 GPU 泄漏纪律。主要短板集中在跨界面状态同步不够闭环：applyI18n() 未区分战斗/锦标赛态、Snd.resume() 与 mute() 缺少状态联动、#ptbDot 渲染依赖瞬时 enemyTrack.active，以及 720p 纵向空间在高信息密度界面下裕量偏紧。
- **核心工程亮点**：
  - 零外网全离线与零显存泄漏：vendor/three/ 本地托管 Three.js 0.160.0 全套后处理链，配合 src/arena.js:24-38 的 Set 去重回收与 156-174 行内场火盆程序化贴片去光源化，连续 7 次跨场切换纹理恒定 36 且维持 60–61 FPS、0 告警。
  - 物理子步与渲染帧的精准解耦：src/gamepad.js:73-84 独立 rising-edge 锁存缓冲叠加 src/main.js:786-792 菜单消费阻断，根治了 hitStop 顿帧丢键、多子步重复触发与退暂停误翻滚三大手感顽疾。
  - 可验证的底层战斗修正闭环：src/combat.js:112-136 将重击预警对齐至 wind+act*0.55 真实触碰帧并消除 90Hz DOM 刷写，src/combat.js:158-180 改用纯 2D XZ 距离先测受击胶囊再判柱子弹刀，兼顾公平性与打击感。
  - 有策略深度的锦标赛资源循环：src/lists.js:59-65,108-146 将跨回合护甲磨损直接折算进血量与格挡耗耐，使修甲/磨刀/赐福三选一与半决赛/总决赛敌方词条（ironwall/tempest/emberblade/juggernaut）形成真实构筑博弈。
- **残余 / 新检出缺陷**：
  - **[Medium] `test/verify.mjs:1,4,352,376`**：自带回归脚本未内置临时静态服务器，硬编码外部端口 http://127.0.0.1:3502 与本机绝对路径 playwright-core（直接运行 standaloneExitCode=1 报 ERR_CONNECTION_REFUSED）；同时 zhTitleCheck 未检测纵向裁切，listsCampRes 记录 overflowY=true 却未加断言。（影响：CI 或其他开发机无法直接执行一键回归，且漏检了中文标题页底部裁切与锦标赛休整页轻微溢出。）
  - **[Medium] `src/audio.js:55-61`**：Snd.resume() 仅在 !muted 时恢复 AudioContext，而 Snd.toggle()（58 行）与 Snd.mute(false)（61 行）取消静音时未调用 ctx.resume()。（影响：玩家在静音状态下按 P 暂停或切后台，回来后恢复战斗再按 M 取消静音，AudioContext 会持续停留在 suspended 状态（实测 afterUnmuteSuspended=true），整局完全无声直至点击触发 Snd.init() 的菜单按钮。）
  - **[Medium] `src/main.js:452-484`**：战斗中经「暂停→设置」切换语言时，applyI18n() 未刷新战斗 HUD 的 #pName/#eName/#roundLabel/#boonPills/#eAffixPills，且通过 buildSelect()->refreshArena() 无条件用单人模式选场（game.sel.arena）覆盖了锦标赛当前场地的 #arenaLabel。（影响：实机验证在锦标赛半决赛（星陨回廊）中切为英文后，底部场地名错误变为 Ashen Courtyard，且双方姓名、回合标题与赐福/词条徽章残留中文形成中英混排。）
  - **[Medium] `index.html:156`**：#parryTip 位于 top:112px 且 max-width:520px（居中跨度 x:386..894），在锦标赛半决赛/总决赛首回合存在赐福与敌方词条徽章时，左右 .side 底部延伸至 y=132px（x:28..468 / 812..1252）。（影响：1280×720 实机复测确认 #parryTip 与左右 .side 的徽章区域各重叠 82×20px（1646px²）；虽已不再压住血耐条，但仍造成锦标赛首回合 HUD 局部叠字。）
  - **[Medium] `index.html:96,231`**：1280×720 简体中文模式下，中文字体行高使 #title 内容总高增至 748px（高于英文版 734px），底部「战斗指南 / 设置」按钮下沿达 y=734px；同时锦标赛战间休整页 #lists 在同时展示赛程树、3 张营地策略卡与 3 张赐福卡时高度达 732px。（影响：01_initial.png 实测截图清晰可见中文标题页底部「战斗指南 / 设置」被裁切约 14px，需滚动才能完整露出；休整页亦有 12px 轻微滚动溢出（主按钮仍完整可见）。）
  - **[Medium] `src/main.js:619-621,743-753`**：练习场极限同帧弹反时，playerIntent() 记下 barPressU 后同子步 resolveBlock() 弹反成功，updateTelegraph() 立刻将 enemyTrack.active 置为 false；随后的 updateTimingBar() 走入 else 分支（748 行）却从未移除 #ptbDot 的 hidden 类或更新其 left，且若白点已显示，旧白点会在下一次出招初期（barPressSerial!==tr.serial 但 barPressTimer>0）残留。（影响：实机复测确认同帧精准弹反后 dotHiddenAfterRender=true，训练房时间轴反而缺失最关键的成功弹反白点反馈。）
  - **[Low] `index.html:41-42,382 & src/lists.js:218`**：index.html:382 启动超时报错文案仍残留“Three.js loads from a CDN”过时描述；移动端 390×844 下底部 #help 因 white-space:nowrap 宽达 723px 水平溢出，且全作无触控操作控件；src/lists.js:218 的 validRun() 仅检查 typeof bonusHp==='number' 未拦截 NaN/Infinity 或异常大值。（影响：仅影响极少数异常启动提示、存档手动篡改及手机端游玩（当前产品定位为桌面键鼠/手柄体验）。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：v3-playtest-results.json（1280×720 端口 3699）与本次独立只读 Chrome 复测均录得 60–61 FPS，consoleErrors=0、consoleWarnings=0（保持零 PMREM 告警）、pageErrors=0、local404s=0、externalRequests=0、dialogs=0，visibilitychange 在练习场与 roundEnd 阶段均可靠自动暂停并挂起音频。自带 test/verify.mjs 经外部 :3502 服务驱动时 11.06s 全部通过，但直跑会因缺内建 HTTP 服务而退出码 1。
- **视觉、HUD 与移动端**：对比 V2 与 V3 截图（01_initial/02_gameplay/03_feature.png）：V3 中文化排版典雅统一、Courtyard 内场火盆贴片光晕与火焰层次分明且无性能抖动、Practice Yard 顶部弹反时间轴与底部双排钻研栏布局清爽、visibilitychange 暂停遮罩层次清晰。主要视觉瑕疵集中在 1280×720 中文标题页底部「战斗指南 / 设置」被裁切 14px（01_initial.png 可见）、锦标赛休整页 12px 轻微滚动、锦标赛首回合 #parryTip 压住赐福/词条徽章边角，以及 390px 移动端底栏 #help 横向溢出且缺少触控方案。
- **玩法深度与手感**：undefined

#### 5. 后续建议
- 修复 test/verify.mjs 自包含运行能力：在脚本顶部内置 node:http 临时静态服务器（监听随机空闲端口 0）并在 finally 关闭，改用相对路径解析 playwright-core，同时补充 #title/#lists 纵向溢出、锦标赛 HUD 徽章零重叠与 #ptbDot 显示断言。
- 修复 src/audio.js:58,61 音频状态联动：在 Snd.toggle() 与 Snd.mute(false) 取消静音且 !game.paused 时主动调用 resume()，根治静音态暂停后恢复无声的问题。
- 修复 src/main.js:452-484 战斗中切语刷新：在 applyI18n() 中同步更新 #pName/#eName/#roundLabel/#boonPills/#eAffixPills，并在 game.bout 激活时使用 game.bout.arena 渲染 #arenaLabel 而非单人选场。
- 微调 720p 纵向布局与 HUD 间距：在 index.html 收紧 @media(max-height:800px) 下 #title 与 #lists 的垂直外边距消除 14px 中文底栏裁切与 12px 休整页溢出，将 #parryTip 移至 top:138px 或限宽至 340px 彻底避开锦标赛赐福/词条徽章，并同步修正 index.html:382 过时的 CDN 提示文案。
- 修复 src/main.js:743-753 弹反时间轴白点渲染：将 #ptbDot 的显隐与位置更新移出 if(tr.active) 仅依据 barPressTimer>0 && barPressU!==null 控制，并在敌方新招式起手（serial 变化）时自动清旧点。

---

<a id="v3-emberdeep-tomoshimori"></a>
### EMBERDEEP ― 燈守りの坑道 V3 (`emberdeep-tomoshimori-v2`) — **HOLD** | 评级：**B → B**

- **分类**：Action & Adventure / 2D 俯视角地牢 ARPG | **源码目录**：[iterations/emberdeep-tomoshimori-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/emberdeep-tomoshimori-v2)
- **代码规模演进**：V2 (9 文件 / 5,344 行) → V3 (11 文件 / 6,746 行，364.1 KB，语法错误 0)
- **四维评分演进**：综合 **8.5 → 8.2 → 8.6**（玩法 8.5→8.6→9.1 · 视听 8.5→8.2→8.8 · 手感 8.5→7.8→8.4 · 代码 9→8→8.2）
- **自带验证脚本**：`test/sim.test.js` PASS (352ms)（质量评级：**High** — 项目自带 test/sim.test.js（634 行，node:test 零外部端口独立运行，20/20 PASS，耗时 155–352ms）覆盖质量高：包含严格的零 DOM 断言、30/60/120/144Hz 按位一致、顿帧保输入、100 天（500 层）每日深渊零重叠扫描、145 条 V1 存档无损迁移、独立祭坛 RNG、Boss 重燃防刷分、RLE 回放按位复现与 3 组羁绊行为断言，无表面字符串凑数。但存在关键测试盲区：全部 20 项用例仅覆盖纯逻辑层（data/i18n/sim），缺乏浏览器端主循环与 UI 集成回归（尤其是每日深渊死亡/通关后点击「回放本次录像」与种子弹窗异常输入），致使 js/main.js:119-133,356-361 的回放卡死崩溃漏网。）
- **Chrome 端到端遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/emberdeep-tomoshimori-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/emberdeep-tomoshimori-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/emberdeep-tomoshimori-v2/03_feature.png) · [04_mobile.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/emberdeep-tomoshimori-v2/04_mobile.png)
- **终审定论**：V2全部阻断缺陷已清零且V3羁绊/插值/重构扎实，但浏览器录像回放缺flags.hints会冻死主循环，须修补后放行。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] 每日深渊刷怪卡死油桶/火盆与矿车压宝箱 (js/data.js:358-401) | High | **FIXED** | js/data.js:413,434-580 重构为位掩码占位表 occ (OCC_SOLID/OCC_RAIL/OCC_SAFE/OCC_ENEMY) 与确定性最近空位搜索 findFreeInRect()，按安全区→独立矿车整段轨道→对侧木箱/宝箱→书架/坑洞→全部火盆→全部油桶→敌人顺序放置。test/sim.test.js:259-330 连续 100 天（500 层）全绿，独立复测连续 365 天（1,825 层）0 处重叠且 BFS 营地至 Boss 房 100% 可达。 |
| [High] 装备栏/大灯菜单超 8 项溢出画布无滚动 (js/main.js:464,481-495) | High | **FIXED** | js/ui-menus.js:81-104,219-301 重构为最多显示 MAX_VIS_ROWS=8 行（总面板高上限 562px，底边 y=634<720）的裁剪滚动列表（ctx.clip + 侧边滚动条 + ▲/▼ 提示），js/main.js:285-296,306,314-316 接入鼠标滚轮、触屏纵向拖拽与键盘上下键 ensureMenuVisible 自动跟随，鼠标命中按 +m.scroll 偏移校准；03_feature.png 实测装备面板排版完整无溢框。 |
| [High] 战役插入机关导致实体 ID 偏移破坏 V1 存档兼容 (js/data.js:114-116) | High | **FIXED** | js/data.js:138-168 将实体 ID 改为稳定坐标键 (zone.kind@x,y)，同时为非 V2 专属实体记录 s.v1Id；js/data.js:359-410 实现纯函数 EMB.getV1IdMap() 与不污染原对象的 EMB.migrateSave()，js/main.js:97-104 仅读取 emberdeep.save.v1 迁移后写入 emberdeep.save.v2。独立对照原版 V1 games/emberdeep-tomoshimori/js/data.js 逐项比对，145/145 个 V1 实体坐标与类型 100% 精确一致（0 错位），test/sim.test.js:332-380 单测通过。 |
| [High] 每日深渊祭坛 3 选 1 共享主 RNG 破坏确定性 (js/sim.js:36,811-855) | High | **FIXED** | js/sim.js:958-1004 的 openDraft(sourceId) 改用独立派生的 EMB.makeRng((this._seed ^ EMB.hashStr(sourceId + '\|' + zoneId)) >>> 0)，彻底脱离战斗/掉晶共享 this.rng；test/sim.test.js:382-400 验证打碎营地木箱并额外消耗 40 次主 RNG 后，同日同祭坛 3 选 1 池仍 100% 一致。 |
| [High] 第 5 层 Boss 房 relight:true 火盆无限刷分/刷血漏洞 (js/sim.js:625-656) | High | **FIXED** | js/sim.js:43,749-787 新增 flags.brazierRewarded 首次领奖标记，仅首次点燃触发连锁累加、积分、矿晶、回血与净炎爆发；被吞火者吹灭后重燃仅恢复照明、压制暗影外衣并给与 +8 闪火能量（js/sim.js:784-787）。test/sim.test.js:402-431 连续 3 轮吹灭重燃断言 0 额外积分/HP/矿晶/连锁通过。 |
| [Medium] 顿帧 hs>0 期间静默吞掉翻滚/攻击/油瓶输入 (js/sim.js:275-279,312-314) | Medium | **FIXED** | js/sim.js:414-419 在 G.update() 顿帧期间保留 _latched 不清空，并立即将 attack/roll 写入 p.bufAtk/p.bufRoll，待 hs 归零后于首个仿真步完整派发（含 flask 等一次性输入）；test/sim.test.js:56-81 验证翻滚、油瓶与攻击均不再被顿帧吞掉（注：直接调用 G.step() 绕过 G.update() 时非 atk/roll 的 _latched 未消费，已记为 Low 瑕疵）。 |
| [Medium] 触控模式切换粘连与内宽<=960误伤桌面分屏 (js/main.js:151-170,991-997) | Medium | **FIXED** | js/touch.js:25-31 改为基于 pointer: coarse、S.touchDetected 或 (hasTouch && innerWidth<=1180) 判定，不再误伤无触屏桌面分屏；js/touch.js:40-44 在 updateVisibility() 追踪 prevBodyMode，任意离开 mode==='play' 的状态切换自动调用 resetTouch() 清理摇杆与连挥状态。 |
| [Medium] 切回前台暂停页 BGM 偷跑与 window.blur 不自动暂停 (js/main.js:279-289,1033) | Medium | **FIXED** | js/main.js:263-277 为 window.blur 与 visibilitychange 均补齐 clearInputs() + play 态自动 openPause(true) + A.suspend()，切回前台仅在 S.mode !== 'menu' 时调用 A.resume()，且主循环 js/main.js:621 改为 if (S.mode !== 'menu' && !document.hidden) A.tick()，彻底杜绝暂停态 BGM 偷跑。 |
| [Medium] 顶栏遮挡地图/移动端标题、英文 HUD 溢框、每日结算第 6 行错配与 emoji、油桶飞越坑洞与移动端提灯劫持 | Medium | **FIXED** | index.html:62-75 在 body.mode-map 与窄屏/矮屏 body.mode-title 将 #top-bar 移至右上角避让标题；js/main.js:433,460-464 为 emberBuff 与武器框改用 measureText 动态定宽并在触控态停靠左上 HUD 下方；js/ui-menus.js:56-70,560-573 将每日结算第 6 行拆为独立最大连锁行与纯矢量图标机关统计行；js/sim.js:828-838,874-879 油桶入坑即触发 pitfall 引爆且火池严格限制在 T.FLOOR；js/sim.js:675-679 doLanternAction 不再被 nearest() 劫持（test/sim.test.js:167-188,221-226 验证通过）。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 确定性输入流录像（Input Replay）+ 种子分享码 | **PARTIAL** | 纯仿真层 RLE 输入录播与回放引擎（js/sim.js:284-345,1528-1592）质量扎实：实测 800 帧 120Hz 实战（含 22 帧顿帧、祭坛 3 选 1、护符切换、3 杀 2 油桶）压缩为 296 段 RLE 且重放分数/血量/坐标/PRNG 按位完全一致；#seed= 解析、自定义种子弹窗与复制链接（js/data.js:107-135, index.html:409-418, js/main.js:146-169,233-239）均已落地。但浏览器回放接入存在阻断性崩溃回归：startReplay()（js/main.js:119-133）未初始化 S.g.flags.hints，回放期 drain()（js/main.js:356-361）在首次触发 roll/heal/flare/barrel_boom/cart_launch/swap 时即抛出未捕获 TypeError 永久中断 requestAnimationFrame 主循环；此外 parseSeedCode()（js/data.js:116）未捕获非法 '%' 导致的 URIError。 |
| 60Hz 固定步长渲染插值 + 护符羁绊共鸣 | **PASS** | js/sim.js:272-282,383 在每个固定步前执行 snapshotPrev() 记录玩家/敌人/弹幕/掉落/油桶/矿车 prevX/prevY，js/render.js:38-47,178-182,247-264,334-335,486,543,635,718-728 按 alpha=g.acc/g.fixedDt 对相机、光照、角色、油桶、矿车、弹幕、掉落及 Y 排序全面插值（仅 emissive 中敌人预警与眼睛尚取离散 e.x/e.y）。js/data.js:26-30 与 js/sim.js:112-121,484,550-569,727-746,813-848,1162-1184 完整落地「烈焰连环（飞火半径扩至 13.5 格，实测解锁主线 18 组同房火盆飞火链）」「流火瞬斩（翻滚后 1.8 倍必暴+落火+青色刀光）」「铁壁震爆（高伤再减 1+返火 3.8 格破盾引爆油桶点火盆）」3 组羁绊，并在 HUD、装备栏、3 选 1 卡片及每日结算页完整展示徽章（test/sim.test.js:563-634 全绿）。 |
| 代码结构清理 + 语义化主菜单按钮 | **PASS** | js/main.js 从 1,064 行瘦身至 663 行， cleanly 拆出 js/touch.js（198 行）与 js/ui-menus.js（601 行），通过依赖注入 init(cfg) 解耦且零外部 CDN、零 innerHTML/eval。index.html:395-406 为标题页与每日结算页提供语义化 <nav id="title-actions"> 与 data-action 钩子，01_initial.png 视觉对齐精致，v3-playtest-results.json 自动化实测成功点击「开始新冒险」直接进入战斗态（02_gameplay.png）。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V3 在架构整洁度上较 V2 有显著跃升：核心逻辑仍维持零 DOM 确定性仿真内核（js/sim.js 1,599 行）与零外部素材 WebAudio/Canvas2D 栈；原膨胀至 1,064 行的 js/main.js 成功拆分为生命周期与 HUD（main.js 663 行）、菜单/卡片/地图/结算（ui-menus.js 601 行）和触控/顶栏控制器（touch.js 198 行），模块边界清晰、零 innerHTML/eval XSS 风险、零外网请求。但跨层契约存在一处致命疏漏：main.js 长期依赖由入口函数手动挂载的 S.g.flags.hints 对象，而非在 sim.js 构造函数或 drain() 中防御性兜底，新增 startReplay() 入口时漏挂该字段直接引发主循环崩溃。
- **核心工程亮点**：
  - js/data.js:138-168,359-410 采用坐标稳定 ID + 精确剔除 V2 新增机关的 v1Id 映射表，经对照 V1 原版源码实测 145/145 个战役实体 100% 精确对应，且迁移过程纯函数化不污染旧存档键。
  - js/data.js:413-580 的四层位掩码占位矩阵（OCC_SOLID/RAIL/SAFE/ENEMY）配合确定性最近空位搜索与 3 号油桶贴靠矿车尾缓冲器设计，在 365 天 1,825 层压测中实现零重叠与 100% 连通性。
  - js/sim.js:284-345,1528-1592 的 RLE 输入录播在录入端同步使用量化后的输入步进（stepInp = q），并记录带帧号的 draftPicks 与 ops，确保 120Hz 变帧率+顿帧实战仍能 100% 按位复现。
  - js/ui-menus.js:81-104,259-291 的 ctx.clip 视窗滚动菜单与 index.html:82-150 随画布等比缩放（--s CSS 变量）的语义化 DOM 按钮层配合优雅，兼顾画风统一、无障碍与自动化可测性。
- **残余 / 新检出缺陷**：
  - **[High] `js/main.js:119-133,356-361 (js/sim.js:39-44,1530)`**：startReplay() 将 S.g 切换为 EMB.createReplayRunner(rep).g，但 Game 构造函数（js/sim.js:39-44）与 startReplay() 均未初始化 flags.hints；回放期间每帧调用 drain()，一旦录像执行到首次翻滚(roll)、喝药(heal)、闪火(flare)、油桶爆炸(barrel_boom)、矿车发射(cart_launch)或换武(swap)，js/main.js:356-361 无条件写入 g.flags.hints.* 立即抛出未捕获 TypeError: Cannot set properties of undefined，且发生在 js/main.js:650 requestAnimationFrame(frame) 之前。（影响：玩家在每日深渊结算页点击「回放本次录像」后，几乎 100% 的真实对局录像会在数秒内崩溃并永久杀掉 requestAnimationFrame 主循环，画面彻底冻死无法继续或退出回放，必须整页刷新。）
  - **[Medium] `js/data.js:116`**：EMB.parseSeedCode() 直接调用 decodeURIComponent(s) 而未加 try/catch 保护；当用户在「输入种子码」弹窗输入含单独 '%' 的字符串（如 '100%'）或访问畸形 '#seed=%ZZ' 链接时，抛出未捕获 URIError: URI malformed。（影响：自定义种子入口在非法字符输入下异常报错并中断出征流程。）
  - **[Low] `js/render.js:603-625`**：emissive() 绘制敌人攻击预警（capsule/sector/跳跃圈）与黑暗中发光眼睛时仍读取离散仿真坐标 e.x/e.y，而 drawEnemy()（js/render.js:486）已按 curAlpha 插值绘制身体。（影响：在 120Hz/144Hz 屏幕下，高速俯冲/冲刺怪物的发光双目与攻击预警相对身体存在轻微 60Hz 错位抖动。）
  - **[Low] `js/sim.js:1580`**：EMB.createReplayRunner().update(dt, speed) 中 acc 已按 dt*mul 以仿真秒累积并按 FIXED_DT 扣减，末尾 g.acc = acc / mul 重复除以倍速 mul，导致 2x 回放时插值因子 alpha 上限被压至 0.5。（影响：2 倍速录像回放时的亚帧插值范围折半，视觉平滑度略逊于 1 倍速。）
  - **[Low] `js/sim.js:374-378`**：若外部直接调用 G.step(inp)（而非经过 G.update()）并在顿帧 hs>0 期间传入 flask/interact/lantern 等一次性输入，G.step() 将其写入 this._latched，但后续直接调用 G.step({}) 不会消费 this._latched。（影响：浏览器主循环走 G.update() 不受影响，但纯逻辑单测或外部仿真脚本直接逐帧调用 G.step() 时非攻击/翻滚类顿帧输入会滞留失效。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：Chrome 自动化实测（v3-playtest-results.json）与节点自测表面表现极佳：加载 2453ms、初/终态稳定 61 FPS、0 consoleError、0 consoleWarning、0 pageError、0 local404、0 externalRequest、移动端 0 报错，且内置 20/20 Node 确定性测试 155ms 全绿。但自动化与自测均未覆盖「每日深渊结算→点击回放本次录像」与「输入含 % 种子码」路径，深度代码审查与定向复现证实浏览器录像回放会因 flags.hints 未定义在首次翻滚/引爆油桶时抛出 TypeError 并永久冻死主循环。
- **视觉、HUD 与移动端**：对照 V2 与 V3 截图改善显著：01_initial.png 标题页 4 枚语义化按钮精致对齐且信息层次清晰；02_gameplay.png 终于实机进入中文废弃矿道战斗画面（V2 停留在开场文字），顶部语言胶囊与区域横幅互不遮挡，左下武器框、右上小地图、底部教学条清晰克制；03_feature.png 装备与护符裁剪面板居中紧凑、无溢框；04_mobile.png（844×390 横屏，画布 693×390）无报错且顶栏清爽，但自动化仅拍到英文开场文字屏，未深入展示移动端实战摇杆界面。
- **玩法深度与手感**：玩法本身已达准标杆水准：每日深渊卡怪/矿车压箱/祭坛 RNG 漂移/Boss 重燃刷分四大硬伤彻底根除，顿帧保输入、油桶坠坑引爆、提灯与互动解绑让手感大幅回升；3 组护符羁绊共鸣（尤其「烈焰连环」让主线 18 组火盆重获跨房飞火连锁爽感）显著放大构筑深度。唯独 V3 主打的浏览器端录像回放功能因遗漏 flags.hints 初始化而一触即溃，必须补丁闭环后方可放行。

#### 5. 后续建议
- 【阻断修补-立即执行】在 js/sim.js:43 的 Game 构造函数默认 flags 中补入 hints: {}（并在 js/main.js:125 startReplay() 显式初始化 S.g.flags.hints = {} 且在 js/main.js:356-361 drain() 加 if (!isRep && g.flags.hints) 防御判断），彻底修复录像回放冻死 rAF 主循环的 High 回归。
- 【阻断修补】在 js/data.js:116 EMB.parseSeedCode() 中用 try/catch 包裹 decodeURIComponent(s)，非法百分号编码回退原字符串，并在 test/sim.test.js 增加 '100%' / '%ZZ' 单测。
- 【补齐端到端门禁】新增 Playwright 回归脚本覆盖：每日深渊完成 1 次翻滚+引爆油桶+阵亡进入结算页→点击「回放本次录像」全程播完 0 报错退出、14 项装备菜单滚屏点击底部项、移动端 844×390 跳过开场进入实战态验证虚拟摇杆与触控键。
- 【可选抛光】js/render.js:603-625 敌人眼睛与攻击预警改用 ix(e, curAlpha)/iy(e, curAlpha) 消除高刷屏微错位；js/sim.js:1580 将 g.acc = acc / mul 改为 g.acc = acc；js/sim.js:383 前或 step() 消费 _latched 保持直接调用一致性；同步更新 package.json 版本与描述至 V3。

---

<a id="v3-the-tallow-deep"></a>
### The Tallow Deep V3 (`the-tallow-deep-v2`) — **SHIP_WITH_MINOR** | 评级：**A → A**

- **分类**：Action & Adventure / 3D 第一人称哥特恐怖肉鸽 | **源码目录**：[iterations/the-tallow-deep-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/the-tallow-deep-v2)
- **代码规模演进**：V2 (17 文件 / 9,954 行) → V3 (19 文件 / 10,840 行，733.4 KB，语法错误 0)
- **四维评分演进**：综合 **9 → 9 → 9.1**（玩法 9→9.2→9.3 · 视听 9→9.3→9.3 · 手感 9→8.8→8.9 · 代码 9→8.7→9）
- **自带验证脚本**：`test/verify.mjs` PASS (296ms)（质量评级：**High** — 项目自带 test/verify.mjs（299 行）在纯 Node 环境下 296ms 独立运行通过（8/8 PASS，exitCode=0，无需任何外部端口），且并非表面字符串检查——实际直接导入 9 个核心 ES 模块，验证了 15 模块 76 边 0 循环依赖、UTC 每日种子、同种子关卡/刷怪/恩赐/守夜隔离与镀金商贩逻辑、第 10 层零冷光零楼梯、第 11+ 层无尽深渊生成、每日通关记录防覆写、禁用 AudioContext 时声呐/字幕解耦及中英动态姓名。短板在于：未覆盖 Input.lockFallback 拖拽与点按消歧单测，也未内置任务书 Phase 3 #2 要求的 Playwright 端口 3504 局内实战 E2E 脚本；同时外部集中 Chrome 实测（v3-playtest-results.json）虽成功点击 #press-any/新的降临/开启降临，却在首次游玩 7.2s 渐显序幕（#scr-intro「执起提灯」）处停步，未能自动进入第 1 层 3D 战斗画面验证局内 visibilitychange 与移动端局内 HUD。）
- **Chrome 端到端遥测**：FPS=62 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/the-tallow-deep-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/the-tallow-deep-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/the-tallow-deep-v2/03_feature.png) · [04_mobile.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/the-tallow-deep-v2/04_mobile.png)
- **终审定论**：V3 零环架构与无尽深渊扎实，V2 阻断清零、62FPS 零错；余种子输入拦空格、窄屏HUD重叠及实测止步序幕，带小瑕放行。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] Pointer Lock 回退模式下左键拖拽视角误攻击/误开火 | High | **FIXED** | js/core.js:276-320 重构回退输入：lockFallback 下 mousedown(0) 仅开启 dragging 与 dragMoved=0、不再写入 Input.down/pressed('Mouse0')；mousemove 累加 dragMoved 驱动视角；mouseup(0) 仅在 moved<=8 时派发单次 pressed('Mouse0')，且 js/main.js:156 凭 !Input.lastDragWasLook 避免拖拽松手重复请求指针锁；同时默认绑定 KeyJ 作为副攻击键（js/core.js:162），右键直接举灯（js/core.js:280-281）。js/player.js:434-436 干净消费 Input 接口。 |
| [Medium] 第 10 层 Boss 房幽蓝楼梯冷光与空凹室泄漏 | Medium | **FIXED** | js/level.js:439-481 为 Gen.stairs() 新增 needDown=true 参数，!needDown 时直接置 L.down=null、L.stairLight=null 并早退，不再挖出 C_STAIRS 格或推入 staircold 光源；js/level.js:717 bossLevel() 显式调用 this.stairs(rng, L, false)。test/verify.mjs #3a 及独立 10 种子压测均确认第 10 层 staircold===0、C_STAIRS===0、下行壁龛===0。 |
| [Medium] Daily Descent 确定性退化（本地时区、恩赐未定种子、守夜祭坛加成未隔离） | Medium | **FIXED** | js/data.js:299-306 dailySeed() 已恢复 UTC 年月日（getUTCFullYear/Month/Date）；js/world.js:24-32 新增 rollBoons() 对 daily/customSeed 以 hashStr('boon:'+seed+':'+idx) 定种子洗牌并由 js/ui.js:1045 调用；js/player.js:29,63,74,95,117、js/world.js:670 与 js/ui.js:1041-1051 在每日模式全面隔离守夜祭坛全部永久加成（hp/san/oil/tonic/coins/lantern/heirloom/credit/boon4/reroll），且跨读档保留 daily 标记。test/verify.mjs #2a/#2b 全通过。 |
| [Medium] visibilitychange 切后台未清理拖拽/触控状态与关键原生 setTimeout 失控 | Medium | **FIXED** | js/core.js:360-369,491-498 新增 Input.resetAll() 与 Touch.reset() 完整清空 down/pressed/released/dragging/dragMoved/摇杆/触控按键；js/main.js:114-132 在 visibilitychange(hidden) 与 blur 时调用复位、清零 physAccum 并自动 pause('tab') 与 suspend/resume AudioContext；js/main.js:54-81 实现可取消且随暂停/切后台冻结的游戏时钟 Game.addTimer/clearTimers/tickTimers，已替换 enterFloor(:258)、descend(:356)、summonHunter 钟声(:372-373)、onPlayerDeath(:420)、scare flicker(:694) 与枪口闪光（js/player.js:512）。 |
| [Medium] 视觉声呐与空间字幕强耦合于 Web Audio 初始化守卫 | Medium | **FIXED** | js/audio.js:75-86 将 UI.caption() 与 UI.pushSonar() 提前至 `if (!this.ok \|\| !SFX[name]) return;` 之前，静音或无音频设备环境下仍完整输出方向字幕与食芯者/阶梯/敌怪声呐波纹。test/verify.mjs #5 实测通过。 |
| [Medium] Player.name 未按 nameIdx 动态随语言切换导致语种撕裂 | Medium | **FIXED** | js/i18n.js:30-42 新增 resolvePilgrimName(nameIdx, fallbackName) 同时支持索引映射与旧存档中英字符串反查；js/player.js:55 提供 displayName getter；js/meta.js:19,56 持久化 noteNameIdx；js/ui.js:49,728,797,975,1002,1012,1114,1136 与 js/world.js:515 全部消费 nameIdx 实现零撕裂实时双语切换。test/verify.mjs #6 实测通过。 |
| [Medium] UI.confirm() 未纳入 _screenState 导致切语言关闭确认框 | Medium | **FIXED** | js/ui.js:834-840 在 confirm() 中记录 `this._screenState = { id: 'confirm', titleKey, textKey, yes, no }` 并按 i18n 键解析标题与正文；js/ui.js:145 refreshCurrentScreen() 补全 `case 'confirm'` 分支，js/ui.js:803,943 改为传入 i18n 键名，切语言可原地翻译确认框而不关闭。 |
| [Medium] #onboard-guide 与 #subs/触控按键重叠及 <=1120px 时 #lang-switch 压盖弹窗 | Medium | **PARTIAL** | 桌面端与窄屏弹窗遮挡已根治：css/style.css:406-415 将 #onboard-guide 迁至顶部居中（top:18px）与 #subs（bottom:17%）及触控键完全分离；css/style.css:372-374 与 js/ui.js:156,162 在 <=1180px 打开模态窗时把 #lang-switch 移至右下角避让余额/关闭文案。但静态盒模型核算显示 390×844 竖屏局内（<=680px）仍有残留冲突：.hud-tl（max-width:52vw 至 x=213px）与含内联 width:130px XP 条（index.html:34）的 .hud-tr（right:128px，x=132–262px）存在横向重叠区间，且 #subs（bottom:112px）压盖触控按键下排（bottom:116–118px，css/style.css:456,461-464）。 |
| [Medium] 固定步长仿真与渲染插值不完整及卡顿首子步提灯乱甩 | Medium | **FIXED** | js/main.js:533-559 将 Door/StairGate/Trap、updateAreas（火焰与圣盐阵）及下楼判定全部迁入 60Hz 固定步长循环，外循环（:564-566）排除了上述碰撞实体；js/enemies.js:24,166,248,292-297,520,543,603-607 与 js/world.js:589,592,617-619 为 Enemy/Boss/Proj 全面补齐 prevX/Y/Z/Yaw 与 alpha 插值（含哀悼者传送瞬移对齐）；js/player.js:201-206,343-346 改为每渲染帧计算一次限幅角速度 frameYawRate/framePitchRate，消除多子步提灯甩动。 |
| [Medium] 14 个原生 ES 模块间存在 49 条循环依赖闭环 | Medium | **FIXED** | 新增 Layer 0 模块 js/bus.js（44 行）托管共享状态 G、轻量 Bus 与由 main.js 组合根注入的服务注册表 Svc；textures.js/renderer.js/audio.js/world.js/player.js/enemies.js/ui.js/meta.js 解除双向引用。test/verify.mjs #1（DFS）与独立 Kahn 拓扑排序均实证 15 个模块、76 条依赖边下循环依赖数量严格为 0。 |
| [Low] 每日预兆 gilded 商贩珍品文案与逻辑脱节 | Low | **FIXED** | js/level.js:398-400 在 gilded 预兆下显著提高苍白商贩刷新率（奇数层必出或 72% 概率且距离门槛降至 5）；js/world.js:669,676,681-688 使商贩武器最低稀有度抬升至 2（稀有/诅咒）并额外上架第 2 件遗物；js/i18n.js:1308 中英文文案完全对齐，test/verify.mjs #2b 实测通过。 |
| [Low] Meta.recordRunEnd() 当日已通关记录被后续失败局覆写 cls/relic | Low | **FIXED** | js/meta.js:89-92（recordFloorReached）与 js/meta.js:121-139（recordRunEnd）以 wasWon 守卫，当日已通关后后续失败局不再覆写 cls/relic/time，仅更快通关才更新最佳记录。test/verify.mjs #4 实测通过。 |
| [Low] boot 阶段未读取持久化 SETTINGS.showFps 初始化 #fps 显隐 | Low | **FIXED** | js/main.js:101 在 UI.init() 后立即执行 `$('fps').classList.toggle('hidden', !SETTINGS.showFps)`，刷新页面后正确保持帧率面板显隐状态。 |
| [Low] 引导进度条整块重写 innerHTML 跳变、演练耀斑实扣资源、hudLockErrSub 硬编码键位 | Low | **FIXED** | js/ui.js:365-385 仅在语言或三项演练状态 structKey 变化时重建 DOM，其余帧仅增量更新 #ob-timer-txt 与 #ob-bar-fill 宽度；js/player.js:368-375 判定 Floor 1 前 30s 首次演练耀斑免费不扣灯油/理智并弹提示；js/ui.js:327-332 与 js/i18n.js:130,658 将 hudLockErrSub 改为动态注入 actKey() 占位符。 |
| [Low] 渲染热路径每帧新建矩阵/Array.from().sort()、#sense-canvas 未乘 DPR、serve.mjs 缺 path.sep | Low | **FIXED** | js/player.js:22-24、js/enemies.js:14-15、js/main.js:30 预分配静态矩阵池复用；js/renderer.js:622-663 以预分配 Uint32Array/Float32Array 实现粒子零分配排序；js/ui.js:399-403 为 #sense-canvas 乘以 Math.min(devicePixelRatio, 2) 并调用 setTransform；serve.mjs:24-25 补齐 rootPrefix 尾部 path.sep 防止兄弟目录穿越。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 打破 49 条 ESM 循环依赖 + 独立可测内核与渲染热路径池化 | **PASS** | js/bus.js（44 行）引入 G/Svc/Bus 依赖倒置层，js/main.js:784-788 作为唯一组合根完成装配；15 个模块 76 条边实测 0 循环依赖，9 个核心模块可在 Node 零 DOM/WebGL 环境下直接导入跑单测；player/enemies/main/renderer 复用预分配矩阵与 TypedArray 缓冲池。 |
| 无尽深渊（Endless Abyss，Floor 11+）循环挑战 | **PASS** | js/data.js:328-340 实现 endlessModifier(floor) 逐层递增敌怪生命(+22%/层)、伤害(+14%/层)、移速(至 1.45×)、精英率(+5%/层)、刷怪预算与食芯者加速系数；js/level.js:34-38,292-293,665-686 在 Floor 11+ 轮转三大地牢生态并生成标准下楼阶梯；js/main.js:221-234 提供 enterEndless() 恢复 40% 生命/理智与 35 油并持久化存档；js/meta.js:20,80,113 与 js/ui.js:301,779,1123,1168,1186 完整串联无尽最深层统计、中英名称/引语与结局入口。test/verify.mjs #3b 及 150 层压测通过（仅结局抉择页直进无尽存在漏记通关的小瑕疵）。 |
| 自定义种子分享码、战报摘要复制与 #scr-loading 语义化按钮入口 | **PARTIAL** | js/main.js:140 在 #scr-loading 渲染语义化 `<button id="press-any">`（Chrome 遥测已识别并点击）；js/data.js:309-325 parseCustomSeed() 支持每日日期码与任意自定义短语定种子解析；js/ui.js:40-53,649,654-683,1149,1187 实现一键复制今日种子、粘贴自定义种子与复制战报摘要且均经 escapeHTML 防护。扣分点：(1) js/core.js:262 全局 keydown 无条件 preventDefault 空格/Tab/方向键，且 js/ui.js:194-198 在鼠标点击聚焦输入框时劫持方向键，导致玩家无法在 #custom-seed-in 中输入空格（如 "2026-11-25 #A7BE94"）或用方向键移动光标；(2) js/ui.js:674 oninput 不刷新种子预览码与「以种子启程」按钮文案；(3) 种子粘贴与复制入口位于降临准备二级页而非主菜单首屏。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V3 是极具示范价值的增量重构：在不破坏 V2 离线零资源 WebGL2 HDR 管线与 `tallowdeep.v2.` 存档兼容的前提下，仅用 44 行 `js/bus.js`（G/Svc/Bus 依赖倒置）配合 `js/main.js` 组合根就把 14→15 个原生 ES 模块间盘根错节的 49 条循环 import 彻底清零为标准 DAG（0 cycles），使核心数据、地牢生成、每日种子、存档、音频字幕与本地化模块首次具备零 DOM/WebGL 的 Node 独立可测性。同时把全部碰撞实体迁入 60Hz 固定步长并补齐插值与游戏时钟计时器，中英字典 436 键及占位符 100% 对齐且全链路使用 escapeHTML 无 XSS 风险。主要遗留工程瑕疵集中在全局键盘拦截未豁免文本输入框、窄屏移动端局内 HUD 盒模型细节以及端到端浏览器回归自动化缺口。
- **核心工程亮点**：
  - js/bus.js:8-43 + js/main.js:784-788 以极简服务容器与事件总线彻底清零 49 条 ESM 循环依赖（15 模块 76 边 0 环），同时保持原生 ES Module 零构建依赖与 100% 离线零外网请求。
  - js/core.js:276-320 精准拆分 lockFallback 下左键按住拖拽环顾与轻点攻击（<=8px 阈值 + KeyJ 副攻击 + lastDragWasLook 防误锁），配合 js/main.js:54-81 可暂停游戏时钟与 Input.resetAll()/Touch.reset() 补齐后台切换安全闭环。
  - js/level.js:439-481,717 与 js/data.js:299-340 同步根治第 10 层冷光凹室泄漏、闭环 UTC 每日种子/守夜隔离/镀金商贩珍品逻辑，并自然延展出 Floor 11+ 无尽深渊递增词缀与轮转生态。
  - js/audio.js:75-86 将空间字幕与方向声呐波纹前置解耦于 AudioContext 守卫，配合 js/ui.js:399-403 HiDPI 锐化声呐画布与 js/enemies.js/world.js 全实体 prevPos/prevYaw 插值，听觉无障碍与高刷观感俱佳。
  - js/renderer.js:622-663、js/player.js:22-24、js/enemies.js:14-15 对渲染热路径的视图/骨骼矩阵与粒子深度排序缓冲做预分配池化，实测桌面端稳定 62 FPS。
- **残余 / 新检出缺陷**：
  - **[Medium] `js/core.js:262 & js/ui.js:194-198,653-675`**：全局 keydown 监听器未跳过 INPUT 聚焦状态，直接对 Space、Tab 与 Arrow* 调用 e.preventDefault()，且 UI.navKey() 仅检查键盘焦点 this._focus 而未检查 document.activeElement；同时 #custom-seed-in 的 oninput 回调仅写入 st.customSeed，未实时刷新解析后的种子短码预览及「以种子启程」按钮文案。（影响：玩家点击自定义种子输入框后无法键入空格（手打 "2026-11-25 #A7BE94" 会丢空格）也无法用方向键移动编辑光标（还会把焦点切走），且粘贴/输入后看不到即时种子校验反馈，需切换其他选项才会刷新预览。）
  - **[Medium] `css/style.css:442-457 & index.html:34`**：在 <=680px 移动端竖屏（390×844）下，.hud-tl（left:10px，max-width:52vw 即最宽达 x=213px）与 .hud-tr（right:128px，内部 index.html:34 含内联 style="width:130px" 的 XP 条使左边界落于 x=132px）存在最高约 80px 的横向重叠区间；此外字幕容器 #subs（bottom:112px）与下排虚拟触控按键（bottom:116–118px）高度重合并互相遮挡。（影响：手机竖屏进入 3D 局内实战时，左上楼层/目标文案较长时会与右上等级/经验条重叠，触发空间字幕时也会与下方攻击/交互触控键重叠。）
  - **[Low] `js/ui.js:1168,1172 & js/main.js:221-234`**：击败第 10 层圣母进入 UI.endingChoice() 后，若玩家不先选择三结局而直接点击「深入无尽深渊（第 XI 层起）」，会直接调用 Game.enterEndless() 而跳过 Game.ending() 的通关计数（M.wins++）、成就、每日通关标记与梦魇难度解锁；反之在结局文本页再进无尽并最终陨落，summary(false) 会对同一局已结算过的层数/击杀/残页再结算一次余烬。（影响：首次通关玩家若在抉择页直接跳入无尽并阵亡，会丢失本次通关纪录与梦魇解锁；先选结局再入无尽则可轻微重复刷取余烬。）
  - **[Low] `js/renderer.js:624,654-655`**：flushSprites() 的零分配迭代快速排序使用固定长度 128 的 Int32Array 栈（最多 64 对区间），且入栈时未遵循「大子区间先入栈、小子区间先处理」原则，在极端退化深度序列下栈深度可超过 64 对并静默越界写入。（影响：常规随机/均匀粒子深度分布下最大栈深仅 16–20 不会触发，但极端退化粒子布局下可能导致局部粒子排序错乱。）
  - **[Low] `js/i18n.js:511,1020 & index.html:6`**：制作鸣谢页副标题仍写为「V2 深度迭代版 / V2 Edition」，index.html:6 meta description 仍标注 V2（而主菜单页脚已显示 v3.0.0）；且自定义种子输入与复制今日种子按钮置于「新的降临 / 每日降临」二级准备界面，未直接展示在主菜单首屏。（影响：版本标识存在轻微前后不一致，主菜单直接复制今日种子或粘贴自定义种子需多点一次进入准备页。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：全部 17 个 .js/.mjs 文件通过 node --check；自带 test/verify.mjs 独立无端口运行 296ms 8/8 全通过（涵盖 0 循环依赖、UTC 每日种子确定性、守夜隔离、第 10 层Boss房洁净度、无尽深渊与声呐解耦）。Chrome 实测（v3-playtest-results.json）启动耗时 2504ms，桌面端初/终帧率稳定 62 FPS，全程 0 consoleError、0 consoleWarning、0 pageError、0 local404、0 externalRequest、0 dialog、0 mobileError。唯一测试盲区是集中脚本在点击「开启降临」后停留在首次游玩的 7.2s 序幕页（#scr-intro），未再点击「执起提灯」进入第 1 层 3D 局内，导致局内实战、回退拖拽 50px 与局内 visibilitychange 均未在 Chrome 遥测中直接闭环。
- **视觉、HUD 与移动端**：对比 V2（01_initial/02_gameplay/03_feature）与 V3（01_initial/02_gameplay/03_feature/04_mobile）截图：V3 完整保留了黑底孤烛开场与实时 3D 烛光礼拜堂主菜单质感，中文字体栈优雅清晰，v3.0.0 页脚与 #press-any 语义化按钮成功打通开屏门禁，02/03 截图呈现出干净居中的哥特序幕排版且右上角中英切换胶囊无遮挡；新增的 04_mobile.png（390×844 竖屏）主菜单 3D 景深背景、7 项菜单按钮、每日种子预兆框与 4 项生涯统计条完整可读零裁切（仅预兆框末字轻微换行）。需注意 02/03 尚未进入局内 3D 画面，且静态 CSS 审计发现 390px 竖屏局内 .hud-tl/.hud-tr 顶部栏与 #subs/触控键存在重叠风险。
- **玩法深度与手感**：V3 实质性清零了 V2 唯一阻断手感的回退模式拖拽误开火问题，并将第 1 层安全走廊首次耀斑演练改为免费且进度条平滑更新，显著改善首局体验；UTC 每日挑战实现了真正的跨时区同图同恩赐公平竞速并兑现镀金商贩珍品承诺；通关第 10 层后可无缝深入 Floor 11+ 无尽深渊，使构筑上限与长线重玩价值大幅延展。若补平自定义种子输入框按键拦截与 390px 局内 HUD 细节，即可毫无争议跻身 S 级标杆。

#### 5. 后续建议
- 修复 js/core.js:262 与 js/ui.js:194-198：在全局 keydown 与 navKey 中检测 `document.activeElement` 是否为 INPUT/TEXTAREA/SELECT 并放行 Space/Tab/Arrow 键；在 js/ui.js:674 oninput 中实时更新种子短码预览标签与「以种子启程」按钮文案。
- 优化 css/style.css:442-457 与 index.html:34 的 <=680px 窄屏局内布局：移除 XP 条内联固定 130px 宽度改为响应式 `width:clamp(76px,22vw,130px)`，收缩 .hud-tl max-width 至 44vw，并将触控模式下的 #subs 上移至 `bottom:244px` 以避开触控按键区。
- 收口无尽深渊结算与小瑕疵：移除 UI.endingChoice() 中跳过三结局的直进无尽按钮（仅在完成结局抉择进入 endingText() 后提供深入无尽入口，并在 enterEndless 时重置本段余烬统计基准）；将 js/renderer.js:654-655 快排改为大分区先入栈并把 creditsSub / meta description 更新为 V3。
- 扩充自动化测试闭环：在 test/verify.mjs 增加 Input.lockFallback 拖拽(>8px)/点按(<=8px) 消歧单测，并补充独立自启端口的 Playwright E2E 脚本点击「执起提灯」进入 Floor 1 实战，自动校验 50px 拖拽不开火、F 键熄灯、局内 visibilitychange 暂停与 390×844 局内 HUD 零重叠。

---

<a id="v3-crash-quota"></a>
### Crash Quota V3 (`crash-quota-v2`) — **SHIP** | 评级：**B → S**

- **分类**：Racing & Flying / 3D 车辆形变破坏德比 | **源码目录**：[iterations/crash-quota-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/crash-quota-v2)
- **代码规模演进**：V2 (27 文件 / 25,499 行) → V3 (30 文件 / 27,711 行，1061.6 KB，语法错误 0)
- **四维评分演进**：综合 **9 → 8.8 → 9.2**（玩法 9→9.2→9.4 · 视听 8.5→8.8→9 · 手感 9→8.3→9.1 · 代码 9.5→8.9→9.3）
- **自带验证脚本**：`test/verify.mjs` PASS (924ms)（质量评级：**High** — test/verify.mjs（277 行）在独立 Node 进程 924ms 内全部通过（exitCode 0，零外部端口依赖），全仓 27 个 JS/MJS 文件 node --check 零语法错误。Suite 1–6 为货真价实的物理/几何/状态机/网格回归断言（双图 8 跳台 SAT 18m 走廊净空、dispose 空间索引归零、双模式 40 假人零真空复活、0°/10°/20° 墙体+边界掉门、中英字典递归对齐、爆胎拉偏+二次击飞残骸+全改装网格有限性）。诚实缺陷：① Suite 7（test/verify.mjs:252-274）退化为对 main.js/ui.js/minimap.js 的静态正则字符串匹配；② Suite 6a（196-197 行）通过手动写死 blownTyres[0]=true 而非真实碰撞触发爆胎，且未断言防撞杠减伤与雨地胎湿滑物理；③ 未内置浏览器端 Playwright 自动化脚本（由全局 V3 Playtest 补齐验证）。）
- **Chrome 端到端遥测**：FPS=62 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/crash-quota-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/crash-quota-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/crash-quota-v2/03_feature.png) · [04_mobile.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/crash-quota-v2/04_mobile.png)
- **终审定论**：V2十二项缺陷全数根治且三大V3升级扎实落地，零报错稳锁62FPS，准予正式SHIP；仅余拆件双板与触屏英文标签等极轻微瑕疵。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] world.dispose() 闭包重赋值失效与 minimap 悬挂引用 | High | **FIXED** | src/game/kit.js:246 为空间索引挂载 queryColliders.clear()；src/game/world.js:1111-1131 与 src/game/world-harbor.js:689-709 在 dispose() 中清理空间哈希、直接覆写 worldObj.queryColliders = emptyQuery（清空 out 并返回 0）、置空 H/surf 并清空 11 个内部数组；src/ui/minimap.js:341-346 新增 clearWorld() 并在 src/main.js:181 switchMap() 中通过 ui.clearMinimap() 调用。test/verify.mjs Suite 2 与独立 Node 复验确认双图 dispose 后 queryColliders 恒返回 0 且无异常。 |
| [High] 暴雨港口 2 号跳台 Gantry Rail Vault 被龙门吊支腿阻挡 | High | **FIXED** | src/game/world-harbor.js:123 将 Gantry Alley 跨路龙门吊北移至 (76, -68)（spanX=12.6, spanZ=6.5，最靠近跳台的支腿在 (88.6, -74.5)），并将 2 号跳台移至 (94.0, -106)（world-harbor.js:209），其 18m 入口助跑走廊 x∈[90.2,97.8], z∈[-101,-83] 与支腿完全分离。test/verify.mjs Suite 1 对 Bashwell 3 座 + Stormharbor 5 座跳台全部执行 SAT OBB 碰撞断言零阻挡，且独立 120s 港口 AI 压测 5 台原型车跑满 1.53–2.31 圈、0 卡死、0 NaN。 |
| [High] 沙盒/无尽模式全清 40 假人后 12 秒空场真空期与赏金难触发 | High | **FIXED** | src/game/dummies.js:1157-1207 扩展 respawnGoneDummies(..., { forceAll })，forceAll:true 时立即复活全部非 alive（fly/down/gone）假人并全量重置姿态与避障状态；src/game/game.js:107,384-391,422-427,695-710 引入独立 waveDummyHits 计数器将常规 gone 补员与 40 假人全清波次解耦。test/verify.mjs Suite 3（1 秒内速清）与独立慢清复测（等待 16 秒触发补员后再补满 40 击）均立刻触发 Wave 2、+3,000 赏金与 remaining===40，零空场断连。 |
| [High] 标题页地图卡片文字右溢出裁切与移动端 .map-pills 未单列折行 | High | **FIXED** | style.css:3146-3147,3190-3214 为 .pill 增加 min-width:0 与 overflow:hidden，取消 .pill-map .pill-title 不当 nowrap 并在 .pill-top 启用 flex-wrap:wrap，同时精简中文副题为「暴雨港口撞击场」（src/sys/i18n.js:91）；style.css:3794-3797 在 @media (max-width: 759px) 同步将 .mode-pills 与 .map-pills 降为单列。v3-playtest-results.json 实测 6 个地图卡片节点 maxRightOverflowPx 全部为 0，01_initial.png 与 04_mobile.png 肉眼核验零裁切溢出。 |
| [Medium] 高速侧撞墙体/边界 ≥2° 角度盲区导致不掉门 | Medium | **FIXED** | src/game/vehicle.js:539-544,555-560 在墙体与外墙边界碰撞中均引入侧向法线投影 sideProj = -(nx*cy - nz*sy)，\|sideProj\|>0.72 时将接触点按 42%/58% 向车体侧腹中心混合；vehicle.js:682-683,734,753,764-785 以 isSideNormal 阻断车头/车尾误判并稳定路由至 leftDoor/rightDoor 与轮毂损毁。test/verify.mjs Suite 4 及独立 0°/2°/5°/10°/15°/20°/25°/30° 墙体+边界全角扫描均 100% 掉门且 engine 误伤为 0。 |
| [Medium] 多语言缺失、全界面中英混杂及暂停页沙盒扣时误导 | Medium | **FIXED** | 新增完整双语字典 src/sys/i18n.js（648 行）与顶部一键语言切换按钮（src/ui/ui.js:190,430-554）；src/ui/ui.js:430-446,1128 新增 paintLegendCosts(activeMode === 'sandbox') 在标题/暂停键位表与局内 HUD 提示栏动态切换「免费 / FREE」与「−3 s / −8 s」。01_initial.png、02_gameplay.png、03_feature.png 与 04_mobile.png 实测中英切换完整统一（仅剩触控踏板字面量等极少量 Low 边角词）。 |
| [Medium] 生产界面常驻 .perf-stamp 调试条与每 1.5s 轮询 gl.getError() | Medium | **FIXED** | src/ui/ui.js:304 为 .perf-stamp 默认添加 hidden；src/main.js:29,59,132-142,479-485 改为仅 ?perf=1 或按 F9 才启用，且彻底移除 gl.getError()（改读 view.renderer.contextLost 显示 GL:OK/LOST）。全库 grep 零 getError() 调用，v3-playtest-results.json 录得 perfStampHiddenInProd:true，4 张实测截图均无调试黑条。 |
| [Medium] 车库界面左右方向键硬拦截导致无法横向导航顶部地图切换按钮 | Medium | **FIXED** | src/ui/ui.js:1178-1187 将车库左右键 stepCar() 拦截严格限定为 (!focusEl \|\| focusEl === refs.garageLaunchBtn)，焦点移至顶部地图按钮、车型页签、返回/语言按钮或右侧改装件面板后自动交由通用空间焦点 move('left'/'right') 导航。 |
| [Medium] 标题底栏 SOUND/MUSIC 折行孤字与车库顶栏压皮卡车顶 / .car-id 栏过窄 | Medium | **FIXED** | 主 CTA 精简为「选车出击 / START SHIFT」（i18n.js:40,351），style.css:1383-1409 为 .title-actions .best 与 .toggles 加 nowrap，01_initial.png 恢复单行清爽横排；src/view.js:265-273 拉远并抬高车库展厅机位（radius=7.8, height=2.62, lookY=-0.30），style.css:1418,3294-3298,3458-3462 收紧 .garage-subbar 药丸高至 28px、1120px 以下自动隐藏 .car-tabs 并将 .car-id 放宽至 minmax(14em,1.15fr)，03_feature.png 车体留白与三行简介构图均衡。 |
| [Medium] 倒计时阶段暂停误显结算按钮与非菜单态 switchMap() 空指针风险 | Medium | **FIXED** | src/main.js:278-286 严格按 game.state==='racing' 计算 canEndShift 并在 src/ui/ui.js:1129 控制 btnEndShift 显隐，main.js:442-455 非 racing 态兜底走 resume() 保留倒计时数字；src/main.js:176,191-196 在 switchMap() 中检测 wasInRace，若局内/暂停态被外部调用则自动 startRace() 重建对局而不留空 game。 |
| [Low] 后置引擎车 TAILGATER 黑烟发射点错置车头 & 龙门吊支腿硬编码橙色 | Low | **FIXED** | src/game/game.js:184-186,247,566 新增 engineLocalZ(v)，对 body==='wedge'（TAILGATER）改为车尾 -halfLength*0.56 发射黑烟与火花；src/game/world-harbor.js:111,127 注入 legColor 并由 src/art/world-art.js:1427 读取 s.legColor \|\| '#e85d12'，02_gameplay.png 右侧黄色龙门吊支腿配色已完全一致。 |
| [Low] respawnGoneDummies() 未重置路径/避障/动画权重且未经 resolveStatic() 校验 | Low | **FIXED** | src/game/dummies.js:1179-1202 复活时执行 resolveStatic(world, d) 校正落点，并重置 pathIndex/pathDir/stuck/detour/sidesteps/quat/flat 及 d.anim 全部 8 个动画通道。test/verify.mjs Suite 3 逐一断言 40 名假人 splay/tumble/stuck/detour 均为 0。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 完整中英双语 i18n 字典与顶部实时切换 | **PASS** | 新增 src/sys/i18n.js（648 行）覆盖标题、三模式、双地图、车库简介/属性/改装工坊、局内 HUD/地表/损毁标签/Toast、暂停键位（动态区分沙盒免费）、结算与错误页，test/verify.mjs Suite 5 验证 zh/en 递归键与数组长度 100% 对齐；src/main.js:35,374-386 持久化至 crash-quota-v2-fable:settings；01_initial.png/04_mobile.png（简体中文）与 02_gameplay.png/03_feature.png（English）实测切换即时且无混杂。 |
| 进阶物理破坏：前后轮损毁爆胎拉偏漂移 + 可二次撞击残骸 | **PASS** | src/game/vehicle.js:96-98,214-216,252,262-290,342-357,787-814 落地四轮独立损毁与爆胎机制（实测 2 次侧撞墙或车对车 T-bone 均可自然触发 tyreBlown 事件，产生转向拉偏 pullAsym、后轮低抓地甩尾、轮毂下沉 0.065m 缩扁、持续轮毂火星 game.js:521-522 及 HUD 爆胎×n 警示，按 F 修复即恢复）；新增零 GC 固定 24 槽残骸模块 src/game/debris.js（229 行）并在 game.js:269-277,306-315 与 view.js:607-613 接入地面物理弹跳、平躺与二次冲撞击飞（debrisPunt +75 分/+4 氮气），test/verify.mjs Suite 6 通过。 |
| 轻量班次生涯与 3D 展台实时改装工坊（防撞杠 / 雨地赛事胎 / 实验涂装） | **PASS** | src/game/config.js:378-435 实现 CAREER 经济（初始 600 CR、局末按 25% 得分保底 60 CR 结算并独立持久化在 crash-quota-v2-fable:career）与 buildConfiguredCarSpec()；src/art/car-art.js:160-198,614-644 为 3 项改装均实装 3D 几何/轮毂/涂装变化（重型防撞杠钢管护栏 +25% ramPower / -28% 车头受创 / +15 HP；雨地赛事胎加宽沟槽青色轮辐 +62% 湿滑/积水抓地补偿与 +35% 抗爆胎；4 套实验双色涂装+机盖双条纹）；src/ui/ui.js:178-186,595-625 与 src/main.js:81-87,339-369 支持未解锁 3D 预览（发车自动剥离不白嫖）、实时刷新对比条，且 src/view.js:143-164 以单槽 playerModKit 杜绝改装切换 GPU 泄漏。03_feature.png 清晰呈现 3D RIG UPGRADES 面板与 600 CR 余额。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V3 在 V1/V2 零第三方依赖原生 WebGL2 + 纯 JS 确定性 60Hz 仿真骨架之上完成了极高质量的收口与扩展：新增 src/sys/i18n.js（648 行）、src/game/debris.js（229 行）与 test/verify.mjs（277 行），总规模 30 文件 27,711 行。核心仿真层保持零 DOM/零 WebGL 耦合与零 GC 对象池复用，CPU/GPU/小地图/音频四条资源释放链路彻底闭环，生产态移除了所有 gl.getError() 同步查询且零外网 CDN 请求，存档统一隔离于 crash-quota-v2-fable: 前缀下（settings/best/career），innerHTML 仅消费静态模板与受控字典无 XSS 风险，工程洁净度已重回并比肩 V1 标杆水准。
- **核心工程亮点**：
  - 零泄漏全链路资源清理（src/game/kit.js:246、src/game/world.js:1111-1131、src/game/world-harbor.js:689-709、src/ui/minimap.js:341-346、src/view.js:146-164）：空间哈希表、世界数组、小地图双画布与 3D 改装单槽 playerModKit 均在切图/切换改装时确定性销毁。
  - 零 GC 可二次碰撞残骸物理池（src/game/debris.js:12-228）：24 槽预分配刚体面板带重力、旋转积分、静态墙体反弹、自动平躺与二次高速冲撞击飞事件（debrisPunt），与现有 instanced cube 管线无缝合批绘制（src/view.js:607-613）。
  - 无白嫖 3D 实时改装预览架构（src/main.js:81-87,208,339-369 & src/art/car-art.js:158-199,614-644）：余额不足点击改装件可在 3D 旋转展台与 4 维属性对比条实时预览模型与数值，发车 startRace() 自动清空 previewing 仅装载已购装备。
  - 物理精准的角度容错侧撞与解耦波次机制（src/game/vehicle.js:539-560,682-815 & src/game/game.js:384-427,695-710）：法线侧向投影彻底消除 2°–30° 墙体/边界侧撞掉门盲区，waveDummyHits 解耦设计同时保证了常规防冷场补员与 40 人全清波次赏金零真空复活。
- **残余 / 新检出缺陷**：
  - **[Low] `src/game/game.js:262-277 & src/game/fx.js:405-413`**：partDetached 事件触发时同时执行了 fx.emit('doorPanel'/'bumperPanel')（内含 1 块完整尺寸装饰门/杠碎块，存活 5.5s）与 spawnDebris(debris, ...)（物理可撞门/杠面板，存活 22s），导致单次拆件瞬间同时飞出两块同尺寸门板或保险杠。（影响：拆件瞬间出现轻微的“双份残影门/杠”视觉重复，但不影响二次撞击得分、物理稳定性或内存池上限。）
  - **[Low] `src/sys/input.js:486-489, src/ui/ui.js:119,543 & src/main.js:379,519`**：极少量边角文案未接入 i18n：① 触屏踏板按钮及键位说明触屏图仍写死英文 DRIFT/BOOST/BRAKE/GAS；② 局内切视角 Toast 拼接英文相机 ID（如「视角：CHASE」）；③ 结算页若先切换下局地图（后台重建 attract 局）再切换语言，统计明细行保留原语言。（影响：中文模式下局部触控按钮和视角提示残留少量英文词，属轻微本地化收口瑕疵。）
  - **[Low] `src/art/car-art.js:828-844,974-984`**：装配重型防撞杠后若正面重撞仍触发前保险杠脱落（vehicle.js:743 保留 35% 概率系数），deformCarMesh() 仅坍缩 ranges.frontBumper 顶点区间而未纳入后追加的 addBullbar 网格，前杠消失后防撞杠仍悬于车鼻前方。（影响：极重度车头损毁时的轻微几何视觉脱节，不影响碰撞判定与按 F 修复还原。）
  - **[Low] `style.css:3289-3298,3767-3775 & test/verify.mjs:196,252-274`**：390px 极窄竖屏移动端车库页中 .garage-subbar .map-pills-compact 保持 inline-flex 且未允许换行，与绝对定位在 top:+48px 的 .lang-btn 在英文长地图名下存在轻微顶栏拥挤风险；同时自带 test/verify.mjs Suite 7 仅靠源码正则检查、Suite 6a 手动置位 blownTyres 而未测试碰撞自然爆胎。（影响：不影响 390×844 标题页（已实测无溢出）及核心驾驶/改装操作，属窄屏细节与单测完备度微瑕。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：独立执行 node --check（全仓通过）与 node test/verify.mjs（7/7 套件 924ms 全绿，无外部端口依赖）。Chrome V3 实机遥测（v3-playtest-results.json）录得加载 2491ms、首帧与终帧均稳锁 62 FPS，0 Console Error、0 Console Warning、0 Page Error、0 Local 404、0 外部请求、0 弹窗、0 移动端报错；成功验证生产态隐藏 .perf-stamp（perfStampHiddenInProd:true）、标题页全部地图卡片 0px 溢出、真实点击 LAUNCH SHIFT 进入暴雨港口实机驾驶，以及 visibilitychange 切后台立即触发 PAUSED 自动暂停；存档严格隔离于 crash-quota-v2-fable: 前缀。
- **视觉、HUD 与移动端**：对比 V2 与 V3 实测截图实现脱胎换骨的视觉收口：01_initial.png 彻底消灭 V2 暴雨港口卡片文字右裁切与中英混杂，底部 SOUND/MUSIC 恢复 V1 单行横排且最高分标签不再孤字折行，右下角调试黑条消失；03_feature.png 车库展台机位拉远留白充足，新增右侧 3D RIG UPGRADES 面板与 600 CR 余额布局利落不遮车身、不撞右箭头；02_gameplay.png 实机进入暴雨港口驾驶，黄色龙门吊支腿与横梁配色统一、WET QUAY · 82% 地表与小地图清晰锐利；04_mobile.png 在 390×844 竖屏下三模式与双地图均干净单列堆叠、顶部语言键不压 Logo，零遮挡溢出。
- **玩法深度与手感**：V3 玩法深度与破坏爽感全面兑现设计上限：三模式 + 双地图差异化地表摩擦已完全扫清跳台阻挡与 12s 假人真空期两大体验堵点；0°–30° 高速侧撞墙体与护栏稳定撕门并结合四轮爆胎拉偏甩尾、地面可二次击飞残骸形成连锁破坏反馈；3 项 3D 改装件既在展台所见即所得又实打实改变冲撞减伤与港口湿滑操控（雨地胎积水侧滑削减实测显著），整体手感紧致、帧率如丝顺滑。

#### 5. 后续建议
- V3.1 轻量抛光：移除 src/game/fx.js:406,411 中与 debris.js 重叠的门/杠装饰主块（仅保留小金属片、玻璃与火花），避免拆件瞬间出现双板视觉重复。
- V3.1 本地化收尾：将 src/sys/input.js:486-489 触屏踏板标签、src/ui/ui.js:119 触屏图例及 src/main.js:519 视角 Toast 接入 i18n.js，并在结算页缓存原始统计数据以便切图后仍可实时重译。
- V3.1 测试与窄屏加固：为 .garage-subbar .map-pills-compact 补充窄屏 flex-wrap 规则，并将 test/verify.mjs Suite 6 扩展覆盖真实碰撞自然爆胎与防撞杠/雨地胎数值断言。
- V4 演进方向：依托现有斜坡高度场管线新增第 3 张多层立体试验场（立交/螺旋停车楼），并加入回放镜头或班次挑战成就勋章体系。

---

<a id="v3-undertow-y8xvs5"></a>
### Undertow V3 (`undertow-y8xvs5-v2`) — **SHIP_WITH_MINOR** | 评级：**B → A**

- **分类**：Racing & Flying / 3D 暴雨航海拖船物理模拟 | **源码目录**：[iterations/undertow-y8xvs5-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/undertow-y8xvs5-v2)
- **代码规模演进**：V2 (5 文件 / 10,404 行) → V3 (11 文件 / 11,676 行，1830.9 KB，语法错误 0)
- **四维评分演进**：综合 **8.5 → 8.6 → 9**（玩法 8.5→8.7→9 · 视听 8.5→8.9→9.1 · 手感 8.5→8.2→8.8 · 代码 8.5→8.6→9）
- **自带验证脚本**：`test/verify.mjs` PASS (46613ms)（质量评级：**Medium** — test/verify.mjs（457 行）并非走过场的字符串匹配脚本，而是基于真实无头 Chrome（Metal WebGL）覆盖桌面 1280×720 与竖屏 390×844 的端到端自动化门禁，实质断言了评级防覆写、非法存档净化、三船实测速度/角速度与零穿模、第 1 章 5 次重开零浮标泄漏、第 2 章热切语言、零每帧缆绳分配、第 5 章单章评级、桌面 FPS（60.5）、雾中鸣笛、双箱拆链、横流、设置切换、visibilitychange 暂停、Top 5 入榜与 12 项移动端零重叠及零外链/零报错（v3-tests-output.json 耗时 46.6s，exitCode=0）。但存在明显工程短板：脚本未内置静态 HTTP 服务器，直接依赖外部先启动 127.0.0.1:3506（独立运行必报连接拒绝），且硬编码了 playwright-core 绝对路径、macOS Chrome 路径与历史 scratch 截图目录；此外第 167 行用 Math.abs() 校验神盾号侧推位移，未能拦截 Q/E 方向反转 Bug。）
- **Chrome 端到端遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/undertow-y8xvs5-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/undertow-y8xvs5-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/undertow-y8xvs5-v2/03_feature.png)
- **终审定论**：V2高危缺陷全面清零，零外链、零GC拖缆与竖屏零重叠落地扎实，仅余神盾号Q/E侧推反向及测试端口依赖等微瑕，达标可放行。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] 无尽模式 saveShift() 历史最高评分被覆写、evaluateShift()/getOverallGrade() 评级过宽、第 5 章缺单章评级及 localStorage 未校验 | High | **FIXED** | js/i18n.js:246-247 修复为对比 prev.bestRatingScore ?? prev.score（实测 90->40->50 后保留 bestRatingScore=90）；js/i18n.js:203-216 收紧 evaluateShift() 为 S 需 boxesSaved>=8 && snaps<=1 && score>=78、A 需 boxesSaved>=4 && score>=52（实测 2 箱 55 分=B、4 箱 70 分=A）；js/i18n.js:278-301 的 getOverallGrade()/getCampaignSummary() 严格要求 5 章全评否则返回 null 并显示完成进度；js/main.js:733-745 与 js/chapters.js:138-140 让第 5 章在过场后先展示单章评级页与破晓总评入口；js/i18n.js:6-14,91-170 及 js/main.js:471-489 补齐白名单与 Number.isFinite 校验，实测注入非法存档后无 NaN/INVALID 且第 1 章正常解锁。 |
| [High] 移动端 390×844 竖屏 HUD/触控按键 5 处重度重叠、缺暂停键及暂停态背景文字穿帮 | High | **FIXED** | index.html:209-243 为 <=760px 重建严格分区布局（雷达缩至 100px、仪表与雷达置于 bottom:136px、左下 108px 摇杆与右下 2×2 按键区独立成带、事件横幅与电台错层排布）；js/hud.js:121 新增显式 #ut-touch-pause（❚❚）按钮；js/main.js:755,761-762 在暂停态调用 clearCard() 并隐藏 #ut-hud 与 #ut-touch。V3 实测 03_feature.png 像素确认竖屏层次清爽无叠压，实机补充探针在 13 个 HUD/事件/双语电台/标题卡/挂缆/触控元素同屏时测得 overlaps=[]，且点击 #ut-touch-pause 正常进入暂停并隐藏 HUD。 |
| [High] 第 1 章重开导致浮标 Mesh/Geometry 持续泄漏（buoys.length 22->52） | High | **FIXED** | js/main.js:200-211,581-594 将 16 个永久航道浮标（channelBuoys）与 6 个第 1 章门标（gateBuoys）彻底分离；resetWorld()（js/main.js:565）调用 UTChapters.disposeGateBuoys()（js/chapters.js:13-24）从 root 移除对象并遍历释放所有子网格 geometry.dispose()。实测连续重开第 1 章 5 次，buoys 前后恒为 { total: 22, channel: 16, gate: 6 }。 |
| [High] 双拖船物理参数未形成真实分化及巨鲸号（Boreas）主界面泊位穿模 | High | **FIXED** | js/vessels.js:19-47 重调双船数值（Petrel dragF=0.15/turnRate=2.85/dragW=2.15 vs Boreas m=38/dragF=0.29/turnRate=1.75/dragW=2.40/maxTowNormal=175），实测满油极速与转向角速度 Petrel(5.78 m/s, 1.513 rad/s) 全面领先 Boreas(3.95 m/s, 0.820 rad/s) 达 +46.2% 航速与 +84.6% 转向优势；出生点统一右移至 W.berth.x - 1.8（x=39.2，js/main.js:1398、js/chapters.js:39、js/shift.js:38），三船主界面 overlaps 均为 []，V3 02_gameplay.png 清晰可见巨鲸号右舷与木码头间留有干净水隙。 |
| [Medium] 多语言热切换清空第 2 章计数与暂停截断英文电台、本地化遗漏 | Medium | **FIXED** | js/chapters.js:45,58,158 与 js/main.js:1345 改走带参 S.subKey='objProgress'，实测第 2 章切换 EN/中文/双语后 0 / 3 保持不丢；js/hud.js:429-452 的 refreshCurrentRadioText() 按 ratio=radioShown/oldLen 等比映射新译文长度（实测暂停中切英输出完整 95 字而非截断 30 字）；js/i18n.js:357,382,477,502,789-791 及 js/hud.js:502-508,660-663 补全秒单位、拖拽键名、初始 #boot-msg 与活跃章节大标题卡本地化（仅未改动的 engine.js 加载阶段仍短暂写入英文状态词）。 |
| [Medium] Storm Shift 浓雾鸣笛未接通雷达与 twin_drift 拆链横幅残留、偏移符号与链长松垮 | Medium | **FIXED** | js/hud.js:902-935 的 drawRadar() 已接入 S.fogIntensity（淡化 55m 外回波）与 S.hornPulseT（按 H 鸣笛绘制双道扩张琥珀声纳圈并瞬时恢复全部回波亮度）；js/shift.js:82-95 改用 axes({a}) 对齐偏移方向并收紧铁链原长至 4.2m；js/main.js:384-401 与 js/shift.js:120-127 在拆链/交付后若 chains.length===0 立即结算事件并消除警报横幅，实测验证通过。 |
| [Medium] 固定步长插值不完整、多子步碰撞未去重及 endCine 在步外改写姿态 | Medium | **FIXED** | js/physics.js:18-29,127-139 新增 interpPose()/toWorldInterp() 与按碰撞对去重保留最大 vn 的 flushUniqueEvents()；js/main.js:905-947,1070-1072,1177-1216 将相机、船灯、水炮、铁链与拖缆端点全部接入 physAlpha 插值，并将第 5 章过场 CHAPTERS.endCineFixed()（js/chapters.js:130-141）纳入 PHYS_FIXED_DT 固定步循环。 |
| [Medium] visibilitychange/blur 状态清理遗漏、墙钟计时、clearCriticalVisuals 无守卫及 330 行死 CSS | Medium | **FIXED** | js/main.js:805-830 通过 clearTransientInputs() 在 blur 与 hidden 时统一清空 KEYS/PRESSED/ptr.drag/touch/knobEl/tb 并挂起音频；fail() 改用帧步进 S.dyingT=1.4（js/main.js:791,997-1000）替代 setTimeout；结局总耗时改为累加 S.playTime（js/main.js:1012、js/hud.js:562）；js/main.js:1265,1270 补齐 if (tow.crit > 0) 守卫；js/hud.js:697,735-741 合并视口尺寸读取并复位 tensLow；index.html 由 540 行精简至 275 行，彻底清除 Saltline 死 FPS CSS。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 零每帧 TubeGeometry GC 的预分配动态缆绳网格（DynamicRopeMesh） | **PASS** | js/physics.js:254-375 实现 createDynamicRopeMesh()，预分配 DynamicDrawUsage 的 Float32Array 位置/法线与 Uint16Array 索引缓冲并原地更新各环顶点与包球；js/main.js:433-447 为拖缆、吊机缆与水炮一次性预建 3 个网格，实测拖拽至断缆红光预警全程 ropeGeomAllocations 恒为 3->3（零新建/销毁）。 |
| js/game.js 六模块架构拆解 + 去外链字体实现 100% 离线零外部请求 | **PASS** | 原 2,733 行巨石 js/game.js 已拆分为 js/physics.js（386 行）、js/vessels.js（299 行）、js/chapters.js（244 行）、js/shift.js（291 行）、js/hud.js（964 行）、js/main.js（1,408 行）；index.html:9-11 移除全部 Google Fonts 外链改用本地 DIN Condensed/PingFang SC/monospace 字体栈，桌面与移动端 Chrome 实测 externalRequests=[]，首屏加载由 V2 的 3,455ms 降至 2,604ms。 |
| 第 3 艘全回转消防援救艇·神盾号（Aegis）与起火货柜/潮汐横流突发事件 | **PARTIAL** | js/vessels.js:49-68,193-222 完整建模神盾号红白船身、侧推喷口、船顶水炮炮塔与蓝光警灯；js/main.js:1036,1190-1199 与 js/audio.js:128-139 接入 F 键挂缆、R 键抛物线水柱与泵浦音效；js/shift.js:98-116,129-191 落地 fire_box（水炮 27m 压制或普通拖船高速近距冲刷/入栏皆可解，灭火奖 +2 箱/+15% 船体）与 cross_current（物理横流推力 + js/hud.js:881-892 雷达动态流向箭头）。扣分项：桌面端 Q/E 侧推左右方向反转（KeyE 向屏幕左推、KeyQ 向屏幕右推），且移动端触控未提供侧推按键。 |
| 分轨设置面板（主音量/引擎/电台 + 画质档位）+ 每日风暴种子 + 历史 Top 5 航次榜 | **PASS** | js/audio.js:30-38,428-430 实现 master/engBus/radioBus 三总线独立增益；js/main.js:517-531 定义与 engine.js jr 完全匹配的 low/medium/high 画质预设并联动 G.render.setQuality() 与 G.ground.setReflections()；js/hud.js:41,248-275,302-324 在顶栏/主菜单/暂停页均提供设置入口；js/i18n.js:17-43,149-170,257-275 与 js/shift.js:30-35 实现基于当日日期 FNV+Mulberry32 种子的每日风暴挑战与持久化 Top 5 航次榜（带 ★ 标记），实测交互与持久化均通过（仅 spawnBox 内箱型/颜色仍调用 Math.random()）。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V3 相比 V2 完成了高含金量的客户端工程重构：2,733 行单文件 game.js 按职责清晰拆解为 physics/vessels/chapters/shift/hud/main 六个低耦合 IIFE 模块，配合 i18n 与 audio 形成 8 个业务文件；HUD 全程维持 0 处 innerHTML 声明式 DOM + 脏检查缓存，拖缆/吊机缆/铁链/水炮全面升级为预分配 DynamicRopeMesh 彻底消除每帧 WebGL 几何体重建 GC，index.html 瘦身 49% 并摘除全部外网字体依赖，所有持久化键保持向后兼容与结构净化。唯一仍拖累包体的历史包袱是 1.62MB 的 engine.js 原封未动，仍打包着未启用的 Saltline FPS 敌兵/武器代码与加载期英文提示。
- **核心工程亮点**：
  - 零 GC 预分配动态缆绳网格：js/physics.js:256-375 通过预分配 DynamicDrawUsage 顶点/法线/索引缓冲并原地更新横截圆环，彻底消灭 V2 每帧 60Hz+ new TubeGeometry() 的显存分配与 GC 抖动，同时复用于拖缆、吊机缆、铁链与神盾号抛物线水炮。
  - 移动端 390×844 严格非重叠垂直带设计：index.html:209-243 与 js/hud.js:114-125 将顶部目标/倒计时/语言/暂停、中上突发事件与双语电台、底部仪表/100px 雷达、最底摇杆与 2×2 动作键严格分区，13 元素极限同屏实测 0 重叠。
  - 防篡改存档与严谨的数值分层：js/i18n.js:91-170 对章节评级、无尽成绩、Top 5 航次及设置做全字段白名单+有限数值钳制；js/vessels.js:19-68 拉开海燕（+46% 速度/+85% 转向）、巨鲸（175 kN 重载抗伤）、神盾（消防横移）三船定位。
  - 全链路固定步长插值与碰撞对去重：js/physics.js:18-29,127-139 与 js/main.js:905-947,1202-1218 补齐相机、拖缆、铁链与灯光插值并杜绝低帧多子步重复扣血。
- **残余 / 新检出缺陷**：
  - **[Medium] `js/main.js:1019; js/physics.js:12, 152-155`**：神盾号（Aegis）桌面端 Q/E 独立侧推左右方向反转：axes(b) 的局部 +X 轴 (cos a, -sin a) 指向船体左舷/屏幕左侧（与 vessels.js:166-167 左红右绿航行灯及 KeyD 向 -X 右转一致），但 main.js:1019 设为 strafe=(KeyE?1:0)-(KeyQ?1:0) 且 physics.js:154 沿 +ux 施力。实测 a=0 时按 KeyE 船向 +X（屏幕左侧，x=120->121.05）横移，按 KeyQ 船向 -X（屏幕右侧，x=120->119.31）横移。（影响：使用新船神盾号精确侧移靠泊时左右操控与 A/D 转向及直觉完全相反，显著影响桌面端新船手感。）
  - **[Medium] `test/verify.mjs:3-7, 59, 167`**：自带自动化验证脚本未自启静态 HTTP 服务（硬依赖外部在 127.0.0.1:3506 启动服务），同时硬编码了 playwright-core 绝对路径、macOS Chrome 路径与历史对话 scratch 截图路径；第 167 行仅用 Math.abs() 校验侧推距离，放过了 Q/E 反向缺陷。（影响：跨环境或脱离外部端口无法直接运行复验，且未覆盖方向正确性断言。）
  - **[Medium] `js/hud.js:114-125; js/main.js:876-891`**：移动端 #ut-touch 为神盾号补充了水炮按钮，但缺少 Q/E 侧推横移触控键；且虚拟摇杆虽保存 touch.id=e.pointerId（L877），但 pointermove/pointerup/pointercancel 回调均未校验 e.pointerId === touch.id。（影响：触屏玩家无法使用神盾号的独立侧推核心卖点，多指同时点击按钮与拖摇杆时存在摇杆被误归零风险。）
  - **[Low] `js/shift.js:47-56; js/main.js:348-371`**：每日风暴挑战（Daily Storm Seed）中，shift.js 虽用确定性 shiftRng 决定事件队列与落点坐标，但 main.js:348-371 的 spawnBox() 仍直接使用 Math.random() 生成集装箱尺寸（20/40 英尺）、颜色、初始角度与角速度。（影响：同日不同局次的每日风暴事件与坐标一致，但货柜规格与姿态存在轻微非确定性波动。）
  - **[Low] `index.html:117; js/hud.js:328, 567, 627`**：局部 UI 细节瑕疵：(1) .ut-screen 同时设置 justify-content: center 与 overflow-y: auto，在 390×844 竖屏展开章节列表或 Top 5 航次榜时会导致顶部内容向上溢出不可滚达；(2) js/hud.js:567 未满 5 章结局时将 '1/5' 传入 grade 参数而非 placeholder，输出非法 CSS 类名 ut-grade grade-1/5；(3) 无尽模式暂停界面的重开按钮文案仍为「重开本章节 / Restart chapter」。（影响：窄屏展开抽屉菜单时可能遮裁顶行，其余两处仅属轻微样式与文案细节。）
  - **[Low] `engine.js:6050-6070; js/main.js:531, 574`**：遗留引擎与轻微资源细节：(1) engine.js 未改动，加载条期间 fa() 仍短暂以英文覆写 #boot-msg（如 Ready），且包内仍含未使用的 Saltline FPS 代码；(2) main.js:531 默认应用 medium 画质覆盖了 engine.js 对移动端的自动 low 降档；(3) 起火货柜被吊上驳船后经 clearDeck() 清理时未单独释放 fireObj 的球体 geometry。（影响：不影响核心运行稳定性与实测帧率，但略微影响中文化首屏一致性与低端手机首局画质策略。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：硬核运行指标全面达标：v3-playtest-results.json 实测桌面 1280×720 加载 2,604ms（较 V2 快 851ms）、初始/终态稳定 61 FPS，consoleErrors=0、consoleWarnings=0、pageErrors=0、local404s=0、externalRequests=0、mobileErrors=0，visibilitychange 后台切屏正常触发自动暂停并隐藏活动 HUD；test/verify.mjs 46.6s 全项绿灯（桌面 60.5 FPS，但需注意其依赖外部 3506 端口）；全部 10 个脚本 node --check 零语法错误。
- **视觉、HUD 与移动端**：对比 V2 与 V3 实测截图进步极其显著：V3 01_initial.png 在纯本地字体下排版凌厉清晰，三拖船配置卡片、每日风暴种子按钮、Top 5 与设置入口层次分明，底部键位「拖拽」已中文化；02_gameplay.png 清晰展示巨鲸号双烟囱造型且与泊位码头保持干净水隙，中文字幕与仪表清晰；03_feature.png（390×844 竖屏）相比 V2 的 5 处叠压实现脱胎换骨，顶部目标、语言+设置+❚❚ 暂停键、双语电台、章节卡片、底部紧凑仪表、100px 雷达与摇杆/动作键全区零重叠（13 元素实测 overlaps=[]），桌面端电台与突发事件横幅亦留出 44px 干净水平间距。
- **玩法深度与手感**：V3 真正兑现了多拖船与暴雨港湾值班的玩法深度：海燕号与巨鲸号形成 +46% 航速/+85% 转向 vs 175 kN 重载抗浪的真实二选一策略；神盾号消防水炮搭配起火货柜（且为普通拖船留出近距冲刷/入栏解法）、潮汐横流雷达流向箭头、浓雾鸣笛声纳雷达、紧凑 4.2m 双箱拆链、收紧后的 S/A/B 评级与每日风暴 Top 5 榜单构成了扎实的重玩闭环。唯一明显手感硬伤是神盾号 Q/E 横移方向反向及移动端缺侧推键，修复成本极低但立竿见影。

#### 5. 后续建议
- 修复神盾号 Q/E 侧推符号反转：将 js/main.js:1019 改为 (k.has('KeyQ') ? 1 : 0) - (k.has('KeyE') ? 1 : 0)（或 physics.js:154 沿 -ux 施力），并在 test/verify.mjs:167 增加带符号方向断言。
- 改造 test/verify.mjs 为完全独立可运行脚本：内置 http.createServer(0) 随机端口服务、改用相对路径解析 playwright 与系统临时截图目录。
- 为移动端神盾号补充左右侧推触控键（或手势）并在 js/main.js:882-891 为虚拟摇杆增加 e.pointerId === touch.id 校验；为 @media (max-width: 760px) 下的 .ut-screen 设置 justify-content: flex-start 防止抽屉展开裁切顶部。
- 补齐每日风暴确定性（spawnBox 接收可选 rng 参数）、修正 js/hud.js:567 的 placeholder 传参和无尽模式暂停重试文案，并在 V4 考虑瘦身 engine.js 剔除 Saltline 遗留模块。

---

<a id="v3-tianshi-yaoren"></a>
### 天师摇人 V3 (`tianshi-yaoren-v2`) — **SHIP_WITH_MINOR** | 评级：**B → A**

- **分类**：Strategy & Sim / 民俗老虎机 + 合成塔防 | **源码目录**：[iterations/tianshi-yaoren-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/tianshi-yaoren-v2)
- **代码规模演进**：V2 (10 文件 / 4,927 行) → V3 (15 文件 / 6,046 行，249.2 KB，语法错误 0)
- **四维评分演进**：综合 **8.5 → 8.5 → 9.1**（玩法 9→8.7→9.3 · 视听 8.5→8.9→9.1 · 手感 8.5→8→8.8 · 代码 8.5→8.4→9.1）
- **自带验证脚本**：`stress-test.mjs` PASS (87426ms)（质量评级：**High** — 项目核心回归脚本 stress-test.mjs 质量极高：零外部服务器/浏览器依赖，在纯 Node 下独立跑完 6 项精准机制单测（镇宅狮零空吼、天师印召唤与 20% 破甲、全锁保底保留与半锁必中、1×===3× 确定性、每周种子一致性、W19→W20 血量增幅 <=45%）及三模式共 600 局蒙特卡洛压测，全部硬性数值红线 PASS（exitCode=0，87.28s）。但配套的浏览器脚本 verify-browser.mjs 存在工程短板：其硬编码 macOS Chrome 路径（verify-browser.mjs:6）、不会自启 serve.mjs（单独执行直接 ERR_CONNECTION_REFUSED，强依赖外部 3507 端口），且第 190 行注释宣称的「滚轮保留测试」未实际写入 scrollTop 断言；连接 serve.mjs 后其全部 1280×720 / 390×844 / 360×740 实机断言均真实进战并通过。）
- **Chrome 端到端遥测**：FPS=62 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/tianshi-yaoren-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/tianshi-yaoren-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/tianshi-yaoren-v2/03_feature.png)
- **终审定论**：V3架构拆解与平衡重构跃升显著，V2五大高危全数闭环，准予带小疵放行；补修续打无尽顶栏遮挡、图鉴未暂停与竖屏压格即可冲S。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] 镇宅狮 range(380) > rad(185) 导致反复空吼 0 伤害、标准局 DPS 仅 0.5%-0.7% | High | **FIXED** | data.js:41 将 SYM.lion.range 与 rad 对齐为 275；data.js:350-360 通过 lionRadiusOf() 与 rangeOf() 强制索敌半径 Math.floor(rad * fogMul) - 6 恒小于实际震波命中半径 rad + e.r*0.5（simulation.js:903-926），并计入 lionCasts/lionHits 遥测。stress-test.mjs 单测（含妖雾词缀）及三模式 600 局蒙特卡洛实测命中率均为 100%，DPS 占比回升至标准 12.8%、天劫 16.2%、无尽 17.0%。 |
| [High] 天师印单位 100% 不可召唤，落印与 3 层觉醒破甲成为死代码 | High | **FIXED** | simulation.js:495-512 重写 evaluate()：三印仍召钟馗，双印连线（seals === 2）首次真实召唤 type='seal' 天师印单位（单次摇奖至多 1 座防溢出）；simulation.js:1021-1035, 1076-1097 落地延迟落印及觉醒 +20% 易伤（叠加天威破甲羁绊再 +10%）。stress-test.mjs:26-41 实测双印召印且觉醒破甲 >=20%，600 局压测中天师印 DPS 占比达标准 18.1%、天劫 15.9%、无尽 9.8%。 |
| [High] 转轴诅咒封印期间静默吞掉双倍天运（S.lucky）与 3 连空保底（S.miss >= 3） | High | **FIXED** | simulation.js:459-486 在扣减 S.lucky 或清零 S.miss 前，遍历 8 条线统计每条线的异种非印锁定符号数（lockedNonSeal.length <= 1），仅当存在可行线时才消耗保底并按锁定符号补齐未锁格；若 8 条线全部被异符锁死，则保留次数、累计 stats.pityPreserved 并提示玩家。stress-test.mjs:44-67 覆盖全锁保留与部分锁 100% 必中双分支通过。 |
| [High] 三模式数值失衡（标准 93%-100% 躺赢、天劫固定 1.54× 断层、无尽 W20 +126.9% 血量断崖、朱砂笔垄断） | High | **FIXED** | data.js:118-138 上调基础曲线（K.hp=1.72, exp=1.415），天劫改为平滑递增 W1 1.06×→W10 1.42×；data.js:87 旱魃结界伤害由 100 降至 55；data.js:182-187, 221-249 将无尽 W15/25 双煞与 W20/30 单旱魃拆波（实测 W19→W20 血量增幅由 +126.9% 降至 +29.6%）；simulation.js:799-805, 1005 限制朱砂结界上限 6 阵并加 1/(1+stack*0.85) 叠烧衰减；data.js:263, 289, 326 限制八卦归元最多计 5 种且冷却封顶 0.80×。600 局实测标准胜率 82.5%（各波平滑递减）、天劫 53.5%（W3-W10 逐波淘汰）、无尽 W19(77.5%)→W20(76.0%) 无断崖（最大单波跌落 24.5%）、朱砂笔降至 10%-12.5% 且全 10 法器无一超 30%。 |
| [High] 桌面/移动端 #affixBar、#dpsPanel、#banner 三浮层叠压，360px 屏 #tip/#top 溢出及移动端无图鉴入口 | fixed | **FIXED** | index.html:48-73, 309-313 与 hud.js:123 引入单一 Flex 垂直流式容器 #overlayStack 串联 #affixBar/#banner/#dpsPanel，verify-browser.mjs 实测 1280×720、390×844、360×740 第 5 波天劫三浮层矩形全部零重叠；hud.js:336-340, 649-654 强制竖屏 #dpsPanel 与 #unitCard 互斥；index.html:304 顶栏常驻「图鉴」按钮呼出 #codexModal；index.html:272-279 收紧窄屏顶栏并允许 #tip 换行，独立探针实测 360×740 极端四位数（波 10/10、结界 140/140、香 9999、免 2、DPS 9999）下 #top 无溢出（scrollWidth 360===360，muteRight 356<=360）。注：#tip 换行向下伸展引发的新竖屏压格缺陷已另记入 remainingOrNewBugs。 |
| [Medium] 切后台横幅卡死与未清理拖拽/悬停状态 | Medium | **FIXED** | game.js:268-278 在 document.hidden 时调用 hudCtrl.hideBannerNow()、pauseAudio() 与 setPaused(true)；game.js:75-81 在 setPaused(true) 内同步重置 sim.S.drag = -1、隐藏横幅并调用 hudCtrl.clearHover()；hud.js:81-88 清定时器并将 opacity='0'、display='none'。verify-browser.mjs:160-179 与 v3-playtest-results.json 实测切后台 3.5s 恢复后 bannerDisplay='none'。 |
| [Medium] 音频暂停-静音-恢复-取消静音死锁及 say() 异步 resume 吞首句，以及「转轴受咒」语音未接线 | Medium | **FIXED** | audio.js:38-49 在 setMuted(false, paused) 且未暂停时主动调用 resumeAudio()；audio.js:425-429 在 say() 检测到 ac.state==='suspended' 时等待 ac.resume().then(playNow) 防止首句吞音；simulation.js:742 触发转轴诅咒时正式发出 emit('say', { text: '转轴受咒', gap: 3000 })。verify-browser.mjs:170-181 实测暂停→M静音→恢复→取消静音后 audio.state==='running' 且 muted===false。 |
| [Medium] 实时 DPS 滑动窗口开波假峰与 600 条截断失真，及 DPS/UnitCard 高频重建吞点击与回顶 | Medium | **PARTIAL** | DPS 算法与列表已彻底修复：simulation.js:143-145, 625-627, 719-724 改用 20×0.25s（5 秒）Float64Array 环形时间桶并在 startWave() 清零；hud.js:212-301 的 ensureDpsShell() 复用表头、标签、关闭键与行节点，Playwright 实测 10 法器列表 scrollTop=40 在刷新后稳守 40 不回顶。但 hud.js:343-351, 426-427 的 refreshUnitCard() 仅半增量：ucCacheKey 包含实时跳动的 dmgWave/dmgTotal，激战期每 0.45s 仍清空重建整个 #unitCard DOM 且无条件读取 offsetWidth/offsetHeight 触发回流。 |
| [Medium] art.js 位图缓存无上限与 window.resize 未防抖 | Medium | **FIXED** | art.js:432-460 为位图缓存增加 MAX_CACHE=240 的 Map LRU 淘汰策略，淘汰及 clearSpriteCache() 时主动将旧离屏 canvas 宽高置 0 释放显存；game.js:161-164 对 resize 回调增加 120ms 防抖。 |
| [Low] data.js 详情文案与公式矛盾、粒子阻尼未归一化、路径校验缺 path.sep、三模式共用最高分与缺少返回游戏厅入口 | Low | **PARTIAL** | 绝大部分已闭环：data.js:25-75 统一校准 10 法器觉醒文案（冷却-38% / 攻速+61%、桃木剑/八卦镜暴伤 2.05× 等）且 getUnitDetail() 为 AoE 法器引入 multHit 系数；simulation.js:1247-1260 采用 Math.pow(0.96, dt*60) 归一化粒子阻尼；serve.mjs:29 补全 target.startsWith(ROOT + path.sep)；index.html:337 与 hud.js:36 恢复支持 ?nohome=1 隐藏的 ‹ 游戏厅 链接；hud.js:38-56 按 echo_merit_best_v3_${mode} 分模式存纪录并兼容读取 V1/V2 旧档。残余瑕疵：game.js:132-137「继续无尽镇妖」漏藏 #home 导致顶栏遮挡；weekly 纪录键未附带周号；data.js:391,399 糯米炮/镇宅狮详情未计入前阵控制+15%。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 纯无头 simulation.js 状态机拆分与模块化重构 | **PASS** | 将 V2 2,928 行单体 game.js 彻底拆解为 simulation.js（1,337 行，零 DOM/Canvas/Audio 依赖，经 onEvent 与 headless 隔离表现层）、renderer.js（1,120 行）、hud.js（719 行）、bot.js（102 行）与薄入口 game.js（351 行）。全 12 个 JS/MJS 文件 node --check 零错误，可直接在纯 Node 环境实例化运行。 |
| 纯 Node 200 局/模式蒙特卡洛压测与硬性数值红线断言 | **PASS** | stress-test.mjs（243 行）彻底脱离 Playwright 与 macOS Chrome 路径，直接驱动 simulation.js + bot.js 执行 6 项机制单测 + 标准/天劫/无尽各 200 局（共 600 局）回归，并内置胜率区间、无尽单波跌落 <=35%、镇宅狮 100% 命中且 >=6% DPS、全法器 >0% 且无 >30% 垄断等硬断言，v3-tests-output.json 实测 87.28s 全部 PASS（exitCode=0）。 |
| 八卦三排阵位共鸣（前阵镇煞 / 中阵聚灵 / 后阵增幅） | **PASS** | data.js:104-108, 314-362 与 simulation.js:820, 836, 912, 977, 1091, 1131 完整落地三排加成：前排（狮/铃/米/印）伤+10% 且控时+15%、中排冷缩-8% 且招财猫每次+1香火、后排射程+10% 且暴击+6%；renderer.js:214-244 为三排格子着色并绘左侧铭文，hud.js:394-403 与 474-485 在详情卡和图鉴中清晰展示（仅存后排「幅」字被左侧结界柱金珠轻微遮挡及满阵不支持直接换位两处小瑕）。 |
| 4 组双法器流派羁绊共鸣与战场可视化 | **PASS** | data.js:111-116, 292-312, 342-352 与 simulation.js:224-233, 790, 872, 992, 1022, 1089, 1146 实装「感电折射」（雷+镜）、「灼魂定身」（笔+铃）、「天威破甲」（印+钟馗）、「震慑斩妖」（剑+狮）全部 4 组双羁绊战斗数值；激活时弹横幅提示，renderer.js:707-728 在战场绘制呼吸虚线连线，详情卡与功德图鉴同步高亮激活状态。 |
| 每周固定种子镇妖（Weekly Seed）与局外功德图鉴进度 | **PASS** | data.js:140-159 以 ISO 周号（如 2026-W48）+ FNV-1a 哈希生成每周确定性种子，simulation.js:164-180 将游戏随机流 rand 与表现随机流 cosRand 分离并配合定步长转轴，stress-test.mjs:70-101 实测 1×=3× 及每周同源完全一致，50 周随机种子胜率 60.0%；hud.js:58-75, 446-503 实现 echo_merit_codex_v3 局外图鉴持久化（10 法器收录/觉醒进度 + 4 羁绊 + 3 阵位），标题页与顶栏均可查看（仅存每周纪录未按周分键、战中开图鉴未自动暂停两处小瑕）。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V2 到 V3 完成了教科书级别的客户端分层重构：原 2,928 行耦合怪兽 game.js 被干净解耦为纯逻辑状态机 simulation.js（1,337 行）、Canvas 2D 渲染器 renderer.js（1,120 行）、DOM/HUD 控制器 hud.js（719 行）、复用代打策略 bot.js（102 行）与 351 行薄协调层 game.js。核心逻辑与表现层通过事件总线 onEvent 与独立随机流 rand/cosRand 彻底隔离，既保证离线零外链、全量安全 DOM 构建（零 innerHTML）、LRU 显存管控与 ?debug=1 严格隔离，又让 600 局确定性压测成为秒级日常门禁。少数跨状态 UI 衔接（续打无尽未隐藏 #home、战中开图鉴未挂起模拟、#unitCard 半增量重建）尚需补齐收口。
- **核心工程亮点**：
  - 纯逻辑无头仿真内核与双随机流隔离（simulation.js:12-20, 161-180, 695-714）：将转轴停轮纳入 FIXED_DT=1/60 定步长且拆分 gameplay rand 与视觉 cosRand，做到 1× 与 3× 倍速比特级确定性一致并支撑纯 Node 600 局回归。
  - 镇宅狮索敌-震波数学铁律与保底可行线筛选（data.js:350-360；simulation.js:459-486）：以公式硬约束杜绝空吼、以候选线过滤根治诅咒吞保底，并内置 stats 遥测在压测中断言守护。
  - 单一垂直流式 #overlayStack 与增量 DPS 桶（index.html:48-73；simulation.js:143-145, 719-724；hud.js:212-301）：用 20 桶 5 秒滑窗 + 节点复用同时根治开波假峰、后期低报、滚动条回顶与三浮层互盖。
  - 零外部 CDN 与全量防御式工程细节（art.js:432-460；audio.js:38-49, 425-429；serve.mjs:29）：240 容量 LRU 显存归零释放、异步 resume 防吞音/解死锁、path.sep 防目录遍历、全项目零 innerHTML。
- **残余 / 新检出缺陷**：
  - **[Medium] `game.js:132-137 / hud.js:594-595`**：标准 10 波通关结算页重新显示了左上角「‹ 游戏厅」链接（#home，z-index:30），但点击「继续无尽镇妖」触发 onContinueEndless() 时仅隐藏 #screen 并显示 #hud，遗漏隐藏 #home。Playwright 实测续打无尽后 #home 保持 display:flex（rect l:10..84.3, t:10..48），正中遮盖顶栏 #modePill（l:7..45）与 #waveN 波次数字（l:50..65.2）。（影响：玩家从标准模式无缝续打无尽后，整局无尽都看不清当前模式标签与波次数字，且左上角误触会直接跳离游戏。）
  - **[Medium] `hud.js:446-503, 714 / game.js:280-301`**：战斗中点击顶栏「图鉴」按钮呼出全屏遮罩 #codexModal（z-index:28，覆盖整屏战场）时，既未自动调用 setPaused(true) 暂停战斗（Playwright 实测弹窗开启 450ms 内 sim.S.time 继续推进 0.45s），也未拦截背景快捷键（Space 摇人 / Enter 开波）或支持按 Escape 关闭弹窗。（影响：玩家在激战波次翻阅羁绊或阵位说明时，妖怪会在黑色遮罩后持续逼近并击破结界，产生非预期掉血或翻车。）
  - **[Medium] `hud.js:124 / index.html:119-123 / game.js:299`**：移动端 #tip 取消 nowrap 改为 3 行换行（实测高 54.6px）后，定位仍使用固定上边缘 top: oy + (GY - 34) * s 而非底部向上锚定（translate(-50%, -100%)），导致其向下侵入战场第一排「镇煞位」格位：实测 390×844 重叠 35.0px（占格高 66%，见 V3 03_feature.png）、360×740 重叠 37.6px（占格高 82%）。此外按 Enter 键开始第 2 波（game.js:299）漏掉隐藏 #tip 的逻辑（仅鼠标点 #wave 会隐藏）。（影响：竖屏首波完成首次炼化前，前排中间两格法器上半身被提示条遮挡，影响阵位观察与触控体验。）
  - **[Low] `renderer.js:234-244, 261-272`**：战场左侧三排阵位竖排铭文绘制在 x=20，其中第三排「增幅」的下字「幅」位于 (20, 753)，与左侧结界木柱顶部金珠（圆心 (10, 756)、半径 9 + 描边 2.5，右缘达 20.25）发生像素级重叠，桌面 02_gameplay.png 与移动 03_feature.png 均可直接观察到金珠盖住「幅」字左侧。（影响：轻微视觉瑕疵，降低后阵「增幅」标识精致度。）
  - **[Low] `verify-browser.mjs:5-6, 190`**：浏览器回归脚本 verify-browser.mjs 硬编码 macOS Chrome 路径（/Applications/Google Chrome.app/...），且未内置启停 serve.mjs（单独执行若外部 3507 端口未启动则直接 net::ERR_CONNECTION_REFUSED 失败）；第 190 行注释标注包含「滚轮保留测试」但实际未实现 scrollTop 校验。（影响：跨平台 CI 或一键复验时无法直接独立跑通浏览器回归脚本。）
  - **[Low] `hud.js:38-56`**：每周天机模式的本地最高分键名写死为 echo_merit_best_v3_weekly，未拼入当前 ISO 周标识 S.weeklyKey（如 2026-W48）。（影响：跨周切换新种子后仍沿用上周纪录，无法按周独立冲榜与展示当周新纪录。）
  - **[Low] `hud.js:343-351, 426-427`**：refreshUnitCard() 将实时变化的 dmgWave/dmgTotal 拼入 ucCacheKey，使选定/悬停法器在作战期间每 0.45s 仍触发 card.textContent='' 全量重建 DOM（含 .ucClose 按钮）；且第 426-427 行无论缓存是否命中均执行 card.offsetWidth/offsetHeight 引发同步回流。（影响：战斗中频繁点击卡片关闭键偶发丢点击，并产生轻微多余回流开销。）
  - **[Low] `game.js:228-236 / data.js:391, 399 / bot.js:5`**：simulation.js:429 已实现两格互换 moveOrSwapUnit(from, to)，但 game.js:228-236 仅在目标格为空时调用，满 12 格后拖拽异类法器会报「只能和同类炼化」而无法换排优化八卦阵位；另有两处小疵：getUnitDetail() 未对前阵糯米炮减速/镇宅狮眩晕文案乘以 1.15× 控制时长加成，bot.js:5 优先级数组误含非遗物 ID 'heavenSeal'。（影响：满阵后期调整三排阵位需先炼化腾位，少量详情展示数值与实际前阵加成存在微小偏差。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：运行时与核心压测表现硬核扎实：v3-playtest-results.json 实测 1280×720 帧率 61–62 FPS，0 consoleError、0 consoleWarning、0 pageError、0 local404、0 externalRequest、0 mobileError，生产态 window.__merit 为 undefined、?debug=1 正常暴露，且本次自动化实测已精准点击 #go 进入战斗并完成 visibilitychange 自动暂停验证。纯 Node stress-test.mjs 600 局回归 87.28s 全部红线 PASS；verify-browser.mjs 在连接 serve.mjs(3507) 后全套桌面/390/360 断言通过，但需补齐自启端口与跨平台浏览器路径以消除外部依赖。
- **视觉、HUD 与移动端**：对比 V2 与 V3 截图进步显著：V3 标题页（01_initial.png）恢复左上角「‹ 游戏厅」入口，4 模式卡片排布紧凑清晰并新增「功德图鉴」按钮；桌面实战（02_gameplay.png）八卦阵地三排着色与铭文层次分明，右侧功德机与 9 法器图鉴工整大气；移动端 390×844（03_feature.png）与 360×740 顶栏极端四位数下零溢出，第 5 波天劫 #affixBar/#banner/#dpsPanel 通过 #overlayStack 彻底消除 V2 三重遮挡。主要残余视觉瑕疵为三处：移动端首波 #tip 换行向下压住前排两格（35–38px）、画布左侧结界柱金珠盖住后排「幅」字、以及标准通关续打无尽后 #home 盖住顶栏左侧波次。
- **玩法深度与手感**：玩法深度与数值手感较 V2 实现质变跃升：镇宅狮零空吼重回前排核心、双印真实召出天师印打通破甲体系、诅咒保底不再落空，配合前中后三排阵位与 4 组双法器羁绊，局内决策维度从单纯叠层升维为「摇奖构筑 + 阵位排布 + 羁绊成型」。三模式+每周种子曲线健康紧绷（标准 82.5%、每周 60.0%、天劫 53.5%、无尽 W20 彻底平顺），仅余战中开图鉴不暂停与满阵不能异类换位两处操作打磨空间。

#### 5. 后续建议
- 在 game.js:132-137 的 onContinueEndless() 中同步隐藏 #home（$('home').style.display = 'none'）并调用 hudCtrl.refreshDpsPanel()，根治续打无尽时顶栏被「‹ 游戏厅」遮挡的回归。
- 在 hud.js:446-503 打开/关闭 #codexModal 时自动记录并暂停/恢复战斗状态，增加 Escape 关闭键，并在弹窗打开时屏蔽 Space/Enter 后台操作。
- 将 #tip 改为底部向上锚定（transform: translate(-50%, -100%) 且 top: oy + (GY - 8) * s），同时在 game.js:299 按 Enter 开第 2 波时同步隐藏 #tip，彻底消除竖屏压格；并将 renderer.js:241-242 三排铭文 x 适当右移或上移避开左侧结界柱金珠。
- 改造 verify-browser.mjs 自动拉起随机端口内嵌静态服务并支持 CHROME_PATH 环境变量回退，补齐 .dpsList scrollTop 断言；按 echo_merit_best_v3_weekly_${weeklyKey} 隔离每周纪录，将 refreshUnitCard() 改为字段级文本更新，并支持满阵拖拽异类法器（或按键修饰）直接换排。

---

<a id="v3-hamster-colony"></a>
### Hamster Colony V3 (`hamster-colony-v2`) — **SHIP_WITH_MINOR** | 评级：**B → A**

- **分类**：Strategy & Sim / 3D 低多边形 AI 生态模拟 | **源码目录**：[iterations/hamster-colony-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/hamster-colony-v2)
- **代码规模演进**：V2 (12 文件 / 8,045 行) → V3 (13 文件 / 9,819 行，1049.1 KB，语法错误 0)
- **四维评分演进**：综合 **8.5 → 8.3 → 9**（玩法 8→8.6→9 · 视听 8.5→8.6→9.1 · 手感 8.5→7.9→8.8 · 代码 8→8.1→9）
- **自带验证脚本**：`test/verify.mjs` PASS (70ms)（质量评级：**Medium** — test/verify.mjs（178 行）可完全独立于任何外部服务器运行（node test/verify.mjs 耗时 70ms，exitCode=0，7/7 套件全过），且直接导入真实 ES 模块（state/sim/icons/i18n 与本地 vendor/three.module.min.js）执行行为级断言，绝非表面字符串匹配，完整覆盖 Phase 3.1 要求的 XSS/畸形快照清洗、管道曲线 <1e-4 精度、跑轮防抢断、死后解绑、满洁净度防刷、600s pending 封顶、中英字典 100% 键位对齐以及图鉴/配对/主题核心逻辑。扣分点在于：未在仓库内沉淀 Phase 3.2 的 Playwright 端到端回归脚本，且未覆盖 world.js GPU 释放、pedigree.js 折叠与 PNG 导出、recommendPairing 年龄/防刷边界及 visibilitychange 简报触发链路（正因此漏过了配对幼崽与后台定时器吞噬离线时长两项真实缺陷）。）
- **Chrome 端到端遥测**：FPS=62 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hamster-colony-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hamster-colony-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hamster-colony-v2/03_feature.png) · [04_mobile.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hamster-colony-v2/04_mobile.png)
- **终审定论**：达到带轻微瑕疵放行标准：V2 全部安全、几何与排版缺陷彻底清零，三主题与图鉴谱系跃升亮眼，仅余离线简报触发与配对校验短板。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] 快照导入 DOM XSS 与畸形 events/hist 导致未捕获 TypeError 崩溃 | High | **FIXED** | js/icons.js:47-63 建立 VALID_ICONS 白名单与 safeIconName() 且 icon() 强制兜底；js/state.js:385-423,558-563,659 通过 sanitizeEvent()/sanitizeHist() 严格清洗图标、事件键/参数及定长 3 有限数 hist 元组；js/state.js:708-736 以 try/catch 兜底归一化异常；js/main.js:343-344,488 全部转义渲染；test/verify.mjs:34-73 实测恶意 <img onerror> 图标与畸形快照零抛错零 XSS。 |
| [High] 透明爬行管道 3D 网格（CatmullRom）与仿真寻路曲线（二次贝塞尔）错位穿模 | High | **FIXED** | js/sim.js:30-43 抽取共享常量 TUNNEL_P0/P1/P2 与 createTunnelCurve(THREE)（THREE.QuadraticBezierCurve3）；js/world.js:750-799 改用该共享曲线生成 TubeGeometry、4 处套环及两处贴地支架底座；test/verify.mjs:76-84 验证 u=0,0.25,0.5,0.75,1 最大偏差 <1e-4，V3 01_initial.png 实测管体与底座完全贴合无悬浮。 |
| [High] 跑轮中仓鼠被零食抢断穿柱而出及自然离世未解绑伴侣/零食认领 | High | **FIXED** | js/sim.js:1077-1085 在 spawnTreat() 候选过滤中排除 h.action === 'wheel' && h.phase === 'active'；js/sim.js:1022-1023 离世循环在 splice 前调用 endPair(state, h) 与 releaseTreatClaim(state, h)，并在 js/sim.js:910-916 补充 waiting 阶段伴侣存活兜底；test/verify.mjs:87-119 完整通过两项行为断言。 |
| [High] 桌面英文工具栏折行、720p 首屏 KPI 挤出、平板补给栏挤压与手机 3D 视口压扁 | High | **FIXED** | css/style.css:1814-2257 按断点重排媒体查询消除末尾级联覆写；.carebar 设为 nowrap 并收紧英文短标签（css/style.css:1065-1076,1841-1845），Chrome 实测 enLayout={carebarH:40,sceneH:342,kpiBottom:647}，V3 01_initial.png 确认英文单行、左右底边齐平、4 张 KPI 与动态栏完整位于 720p 首屏；<=850px 平板 .side .resourcegrid 恢复纵排（css/style.css:2003-2007）；<=490px .scene 设 min-height:276px（css/style.css:2116-2119），实测 mobileSceneH=276 且 04_mobile.png 排版清晰。 |
| [Medium] 仓鼠实例化深度克隆显存放大、快照残留 3D 道具网格、disposeWorld() 漏清与未接入卸载 | Medium | **FIXED** | js/world.js:1185-1188 释放 toNonIndexed() 前原始 SphereGeometry；js/world.js:1280-1326 改为共享 hamTemplates 不可变几何体/材质及共享脚底阴影，仅池化 Object3D 骨架；js/world.js:1516-1534,2263-2279 的 syncAfterSnapshot() 调用 clearDynamicEffects() 先 dispose 并清空 treatMeshes/spotMeshes/sparkles；js/world.js:2339-2369 完整释放 AbortController/ResizeObserver/池/模板/缓存并挂载于 beforeunload（js/main.js:1135）。 |
| [Medium] pendingSeconds 积压死亡螺旋与 visibilitychange 音频常驻/拖拽态残留 | Medium | **FIXED** | js/state.js:7,661,686-690 与 js/main.js:1011 强制钳制 pendingSeconds <= 600s（Node 满员 10 鼠 600s/4286 步压测仅耗时 63.2ms）；js/audio.js:13-29,63-67 新增 suspendAudio()/resumeAudio() 且静音淡出后自动挂起 AudioContext；js/main.js:1121-1132 在 visibilitychange 切后台时同步调用 clearPointerState() 与 suspendAudio()。 |
| [Medium] 垫料百分比舍入冲突、满洁净度无限刷愉悦度与双语/#snapReset DOM 破坏 | Medium | **FIXED** | js/main.js:351,428-437 统一采用 Math.round(state.cleanliness)（01_initial.png 82%/82%、02_gameplay.png 81%/81% 完全一致）；js/sim.js:1104-1116 对 cleanliness >= 99 && soiledSpots.length === 0 直接跳过；index.html:28-422 与 js/i18n.js:35-45,245,504,612,624-629 补全按钮 data-i18n-title/aria 及 'a neighbor' 双语化；index.html:439-441 与 js/main.js:684,922-931 改写子 span #snapResetLabel 保留 SVG 图标；js/main.js:884-901 补齐 execCommand('copy') 降级与真实失败提示。 |
| [Medium] 导入/重置后谱系 selectedLineageId 悬空及 state.lineage 无限增长 | Medium | **FIXED** | js/pedigree.js:483-504 新增 resetPedigreeSelection() 并由 js/main.js:663,934 在导入/重置时调用，打开弹窗亦校验旧 ID 有效性；js/sim.js:673-696 新增 pruneLineageIfNeeded() 在超过 MAX_LINEAGE_RECORDS(240) 时裁剪非关键已故记录并保护在世居民、双亲与初代（260 次生育压测稳定在 169 条）。 |
| [Low] resize() 快进导演计时器、生产暴露无上限 __BURROW__ 钩子与粒子步长硬编码 | Low | **FIXED** | js/world.js:1688-1740 的 resize() 改调不推进 directorElapsed 的 updateProjection(1)；js/main.js:1143-1159 仅在 ?debug=1 暴露 window.__BURROW__ 且 triggerBirthForTest() 校验 residents.length < CAPACITY；js/world.js:1536-1556 的 updateSparkles(dt, now) 改用真实帧间隔 stepDt。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 毛色与罕见表型收集图鉴（8 基础毛色 + 2 稀有突变） | **PASS** | js/state.js:23-34,253-278 定义 8 种基础毛色与 2 种稀有突变（calico 双色花斑、goldvelvet 金绒琉璃）及 coatAlmanac 状态；js/world.js:1216-1225,1397-1404 生成专属 3D 顶点着色与 10 套 3D 头像；js/sim.js:733-747,780-807 在繁育时自动触发罕见突变解锁与事件播报；js/main.js:500-543 在侧栏/日志/谱系三入口展示解锁进度、首现天数、累计诞育数与剪影。 |
| 定向配对窝（「推荐筑巢互动」） | **PARTIAL** | js/main.js:260-315 在居民档案卡提供搭档选择与「推荐配对」交互，js/sim.js:1161-1195,708-739 实现 pairBoost 亲本定向选择、缩短生育冷却、提升罕见突变概率并触发双鼠贴贴，test/verify.mjs:160-170 覆盖核心链路。但未按任务书校验双方为“成年在世仓鼠”（幼崽可直接配对并在 14s 后生育），且重复点击缺少冷却或防重校验可无限刷 +8 愉悦度与日志。 |
| 谱系树老世代折叠归档 + 高清 PNG 纪念海报导出 | **PASS** | js/sim.js:673-696 实现 240 条长期归档裁剪；js/pedigree.js:196-236 在超过 80 条记录或 5 代时默认折叠早期世代仅渲染近 4 代并提供全量展开开关；js/pedigree.js:303-481 实现 2× Canvas 高清谱系海报渲染（标题、代际标签、贝塞尔遗传连线、裁剪 3D 头像、毛色/特质/双亲）并下载 PNG，V3 03_feature.png 验证入口按钮与谱系渲染完整。 |
| 多主题生态箱一键切换（向日葵 / 樱花青苔 / 冬日暖绒） | **PASS** | js/state.js:111-165 配置 3 套零外部贴图程序化主题（木屑、草丛、卵石、花瓣形态、地面着色器 tint、氛围粒子与灯光倍率）；js/world.js:703-729,1087-1145,1764-1790 的 applyHabitatTheme() 先 disposeObject3D 旧批次几何体再重建合批，零显存泄漏，支持工具栏 #toolTheme 一键切换并持久化至 state.habitatTheme。 |
| 离线归来生态简报弹窗 + 一键拍照截图 | **PARTIAL** | index.html:128-136,394-414、js/main.js:133-181,545-595,1015-1029 与 js/world.js:2281-2304 已完整实现离开简报弹窗（离开时长、新生/离世、粮水消耗、跑轮健将、新解锁毛色）与带水印高清拍照功能。但 js/main.js:1114-1119 的后台 4s setInterval 持续以 showBriefingOnLargeCatchup:false 推进 advance() 并消耗 elapsed，导致常规切后台 1–5 分钟返回前台时 remaining < 60 无法弹出简报，且未持久化 lastSavedAt 不支持关闭页面重开后的离线补算。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V3 在 V2 的 ESM 离线模块化底座上完成了高质量生产加固：安全层在 icons.js 与 state.js 形成双层白名单+全量 escapeText 纵深防御；几何层由 sim.js 统一导出权威二次贝塞尔管道参数彻底消除跨模块漂移；图形层回归共享模板几何/材质与批次 disposeObject3D 策略，配合 AbortController 与 beforeunload 完整收口生命周期；CSS 断点也整理为严格递增/递减顺序。整体架构清晰健壮、零外网依赖、兼容 V1/V2 存档自动升级，仅在后台离线时间记账机制（4s setInterval 与归来简报冲突）和少量边界校验上尚需打磨。
- **核心工程亮点**：
  - 双层安全防线与结构化状态清洗：js/icons.js:47-63 强制图标白名单 + js/state.js:385-423,708-736 逐项清洗 events/milestones/hist 并以 try/catch 隔离损坏快照，所有动态 innerHTML 统一经 escapeText 转义。
  - 权威共享几何与零外贴程序化主题合批：js/sim.js:30-43 统一仿真与渲染的 QuadraticBezierCurve3 曲线；js/world.js:308-366,703-729 在切换 3 套生态箱主题时先释放旧批次几何体再单次合批绘制，兼顾视觉差异度与 62 FPS 性能。
  - 规范的 WebGL 资源共享与无 preserveDrawingBuffer 拍照：js/world.js:1280-1326 复用不可变仓鼠模板几何/材质仅池化容器；js/world.js:2140,2281-2304 通过渲染后同步 drawImage 实现无额外显存开销的高清水印截图。
  - 高稳健性的多代谱系与长期仿真闭环：js/sim.js:673-696 按亲缘保护策略裁剪 lineage <= 240，配合 js/pedigree.js:196-236 折叠渲染与 2× Canvas PNG 海报导出；Node 3,400s 多代压测与 600s 瞬时补算（63.2ms）均实现零 NaN 零卡死。
- **残余 / 新检出缺陷**：
  - **[Medium] `js/main.js:1114-1132`**：后台 4 秒 setInterval 持续以 showBriefingOnLargeCatchup:false 推进 advance() 并刷新 lastAdvance，将常规切标签页 1–5 分钟期间的离线耗时切碎吞噬，导致切回前台触发 visibilitychange 时 remaining 仅 0–4 秒（<60s），无法弹出「离开期间生态简报」；同时存档未记录墙钟 lastSavedAt，关闭页面再打开也无离线补算与简报。（影响：玩家在最常见的切后台工作几分钟后返回生态箱场景下看不到离线生态简报，该特性仅在系统休眠或浏览器深度冻结定时器超 60 秒时生效。）
  - **[Medium] `js/sim.js:1161-1195; js/main.js:260-315`**：「推荐筑巢互动」未过滤成年仓鼠：renderDetail() 下拉列表包含全部居民且 recommendPairing() 未校验 ageOf(state, h) >= 3，且 birth() 使用 pairBoost 优先于成年父母筛选，使 0 天幼崽可被配对并在 14 秒后生育；此外重复点击无冷却/防重保护，可无限为双鼠叠加 +8 愉悦度并刷爆 event.pairGuided 日志。（影响：违背“两位成年在世仓鼠”设计规格，并引入与 V2 垫料清理类似的无成本刷愉悦度与日志污染漏洞。）
  - **[Medium] `css/style.css:278,497-505,1065-1076,1160-1188,1847-1890`**：1280px 英文态右侧居民顶栏空间过紧（V3 01_initial.png 可见 Residents 与 Coats 按钮间距仅约 1–2px），点击仓鼠进入详情态后标题变为更长的 Resident profile 且 #back(33px) 替换 #residentcount(28px) 而 Coats/Tree 未隐藏，顶栏内容宽超 300px（容器内宽 264px）触发挤压折行；另 851–1020px 桌面窄屏下 .carebar 为 flex-wrap:nowrap 且无横向滚动，受 .viewer overflow:hidden 限制易裁切最右侧 Tunnel 按钮。（影响：英文用户查看仓鼠详情或在 900–1020px 分屏窗口下运行时，右侧标题栏拥挤错位且底部工具栏最右按钮可能被裁切。）
  - **[Low] `js/pedigree.js:196-198,498-504`**：当谱系记录 >80 条或 >5 代触发默认折叠（仅展示最近 4 代）时，openPedigreeModal() 默认回退选中的仍是 lineage.find(e => e.gen >= 2) 即最早的已折叠 Gen 02 节点，导致当前可见的近 4 代中非该支系卡片全部变灰（dimmed）。（影响：长期挂机多代后打开谱系树首次观感偏暗，需手动点选当前可见世代节点恢复高亮。）
  - **[Low] `js/state.js:519-545`**：normalizeAndValidateState() 导入外部快照时未对 raw.lineage 执行 MAX_LINEAGE_RECORDS(240) 上限裁剪（仅在 sim.js:673 生育时裁剪），导入超长谱系快照（实测 500 条保留 506 条）会放大自动存档体积并可能导致 2× PNG 海报画布超过浏览器最大尺寸上限。（影响：导入异常庞大的第三方谱系快照时存在存档膨胀与 PNG 导出失败风险。）
  - **[Low] `index.html:50,174,201,444; js/pedigree.js:350; js/world.js:2293`**：4 处静态容器/文本域（nav、#speeds、#carebar、#snapshotText）的 aria-label 未挂载 data-i18n-aria 保持硬编码英文；导出 PNG 海报副标题与拍照水印亦为固定英文。（影响：中文读屏器无障碍提示存在轻微中英混杂，不影响正常视觉与操作。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：硬核运行指标全线飘绿：本地离线加载 2,462ms，Chrome 实测初始 61 FPS / 终态 62 FPS，0 Console Error、0 Console Warning、0 Page Error、0 本地 404、0 外部网络请求、0 弹窗阻塞、0 移动端报错；storageKeys 严格隔离为 burrow.sunflower.v2 与 burrow.sunflower.lang，V1 零改动；内置 test/verify.mjs 独立 70ms 全绿通过；Node 压测满载 600s 瞬时补算仅 63.2ms、3,400s 跨代模拟零 NaN。唯一运行时遗憾是后台 4s setInterval 导致常规切页返回无法触发离线简报。
- **视觉、HUD 与移动端**：对比 V2 与 V3 全部截图跃升极为直观：1280×720 英文首屏（01_initial.png）彻底消除 V2 工具栏折行，carebarH 稳守 40px 单行，底部 4 张 KPI 卡（kpiBottom=647px）与最新动态栏完整露在首屏折线内，左右分栏底边精确齐平；透明管道与两处支架贴合紧密无悬浮错位；清洁度工具栏与补给栏数值完全同步（82%/82%、81%/81%）；谱系弹窗（03_feature.png）新增图鉴与 PNG 导出按钮层次精致；390×844 手机竖屏（04_mobile.png）3D 观察窗高达 276px（>=260px），工具栏双排与居民双列网格舒适清晰。仅观察到 1280px 英文态右侧 Residents 标题紧贴 Coats 按钮，详情态与 900px 窄屏仍需微调。
- **玩法深度与手感**：V3 将原本偏单线观赏的生态箱升级为具备清晰中长线收集与装扮目标的精品微缩模拟：10 色图鉴（含程序化双色花斑与金绒稀有突变）、定向配对窝、多代谱系折叠归档与高清 PNG 海报导出、3 套光影/植被/飘落粒子各异的程序化生态箱主题以及一键水印拍照，配合修复后的跑轮/管道/离世解绑与防刷清理逻辑，操控顺手且治愈感拉满；补齐成年鼠配对限制与后台离线简报触发后即可达标杆 S 级。

#### 5. 后续建议
- 修复离线简报触发链路（js/main.js:1114-1132, js/state.js）：切后台 document.hidden 时暂停 4s 后台消费（或在 hidden 期间累计独立 awayReport 并于返回前台超过 60s 时展示），同时持久化 lastSavedAt 支持关闭标签页重开后的离线补算简报。
- 补齐定向配对校验（js/sim.js:1161-1195, js/main.js:260-315）：仅允许 ageOf(state, h) >= 3 的成年鼠发起与被选为配对搭档，对已激活同组合或冷却期内的重复点击禁止刷 +8 愉悦度与日志。
- 微调右侧顶栏与 851–1020px 窄屏排版（css/style.css）：在仓鼠详情态隐藏 Coats/Tree 按钮或紧凑化标题防溢出，为 .carebar 增加 overflow-x:auto 与滚动条隐藏防止 900–1020px 裁切最右按钮。
- 收尾两项低级边缘项：pedigree.js 折叠态回退选中最近可见世代居民；normalizeAndValidateState() 复用谱系 240 条裁剪防超长导入；为剩余 4 处静态 aria-label 补充 data-i18n-aria 并将 Playwright 回归测试纳入 test/ 目录。

---

<a id="v3-ushiro-no-haniwa"></a>
### うしろのハニワ V3 (`ushiro-no-haniwa-v2`) — **SHIP_WITH_MINOR** | 评级：**B → A**

- **分类**：Puzzle & Casual / 第一人称视线解谜迷宫 | **源码目录**：[iterations/ushiro-no-haniwa-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/ushiro-no-haniwa-v2)
- **代码规模演进**：V2 (9 文件 / 4,727 行) → V3 (11 文件 / 5,768 行，240.0 KB，语法错误 0)
- **四维评分演进**：综合 **9 → 8.4 → 8.8**（玩法 9→9.1→9.3 · 视听 8.5→9→9.1 · 手感 9→7.8→8.6 · 代码 9.5→7.5→8.4）
- **自带验证脚本**：`test/verify.mjs` PASS (2185ms)（质量评级：**Medium** — test/verify.mjs（155 行）可在纯 Node 环境零外部端口独立运行（exitCode=0，耗时 2.18s），并非表面字符串匹配：它真实加载 i18n/rules/levels/editor 模块，对全部 14 关执行带路径记录的 BFS 全状态空间求解并逐帧回放 bestPath 断言无撞墙、精确步数与通关，验证多同印记单台座 settledMask、20 字中日文+Emoji 的 UTF-8 码点截断、6 种非法地图拒收、cap 内存释放及三语字典对齐。但测试仍存在明显盲区：① i18n 测试仅比对三语字典内部键集，未扫描源码引用的 t() 键名，因此漏掉了 js/editor.js:501 拼错的 'edWorkerVerifying'；② 未覆盖 js/verify-worker.js 与 runVerifyFallback() 回退逻辑，漏掉了 verifySeq 失配死挂 Bug；③ 缺少仓库内可独立复跑的浏览器状态机回归脚本，未能捕捉工坊最优演示退回软锁。）
- **Chrome 端到端遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/ushiro-no-haniwa-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/ushiro-no-haniwa-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/ushiro-no-haniwa-v2/03_feature.png) · [04_mobile.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/ushiro-no-haniwa-v2/04_mobile.png)
- **终审定论**：V2阻断全清、阴风双关与ARIA闭环扎实，达到有条件放行标准；唯工坊演示退回软锁、Worker回退失效及键名拼错待热修。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [Critical] 标题页/选关页直进关卡工坊崩溃死循环 | Critical | **FIXED** | js/game.js:1647-1650 在 render() 入口拦截 G.mode === 'editor' 并清空 ARIA 层后直接返回，停止底层 3D 软件光栅与空指针访问；js/game.js:1693-1713 将 requestAnimationFrame(frame) 提前至帧首并以 try/catch 保护 update/render。Chrome 实测确认标题页直点 Dungeon Workshop 后稳帧 60 FPS、editorErrorsAfterOpen 为空、03_feature.png 正常渲染并可安全返回。 |
| [High] 暂停/被捕/通关弹窗点击穿透引发软锁 | High | **FIXED** | js/game.js:1668,1676-1688 在绘制 rules、caught、clear、pause、fadeout 模态前均强制清空 hits = [] 与 ariaEntries = []；js/game.js:1287 放大地图亦清空底层热区；js/game.js:1641-1646 在非 play 态自动隐藏 #touch-dock。Chrome 实测暂停态 finalDom.visibleButtons 仅暴露 6 个暂停菜单项，无任何底层 HUD 热区泄漏。 |
| [High] 工坊关闭来源栈缺失与返回标题未清理 G.L/G.s | High | **FIXED** | js/game.js:38,205-207 新增 G.editorReturn 记录来源模式（将 caught/clear/challenge 规整为 title）；js/game.js:596-600 在 pauseGo('title') 彻底清理 G.L/G.s/G.an/G.vt/G.queue/G.history/G.replay/G.customMode；js/game.js:1739-1746 的 onClose 按来源恢复并对空 G.L 回退 title。（注：V3 新增的工坊最优演示回放路径引入了新的 editorReturn 污染，单列于 Phase 2 与新缺陷表。） |
| [High] UTF-8 关卡名分享码按 32 裸字节硬截断导致末尾乱码 | High | **FIXED** | js/editor.js:14-35,122 实现 utf8ByteLen 与 utf8Truncate(str, 32)，完整处理多字节码点与 UTF-16 代理对；test/verify.mjs:85-98 实测 19 字中文、22 字日文及含 4 字节 Emoji 关卡名 H2- 编解码往返零 U+FFFD/'?' 乱码。 |
| [Medium] 切回前台无条件恢复音频与负 dt 风险 | Medium | **FIXED** | js/game.js:480-494 在切回前台时仅于 G.mode !== 'pause' && G.mode !== 'editor' 时调用 AU.resume()；js/game.js:1696 将 dt 严格钳制为 Math.max(0, Math.min(0.05, ...))，根除暂停页音频即刻复响与负 dt。 |
| [Medium] 正前方隔墙移动波纹误报底边 'B' | Medium | **FIXED** | js/game.js:272-285 重写 pushRipple，将 rel.fwd > 0 && \|rel.lat\| <= rel.fwd 映射为顶边 'T'；js/game.js:1000-1001 绘制顶边波纹弧线；js/game.js:301 将正前方闪光标为 'F' 不再触发底边 'B' 拟音红闪。 |
| [Medium] 竖屏双方向板重叠、等待键折行及 fit() 未扣触控栏高度 | Medium | **FIXED** | js/game.js:61-63,1228 在 isPortraitDock() 激活时隐藏画布内 D-pad；js/game.js:71 与 index.html:382 将等待键收敛为 '␣ 等待' 并强制 white-space: nowrap；js/game.js:1716-1719 在 fit() 中扣除 210px 竖向高度。04_mobile.png 实测为干净单套底部触控栏、零重叠零折行。 |
| [Medium] HUD 楼层名压勾玉、2 行字幕撞 D-pad、4+ 埴轮状态卡溢出 | Medium | **PARTIAL** | js/game.js:1036 将含勾玉时的楼层名 maxW 收紧至 240 - ftagW（右界 <= 286 < 290），02_gameplay.png 证实零重叠；js/game.js:1211-1217 将字幕支持扩展至 3 行并上移至 cy = 442 - ch/2（底界 <= 484 < 504），彻底避开 D-pad；js/game.js:1139-1182 对多埴轮自动缩宽并在 7+ 尊时双行折返、右界严格 <= 938 < 958，但自定义关卡 4 尊以上埴轮在桌面端（x=18..938, y=566..702）仍与底部居中快捷键提示 keyGuide（js/game.js:1272, x=435..925, y=702）局部重叠。 |
| [Medium] Analyzer 触顶或完成后未释放大对象内存 | Medium | **FIXED** | js/rules.js:373-377 触及 200,000 cap 时显式置空 ids/pred/winning/queue/_parent/_act；js/rules.js:391-392 逆向 BFS 完成后置空 pred/winning/queue/_parent/_act 仅留 isAlive 所需的 ids 与 alive；test/verify.mjs:56-58,133-137 断言通过。 |
| [Medium] 工坊改朝向未清校验、无 Pointer Events/全量重建格网、S/X 唯一性与 URL 草稿污染 | Medium | **FIXED** | js/editor.js:822-829 修改 dirSel 立即调用 invalidateVerify() 并局部刷新 S 格；js/editor.js:430-458,854-863 改为委托 pointerdown/pointermove + 增量 updateCellDOM()；js/rules.js:64-65 与 js/editor.js:169-206 严检 S/X 各自恰好为 1；js/game.js:1751-1766 解析非法 URL 码时直接捕获忽略不污染草稿。 |
| [Medium] EX 关误触全剧终与主线 9 层通关后标题页无法衔接 EX-1 | Medium | **FIXED** | js/game.js:497-506 的 nextFloor() 仅在 !G.L.def.advanced && G.floor === CLASSIC_COUNT - 1 时进入安眠之室结局，通关 EX-5 返回选关页；js/game.js:508-531 新增 nextUnclearedExIndex() 令主线全通后标题页展示「继续挑战（进阶 n）」；js/game.js:1554-1609 选关页清晰分区主线 B1F-B9F（含结局）与挑战塔 EX-1-EX-5。 |
| [Low] 工坊模板下拉、规则解析报错未三语化及 settledMask 按印记合并 | Low | **FIXED** | js/editor.js:567-573 模板下拉全面接入 I18N.t('exNum'/'floorNum')；js/rules.js:14-19,28-65 抛出结构化错误码并由 js/editor.js:155-167 映射为三语报错；js/rules.js:89-107 实现 isPedSettled() 与按台座数 L.pedCount 计数的 settledMask()，并在 js/game.js:726,913 与 test/verify.mjs:64-82 全链路落地验证。 |
| [Low] 标题/选关/HUD 缺乏语义化 DOM/ARIA 按钮层 | Low | **FIXED** | index.html:304-327,397 与 js/game.js:604-640 构建签名差分同步的 #aria-layer 语义按钮层，覆盖标题、选关、局内工具栏、暂停、被捕、通关、挑战卡、规则图鉴、大图与结局页，具备 :focus-visible 焦框与三语 aria-label；Chrome 实测借此打通全链路自动点击验收。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 工坊 2.0：Web Worker 异步校验与主线程回退 | **PARTIAL** | js/verify-worker.js（53 行）在 Worker 中按 35ms 分片运行 Analyzer 并回传进度与 bestPath，HTTP 环境下 03_feature.png 60 FPS 零卡顿。但存在两处真实缺陷：① js/editor.js:501 误用未定义键 'edWorkerVerifying'（js/i18n.js 仅定义 'edVerifying'），导致 Worker 验算中三语界面均直接显示原始键名文本；② js/editor.js:731-742 的主线程回退路径在调用 runVerifyFallback(parsed, seq) 前先执行 stopVerify() 自增了 verifySeq，导致 pump()（673 行）因 verifySeq !== seq 永久早退卡死，在 file:// 或 Worker 不可用时回退完全失效。 |
| 工坊 2.0：URL #code= 一键挑战预览卡与通关/最优步数回放（Ghost Replay） | **PARTIAL** | js/editor.js:972-993 与 js/game.js:1373-1404,1750-1768 完整实现 #code=H2-...&par= 直开挑战预览卡（展示尺寸、作者最优步数、接受挑战/工坊打开/返回标题），js/game.js:370,448,665-674,1347-1351 落地通关后按 P 观看本人回放录像与暂停/退出。但从工坊点击「最优步数演示」存在 High 级状态机缺陷（js/game.js:194-211,1738-1746）：演示结束后 stopReplay() 在 G.mode === 'play' 且 G.s.won === true 时调用 openEditor()，既通过 loadDef() 清空了已验算的 bestPath/状态，又把 G.editorReturn 覆盖为 'play'，导致随后点「返回游戏」直接落入 s.won === true 的软锁状态且 A/D 转向与逻辑朝向脱节。 |
| 新机制「阴风走廊（W 格）」+ EX-4 / EX-5 进阶关 + 单台座匹配 settledMask | **PASS** | js/rules.js:12,34,47,167,252-254 实现踩上 W 格正面直视缩至 2 格而铜镜仍远距反射；js/tex.js:262-280,490-509、js/render.js:28-31,47、js/audio.js:116-118 与 js/game.js:680-682,732-738,760-764,886-892,1085-1088,1446 全链路补齐冷青石格贴图、飘风精灵、提灯摇曳冷暗角、风声合成、HUD 徽章、图鉴第 6 卡与工坊画笔/编码支持。经 Node 全状态空间与消融实测：ex4（33/37 步，3,084 态）与 ex5（39/43 步，10,968 态）100% 可解且 par/parGem 精确，移除 W 后两关均变为不可解，ex5 移除 K 或 m 亦不可解，机制正交度极高；单台座 settledMask 通过多同印记单测。 |
| 标题/选关/HUD 语义化无障碍 DOM/ARIA 覆盖层 | **PASS** | index.html:304-327,397 与 js/game.js:604-640 为全部核心界面叠加透明 <button class='aria-btn'> 同步层，通过 lastAriaSig 差分避免每帧重建 DOM 并维持焦点连续性。v3-playtest-results.json 证实初始页暴露 7 按钮、局内工具栏暴露 5 按钮、暂停页暴露 6 按钮，彻底打通无障碍键盘导航与端到端 Playwright 实测。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V3 保持了零第三方库、零 CDN、零 innerHTML XSS 风险与严格存档隔离（ushiro_no_haniwa_v2 / ushiro_no_haniwa_workshop_v2）的优良工程底色，新增的 js/verify-worker.js、js/rules.js 规则引擎（含 UMD 双端运行）与 js/editor.js 增量网格更新设计克制高效。但核心控制器 js/game.js 从 V2 的 1,460 行进一步膨胀至 1,794 行，未按 V2 建议拆分为独立 StateMachine / HUDRenderer / InputRouter，多模式共享字段（G.mode、G.editorReturn、G.customMode、G.replay、G.s.won）相互耦合，直接酿成最优演示回退工坊后的状态泄漏软锁；同时 js/editor.js 的 verifySeq 生命周期管理在 Worker 异常回退分支存在逻辑漏洞。
- **核心工程亮点**：
  - 严谨且极具正交深度的阴风机制与关卡设计（js/rules.js:12,167, js/levels.js:138-160）：W 格仅用 1 行 maxF 切换即可让视距=2 与远距墙镜反射产生精妙化学反应，经消融实证 EX-4/EX-5 离开 W（及 EX-5 离开 K/m）均严格无解。
  - 双层 Canvas 与增量 ARIA/网格性能优化扎实（js/game.js:609-640,1647-1657, js/editor.js:430-458）：editor 模式零光栅空转、#aria-layer 靠签名差分避免 DOM 抖动、工坊绘图由 225 格全量重建改为 1-2 格增量更新，全流程稳守 60-61 FPS。
  - 全量纯原生零外网与安全卫生：全仓 10 个源码文件经扫描零 innerHTML/eval/外部 URL，Worker 在 stopVerify() 显式 terminate()，Analyzer 触顶与完成均主动置空十万级中间图数组。
  - 独立可复现的 Node 数学求解验证闭环（test/verify.mjs:27-155）：对 14 关全状态空间精确校验状态数、par/parGem 并实跑 bestPath 动作序列，而非浅层冒烟检查。
- **残余 / 新检出缺陷**：
  - **[High] `js/game.js:194-211,1738-1746`**：在关卡工坊验算后点击「最优步数演示」（returnMode='editor'），演示通关（G.s.won=true）或按 Esc 触发 stopReplay() 时，G.mode 仍为 'play' 即调用 openEditor()：一方面将 G.editorReturn 覆盖为 'play' 而非原入口（如 title），另一方面向 EDITOR.open() 传入 G.L.def 触发 loadDef()->invalidateVerify() 抹除已验算结果与 bestPath；玩家随后点击「返回游戏」会落入 G.mode='play' 且 G.s.won===true 的状态，此时 R.tick() 直接返回空数组导致移动彻底失效，而 act() 仍播放脚步声、将重复通关态压入 undo 栈并单方面旋转 G.view.ang 造成视角与逻辑朝向脱节。（影响：工坊 V3 招牌功能「最优步数演示」回退后必然丢失验算状态，关闭工坊即陷入无法移动的软锁界面（虽可按 R 重开或 Esc 返回标题脱困，不阻断主线及普通试玩，但属明确的高优先级状态机回归）。）
  - **[Medium] `js/editor.js:312-319,673,731-742`**：runVerify() 在 worker.onerror（733 行）和 catch(err)（739 行）回退主线程校验前先调用了 stopVerify()，而 stopVerify() 会执行 verifySeq++；随后调用 runVerifyFallback(parsed, seq) 传入的仍是旧 seq，导致 pump()（673 行）首句 if (!activeAn || verifySeq !== seq) return 立即终止循环。（影响：当以 file:// 本地直开或环境不支持/加载 Worker 失败时，主线程回退验算 100% 永久卡死在 1 状态且滞留 activeAn 对象（HTTP 正常支持 Worker 环境下不触发）。）
  - **[Medium] `js/editor.js:501`**：renderVerifyStatus() 在 Worker 校验进行中查询 I18N 键 'edWorkerVerifying'，但 js/i18n.js 三语字典仅定义了 'edVerifying'（内容已写明 Worker 检索中），未定义 'edWorkerVerifying'。（影响：玩家在工坊点击校验且 Worker 运行期间，中/日/英三语状态栏均直接显示未翻译的原始键名 'edWorkerVerifying'，直至验算完成才刷新。）
  - **[Low] `js/game.js:1141-1182,1272`**：桌面端自定义关卡放置 4 尊及以上埴轮时，左下角状态卡区域延伸至 x=546..938、y=566..702，与底部居中快捷键提示条 keyGuide（x=435..925, y=702）发生重叠。（影响：仅在含 4 尊以上埴轮的自定义地图中遮挡底部操作提示文字，不影响所有官方 14 关（最多 3 尊）及右下角 D-pad。）
  - **[Low] `js/audio.js:133-150`**：环境音定时循环 phrase() 仅检查 !muted && document.visibilityState !== 'hidden'，未判断 ac.state === 'running'。（影响：玩家切后台返回并停留在自动暂停菜单期间，AudioContext 虽已挂起不发声，但每隔 3.5-10 秒仍会向冻结的 currentTime 排入新振荡器节点，恢复播放瞬间集中叠响。）
  - **[Low] `js/game.js:552-566`**：选关页 selectKey() 仅在长度为 14 的 PARSED 数组上按 cols=5 上下加减索引，未考虑第 2 行第 5 列插入的「安眠之室」结局卡片。（影响：键盘方向键在 B5F 按下会跳至第 3 行第 1 列的 EX-1，且结局卡片无法通过方向键选中（仍支持鼠标点击与 ARIA Tab 访问）。）
  - **[Low] `js/editor.js:979-989`**：点击「复制挑战链接」在剪贴板 API 不可用或被拒时虽已将链接填回输入框，但反馈文案仍固定显示 edLinkCopied（已复制），未降级为手动复制提示。（影响：在非 HTTPS 或禁剪贴板环境下文案略有误导。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：内置 test/verify.mjs 独立通过（2.18s，0 失败），全部 10 个 JS 文件 node --check 零语法错误。Chrome 实测（1280×720 DPR=2，#view3d=640×360，#hud=2560×1440）加载 2,532ms，初始/局内/工坊/终态稳守 60-61 FPS，全程 0 consoleError、0 consoleWarning、0 pageError、0 local404、0 externalRequest、0 mobileError；标题页直进工坊并关闭流畅无错，visibilitychange 自动切入暂停（注：因未在事件内即时触发 render()，ARIA 层顺延至下帧切出暂停按钮，finalDom 确认 6 项暂停控件到位）。
- **视觉、HUD 与移动端**：对比 V2 三张停留在标题页的截图，V3 完整展现了标题（01_initial.png）、简体中文局内实战（02_gameplay.png）、关卡工坊 2.0（03_feature.png）与 390×844 竖屏移动端（04_mobile.png）。Retina HUD 锐利度与 640×360 古坟软件光栅质感相得益彰：02_gameplay.png 中楼层名与勾玉清晰留白、左边缘红色波纹与「咚」字直观醒目、字幕与 D-pad 留足间距、Space·等待单行居中；04_mobile.png 彻底消除 V2 竖屏双方向板，底部 #touch-dock 紧凑无折行，唯上方画布黑边略宽属 16:9 比例保真取舍。
- **玩法深度与手感**：经典 9 层与 EX-1..5 构成极具说服力的视线解谜曲线，V3 新增「阴风走廊 W（直视缩为 2 格但墙镜远距反射）」机制与 EX-4/EX-5 关卡严密咬合，配合单台座匹配、通关步数回放与 #code= 挑战卡，可玩深度达到精品水准。主线与挑战塔通关手感流畅、无障碍 ARIA 层大幅提升可用性；唯一明显拖累打磨度的是工坊 2.0 细节（最优演示退回工坊引发可恢复软锁、Worker 验算期闪现原始键名 'edWorkerVerifying' 及无 Worker 回退失效）。

#### 5. 后续建议
- 【立即热修 P0】修复 js/game.js:194-211,1738-1746：为 startReplay 记录进入回放前的 editorReturn（或仅在非 replay 返回时更新 G.editorReturn），stopReplay() 返回工坊时不向 EDITOR.open() 重传 G.L.def 以保留已验算的 bestPath，并在 onClose 补充 if ((ret === 'play' || ret === 'pause') && (!G.L || !G.s || G.s.won || G.s.caught >= 0)) ret = 'title'。
- 【立即热修 P1】修复 js/editor.js:731-742：在 worker.onerror 与 catch 中调用 stopVerify() 之后重新读取 var fallbackSeq = verifySeq 再传入 runVerifyFallback(parsed, fallbackSeq)，确保 file:// 或无 Worker 环境回退正常运转。
- 【立即热修 P1】将 js/editor.js:501 的 'edWorkerVerifying' 改为已定义的三语键 'edVerifying'（或补充双键），并在 test/verify.mjs 中增加源码引用键名全覆盖断言与 Worker 回退单测。
- 【可选打磨】js/audio.js:134 补充 ac.state === 'running' 守卫；js/game.js:1272 在 4+ 尊埴轮时隐藏或上移 keyGuide 避开状态卡；js/game.js:552-566 令方向键支持导航至安眠之室卡片。

---

<a id="v3-hitotsubu-teien"></a>
### ひとつぶ庭園 (One-Grain Garden) V3 (`hitotsubu-teien-v2`) — **SHIP_WITH_MINOR** | 评级：**B → A**

- **分类**：Explore & Sandbox / 落沙细胞自动机微观生态沙盒 | **源码目录**：[iterations/hitotsubu-teien-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/hitotsubu-teien-v2)
- **代码规模演进**：V2 (8 文件 / 4,062 行) → V3 (9 文件 / 5,481 行，237.8 KB，语法错误 0)
- **四维评分演进**：综合 **8.5 → 8.3 → 9**（玩法 8→8.6→9.1 · 视听 8.5→8.3→9 · 手感 8→8.3→8.8 · 代码 8.5→8→9）
- **自带验证脚本**：`test/verify.mjs` PASS (170ms)（质量评级：**High** — test/verify.mjs(201行)无需任何外部端口或服务即可独立运行(exitCode=0, 耗时~170ms)，通过 node:vm 真实加载 V1 与 V3 的 i18n.js/sim.js/stages.js，逐条执行物理与编解码实测断言（4/4 奇偶花心+8 tick 空扫节流、200 tick 零穿岩、DEW+EMBER 冰面护栏与对称沸腾、乱码拒收/10行空顶零位移/9999配额与12目标钳制/ok:1往返、STAGES[0..8] V1 逐字节零回归及三语键全齐备），绝非表面正则匹配。不足之处在于仅覆盖纯逻辑层，未覆盖 js/audio.js、js/editor.js(撤销栈/印章)、月相花蜜生态链（因而漏检无萤火虫时彩瓣花不产蜜的耦合 bug）与未用词条检测，且仓库内未留存可复跑的 Playwright E2E 脚本。）
- **Chrome 端到端遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V3 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hitotsubu-teien-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hitotsubu-teien-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hitotsubu-teien-v2/03_feature.png) · [04_mobile.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v3_screenshots/hitotsubu-teien-v2/04_mobile.png)
- **终审定论**：V2五项高危缺陷全部根治，工坊2.0与月相生态扎实，达有条件放行标准；仅余移动端弹窗热区小、倾倒DOM重建等非阻塞短板。

#### 1. Phase 1：V2 缺陷闭环复验

| 原缺陷 | 级别 | 复验结果 | 源码/实测证据 |
|---|---|---|---|
| [High] 8 路循环白噪音频生命周期泄漏与后台 ambient 定时器残留 | High | **FIXED** | js/audio.js:68-123,133-137 新增 Sound.stopPours() 对全部 8 路循环噪声执行 cancelScheduledValues(t)+setValueAtTime(0,t)，Sound.suspend() 同步调用 stopPours() 与 clearAmbientTimer()；js/main.js:286,298,316,339,347,354,361,1406,1460,1470 在离场、开笔记/纪念卡/清档/工坊、失焦、切后台及 simActive 下降沿全链路止音。Chromium Web Audio 探针实测倒水时 pours.water=0.0999，按 N/C/Esc 后全部 8 路增益瞬间归 0。 |
| [High] 萤火虫 75% 奇偶花心漏检、空图退化轮询与月露吸引子缺失 | High | **FIXED** | js/sim.js:399-424 将 stepFireflies() 改为逐像素(y++,x++)全扫并保持 this.tick - this._blossomScanTick >= 8 严格节流（空列表不绕过节流），同时采集表层 DEW 坐标加入 attractors(prio:1)。test/verify.mjs:52-89 实测 4 个奇/偶相邻花心 4/4 全检出且空图严格 8 tick 节流。 |
| [High] 萤火虫碰撞反弹硬编码向上导致垂直穿透岩板 | High | **FIXED** | js/sim.js:346-350,479-506 重写为 X/Y 轴分离碰撞 isSolidForFly()，垂直碰岩按 f.vy<0 符号反向回弹并退回 ny=f.y。test/verify.mjs:92-110 实测岩板(y=32..51)下方 5 只萤火虫追逐上方花苞运行 200 tick 零穿岩(均满足 f.y>=52)。 |
| [High] 原始 ASCII 导入校验缺失、.trim() 地形上移、配额/目标无上限与剪贴板伪报成功 | High | **FIXED** | js/stages.js:5-6,405,424-438,488-490,511-534 保留前导空行、拒绝含任意非法字符或全空文本，并在 HTG2/ASCII/工坊落笔(js/editor.js:206-210)双向钳制预算 <=9999 与花苞/灯笼总数 <=12；js/editor.js:303-321,357-382 剪贴板写入失败降级 document.execCommand('copy')，仍失败则红字提示 codeCopyFailed。test/verify.mjs:141-168 全部断言通过。 |
| [High] 工坊 Toast 遮挡右侧按钮、配额/画刷拥挤与自定义名称/诗句无裁切 | High | **FIXED** | js/main.js:877-891 将工坊模式 drawToasts() 移至底部居中(x=480..800, y=626-i*50)，实测连发 3 条 Toast 完全位于瓶身下方，与右侧 x=1082 操作区零遮挡；js/editor.js:595-645,665 拉宽画刷卡至 94px、配额行至 194px，本地槽位改用 I18N.fitText() 省略号；js/main.js:726-731 限制游玩左上瓶名 2 行、诗句 3 行。 |
| [Medium] 纪念卡无诗句布局瓶唇切穿明月、水印撞瓶角、长诗覆盖统计与显存未释放 | Medium | **FIXED** | js/card.js:5-16,109-129,269-347,357-366 将 withPoem=false 瓶宽调为 0.58W、月亮移至 (0.90W,0.14H)（1080p 下右瓶唇 1538px 距月左缘 1683px 留白 145px），水印落于木架右下 shelfY+23*sc 零碰撞（实测无诗句卡片截图确认）；withPoem=true 动态计算 maxPoemLines 防撞 cardStats；复用 sharedBlurCv 且 download() 导出后置零画布宽高释放显存。 |
| [Medium] 月露遇火种不对称沸腾与月露促开双事件瞬时过曝 | Medium | **FIXED** | js/sim.js:522-542 移除 case DEW 的 100% 汽化逻辑，统一由 case EMBER(js/sim.js:600-608)按 !onIce && rnd()<0.07 与 life-=60 对称处理（verify.mjs ③ 通过）；js/sim.js:286-290 将满水开花事件改为 b.moonlit ? 'dew_bloom' : 'bloom' 互斥发送，彻底消除双事件叠加过曝与音轨过载。 |
| [Medium] 首关引导与提示框重影、主循环 acc 无上限与工坊静置空转渲染 | Medium | **FIXED** | js/main.js:828 补齐 && !hintOpen，实测首关首次按 H 零重影；js/main.js:1401,1413 钳制 acc <= 50 并在 steps===3 时清零积压；js/editor.js:34,548-551 引入 renderDirty 脏标记，静态工坊帧跳过 renderCells() 与 blur 计算。 |
| [Medium] 全画布无语义 DOM 控件与移动端竖屏 7px 按钮不可点 | Medium | **PARTIAL** | index.html:27-112,160-169 与 js/main.js:45-86,1115-1394 已实现桌面木架 9 键 ARIA 层及移动端竖屏顶部全宽瓶+底部 >=44×44px DOM 触控栏（实测木架 18 键、游玩 10 键、工坊 29 键全数 >=44px 且零水平溢出）。但移动端打开纪念卡/发现笔记/清档弹窗时未映射至 #mobile-dock，弹窗内按钮仍退化回 390×219 画布内的 11.6–13.4px 微小热区。 |
| [Low] stages.js 冗余日语副本、硬编码英文、i18n 死键与切语未刷新在屏 Toast | Low | **PARTIAL** | js/stages.js 冗余日语副本与全仓硬编码英文回退均已清理，原 3 个死键(resetBody/seasonTag/freeBottleTitle)已删且三语键 100% 对齐，发现/纪念卡/验证 Toast 切语即时刷新(js/main.js:373-384)。残留 1 个新增未引用键 defaultAsciiTitle(js/i18n.js:143,371,599)，且工坊预设/保存 Toast(js/main.js:1431)仅传 tagKey 未传 titleKey，切语时标题滞留旧语种。 |

#### 2. Phase 2：V3 核心新特性验收

| V3 特性 | 验收结果 | 实测/源码证据 |
|---|---|---|
| 移动端竖屏自适应重构 + 桌面木架语义无障碍控制层 | **PARTIAL** | index.html:40-112 与 js/main.js:45-86,712-718,1115-1394 完整落地 <768px 竖屏放大玻璃瓶(MV_W=920×MV_H=643，390×844 下为 390×273px)+下方大尺寸 DOM 触控栏（所有主界面/游玩/工坊按钮实测 >=44×44px）及手指上方 56px 微偏移瞄准环；桌面木架提供 9 个透明语义 DOM/ARIA 按钮，v3-playtest-results.json 实测成功识别并点击切换中文、进入第 1 关与打开工坊。但存在三项短板：① 移动端纪念卡/笔记/清档弹窗仍压在 390×219 画布内(按钮仅 11.6–13.4px)；② 有限配额关卡倾倒每帧重建 #mobile-dock DOM；③ 移动端顶栏下明月顶部被 MV_Y=52 轻微裁切，工坊 Dock 缺预设/槽位读取入口。 |
| 工坊 2.0（Undo/Redo 撤销栈 + 通关验证印章 + URL Hash 一键直开） | **PASS** | js/editor.js:5,42-89,126-144,176-181,369-384,475-485,643-644 与 js/main.js:433-437,1558-1565,1581-1593 实现 40 步历史栈（支持 Ctrl+Z/Y、Cmd+Z/Shift+Z 与画布/移动按钮，空笔划自动去重）；实测游玩预设关卡浇水开花后自动触发 Editor.markVerified(sig) 盖章并弹出金色印章与提示，任意编辑地形/配额立即失效防作弊，导出 HTG2 码正确写入 ok:1；独立新页打开 #code=HTG2:... 一键直达自制关卡并保留 verified:true。 |
| 自由之瓶月相循环与二阶生态链（花蜜光尘 → 萤火虫停驻点亮） | **PASS** | js/sim.js:50,352-392,418-469,561-564、js/main.js:125,543-577,646-667,799-803,1308-1316 与 js/card.js:39-95,222-231 完整实现新月/弦月/满月三档循环，联动夜空色温、弯月/弦月/满月绘制、纪念卡同步、月露辉度(0.65x–1.22x)、凝露速率(0.015–0.065)、萤火虫趋光半径(95–145)与花蜜光尘生成率(0.04–0.14)；萤火虫啜饮花蜜后获得 linger=150 减速环绕与 boost>=120 增亮并触发 Sound.nectarSip() 音画反馈。实测唯一轻微瑕疵为无萤火虫时彩瓣花暂不触发 _blossomPts 扫描而推迟产蜜。 |

#### 3. 架构审查、亮点与残余/新增缺陷
- **架构评估**：V3 在 V2 的 8 文件 4,062 行基础上稳健演进至 9 文件 5,481 行(243KB)，严守零外部 CDN、零构建工具、Sim 纯逻辑解耦与 hitotsubu-teien.v2 独立存档隔离原则，全仓零 eval/原生弹窗，innerHTML 仅用于置空容器无 XSS 风险。V2 暴露的音频生命周期、粒子/碰撞物理、ASCII 编解码、画布排版与显存管理短板在 V3 中得到系统性收口，新增的桌面无障碍层与移动端 DOM 触控架构思路清晰；主要欠债集中在移动端次级弹窗未 DOM 化以及移动 Dock 状态签名粒度过粗导致的倾倒期 DOM 抖动。
- **核心工程亮点**：
  - 严谨的音频全生命周期管控：js/audio.js:88-123 的 stopPours()/suspend() 与 js/main.js:1406 的 simActive 状态边沿兜底双保险，彻底消灭 8 路循环噪声泄漏与后台定时器空转。
  - 防篡改的通关验证印章机制：js/editor.js:126-144,176-181 基于规范化 42×28 地形与 7 工具配额计算签名，通关盖章后重命名不失效、任意改图/改配额即时清印，兼具可玩性与公信力。
  - 扎实的性能与显存细节：js/main.js:1401,1413 封顶主循环 acc<=50 防弱机快进，js/editor.js:34,548-551 工坊脏标记按需渲染，js/card.js:5-16,357 复用模糊离屏画布并在 1440p 导出后置零释放显存。
  - 高信号比的无依赖回归套件：test/verify.mjs 利用 node:vm 同时载入 V1 与 V3 核心模块验证物理、编解码与 9 关零回归，170ms 即可完成离线门禁。
- **残余 / 新检出缺陷**：
  - **[Medium] `js/main.js:45-70,1212-1221`**：移动端竖屏打开纪念卡、发现笔记或清档确认浮层时，isMobileJarView() 变为 false 使画布缩回 390×219，而 syncMobileUI() 在 #mobile-dock 中仅渲染单个 Close 按钮，导致弹窗内核心按钮（保存 PNG、诗句开关、分辨率切换、笔记标签、确认清档）全留在微小画布中；Playwright 实测 390×844 纪念卡画布按钮仅 34.7×11.6 至 82.3×13.4 CSS px。（影响：手机竖屏玩家无法以 >=44px 标准触控热区操作纪念卡导出、图鉴切页或确认清档，移动端交互体验割裂。）
  - **[Medium] `js/main.js:1196-1201`**：移动端游玩态 dockSig 直接拼接原始颗粒余量 Object.values(sim.budget).join(',')，在第 2–9 关有限配额倾倒期间每物理帧均变化，导致 mobileDock.innerHTML = '' 并重建全部 DOM 按钮与监听；Playwright MutationObserver 在第 2 关实测 500ms 倾倒触发 31 次整块 DOM 重建。（影响：手机端长按倾倒时产生不必要的 60Hz DOM/GC 抖动，且倾倒瞬间点击下方工具/功能键可能因节点重建丢失点击。）
  - **[Medium] `js/sim.js:371-378,395-416`**：stepNectar() 依赖 this._blossomPts 从彩瓣花/藤梢花生成花蜜光尘，但 _blossomPts 仅在 stepFireflies() 中更新，而后者第 395 行在 fireflies.length===0 时直接 return。实测自由之瓶培育 19 朵彩瓣花且未放萤火虫时 _blossomPts=0、nectar=0；放入 2 只萤火虫后立即恢复扫描并生成 11 粒花蜜光尘。（影响：玩家先种满四季彩瓣花再观赏时看不到花蜜光尘飘升，削弱二阶生态链的自然发现感。）
  - **[Low] `js/main.js:12,673 & js/editor.js:515`**：移动端竖屏放大玻璃瓶视口裁切顶界为 MV_Y=52，而 drawPlay()/Editor.draw() 绘制明月位于 moonY=62, moonR=26（顶缘 y=36），导致 04_mobile.png 与移动工坊截图中右上角明月顶部被切掉约 16 虚拟像素。（影响：移动端竖屏夜空构图出现轻微切边瑕疵。）
  - **[Low] `js/main.js:1134-1151 & index.html:31-35`**：桌面木架 #a11y-layer 9 个透明按钮(pointer-events:auto, z-index:5)覆盖于画布之上且无 CSS :hover 样式、未向 canvas 透传 pointermove，导致鼠标悬停在开始旅程/工坊/语言等主按钮上时原画布悬停高亮反馈失效；且游玩与工坊界面未提供桌面语义层。（影响：桌面木架主按钮损失悬停微反馈，桌面游玩/工坊态暂不具备屏幕阅读器与自动化 DOM 按钮。）
  - **[Low] `js/main.js:872,1339-1393`**：移动端竖屏工坊 Dock 未提供预设模板(空谷幽瓶/双崖流水/冰窟灯影)与本地已存自制瓶槽位的加载入口；移动端游玩态跳过 drawToasts()，新生态发现与通关盖章浮动提示不可见。（影响：手机竖屏保存自制瓶后无法在同屏读取槽位或套用预设，且游玩期缺失发现反馈弹窗。）
  - **[Low] `js/i18n.js:143,371,599 & js/main.js:728,1431 & js/editor.js:282,402,528,670`**：i18n.js 残留 1 个未引用的三语键 defaultAsciiTitle；工坊预设/保存/导入 Toast 仅传 tagKey 未传 titleKey/subKey，切语时标题滞留旧语种；main.js:727-728 与 card.js:300-301 在 fitText 前截断前 2 行标题，超 2 行标题若第 2 行未满宽则静默丢弃第 3 行且无省略号。（影响：极轻微的边角文案与可维护性瑕疵。）

#### 4. Chrome 实测与视觉复核
- **运行与自动化验证**：全量 8 个 JS/MJS 文件 node --check 零报错，自带 test/verify.mjs 独立离线运行 170ms 全数通过。官方 v3-playtest-results.json 与本次本地 Playwright 深度实测均录得 61 FPS、首屏 2462ms、0 consoleError、0 consoleWarning、0 pageError、0 local404、0 externalRequest、0 原生弹窗；DPR=3 严格钳制 effectiveDpr=2(2560×1440)，prod 下 window.__t 为 undefined、?debug=1 正常暴露，visibilitychange 后台暂停正常；Web Audio 探针实证全部 8 路循环噪声在切笔记/纪念卡/返回木架后瞬间归零。
- **视觉、HUD 与移动端**：对比 V2 截图（V2 三张官方截图因无 DOM 按钮全卡在木架页），V3 桌面端 01_initial/02_gameplay/03_feature 完整覆盖木架切中文、第 1 关实时注水与工坊 2.0 界面，视觉静谧雅致；实测补测确认首关提示零重影、工坊 3 连 Toast 居底零挡按钮、无诗句纪念卡明月与水印零穿模。390×844 移动端 04_mobile.png 较 V2 脱胎换骨，玻璃瓶全宽置顶清晰，底部主控与工坊 29 键均 >=44×44px 无溢出，但存在顶部明月轻微切边以及打开纪念卡/笔记/清档浮层时画布按钮退化至 13px 的残余短板。
- **玩法深度与手感**：9 关原版核心解谜零回归，自由之瓶在修复萤火虫花心全检出、真法线防穿岩与 DEW/EMBER 对称热力学后交互质感大幅回升，月相循环与花蜜光尘→流萤停驻二阶生态链契合夜庭治愈基调；工坊 2.0 的 40 步 Undo/Redo、通关验证印章与 #code 链接直开打通了创作—验证—分享完整闭环。若后续顺手补齐移动端次级弹窗 DOM 化、消除倾倒 DOM 重建并解耦花蜜扫描，将稳步迈入 S 级标杆。

#### 5. 后续建议
- 在 js/main.js:1212-1221 为移动端竖屏的纪念卡/发现笔记/清档确认浮层在 #mobile-dock 中渲染完整 >=44px DOM 操作控件（导出 PNG、诗句开关、分辨率、图鉴标签与确认清档），消除 13px 微小画布按钮。
- 优化 js/main.js:1196 的 mobileDockSig，将原始 sim.budget 数值改为按显示百分比（Math.ceil(b/b0*100)）或就地更新 .md-sub 文本，根治有限配额倾倒时每秒 60 次 DOM 重建。
- 将 js/sim.js:399-416 的 8-tick _blossomPts 扫描抽离为独立方法并在 stepNectar() 前触发（无需依赖 fireflies.length > 0），保证未放萤火虫时四季彩瓣花也能自然飘出花蜜光尘。
- 移动端竖屏下将 drawPlay()/Editor.draw() 的明月微调至 y>=80（或将 MV_Y 调为 32）消除顶部裁切，并在移动工坊 Dock 补充预设模板/槽位加载按钮及轻量化移动端 Toast 提示。
- 为桌面 #a11y-layer 按钮补充 hover 样式或透传 pointermove 恢复悬停微反馈，清理 js/i18n.js 未使用键 defaultAsciiTitle 并为工坊 Toast 补全 titleKey/subKey。

---
