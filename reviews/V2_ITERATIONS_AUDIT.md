# fable52.games 10 款重点游戏 V2 迭代严格代码审查与实测报告

> 审查时间：2026-11-24T18:35:51.804Z | 覆盖范围：`iterations/<slug>-v2/` 全部 10 款迭代作品 | 原文件完整性校验：`games/`、`data/`、`reviews/`、`server.mjs` **100% 未被覆盖**

## 一、10 款 V2 迭代总览记分板

| # | 分类 / 类型 | 游戏 | 评级 | V1 → V2 综合分 | 需求达成 (Pass/Part/Fail) | 实测 FPS / Err / Warn / 404 | 检出缺陷 (C/H/M/L) | 一句话犀利总评 |
|---:|---|---|---:|---:|---:|---:|---:|---|
| 1 | Shooter · 3D 战术 FPS | [SUBLEVEL 07 V2](#audit-sublevel-07-fps-repro) | **B** | 8.5 → **8.2** (-0.3) | 2/4/0 | 61 / 0 / 0 / 0 | 0/6/6/2 | V2凭双区破门、电磁霰弹与自爆车显著拓宽玩法且稳跑61FPS，但二区竖井撞柱、暂停回血、叠字与内存泄漏须先修复。 |
| 2 | Action & Adventure · 3D 冷兵器弹反格斗 | [Duel Knights V2](#audit-duel-knights) | **B** | 8.5 → **8.5** (+0.0) | 2/4/0 | 61 / 0 / 0 / 0 | 0/6/4/1 | 内容扩容诚意足，三场地机制与锦标赛赐福惊喜大，但弹反预警偏早、手柄输入穿透、火盆毁处决与提示遮挡拉低了上线成色。 |
| 3 | Action & Adventure · 2D 俯视角地牢 ARPG | [EMBERDEEP ― 燈守りの坑道 V2](#audit-emberdeep-tomoshimori) | **B** | 8.5 → **8.2** (-0.3) | 1/6/0 | 61 / 0 / 0 / 0 | 0/5/6/2 | V2玩法扩容诚意足，粒子池与双机关手感惊艳；但每日深渊卡怪、装备栏溢出与存档ID错位等隐患多，须修复后再发。 |
| 4 | Action & Adventure · 3D 第一人称哥特恐怖肉鸽 | [The Tallow Deep V2](#audit-the-tallow-deep) | **A** | 9 → **9** (+0.0) | 4/2/0 | 61 / 0 / 0 / 0 | 0/1/9/5 | V2 在双语本地化、空间声呐引导与肉鸽构筑上诚意十足，但指针回退误攻、49 处循环依赖与每日种子退化拖累了发布成色。 |
| 5 | Racing & Flying · 3D 车辆形变破坏德比 | [Crash Quota V2](#audit-crash-quota) | **B** | 9 → **8.8** (-0.2) | 1/4/0 | 61 / 0 / 0 / 0 | 0/4/6/2 | 内容扩张诚意十足（港口新图、3D展台与拆件均真落地），但标题裁切、中英混杂与清理/波次缺陷拖累了收口，修复后方可上线。 |
| 6 | Racing & Flying · 3D 暴雨航海拖船物理模拟 | [Undertow V2](#audit-undertow-y8xvs5) | **B** | 8.5 → **8.6** (+0.1) | 2/4/0 | 62 / 0 / 0 / 0 | 0/4/6/1 | V2 模块拆分与红光火花断缆预警质感出众，但无尽高分丢失、双船失衡、浮标泄漏及移动端叠压仍需返修。 |
| 7 | Strategy & Sim · 民俗老虎机 + 合成塔防 | [天师摇人 V2](#audit-tianshi-yaoren) | **B** | 8.5 → **8.5** (+0.0) | 3/3/0 | 61 / 0 / 0 / 0 | 0/5/6/3 | V2 架构拆分、零404民俗音效与新玩法底子出色，但镇宅狮空吼、天师印死代码、移动端HUD遮挡及无尽W20断崖拖累体验。 |
| 8 | Strategy & Sim · 3D 低多边形 AI 生态模拟 | [Hamster Colony V2](#audit-hamster-colony) | **B** | 8.5 → **8.3** (-0.2) | 3/3/0 | 61 / 0 / 0 / 0 | 0/4/6/3 | V2 模块化重构、互动照料与基因谱系树成色亮眼，但快照 XSS、管道曲线错位及英文/移动端排版回退使其暂未达标上线。 |
| 9 | Puzzle & Casual · 第一人称视线解谜迷宫 | [うしろのハニワ V2](#audit-ushiro-no-haniwa) | **B** | 9 → **8.4** (-0.6) | 3/2/1 | 61 / 0 / 0 / 0 | 1/3/7/2 | 双层Retina画布与转镜三进阶关诚意十足，但主菜单进工坊直崩死循环、暂停穿透软锁等状态机硬伤使其暂未达到上线标准。 |
| 10 | Explore & Sandbox · 落沙细胞自动机微观生态沙盒 | [ひとつぶ庭園 (One-Grain Garden) V2](#audit-hitotsubu-teien) | **B** | 8.5 → **8.3** (-0.2) | 4/2/0 | 61 / 0 / 0 / 0 | 0/5/6/3 | V2三语化、三要素沙盒与工坊极具诚意，但仓促扩容留下音频泄漏、萤火穿岩盲区与多处UI/导入硬伤，需修复后上线。 |

- **整体量化表现**：平均综合分 **8.65 → 8.48**（-0.17）；全部 60 项 P0/P1/P2 需求中，完全通过 **25** 项、部分达成 **34** 项、未通过 **1** 项；共定位真实代码/实测缺陷 **130** 条（Critical 1 · High 43 · Medium 62 · Low 24）。

## 二、逐款深度审查报告与 V3 迭代意见

<a id="audit-sublevel-07-fps-repro"></a>
### SUBLEVEL 07 V2 (`sublevel-07-fps-repro-v2`) — 审查评级：**B**

- **分类**：Shooter / 3D 战术 FPS | **源码位置**：[iterations/sublevel-07-fps-repro-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/sublevel-07-fps-repro-v2)
- **代码改动规模**：V1 (1 文件 / 1,252 行) → V2 (1 文件 / 2,124 行，+0 新增，~1 修改，语法错误 0)
- **四维评分对比**：综合 **8.5 → 8.2**（玩法 7.5→8.2 · 视听 9→8.6 · 手感 8.5→8 · 代码 9→7.8）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=16 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/sublevel-07-fps-repro-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/sublevel-07-fps-repro-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/sublevel-07-fps-repro-v2/03_feature.png)
- **总评**：V2凭双区破门、电磁霰弹与自爆车显著拓宽玩法且稳跑61FPS，但二区竖井撞柱、暂停回血、叠字与内存泄漏须先修复。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 增加 document.visibilitychange 切后台自动暂停与 pointerlockerror 友好引导提示 | **PARTIAL** | index.html:1750-1763 与 1671-1676 已监听 visibilitychange（切后台清空键鼠、触发 AUTO-PAUSED 并 suspend AudioContext）与 pointerlockerror（弹出 #plerr 引导条并切换 plBlocked 降级瞄准），自动化测试 visibilityTest.dispatched=true 且 03_feature.png 出现 AUTO-PAUSED 文案；但存在三处明显缺陷：① pause() 未冻结 tick() 的 TIME 累加导致暂停 5 秒即可绕过 4.5s 脱战冷却白嫖回血（index.html:1624,1968,1992,2101）；② 暂停态未隐藏 #banner 造成 03_feature.png 严重叠字；③ plBlocked 状态下每次点击开火仍反复调用 lock() 死循环触发报错条（index.html:1744,1775）。 |
| P0-2 | P0 | 暂停/标题菜单增加鼠标灵敏度滑块、主音量滑块及画质档位实时显示 | **PASS** | index.html:144-148、976-983、1071-1075、1737-1741 在标题与暂停共用的 #cfg 面板中完整落地鼠标灵敏度滑块（slSens: 0.30~2.50x）、主音量滑块（slVol: 0~100%）与画质档位按钮（btnGfx 实时显示 ULTRA/HIGH/PERFORMANCE 与动态分辨率百分比），并持久化至 sublevel07_v2_cfg；01_initial.png、03_feature.png 与遥测 rangeInputsCount=2 均已实证生效（仅存按 M 键静音未同步滑块位置及 localStorage 缺类型校验的次要瑕疵）。 |
| P0-3 | P0 | 保留 pbr() 程序化纹理、reflRT 湿地面反射与后处理链，保持零外部美术/音频资源 | **PASS** | index.html:231-339 完整保留 pbr() 1024/512 程序化反照率/法线/ORM 纹理生成；index.html:746-773、951-961 保留并扩展至 52m 连续地面的 reflRT 平面水洼反射；index.html:913-947 保留 SceneMSAAPass→半分辨率 GTAOPass→UnrealBloomPass→OutputPass→Film 后处理链；index.html:1012-1096 保持全 Web Audio 合成音效。v2-playtest-results.json 遥测 16 条 externalRequests 全部为 cdn.jsdelivr.net Three.js 0.170.0 核心模块，零外部图片/模型/音频/字体资源。 |
| P1-1 | P1 | 新增至少 1 种地面冲锋/自爆型机械敌人，与悬停无人机形成立体压迫 | **PARTIAL** | index.html:1311-1334、1357-1405、1463-1523 新增四轮装甲地面自爆车 KR-4 Breacher（空降/维护舱部署、蛇形潜行→8.3m/s 冲锋→2.25m 读条自爆、核心弱点链式殉爆），与空中哨兵无人机形成立体压迫；但存在明显缺陷：① prime 自爆读条跳过掩体/墙体碰撞且直接篡改 pos.y 易穿模滑入掩体（index.html:1473-1481）；② Zone 2 刷怪竖井与承重柱完全重叠导致空降砸进柱体（index.html:422,443,1938）；③ 静音状态刷出后取消静音永久无 hum 引擎音（index.html:1370）。 |
| P1-2 | P1 | 新增 1 把副武器（如霰弹枪或电磁脉冲手雷，支持 1/2 或滚轮切换）与波次速通评分结算（localStorage 最佳纪录） | **PARTIAL** | index.html:1215-1240、1630-1637、1780-1787、1822-1905 新增 SG-12 电磁泵动霰弹枪（8 弹丸散布、EMP 减速、独立全息镜与合成音效，支持 1/2/Q/滚轮切换）；index.html:963-973、1600-1621、1695-1729 落地单波速通卡片 #wcard（分段最佳记录 REC.splits）与终局评分并持久化至 sublevel07_v2_rec。但 SG-12 命中闪光与物理音效错误写死仅在 p===0 触发导致大量漏播（index.html:1855,1867,1872），且终局 rankFor 参数硬编码与 bestScore/bestRank 更新存在逻辑错误（index.html:1699-1710）。 |
| P2-1 | P2 | 打通大厅尽头防爆门串联至少 2 个地下设施区域，支持通关/无尽波次双模式 | **PARTIAL** | index.html:404-615、878-900、1548-1554、1907-1922 将场地扩建为 52×18m 双区（Zone 1 变电站 + 电动滑门气闸 + Zone 2 冷却泵走廊），支持 Breach Campaign（5 波破门推进）与 Endless Sweep（全区开放无尽波次）双模式切换；但 Zone 2 两座刷怪竖井 HOLES_Z2 与承重柱 P1/P4 发生 0.68×0.96m 及 0.96×0.96m（100% 贯穿）严重重叠（index.html:422,443,448），泵机两对竖管凭空悬浮（index.html:589-590），防爆门开启穿插门框立柱（index.html:460,479,898），且无尽模式存在 noAO 数组持续内存泄漏（index.html:1349,1377）。 |

#### 2. 代码审查结论
- **架构评估**：V2 在 V1 极为精炼的 1252 行（130.8 KB）单文件基础上直接原地叠加功能，膨胀至 2123 行（182.3 KB）仍未拆分为 ES Modules（渲染管线、关卡几何、AI 实体、双武器状态机、音频合成与存档 UI 全部平铺在同一闭包并共享大量可变全局状态）。尽管延续了 Kit 几何合批、确定性程序纹理、固定池粒子与全合成音频等优良底座，但随着双区域、双敌人、双武器与双模式复杂度翻倍，缺乏数据驱动的关卡配置与严格生命周期/状态隔离已明显暴露弊端：坐标手工硬编码导致 Zone 2 柱体贯穿刷怪井和管道悬空；暂停态与主循环时钟耦合不严引发回血作弊漏洞；动态实体退出未成对清理全局辅助数组（noAO）在无尽模式下放大为长局泄漏。整体从 V1 的“精悍图形 Demo”滑向“亟需模块化重构的单体巨石”。
- **亮点**：
  - 延续并扩展零外链程序化工业管线：52m×18m 连续湿地板通过 floorMat.onBeforeCompile 与 reflRT 实现双区无缝水洼反射与标线磨损（index.html:699-773），启动预热覆盖双武器、双敌人与双区域着色器，实测稳定 61 FPS 零卡顿（index.html:2090-2099）。
  - 副武器与地面敌人具备清晰战术协同：SG-12 电磁霰弹命中可施加短暂 EMP 减速并抑制敌人冲锋/充能（index.html:1426,1465,1853,1865），击破 KR-4 Breacher 背部核心触发 4m 范围 55 伤害连环 EMP 殉爆（index.html:1401-1404），配齐 pump/shellLoad/emp/bcharge/bprime/door 等 10 种新增 Web Audio 合成音效（index.html:1033-1056）。
  - 防爆门破门推进流程具备视听闭环：门体滑动同步更新 doorColL/doorColR 碰撞盒、动态 Canvas 门牌（LOCKDOWN→BREACH OPEN）、门顶警示灯光色切换与泄压蒸汽粒子（index.html:796-803,878-900），并给予限时推进奖励分（index.html:1994-2000）。
- **检出缺陷与风险**：
  - **[High] `index.html:422,443-448,1929,1938`**：Zone 2 两座刷怪竖井 HOLES_Z2（[20.5,-4.8,1.2] 与 [33.5,4.8,1.2]）与承重柱 P1（[21.5,-4.4]）及 P4（[32.8,4.4]）空间严重重叠，分别重合 0.68m×0.96m 与 0.96m×0.96m（P4 整柱完全贯穿 2 号竖井内部），spawnNextHostile() 空降敌人直接垂直落入柱体碰撞盒。（影响：Wave 3~5 及无尽模式出怪时无人机与自爆车穿模卡在承重柱内部或落地瞬间被剧烈弹飞，破坏战斗体验并有卡死波次风险。）
  - **[High] `index.html:1624,1677-1685,1968,1992,2101`**：pause() 仅让 updateGame() 提前返回，tick(dt) 在暂停期间仍继续执行 TIME += dt 及前三个 updaters（防爆门插值、粒子与弹壳物理落地发声、屏幕重绘）。因回血条件为 TIME - P.lastHurt > 4.5，玩家受伤后暂停 5 秒即可跳过脱战冷却直接回血；且 pause() 未清空 mdx/mdy 也未调用 exitPointerLock()。（影响：构成严重玩法作弊漏洞（可随时暂停白嫖回血），破坏速通与无尽榜单公平性，且暂停期间防爆门仍移动、弹壳仍发声、恢复时镜头易突跳。）
  - **[High] `index.html:927,1004-1008,1349,1377,1642`**：spawnDrone() 每次向全局 noAO 数组压入 2 个旋翼圆盘 Mesh，但 removeDrone() 从未移除它们；resetGame() 清理 bolts 时同样漏清 noAO。每帧 GTAOPass.overrideVisibility() 都会全量遍历 noAO。此外 bakeEnv() 创建的 256×256 HalfFloat WebGLCubeRenderTarget 从未调用 rt.dispose()。（影响：无尽模式与多局重开后死亡对象无法 GC 回收且每帧 GTAO 遍历开销持续增长，叠加初始 CubeMap 显存泄漏，长局存在性能退化风险。）
  - **[High] `index.html:51-53,74-75,1677-1685 (03_feature.png, 02_gameplay.png)`**：pause() 打开中心仅 0.42 不透明度的 #menu 时未隐藏 #hud 或 #banner/#wcard/#hint。实测截图 03_feature.png 中 PAUSED 与 AUTO-PAUSED 直接覆盖在 SUBLEVEL 07 与 CLEAR SUBSTATION... 横幅之上形成严重叠字；且 02_gameplay.png 中 #banner p 缺少 text-shadow，横穿高亮灯管时字迹发白难辨。（影响：暂停与开局核心引导界面视觉混乱、可读性骤降，显露半成品观感。）
  - **[High] `index.html:1855,1867,1872`**：SG-12 霰弹枪 8 颗弹丸循环内，命中敌人的闪光 flash() 与 emp/clang 物理打击音、以及命中墙体的 impact 音效均错误地写死在 if (p === 0) 分支中，未使用独立标志位去重。（影响：只要随机散布的第 0 颗弹丸未命中目标，即便其余 7 颗全数糊脸也会丢失受击闪光与 EMP/金属撞击音效，大幅削弱副武器打击感。）
  - **[High] `index.html:1473-1481,1504-1509,1860`**：KR-4 Breacher 进入 prime 自爆读条后仍按原速度滑行（b.pos.addScaledVector），却跳过 L1504-1509 的障碍物碰撞与墙体边界钳位，高速 dash 后触发自爆易穿模滑进掩体或墙内；且 L1479 直接改写 b.g.position.y 致车轮陷地。同时暴击条件 _hp.y - b.pos.y > 0.40 覆盖近半个受击球体，过于宽松；地面追踪缺乏绕障转向易被大箱子/水泵卡死。（影响：自爆车穿墙爆炸、位置穿帮且过于容易触发范围殉爆清场，削弱地面压迫感与数值严谨性。）
  - **[Medium] `index.html:1744,1750-1753,1767-1775`**：Pointer Lock 失败进入 plBlocked=true 降级模式后，mousedown（L1775）与 canvas.click（L1744）仍在每次点击开火时重复调用 lock()；且未在 mouseleave 时重置 lastMX/lastMY。（影响：在受限环境下玩家每开一枪都反复触发 pointerlockerror 与报错提示条干扰视线，鼠标划出再进入视口首帧会导致视角剧烈乱甩。）
  - **[Medium] `index.html:1699-1718`**：endScreen() 调用 rankFor() 时将所有通关局伤害固定传入 0、且无尽模式时间基准也硬编码为 125s；战役败局允许改写 bestScore（L1710）而通关局按 G.score > r.bestScore || r.bestRank === '—' 覆写 bestRank（L1705），导致败局高分与通关评级错配或高分低评级倒退覆盖旧高评级。（影响：速通评级失真，无尽模式打越久评级越低，本地最佳纪录可能被逻辑污染。）
  - **[Medium] `index.html:970-971,1737-1740,1791`**：读取 localStorage 后直接 Object.assign(CFG, sc) 与 REC 合并，缺少类型与范围校验；若存储中 CFG.sens 非数值，初始化 L1737 执行 CFG.sens.toFixed(2) 将抛未捕获异常阻塞整个启动流程。另按 M 键静音（L1791）仅变更文本为 MUTE 而不同步 #slVol 滑块位置。（影响：异常/损坏存档可致游戏永久卡死在加载遮罩；音量滑块与静音状态视觉割裂。）
  - **[Medium] `index.html:1352,1370`**：spawnDrone() 与 spawnBreacher() 仅在 !muted && CFG.vol > 0 条件下才创建敌人持续引擎振荡器 hum，静音期间生成的敌人在玩家取消静音或调大音量后永远没有引擎声。（影响：玩家临时静音后切回有声状态时，场上现存无人机与自爆车变为静默幽灵单位，丧失听声辨位提示。）
  - **[Medium] `index.html:460,479,589-590,840-845,898`**：Zone 2 双冷却泵机组的两对垂直管段坐标计算失误（L589 位于 y=2.675~3.225m、L590 位于 y=1.30~4.20m），上下均未连接泵体或顶管而凭空悬浮；防爆门打开滑行 2.52m 后门叶（x=12.66~12.98）直接穿插进门框立柱（x=12.455~13.005）；且 Zone 2 仅配置 4 盏无阴影 PointLight，第二座涡轮风扇缺少投影 SpotLight。（影响：Zone 2 出现明显工业结构穿帮，且因缺失实时阴影与动态扇叶投影，整体视觉层次较 Zone 1 落差明显。）
  - **[Medium] `index.html:976-983,2107`**：主循环动态分辨率降档（ftAvg > 24）时调用 applyQuality()，即使画质档位 Q.level 未改变也会强制 flood.shadow.map.dispose() 重建 2048 阴影贴图并写入 localStorage；且 Q.scale 降档后缺乏自动回升机制，手动按 G 切画质也无法将其恢复回 100%。（影响：偶发卡顿会诱发二次阴影重建掉帧并令画面永久锁死在低分辨率比例。）
  - **[Low] `index.html:90,1639-1661,1886,2054-2055`**：CSS 第 90 行存在无效选择器拼写 #menu . acts；resetGame() 遗漏重置 puffs、sparks、tracers、dynLights、hud.feed 与 wcardTO 定时器；SG-12 开火后拉泵动画仅移动 sgPumpGrp 而共享左手静态网格静止造成视觉穿模，且 setTimeout 140ms 泵动音与切枪/换弹存在竞态。（影响：重开局残留前局烟雾/击杀播报，霰弹拉泵第一人称细节出戏且偶发音效错位。）
  - **[Low] `index.html:8-112,112,2005,2102-2105`**：全站无 @media 响应式样式及移动端触控交互（窄屏下 96px 标题与固定边距 HUD 溢出撞车）；文案全英文硬编码无 i18n；核心库仍强依赖外部 cdn.jsdelivr.net 无本地/离线回退；SG-12 无类似 VK-9 的低备弹保底回复（L2005）；主循环沿用变时间步长（Math.min(0.05, raw)）未改固定步长累加器。（影响：移动端与离线环境完全不可用，低帧率设备射速与跳跃物理存在轻微帧率漂移。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：基于自动化实测遥测，V2 在无头浏览器中表现稳定：加载耗时 3065ms，首尾实测帧率稳定在 61 FPS（优于 V1 的 58 FPS）；全程零 Console Error、零 Console Warning、零 Page Error、零本地 404、零阻塞弹窗；16 条外部请求全部为 jsdelivr Three.js 0.170.0 模块（全 200），严格保持零外部美术/音频资源；visibilitychange 事件派发成功并正确切换至自动暂停。但代码审计揭示长局无尽模式下存在 noAO 泄漏与动态降档误毁阴影贴图，短时自动化压测未能暴露该长期性能隐患。
- **画面与交互体验**：对比 V1（01_initial/02_active）与 V2（01_initial/02_gameplay/03_feature）实测截图：标题页（01_initial.png）视觉与信息层级演进非常出色，双模式高亮按钮、青色纪录行与深色磨砂设置卡片自然融入工业体积光与湿地面反射背景；战斗态（02_gameplay.png）完整保留高水准光影、枪身数字屏与左腕心电图，新增右上 SCORE、区域副标与双武器槽位清晰克制，但中央横幅副标题缺少阴影横穿灯管发白；暂停态（03_feature.png）暴露致命 UX 瑕疵——PAUSED/AUTO-PAUSED 与底下的 SUBLEVEL 07 横幅严重叠字污染视野。全站无移动端响应式布局与多语言切换。
- **玩法与手感**：从 V1 单厅 3 波纯无人机扩充为“VK-9 步枪 + SG-12 电磁霰弹双武器”“悬停哨兵 + KR-4 冲锋自爆车”“2 区域防爆门破门战役 + 无尽模式 + 波次速通结算”，核心循环与立体压迫感实现质的飞跃，EMP 减速与核心链式殉爆带来极佳战术反馈。但实机手感与数值被三类缺陷拖累：SG-12 弹丸 p===0 限制导致物理命中音/闪光频繁丢失、SG-12 整匣换弹无法中途打断、暂停不冻 TIME 引发回血作弊漏洞，加之 Zone 2 竖井撞柱与 Breacher 自爆穿模，距离上线级打磨尚差临门一脚。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 立即修正 Zone 2 刷怪竖井 HOLES_Z2 坐标（index.html:422）避开承重柱 P1/P4（如移至 [19.2, 0] 与 [35.2, 0] 或走廊中轴），并修正水泵悬浮竖管高度（index.html:589-590）及防爆门滑槽退让距离（index.html:460,479）。
  - 在 tick(dt)（index.html:2101）中于 state === 'paused' 时彻底冻结 TIME 累加与世界/粒子更新，堵死暂停白嫖回血漏洞；同步在 pause() 中隐藏 #banner/#wcard/#hint 或给 #menu 增加高不透明度背板/blur，彻底消除 03_feature.png 叠字问题，并重置 mdx/mdy 与退出 pointer lock。
  - 修复 noAO 内存泄漏（index.html:1349,1377,1642）：在 drone 对象记录 discMeshes 并在 removeDrone() 及 resetGame() 清 bolts 时同步从 noAO 移除；同时在 bakeEnv() 结束时调用 rt.dispose()（index.html:1008）。
  - 修复 SG-12 弹丸循环音效漏播（index.html:1855,1867,1872）：改用 per-shot 布尔标记 playedHitSfx/playedWallSfx 替代 p === 0 判断；并为 Breacher 的 prime 状态补齐碰撞与边界钳位且改用子网格震动而非直接修改 b.pos.y（index.html:1473-1481）。
  - 加固基础健壮性：修复 plBlocked 模式下点击开火重复调用 lock() 与缺失 mouseleave 重置（index.html:1744,1767-1775）；为 CFG/REC 读取增加数值 clamp 与类型校验（index.html:970-971）；修复 endScreen 评级参数与 bestRank 倒退覆盖（index.html:1699-1710）；取消生成 hum 时的静音判断（index.html:1352,1370）；拆分动态分辨率更新与阴影贴图销毁（index.html:976-983,2107）。
- **V3 下一阶段演进方向**：
  - 架构模块化与离线化重构：将 2123 行单文件拆分为 engine/（渲染、后处理、固定时间步长累加器）、world/（数据驱动房间与碰撞/刷怪井自动防重叠校验）、entities/（AI 网格导航与寻路）、weapons/、audio/ 与 ui/（含中英 i18n 与响应式断点），内置本地 Three.js vendor 打包彻底消除 jsdelivr 外网依赖。
  - 深度视觉与关卡体验升级：为 Zone 2 涡轮机新增带阴影 SpotLight 与独立环境立方体探针混合，打通东侧 Sector 08 升降梯作为第 3 区域或 Boss 战（重型机甲/护盾发生器），加入可引爆红色冷却剂桶与维护舱闸门开启演出，并实现 SG-12 单发泵动装填及随时开火打断机制。
  - 留存、移动端与竞技化扩展：引入触控双摇杆+自动吸附开火适配移动端；扩展“每日固定种子挑战（基于 mulberry 种子）”与带分段对比幽灵差值（+/- Split Delta）的速通 HUD，以及武器模组/局内波次三选一战术强化（如过载电弧、穿甲弹、滑铲冲刺），大幅拉长无尽模式重玩寿命。

---

<a id="audit-duel-knights"></a>
### Duel Knights V2 (`duel-knights-v2`) — 审查评级：**B**

- **分类**：Action & Adventure / 3D 冷兵器弹反格斗 | **源码位置**：[iterations/duel-knights-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/duel-knights-v2)
- **代码改动规模**：V1 (20 文件 / 3,071 行) → V2 (21 文件 / 3,948 行，+1 新增，~13 修改，语法错误 0)
- **四维评分对比**：综合 **8.5 → 8.5**（玩法 8.5→8.8 · 视听 8.5→8.7 · 手感 8.5→8.2 · 代码 8.5→8.3）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=11 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/duel-knights-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/duel-knights-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/duel-knights-v2/03_feature.png)
- **总评**：内容扩容诚意足，三场地机制与锦标赛赐福惊喜大，但弹反预警偏早、手柄输入穿透、火盆毁处决与提示遮挡拉低了上线成色。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 修复 Three.js 0.160.0 PMREMGenerator sigmaRadians 0.05 控制台裁剪告警，实现零 warning 启动 | **PASS** | src/arena.js:69 将 pm.fromScene(es,.05) 调整为 pm.fromScene(es,.035)，避开 Three.js 0.160.0 的 20 采样裁剪上限；data/v2-playtest-results.json 与本次复核均记录 consoleWarnings=[]、consoleErrors=[]、pageErrors=[]，实现零告警启动。 |
| P0-2 | P0 | 补充 document.visibilitychange 后台自动暂停 | **PARTIAL** | src/main.js:441-449 新增 document.visibilitychange 监听并调用 pauseOnHide() 清空键鼠输入、在 fight/intro 暂停并在切回时重置 last=performance.now()；但存在三处缺陷：（1）src/audio.js 未提供 AudioContext.suspend()/resume()，切后台时 audio.js:26-31 的循环风声底噪持续播放，且 setPause(true)（src/main.js:361）未调用 Snd.stopTell() 导致重击预警音不中断；（2）pauseOnHide()（src/main.js:443）遗漏 roundEnd 阶段（实测 pausedOnRoundEnd=false），与 pointerlockchange（src/main.js:358）不一致；（3）自动化遥测 v2-playtest-results.json 未真正开战即触发 visibilityTest，未覆盖战斗态暂停。 |
| P0-3 | P0 | 在 combat.js/fx.js 强化敌方重击起手视听预警，并在首局提供弹反窗口提示 | **PARTIAL** | src/combat.js:98-121、src/fx.js:15-49 与 src/audio.js:59-76 落地了刀刃红转金星芒预警（FX.telegraph/glint）、渐升合成音（Snd.heavyWindup）与窗口提示音（Snd.parryCue），src/main.js:88-108,150 也在首局输出 #parryTip 与毫秒级早按提示。但 src/combat.js:107 以 rem=wind-foe.st<=pw 判定 inWin，未计入 active 挥砍至触碰的时间，实测 Varkos 重击在 0.533s 亮金闪、0.822s 才触碰（间隔 289ms > 200ms 弹反窗），金闪瞬间按 Space（0ms/60ms）实测均弹反失败（blockT=0.289s/0.222s），且一进 active 即熄灭闪星；此外 #parryTip（index.html:147-148）在 1280×720 宽达 767px 直接压住左右耐力条各 211px，并在 90Hz 子步中持续刷写 aria-live DOM。 |
| P1-1 | P1 | 为 Ashen Courtyard / Starfall Cloister / Wyrmfire Crucible 三座竞技场分别加入独特场地交互机制，保持 clearArena() GPU 释放 | **PARTIAL** | 三座场地均做出差异化玩法并接入 arenaAiSteer 规避与 ragdoll 碰撞：Courtyard 4 座内场灼烧火盆（src/arena.js:155-169,331-357）、Starfall 4 根圣柱阻挡/弹刀/撞柱加硬直（src/starfall.js:131-159，src/combat.js:132-139）、Wyrmfire 两组交替预警喷发岩浆裂缝（src/wyrmfire.js:167-212，src/arena.js:358-421）；连续 7 次跨场切换实测 renderer.info.memory 纹理恒定（35/33/36）、几何体无递增，clearArena()（src/arena.js:24-38）释放干净。但交互存在三处实战 Bug：火盆/岩浆爆发覆写 parried/broken 处决硬直并产生 7.2~7.8 m/s 双重击飞（src/combat.js:95，src/arena.js:345,412）；Starfall 弹刀判定使敌人站在柱前时攻击反被身后柱子弹开（src/combat.js:132-139）；面朝圣柱时 clipCameraArena 将镜头拉到玩家前方穿体（src/arena.js:282-290）。 |
| P1-2 | P1 | 为 The Lists 锦标赛加入战间休整与 3 选 1 骑士赐福 | **PASS** | src/lists.js:30-91,101-131 实现 8 种数据驱动赐福（BOONS）及无重复 3 选 1 抽取/应用/存档校验，所有 8 项修正（弹反窗、破防回血、处决吸血、耐力回复、格挡免削血、重击破盾、闪避减耗、防火抗与霸体提前）均在 fighter.js:91-98 与 combat.js 中实际生效；战间休整界面（#restCamp，src/main.js:261-289）与战斗内赐福徽章（#boonPills）在 1280×720 下完整容纳无溢出（scrollHeight=720）。（瑕疵在于 run.restNote 经 innerHTML 注入缺少转义，且“休整”偏向文案与选赐福，因每回合本就满血重置而缺少资源取舍。） |
| P1-3 | P1 | 新增自由练习木桩模式（可切换轻/重击练习弹反）与 Gamepad 手柄基础支持 | **PARTIAL** | src/brain.js:180-235 与 src/main.js:45-78,115-140 实现了不致死自动回血的 Practice Yard，提供 6 档木桩钻研（Passive/Light/Heavy/Feint Mix/Guard/Spar）、弹反毫秒反馈与无限耐力；新增 src/gamepad.js（76 行）封装 W3C Gamepad API、摇杆死区、菜单导航与双马达震动。但实测暴露三处关键缺陷：（1）PracticeBrain（src/brain.js:198）起手首帧即扣减 chainLeft--，导致 Light/Feint Mix 二段轻击缓冲在 0.311s 过期（早于 0.46s 派生窗），600 子步 0 次触发 l2；（2）练习场进入即触发 Pointer Lock，底部 #practiceBar 按钮无法用鼠标点击，且手柄无法切换木桩模式；（3）手柄按 B 退出暂停同帧触发 dodge 翻滚，且 hitStop 顿帧期间按键会被直接吞掉（src/main.js:606-613）。 |

#### 2. 代码审查结论
- **架构评估**：V2 延续了 V1 零打包、原生 ES 模块的极简高内聚风格（20 文件 3071 行扩至 21 文件 3948 行，+49.7 KB），新增 src/gamepad.js 与数据驱动的 BOONS/arenaMech 扩展点非常克制，且将 localStorage 键隔离为 'duel-knights-v2' 避免破坏 V1 存档，clearArena() 也严格维持了零 GPU 泄漏纪律。但随着交互复杂度上升，V2 暴露出“渲染帧轮询与 90Hz 物理子步解耦不足”（Pad.poll 边沿丢失/重复、90Hz 子步高频刷写 DOM）、“跨模块状态覆写缺少优先级约束”（hazardHit 粗暴覆盖 parried/broken 硬直且与调用方叠加击飞速度）以及“存档字段直拼 innerHTML”等典型中后期架构隐患。
- **亮点**：
  - 零 GPU 泄漏的跨场地热切换纪律：src/arena.js:24-38 的 clearArena() 通过 Set 去重精准释放几何体、材质、CanvasTexture（保护共享 softTex）、InstancedMesh 与光源 shadowMap；实测在 Courtyard/Starfall/Wyrmfire 间连续切换 7 次后，WebGL 纹理计数严格回归 35/33/36，零显存爬升。
  - 8 项锦标赛赐福全部真正落地战斗底层：src/lists.js:30-83 的 compileBoons() 将 8 种赐福拆分为静态属性 patch（applyStats）与运行时战斗修正（mods），在 src/fighter.js:91-98 与 src/combat.js 完整贯通弹反窗缩放、处决吸血、免削血、霸体提前与火抗，并非凑数文案。
  - 轻量零依赖的视听预警合成与场内 AI 避障：src/audio.js:59-80 纯 Web Audio 合成双振荡器+扫频带通重击预警音、清脆弹反音与岩浆轰鸣；src/arena.js:302-321 的 arenaAiSteer() 让三档战术 AI 能主动绕开火盆、圣柱并紧急闪避即将喷发的岩浆裂缝。
- **检出缺陷与风险**：
  - **[High] `src/combat.js:104-120`**：重击弹反窗口预警判定 rem=wind-foe.st<=pw 未计入 active 挥砍触碰延迟，且进入 active 后立即清除刀刃闪星；同时 updateTelegraph 在 90Hz step()（src/main.js:530）内每子步刷写带 aria-live='polite' 的 #parryTip。（影响：实测 Varkos 重击金闪比实际命中早 289ms（超过 200ms 弹反窗），玩家看到金闪后 0ms/60ms 内按 Space 均判定早按失败，教学反而误导节奏，并造成 90Hz 无意义 DOM 重排。）
  - **[High] `src/main.js:606-613 & src/gamepad.js:57-67`**：Pad.poll() 在渲染帧执行而 playerIntent() 在 90Hz 物理子步执行，且 padMenuStep(gp) 在 if(!game.paused) 之前直接共享未消费的 gp.dodge=just(0)||just(1)。（影响：实测手柄按 B 退出暂停菜单或按 A 进入练习场时，同帧立即触发 dodge 翻滚并白耗耐力；而在受击/格挡/弹反 70~200ms hitStop 顿帧期间（FX.time 返回 0）按下攻击或闪避键会被彻底丢弃，60Hz 多子步帧则会重复写入预输入缓冲。）
  - **[High] `src/combat.js:84-96 & src/arena.js:341-345,411-412`**：火盆撞击与岩浆喷发调用 hazardHit(..., burst=true) 时，内部先执行 D.stun('hit', .28) 与 D.vel.copy(dir).multiplyScalar(3.6)，调用方随后又 addScaledVector(_away, 4.2/3.6) 叠加二次击飞。（影响：实测将处于 1.1s parried 或 1.15s broken 状态的敌人推入火盆/岩浆时，高价值处决硬直瞬间被覆盖成 0.28s 普通受击，且敌人以 7.8 m/s（岩浆 7.2 m/s）弹飞出斩杀距离，反而惩罚成功弹反或破防的玩家。）
  - **[High] `src/brain.js:198`**：PracticeBrain 在攻击态执行 if(this.chainLeft>0&&!me.chainLock&&me.atk.next){I.light=true;this.chainLeft--;}，起手首子步（st=0.011s）即耗尽 chainLeft 并写入 0.30s 缓冲，早于 l1 派生窗口（st>0.46s，src/fighter.js:190）约 150ms 过期。（影响：实测 Practice Yard 的 2 Light 钻研连续运行 600 子步仅出过 l1，0 次派生 l2；4 Feint Mix 的佯攻接轻连段同样断链，玩家无法在木桩模式下练习连击弹反。）
  - **[High] `src/combat.js:131-139`**：sweep() 在受击胶囊检测（147 行）之前执行 sweepArenaPillar()，并用 _a.distanceToSquared(pHit) <= _a.distanceToSquared(D.pos)+.35 比较前后，但握柄 _a 与柱面 pHit 高度约 1.2m 而 D.pos.y 恒为 0，给敌人凭空叠加约 +1.79 的平方距离偏差。（影响：实测在 Starfall 竞技场中，敌人站在玩家与圣柱之间（r=3.68m vs 柱心 4.55m）时，Corvin 长矛刺中敌人却返回 damaged=false、deflected=true，伤害被吞且玩家反遭柱子弹刀硬直。）
  - **[High] `index.html:147-148 & src/main.js:137,150`**：#parryTip 固定在 top:72px 且设 white-space:nowrap，左右血耐栏 .side 各占 440px（中间净距仅 344px），而首局/练习提示文案宽达 767px。（影响：1280×720 实测截图与 DOM 测量确认 #parryTip（x:257..1023, y:72..99）分别与左右 .side（x:28..468 / 812..1252）重叠 211px，直接压住双方耐力条与胜点菱形，移动端更会水平溢出屏幕。）
  - **[Medium] `src/main.js:441-449,361 & src/audio.js:26-31,59-74`**：pauseOnHide() 仅覆盖 fight/intro 漏判 roundEnd（实测 pausedOnRoundEnd=false），未调用 AudioContext.suspend()/resume()，且暂停/切后台未调用 Snd.stopTell()，同时暂停态 updateHud(real)（src/main.js:620,585）仍在倒扣 tipTimer。（影响：切后台后循环风噪与进行中的重击蓄力音仍在播放；回合结束阶段窗口失焦不会暂停，可能导致无人值守直接开打下一回合。）
  - **[Medium] `src/arena.js:282-290 & src/main.js:568-570`**：clipCameraArena(_cl, _cp) 以位于玩家前方 2.6m 的注视点 _cl 作为防穿模射线起点而非玩家自身坐标，当圣柱位于玩家与 _cl 之间时即被误判为相机遮挡。（影响：实测玩家在 r=3.5m 面朝 r=4.55m 圣柱时，相机相对玩家前向点积跳变为 +1.0，第三人称镜头直接瞬移到玩家身前穿入柱体，战斗视野严重错乱。）
  - **[Medium] `src/main.js:71-78,358,406,450`**：练习场通过 fight() 自动请求 Pointer Lock 隐藏鼠标指针，按 Esc 解锁又立即触发 pointerlockchange 弹出全屏暂停遮罩（z-index:5 > #practiceBar z-index:2）；且战斗中未绑定手柄按键切换练习模式。（影响：常规桌面浏览器下底部 #practiceBar 按钮无法用鼠标点击（只能盲记 1–6/G/I/R 快捷键），手柄用户更是完全无法在练习场切换轻/重击钻研。）
  - **[Medium] `src/main.js:271 & src/lists.js:151-153`**：从 localStorage 读入的 run.restNote 仅检查了 typeof==='string' 即直接模板拼接进 ui.restCamp.innerHTML；validRun() 也未校验 run.boons 去重与最大长度（<=3）。（影响：存在本地存储型 DOM XSS 注入隐患，且篡改存档可重复叠加同一赐福导致弹反窗等数值无限放大。）
  - **[Low] `src/main.js:63-70,397,516-520,609 & src/brain.js:167 & src/arena.js:166`**：多处打磨与性能边角问题：resetPractice() 未清 FX.hitStop/slowT；step() 中角色互推在 collideArena() 之后缺少二次约束会单帧挤入圣柱/火盆；Brain.punish 追击未接入 arenaAiSteer 会撞柱；手柄激活时弹反提示与 Q·Focus 仍硬编码键鼠按键且微弱 mousemove 即切回键鼠底栏；Ashen Courtyard 增至 12 盏动态 PointLight 增加低端核显着色压力；仍缺失移动端触控与多语言支持，且更换存储键后未只读迁移 V1 战绩。（影响：在长局极限卡位、练习快速重置、键鼠手柄混用与核显/移动端环境下影响精致度与受众覆盖。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：自动化实测（data/v2-playtest-results.json）与本次 Metal 无头复核均录得 60–61 FPS，consoleErrors=0、consoleWarnings=0（成功根除 V1 PMREM 警告）、pageErrors=0、local404s=0、dialogs=0，11 项 jsDelivr Three.js CDN 资源全部 200 返回。需指出原自动化脚本仅点击了 SINGLE DUEL / PRACTICE YARD 模式页签而未点击 ENTER THE RING，未能进入真实战斗态与战斗中 visibilitychange；经补充实测确认 clearArena() 连续 7 次切场零 GPU 纹理/几何体泄漏，Wyrmfire 岩浆循环（dormant→warn→erupt→切组）稳定运行，仅需留意 Courtyard 叠加至 12 盏动态 PointLight 的中低端 GPU 开销及 90Hz 刷写 #parryTip DOM 的无效开销。
- **画面与交互体验**：对比 V1（01_initial.png / 02_active.png）与 V2 实测截图，选人界面的三模式切换条、三座竞技场机制副标题与 Courtyard 内场火盆光圈视觉层次显著提升，The Lists 的 3 选 1 赐福卡与赛程树在 1280×720 下构图克制、无滚动溢出，保持了实体桌游手册般的质感。但实战 HUD 出现明显退化：#parryTip 在 1280×720 下横跨 767px 直接盖住左右双方耐力条与胜点菱形；练习场底部 #practiceBar 受 Pointer Lock 锁死无法点击；Starfall 面朝圣柱存在镜头前跳穿体；全作仍为纯英文且缺少移动端触控方案。
- **玩法与手感**：玩法广度较 V1 跃升明显：三座场地各自具备鲜明战术主题（火盆逼角、圣柱卡位、岩浆走位），8 项锦标赛赐福带来了清晰的构筑流派（弹反流、破盾吸血流、耐力机动流、重击火抗流），6 档木桩练习场与毫秒反馈也切中冷兵器新手入门痛点。但手感与博弈严谨度被几处高优 Bug 拖累：重击金闪提早 ~89ms 诱发早按失败，火盆/岩浆打断弹反处决窗口并 7.8 m/s 弹飞敌人，长矛隔人触柱反遭弹刀，木桩轻击二连永远失效，手柄则因顿帧吞键与退出暂停误翻滚而尚不可称舒适。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 修正重击弹反预警窗口与 HUD 遮挡：src/combat.js:107 将 rem 改为估计触碰时刻（如 wind + act*0.55 - foe.st）并在 active 前半段保持闪星，仅在文案/状态变化时更新 DOM（移出 90Hz 重复写入）；将 index.html:147 的 #parryTip 移至 top:108px（避开 .side 底部 105px）并改为 max-width:min(90vw,560px) 允许换行。
  - 重写手柄输入锁存与菜单防穿透：在 src/main.js 将 Pad.poll() 的 rising-edge 按键锁存进独立缓冲直至被物理子步消费（避免 hitStop 丢键与多子步重复），并在 padMenuStep() 处理 confirm/back 切换界面后当帧阻断战斗输入（跳过当帧 playerIntent），同时为练习场增加手柄十字键切钻研支持。
  - 修复场地交互三大战斗 Bug：（1）src/combat.js:94-95 在 D.state 为 parried/broken 时保留原处决状态与较长 stDur，并移除 src/arena.js:345,412 的重复加权速度；（2）src/combat.js:132-152 先测受击体或以纯 2D 水平距离比较且在命中敌人后跳过身后圣柱弹刀；（3）src/arena.js:282-290 与 src/main.js:570 将 clipCameraArena 起点改为玩家自身位置（P_），防止面朝圣柱镜头前跳。
  - 修复 PracticeBrain 连段、后台音频暂停与 XSS：src/brain.js:198 改用类似 Brain.chain() 的 serial 增量判定而非起手首帧扣减 chainLeft--；src/audio.js 增加 suspend()/resume() 并在 visibilitychange/setPause 时挂起音频与调用 Snd.stopTell()，pauseOnHide() 补上 roundEnd；src/main.js:271 对 restNote 使用 textContent 赋值而非 innerHTML，并在 lists.js:151 校验 boons 去重与上限；在练习场增加显式解锁光标键（如 Tab/Alt）或取消强制 Pointer Lock。
- **V3 下一阶段演进方向**：
  - 深化 The Lists 战间休整与对手词条：引入跨场持久伤势/韧性资源（休整期在“包扎回血 / 磨刃增伤 / 抽取赐福”间做真正策略取舍），并为半决赛/决赛冠军赋予专属强化词条与开场演出，拉满肉鸽锦标赛张力。
  - 补齐移动端触控适配与离线/多语言打包：增加双虚拟摇杆+独立攻防弹反触控布局，接入轻量 i18n 词典（中/英切换）并支持本地 vendor Three.js 离线回退，扩大非桌面键鼠受众；同时合并 Courtyard 内场火盆光效（用假地表光晕替代 4 盏动态 PointLight）保障移动与核显稳帧。
  - 打造数据化弹反训练与回放/PVP 扩展：在 Practice Yard 加入可视化时间轴（红起手→金弹反窗→受击帧）与自定义招式回放录像，长期依托现有 1/90s 确定性招式帧数据推进本地同屏双打或 WebRTC 回滚联机对战。

---

<a id="audit-emberdeep-tomoshimori"></a>
### EMBERDEEP ― 燈守りの坑道 V2 (`emberdeep-tomoshimori-v2`) — 审查评级：**B**

- **分类**：Action & Adventure / 2D 俯视角地牢 ARPG | **源码位置**：[iterations/emberdeep-tomoshimori-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/emberdeep-tomoshimori-v2)
- **代码改动规模**：V1 (6 文件 / 2,219 行) → V2 (9 文件 / 5,344 行，+3 新增，~6 修改，语法错误 0)
- **四维评分对比**：综合 **8.5 → 8.2**（玩法 8.5→8.6 · 视听 8.5→8.2 · 手感 8.5→7.8 · 代码 9→8）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/emberdeep-tomoshimori-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/emberdeep-tomoshimori-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/emberdeep-tomoshimori-v2/03_feature.png)
- **总评**：V2玩法扩容诚意足，粒子池与双机关手感惊艳；但每日深渊卡怪、装备栏溢出与存档ID错位等隐患多，须修复后再发。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | js/sim.js 改造为固定时间步长累加器（1/60s），保持零 DOM 依赖与多刷新率确定性 | **PARTIAL** | js/sim.js:7-8,62-63,257-319 实现了 FIXED_DT=1/60、ACC_EPS=1e-9、dt 钳位 0.1s、maxSubSteps=8 与 latchInput/clearLatch，test/sim.test.js 实测零 DOM 且 30/60/120/144Hz 5秒结果按位一致；但 js/sim.js:275-279 在顿帧(hs>0)时提前 return，而 js/sim.js:312-314 已清空 _latched，导致顿帧期间按下的翻滚/攻击/油瓶被静默吞掉；且渲染层缺少 acc/fixedDt 位置插值，120/144Hz 下相机平滑与 60Hz 角色步进存在微抖动。 |
| P0-2 | P0 | js/main.js 补齐 visibilitychange 自动暂停（切回菜单） | **PARTIAL** | js/main.js:280-289 已监听 visibilitychange，切后台时执行 clearInputs()（含 keys/pressed/mouse/resetTouch/g.clearLatch）、在 S.mode==='play' 时调用 openPause(true) 并调用 A.suspend()（js/audio.js:21），切回前台时重置 last 并调用 A.resume()（js/audio.js:22 对齐 nextBeat）；但切回前台时未判断 S.mode==='menu' 即无条件 A.resume()，叠加 js/main.js:1033 每帧无条件 A.tick()，导致仍停留在暂停菜单时战斗鼓点/BGM 已恢复播放；且 window.blur（js/main.js:279）仅清输入不自动暂停。 |
| P0-3 | P0 | js/render.js 粒子池 R.P 消除高频 splice(i, 1)，改为尾交换或固定容量池 | **PASS** | js/render.js:5-11,40-51,165-184 预分配 MAX_P=800 固定容量对象池 P_POOL（满容环形覆盖 pOverwrite），R.update() 采用 while 循环 O(1) 尾交换（双向置换保持对象引用唯一不别名化），并同步将 R.slashes/nums/rings/flashes 全部改为 swapRemove()，js/render.js 全文件已彻底消除 splice 调用。 |
| P1-1 | P1 | 抽离文本表实现简体中文 / 日语 / 英文三语切换 | **PARTIAL** | 新增 js/i18n.js（979 行）实现 zh/ja/en 三语 1:1 键齐备（test/sim.test.js 第 8 项通过），支持顶栏按钮/U 键/暂停菜单实时热切换、重绘已打开菜单并持久化至 emberdeep.lang.v2（01_initial.png 英文切至 02_gameplay.png 中文实测生效）；但存在多处布局与文本瑕疵：js/main.js:747-749 的 emberBuff 固定 174px 底框在英文 'Ember Surge +40% 10.0s' 下文本溢出，index.html:20-30 顶栏语言胶囊遮挡全景地图标题（js/main.js:700）并在 03_feature.png 移动端横屏紧压主标题，js/main.js:925 每日结算第 6 行错将连锁标签与原始 emoji 陷阱数配对。 |
| P1-2 | P1 | 新增移动端横屏虚拟摇杆与攻击/翻滚/提灯快捷触控键 | **PARTIAL** | index.html:62-278 与 js/main.js:96-252 落地了带 14% 死区和 setPointerCapture 的虚拟摇杆、攻击（含长按连段）/翻滚/双态提灯闪火/油瓶（含数量角标）/换武/上下文互动 6 键与顶栏地图/装备/暂停快捷条及竖屏横放提示；但存在明显触控缺陷：进入卡片/构筑/菜单模式时 CSS 立即将 #touch-ui 设为 display:none（index.html:70）却未调用 resetTouch()（js/main.js:162,991-997），长按摇杆或攻击键切模式易丢失 pointerup 导致卡死奔跑/连挥；js/main.js:156 将 innerWidth<=960 强判为触控设备会误伤桌面分屏窗口；js/sim.js:552-557 提灯键靠近交互物时会被 nearest() 劫持。 |
| P1-3 | P1 | 矿道房间新增 2 种环境互动机关（如燃油桶、矿车/滚石陷阱）与火盆点燃连锁奖励 | **PARTIAL** | js/sim.js:599-795 与 js/render.js:347-392,669-688 完整实现了燃油桶（击飞/引信/爆炸范围预警/残留火池/破墙破箱/敌我联动）与铁轨矿车（互动或击打发射/沿轨碾压破盾/引爆油桶/4.2s 绞盘复位）2 种机关及火盆 2/3/4+ 阶连锁奖励（矿晶/炽焰强化/回血/烈焰震波/闪火充能）；但存在严重数值漏洞：最终 Boss（z2.final 与每日第 5 层）4 座 relight:true 火盆被吹灭后可反复重燃（js/sim.js:625-656,1280,1288），无限叠加 chain.count 刷分/刷血/刷矿晶；此外 js/sim.js:618 的 d<=4.4 火盆自动飞火在全战役 0 处触发（最近火盆间距 7.00 格），且燃油桶击飞忽略坑洞（js/sim.js:731）可悬空燃烧。 |
| P2-1 | P2 | 新增每日随机种子深渊模式（Daily Seed）、3 选 1 护符/装备构筑与 Node 确定性回归测试脚本 | **PARTIAL** | js/data.js:308-449、js/sim.js:811-883、js/main.js:499-578,906-941 与 test/sim.test.js 实现了 5 层 4 词缀每日深渊、4 槽护符构筑（新增 4 护符+6 赐福）、3 选 1 卡片界面及 10/10 通过的零 DOM Node 测试；但存在 4 项高危缺陷：1) 实测 30 天（150 层）每日深渊出现 88 只怪物刷入油桶/火盆实心格内永久卡死，及 24 次矿车与宝箱重叠、59 次矿车与木箱重叠（含今日 2026-11-25 种子 #F1A2）；2) openDraft() 复用主流程共享 this.rng（js/sim.js:36,817-845），打碎 1 个木箱即改变同日祭坛 3 选 1 结果；3) 护符扩至 10 种后装备菜单（js/main.js:481-495）无滚动，11+ 项溢出面板、12+ 项超出 720px 画布不可点击；4) 战役插入机关导致 V1 旧存档 127/133 物体 ID 错位（js/data.js:114-116）。 |

#### 2. 代码审查结论
- **架构评估**：V2 延续了 V1 优秀的零外部素材与 sim/render/audio/main 四层解耦基因，代码量从 6 文件 2219 行扩充至 9 文件 5344 行（新增 js/i18n.js、package.json、test/sim.test.js）。纯仿真层 js/sim.js 仍保持严格零 DOM 与 Node 可测性，渲染粒子池改造也非常干练。但架构扩张中暴露出三处工程失控：1) js/main.js 从 447 行膨胀至 1064 行，耦合了 DOM 触控控制器、Canvas 全套菜单/构筑卡片/小地图/结算页、HUD 排版与主循环状态机，且旧式固定高度 drawMenu 未适配内容扩容；2) js/data.js 沿用全局递增计数 this.n++ 生成实体 ID，缺乏稳定坐标/语义 ID 设计，导致向战役插入机关直接破坏 V1 存档兼容，同时 buildDailyAbyss 缺少房间占位冲突矩阵校验；3) 确定性随机数未按子系统分流（关卡/构筑池/战斗 AI 混用同一 this.rng），使每日种子构筑确定性在真实游玩中失效。
- **亮点**：
  - js/render.js:5-11,40-51,165-184 的固定容量 800 粒子池（P_POOL）与 O(1) 尾交换回收写得非常扎实：双向交换保持池内对象引用不别名化、零运行时 GC 分配，且同步将 slashes/nums/rings/flashes 全部替换掉 splice。
  - js/sim.js:7-8,257-319 与 test/sim.test.js:29-109 将固定步长累加器（1/60s）下沉至纯仿真层，零 DOM 即可在 Node 中以毫秒级速度回归验证 30/60/120/144Hz 一致性、18 帧翻滚无敌帧与跨坑跃迁。
  - js/sim.js:665-795 的双环境机关形成了高质量涌现交互：燃油桶支持击飞、碰撞敌墙提前引爆、火池持续灼烧、破除裂缝岩壁、连锁引爆其他油桶与火盆，且能被铁壳冲锋、吐息弹幕、矿车与闪火多途径触发。
  - js/i18n.js（979 行）三语词典结构规整、键集合 100% 严格对齐，js/main.js:111-136 的 syncDomI18n 实现了切换语言时同步刷新 DOM 触控按钮与已打开 Canvas 菜单文案，且存档键（emberdeep.save.v2 / daily.v2 / lang.v2）与 V1 隔离写入避免覆写污染。
- **检出缺陷与风险**：
  - **[High] `js/data.js:358-401`**：每日深渊程序化生成器缺少占位冲突检测：矿车起终点（trackY=ry+1 或 ry+rh-2，startX=rx+1 或 rx+rw-2）直接与固定坐标木箱（rx+rw-2, ry+1）和宝箱（rx+rw-2, ry+rh-2）重合；怪物生成（392 行）仅避开前 2 座火盆，未避开第 3 座火盆（rx+8, ry+6）与全部实心燃油桶（z.solid=1）。对连续 30 天（150 层）实测发现 88 只怪物刷入实心格永久无法移动（79 次压油桶、9 次压火盆）、24 次矿车与宝箱重叠、59 次矿车与木箱重叠；今日种子 2026-11-25 (#F1A2) 第 1 层 (21,16) 与第 5 层 (46,17) 即复现卡死怪物，第 1/3 层复现矿车压箱。（影响：玩家在每日深渊几乎每局都会遇到卡死不动的怪物、矿车从实心宝箱穿模停驻或交互目标重叠，严重破坏关卡观感与挑战公正性。）
  - **[High] `js/main.js:464,481-495`**：drawMenu() 将面板高度硬上限设为 h=Math.min(580, 146+items.length*44+74)（MENU_Y=104，底边 y=684，y0=210）且无滚动/分页机制。V2 将护符由 6 种扩至 10 种，openEquip() 最多生成 3 武器 + 10 护符 + 关闭 = 14 行，openLamp() 最多 10 行：10 项时描述文本（y=678）即与页脚（y=670）重叠；11 项时条目冲出面板底框（694>684）；12-14 项时后续护符与关闭按钮彻底落出 720px 画布底边（y=738..826）且无法点击。（影响：战役中后期（6 宝箱+3 祭坛）或每日深渊收集 8 个以上护符后，装备界面底部护符与关闭按钮不可见且无法通过鼠标/触屏操作。）
  - **[High] `js/data.js:114-116`**：MB.prototype.put() 使用房间/区域共享自增计数器（this.id + '.' + k + (this.n++)）生成实体 ID。V2 在 buildZones() 中间插入了燃油桶、矿车与祭坛，导致战役 3 个区域共 127/133 个既有实体 ID 发生偏移（z0: 51/57、z1: 57/57、z2: 19/19，如 z0.crate7→z0.crate10、z1.brazier5→z1.brazier6）。但 js/main.js:7,35,71 仍直接读取 emberdeep.save.v1 旧存档并按 ID 恢复 flags.lit/chests/cracks/doors/dead。（影响：老玩家从 V1 存档点击「继续冒险」时，已点亮火盆、已开宝箱、已破暗门与单向近道会静默重置或错位映射到其他物体，甚至出现重复领取油瓶或近道重锁。）
  - **[High] `js/sim.js:36,811-855`**：openDraft() 直接调用主仿真共享的 this.rng 抽取 3 选 1 武器/护符/赐福（817/823/833/845 行），而该 RNG 同时被木箱掉晶（890 行）、掉落散射（509 行）和敌人 AI 冷却（1157/1172/1186 行）消耗。在 2026-11-25 种子下实测：直接开营地祭坛给出 [ember, flare, blade]，先打碎营地 1 个木箱再开同一祭坛即变为 [iron, cloak, crystals]，违背界面承诺的「同日 3 选 1 构筑池完全确定」（js/i18n.js:292,886）。（影响：每日深渊无法实现真正公平的同种子构筑复盘与竞速比拼，轻微操作差异即导致整局构筑池洗牌。）
  - **[High] `js/sim.js:625-656,1280,1288`**：终局 Boss 吞火者房（z2.final 与每日第 5 层 d4.boss）的 4 座火盆标记为 relight:true（js/data.js:300,431-433）。每当 Boss 吹灭火盆（1280/1288 行）玩家重新点燃时，G.ignite() 仍无上限累加 chain.count（5x、6x、8x…）并重复发放 c*30 积分、35 矿晶、+5/+8 生命回复与 100% 闪火充能，实测 2 轮重燃即刷至 chain=8、1050 分。（影响：玩家可在每日深渊第 5 层刻意拖延 Boss 战无限刷取每日最高分并近乎永生回血满能量，彻底破坏每日挑战积分榜与终局战平衡。）
  - **[Medium] `js/sim.js:275-279,312-314`**：G.update() 在每次固定步进前将 _latched 中的一次性输入全部取出并删除（312-314 行），随后调用 G.step(stepInp)；但 G.step() 在顿帧期间（this.hs > 0，275-279 行）直接递减 hs 并提前 return，未将输入写入 p.bufAtk/p.bufRoll。Node 实测在 hs=0.05s 期间触发 roll 后角色保持 idle 且 bufRoll=0。（影响：每次重击/大锤命中（hs=0.09s）、油桶爆炸（hs=0.06s）或受击（hs=0.08s）瞬间按下的翻滚、连击或喝药会被静默吞掉，损害类魂动作手感。）
  - **[Medium] `js/main.js:162,165-170,991-997`**：当玩家在移动端按住虚拟摇杆（touch.pid 非空）或长按攻击键（touch.atkHold=true）时触发宝箱卡片、祭坛 3 选 1、暂停或大灯菜单，updateTouchVisibility() 会移除 body.mode-play 使 #touch-ui 立刻变为 display:none（index.html:70），但全程未在模式切换时调用 resetTouch()（仅在 blur/visibilitychange 中调用）。（影响：移动端元素隐藏期间丢失 pointerup 事件会导致关闭弹窗返回游戏后角色持续朝单方向自动奔跑或无限挥刀，必须重新点按摇杆/攻击键才能解除。）
  - **[Medium] `js/main.js:151-158,753-754,787`**：isTouchEnvironment() 将 window.innerWidth <= 960 直接判定为触控环境（156 行），未要求任何触屏能力检测；一旦激活 touch-active，不仅在无触屏桌面半屏窗口强行覆盖虚拟摇杆和 6 个圆形触控键、关闭桌面按键引导（787 行），还将 260×64 武器 HUD 移至 wy=344（754 行，画布垂直中段 48%-57%）。（影响：桌面用户分屏游玩或缩小浏览器窗口时画面被无效触控控件遮挡且丢失操作提示，移动端武器栏也占据了左侧主视野黄金区域。）
  - **[Medium] `js/main.js:279-289,1033`**：切回前台时 visibilitychange 回调无条件执行 A.resume()（287 行），且主循环 1033 行每帧无条件调用 A.tick()，未检查当前是否处于 S.mode==='menu'（自动暂停态）；此外 window.blur（279 行）仅清输入未调用 openPause(true)。（影响：玩家切回标签页时虽停在自动暂停界面，但战斗鼓点与 BGM 立刻继续播放；多显示器 Alt-Tab 失焦（document.hidden 仍为 false）时战斗不会暂停，玩家会被怪打死。）
  - **[Medium] `index.html:20-30; js/main.js:700,746-759`**：顶部固定语言栏 #top-bar（top:8px，高约 32px，z-index:30）全状态常驻画面正中：实测 03_feature.png（693×390 移动横屏）中其底边已紧压 EMBERDEEP 主标题发光边缘；在全景地图模式（drawFullMap，js/main.js:700，标题 y=56）下桌面端与移动端均直接与区域标题重叠遮挡。此外英文模式下 emberBuff 固定 174px 背景框（747-749 行）装不下 'Ember Surge +40% 10.0s' 导致文字溢出，260px 武器框（756-758 行）对 'Miner\'s Great Hammer' 也极为局促。（影响：破坏全屏地图和移动端标题画面的视觉层次，英文环境下部分 HUD 文本越界出框。）
  - **[Medium] `js/sim.js:618-621,731`**：js/sim.js:618 规定同房间距离 <=4.4 格的未燃火盆会自动发射飞火连锁（z.sparks），但静态遍历战役全部 3 个区域显示任意两座火盆最近距离为 7.00 格（z2.final），战役中 0 处可触发，每日深渊 450 个房间中也仅 32 处触发；同时 js/sim.js:731 燃油桶移动碰撞检测传入 pit=false，被击飞入坑洞的燃油桶会悬停在 T.PIT 上方引爆并生成浮空火焰。（影响：精心绘制的火盆飞火传递演出在整条主线流程形同虚设，燃油桶悬空过坑也违背物理直觉。）
  - **[Low] `js/main.js:1017-1022; js/render.js:162-163`**：固定 1/60s 步进下渲染层直接读取离散的 g.p.x/y（未按 alpha=g.acc/g.fixedDt 做上一帧状态插值），而 R.update(dt, g) 按显示刷新率平滑插值相机 R.cam；此外 js/main.js:1018 单次 g.update(dt) 可能连续跑 2-3 个子步才调用一次 drain()，且 EMB.debug.bot.step() 按渲染帧而非固定步长调用。（影响：在 120Hz/144Hz 高刷屏上移动时角色相对相机存在轻微 60Hz 微抖动；低帧率单帧多子步拾取宝箱/踩楼梯会多推进 1-2 步后才切出弹窗，自动化 bot 在不同帧率下无法保持完全确定。）
  - **[Low] `js/sim.js:552-557; js/main.js:925`**：移动端 #btn-lantern 触发 doLanternAction()（js/sim.js:552-557），在闪火未满时优先执行 if (this.nearest()) this.interact()，导致靠近门/矿车/大灯时无法直接用提灯引火点燃旁边火盆或油桶（尽管已有独立 #btn-interact 键）；另 js/main.js:925 每日结算表格第 6 行左栏写最大连锁文案、右栏却填油桶/矿车数量与原始 emoji（💥/⛏），语义错配且跨平台字体渲染不统一。（影响：移动端战斗中贴近机关使用提灯易误触发交互；每日结算面板最后一行读数令人困惑。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：自动化实测（v2-playtest-results.json）表现稳健：初始 60 FPS、终态 61 FPS（画布 1280×720，移动端 693×390），加载 2697ms，全程 0 consoleError、0 consoleWarning、0 pageError、0 local404、0 externalRequest、0 弹窗异常，移动端同样 0 报错。Node 回归测试 test/sim.test.js 实测 10/10 项全通过，但用例偏重 happy-path（测试 1 仅在整数对齐时间点发恒定输入、测试 9 仅在 0 帧调用 openDraft），漏测了顿帧吞输入、游玩后祭坛 RNG 漂移、每日深渊刷怪占位冲突、V1 旧存档 ID 偏移及 relight 火盆无限刷分等关键边界。visibilitychange 虽成功派发，但因自动化流程停留在开场文字过场（startClick 为 null，02_gameplay.png 仍处 intro 态）未能实机触发战斗内自动暂停。
- **画面与交互体验**：对比 V1（01_initial.png / 02_active.png）与 V2（01_initial.png / 02_gameplay.png / 03_feature.png）：V2 标题画面成功整合了「每日深渊挑战」入口与当日种子徽章（2026-11-25 · #F1A2），顶部三语切换胶囊视觉质感不错且点击「中文」即刻生效（02_gameplay.png 过场切为简体中文并持久化 emberdeep.lang.v2）。但 V1 原本极其克制清爽的构图在 V2 出现多处 UX 倒退：1) 03_feature.png（693×390 移动横屏）中顶栏语言胶囊比例偏大，底边紧压 EMBERDEEP 标题发光区；2) 顶栏常驻覆盖全景地图标题；3) 护符扩容至 10 种后装备菜单无滚动条导致底部溢出画布；4) 英文 HUD 炽焰强化胶囊溢框；5) 触控 UI 仅在 mode-play 显现且缺少模式切换 resetTouch 保护。
- **玩法与手感**：玩法维度是 V2 最大亮色：燃油桶击飞引爆+火池、铁轨矿车碾压破盾与火盆 2/3/4 阶连锁奖励把原本偏单一的近战推进改造成极具爽感的环境连锁 ARPG，4 枚新护符（爆燃/疾风/锐刃/余烬）与 3 选 1 祭坛构筑也为战役和 5 层每日深渊带来了明确流派分化。但手感与平衡被 4 个硬伤拖累：顿帧期间吞掉缓存翻滚/攻击输入直接伤及高强度战斗节奏；每日深渊频繁出现卡死在油桶里的怪与压在宝箱上的矿车；第 5 层吞火者重燃火盆可无限刷分刷血；共享 RNG 破坏同日祭坛构筑确定性。修平这些漏洞后，玩法体验可稳上 9.0+。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 【阻断项-每日深渊防重叠】改造 js/data.js:352-402，为每个房间建立 Set/Uint8Array 占位表（标记火盆/轨道全段/油桶/障碍/木箱/宝箱），确保矿车轨道与箱/宝箱错行、怪物仅生成在无实心物且非轨道起点格，并在 test/sim.test.js 新增 100 天种子全图无卡怪/无重叠断言。
  - 【阻断项-装备与大灯菜单滚动】重构 js/main.js:464-496 的 drawMenu()/menuInput()，为超过 8 项的菜单增加视窗裁剪（ctx.clip）、滚动偏移 scrollTop 与滚轮/方向键跟随滚动，彻底解决 10+ 护符溢出面板与画布底边问题。
  - 【阻断项-V1 存档兼容】将 js/data.js:114-116 的实体 ID 从易偏移的自增序号改为基于类型与坐标的稳定 ID（或为 V1 旧存档编写一次性坐标映射迁移表，将 emberdeep.save.v1 转换为 v2 稳定 ID），并在 test/sim.test.js 增加 V1 存档迁移单测。
  - 【阻断项-每日构筑独立 RNG & 禁刷分】在 js/sim.js:811 openDraft(sourceId) 中改用 EMB.makeRng(this._seed ^ hash(sourceId)) 独立确定性流，使同日每个祭坛构筑池不受战斗消耗 RNG 影响；在 js/sim.js:625-656 限制 relight:true 火盆不再重复叠加积分/矿晶或设单房奖励上限，堵死第 5 层无限刷分漏洞。
  - 【P0 手感与暂停修复】在 js/sim.js:275-279 顿帧早退前仍将 stepInp.attack/roll 写入 p.bufAtk/p.bufRoll 或保留 _latched 至顿帧结束；在 js/main.js:287 仅于非暂停态恢复音频并在 A.tick() 跳过 S.mode==='menu'，同时在 window.blur 触发自动暂停；在模式离开 play 时强制调用 resetTouch() 并将 isTouchEnvironment() 移除无条件 innerWidth<=960 规则。
  - 【UI 排版修补】在 S.mode==='map' 或移动端标题屏自动收起/角落化 #top-bar，将 js/main.js:747 emberBuff 框改用 measureText 动态宽度，修正 js/main.js:925 每日结算表第 6 行的键值配对与纯矢量图标绘制。
- **V3 下一阶段演进方向**：
  - 基于 js/sim.js 纯逻辑确定性优势，升级每日深渊为完整「输入流录像（Input Replay）+ 幽灵回放 + 种子分享码」系统，支持一键导出/回放通关录像并校验防作弊分数，同时拆分 js/main.js 为 ui-hud.js / ui-menus.js / touch-controller.js 以降低单文件维护复杂度。
  - 补齐固定步长渲染插值（保存实体的 prevX/prevY 并按 alpha=g.acc/g.fixedDt 插值绘制）与自定义键位/手柄（Gamepad API）支持，并将火盆连锁机制深化为可主动触发的「油桶泼油导火索」与战役可触发的火盆飞火链（调整间距或由油桶作为中继导火点）。
  - 扩展每日深渊关卡拓扑（从当前线性 3 房升级为分支路线/秘室/风险回报祭坛），增加护符两两共鸣羁绊（如爆燃+余烬、疾风+追火）与 Boss 阶段专属机制提示及二周目灾厄词缀，构筑长线 Roguelite 重玩深度。

---

<a id="audit-the-tallow-deep"></a>
### The Tallow Deep V2 (`the-tallow-deep-v2`) — 审查评级：**A**

- **分类**：Action & Adventure / 3D 第一人称哥特恐怖肉鸽 | **源码位置**：[iterations/the-tallow-deep-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/the-tallow-deep-v2)
- **代码改动规模**：V1 (1 文件 / 6,692 行) → V2 (17 文件 / 9,954 行，+16 新增，~1 修改，语法错误 0)
- **四维评分对比**：综合 **9 → 9**（玩法 9→9.2 · 视听 9→9.3 · 手感 9→8.8 · 代码 9→8.7）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/the-tallow-deep-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/the-tallow-deep-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/the-tallow-deep-v2/03_feature.png)
- **总评**：V2 在双语本地化、空间声呐引导与肉鸽构筑上诚意十足，但指针回退误攻、49 处循环依赖与每日种子退化拖累了发布成色。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 重构移动与墙体碰撞为固定时间步长（1/60s 累加器） | **PASS** | js/core.js:12 定义 FIXED_DT=1/60；js/main.js:37-41,450-467 实现 60Hz 累加器（上限 0.25s、单帧最多 8 步防 spiral-of-death）并驱动 P.stepPhysics、敌人、幻影、Boss 与投射物，同时计算 physAlpha；js/player.js:91-100,172-332 将视角/离散输入（updateControls）与固定步长物理/分段扫掠碰撞（stepPhysics）分离，并在 js/main.js:639 对相机位置做 prevPos->pos 插值；切后台与暂停恢复均重置 physAccum=0。瑕疵：Trap/Door/Areas 仍在可变 sdt 外循环更新，且怪物未做插值。 |
| P0-2 | P0 | 补充 pointerlockerror 友好回退提示与 visibilitychange 自动暂停 | **PARTIAL** | js/core.js:324-329,338-362 监听 pointerlockerror 与 Promise 拒绝回调并激活 lockError/lockFallback，js/ui.js:283-299 显示中英回退横幅；js/main.js:77-88 在 visibilitychange 隐藏时重置 physAccum/lastT、调用 pause('tab') 并 suspend/resume AudioContext。但存在严重可用性缺陷：js/core.js:275-278 与 js/player.js:409-428 冲突导致回退模式下每次左键拖拽转视角首帧 dragMoved===0，必然误触发挥击或瞬间击发火器；同时切后台未清理 Input.dragging、Touch 状态及多个原生 setTimeout 计时器，且自动化实测中 visibilityTest 仅在主菜单触发而非局内实测。 |
| P0-3 | P0 | 第 1 层开局安全走廊加入 30 秒内渐隐实景引导（举灯 RMB、熄灯省油 F、信号弹致盲） | **PASS** | js/level.js:656,671 保证出生房及附近走廊不刷怪；js/main.js:199,214 在第 1 层初始化 run.onboard 状态；js/player.js:209-212,338-341,358-361 实时检测举灯、熄灯、耀斑三项演练完成状态；js/ui.js:302-337 与 css/style.css:398-424 呈现动态键位卡片、完成勾标、30s 倒计时进度条与末尾 2.2s 渐隐动画（全完成则 3.2s 后提前收起）。瑕疵：#onboard-guide 位置与 #subs 字幕及触控按键存在重叠，且演练耀斑实扣油量/理智无返还。 |
| P1-1 | P1 | 抽离界面词条与哥特叙事日志实现高质量简体中文 / English 实时切换 | **PASS** | 新增 1445 行独立模块 js/i18n.js，静态校验确认 UI_DICT.zh/en 键位与占位符 100% 对齐，且完整高质量汉化全部 22 篇哥特残页日志、30 件遗物、24 项恩赐、12 种道具、9 种武器、10 种词缀、8 种敌人、26 项成就、10 层名言及三结局；index.html:16-19 右上角切换胶囊与设置页均支持零刷新实时切换（01_initial.png 与 03_feature.png 实测呈现优雅哥特中文衬线排版）。瑕疵：P.name 未利用已存的 nameIdx 随语言切换，且确认弹窗 UI.confirm 未纳入 _screenState 导致切语言时异常关闭弹窗。 |
| P1-2 | P1 | 强化 The Wick-Eater 追逐空间听觉方位感、边缘心跳/声呐波纹提示及楼梯微光/声响引导 | **PASS** | js/audio.js:59-70,260-290 新增 penetrate 墙体穿透低通曲线（760Hz/0.84 增益）、stepEater 2100Hz 高中频 HRTF 方位颗粒层、eaterPulse 周期呼吸脉冲（js/enemies.js:403-408）及 stairDraft 阶梯冷风与银铃泛音；js/ui.js:340-427 在 #sense-canvas 实时绘制心跳血色暗角、食芯者持续方位光晕及多圈扩散声呐弧（食芯者绯红 3 环、阶梯淡蓝 2 环、普通怪琥珀 2 环），方位三角推导完全正确；js/level.js:461-470 与 js/world.js:731-748 为下层阶梯增设不可被食芯者熄灭的 staircold 幽蓝冷光与上升幽灵粒子，并配 #h-stair-cue HUD 提示（js/main.js:486-504）。瑕疵：第 10 层 Boss 房残留幽蓝楼梯冷光，且声呐/字幕强耦合于 Web Audio 初始化状态。 |
| P2-1 | P2 | 加入每日固定种子挑战（Daily Descent）、3 种开局职业/遗物与 localStorage 历史统计，并拆分清晰原生 ES 模块 | **PARTIAL** | 功能侧落地扎实：js/data.js:126,163-195,299-306 提供 3 个默认解锁职业（守灯人、新增拾荒者、异端学者）、3 件开局三选一遗物（蛾影铜像/枭羽护符/沙塞漏壶）及含 5 种每日预兆的 Daily Descent；js/core.js:8 启用独立前缀 tallowdeep.v2. 避免覆盖 V1 存档，js/meta.js 与 js/ui.js:673-712 完整呈现最深层、通关数、各职业战绩、每日记录与近期 10 局档案；单文件 6692 行拆为 17 文件（14 个原生 ES 模块）且 0 报错运行。但存在关键短板：dailySeed() 从 V1 的 UTC 日期退化为本地时区日期，升级恩赐（ui.js:961）与家传遗物（player.js:63）未走定种子 RNG 且守夜祭坛加成未隔离；同时模块拆分未做依赖倒置，遗留 49 条 ESM 循环引用闭环。 |

#### 2. 代码审查结论
- **架构评估**：V2 将 V1 6692 行（573KB）巨石 HTML 拆分为 index.html（98 行）、css/style.css（497 行）、serve.mjs（46 行）与 js/ 下 14 个原生 ES 模块（总计 9954 行、708KB），文件职责边界与可读性较 V1 显著改善，且独立了 tallowdeep.v2. 存档命名空间、完整保留了 WebGL2 HDR 管线与 Mesh/FBO 显存回收（disposeLevel/freeTarget）。但此次拆分本质上是对 V1 全局单例的「机械切片导出」，缺少事件总线或接口注入，导致 8 个核心业务模块间形成 49 条循环依赖闭环（如 textures.js<->renderer.js、audio.js<->world.js、main.js<->world/player/enemies/ui/meta），完全依赖运行时惰性访问规避 TDZ，难以针对核心物理/寻路/每日种子系统编写独立无头单元测试；同时因为改为原生 ES Module 加载，丧失了 V1 双击 file:// 直开能力且未配 Vite singlefile 打包脚本。
- **亮点**：
  - js/i18n.js（1445 行）本地化工程完成度极高：UI_DICT.zh/en 零缺键、零占位符错配，全部 22 篇哥特叙事残页、亡骸图鉴、遗物恩赐与三结局均具备地道阴郁的哥特文学质感，并由 UI.applyStaticI18n()/refreshCurrentScreen() 支持零刷新热切换。
  - js/audio.js:59-70,260-290 与 js/ui.js:340-427 构成极具匠心的听觉+视觉双通道追猎反馈：为食芯者脚步叠加 2100Hz HRTF 定位颗粒、为墙后声响新增 penetrate 穿透滤波、配合 #sense-canvas 方位精准的弧形声呐波纹与阶梯冷光/幽灵粒子，大幅缓解了暗黑迷宫迷路与受惊挫败感。
  - js/core.js:12 与 js/player.js:91-100,172-332 清晰区分了渲染帧级视角/离散输入（updateControls）与 60Hz 固定步长物理积分（stepPhysics），并对高速位移（如闪避）加入分段扫掠碰撞（subSteps）和相机插值（renderPos），同时在所有状态切换节点清零 physAccum。
  - js/core.js:8 采用 SAVE_PREFIX = 'tallowdeep.v2.' 与 V1（tallowdeep.v1.）严格隔离，js/meta.js:30-42 对读取的存档字段做了类型兜底与数组校验，且 js/renderer.js:256,496 与 js/main.js:126-129 完整释放 VAO/VBO/IBO/FBO/Renderbuffer。
- **检出缺陷与风险**：
  - **[High] `js/core.js:275-278 & js/player.js:409-428`**：Pointer Lock 失败启用回退操控（lockFallback）后，左键拖拽转动视角与左键攻击发生致命冲突：mousedown(button===0) 立即将 Mouse0 加入 Input.down/pressed 并将 dragMoved 置 0；同帧 Player.updateCombat() 检查 !(Input.lockFallback && Input.dragMoved > 8) 恒为 true，因此每次按住左键拖拽环顾四周都会首帧立即击发火器或触发近战起手并在移动超 8px 后自动挥砍。（影响：在 iframe、沙盒或禁用指针锁定环境下，玩家每转一次视角就浪费一发稀缺铅弹（并制造 30m 噪音引怪）或被迫空挥耗尽体力，导致 P0-2 的回退操控方案在实战中基本不可用。）
  - **[Medium] `js/level.js:705 & js/level.js:461-470`**：第 10 层 Boss 关卡生成函数 bossLevel() 调用 this.stairs(rng, L) 时会在竞技场墙壁挖出 C_STAIRS 格并向 L.lights 推入蓝色 staircold 光源（L.stairLight），随后第 705 行仅置 L.down = null 并从 L.niches 过滤掉下行壁龛，既未从 L.lights 移除 staircold 光源，也未把已挖空的 C_STAIRS 格子还原为 C_SOLID。（影响：最终 Boss 战场地边缘会凭空出现一个没有楼梯的凹室，并持续散发冷蓝色光晕与上升幽灵粒子，破坏圣母战暖橙烛火视觉氛围并误导玩家以为存在逃生楼梯。）
  - **[Medium] `js/data.js:300 & js/ui.js:961 & js/player.js:52-67`**：Daily Descent 存在确定性退化与公平性漏洞：(1) dailySeed() 由 V1 的 getUTCFullYear/Month/Date 改为本地时间 getFullYear/Month/Date；(2) UI.levelUp() 抽取恩赐仍调用未定种子的全局 FX.shuffle() 而非 runRng()；(3) Player.fresh() 将守夜祭坛永久数值加成及未定种子 FX.pick() 抽出的家传遗物直接带入每日挑战。（影响：跨时区玩家无法获得同一日种子与预兆，同种子玩家升级恩赐与开局战力也不一致，违背「今日所有行者共享完全相同的深渊」的核心承诺。）
  - **[Medium] `js/main.js:77-88`**：visibilitychange 切后台处理不彻底：仅清理 Input.down，未复位 Input.dragging、Input.pressed、Input.released 以及触控状态（Touch.sid/lid/state、Input.touch.mx/my）；同时 enterFloor（187 行）、descend（282 行）、summonHunter 钟声（298-299 行）与 onPlayerDeath（345 行）依赖原生 setTimeout，切后台或中途退回主菜单时不会被暂停或取消。（影响：触控玩家或回退拖拽玩家切出标签页返回后可能出现持续移动/视角卡死；死亡或切层过渡期间切后台会导致状态回调在后台静默触发甚至跨界面串台。）
  - **[Medium] `js/audio.js:77-88`**：视觉声呐波纹（UI.pushSonar）与空间声效字幕（UI.caption）写在 Sfx.play() 的 `if (!this.ok || !SFX[name]) return;` 守卫之后。（影响：若浏览器禁用音频、无音频输出设备或 AudioContext 初始化失败，玩家会连带丧失全部空间字幕与食芯者/阶梯的视觉声呐提示，破坏无障碍与静音游玩体验。）
  - **[Medium] `js/player.js:71-73,84 & js/ui.js:893,920,1030,1051`**：Player.fresh() 虽然特意存储了 nameIdx 字段用于中英行者姓名映射，但后续任何读取点（行者属性页、玛莲未寄信件 locNote、典籍残页、死亡墓志铭）均直接消费建档时写死的 P.name 字符串而未按当前语言动态解析 nameIdx。（影响：局内实时切换中英文后，文本出现明显语种撕裂（如英文信件称呼「Dear 马蒂亚斯」、中文墓志铭显示「此处长眠着守灯人Matthias」）。）
  - **[Medium] `js/ui.js:98-120,755-758`**：UI.confirm() 打开二次确认弹窗时未更新 this._screenState，且 refreshCurrentScreen() 缺少 case 'confirm' 分支。（影响：玩家在「放弃降临」或「清除全部存档」确认对话框打开期间点击右上角中英切换按钮，确认框会被意外关闭并强制跳回暂停菜单或典籍界面。）
  - **[Medium] `css/style.css:196,363-369,398-424`**：新增 V2 HUD 元素与既有布局存在多处重叠隐患：#onboard-guide（bottom:118px）与空间字幕 #subs（bottom:17%，720p 下约 122px）高度完全重合；宽 <=680px 或 body.touch 触控模式下，三行堆叠的新手引导与虚拟按钮区（bottom:120-238px）及 #lockhint（top:58%）相互遮挡；视口宽度 <=1120px 时固定定位的 #lang-switch（z-index:55）会覆盖日志/商店弹窗右上角提示与先令余额。（影响：开局前 30 秒若触发字幕或触控/小屏游玩，关键操作指引与交互提示互相遮盖，移动端与小窗口观感明显受损。）
  - **[Medium] `js/main.js:450-473 & js/world.js:496-500 & js/enemies.js:285-294 & js/player.js:323-324`**：固定步长仿真与插值覆盖不完整：(1) Trap.update()、Door 碰撞盒开关、Blessed Salt 推斥区与下楼判定仍运行在可变 sdt 外循环中；(2) 仅玩家相机做 prevPos->pos 插值，Enemy/Boss/Proj 均直接按离散步长坐标渲染；(3) 卡顿帧单次跑多步物理时，player.js:323 在首个子步用整帧鼠标转向角除以 1/60s 计算角速度 dyaw。（影响：低帧率高速闪避时可能穿模越过 0.45m 捕兽夹；120Hz/144Hz 高刷显示器上敌人移动出现 60Hz 微抖动；卡顿瞬间提灯摆动幅度异常放大。）
  - **[Medium] `js/ (49 条 ESM 循环依赖)`**：14 个 ES 模块间存在 49 条循环 import 闭环（包括 textures.js<->renderer.js、audio.js<->world.js 及 main.js 与 world/player/enemies/ui/meta 的全互联）。（影响：模块强耦合导致重排初始化顺序极易触发 TDZ ReferenceError，无法在不启动 WebGL/DOM 的条件下对核心游戏逻辑进行独立单元测试或局部复用。）
  - **[Low] `js/i18n.js:1241 & js/world.js:653-667`**：每日预兆 gilded 的中文文案承诺「全层先令产出 +35%，商贩常携珍品」，英文文案仅写 +35% shillings，而 rollShop() 与 level.js:394 均未检测 omenId === 'gilded'。（影响：中文玩家预期商贩必出或携带高稀有度货品但实际未生效，属于半成品文案与逻辑脱节。）
  - **[Low] `js/meta.js:123`**：recordRunEnd() 更新 dailyBest 时，若当日已有通关记录（cur.won===true），再次换用其他职业挑战并在第 10 层失败会满足 `else if (run.floor >= cur.floor)`，从而覆写通关记录的 cls 与 relic。（影响：典籍「每日降临记录」中当日通关的职业徽记被后续失败局错误替换。）
  - **[Low] `index.html:62 & js/ui.js:814 & js/main.js:64`**：#fps 元素在 HTML 中固定带有 hidden 类，仅在设置面板点击开关时切换显隐，boot 阶段未读取已持久化的 SETTINGS.showFps 状态进行初始化。（影响：开启「显示帧率」并刷新页面后帧率面板消失，必须手动关闭再重开才能恢复显示。）
  - **[Low] `js/ui.js:326-336 & js/player.js:345-362 & js/i18n.js:111,624`**：第 1 层新手引导条每秒整块替换 #onboard-guide.innerHTML 导致进度条 CSS transition 失效并呈阶梯跳变；演练信号耀斑会实扣 12.8–16 点灯油（异端学者扣 10 点理智）且开局空走廊无补偿；此外指针锁定失败提示 hudLockErrSub 硬编码了 RMB/F/R/Esc 键名而非动态读取 actKey()。（影响：引导体验存在细微割裂感，新玩家按提示完成教学反而开局白损一格宝贵灯油/理智，自定义改键玩家看到的回退按键提示失真。）
  - **[Low] `js/player.js:617,625,630 & js/enemies.js:290,592 & js/renderer.js:626 & serve.mjs:24`**：渲染热路径每帧在 drawViewmodel/Enemy.draw/Boss.draw/drawTitleFigure 中新建多个 M4.create() Float32Array(16)，flushSprites 每帧调用 Array.from(...).sort() 分配临时数组；另外 #sense-canvas（ui.js:351）未乘 devicePixelRatio 在高分屏略显发虚；本地开发脚本 serve.mjs:24 路径校验 `!full.startsWith(__dirname)` 缺少尾部 path.sep。（影响：粒子与怪物密集场景下增加不必要的 GC 抖动，高分屏声呐弧线边缘锯齿感偏重，本地开发脚本存在同前缀兄弟目录穿越边界隐患。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：基于 data/v2-playtest-results.json 实测遥测：本地 HTTP 启动加载耗时 2813ms（较 V1 程序化构图持平），首屏与主菜单均稳定跑满 61 FPS，全程 0 Console Error、0 Console Warning、0 Page Error、0 404 请求、0 外部网络请求、0 弹窗阻塞，稳定性优秀。但需严肃指出自动化测试覆盖盲区：由于开屏门禁 #scr-loading 仅靠全屏 pointerdown/keydown 跳过而无语义化 <button>，自动化脚本 startClick 为 null，02_gameplay.png 滞留开屏页、03_feature.png 仅进入主菜单，visibilityTest 亦是在主菜单而非实际 3D 局内派发，且遥测未记录 mobileDom——因此实际战斗、第 1 层引导与切后台自动暂停均依赖源码逐行复核才暴露出前述隐患。
- **画面与交互体验**：对比 V1（01_initial.png / 02_active.png）与 V2（01_initial.png / 03_feature.png）实测截图：V2 完美保留了 V1 标志性的黑底摇曳孤烛开场与实时 3D 烛光砖墙礼拜堂主菜单背景，中文字体栈（Songti SC / Noto Serif SC）与复古暖金配色高度契合，「烛油深渊」大标题、每日种子预兆条与底部四项生涯统计条在 1280×720 下层次清晰、零截断溢出，整体商业质感更胜 V1。但代码审计揭示局内与窄屏布局仍有硬伤：#onboard-guide 与 #subs/触控按钮重叠、<=1120px 宽时右上角 #lang-switch 遮挡弹窗右上信息、第 10 层 Boss 房残留蓝色幽光，且缺少实际局内与移动端 390px 截图佐证。
- **玩法与手感**：玩法与恐怖体验维度进步显著：60Hz 固定步长配合分段扫掠碰撞消除了低帧率穿墙与提灯摆动发散；3 个开局即玩职业（尤其新职业「拾荒者」高移速+低脚步噪音+燧发手枪+35% 搜刮）叠加 3 选 1 开局遗物大幅丰富了首局流派构筑；食芯者空间听觉定位（HRTF 2100Hz 颗粒+穿透滤波+周期呼吸脉冲）、边缘心跳/声呐弧与阶梯冷光导引协同发力，把 V1「黑灯瞎火纯靠运气找楼梯」的痛点转化为高张力听声辨位博弈。主要扣分点在于回退模式下拖拽视角误攻/开火严重破坏非指针锁定手感，每日挑战确定性未闭环，以及开局演练耀斑实扣资源。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 修复 Pointer Lock 回退拖拽与攻击冲突（js/core.js:275-278 & js/player.js:409-428）：在 lockFallback 模式下，mousedown(0) 先仅记录 dragStart 而不立即置 Input.pressed/down('Mouse0')，仅在 mouseup 且 dragMoved <= 8 时派发单次攻击（或改用 Space/左键点按、右键拖拽视角），彻底根除转视角误开火。
  - 清理第 10 层 Boss 房幽蓝楼梯冷光泄漏（js/level.js:705）：bossLevel() 仅对 L.start 生成上行楼梯而不调用通用的 this.stairs() 生成下行楼梯，或显式移除 L.stairLight 并还原 C_STAIRS 格子为 C_SOLID。
  - 闭环 Daily Descent 确定性与公平性（js/data.js:300, js/ui.js:961, js/player.js:52-67, js/meta.js:123）：dailySeed() 恢复 UTC 日期；UI.levelUp() 改用 runRng() 洗牌；每日模式禁用或独立统计守夜祭坛加成并定种子化家传遗物；补齐 gilded 预兆商贩珍品逻辑或统一中英文案；修复当日已通关后重开失败覆盖 cls/relic 的条件判断。
  - 解耦视觉声呐与 Web Audio 守卫（js/audio.js:77-88）：在 !this.ok 分支前先派发 UI.caption() 与 UI.pushSonar()，保障静音/无音频环境下无障碍提示与声呐波纹稳定生效。
  - 补全多语言与 HUD 布局细节：基于 P.nameIdx 实现动态行者名（js/player.js & js/i18n.js）；将 UI.confirm 纳入 _screenState 防止切语言关闭确认框（js/ui.js:98-120,755）；调整 #onboard-guide 与 #subs、触控按钮层级间距（css/style.css:196,398-424），并将引导演练期间的首次耀斑设为免费（不扣油/理智）；在 visibilitychange 中同步复位 dragging/Touch 状态并改用游戏内时钟替代关键 setTimeout；boot 时应用 SETTINGS.showFps 显隐。
- **V3 下一阶段演进方向**：
  - 引入清晰分层架构与事件总线（打破 49 条 ESM 循环依赖）+ Vite singlefile 双产物构建：抽离不可变状态/事件派发器（EventBus）使 physics/level/rng/daily 可在 Node 下跑确定性单测与碰撞回归测试，同时恢复 V1 式的单文件便携分发包并保留源码模块化。
  - 深化核心玩法与每日挑战生态：新增「无尽深渊（Endless Abyss）」十层后循环挑战与种子码导入/分享（支持粘贴种子与导出通关战报卡片 PNG/JSON），并补充更多职业专属遗物联动与局内可交互环境机关（油桶引爆、断闸阻隔食芯者）。
  - 升级高刷插值、渲染热路径与移动端一等适配：为 Enemy/Boss/Proj 补齐 prevPos 渲染插值并将 Trap/Door 迁入 60Hz 固定步长循环；复用渲染矩阵池与 TypedArray 粒子索引排序消除每帧 GC；在 #scr-loading 提供语义化入口按钮并重构移动端 HUD 安全区与触控按键自适应布局，配合 Playwright 端到端自动进入第 1 层实战与切后台压测。

---

<a id="audit-crash-quota"></a>
### Crash Quota V2 (`crash-quota-v2`) — 审查评级：**B**

- **分类**：Racing & Flying / 3D 车辆形变破坏德比 | **源码位置**：[iterations/crash-quota-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/crash-quota-v2)
- **代码改动规模**：V1 (26 文件 / 22,947 行) → V2 (27 文件 / 25,499 行，+1 新增，~16 修改，语法错误 0)
- **四维评分对比**：综合 **9 → 8.8**（玩法 9→9.2 · 视听 8.5→8.8 · 手感 9→8.3 · 代码 9.5→8.9）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/crash-quota-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/crash-quota-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/crash-quota-v2/03_feature.png)
- **总评**：内容扩张诚意十足（港口新图、3D展台与拆件均真落地），但标题裁切、中英混杂与清理/波次缺陷拖累了收口，修复后方可上线。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 加入「60 秒标准考核 / 自由破坏沙盒 / 无尽连击加时」三种模式 | **PARTIAL** | 三模式核心规则、独立计分键（main.js:50-72）、沙盒免费修复/自动重建（game.js:284-288,583-593,733-738）、无尽连击加时与敌车波次复活（config.js:93-143, game.js:144-151,599-616）均已落地且在标题/结算页可切换（ui.js:184-187,250,300）。但存在两处明显缺陷：① game.js:347-357 在全清 40 假人时立即调用 respawnGoneDummies()，而 dummies.js:1161 仅复活 state==='gone' 的假人，导致刚撞飞/倒地（12s lingerTime）的假人复活数为 0，空场长达 12 秒却弹窗「Fresh batch deployed!」，且 game.js:620 每 2.5s 在 remaining<=8 时提前补刷使波次全清赏金几乎不可达；② 倒计时阶段暂停时 ui.js:910 仍显示结算按钮，点击后 game.js:752 返回 false 导致直接退出暂停且丢失倒计时数字。 |
| P0-2 | P0 | 升级选车界面，增加 3D 实车旋转展台与质量/极速/装甲属性条对比 | **PASS** | view.js:66-93 构建带 4 盏地灯底座、黑黄警示斜面转盘、校准十字线与中心轮毂的 3D 旋转展台，view.js:236-259,418-427,660-665 实现车库恒定展厅机位与带惯性衰减的拖拽旋转（ui.js:723-743）；ui.js:28-57,196-204,746-810 落地车辆快捷标签与 4 项连续对比进度条（撞击质量、极速、装甲耐久、加速爆发），附具体数值、MAX 峰值徽章与全车队竖线刻度（.metric-tick），02_gameplay.png 实测画面清晰可用（次要瑕疵：车库水平键盘导航被拦截、顶栏略压皮卡车顶、文案中英混杂，均已单列缺陷）。 |
| P0-3 | P0 | 完善 renderer.js/world.js 地图卸载资源清理（GPU 缓冲/纹理 dispose） | **PARTIAL** | GPU 侧清理表现扎实：renderer.js:1070-1105,1185-1202 在 destroyMesh/destroyTexture 中先解绑 VAO/VBO/IBO 与活动纹理单元再删除 GL 对象，并清空绘制对象池 items[] 中残留引用，新增 destroyMeshes() 与 resourceCounts()；view.js:100-108,158-163,637-650 完整销毁地形、贴花、区块、检查门、动态车体与胎痕，截图实测由 Bashwell 切至 Stormharbor 后 GPU 资源计数由 MESH:189/TEX:1 净降至 MESH:103/TEX:1 且 GL:0。但 CPU 侧 world.js:1089,1120 与 world-harbor.js:668,696 存在典型闭包 Bug：dispose() 仅重写局部变量 queryColliders 而未覆盖 worldObj.queryColliders，实测 dispose() 后查询仍返回 75/92 个残留碰撞体，且 minimap.js:51,203 持续持有旧 world 引用直至下局开跑。 |
| P1-1 | P1 | 新增第 2 张风格迥异的试验场地图（如港口集装箱区/跳台场），带差异化地面摩擦与跳台 | **PARTIAL** | 新增 700 行 src/game/world-harbor.js 与 world-art.js 暴雨港口美术管线（暴雨洋面、2 艘远洋集装箱货轮、西侧峭壁灯塔、4 座海上风机、4 座跨轨龙门吊、油罐区与 1355m 码头环线），落地 5 种差异化摩擦地面（config.js:37-41：wetAsphalt 0.82、wetConcrete 0.87、steelDeck 0.68、puddle 0.55+水阻 0.28、gravel 0.74）及配套雨滴/水花/钢板火花 FX（game.js:443-470,691-699）与水花/金属啸叫音效（audio.js:1220-1270），5 台 AI 120s 无头实测全员零卡死顺畅刷圈（1.55–2.31 圈）。但存在两处硬伤：① world-harbor.js:122-128 龙门吊支腿 (87.8,-88.5) 侵入 5 号跳台之一 Gantry Rail Vault (91.5,-106) 入口前 12.5m 助跑走廊左侧；② 标题页暴雨港口卡片文字在 1280×720 截图中明显右溢出裁切且移动端未折行。 |
| P1-2 | P1 | 在 car-art.js/vehicle.js 深化局部损伤（引擎冒黑烟降速、高速侧撞车门/保险杠碎片飞散） | **PARTIAL** | vehicle.js:93-94,207-210,663-734 实现 4 部位损伤区（engine/rear/leftDoor/rightDoor），引擎损伤 >30% 线性衰减极速（最高 -18%）与起步加速（最高 -15%）并冒黑烟（game.js:480-491），受损/修复支持 car-art.js:769-805,912-989 保险杠/后视镜/车门号牌几何坍缩隐藏、水密车门内凹碳黑腔体与引擎盖熏黑（8 款车全测 0 NaN 且修复零误差还原），配合 fx.js:405-413 飞散车门/保险杠碎片与 +250 拆件加分。但 vehicle.js:396-409,515-533,713 存在明显物理判定盲区：墙体侧撞仅在夹角 <1° 时取边中点，≥2° 时 supportPoint 退化为单车角（\|nzCar\|=1.0）导致无法通过 Math.abs(nzCar)<0.68 车门检测；场地边界碰撞更恒取单极值角点，0° 25m/s 正侧撞墙仍误算为引擎受损而绝不掉门（仅车对车 T-bone 稳定掉门）。 |

#### 2. 代码审查结论
- **架构评估**：V2 在保持 V1 零第三方依赖、纯原生 ESM + 零 GC 热路径与确定性固定步长（60Hz / MAX_STEPS_PER_FRAME=4 / dt<=0.1s）优秀骨架的前提下，净增 1 个新文件（src/game/world-harbor.js，701 行）与 2552 行代码（总计 27 文件、25499 行）。world.js 通过 WORLD_HELPERS 注入契约将暴雨港口地图解耦为独立模块，AI 曲率速度曲线（ai.js:407-408）无缝读取新地表摩擦参数，STORAGE_PREFIX 更换为 crash-quota-v2-fable: 避免污染 V1 存档，visibilitychange/blur 链路完整释放输入并挂起 AudioContext。但本次迭代在收口质量上显著低于 V1 的 9.5 水准：多处新增逻辑未经充分边界单测（world.dispose 闭包遗漏、假人波次刷新状态机错配、侧撞接触点量化盲区、暂停倒计时结算漏判），UI 层直接向英文原模板硬拼中文词条且常驻生产态性能调试浮窗并轮询 gl.getError()，拉低了整体工程洁净度。
- **亮点**：
  - 零泄漏 WebGL2 切换清理管线（src/engine/renderer.js:1070-1105,1185-1202 & src/view.js:100-108,158-163,637-650）：销毁 Mesh/Texture 前主动解绑状态并重置对象池 items[] 悬挂引用，跨地图切换实测 GPU 网格由 189 精准回落至 103、纹理恒定 1 张且 GL 错误码为 0。
  - 水密无撕裂局部车体拆件方案（src/art/car-art.js:769-805,912-989）：通过记录外挂件顶点区间（保险杠/后视镜/门牌）内部坍缩隐藏 + 车门蒙皮内凹 0.13m 着深钢灰 + 引擎盖渐变熏黑，在保持 K=13 放样车身拓扑不变与零动态内存分配的同时实现可逆局部破坏（全部 8 款车型验证 0 NaN 且修复零误差复原）。
  - 多地图契约复用与 AI 自适应湿滑物理（src/game/world-harbor.js & src/game/ai.js:407-408 & src/sys/audio.js:1220-1270）：新港口地图完整复用了路网、碰撞、小地图、AI 与合成音频管线，AI 自动按湿滑柏油/钢板/积水抓地力重新规划弯速，120 秒压测 5 台原型车 0 卡死。
- **检出缺陷与风险**：
  - **[High] `src/game/world.js:1089,1120 & src/game/world-harbor.js:668,696`**：world.dispose() 存在闭包变量重赋值失效 Bug：worldObj.queryColliders 在对象字面量创建时已按值绑定 buildColliderIndex 返回的旧函数，dispose() 内仅执行局部变量重赋值 queryColliders = () => 0 而未覆盖 worldObj.queryColliders。实测 dispose() 后调用 world.queryColliders(x, z, 250, out) 仍返回 75（Bashwell）/ 92（Harbor）个碰撞盒；且 src/ui/minimap.js:51,203 会持有已卸载 world 的引用直至下局开跑重绘。（影响：地图卸载后旧地图静态碰撞空间哈希表与全部碰撞对象无法通过接口解绑释放，既构成 CPU 侧内存滞留隐患，也会令任何误访问已销毁 world 的查询读到脏碰撞数据。）
  - **[High] `src/game/world-harbor.js:122-128,207`**：暴雨港口地图 2 号跳台 Gantry Rail Vault（中心 (91.5,-106)、yaw=π、halfWidth=3.8，有效车道 x=87.7..95.3）的助跑道与 Gantry Alley 跨路龙门吊东北支腿（(87.8,-88.5)，hx=0.85, hz=0.85，占据 x=86.95..88.65）发生几何重叠，支腿直接立于跳台入口前 12.5m 左侧助跑线上。（影响：玩家沿赛道顺势靠左冲刺上跳台时会直接迎头撞上不可破坏的龙门吊钢腿，打断飞跃节奏并造成非预期重伤。）
  - **[High] `src/game/game.js:347-357,617-625 & src/game/dummies.js:1156-1180`**：沙盒/无尽连击加时模式的假人波次刷新存在逻辑断层：当 40 个假人全部被撞倒（dummies.remaining===0）时，刚被击飞的假人处于 fly/down 状态（需等待 DUMMY.lingerTime=12s 才变为 gone），但 respawnGoneDummies() 仅复活 state==='gone' 的假人。无头实测全清 40 人后立即触发「ALL DUMMIES BONKED · WAVE 2 / Fresh batch deployed!」并加波次，但实际复活数为 0，场地长达 12 秒无假人可撞；同时 game.js:620 每 2.5s 在 remaining<=8 时提前补刷 gone 假人，导致全清波次奖励（+3,000）在常规游玩中几乎无法触发。（影响：无尽连击加时模式高度依赖撞击假人续秒，全清播报「新批次已部署」却出现长达十余秒的空场期会直接导致连击断裂与冤枉超时。）
  - **[High] `style.css:3085-3087,3146-3156,3522-3543 (01_initial.png, 03_feature.png)`**：标题页地图选择卡片文字右溢出裁切且移动端缺少折行规则：.pill-map .pill-title 设置了 white-space: nowrap，与 .pill-code 同排于 .pill-top 且无 flex-wrap/overflow 控制，导致 1280×720 桌面实测截图中「暴雨港口集装箱撞击场 STORMHARBOR」卡片的 STORMHARBOR 及「5 跳台」被右边框裁切溢出；且 @media (max-width: 759px) 仅将 .mode-pills 降为单列，遗漏了 .map-pills，窄屏手机将强行维持两列导致严重挤爆。（影响：游戏首屏即暴露肉眼可见的文字截断，严重拉低产品第一印象，且移动端标题页地图卡片不可读。）
  - **[Medium] `src/game/vehicle.js:396-409,515-533,713-733`**：高速侧撞车门脱落存在显著角度盲区：collideVehicleWorld 使用 supportPoint() 寻找最深车角，仅当两角投影差 <0.08m（车长 4.6m 下约 1° 夹角）才返回侧边中点，实测与建筑/护栏以 ≥2° 夹角 25m/s 侧撞时接触点退化为单个车角（|nzCar|=1.0），直接跳过车门区条件 Math.abs(nzCar)<0.68 而误判为车头/车尾损伤；场地外墙边界（vehicle.js:522-533）更始终取单一极值角点，即使 0° 正侧面高速撞墙也完全不触发车门损伤与掉门。（影响：P1-2 核心卖点「高速侧撞车门飞散」在撞击墙体/护栏场景下极难触发，仅车对车 T-bone 碰撞表现正常，削弱了破坏爽感与预期一致性。）
  - **[Medium] `src/ui/ui.js:134-135,249-304,416-445,746-819 & src/game/game.js:228-248,865-900`**：多语言切换完全缺失且全界面中英严重混杂：V2 新增的模式/地图/车库属性名/暂停结算项直接写死简体中文，而右键位图、车评简介、核心 CTA（SELECT CAR & START / LAUNCH SHIFT / PICK YOUR RIDE）、HUD 标签（WET QUAY · 82% / ENG SMOKE）、全部局内 Toast 与 <html lang="en"> 均保留英文；此外暂停菜单的键位说明（ui.js:289）在沙盒模式下仍硬编码显示 Recover -3 s / Repair -8 s，与实际免费机制冲突。（影响：视觉语言体系割裂感强烈，缺乏国际化开关，且暂停页误导沙盒玩家以为修复/复位仍会扣时。）
  - **[Medium] `src/main.js:339-354 & style.css:3500-3520 (01_initial.png, 02_gameplay.png, 03_feature.png)`**：调试遥测条 .perf-stamp 常驻正式界面并在渲染主循环中定时调用 gl.getError()：updateTelemetry() 每 1.5s 执行一次 gl.getError()（部分 GPU 驱动会触发同步管线停顿），并永久在右下角显示 60 FPS · MESH:xxx · TEX:1 · GL:0；在 900–1160px 桌面窗口下与底部居中快捷键条 .hud-hint 发生重叠，在移动端 .is-touch 模式（小地图已移至左上）仍以 --map 偏移悬浮在右下触控踏板区附近。（影响：既引入无谓的 WebGL 同步查询风险，又破坏画面沉浸感并在中窄屏与移动端造成 HUD/触控遮挡。）
  - **[Medium] `src/ui/ui.js:956-965`**：车库界面的键盘/手柄左右导航被硬拦截：ui.js:956-965 在 current==='garage' 时将全部 left/right 按键无条件导向 stepCar(-1/+1) 并立即 return，阻止其进入通用空间焦点移动 move('left'/'right')。（影响：键盘与手柄玩家进入车库后无法通过方向键/十字键水平切换顶部新增的双地图按钮（晴空工业试验场 / 暴雨港口），只能依赖鼠标或触屏点击。）
  - **[Medium] `style.css:868,1383-1422,3223-3259 (01_initial.png, 02_gameplay.png, 03_feature.png)`**：标题底栏与车库顶栏/底卡局部排版退化：主按钮文案由 START SHIFT 加长为 SELECT CAR & START 后挤窄 .title-actions 两侧 1fr 列，导致最高分标签出现孤字折行且 SOUND ON / MUSIC ON 从 V1 的横排被迫折成两行竖排；车库界面（02_gameplay.png）顶部的 .garage-subbar 轻微压到皮卡 MULE 车顶，.garage-tabs-wrap 在 760–1100px 宽度缺乏折行或隐藏断点易撞中栏，.car-id 仅占 0.85fr 使两句英文车评挤成 4 窄行。（影响：对比 V1 原本干净利落的工业警示牌构图出现明显排版回退，信息密度与呼吸感下降。）
  - **[Medium] `src/main.js:92-115,286-297 & src/ui/ui.js:909-911 & src/game/game.js:751-755`**：暂停提前结算与热切地图存在状态机缺口：① 沙盒/无尽模式允许在 3-2-1 倒计时阶段暂停，但 ui.js:910 仅凭 activeMode 显示「结算本局 · End Shift」，未校验 game.state==='racing'；倒计时内点击该按钮后 game.endSession() 返回 false，main.js:289-295 直接切回 race 屏幕却漏掉 resume() 中的倒计时数字重显逻辑；② main.js:97-112 switchMap() 会 dispose 并置空 game，但仅在 title/garage/results 态重建 attract 局，若在 race/pause 态通过全局句柄调用将导致下一帧 main.js:394 读取 game.input 抛空指针异常。（影响：倒计时暂停点结算会产生“点完没结算且倒计时数字消失”的困惑体验；调试或后续扩展在局内切图会直接触发致命异常进入报错页。）
  - **[Low] `src/game/game.js:224,486 & src/art/world-art.js:1427`**：局部视觉细节与数据配置未完全对齐：① game.js:224,486 引擎黑烟发射点恒取车头 +halfLength*0.62，与 car-art.js:782 及 vehicle.js:684 对后置引擎原型车 TAILGATER（wedge）引擎区的定义不符；② world-art.js:1427 绘制龙门吊支腿时硬编码橙色 #e85d12，忽略了 world-harbor.js:118,126 为黄色与青色龙门吊配置的独立配色。（影响：后置引擎敌车出现尾部熏黑却车头冒烟的违和细节，港口多座龙门吊支腿与横梁撞色略显粗糙。）
  - **[Low] `src/game/dummies.js:1164-1176`**：respawnGoneDummies() 复活假人时未重置路径索引（pathIndex/pathDir）、卡阻避障状态（stuck/detour）及动画权重（d.anim.splay/tumble），且直接写回未经 resolveStatic() 校正的原始 postX/postZ 坐标。（影响：假人复活首帧需依赖后续阻尼逐步从倒地姿态收敛回站立姿态，且未来地图若出生点贴墙可能复现卡墙。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：自动化实测（1280×720，v2-playtest-results.json）录得首帧与终帧均稳锁 61 FPS，loadMs 2732ms，0 Console Error、0 Console Warning、0 Page Error、0 Local 404、0 外部请求；截图右下遥测验证 Bashwell -> Stormharbor 切图后 GPU 网格由 189 净降至 103、纹理维持 1 张且 GL:0。补充无头 Node.js 压测（2 地图 × 3 模式各 45s 仿真 + Harbor 120s AI 巡航 + 全 8 车型拆件测试）确认 0 NaN、AI 0 卡死。需特别指出：自动化脚本点击 SELECT CAR & START 后停留在车库页（02_gameplay.png），随后切回标题页切换港口+沙盒（03_feature.png），并未进入真实局内驾驶测试，且遥测缺少 visibilityTest 与 mobileDom 字段，属于实测覆盖缺口。
- **画面与交互体验**：对比 V1（01_initial.png / 02_active.png）与 V2（01_initial.png / 02_gameplay.png / 03_feature.png）：3D 实车展台（02_gameplay.png）与暴雨港口远景货轮/龙门吊/暗色湿滑码头（03_feature.png）视觉升级显著，车库 4 维属性条与车队刻度对比直观专业。但 UI 收口明显退步：01_initial.png 与 03_feature.png 首屏暴雨港口卡片右侧文字被直接裁切、底部主按钮拉长挤爆了原本横排的 SOUND/MUSIC 开关与最高分牌、中英文硬拼接随处可见、右下角常驻调试性能黑条破坏了工业警示牌美术一致性，且 02_gameplay.png 顶部地图条略微遮挡皮卡车顶、车评被挤成 4 窄行。
- **玩法与手感**：玩法骨架扩张极有含金量：自由破坏沙盒（免扣时修复/自动重建）与无尽连击加时（45s 生死连击续命）彻底打破了 V1 单一 60 秒 Demo 的耐玩天花板；Stormharbor 5 种湿滑/钢板/积水地表从 100% 降至 55% 抓地并叠加水阻、水花与金属啸叫，操控漂移差异真实可感；引擎受损降速与 T-bone 撞飞车门/保险杠的拆件反馈极爽。但受制于 Gantry Rail Vault 跳台左助跑撞龙门吊腿、无尽模式假人全清 12s 空窗期与墙体侧撞 ≥2° 不掉门三处缺陷，实玩体验尚未完全兑现设计上限。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 修复 world.dispose() 闭包泄漏（src/game/world.js:1120 & src/game/world-harbor.js:696）：改为 worldObj.queryColliders = () => 0 并清空 ramps/checkpoints/spawns 等数组，同时在 minimap.js 增加 clearWorld() 在切图时释放旧 world 引用。
  - 修正暴雨港口跳台阻挡（src/game/world-harbor.js:207）：将 Gantry Rail Vault 跳台右移至 x=94.5 或将龙门吊支腿（line 122）北移/收窄，确保跳台前 18m 完整宽度零静态障碍。
  - 修复无尽/沙盒假人波次空窗（src/game/dummies.js:1156-1180 & src/game/game.js:347-357,617-625）：新增强制整波复活参数（复活 fly/down/gone 全部非 alive 假人并清零 d.anim 与路径状态），且将常规定时补刷与全清波次刷新解耦避免互斥。
  - 修补标题与移动端 UI 回归（style.css:3085-3156,3522-3543 & src/ui/ui.js:260）：移除 .pill-map .pill-title 的 nowrap 或允许 .pill-top 折行并加 overflow:hidden；@media (max-width:759px) 补充 .map-pills 单列规则；缩短主 CTA 文案或放宽 .title-actions 布局恢复 SOUND/MUSIC 单行横排；默认隐藏 .perf-stamp（改为 URL 参数或快捷键开关）并停止常规态每 1.5s 轮询 gl.getError()。
  - 完善侧撞车门判定与状态机细节（src/game/vehicle.js:515-533,713 & src/ui/ui.js:910,956-965）：对车体侧向碰撞（法线与车体侧轴夹角接近平行时）按法线投影而非单角点判入车门区；统一中英双语 i18n 字典并加语言切换；车库界面仅在焦点不在顶部按钮组时才将左右键映射为切车；暂停页仅在 game.state==='racing' 时显示结算本局。
- **V3 下一阶段演进方向**：
  - 引入真正独立的多部位物理状态与战术损坏：在现有引擎/车门/保险杠基础上，补充爆胎单侧拉偏漂移、车轮飞脱与可碰撞残骸体（让撞飞的保险杠/车门留在赛道上继续被二次撞击弹飞），进一步放大《横冲直撞/死亡飞车》式破坏爽感。
  - 构建轻量班次生涯与改装成长循环（基于现有 localStorage 架构）：利用三模式+双地图产出的破坏积分，解锁防撞尖刺杠（提升 ramPower）、雨胎套件（补偿港口湿滑抓地）与涂装贴纸，并复用现有 3D 旋转展台实现实时改装预览。
  - 上线第 3 张垂直立体试验场（多层立交/螺旋停车楼或采石场矿坑）与自动化实机局内回归测试：利用现有斜坡/高度场管线打造上下交错撞击点，同时将 Playwright 自动化验收脚本补全至点击 LAUNCH SHIFT 后的真实驾驶、碰撞拆件、切后台 visibilitychange 与移动端 390×844 视口截图断言。

---

<a id="audit-undertow-y8xvs5"></a>
### Undertow V2 (`undertow-y8xvs5-v2`) — 审查评级：**B**

- **分类**：Racing & Flying / 3D 暴雨航海拖船物理模拟 | **源码位置**：[iterations/undertow-y8xvs5-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/undertow-y8xvs5-v2)
- **代码改动规模**：V1 (1 文件 / 8,190 行) → V2 (5 文件 / 10,404 行，+4 新增，~1 修改，语法错误 0)
- **四维评分对比**：综合 **8.5 → 8.6**（玩法 8.5→8.7 · 视听 8.5→8.9 · 手感 8.5→8.2 · 代码 8.5→8.6）
- **Chrome 实测遥测**：FPS=62 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=7 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/undertow-y8xvs5-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/undertow-y8xvs5-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/undertow-y8xvs5-v2/03_feature.png)
- **总评**：V2 模块拆分与红光火花断缆预警质感出众，但无尽高分丢失、双船失衡、浮标泄漏及移动端叠压仍需返修。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 为 physStep() 引入固定物理步长累加器（1/60s × 3 子步） | **PASS** | js/game.js:1241-1245 定义 PHYS_FIXED_DT=1/60、PHYS_SUBSTEPS=3、PHYS_MAX_ACCUM=5/60，js/game.js:2050-2064 执行带 stepsThisFrame<5 防螺旋上限的固定步长累加器，并将 updateTowTensionFixed(PHYS_FIXED_DT) 纳入固定步长、syncBody() 使用 physAlpha 插值（js/game.js:1960-1990）。实测验证：30Hz(dt=1/30)推进2步、0.5s卡顿帧钳位为3步、144Hz(dt=1/144)推进0步且残差0.006944s正确累积；次要瑕疵为相机与拖缆/铁链端点未插值及多步碰撞事件未去重（已记入缺陷列表）。 |
| P0-2 | P0 | 拖缆张力接近断缆阈值（r > 0.85）时增加船尾缆绳红光闪烁、火花粒子与绷紧音效预警 | **PASS** | js/game.js:296-325、703-706、2188-2234 在 r>0.85 时驱动克隆拖缆与船尾缆桩红光脉冲、叠加态 bittGlow 辉光球、lightPool.flash 红色点光、缆绳几何抖动及船尾/缆绳中段 G.fx.sparks 火花爆发；js/audio.js:165-201、238-241 新增低频金属绷紧连续声床(setStrain)与金属脆响脉冲(metalStrainPing)；HUD 显示闪烁红框与 STRAIN!/即将断缆! 标签（js/game.js:2524-2529），实测触发 warnSparkCount=5 且截图清晰呈现红光拖缆、海面红光反射与火花预警。 |
| P0-3 | P0 | 补充 visibilitychange 后台暂停并减少高频 HUD 的 innerHTML 重排 | **PARTIAL** | HUD 重构表现优秀：js/game.js 已将 V1 的 3 处 innerHTML 降至 0 处，改用 mk() 声明式构建、hudCache 脏检查（js/game.js:958-965、2471-2590）及 scaleX/translate3d 合成层更新；visibilitychange（js/game.js:1735-1754）实测可自动弹出 PAUSED/Auto-paused in background 并挂起 AudioContext（见 03_feature.png 与 visibilityTest）。但后台切换未重置鼠标拖拽态 ptr.drag 与移动端摇杆 visual transform（knobEl），未暂停 fail() 的 1400ms dying 定时器（js/game.js:1727）及 card.t，blur 事件仅清空 KEYS（js/game.js:35），且战役总耗时仍按墙钟 performance.now()-S.startTime 计入暂停时间（js/game.js:1678）。 |
| P1-1 | P1 | Storm Shift 无尽模式加入动态港口突发事件（浓雾、航标灯熄灭、双箱连锁漂流） | **PARTIAL** | js/game.js:1520-1613 完整接入 fog（FogExp2+volAmbient+ut-fog-veil+fogHorn）、blackout_buoys（16个航道浮标与灯塔闪烁后熄灭+relayTrip，实测 litChannelBuoys=0、lhLampVisible=false）与 twin_drift（弹簧链双箱+3D铁链+雷达虚线）。但存在明显设计/状态缺陷：(1) 浓雾横幅提示「鸣笛 [H] 可短暂强化雷达标识」（js/i18n.js:272,361），但 drawRadar()（js/game.js:2620-2692）完全未读取 S.hornPulseT 或 S.fogIntensity，鸣笛仅影响 3D 屏幕标点距离（js/game.js:2593-2595）；(2) twin_drift 拆解交付一箱后（chainsAfterDeliver=0），事件横幅仍死锁残留剩余 30s（js/game.js:1313,1585），而 30s 倒计时结束后即便未处理双箱也会自动计入 eventsSurvived++ 且铁链永不解除。 |
| P1-2 | P1 | 加入章节与无尽模式 S/A/B 评级系统并持久化 localStorage | **PARTIAL** | js/i18n.js:64-182 与 js/game.js:1040-1058、1616-1688 实现了章节/无尽 S/A/B 评定、undertow.v2.ratings 独立命名空间持久化（不覆盖 V1 的 undertow.best/undertow.reached）与章节徽章/结算面板。但存在高危持久化 Bug：UTRating.saveShift() 第 159 行用 prev.score 而非 prev.bestRatingScore 计算最高分，实测三局 90->40->50 后 bestRatingScore 退化为 50（历史高分丢失）；evaluateShift()（js/i18n.js:121-134）仅救 2 箱即可凭时间+满血+事件混到 A 级（69分），救 4 箱即可借 score>=82 绕过 boxesSaved>=8 条件拿 S；getOverallGrade() 仅对已评章节求平均导致单打第 5 章即得战役 S 级；且第 5 章通关跳过单章评级页，损坏的 localStorage 数据会直接渲染出 INVALID · NaNs。 |
| P2-1 | P2 | 开局开放 2 艘特性各异的拖船可选，并支持中英双语字幕切换 | **PARTIAL** | js/i18n.js:8-61、185-622 与 js/game.js:190-343、757-762 实现了海燕号(PETREL)与巨鲸号(BOREAS)两套差异化 3D 建模、主机音高（setEngineProfile）及 EN/中文/双语三态切换（含 L 快捷键、顶部栏与双语叠行电台字幕）。但存在两类实测缺陷：(1) 双船操控分化失效——Boreas 将 turnRate 与 dragW 按近乎同比例下调（2.4/2.2 vs 1.75/1.65），实测 4 秒满油巡航/加速/转向角速度分别为 Petrel(5.06 m/s, 6.77 m/s, -1.237 rad/s) 与 Boreas(5.08 m/s, 6.76 m/s, -1.205 rad/s)，操控几乎无劣势却白赚 +57% 拖缆承重、+44% 质量与 -22% 船体伤害，且主菜单选 Boreas 时船体直接穿模泊位码头（titanAtTitleSpawn: ['pier']）；(2) 多语言热切换有硬伤：第 2 章切换语言会将「0 / 3」进度清空为空白（js/game.js:1018,1436），暂停时中文切英文会把 95 字电台字幕永久截断为 30 字（js/game.js:1146-1147）。 |

#### 2. 代码审查结论
- **架构评估**：V2 将 V1 1.71MB/8,190 行的巨型单文件拆分为 index.html（540行）、engine.js（6,072行，与 V1 渲染内核逐字节一致）、js/audio.js（435行）、js/i18n.js（624行）与 js/game.js（2,733行）五文件架构，清晰解耦了本地化/配置/评级、纯 Web Audio 合成与游戏业务，同时在 js/game.js 中彻底清除 innerHTML、引入 hudCache 脏检查与 window.__UNDERTOW 自动化测试钩子，工程可维护性显著优于 V1。但拆解仍停留在表层：engine.js 仍原样打包了 Saltline 遗留的大量 FPS 敌人/武器/菜单代码（含 3 处未使用的 innerHTML），index.html:39-367 仍残留约 330 行死 FPS 样式；业务层 js/game.js 膨胀至 2,733 行却未继续按物理、章节状态机、HUD/移动端适配拆分，导致新旧系统耦合区（如多语言与章节副目标、固定步长与相机/拖缆渲染、移动端触控布局）冒出多处状态不同步 Bug。
- **亮点**：
  - 零 innerHTML 声明式 HUD 与 GPU 合成层更新：js/game.js:62-84 的 mk() 工厂配合 hudCache 脏检查（js/game.js:958-965、2471-2590）及 scaleX/translate3d（index.html:384），彻底消除了 V1 高频 HUD 重排与字符串注入隐患。
  - 极具表现力的 P0-2 断缆多通道预警：克隆独立材质避免污染共享材质池（js/game.js:296-298、703），联动船尾 bittGlow 叠加辉光、lightPool 预留 6 号闪光位（js/game.js:2210）、双点火花粒子与 js/audio.js:165-201 的三振荡器 WaveShaper 金属绷紧合成声床，反馈层次达到商业独立游戏水准。
  - 前瞻性的雾效着色器预编译：js/game.js:162-165 在 render.onLevelReady() 之前初始化 scene.fog = FogExp2，避免 Storm Shift 首次触发浓雾时触发 Three.js 实时着色器重编译卡顿。
  - 向前兼容的本地存储隔离：V2 新增数据统一写入 undertow.v2.ratings / undertow.v2.lang / undertow.v2.vessel（js/i18n.js:8,64,185），完整保留 V1 的 undertow.best 与 undertow.reached 存档键。
- **检出缺陷与风险**：
  - **[High] `js/i18n.js:152-168, 121-134, 171-181`**：UTRating.saveShift() 第 159 行计算 bestRatingScore 时对比的是上一次成绩 prev.score 而非 prev.bestRatingScore（实测三局 90->40->50 后 bestRatingScore 被覆写为 50）；同时 evaluateShift() 允许仅救 2 箱就拿 A 级（69 分）、救 4 箱即通过 score>=82 绕过 boxesSaved>=8 && snaps<=1 拿 S 级，getOverallGrade() 仅对已评章节取均值导致只通关第 5 章就给战役总评 S。（影响：玩家在无尽模式刷新高评分后再玩两局低分局即永久丢失历史最高评分；S/A 评级门槛形同虚设，削弱二周目挑战与排行榜可信度。）
  - **[High] `index.html:373-452, 498-505; js/game.js:830-837`**：移动端竖屏（390×844）HUD 与虚拟按键布局完全崩溃：实测出现 5 处重度矩形重叠——顶部目标区与倒计时重叠 31×38px、底部仪表与雷达重叠 98×64px、仪表与加速键重叠 76×34px、虚拟摇杆与鸣笛键重叠 38×54px 且与挂缆键重叠 38×14px；电台字幕完全遮挡突发事件横幅下半部分，章标题卡片压住双语字幕；且 #ut-touch 缺少移动端暂停按钮（hasMobilePauseBtn=false）。（影响：手机/窄屏设备上无法正常操控与阅读信息，甚至无法主动暂停游戏，移动端体验较 V1 明显退化。）
  - **[High] `js/game.js:1277, 1294-1304, 389-394, 2137-2143`**：第 1 章 addGate() 调用 addBuoy() 创建 6 个浮标 Group（含 24 个全新 Cylinder/Torus/Sphere BufferGeometry）并推入全局 buoys[] 与 root 场景树；resetWorld() 第 1277 行仅将 o.visible=false 并清空 gates 数组，既未从 root 移除，也未从 buoys[] 剔除或 dispose() 几何体。实测连续重开第 1 章 5 次，buoys.length 由 28 线性泄漏至 52（其中 30 个为不可见僵尸浮标，每帧仍被 update 遍历计算 seaH）。（影响：玩家利用 V2 新增的「重玩本章节」冲刺第 1 章 S 评级时，持续泄漏 GPU 显存与 CPU 每帧开销。）
  - **[High] `js/i18n.js:18-44; js/game.js:1864-1874, 1920-1927, 2723`**：两艘拖船数值平衡严重失衡：巨鲸号 Boreas 将 turnRate（2.4->1.75）与角阻尼 dragW（2.2->1.65）几乎等比缩小，实测满油转向角速度仅比海燕号慢 2.6%（-1.205 vs -1.237 rad/s），巡航速度反而略快（5.08 vs 5.06 m/s），与卡片标注的「舵效敏捷 56% vs 92%」严重不符，却同时独占 +57% 拖缆承重、+44% 船重、-22% 撞击承伤与 -21% 过热速率；此外主菜单出生点 W.berth.x-4（x=37）未适配 Boreas 更宽船体（ex=2.85），选船时直接与泊位码头静态碰撞体穿模（overlaps: ['pier']）。（影响：巨鲸号成为全章节绝对上位替代，削弱开局双船策略选择意义，且主界面切船触发穿模弹开。）
  - **[Medium] `js/game.js:1016-1021, 1142-1155, 1435-1436, 2316; index.html:531`**：多语言热切换存在两处运行时缺陷与多处硬编码遗漏：(1) 第 2 章(flotsam)直接写 DOM.os='0 / 3' 而不设 S.subKey，切换语言触发 refreshObjective() 后立刻把进度覆盖为空字符串（实测 before='0 / 3' -> after=''）；(2) 暂停时从中文切到英文，refreshCurrentRadioText() 以中文字符数 radioShown 截断英文译文，实测 95 字电台文本被永久截断为 30 字（'Harbour Control calling. The M'）；(3) 加载页（index.html:531 与 engine.js:6063）、耗时后缀 's'（js/game.js:1053,1625）、键位 'Drag' 及显示中的章节大标题卡均未做本地化/热刷新。（影响：玩家按 L 或点击顶部语言栏切换语言时丢失当前章节任务计数或看到残缺英文电台字幕。）
  - **[Medium] `js/game.js:1313, 1550-1598, 2593-2595, 2620-2692; js/i18n.js:272, 361`**：Storm Shift 动态事件存在机制与文案脱节：(1) 浓雾事件横幅提示「鸣笛 [H] 可短暂强化雷达标识」，但 drawRadar() 从未读取 S.hornPulseT 或 S.fogIntensity，鸣笛只延长 3D 屏幕浮标显示距离且雷达无任何反馈；(2) 双箱连锁漂流（twin_drift）交付一箱拆链后（chains.length=0），右上角危险横幅仍残留剩余 30 秒，且生成偏移使用 +Math.sin(a) 与 axes() 旋转约定符号相反、铁链原长 L=11.5m 远大于初始箱端间距（约 2-5m）导致大量空弛才产生联动拉力。（影响：玩家按浓雾提示鸣笛后雷达毫无变化产生困惑；双箱拆解后仍挂着误导性警报横幅，且双箱联动手感松垮。）
  - **[Medium] `js/game.js:1834, 2067-2087, 2170-2185, 2422`**：固定步长插值链路不完整：syncBody() 对 3D 船模和货柜做了 physAlpha 插值，但 updateCamera() 仍盯紧未插值的 tug.x/z/a，拖缆末端 p1 与铁链端点 pA/pB 也混用了未插值 toWorld() 的 X/Z 与插值后的 obj.position.y；在 120Hz/144Hz 屏幕的非物理步帧上会产生相机抖动与缆绳微脱节。同时碰撞 events[] 在低帧率多步累加时未按碰撞对去重，可能单帧重复叠加撞击音效与扣血；endCine() 在固定步外直接改写 ferry.a。（影响：高刷显示器（如 MacBook Pro 120Hz）上相机与拖缆出现细微抖动，低端机掉帧时撞击伤害与音频可能重复触发。）
  - **[Medium] `js/game.js:35, 1206, 1678, 1726-1728, 1735-1754`**：后台暂停与失焦状态清理遗漏：visibilitychange 隐藏时未重置鼠标视角拖拽标志 ptr.drag 与移动端摇杆偏移 knobEl.style.transform，也未挂起 fail() 的 1400ms dying 延迟跳转与 card.t 定时器；window blur（L35）仅执行 KEYS.clear() 而未清空 PRESSED/touch/tb/horn；结局画面总耗时（L1678）使用墙钟 performance.now()-S.startTime，切后台挂机时间全部计入通关分钟数。（影响：切屏返回后可能残留视角粘连、摇杆偏移、后台误跳转失败界面或结局耗时严重虚高。）
  - **[Medium] `js/game.js:719-735, 1343, 2168-2177, 2229-2233`**：setRope() 每帧为拖缆、吊机缆及每组活跃双箱铁链克隆十余个 Vector3 并全新构造/销毁 TubeGeometry（60 次/秒以上 GPU 缓冲重建与 GC 分配）；此外 js/game.js:2231 在正常拖曳（r<=0.85）分支未加 if (tow.crit > 0) 守卫，每帧无条件调用 clearCriticalVisuals() 遍历两艘船材质并 60Hz 触发 AudioParam setTargetAtTime。（影响：无尽模式长时间运行且存在多组双箱铁链时增加 GC 停顿与 WebGL 缓冲上传开销。）
  - **[Medium] `js/i18n.js:75-86; js/game.js:977, 1050-1055, 1645-1651`**：localStorage 读取缺少结构与数值合法性校验：若 undertow.v2.ratings 被写入非法 grade/time，章节列表直接渲染出 'INVALID · NaNs' 且拼入非法 CSS 类名；storeNum()（js/game.js:977）遇到非数字字符串会返回 NaN 并通过 Math.max(S.reached, i) 永久锁死章节解锁进度。另第 5 章通关直接进入结局过场而跳过 chClearEl，玩家无法即时查看第 5 章独立评级明细。（影响：本地存储异常时 UI 展示破损或进度锁死；通关最终章缺少即时成绩反馈。）
  - **[Low] `index.html:39-367, 424, 500; js/game.js:1224, 1700, 2519-2534`**：UI 分层与清理细节缺陷：暂停时 hudEl 保持可见（js/game.js:1700），03_feature.png 中可见 STORM SHIFT 大字、计时器与电台框穿透叠压在暂停菜单后方；1280×720 下突发事件横幅左下角轻度压边电台字幕框右上角；断缆后 hudCache.tensLow 未同步复位（L2530-2534）；mark() 在样式写入后循环内读取 innerWidth/innerHeight（L1224）；index.html 仍残留约 330 行无用 Saltline FPS CSS。（影响：暂停与突发事件同屏时视觉层次略显杂乱，并增加首包 CSS 冗余。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：桌面 1280×720 实测运行极为稳定：v2-playtest-results.json 记录初始 62 FPS、终态 60 FPS（对比 V1 57 FPS 稳中有升），加载耗时 3,455ms，零 Console Error、零 Console Warning、零 Page Error、零本地 404，仅保留与 V1 一致的 7 条 Google Fonts 外部请求（均 200 OK，并已补充 PingFang SC/Noto Sans SC 本地字体回退）。在自定义无头 Metal 探针压测中，固定步长累加器、3 类突发事件与断缆预警均零异常运行，但暴露出第 1 章每重开一次泄漏 6 个浮标/24 个几何体（buoys 28->52）及每帧 TubeGeometry 重建的长期运行隐患。
- **画面与交互体验**：对比 V1（01_initial/02_active.png）与 V2（01_initial/02_gameplay/03_feature.png 及补充探针截图）：桌面端视觉与氛围再上台阶，主菜单新增双拖船参数卡片与右上角 EN/中文/双语栏排版干练，P0-2 红光拖缆/船尾辉光/海面红光反射与火花极具冲击力，浓雾海湾视觉压迫感极强，章节完成评级页（S 级金框+大字统计）颇具电影片头质感。主要视觉扣分点在于：(1) 03_feature.png 暂停覆盖层未隐藏或压暗活动 HUD/电台/章节标题卡，导致多重信息穿帮；(2) 桌面端浓雾横幅与电台框右上角轻度擦边；(3) 移动端 390×844 竖屏彻底失控，顶部目标/计时、中部事件/字幕/标题卡、底部摇杆/三键/仪表/雷达出现 5 处重度叠压，且缺少触屏暂停键。
- **玩法与手感**：P0-1 固定步长与 P0-2 多通道断缆预警显著改善了拖曳操控的可预期性与紧张感，暴雨夜港听声纳救人、顶住断电渡轮与无尽模式应对浓雾/停电/双箱的玩法骨架非常扎实。但实测数值与细节破坏了部分新增机制的深度：巨鲸号 Boreas 因角阻尼等比下调导致转向几乎不逊于海燕号，形成「无脑选巨鲸号」的数值碾压；Storm Shift 浓雾鸣笛强化雷达未接通雷达本体、双箱拆链后警报横幅不消、无尽评级过宽且三局后吞掉历史最高评分，以及第 2 章热切语言清空目标计数，都使 V2 的实际手感和完成度落后于其出色的第一眼卖相。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 修复 js/i18n.js:159 的 saveShift() 高分覆写 Bug（改为对比 prev.bestRatingScore），收紧 evaluateShift() 的 S/A 硬性救箱门槛与 getOverallGrade() 5 章全量均值计算，并在 loadAllRatings()/storeNum() 补充严格字段白名单与 Number.isFinite 校验。
  - 修复第 1 章浮标内存/GPU 泄漏：将 gates 浮标与永久航道浮标分离管理，在 resetWorld()（js/game.js:1277）中从 root 移除、从 buoys[] 剔除并对全部子网格 geometry.dispose()。
  - 重构移动端响应式 HUD 与触控布局（index.html:373-524）：为 <=760px 屏幕缩小雷达（如 116px）并上移或紧凑化仪表条，将触控三键固定在屏幕右下安全区避免与左下摇杆和仪表重叠，缩短顶部标题字号避开计时器，并在 #ut-touch 补齐移动端暂停按钮；同时暂停时降低或隐藏 HUD 活跃层避免 03_feature.png 穿帮。
  - 重调双船物理参数与主界面站位：恢复 Boreas 更高角阻尼（如 dragW=2.4）并微调 Petrel 推重比/转向速率，让 Petrel 拥有真实的 +35% 敏捷与极速优势、Boreas 主打重载抗浪；将主界面出生点右移至 W.berth.x - 2.5 消除穿模。
  - 修补 i18n、事件与后台暂停边界缺陷：第 1/2 章进度计数改走带参数的 S.subKey 防止切换语言清空；refreshCurrentRadioText() 按原进度比例或完成态映射新语言长度；浓雾鸣笛时在 drawRadar() 绘制扩张声纳脉冲圈并临时点亮淡化目标；twin_drift 拆链后立即提前结束横幅并结算事件；visibilitychange 同步清空 ptr.drag、重置 knobEl 样式、挂起 dying 定时器并用累加游戏时长替代 performance.now()-S.startTime。
- **V3 下一阶段演进方向**：
  - 彻底剥离 engine.js 中未使用的 Saltline FPS 敌兵/武器/菜单模块与 index.html 330 行死 CSS，并将 js/game.js 拆分为 physics.js、chapters.js、shift.js、hud.js、vessels.js，用可复用分段 Cylinder/Ribbon 缓冲替代每帧 new TubeGeometry()，进一步压缩包体与消除 GC 抖动。
  - 深化多船与海洋物理玩法：新增第 3 艘全回转消防/破冰拖轮（支持独立左右侧推与水炮压制货柜火情），为 Storm Shift 引入潮汐流向切换、油污打滑区及双船 AI 协同护航巨轮事件，并增加无尽模式本地成绩历史榜与最佳航次幽灵轨迹回放。
  - 完善无障碍与商业化留存体验：内嵌精简子集字体摆脱对 Google Fonts 的外网依赖实现 100% 离线秒开，补齐音量分轨滑块/画质档位/键位自定义设置面板（目前 V2 仍无设置入口），并接入章节速通勋章与每日固定种子风暴挑战（Daily Storm Seed）。

---

<a id="audit-tianshi-yaoren"></a>
### 天师摇人 V2 (`tianshi-yaoren-v2`) — 审查评级：**B**

- **分类**：Strategy & Sim / 民俗老虎机 + 合成塔防 | **源码位置**：[iterations/tianshi-yaoren-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/tianshi-yaoren-v2)
- **代码改动规模**：V1 (5 文件 / 981 行) → V2 (10 文件 / 4,927 行，+5 新增，~4 修改，语法错误 0)
- **四维评分对比**：综合 **8.5 → 8.5**（玩法 9→8.7 · 视听 8.5→8.9 · 手感 8.5→8 · 代码 8.5→8.4）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/tianshi-yaoren-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/tianshi-yaoren-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/tianshi-yaoren-v2/03_feature.png)
- **总评**：V2 架构拆分、零404民俗音效与新玩法底子出色，但镇宅狮空吼、天师印死代码、移动端HUD遮挡及无尽W20断崖拖累体验。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 补齐 visibilitychange 自动暂停游戏计时与 music() 五声音阶调度 | **PARTIAL** | 核心暂停机制已落地：game.js:2824-2834 监听 visibilitychange 触发 pauseAudio() 与 setPaused(true)，game.js:2876-2892 在 hidden/paused 时停更逻辑，audio.js:44-56 挂起/恢复 AudioContext，audio.js:311-338 为 music() 加入 hidden/paused 检查与 guard<4 循环上限（stress-test.mjs 实测 pauseVisible: true）。但存在三处边界缺陷：(1) game.js:2826 执行 clearTimeout(banT) 未同步隐藏 #banner，实测切后台 >3s 后返回继续，横幅永久卡在 opacity:1；(2) setPaused()（game.js:1177-1193）未重置 S.drag/hoverSlot 拖拽状态；(3) 暂停后静音再恢复并取消静音时，audio.js:35-42 未调用 ac.resume() 导致音频死锁挂起。 |
| P0-2 | P0 | 2×/3× 倍速下的弹道与激光命中引入固定步长子步更新（maxStep = 1/60） | **PASS** | data.js:13-14 定义 FIXED_DT = MAX_STEP = 1/60；game.js:2860-2880 通过 stepSim(rawReal * S.speed, rawReal) 按 Math.ceil(totalDt / MAX_STEP) 拆分子步，配合 frame() 中 rawReal<=0.05 封顶（3× 最多 9 子步防 spiral-of-death）；game.js:168-175 实现 distPointToSegment，在飞行物（game.js:1008-1038）与八卦镜主激光/折射（game.js:859-888）中采用连续线段判定消除穿模，且支持 1×/2×/3× 切换（game.js:2797-2800，实测 speedTxt='3×'）。仅存非核心瑕疵：粒子阻尼 game.js:1162 未按 dt 归一化。 |
| P0-3 | P0 | 缺失 voice/*.mp3 以 Web Audio 民俗法器音效优雅回退（零 404）；window.__merit 与 bot() 仅 ?debug=1 暴露 | **PASS** | voice/index.json:1-80 仅将真实存在的 v00.mp3 标为 available:true，v01–v12 标为 available:false 并绑定 motif；audio.js:107-214 实现铜磬/三清铃/法钟/铜锣/木鱼五类 Web Audio 合成原语，audio.js:341-414 预置 DEFAULT_VOICE_MAP 并在 fetch 前拦截缺失语音直接回退 playFolkMotif()，v2-playtest-results.json 与 stress-test.mjs 均验证 local404s 为空。game.js:20, 2896-2923 严格仅在 ?debug=1 时动态 import('./debug.js') 挂载 window.__merit 与 bot()，实测 meritInProd='undefined'、meritInDebug='object'。 |
| P1-1 | P1 | 增加法器属性详情弹窗/悬停与实时 DPS 伤害统计面板 | **PARTIAL** | 已实现战场点击/悬停 #unitCard、桌面端 9 法器图鉴 #legend（game.js:1426-1632，data.js:274-351）及带本波/累计切换的 #dpsPanel（index.html:102-160）。但存在多项明显瑕疵：(1) 移动端与三词缀波次下 #dpsPanel(top:72px) 严重遮挡 #affixBar(bottom:113px) 并腰斩 #banner(top:68px)；(2) liveDpsValue() 开波不清 samples 致首秒 5× 假峰，600 条上限致无尽后期低报 3–4 倍（game.js:507, 1461-1470）；(3) 每 0.25s 清空重建 DOM 导致滚动条反复回顶且易吞点击（game.js:1482, 2883）；(4) 桃木剑暴伤 2.0×/2.05×、攻速 +38%/+61.3% 等多处文案与公式矛盾（data.js:28, 63, 252, 265, 312），且移动端隐藏图鉴无法预览未上场法器。 |
| P1-2 | P1 | 新增无尽镇妖模式与天劫词缀模式（含每 5 波诅咒/双 Boss 黑白无常） | **PASS** | data.js:119-202 完整落地标准/天劫词缀/无尽镇妖三模式及 5 种词缀（妖雾蔽目、转轴诅咒、黑白双煞、阴风疾行、煞气护体），支持标准 10 波通关后通过 continueEndless()（game.js:1233-1244）无缝续打无尽；art.js:407-427 新增黑无常程序化矢量绘像，game.js:698-709 与 1090-1104 实现黑无常锁魂沉默 3.5s 及黑白双煞同场减伤 20%/先倒其一狂怒加速 +25% 机制，天劫第 5/10 波与无尽每 5 波按期触发。尚存转轴诅咒吞掉保底必中（game.js:258-264）与三模式共用同一最高分键等问题。 |
| P1-3 | P1 | 新增至少 3 种道教民俗法器、6 种法宝 RELICS，并附带自动化数值压测脚本验证 10 波与无尽前 25 波胜率 | **PARTIAL** | 新增八卦镜/镇魂铃/朱砂笔 3 种法器（data.js:50-64，art.js:328-406，game.js:846-937）与 6 种法宝（data.js:211-217，共 18 件），并附带 Playwright 自动化压测脚本 stress-test.mjs（142 行）。但压测暴露的严重数值与机制缺陷未获修复：镇宅狮因 range(380) > rad(185) 频繁空吼致标准局 DPS 仅 0.5%–0.7%；天师印单位不可召唤 DPS 恒为 0%；标准 10 波因数值膨胀胜率高达 93.3%–100%（W4–W10 几乎零淘汰）；无尽 W19 存活 93.3%–96.7% 却在 W20 因双煞+旱魃+妖雾总血量暴涨 +126.9% 而断崖暴跌至 30%–53.3%；且 stress-test.mjs 缺乏胜率/DPS 红线断言并硬编码 macOS Chrome 路径。 |

#### 2. 代码审查结论
- **架构评估**：V1 至 V2 的模块化重构方向明确且收益显著：原 513 行单文件被拆分为 data.js（352 行数值/配置）、audio.js（415 行合成音频）、art.js（450 行程序化矢量缓存）、debug.js（206 行按需加载调试器）与 game.js（2,928 行），彻底清除了 V1 的 4 处 innerHTML 隐患并隔离了生产态调试入口，同时兼容读取 V1 存档且写入独立键 echo_merit_best_v2。但拆解并不彻底：game.js 反而膨胀至 2,928 行，同时混杂战斗物理、Canvas 绘制、DOM 弹窗构建与输入状态机，缺乏事件解耦与 UI 布局协调层；且新增大量机制（暴击、易伤、词缀、沉默、结界）后缺少单元测试覆盖，导致镇宅狮射程/半径错配、天师印死代码、诅咒吞保底、切后台横幅卡死等多处隐蔽状态机 Bug 漏网。
- **亮点**：
  - 零 404 民俗法器 Web Audio 合成回退（audio.js:107-214, 341-414）：以非谐泛音铜磬 qing()、三清铃 sanqingBell()、法钟 templeBell()、铜锣 gong() 精准替代 12 条缺失语音，并在 fetch 前通过 manifest 与 DEFAULT_VOICE_MAP 拦截，生产态实测零 404。
  - 全量消除 innerHTML 并按需隔离调试模块（game.js:47-55, 20, 2896-2923；debug.js:1-205）：统一采用安全 dom() 工厂与 textContent 渲染所有弹窗/卡片/结算表，?debug=1 外完全不下载 debug.js、不暴露 window.__merit 与 bot()。
  - 高质量延续程序化矢量国风美术管线（art.js:328-427）：新增八卦镜、镇魂铃、朱砂笔与黑无常（含“天下太平”高帽、勾魂链与“拿”字令牌），零外部贴图依赖却与 V1 美术风格高度统一。
  - 连续线段碰撞与子步更新（game.js:168-175, 859-888, 1008-1038, 2860-2880）：以 MAX_STEP = 1/60 子步配合 distPointToSegment 扫掠检测，根治 2×/3× 倍速下高速飞剑与穿透激光穿模。
- **检出缺陷与风险**：
  - **[High] `data.js:41 / game.js:775, 823-845`**：镇宅狮索敌射程（SYM.lion.range = 380）远大于其以自身为圆心的怒吼命中半径（SYM.lion.rad = 185，觉醒 240.5），较 V1（300 vs 170）进一步恶化。实测当妖怪距镇宅狮 293px 时，法器即触发出手、进入 1.3s 冷却并播放震屏/音效，但实际命中 0 目标（hpBefore: 105 -> hpAfter: 105, lionDmg: 0）。（影响：镇宅狮反复对着空气“空吼”浪费冷却，妖怪真正贴近防线时反而处于冷却真空期，直接导致其在标准 10 波压测中 DPS 占比惨跌至 0.5%–0.7%。）
  - **[High] `game.js:274-279 / game.js:937-947, 997-1000 / data.js:66-69`**：「天师印」单位在正常对局中 100% 不可召唤。evaluate() 将 'seal' 过滤为百搭（nw = sy.filter(s => s !== 'seal')），三印必出 zhongkui，含印混连必出 nw[0]，永远无法产出 type='seal'。V2 围绕天师印新增的觉醒破甲（+20% 易伤，game.js:997-1000）与图鉴详情展示的落印属性全为不可达死代码。（影响：全模式 90 局压测中天师印输出恒为 0%，玩家在图鉴看到的“天师印三层觉醒破甲”承诺永远无法兑现，浪费玩法深度。）
  - **[High] `data.js:103-117, 190-195, 216 / game.js:713-737, 918-935`**：全模式数值曲线失衡：标准 1–10 波沿用 V1 HPS 却叠加暴击、3 连空保底、强力新法器与 2 层最高 3.20× 全局 DPS 的「八卦归元」法宝，压测胜率达 93.3%–100%（W4–W10 几乎零淘汰）；天劫固定 1.54× 血量导致 W3–W5 集中阵亡至 70% 而 W6–W10 零淘汰；无尽 W20 在 twins+fog 外硬塞 hanba（100 结界伤秒杀），单波总血量由 W19 的 13.4M 暴涨 +126.9% 至 30.4M（W21 反降至 26.2M），存活率从 93.3%–96.7% 断崖跌至 30%–53.3%；朱砂笔最多 10 个结界同点叠加无衰减，独霸 22.2%–26.6% 总伤害。（影响：标准模式缺乏中后期紧迫感，无尽模式第 20 波体验断崖式崩盘，朱砂笔一家独大挤压其他构筑空间。）
  - **[High] `index.html:45-59, 102-106, 245, 252`**：多浮层缺少垂直联动布局导致严重 HUD 遮挡：实测 390×844 竖屏第 5 波天劫下，#affixBar 折行占据 y=48–113px，与固定 top:72px(z-index:12) 的 #dpsPanel 及 top:68px 的 #banner 三者重叠互盖，横幅与第二条词缀被截断混叠；桌面 1280×720 下 #dpsPanel(right:252) 与 #banner(left:248) 水平冲突，W15 三词缀换行后亦会与下方浮层撞车。（影响：移动端开启 DPS 面板或触发多词缀天劫时，玩家既看不清天劫警告横幅也读不全词缀效果，核心信息可读性严重退化。）
  - **[High] `game.js:255-264`**：转轴封印期间「双倍天运（S.lucky）」与「连空 3 次保底（S.miss >= 3）」会被静默消耗却依旧空转：代码先递减 S.lucky 或清零 S.miss，再从 8 条线中盲抽一条线并跳过 S.lock[i]>0 的格子。当转轴诅咒封印 2 格时，50%–75% 概率抽中含异种锁格的线，导致保底失效。（影响：玩家花费法宝机会换来的“必中”或连续空转后的“保底必中”在天劫/无尽高压波次频频落空且不返还次数，产生强烈欺骗感。）
  - **[Medium] `game.js:2824-2834, 192-199, 1177-1193`**：visibilitychange 切后台执行 clearTimeout(banT)（game.js:2826）取消了横幅淡出定时器，但未将 $('banner').style.opacity 重置为 0，也未在恢复后重建定时；实测切后台 >3s 后恢复游戏，#banner 永久停留在 opacity:1。此外 setPaused() 与 visibilitychange 均未清理 S.drag = -1 与 hoverSlot = -1。（影响：切屏返回后旧天劫/觉醒横幅永久挡住战场顶部视野，且拖拽中暂停或切窗易造成法器浮空卡态。）
  - **[Medium] `audio.js:35-56, 378-389`**：音频状态机存在两处死锁/漏音缺陷：(1) 暂停（ac.suspend）→ 按 M 静音 → 恢复游戏（resumeAudio 因 muted=true 跳过 ac.resume）→ 取消静音后，setMuted(false) 未调用 ac.resume()，导致 AudioContext 永久卡在 suspended，BGM 与音效全部无声；(2) say() 第 379 行同步判断 ac.state !== 'running' 直接返回，若 audio() 的异步 resume 尚未完成，首句「开坛摇人」会被静默吞掉。（影响：玩家在暂停界面开关静音后出现整局无声假死，Safari/高严格自动播放环境下开坛首句语音易丢失。）
  - **[Medium] `game.js:411-428, 506-507, 1461-1470`**：实时 DPS 滑动窗口算法失真：startWave() 未清空 S.dps.samples，但 liveDpsValue() 在开波首秒以 Math.max(1, S.waveElapsed)=1 作为除数，将上一波近 5 秒残留伤害除以 1 形成 5× 假峰值；同时 samples 硬上限 600 条在无尽后期高频 AoE/DoT 下仅能覆盖 <1.5 秒，却仍除以 5 秒，导致实时秒伤被低报 3–4 倍。（影响：顶部按钮与面板的实时秒伤在开波瞬间暴涨、无尽后期严重偏低，失去数值参考可信度。）
  - **[Medium] `game.js:1472-1529, 1531-1632, 2883-2890`**：refreshDpsPanel() 每 0.25s 执行 panel.textContent = '' 全量销毁重建 DOM，refreshUnitCard() 每 0.45s 重建并读取 offsetWidth/offsetHeight 触发强制同步回流。（影响：当上场超过 5 种法器出现滚动条时，.dpsList 滚动位置每 250ms 被强制弹回顶部导致无法查看底部法器；点击切换页签或关闭按钮时也容易在 DOM 重建瞬间丢点击。）
  - **[Medium] `index.html:82-85, 238-256, 281 / game.js:1430`**：移动端 360px 窄屏存在布局溢出与信息缺失：实测 360×740 第 1 波 #tip 因 white-space:nowrap 宽达 369px（left:-5, right:365）超出左右屏外；#top 最右按钮右缘已达 355/360px，DPS 或香火升至 3–4 位数即挤出视口；竖屏隐藏 #legend（game.js:1430）使移动端无法预查未上场法器；标题页移动端（03_feature.png）规则说明贴边且出现“中”“看详情”单字孤行折行。（影响：小屏手机玩家首局提示条被截断、中后期顶部静音按钮可被挤出屏幕且缺乏法器图鉴查阅入口。）
  - **[Medium] `art.js:432-447 / game.js:1712-1716, 2855`**：art.js 离屏位图缓存 cache Map 按量化像素尺寸无限累积，缺少 clear()/dispose() 或 LRU 上限，窗口连续缩放或设备旋屏会不断创建新 <canvas> 位图永不释放；同时 window resize 监听未防抖，每帧像素变化均同步重建整屏 DPR 背景画布 bgc。（影响：长时间游玩或频繁调整窗口尺寸时引起 Canvas 显存/内存只增不减及缩放卡顿。）
  - **[Low] `data.js:28, 33, 53, 63, 252, 265, 312`**：法器属性详情文案与实际计算多处不一致：桃木剑 awakeTip 写暴伤 1.75×→2.0× 而 critOf() 实为 2.05×；getUnitDetail() 八卦镜死字段写 35%+/2.1×+ 而实为 32%/2.05×；8 种法器觉醒文案写「攻速+38%」实为冷却×0.62（真实攻速 +61.3%），且朱砂笔 awakeTip 漏写冷却×0.62 增益；dpsEst 对糯米炮/镇宅狮/镇魂铃等 AoE 法器均按单体算。（影响：玩家依据弹窗文案做炼化决策时会被误导（尤其容易低估觉醒攻速与 AoE 法器真实输出）。）
  - **[Low] `audio.js:204-207, 354 / voice/index.json:74-79 / game.js:670-683, 1162`**：「转轴受咒」（v12 / MOTIFS.curse）已完整配置在音频清单与合成器中，但 game.js:670-683 触发转轴诅咒时未调用 say('转轴受咒') 成为死代码；此外 game.js:1162 粒子衰减 p.vx *= 0.96 未做 dt 指数归一化（Math.pow(0.96, dt*60)）。（影响：专属诅咒提示音未能播放；3× 倍速（3 子步/帧）下爆炸粒子阻尼变为 3 倍，动效骤停偏生硬。）
  - **[Low] `stress-test.mjs:9, 29, 104-136 / serve.mjs:29 / game.js:1257 / index.html:199`**：工程外围细节瑕疵：stress-test.mjs:29 与 serve.mjs:29 的路径校验 target.startsWith(ROOT) 未拼 path.sep，存在同前缀目录遍历风险；stress-test.mjs:9 硬编码 macOS Chrome 路径且仅打印压测结果未设胜率/DPS 断言门槛；echo_merit_best_v2 未区分三模式导致无尽分数永久覆盖标准/天劫最佳纪录；相对 V1 移除了标题页 #home 返回游戏厅入口。（影响：压测脚本无法直接集成至跨平台 CI 拦截数值回归，多模式榜单激励受损，嵌入游戏厅门户时缺少返回导航。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：帧率与运行时稳定性表现优秀：v2-playtest-results.json 实测首帧 61 FPS、终态 60 FPS，0 控制台报错、0 警告、0 页面异常、0 本地 404 与 0 外部请求，生产态 window.__merit 隐藏、?debug=1 正常暴露。需特别指出：原自动化实测脚本因被 V2 新增的 3 张模式选择按钮拦截（点击了“标准镇妖”而非 #go“开坛”），导致 v2-playtest-results.json 的 gameplayDom、visibilityTest 与 02/03 截图均停留在标题页未进战斗；经独立补跑 stress-test.mjs 及 Playwright 实战探针验证，进入战斗后仍保持零报错、零 404 且 visibilitychange 能正确唤起 #pauseOverlay，但也据此实锤了切后台横幅卡死、镇宅狮空吼（0 伤）、360px 提示溢出及三模式压测数值失衡（标准 10 波 93.3%–100%、天劫 70% 且 W6–W10 零淘汰、无尽 W19 93.3%–96.7% -> W20 30%–53.3% 断崖）。
- **画面与交互体验**：对比 V1（01_initial.png / 02_active.png）与 V2 截图及实战画面：标题页新增三张模式卡片后视觉层次依旧鲜明，深紫夜幕、鬼门关牌坊与烫金楷体保持高辨识度，右侧功德机背景中八卦镜、镇魂铃、朱砂笔三件新法器矢量描边与配色与 V1 浑然一体；桌面端实战中 #unitCard 信息分区清晰、#legend 9 法器色点紧凑美观。但 UX 层面较 V1 出现明显退化：移动端标题页（03_feature.png）规则文案缺乏左右边距且断行生硬；移动端进战开启 DPS 面板后，#dpsPanel 与折行的 #affixBar、#banner 严重三重遮挡（实战截图已确认）；360px 窄屏下 #tip 溢出视口、#top 顶部栏逼近溢界；且 V1 的返回游戏厅入口被移除，DPS 列表每 0.25s 重建导致滚动体验受损。
- **玩法与手感**：核心「摇人+炼化+三层渡劫觉醒」循环在新增 3 法器、6 法宝、双 Boss 与词缀后策略深度大幅拓宽：八卦镜折射激光、镇魂铃群体晕眩易伤、朱砂笔阵地灼烧+血符爆燃与黑无常沉默形成良好的机制互补，3× 倍速下连续线段判定令战斗反馈干脆利落。然而实际游玩平衡性与细节打磨拖了后腿：朱砂笔叠阵过强而镇宅狮因空吼形同虚设、天师印不可召唤令法器池暗藏空头支票、诅咒波次偶发吞掉保底必中破坏爽感，且标准 10 波偏简单而无尽 W20 突变陡峭，致使整体手感的精致度反不及 V1 的紧绷曲线。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 【修镇宅狮空吼】将 SYM.lion.range 与实际怒吼半径对齐（令索敌半径 <= rad + e.r*0.5，或将怒吼改为冲向目标/扩大有效震波半径），彻底消除空放冷却，使镇宅狮 DPS 回升至 6%–10% 合理区间（data.js:41，game.js:775, 824）。
  - 【修天师印死代码】调整 evaluate()（game.js:274-279）或新增机制：例如允许“双印+非同类”或通过法宝/特定连线真正召唤天师印单位，否则移除图鉴中的天师印战斗数值与觉醒破甲文案避免误导。
  - 【重调三模式数值与 W20 断崖】略微上调标准 W4–W10 血量曲线（目标自动 Bot 胜率 65%–80%），将天劫 1.54× 固定倍率改为随波次递增（如 1.22×→1.65×）消除 W3–W5 前期死局与 W6–W10 躺赢；限制朱砂笔同目标叠层伤害衰减并削弱八卦归元叠层上限；将无尽 W20 的 hanba 与 twins 拆波（如 W15 双煞、W20 单旱魃或降低 W20 旱魃倍率并把结界伤害从 100 改为 45–60），同时为 stress-test.mjs 加入自动化胜率/DPS 区间断言。
  - 【修诅咒吞保底与切后台/音频状态机】spin()（game.js:258-264）保底逻辑优先筛选全格未锁定或锁定符号一致的连线；visibilitychange 隐藏时主动将 #banner 透明归零并清理 S.drag/hoverSlot（game.js:2826, 1177）；audio.js:35-42 在 setMuted(false) 且未暂停时调用 resumeAudio()，say() 在 ac.state==='suspended' 时等待 resume Promise 再播。
  - 【修移动端 HUD 重叠与 DPS 面板】让 #dpsPanel 与 #banner 根据 #affixBar 实时高度动态下移，移动端强制 #dpsPanel 与 #unitCard 互斥且收折展示；#tip 允许换行并收紧移动端 #top 按钮宽度；将 refreshDpsPanel() 改为增量更新 DOM 保留滚动条，开波清空 S.dps.samples 并改用时间桶聚合替代 600 条数组截断。
- **V3 下一阶段演进方向**：
  - 架构深化与资源管理：将 2,928 行的 game.js 拆分为 simulation.js（纯无头状态机，可直接被 Node 压测无需启动整套 Chromium）、renderer.js 与 hud.js；为 art.js 增加 LRU 离屏位图上限与 resize 防抖，消除显存长期增长。
  - 深度构筑与羁绊图鉴体系：引入 4×3 八卦阵位共鸣（前排镇煞、中排聚雷、后排增幅）与法器流派羁绊（如雷+镜感电、笔+铃灼魂），配套局外功德图鉴解锁与按模式分离的本地纪录/每周固定种子挑战（Seeded Run）。
  - 可验证的工程质量门禁：重构 stress-test.mjs 脱离 Playwright/macOS 硬编码，基于纯 simulation.js 实现秒级 200 局蒙特卡洛回归测试，覆盖 1× vs 3× 子步一致性校验、全法器 DPS 上下界断言与端到端实测脚本对 #go 按钮的精准定位。

---

<a id="audit-hamster-colony"></a>
### Hamster Colony V2 (`hamster-colony-v2`) — 审查评级：**B**

- **分类**：Strategy & Sim / 3D 低多边形 AI 生态模拟 | **源码位置**：[iterations/hamster-colony-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/hamster-colony-v2)
- **代码改动规模**：V1 (1 文件 / 4,904 行) → V2 (12 文件 / 8,045 行，+11 新增，~1 修改，语法错误 0)
- **四维评分对比**：综合 **8.5 → 8.3**（玩法 8→8.6 · 视听 8.5→8.6 · 手感 8.5→7.9 · 代码 8→8.1）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/hamster-colony-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/hamster-colony-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/hamster-colony-v2/03_feature.png)
- **总评**：V2 模块化重构、互动照料与基因谱系树成色亮眼，但快照 XSS、管道曲线错位及英文/移动端排版回退使其暂未达标上线。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 将 Three.js r160 升级为 ES Modules（Import Map + 本地离线模块），消除 UMD 弃用警告 | **PASS** | index.html:14-21 配置 <script type="importmap"> 映射 "three" 至本地 ./vendor/three.module.min.js（r160 官方 ESM，670.7 KB）并保留 three/cdn 兜底；js/main.js:800-806 优先 import('three')；自动化实测 consoleErrors=0、consoleWarnings=0、local404s=0、externalRequests=0，彻底消除 V1 的 UMD 弃用警告且支持纯离线运行。 |
| P0-2 | P0 | 补齐 window.resize 自适应与 DPR <= 2 钳制，以及仓鼠生老病死对象池/显式 geometry & material dispose() | **PARTIAL** | js/world.js:1576-1585 实现 Math.min(window.devicePixelRatio \|\| 1, 2) 与 setSize 重算并同时挂载 window.resize 与 ResizeObserver（js/world.js:2060-2065），实测画布从 886x395 正常缩放至 640x357；对象池 hamsterPool 与 disposeObject3D() 已落地于 js/world.js:51-52, 129-151, 1257-1289。但存在明显工程瑕疵：cloneHamsterInstance（js/world.js:1202-1211）每只仓鼠强制克隆模板几何体与材质，使 GPU 资源占用反较 V1 共享模板放大约 6 倍；resize() 调用 alignCamera(1) 会在拖拽窗口时每次触发 direct(1) 快进导演镜头（js/world.js:1584, 1606）；disposeWorld()（js/world.js:2148-2161）未接入卸载生命周期且漏清缓存与事件监听。 |
| P0-3 | P0 | 使用独立 localStorage 键（如 burrow.sunflower.v2）避免污染 V1 存档 | **PASS** | js/state.js:5 定义 SAVE_KEY = 'burrow.sunflower.v2'，js/i18n.js:1 定义 LANG_KEY = 'burrow.sunflower.lang'；自动化实测 storageKeys 为 ["burrow.sunflower.lang", "burrow.sunflower.v2"]，完全隔离 V1 的 burrow.sunflower.v1，且 parseAndMigrateSnapshot（js/state.js:483-503）支持无损迁移导入旧版 V1 快照。 |
| P1-1 | P1 | 增加玩家互动工具栏（投放葵花籽/草莓零食触发仓鼠寻路抢食、清理垫料、切换跑轮配色、新增透明管道玩具） | **PARTIAL** | 5 项交互在 index.html:178-203、js/main.js:584-630、js/sim.js:947-1041 与 js/world.js 均已实现，02_gameplay.png 实测验证投喂葵花籽触发 Maple 'Dashing for treat!' 冲刺抢食与透明管道呈现。但落地存在多项硬伤：透明管道 3D 渲染用 CatmullRomCurve3（js/world.js:700-704）而逻辑路径/碰撞/底座用二次贝塞尔（js/sim.js:34-61, 108-111；js/world.js:739），中点存在 0.19 Y / 0.25 Z 偏移导致仓鼠穿模；spawnTreat（js/sim.js:970-982）未排除正在跑轮中的仓鼠，抢食时直接将其留在跑轮障碍区内穿墙跑出；垫料清洁度工具栏与补给栏分别用 Math.round 与 Math.ceil 导致同屏显示 81% vs 82% 矛盾（02_gameplay.png）；清理垫料无冷却可无限刷 +5 愉悦度与日志；英文与移动端下工具栏换行挤压 3D 视口。 |
| P1-2 | P1 | 在居民/日志界面新增可视化「家族谱系树」弹窗，展示多代父母关系、毛色与性格遗传 | **PASS** | 在居民栏（index.html:213）、居民档案卡（js/main.js:228）与观察日志页（index.html:284）均提供入口；js/pedigree.js:1-318 完整渲染按代分层卡片、在世/已故徽章、双等位毛色与隐性携带点、性格遗传来源、SVG 贝塞尔亲缘高亮曲线及底部检视栏与“在生态箱中追踪”跳转，03_feature.png 视觉完成度出色。存在两项非阻塞边缘缺陷（重置/导入后未清空 selectedLineageId、state.lineage 无限增长），已计入缺陷清单。 |
| P2-1 | P2 | 支持简体中文 / English 切换，及殖民地 JSON 快照导出/导入 | **PARTIAL** | js/i18n.js 实现完整中英双语字典（zh/en 键位 100% 对齐）与结构化日志事件实时重渲染，js/state.js:351-507 与 js/main.js:459-497, 637-714 实现 JSON 快照导出/复制/文件导入/文本导入与二次确认重置。但存在严重缺陷：导入快照未校验 event.icon 白名单即拼入 innerHTML（js/state.js:401-404；js/main.js:258）构成 DOM XSS 漏洞；畸形 events/hist 字段可在导入或渲染主循环抛出未捕获 TypeError 崩溃；导入/重置未清理同名 ID 的 3D 零食/污渍网格（js/world.js:2101-2115）；#snapReset 改写 textContent 销毁内置图标与 data-i18n 节点（js/main.js:493）；12+ 按钮的 title/aria-label 未随语言切换更新（遥测显示中文态残留 'Pause (Space)'，英文态残留 '关闭谱系树'/'导出 / 导入存档快照'）。 |

#### 2. 代码审查结论
- **架构评估**：V1 到 V2 完成了彻底的架构拆解：将 4,904 行内嵌 Base64 压缩包单文件重构成 12 个职责清晰的 ES Modules（state/sim/world/pedigree/i18n/audio/icons/main + 独立 CSS 与本地 Three.js r160 ESM），数据模型引入双等位毛色基因、结构化事件键与 V2 状态归一化，可维护性较 V1 显著跃升。但模块化拆分并未同步补齐生产级防线：一是安全与鲁棒性缺口（快照导入未对 events/icon/hist 做严格 Schema 与白名单校验，引入 DOM XSS 与主循环崩溃面）；二是跨模块契约不一致（sim.js 与 world.js 各自使用二次贝塞尔与 CatmullRom 描述同一管道、main.js 两处对 cleanliness 舍入方式不一致）；三是图形资源策略走偏（为刷显式 dispose 计数而克隆不可变模板几何体/材质，反而放大 GPU 显存）；四是 CSS 增量追加破坏原有响应式级联与移动端视口预算。
- **亮点**：
  - 彻底离线化 ESM 架构：index.html:14-21 与 js/main.js:800-806 采用 Import Map + vendor/three.module.min.js（r160）本地优先加载，搭配内联 woff2 的 css/fonts.css，实测零外部请求、零 404、零控制台告警。
  - 结构化事件与双等位遗传系统：js/sim.js:672-719 实现父母双等位毛色（含隐性携带与 12% 柔和突变）及性格遗传，日志统一记录 {key, params} 结构（js/sim.js:221-230；js/i18n.js:483-491），切换中英文时历史观测日志可即时全量重译。
  - 高信息密度的可视化谱系树组件：js/pedigree.js:43-176 通过 BFS 追溯祖先/后代血缘链、动态计算 SVG 三次贝塞尔继承曲线并支持从谱系卡片直跳 3D 生态箱追踪视角，交互闭环精致。
  - 网格寻路与障碍动态重算：js/sim.js:129-150 在开关透明管道时动态重建 28x16 可通行邻接图并为行进中仓鼠重算路径（js/sim.js:1016-1030），避免开关道具后长期卡死。
- **检出缺陷与风险**：
  - **[High] `js/state.js:401-404, 446, 498; js/main.js:254-262, 383`**：快照导入存在 DOM XSS 与未捕获崩溃：normalizeAndValidateState 直接透传 raw.events / raw.milestones / raw.hist 而未逐项校验结构与 icon 白名单。renderJournal（js/main.js:258）将 e.icon 经 icon() 直接拼入 <use href="#ic-${n}"/> 并写入 innerHTML，导入恶意构造快照后切换观察日志即可执行任意脚本；且 parseAndMigrateSnapshot（js/state.js:498）未包裹 normalizeAndValidateState 的异常，若 events 含 null 或 hist 含非数组项，会分别在 state.js:404 与主循环 main.js:383 抛出 TypeError 导致导入无提示报错或整页 RAF 渲染循环终止。（影响：玩家导入第三方分享的殖民地 JSON 快照时面临跨站脚本注入安全风险，或因轻微损坏的快照文件直接卡死整个模拟画面。）
  - **[High] `js/world.js:700-706, 738-745; js/sim.js:34-61, 108-111`**：透明爬行管道 3D 网格与仿真路径几何曲线不匹配：world.js:700-704 使用过控制点的 THREE.CatmullRomCurve3 生成管体（u=0.5 经过 TUNNEL_P1 y=1.12, z=-0.26），而 sim.js:34-61 的 tunnelPoint/tunnelPath、sim.js:108-111 的障碍碰撞检测及 world.js:739 的管道支架底座均采用二次贝塞尔公式（u=0.5 仅达 y=0.93, z=-0.01），中段偏差高达 0.19 Y 与 0.25 Z。（影响：仓鼠钻管道时身体严重穿透透明管体前下壁，两处支撑底座与管道实体错位悬浮，削弱新增 3D 玩具的观感可信度。）
  - **[High] `js/sim.js:970-982`**：投喂零食中断 AI 遗漏正在跑轮中的仓鼠：spawnTreat 过滤候选抢食仓鼠时排除了 sleep/slide/tunnel 的 active 状态，但遗漏了 wheel 的 active 状态。跑轮中仓鼠位于障碍盒 blocks[0] 内部（x=-4.38, z=-1.24，见 sim.js:91, 495-496），未调用 finish() 复位至跑轮外出口（z=-0.34）即直接 startAction('treat')。（影响：在跑轮附近投喂零食时，正在奔跑的仓鼠会瞬间跌落到跑轮底座内部并直接穿透跑轮立柱冲向零食。）
  - **[High] `css/style.css:1004-1007, 1128-1138, 1433-1435, 1487-1503, 1603-1607, 1997-2006`**：多端与双语响应式布局回归：1) 英文模式下 1280px 宽度内 .carebar 因标签更长触发 flex-wrap 折为两行（02_gameplay.png），导致 3D 画布高度从 395px 骤缩至 357px（实测遥测 afterLangDom 证实）且与右侧栏底部失齐；2) .workbench 最小高度由 459px 提至 505px，将底部 4 张核心 KPI 卡片挤出 1280x720 首屏；3) <=850px 移动端 .viewer 仍沿用 V1 固定高度 clamp(335px, 73vw, 545px) 却塞入可折 3 行的 .carebar，375px 手机上 .scene 可视高度被压扁至约 164px；4) style.css:2001-2005 在 <=850px 将 .resourcegrid 覆盖为 3 列网格，在 491-850px 平板双栏窄侧边栏（150-240px）中严重挤压文字；5) 末尾未加媒体查询的规则（1433/1603/1615 行）覆写了前方 980px/960px/850px 断点规则。（影响：英文玩家桌面视口缩水与错位、首屏信息密度不如 V1，手机及平板竖屏下 3D 观察窗被工具栏压扁、HUD 气泡重叠与补给文字拥挤截断。）
  - **[Medium] `js/main.js:758-775, 865-868; js/state.js:448; js/audio.js:12-41; js/world.js:1830-1954`**：时间步长防死亡螺旋缺失与切后台清理不完整：advance() 虽将单次补算截断为 60s/600s，但未对 pendingSeconds 累加器本身设上限，且在 state.js:448 持久化至 localStorage；4x 倍速切后台或休眠数小时后，pendingSeconds 积压上万秒，返回前台后每帧将同步执行 60/0.14≈429 次 step() 持续数百帧造成页面假死。同时 visibilitychange（main.js:865-868）仅补算存档，未调用 AudioContext.suspend()（audio.js 亦未导出挂起接口，静音时也仅降增益不挂起音频线程），且未清理 world.js 的 pointers/drag 状态，拖拽中切窗易留存卡死拖拽态并强制每帧重绘阴影贴图（world.js:2088）。（影响：长时间挂机或合盖恢复后引发严重卡顿甚至跨刷新持续卡顿；切到其他标签页时背景白噪声持续播放耗电；偶发鼠标拖拽粘连与 GPU 阴影过载。）
  - **[Medium] `js/world.js:1118, 1202-1211, 1446-1489, 2101-2115, 2148-2161`**：GPU 内存过度克隆与快照切换残留：1) cloneHamsterInstance（world.js:1206-1211）为每只仓鼠深度克隆本可共享的模板几何体与材质并新建独立阴影网格，10 只在世 + 最多 16 只池化仓鼠最高占用 156 份 BufferGeometry 与 Material（远高于 V1 共享 8 套模板的显存占用）；2) syncAfterSnapshot（world.js:2101-2115）未先销毁并清空 treatMeshes 与 spotMeshes，若导入/重置后的快照包含与当前场景同 ID（如 1/2/3）的零食或污渍，syncTreats/syncSoiledSpots 会跳过重建，使旧坐标/旧品类的 3D 道具残留场上；3) disposeWorld()（world.js:2148-2161）从未被调用且漏清 hamTemplates、geos、materials、treatMeshes、spotMeshes 与画布事件监听；4) hamsterTemplate（world.js:1118）调用 toNonIndexed() 后丢弃了原始索引 SphereGeometry。（影响：显存与 WebGL 状态切换开销反较 V1 上升；重置生态箱或导入快照后出现“幽灵零食/错位污渍”视觉错乱。）
  - **[Medium] `js/sim.js:916-938`**：仓鼠自然离世时未解绑社交伴侣与零食认领：死亡循环 splice 移除居民前未调用 endPair(state, h) 也未调用 releaseTreatClaim(state, h)。因 step() 仅在 travel/active 阶段校验伴侣存活而未在 waiting 阶段校验（sim.js:829-835, 866-876），正在原地等待亡故伙伴的仓鼠会被冻在 'waiting' 状态长达 21 秒；亡故仓鼠认领的零食在 spawnTreat 淘汰队列（sim.js:954）与 startAction（sim.js:391）中仍被视为已认领。（影响：高倍速多代更替期间，偶发仓鼠长时间发呆等待已故伙伴，或满额零食淘汰策略误删有效零食。）
  - **[Medium] `js/main.js:266, 342; js/sim.js:996-1006`**：垫料数值舍入冲突与清理刷分漏洞：updateCareToolbar（main.js:266）用 Math.round(state.cleanliness) 显示清理按钮徽标，而 updateUI（main.js:342）用 Math.ceil(s.cleanliness) 显示补给面板数值，02_gameplay.png 同屏出现 'Clean Bedding 81%' 与 'Bedding 82%' 的自相矛盾；且 cleanBedding（sim.js:996-1006）在 100% 满清洁度下无防连点或冷却限制，每次点击均给全员 +5 愉悦度并向日志写入一条清洁记录。（影响：玩家同屏看到不一致的百分比显得粗糙，且可无成本连点清理按钮瞬间拉满全体愉悦度并刷爆观察日志。）
  - **[Medium] `index.html:28, 72-88, 124-126, 149-167, 220-221, 308, 319, 337; js/main.js:323-325, 493, 689-698; js/sim.js:564; js/world.js:1983-1986`**：多语言切换遗漏与重置按钮 DOM 破坏：1) applyStaticTranslations（js/i18n.js:493-516）未同步翻译 12+ 按钮的 title/aria-label 及画布 aria-label，且 main.js:323 将暂停按钮提示硬编码为英文 'Pause (Space)'/'Resume (Space)'（实测遥测证实中文态出现 'Pause (Space)'，英文态残留 '导出 / 导入存档快照'、'关闭谱系树' 等）；2) sim.js:564 社交事件缺省伙伴名硬编码为英文 'a neighbor'；3) main.js:493, 689, 693, 698 直接对 $('snapReset').textContent 赋值，销毁了按钮内部的 <svg class="ico"> 图标与 <span data-i18n="snap.reset">，导致首次打开快照弹窗即丢失重置图标且后续切语言不再翻译该按钮。（影响：双语用户悬停提示与读屏标签中英混杂，快照弹窗重置按钮缺图标且切语言失效。）
  - **[Medium] `js/pedigree.js:8, 222-226, 276-287; js/sim.js:718`**：谱系树选中态悬空与历史记录无限增长：模块变量 selectedLineageId 在导入快照或重置殖民地后从不重置，若旧 ID 在新谱系中不存在，openPedigreeModal（pedigree.js:276-287）不会回退默认选中，导致全部卡片被标为 dimmed 变灰（pedigree.js:225）且检视栏空白；此外 state.lineage 在每次出生时持续 push（sim.js:718）且永不裁剪或归档，长期 4x 挂机后不仅每 5 秒全量 JSON.stringify 阻塞主线程并逼近 localStorage 配额，打开谱系弹窗时还会一次性挂载海量带 Base64 头像的 DOM 与 SVG 路径。（影响：导入/重置后首次打开谱系树整屏暗淡像故障；长时间挂机多代（几十至上百代）后存档变慢、可能写入失败并引发谱系弹窗严重掉帧。）
  - **[Low] `js/world.js:1576-1585, 1604-1607`**：窗口缩放加速导演运镜：resize() 末尾固定调用 alignCamera(1)，而 alignCamera() 无条件调用 direct(dt)，导致连续拖拽调整浏览器窗口大小时，每一次 resize 回调都将 directorElapsed 推进 1 秒，触发镜头瞬切与插值跳变。（影响：开启导演镜头状态下调整窗口尺寸或切换全屏时，镜头异常快进、频繁切换特写目标。）
  - **[Low] `js/main.js:876-889`**：生产环境暴露不安全的测试钩子：window.__BURROW__.triggerBirthForTest() 直接调用 birth() 而未校验 state.residents.length < CAPACITY（10），连续触发会使居民数超过上限并自动存档，下次刷新页面时因不满足 normalizeAndValidateState 的 residents.length <= CAPACITY 校验（js/state.js:353）导致整份存档被静默丢弃重置。（影响：调试接口缺乏环境隔离与上限保护，误调用可直接损毁本地存档。）
  - **[Low] `js/world.js:1424-1444; js/main.js:658-668`**：粒子物理步长硬编码与剪贴板降级误报：updateSparkles（world.js:1435）忽略真实帧间隔而写死 dt = 0.022，低帧率设备上粒子扩散速度变慢但仍按 620ms 真实时间消亡；snapCopy（main.js:664-667）在 navigator.clipboard.writeText 失败的 catch 分支中仅执行了 textarea.select() 并未实际复制，却仍提示“已复制 JSON 快照到剪贴板”。（影响：低性能设备特效发涩；非 HTTPS 或受限环境下点击复制按钮给出虚假成功反馈。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：自动化实测表现稳健：首屏加载 2,730 ms，初始 60 FPS / 终态 61 FPS，零 Console Error、零 Console Warning、零 Page Error、零本地 404、零外部网络请求（完全离线运行），成功验证窗口缩放（画布 886x395 -> 640x357）与独立存储键（burrow.sunflower.v2 + burrow.sunflower.lang）。但自动化套件未覆盖 visibilitychange 切后台音频挂起、长时间 4x 补算压测与移动端 375px DOM 实测，代码审查补足检出了 pendingSeconds 积压死亡螺旋、AudioContext 后台常驻与 cloneHamsterInstance 显存放大等隐患。
- **画面与交互体验**：对比 V1（01_initial.png / 02_active.png）与 V2（01_initial.png / 02_gameplay.png / 03_feature.png）：V2 完整延续了 V1 高级暗墨绿科研观测站质感，新增 3D 透明管道、互动工具栏配色与家族谱系树弹窗（03_feature.png）的层次感、遗传标签与发光贝塞尔连线极具精品独立模拟气质。但 UX 出现明显退化：1) 桌面 1280x720 首屏底部 4 张 KPI 统计卡被新工具栏顶出折线以下；2) 切换英文后 CARE & TOYS 工具栏折成两行（02_gameplay.png），压扁 3D 画布 38px（395px -> 357px）且破坏左右分栏底边对齐；3) 同屏出现 'Clean Bedding 81%' 与 'Bedding 82%' 冲突；4) 按钮悬停/无障碍标签中英混杂；5) CSS 媒体查询被后置规则覆写，移动端与平板布局存在严重视口压缩风险。
- **玩法与手感**：玩法层面较 V1 实现质的飞跃：从纯挂机旁观升级为“可干预、可装扮、可追血脉”的轻养成生态箱。投喂葵花籽/草莓后仓鼠立刻以 1.38x 加速奔袭抢食并伴随粒子与啁啾反馈，垫料衰减接入愉悦度舒适目标，跑轮 4 配色与可收纳管道提升了笼舍个性化，双等位隐性毛色 + 性格遗传让多代繁育具备真实观察乐趣。但跑轮中仓鼠被零食抢断穿模、钻管道穿壁错位、清理垫料无限刷愉悦度漏洞以及死后伴侣僵直问题，拉低了深度体验时的精致感。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 【安全与稳定 P0】加固快照校验：在 js/state.js:401-446 对 events/milestones（校验 icon 必须属于 icons.js 的 paths 白名单键集合、t 为有限数、key/text 为纯字符串）及 hist（校验长度 3 的有限数数组）做严格清洗，并在 parseAndMigrateSnapshot（js/state.js:498）用 try/catch 兜底所有校验异常；移除或仅在开发环境启用 window.__BURROW__.triggerBirthForTest（js/main.js:883-888）并补齐 CAPACITY 检查。
  - 【3D 几何与 AI 修复 P0】将 js/world.js:700-704 的 CatmullRomCurve3 替换为 THREE.QuadraticBezierCurve3 与 js/sim.js:34-44 数学完全对齐；在 js/sim.js:970-977 排除 wheel active 仓鼠（或先执行 wheel 退出定位至 z=-0.34）；在 js/sim.js:916-938 死亡循环中调用 endPair(state, h) 与 releaseTreatClaim(state, h)。
  - 【响应式与多语言修复 P1】收紧 .carebar 英文文案与按钮内边距（或在大屏保持单行 nowrap 横滚、小屏增加 .viewer 高度至 clamp(410px, 95vw, 580px)），修正 css/style.css:1433/1603/1615/2001 级联覆写恢复平板竖排 .resourcegrid 与 720p 首屏 KPI 可见性；统一 cleanliness 展示为 Math.round（js/main.js:266, 342），为 cleanBedding 增加清洁度 >= 99% 防刷拦截；补齐 data-i18n-title/data-i18n-aria 机制与 #snapReset 子 span 更新（保留 SVG 图标），中文化 'a neighbor' 缺省文案。
  - 【资源与生命周期修复 P1】重构 js/world.js:1202-1234 使仓鼠实例复用 hamTemplates 共享几何体与材质、仅池化 Object3D 容器与共享阴影；在 syncAfterSnapshot（world.js:2101-2115）先 dispose 并清空 treatMeshes/spotMeshes/sparkles 及重置 pedigree.js 的 selectedLineageId；为 advance()（main.js:766）对 pendingSeconds 设 600s 上限并在 visibilitychange 中联动 audio.js 挂起 AudioContext 及重置 world.js 指针拖拽态；resize() 调用不推进导演计时器的专用 updateProjection()。
- **V3 下一阶段演进方向**：
  - 【遗传与繁育深度】在现有双等位毛色基因基础上引入显隐性表型图鉴（如收集全部 8 种毛色 + 稀有双色花斑/长毛突变）、定向“相亲/配对窝”互动与谱系树虚拟化/世代折叠归档（支持导出谱系 PNG 纪念海报），把家族谱系从“查看面板”升级为核心收集长线目标。
  - 【多生态箱与可摆件沙盒】允许玩家解锁并切换 2-3 个不同主题生态箱（向日葵木屑箱、樱花苔藓箱、冬日暖绒箱），支持自由拖拽摆放管道、跷跷板、沙浴盆等模块化玩具并自动重烘焙导航网格与局部 AO 阴影。
  - 【后台低功耗推演与桌面陪伴增强】将 sim.js 核心步进迁移至 Web Worker 或按需离线快进引擎（带帧时间预算与进度摘要弹窗：“你离开的 3 小时内诞生了 2 只宝宝”），同时新增纯画布极简桌搭挂件模式与拍照滤镜截图导出。

---

<a id="audit-ushiro-no-haniwa"></a>
### うしろのハニワ V2 (`ushiro-no-haniwa-v2`) — 审查评级：**B**

- **分类**：Puzzle & Casual / 第一人称视线解谜迷宫 | **源码位置**：[iterations/ushiro-no-haniwa-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/ushiro-no-haniwa-v2)
- **代码改动规模**：V1 (7 文件 / 2,042 行) → V2 (9 文件 / 4,727 行，+2 新增，~6 修改，语法错误 0)
- **四维评分对比**：综合 **9 → 8.4**（玩法 9→9.1 · 视听 8.5→9 · 手感 9→7.8 · 代码 9.5→7.5）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/ushiro-no-haniwa-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/ushiro-no-haniwa-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/ushiro-no-haniwa-v2/03_feature.png)
- **总评**：双层Retina画布与转镜三进阶关诚意十足，但主菜单进工坊直崩死循环、暂停穿透软锁等状态机硬伤使其暂未达到上线标准。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 3D 渲染与顶层 UI 拆分为双层画布或对 HUD 启用 DPR <= 2 锐化，同时保留 640×360 复古软件光栅 | **PASS** | index.html:32-53,366-369 拆分为底层 #view3d（640×360、image-rendering: pixelated）与顶层透明 #hud；js/game.js:15-17,1357-1361,1403-1407 按 dpr = Math.min(devicePixelRatio \|\| 1, 2) 动态扩容 #hud 并以 ctx.setTransform(dpr, 0, 0, dpr, 0, 0) 渲染；js/render.js 保持 640×360 纯 CPU 软件光栅零回退。实测遥测确认 view3d=640×360、hud=2560×1440（css 1280×720、dpr=2）、稳帧 61 FPS，V2 01_initial.png 对比 V1 文本与按钮边缘锐度显著提升。 |
| P0-2 | P0 | Analyzer 触及 cap = 200000 死局检测上限时在 HUD 给出温和状态标识；补充 visibilitychange 自动暂停 | **PARTIAL** | js/game.js:893-922 实现了左上角 Analyzer 三态指示点（扫描蓝/运行绿/上限琥珀）及触及 200000 上限时的琥珀色胶囊提示（capPaused，点击弹出 capExplain 说明）；js/game.js:413-425 与 js/audio.js:162-163 接入了 visibilitychange 自动 pause、清空 G.queue 及 AU.suspend()。但切回前台时 js/game.js:423 无条件调用 AU.resume() 导致暂停界面下环境音立刻复响；js/game.js:422 与 1388 缺少 dt >= 0 下界钳制可能产生负 dt；js/rules.js:315 触顶时未释放 20 万条目的 ids Map 与 pred 数组。 |
| P1-1 | P1 | 抽离关卡 caption 与 UI 实现简体中文 / 日本語 / English 三语切换 | **PASS** | 新增 js/i18n.js（751 行）完整抽离 zh/ja/en 三语字典，经脚本校验三语 UI/字幕/图鉴/编辑器键位各 154 项 100% 对齐无缺失，全部 13 个楼层（f1-f9、ex1-ex3、ending）名称与提示全覆盖，并按语种切换字体栈、罗盘方位、document.title 与 <html lang>，支持标题页/HUD/暂停/图鉴/工坊实时切换并持久化。仅存少量边角瑕疵：js/editor.js:453 官方模板下拉硬编码英文 B1F/EX-1，js/rules.js:28,47,52 解析报错仍为硬编码日语。 |
| P1-2 | P1 | 增加「听觉视觉化波纹」辅助开关并优化移动端触控方向键与等待（Space）按钮 | **PARTIAL** | js/game.js:105-113,234-247,834-862 实现了可切换且持久化的红/蓝三层边缘波纹（V 键、HUD 〰 按钮、暂停菜单联动）；js/game.js:1041-1084 与 index.html:306-383 增加了带高亮中央 Space 等待键的画布十字操作板及竖屏底部 DOM #touch-dock。但存在明显缺陷：js/game.js:242-245 将正前方隔墙移动（rel.fwd > 0 && rel.lat === 0）错误映射为底部 'B'（身后）波纹；竖屏显示 #touch-dock 时画布内 D-pad 未隐藏造成双操作栏重叠；#touch-dock 66px 按钮塞入 'Space · 等待' 易折行挤压且 fit() 未为 #touch-dock 预留竖向高度。 |
| P2-1 | P2 | 内置基于 ASCII 地图格式的可视化地下城关卡编辑器，支持 Analyzer 一键可解性验证与短分享码导入 | **FAIL** | 虽然 js/editor.js（817 行）已完整编写网格绘制、ASCII 抽屉、Analyzer 异步可解性校验与 H2- RLE/Base64URL 短分享码编解码（全部 12 官方关及预设模板均可无损往返），但主入口存在致命集成崩溃：玩家从标题页或选关页（此时 G.L === null, G.s === null）点击「关卡工坊」进入 G.mode = 'editor' 后，js/game.js:1363-1375 的 render() 漏掉 editor 分支，清空画布后直落 draw3D() -> buildScene() -> R.visKey(null, null) 抛出未捕获 TypeError，直接中断 js/game.js:1396 的 requestAnimationFrame(frame) 主循环，令「立即试玩」和「返回游戏」永久白屏/定格无法恢复；另存在 UTF-8 32 字节硬截断导致 11+ 字中/日文名乱码（js/editor.js:101-102）及修改初始朝向未失效校验结果（js/editor.js:635-639）等缺陷。 |
| P2-2 | P2 | 新增 1 种原创机制（如旋转镜面开关/阴风吹灭视野）与 3 个进阶示例关卡 | **PASS** | js/rules.js:10,33-35,60,85-88,217,281 与 js/tex.js:160-245,444-470、js/audio.js:110-115、js/game.js:764-770,787-796 全链路落地「一次性旋转镜开关（K + m/n）」机制，并完整纳入 Analyzer 状态键与悔棋栈；js/levels.js:100-137 新增 ex1（30/42步，1,653状态）、ex2（36/40步，37,730状态）、ex3（43/47步，40,191状态）。经 Node 离线全状态空间验证：三关 100% 可解、par/parGem 完全精确，且移除 K 或移除任一面旋转镜 n/m 均不可解，机制深度与正交性极佳。 |

#### 2. 代码审查结论
- **架构评估**：V2 保持了零外部依赖、纯原生 JS 与 UMD 规则模块（浏览器/Node 双端可测）的优秀基因，文件由 7 个增至 9 个（2,042 行 -> 4,727 行），i18n.js、editor.js 抽离边界较清晰且严格避开了 innerHTML 等 XSS 隐患，本地存档也通过 ushiro_no_haniwa_v2 与 ushiro_no_haniwa_workshop_v2 独立隔离未污染 V1 存档。但核心控制器 js/game.js 膨胀至 1,460 行后，状态机管理出现严重失控：render() 漏判 editor 模式直接导致主循环崩溃、caught/clear/pause 模态未清 hits 引发穿透软锁、editor 关闭缺少来源栈导致跳回旧关卡，说明新增多模态 UI 时未重构统一的状态机与事件拦截层，集成回归测试覆盖严重不足。
- **亮点**：
  - 双层 Canvas 分离极简高效（index.html:366-369, js/game.js:1357-1361）：底层 #view3d 锁死 640×360 pixelated 软件光栅不增一分像素填充开销，顶层 #hud 启用 DPR <= 2 矢量锐化，实测维持满帧 61 FPS。
  - 原创「一次性旋转镜开关（K + m/n）」与既有视线规则高度正交（js/rules.js:85-88,217,281）：仅用 1 bit 状态位 s.sw 即驱动动态镜面反射贴图、铜镜背面纹饰、小地图金环状态、石机音效与 Analyzer 精确求解，ex2/ex3 严格依赖先借明镜 n 再踩 K 启暗镜 m 的不可逆顺序博弈。
  - 零依赖 UMD 多语言与短分享码设计扎实（js/i18n.js, js/editor.js:78-131）：154 个翻译键三语 100% 对齐，H2- RLE+Base64URL 编码可将 11×14 复杂地图压缩至 95 字符内且全 DOM 构造均使用 textContent，零 XSS 风险。
  - 存档与草稿隔离规范（js/game.js:11, js/editor.js:10）：使用 v2 独立键名，保留原版 f1-f9 与结局地图零改动，确保经典章节 100% 兼容。
- **检出缺陷与风险**：
  - **[Critical] `js/game.js:1363-1396`**：render() 遗漏 G.mode === 'editor' 分支，且 frame() 在 render() 之后才调用 requestAnimationFrame(frame)。首次打开游戏（G.L === null, G.s === null）从标题页或选关页点击「关卡工坊」进入 editor 模式后，下一帧 render() 清空 #hud 并直落 draw3D() -> buildScene() -> R.visKey(null, null)，抛出未捕获 TypeError: Cannot read properties of null (reading 'h')，永久终止游戏主循环。（影响：工坊最主要入口（标题页/选关页直进）即刻触发异常并彻底杀停渲染循环；随后无论点击「立即试玩」还是「返回游戏」，画布永久白屏/定格，玩家只能强制刷新页面；即便此前进过楼层，打开工坊后底层仍会在遮罩下白白以 60 FPS 执行软件光栅浪费 CPU。）
  - **[High] `js/game.js:1375-1383`**：render() 仅在 G.mode === 'rules'（1370 行）重置 hits = []，但在 caught、clear、pause 模式下先执行 drawHUD() 注册工具栏、小地图、死局条与全部 8 个操作键热区，再绘制不阻断背景点击的弹窗。（影响：暂停时点击背景仍会触发撤回（直接解除暂停）、重开或向 G.queue 写入幻影移动；更严重的是，在被捕（s.caught >= 0）或通关（s.won === true）界面穿透点击右上角 ☰ 暂停再点「继续探索」，会将 G.mode 切回 'play' 而 R.tick()（js/rules.js:207）直接返回空数组 []，导致角色彻底软锁且每次按键持续空转播放脚步声与污染 undo 栈。）
  - **[High] `js/game.js:508,1418-1423`**：pauseGo('title') 返回标题页时未清理 G.L / G.s，而 EDITOR.init 的 onClose 仅凭 if (G.L) G.mode = 'play' 跳转，未记录打开工坊前的来源模式。（影响：玩家玩过任意楼层退回标题/选关后再打开并关闭工坊，会被强行传送回旧楼层而非返回原界面；若旧楼层已处于 won/caught 状态则直接进入不可操作的软锁界面。）
  - **[High] `js/editor.js:101-102,612`**：关卡名输入框允许 maxLength = 24，但 encodeCode() 对 UTF-8 字节流直接按 32 字节硬截断（nb.slice(0, 32)），未对齐多字节 UTF-8 字符边界。（影响：中/日文字符每字占 3 字节，凡超过 10 字的中日文自定义关卡名在生成并导入 H2- 短分享码时必然在第 11 字中间截断，末尾变为 '??' 乱码（实测 20 字中文名解码为 '地下深处古代铜镜旋转??'）。）
  - **[Medium] `js/game.js:413-425,1388`**：visibilitychange 切回前台时无条件执行 AU.resume()，无视刚被自动置入的 G.mode === 'pause' 状态；同时 422 行重置 last = performance.now()，但 1388 行 dt = Math.min(0.05, (ts - last) / 1000 || 0.016) 缺少 Math.max(0, ...) 钳制。（影响：切后台再切回时虽停留在暂停菜单，环境嗡鸣与土笛音效却立即恢复播放；若浏览器 rAF 回调时间戳 ts 略早于 visibilitychange 的 performance.now()，dt 将为负值导致 G.time 倒流一帧。）
  - **[Medium] `js/game.js:234-247`**：pushRipple() 仅支持 L/R/B 三个边缘方向，当未注视的红埴轮位于玩家正前方隔墙处移动（rel.fwd > 0 && rel.lat === 0）时，243 行 else 分支错误回落至 side = 'B'（屏幕底边）。（影响：在 f3、f6 等绕环迷宫中，静音或听障玩家会在正前方埴轮移动时看到屏幕底部泛起波纹，误判为背后贴脸追击，违背无障碍方位提示初衷。）
  - **[Medium] `index.html:306-362, js/game.js:66,1041-1084,1400-1402`**：移动端竖屏激活 DOM #touch-dock 后，drawHUD() 仍绘制画布内 304×200 触控方向板；#touch-dock 中央 66×54px 按钮写入 'Space · 等待'/'Space · Wait' 未禁用换行；fit() 未扣除 #touch-dock 高度且 body 设为 overflow: hidden；横屏手机隐藏 #touch-dock 后画布方向键缩至约 34×29px。（影响：竖屏出现上下两套重复方向键且画布操作板挤占狭小 3D 视野右下角，等待键文字易折行挤压图标，偏方形竖屏/分屏下底部操作栏会被裁切不可见；横屏手机触控热区偏小易误触。）
  - **[Medium] `js/game.js:876-891,962-994,1023-1036,1043,1198-1201`**：多处 HUD 布局边界冲突：(1) 左上角楼层名 maxW 右界达 x=340，覆盖 x=290..350 的勾玉图标；(2) 2 行长字幕底边达 y=511、右界达 x=1050，与右下角 D-pad（x=958, y=504）重叠，且字幕与图鉴仅渲染前 2 行直接丢弃第 3 行；(3) 左下角埴轮状态卡固定步长 138px 横排无上限。（影响：长英文/自定义楼层名压过勾玉图标；2 行教学提示右下角被操作板遮挡；自定义关卡放置 4 尊以上埴轮时状态卡会覆盖快捷键提示、方向键乃至溢出屏幕。）
  - **[Medium] `js/rules.js:315,327`**：Analyzer 在 tid > this.cap 终止（315 行）时未释放 20 万条目的 this.ids Map 与 this.pred 数组；正常完成逆向 BFS（327 行）后也未释放不再使用的 this.pred 与 this.winning。（影响：复杂自定义地图触及 200,000 状态上限（实测 15×10 空旷三埴轮房耗时 16.4s）后，数十 MB 死图结构持续滞留堆内存直至切层，增加移动端 OOM 与 GC 卡顿风险。）
  - **[Medium] `js/editor.js:332,353-366,506-515,635-639, js/game.js:1428-1436`**：关卡工坊存在多处交互与校验缺陷：(1) 修改初始朝向 dirSel 未调用 stopVerify() 或重置 verifyState/par；(2) 地图网格仅绑 mousedown/mouseenter 不支持触屏拖拽，且每绘制 1 格即销毁重建全部最多 225 个 DOM 按钮；(3) parseAndValidate 与 decodeCode 未校验 S/X 唯一性，URL ?code= 传入无 S/X 的合法编码时先污染编辑器草稿再在 startCustomFloor 静默抛错。（影响：调换起始朝向后仍显示过期的“可通关/最优步数”假结论；移动端无法流畅绘制地图且桌面拖拽掉帧；粘贴含多个 S/X 的 ASCII 地图时编辑视图与实际生效起点不一致。）
  - **[Medium] `js/game.js:336,430-431,437,461-463`**：isFloorUnlocked() 默认直接开放全部 EX 进阶关，而 nextFloor() 仅按 G.floor + 1 < PARSED.length 判定结局；同时通关前 9 层后 save.cleared === CLASSIC_COUNT 令标题页「继续探索」消失。（影响：新玩家未打通主线直接通关 EX-3 会意外触发全剧终「安眠之室」并标记 save.finished = true；而顺推完主线 9 层的玩家重开游戏后无法通过标题页「继续探索」衔接 EX-1。）
  - **[Low] `js/editor.js:453, js/rules.js:28,47,52,76-80`**：editor.js:453 官方模板下拉硬编码英文 'EX-' + (idx - 8) / 'B' + (idx + 1) + 'F'；rules.js:28,47,52 与 editor.js:79-87 抛出的异常信息为硬编码日/英语并直接透出到工坊 UI；rules.js:76-80 的 settledMask 按印记位合并。（影响：中/日语环境下工坊下拉与报错偶现跨语种夹杂；自定义关卡放置同印记双埴轮与双台座时，首尊归位会提前熄灭另一空台座的浮空印记并开启石门。）
  - **[Low] `js/game.js:704-715,1242-1257 (runtime/UI)`**：标题菜单、语言切换胶囊与选关卡片全部手绘于 #hud Canvas（自动化实测 visibleButtons 为空、DOM 文本为空），缺乏语义化 DOM 按钮或 ARIA 映射。（影响：键盘 Tab 导航与屏幕阅读器无法访问主界面；同时导致自动化验收脚本未能点击开始游戏与关卡工坊（langClick/startClick/editorClick 均为 null），使 Critical 级工坊崩溃在自动化实测中被完全漏检。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：自动化实测在 1280×720（DPR=2、#hud 2560×1440、#view3d 640×360）下稳定 61 FPS，加载 2,736ms，零 Console Error/Warn、零 404、零外部请求。但需高度警惕：因主菜单全绘于 Canvas，自动化脚本未能进入实机玩法与工坊（startClick/langClick/editorClick 均为 null，三张截图均滞留标题页），因此未能暴露主菜单进工坊即刻崩溃停帧的 Critical 缺陷；离线 Node 压测证实 12 个官方关 Analyzer 均在 1.4s 内完成（最大 ex3 为 40,191 状态），但 15×10 空旷三埴轮自定义图触发 200,000 cap 需耗 16.4s CPU 且泄漏中间图内存。
- **画面与交互体验**：对比 V1 与 V2 01_initial.png，双层 Retina 画布效果立竿见影：标题衬线字、半透明菜单卡与右上角三语胶囊在 2× DPR 下极为锐利，同时完整保留了 640×360 软件光栅的古坟石砖颗粒感与眨眼逼近氛围，默认根据浏览器语种切至英文并高亮 EN 胶囊。但受限于实测未入局，结合代码几何复核发现局内存在楼层名压勾玉、2 行字幕与 D-pad 重叠、竖屏双方向板重复、以及暂停/结算遮罩点击穿透等显著 UX 缺陷，整体打磨度反较 V1 出现回落。
- **玩法与手感**：经典 f1-f9 零回归保留了 V1 极佳的缓动步进与心理博弈手感；V2 原创的「一次性旋转镜开关（K + m/n）」是极具惊艳感的机制拓展——经全状态空间验证，ex1-ex3 不仅步数基准精准，且 ex2/ex3 严格依赖先借明镜 n 再踩 K 切换为暗镜 m 的不可逆抉择，将视线解谜推向新高度。但主菜单工坊崩溃、正前方波纹误报身后、以及 EX-3 提前触发结局破坏了完整游玩闭环。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 【P0 阻断修复】在 js/game.js:1366 增加 if (G.mode === 'editor') return;，并在 frame()（js/game.js:1386）开头提前调度 requestAnimationFrame(frame) 或包裹 try/catch，根治标题/选关进工坊崩溃死循环问题。
  - 【P0 阻断修复】在 js/game.js:1377-1379 绘制 caught / clear / pause 前强制清空 hits = []，防止穿透点击工具栏或操作板引发状态机软锁。
  - 【P0 阻断修复】为 openEditor() 新增 G.editorReturn 记录来源模式（title/select/play/pause），并在 EDITOR onClose（js/game.js:1418）按来源恢复而非仅判断 G.L；pauseGo('title') 同步清理 G.L/G.s。
  - 【P1 必修】修复 js/editor.js:101-102 按完整 Unicode 码点而非裸字节截断 32 字节 UTF-8，彻底消除中/日文关卡名分享码乱码；在 dirSel change（js/editor.js:635）重置校验状态并校验 S/X 数量恰好为 1。
  - 【P1 必修】修复 visibilitychange（js/game.js:422-423,1388）：仅在非 pause 状态才 AU.resume()，并将 dt 钳制为 Math.max(0, Math.min(0.05, ...))；在 js/rules.js:315,327 及时置空不再使用的 ids/pred/winning 释放内存。
  - 【P1 必修】修复听觉波纹正前方映射（增加顶边 'T' 或区分前方低权提示而非误报 'B'）；竖屏显示 #touch-dock 时隐藏画布内 D-pad 并调整 fit() 为触控栏预留高度；修正左上角楼层名 maxW（<= 238 - ftagW）与 2 行字幕 Y 轴位置避免与勾玉/D-pad 重叠。
- **V3 下一阶段演进方向**：
  - 【架构解耦与无障碍升级】将 js/game.js 拆分为独立 StateMachine、HUDRenderer 与 InputRouter，为标题/选关/工具栏叠加透明语义化 DOM/ARIA 按钮层，同时打通键盘 Tab 无障碍访问与端到端 Playwright 全流程自动回归（覆盖主线、EX 关、工坊试玩与暂停恢复）。
  - 【工坊 2.0 与社区生态】将网格绘制改为事件委托 + 局部单元格增量更新并全面接入 Pointer Events 支持移动端拖拽；将 Analyzer 迁入 Web Worker 避免复杂地图校验阻塞主线程，并支持导出步数最优化演示回放（Ghost Replay）与 URL 一键挑战好友最优步数。
  - 【V3 新机制与进阶章节】在现有视线+镜面正交体系上引入「阴风回廊（熄灭提灯缩短 MAX_SIGHT 视距）」或「双色联锁石门」，拆分主线（B1F-B9F -> 结局）与 EX 挑战塔（独立解锁曲线与全星徽章），并在规则引擎中将 settledMask 改为按单个台座/实体精确匹配以支撑多同印记复杂自定义谜题。

---

<a id="audit-hitotsubu-teien"></a>
### ひとつぶ庭園 (One-Grain Garden) V2 (`hitotsubu-teien-v2`) — 审查评级：**B**

- **分类**：Explore & Sandbox / 落沙细胞自动机微观生态沙盒 | **源码位置**：[iterations/hitotsubu-teien-v2/](file:///Users/paulrock/Antigravity/fable52game/iterations/hitotsubu-teien-v2)
- **代码改动规模**：V1 (5 文件 / 1,323 行) → V2 (8 文件 / 4,062 行，+3 新增，~5 修改，语法错误 0)
- **四维评分对比**：综合 **8.5 → 8.3**（玩法 8→8.6 · 视听 8.5→8.3 · 手感 8→8.3 · 代码 8.5→8）
- **Chrome 实测遥测**：FPS=61 · ConsoleErr=0 · Warn=0 · PageErr=0 · Local404=0 · 外部请求=0 · 原生弹窗=0
- **V2 实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/hitotsubu-teien-v2/01_initial.png) · [02_gameplay.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/hitotsubu-teien-v2/02_gameplay.png) · [03_feature.png](file:///Users/paulrock/Antigravity/fable52game/playtest_v2_screenshots/hitotsubu-teien-v2/03_feature.png)
- **总评**：V2三语化、三要素沙盒与工坊极具诚意，但仓促扩容留下音频泄漏、萤火穿岩盲区与多处UI/导入硬伤，需修复后上线。

#### 1. P0/P1/P2 需求逐项验收表

| ID | 优先级 | 需求 | 结论 | 核验证据 |
|---|---|---|---|---|
| P0-1 | P0 | 初始木架页底部中央增加醒目的「开始/继续当前庭园」大号按钮 | **PASS** | js/main.js:736-741 在木架页底部居中(430,622,420×54)绘制脉动金黄主按钮，动态切换「开始旅程/继续庭园/进入自由之瓶」，并配 Enter/Space 快捷键(js/main.js:1026-1031)。01_initial.png 视觉清晰，实测点击(640,649)直达第1关(mode='play')；注：因纯Canvas绘制，DOM无<button>节点(v2-playtest-results.json 中 visibleButtons:[], startClick:null)。 |
| P0-2 | P0 | 清档按钮原生 confirm() 替换为画布内一致风格的二次确认浮层 | **PASS** | 全仓零 confirm()/alert()/prompt() 调用；js/main.js:747 与 drawResetConfirm()(js/main.js:767-788)实现夜庭风格画布内二次确认弹窗与 Esc 关闭(js/main.js:1020)，清档时正确保留语言与静音状态并移除 hitotsubu-teien.v2 键；v2-playtest-results.json 与实测点击清档均 dialogs:[]。 |
| P0-3 | P0 | resize() 钳制 DPR <= 2，补充 visibilitychange 后台暂停与音频休眠，window.__t 仅 ?debug=1 暴露 | **PASS** | js/main.js:9 钳制 Math.min(devicePixelRatio\|\|1,2)，Chrome deviceScaleFactor=3 实测 bufW=2560/cssW=1280(effectiveDpr=2)；js/main.js:939-953 监听 visibilitychange 取消 rAF、清零 pouring/画笔并调 Sound.suspend()/resume()，实测切后台 tick 冻结(19→19)且 AudioContext='suspended'；js/main.js:1048 仅 ?debug=1 挂载 window.__t，遥测确认 prod 为 undefined、debug 为 object。 |
| P1-1 | P1 | 9 关提示诗句、UI 与全部 14 条発見ノート支持简体中文 / 日本語 / English 三语切换 | **PASS** | 新增 js/i18n.js(708行)完整覆盖 zh/ja/en 三语 UI、全部 9 关+自由瓶(名/诗/提示)及 14 条核心+3 条沙盒发现笔记，支持 ?lang=、浏览器语言自动识别与存档记忆，木架/瓶内/工坊三处均设切换胶囊(js/main.js:371-397,592,698,922)。遗留少量工坊/导入硬编码回退串与切语后旧 toast 未刷新瑕疵(见缺陷清单)。 |
| P1-2 | P1 | 自由之瓶（∞）新增 3 种高互动性自然要素（月光露水、萤火虫光粒、彩瓣花种等）与对应化学反应及五声音阶音效 | **PARTIAL** | js/sim.js:6,15-17,288-412,426-449,554-577 与 js/audio.js:27-29,116-128 已落地 DEW(3倍促花/银辉/露雾凝结)、PSEED/PETAL(四季彩瓣+色板切换器)、Firefly(动态光源/绕花)及五声音阶合成音效，实测 dew_bloom/petal_season/firefly_orbit 均能触发。但存在两项高危物理缺陷：stepFireflies() 以 y+=2/x+=2 步进漏检 75% 单像素花心(js/sim.js:346-352)，且撞岩强制向上位移导致萤火虫垂直穿透岩石顶棚(js/sim.js:406-409)；另 DEW 遇火种 100% 无限汽化且无视冰面与火种寿命(js/sim.js:443-446)。 |
| P2-1 | P2 | 内置 42×28 ASCII 玻璃瓶谜题编辑器及文本分享码导出/导入，以及「保存夜庭纪念卡」高分 PNG 导出 | **PARTIAL** | 新增 js/editor.js(501行)、js/stages.js:400-553(HTG2 RLE+Base64URL 编解码)与 js/card.js(313行,1080p/1440p PNG 导出)，核心流程可跑通且支持中文/日文 UTF-8。但存在明显硬伤：原始 ASCII 导入回退对任意 4-28 行乱码文本判合法并清空地形，且 .trim() 吞掉顶部空行导致地图上移(js/stages.js:452,520-549)；工坊双 toast 遮挡右侧「试玩/保存/分享」按钮(js/main.js:677,923)；纪念卡关闭诗句时瓶口切穿明月且水印撞瓶角(js/card.js:53,77-80,274)；剪贴板失败仍伪报复制成功(js/editor.js:201-215)。 |

#### 2. 代码审查结论
- **架构评估**：V2 从 V1 的 5 文件 1,323 行(78KB)扩展至 8 文件 4,062 行(188KB)，仍坚持零外部资产、零构建依赖与 Sim 纯逻辑解耦的优良基因，新增 i18n.js、editor.js、card.js 职责边界清晰，存档键独立升级为 hitotsubu-teien.v2 不污染 V1，且全仓零 innerHTML/eval XSS 隐患。但 3 倍体量扩张伴随明显的工程收口不足：1) 音频与模式切换缺少生命周期收尾（暂停/离场未停倾倒与火焰持续噪声通道）；2) stages.js 与 i18n.js 并存两份日语关卡/图鉴原文且已出现文案漂移；3) 新引入的物理规则、输入校验、画布排版与离屏资源管理缺少边界测试，导致高/中危瑕疵集中出现在 V2 新增模块。
- **亮点**：
  - 渲染管线性能升级：js/main.js:58-59,178-182 将 V1 主画布全分辨率 blur(9px) 替换为 336×224 离屏 blurCv blur(3px) 后叠加混合，在新增萤火虫动态光源与 7 种颗粒下仍稳定保持 61 FPS。
  - 紧凑且自洽的位标志编码：js/sim.js:329,573-639 在 8-bit a[p] 中无冲突复用充水(bit0)、灰肥(bit1)、藤花(bit2)、月露(bit3)、四季色(bit4-5)、彩瓣藤(bit6)及露雾(bit7)状态，且 addBud/addLantern(js/sim.js:153-187)补齐坐标钳制防自制图越界。
  - UTF-8 安全的 HTG2 分享码与防原型污染解析：js/stages.js:417-518 使用 RLE + TextEncoder/Base64URL 将 42×28 地图与元数据压缩至 ~225-390 字符，严格白名单校验工具键且全部渲染走 Canvas/textContent，无 XSS 风险。
  - V1 全部 9 关零回归：自动化比对确认 STAGES[0..8] 地图、配额与随机种子与 V1 100% 一致，且无头调试接口 window.__t 完整收口至 ?debug=1 条件分支(js/main.js:1048)。
- **检出缺陷与风险**：
  - **[High] `js/main.js:250-263,905-909 & js/audio.js:17-30,100-118`**：持续噪声通道生命周期泄漏：Audio 引擎初始化的 8 路循环白噪节点（pours.sand..fire）仅在 tickSim() 调用 Sound.frame() 时衰减归零；当玩家在倾倒或火焰燃烧期间按 N/C 打开笔记/纪念卡（simPaused=true）或返回木架/工坊（leaveStage() 切换 mode）时，Sound.frame() 立即停调且无静音清理接口。Playwright Web Audio 探针实测 pours.water 增益在笔记页与木架页永久卡死在 0.1。（影响：玩家打开图鉴、导出纪念卡或退出燃烧中的关卡后，水流/落砂/熊熊火声持续长鸣直至重新进关或静音，严重破坏夜庭静谧氛围。）
  - **[High] `js/sim.js:344-355`**：萤火虫花朵扫描步长缺陷与退化轮询：bloomPetalCluster()(js/sim.js:291) 与藤梢花(js/sim.js:636)仅对单个中心像素置位 bit4，但 stepFireflies() 以 y+=2、x+=2 隔行隔列扫描，导致 75% 落在奇坐标的花朵完全不可见（Node 实测放置 4 朵相邻花心仅检出 1 朵）。且当 _blossomPts.length===0 时跳过 8 tick 节流，每帧全扫 4,160 格。（影响：自由之瓶中绝大多数四季彩瓣花无法吸引萤火虫环绕，核心交互体验大幅缩水并在无偶坐标花朵时带来多余 CPU 开销。）
  - **[High] `js/sim.js:401-410`**：萤火虫碰撞反弹方向硬编码向上导致穿岩：当 tNext 命中 ROCK/WALL/SAND/ICE/WATER 时，代码无视入射方向强制执行 f.vy = -Math.abs(f.vy) - 0.12 且 ny = Math.max(2, f.y - 0.3)。Node 实测位于岩层(y=32..51)下方的萤火虫(y=54)在 100 tick 内垂直穿透整层岩板浮出至 y=25.44。（影响：在自由之瓶悬空冰岛下方或洞窟类自制关卡中，萤火虫会直接穿墙吸顶，物理真实感崩坏。）
  - **[High] `js/stages.js:452,520-549`**：原始 ASCII 导入校验缺失与 .trim() 位移 Bug：decodeShareCode() 对非 HTG2 字符串仅检查行数在 4..28 之间，并将所有非法字符静默转为 '.'，导致任意 4 行乱码（如实测输入 'hello\nworld\nfoo\nbar'）均返回 ok:true 并提示「分享码导入成功！」；同时第 452 行 rawStr.trim() 剥离顶部空行，将底部地形整体上移（实测 10 行空顶地图岩层从第 13 行错位到第 3 行）。（影响：玩家误粘贴非地图文本会直接清空当前辛辛苦苦绘制的工坊地形且获虚假成功提示；粘贴原始 ASCII 地图则必然发生纵向错位。）
  - **[High] `js/main.js:677,923 & js/editor.js:475-483`**：工坊模式 Toast 弹窗遮挡核心操作按钮：drawToasts() 在 editor 模式下设 baseY=356、步距 74px 且在 Editor.draw() 之后绘制，连续触发 2-3 条提示（如切换预设并保存）时，第 2/3 条通知（y=430..570）直接覆盖右侧「试玩此瓶」(y=444)、「保存本地」(y=496) 与「分享码/导入」(y=542) 按钮，实测截图 10_editor_en_toasts.png 清晰复现遮挡。（影响：用户在工坊连续操作时主操作区被浮层挡住近 4 秒，视觉混乱且误导点击。）
  - **[Medium] `js/card.js:53,77-80,198-200,239-267,274`**：夜庭纪念卡无诗句布局穿模与长诗句溢出：关闭「诗句落款」(withPoem=false) 时，居中放大玻璃瓶(jw=0.65W)右上瓶唇直接切穿明月(moonX=0.84W)，且右下角 colophon 水印与玻璃瓶右下圆角碰撞（实测 09_card_modal_nopoem_en.png 复现）；开启诗句时，2 行自定义标题 + 4-5 行诗句会纵向覆盖下方 cardStats 统计行(midY+116*sc)。（影响：作为 V2 主打分享卖点的高清纪念卡 PNG 在无诗句模式下出现明显穿模，降低导出壁纸的观感成色。）
  - **[Medium] `js/sim.js:443-446`**：月露遇火种反应不对称：case DEW 检测到邻格 EMBER 时以 100% 概率瞬间汽化为露雾，未检查 onIce 护栏且完全不扣除火种寿命（对比 case EMBER 对水为 !onIce && rnd()<0.07 且 life-=60）。Node 实测冰面上 1 颗火种 10 tick 即汽化 6 格月露而寿命几乎不减。（影响：单颗火种落入月露池会产生违背热力学直觉的剧烈无限沸腾，破坏冰面融水优先级规则。）
  - **[Medium] `js/main.js:903-909`**：固定步长累加器 acc 缺少上限封顶：loop() 虽将单帧增量钳制在 Math.min(100, now-lastT) 并限制每帧最多 steps<3（49.8ms），但未对 acc 本身截断。若低端机持续低于 20 FPS（帧耗>50ms），acc 将单调无限堆积，恢复流畅后持续以 3 倍速快进消化积压。（影响：弱性能设备或切帧抖动后出现明显快进跳帧，未彻底根治 spiral-of-death 积压问题。）
  - **[Medium] `js/editor.js:201-215`**：剪贴板复制异常伪报成功：navigator.clipboard.writeText 拒绝时（非 HTTPS 域名、iframe 限制或权限拒绝），catch 块未降级调用 document.execCommand('copy')，反而直接写入 I18N.t('codeCopied') 提示「已复制分享码到剪贴板！」。（影响：在本地 HTTP 或受限嵌入环境中点击复制实际未写入剪贴板，却误导玩家以为分享码已复制。）
  - **[Medium] `js/main.js:542-543,596-608,631-641 & js/editor.js:100-113,396-412,432-434,458`**：多处画布 UI 排版拥挤与自定义实体无上限：1) 第 1 关首次打开提示框未隐藏 firstGuide，底部旧引导文字透出重影(03_stage1_hint_zh.png)；2) 工坊 4 位数配额(1000/1500)紧贴「−」按钮边框，英文 Bramble 贴边，存档名硬切前 10 字符无省略号(10_editor_en_toasts.png)；3) 自制关卡无花苞/灯笼数量上限，超 4 个时右侧目标图标溢出画布，40 字瓶名/80 字诗句不截断会撞入瓶身或工具栏，且 decodeShareCode 未限制有限工具配额上限(可注入 1e300)。（影响：新手首关开提示即见重叠残影；自制/导入关卡极易触发 HUD 溢出或渲染过载。）
  - **[Medium] `js/main.js:8-16,350-397 & runtime/mobile`**：全画布无语义 DOM 控件且移动端竖屏高度极度压缩：全部核心交互按钮绘制在 Canvas 内部（v2-playtest-results.json 中 visibleButtons:[], startClick/langClick/editorOrCardClick 均 null）；在 390×844 竖屏手机实测下，16:9 固定画布缩放为 390×219 CSS 像素(上下 74% 黑边)，工坊配额「−/+」按钮仅 7.3×7.9px、彩瓣色点仅 5.5×8.5px。（影响：屏幕阅读器与自动化巡检无法识别交互控件；手机竖屏下按钮远低于 44px 触控标准，工坊与自由瓶几乎无法单手精准点击。）
  - **[Low] `js/stages.js:320,508,540 & js/editor.js:420,458 & js/i18n.js:29,58,408`**：多语言边角遗漏与重复数据源漂移：stages.js:508('Custom Bottle')、540('ASCII Bottle')、editor.js:458('Custom') 与 editor.js:420('ON'/'OFF') 未接入三语字典；stages.js 中保留的日语原文与 i18n.js 已产生漂移(stages.js:320 与 i18n.js:408 公式不一致)；i18n.js 残留无用键 resetBody(与 resetBodyFull 语义矛盾)、seasonTag、freeBottleTitle；切换语言后在屏 toast 保持旧语种(05_free_bottle_en.png)。（影响：中/日界面偶现英文回退词，且双份文案增加后续维护出错率。）
  - **[Low] `js/card.js:100-104,280-309 & js/editor.js:352`**：离屏画布重复分配与工坊冗余模糊渲染：MemorialCard.render() 每次调用都新建 336×224 离屏 canvas，download() 生成的 2560×1440(~14.7MB) 导出 canvas 在 toBlob 后未置零 width/height 促释显存；Editor.draw() 在静态编辑状态下仍每帧全量执行 renderCells() 与 blurCtx.filter。（影响：在低内存移动设备连续导出多张 1440p 卡片时易造成瞬时显存峰值；工坊空置时额外耗电。）
  - **[Low] `js/main.js:210,287-295 & js/sim.js:283-284,356-359 & js/i18n.js:39,207 & js/audio.js:64-76,82`**：音画与叙事细节不一致：1) 自由之瓶在 0/9 即解锁(main.js:210)，但通关结局仍提示「自由之瓶已添入三要素」(i18n.js:39)；2) 月露促开同帧同时推 dew_bloom 与 bloom，叠加 30 个振荡器与 92 粒加法粒子造成纯白过曝(04_free_bottle_zh.png)；3) 图鉴宣称萤火虫会被月露吸引(i18n.js:207)，实则 attractors 不含 DEW；4) Sound.ambient() 切后台未取消 setTimeout，suspend() 未调 cancelScheduledValues(t)。（影响：通关奖励感弱化，月露开花瞬时音画偏刺眼，后台仍有 3.5-7 秒空转定时器唤醒。）

#### 3. 实测评测（对比 V1）
- **运行与性能**：官方自动化遥测与本地 Playwright 深度实测均表现稳定：0 Console Error、0 Warning、0 Page Error、0 局部 404、0 外部请求、0 原生弹窗，FPS 稳定 61，首屏加载 2700ms；DPR=3 设备实测主画布缓冲严格钳制在 2560×1440(effectiveDpr=2)；visibilitychange 切后台确认冻结 tick(19→19) 并挂起 AudioContext('suspended')；生产模式 window.__t 为 undefined，?debug=1 正常暴露。需警惕两项运行时隐患：一是通过 Web Audio 探针 100% 复现的持续噪声泄漏(离开 play 或开弹窗后 pours.water 增益永久保持 0.1)；二是官方无头测试因纯 Canvas 无 DOM 按钮导致 3 张官方截图均停留在木架页。
- **画面与交互体验**：对比 V1 截图，V2 主木架页美学气质延续极佳：右上三语胶囊、底部金黄「开始旅程」大按钮与左侧「瓶景工坊」按钮层次分明，自由之瓶置于右下角并泛淡青微光，中/日/英三语字体渲染清秀；清档二次确认浮层、双标签发现笔记与开启诗句的夜庭纪念卡(08_card_modal_en.png)质感上乘。但多处新增界面在实测截图中暴露硬伤：工坊 2-3 条 toast 直接盖住右侧核心按钮(10_editor_en_toasts.png)，无诗句纪念卡玻璃瓶右上唇切穿明月且水印撞瓶角(09_card_modal_nopoem_en.png)，首关提示框透出下方首次引导残影(03_stage1_hint_zh.png)，且 390×844 竖屏手机被 16:9 缩放压至 219px 高，触控按钮退化至 7-13px。
- **玩法与手感**：核心解谜 9 关手感与数值完全承袭 V1 高水准，三语化彻底消除中文与英文玩家的诗句/提示/图鉴阅读门槛。自由之瓶新增的月露、萤火虫与四季彩瓣配合底部色板选择器与五声音阶音效带来极高治愈感，工坊 42×28 绘制与一键试玩闭环完整。但玩法体验受制于实测复现的机制瑕疵：萤火虫因奇偶坐标漏检忽略 75% 彩瓣花且撞岩向上穿顶，月露遇火种瞬间无限汽化，加之原始 ASCII 导入易被误粘贴文本清空作品，削弱了沙盒与 UGC 工坊的打磨度。

#### 4. 后续迭代意见（修复项 & V3 方向）
- **发布前优先修复（Immediate Fixes）**：
  - 在 js/audio.js 新增 Sound.stopPours()（调用 gain.cancelScheduledValues(t) + setValueAtTime(0, t) 清零全部 8 路循环噪声并在 suspend() 中同步停掉 ambient 定时器），于 js/main.js 的 leaveStage()、openCardModal()、打开 journalOpen/resetConfirmOpen 时立即调用，彻底根治持续噪音泄漏。
  - 修复 js/sim.js 萤火虫核心物理：stepFireflies() 将花心扫描改为逐像素步进(x++,y++)或维护增量花心集合以消除 75% 漏检与空扫开销；碰撞回弹区分水平/垂直法线（依据 f.vx/f.vy 回退对应轴）防止上穿岩顶；同步修复 case DEW 遇 EMBER 逻辑，遵循 !onIce 与寿命扣减。
  - 加固 js/stages.js decodeShareCode() 原始 ASCII 分支：去除开头 .trim() 改用 trimEnd 保留顶部空行，要求至少包含有效地形字符且拒绝含高比例非法字符的普通文本；限制工具预算最大值(如 <=9999)与自制图花苞/灯笼总数上限(如 <=12)，并在 js/editor.js 复制失败时降级 execCommand('copy') 且真实提示失败。
  - 修复实测复现的 4 处高可见度 UI 缺陷：将工坊 Toast 移至画布底部或顶部居中避免遮挡右侧按钮(js/main.js:677)；调整 js/card.js 无诗句模式月亮位置(moonX=0.90W,moonY=0.12W)或缩小瓶宽(0.58W)并下移水印避免穿模；js/main.js:631 增加 && !hintOpen 消除首关重影；拉宽工坊配额与画刷区并给自定义标题/诗句加裁切行数限制。
  - 修复 js/main.js:903 累加器积压（如 if (steps === 3) acc = 0 或 acc = Math.min(acc, 50)），删除 stages.js 冗余日语副本与 i18n.js 死键，补齐剩余硬编码英文回退串，并为主要按钮提供透明语义 DOM/ARIA 覆盖层以打通无障碍与自动化测试。
- **V3 下一阶段演进方向**：
  - 移动端竖屏自适应重构与触控手感升级：针对手机竖屏(<768px)提供纵向排版（上方全宽玻璃瓶 + 下方大尺寸颗粒托盘与工具栏，全部触控热区 >=44px）并补充倾倒落点放大镜偏移，避免手指遮挡瓶口。
  - UGC 生态与分享链路升级：在工坊新增「撤销/重做栈(Undo/Redo)」、「通关验证印章（作者实测通关后分享码才带 ✓ 可解徽章）」以及基于 URL Hash (#code=HTG2:...) 的一键直开游玩，降低玩家传播门槛。
  - 动态夜庭壁纸导出与深度生态链：在静态 PNG 纪念卡基础上增加 3-5 秒 WebM/GIF 动态微光萤火导出，并在自由之瓶引入昼夜/月相切换（新月/满月影响月露亮度与萤火虫趋光节律）以及「花蜜→蝴蝶/露水结霜」等二阶耦合反应，形成长线收藏与社交传播闭环。

---
