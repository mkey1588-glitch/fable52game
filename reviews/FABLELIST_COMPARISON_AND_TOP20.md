# Fable 5.2 全域案例集扩展对比与 Top 20 迭代重选报告

> 生成时间：2026-11-30T18:44:37.720Z | 数据底座：**372 款可互动在线作品 + 160 条 X 视频演示 = 532 条全景索引** | 源文件归档：[catalog.json](file:///Users/paulrock/Antigravity/fable52game/data/catalog.json) · [ALL_GAMES_REVIEW.md](file:///Users/paulrock/Antigravity/fable52game/reviews/ALL_GAMES_REVIEW.md)

## 一、双站融合与全景横向对比（aiarcade.games vs fablelist.000ooo.ooo）

### 1. 收录重合度与增量规模

| 数据集维度 | 原库 (`aiarcade.games`) | 增量库 (`fablelist.000ooo.ooo`) | 融合后全集 |
|---|---:|---:|---:|
| **可互动在线作品** | 112 | 265（重合 **5**，净增 **260**） | **372** |
| ↳ 游戏类 (`Games`) | 112（含少数沙盒/漫游） | 126（重合 4，净增 122） | **234** |
| ↳ 3D 场景与漫游 (`3D Worlds`) | — | 57（重合 1 `papertrails`，净增 56） | **56** |
| ↳ 创意工具与交互网页 (`Web & Tools`) | — | 61（净增 61） | **61** |
| ↳ 程序化动画与短片 (`Animation`) | — | 21（净增 21） | **21** |
| **纯视频演示 (`Video Demos`)** | 0 | 160（仅 X 视频，无可交互链接） | **160** |
| **总计追踪案例** | **112** | **425** | **532** |

> **双站重合的 5 款核心跨站作品**：`saltline-fable-5-2-fps`（♥15,089）、`papertrails`（♥2,424）、`wusuo-shanmen` / 雾锁山门（♥1,193）、`sublevel-07-fps-repro`（♥158）、`maple-run`（♥14）。两站生态高度互补：`aiarcade.games` 深耕**开源独立游戏与华语/日语开发者社区**（96/112 带 GitHub 源码仓库，偏重玩法系统深度），而 `fablelist.000ooo.ooo` 聚合 **X (Twitter) 英文技术/创意病毒式传播矩阵**（涵盖心脏模拟、DSP 合成器、WebGPU 星球、Kuwahara 手绘短片及海量 3D 物理实验室）。

### 2. 工程开放性、本地可运行率与质量对比

| 来源分组 | 作品数 | 本地可运行 (`playable`+警告) | 纯净无错 (`playable`) | 源码非混淆可直接二开 | 外部反爬/登录门控 | 仅源码待构建 | 全集均分 / 可运行均分 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 原库独有 (`aiarcade`) | 107 | 99 (92.5%) | 69 | 80 | 0 | 0 | 7.43 / **7.57** |
| 双站重合 (`both`) | 5 | 5 (100.0%) | 4 | 4 | 0 | 0 | 8.40 / **8.40** |
| FableList 净增 (`fablelist`) | 260 | 205 (78.8%) | 93 | 128 | 31 | 11 | 5.93 / **6.42** |

**核心对比洞察：**
1. **托管开放度决定“可迭代寿命”**：FableList 新增 260 款在线作品中，有 **31 款指向 `claude.ai/artifact/...`**（受 Cloudflare 与登录壳限制，离线无法镜像运行），另有 **10+ 款托管于 SaaS 平台**（`patch.gg`、`spawn.co`、`usecrayon.ai` 等），离开原站动态服务后缺少运行时模块导致仅得 2.5–4.0 分。相反，**单文件 HTML 或开源 GitHub Pages 作品**（如 `one-heartbeat`、`lanternfall`、`uno-com-escada`、`go-for-launch`、`cinderwatch`）零外链即可 60+ FPS 满血运行，工程价值遥遥领先。
2. **X 点赞热度 vs 工程代码质量的“背离现象”**：社区传播最爆款（如 `starry-nightrider` ♥17,957、`oil-paint` ♥8,017、`crosstown` ♥7,510）往往胜在**首帧美术吸睛或网红平台宣发**；而一批低点赞却用纯原生 WebGL2/WebGPU 手搓的冷门作品（如 `one-heartbeat` ♥153、`go-for-launch` ♥5、`infall` ♥4、`pine-hollow` ♥30）在源码可读性、物理/生理准确性与无错运行上反而达到 9.0–9.5 级天花板。
3. **多赛道破圈拓展迭代空间**：新增 `3D Worlds`（56）、`Web & Tools`（61）与 `Animation`（21）三大非传统游戏赛道后，Fable 5.2 的优势边界从“小游戏”扩展到**医疗/物理教学仿真、WebAudio DSP 音乐工作站与程序化动画短片**。

### 3. 统一 9 大分类矩阵对比（372 款在线作品）

| 分类赛道 | V1 原库数 | 统一后总数 (净增) | 本地可运行数 | 可运行均分 (总/代码) | 代表性高分标杆 |
|---|---:|---:|---:|---:|---|
| Shooter (射击) | 17 | **26** (+9) | 23 | **6.17** / 6.41 | Black Tide (9/10) |
| Action & Adventure (动作冒险) | 40 | **107** (+67) | 96 | **6.55** / 6.98 | Brushwild: a procedural open-world RPG (9/10) |
| Racing & Flying (竞速飞行) | 16 | **50** (+34) | 45 | **6.89** / 7.31 | VICE '86: open-world driving in a neon 1986 Miami (9/10) |
| Strategy & Sim (策略模拟) | 14 | **23** (+9) | 21 | **7.17** / 7.43 | Cinderwatch: a tower defense in a single HTML file (8.5/10) |
| Puzzle & Casual (益智休闲) | 30 | **33** (+3) | 30 | **7.45** / 7.57 | Boo-mas (9/10) |
| Explore & Sandbox (探索沙盒) | 23 | **60** (+37) | 52 | **7.22** / 7.56 | Brushwild: a procedural open-world RPG (9/10) |
| 3D Worlds & Scenes (3D场景与漫游) | 0 | **56** (+56) | 43 | **6.88** / 7.44 | Procedural Arm Rig (9/10) |
| Web Pages & Tools (创意工具网页) | 0 | **61** (+61) | 45 | **6.99** / 7.44 | One Heartbeat (9.5/10) |
| Animation & Film (程序化动画短片) | 0 | **21** (+21) | 9 | **7.00** / 7.78 | The Last Good Pelican (9/10) |

### 4. 160 条纯视频演示 (`Video Demos`) 生态速览与最值得立项复刻的概念

- **主题分布**：`other`: 64 · `3d_scene`: 48 · `game_concept`: 21 · `animation_art`: 17 · `ui_tool`: 7 · `simulation_physics`: 3（完整数据见 [data/video-demos.json](file:///Users/paulrock/Antigravity/fable52game/data/video-demos.json)）。

| # | 概念名称 | 主题 | 创作者 | X 点赞 | 一句话创意亮点 |
|---:|---|---|---|---:|---|
| 1 | 官方：预发布测试期间的各领域项目合集 | `other` | @claudeai | ♥ 43,038 | @claudeai 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 2 | 用 3D 短片讲芝诺悖论：手指为什么永远碰不到 | `3d_scene` | @anxuanng | ♥ 9,925 | @anxuanng 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 3 | 发明新曲式：一首形状像训练过程的交响曲 | `other` | @imjustnewatai | ♥ 9,666 | @imjustnewatai 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 4 | 把 2D 平面图变成能逛的 3D 漫游 | `3d_scene` | @everestchris6 | ♥ 7,331 | @everestchris6 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 5 | 它真的会做设计：一整套记账分账 App 的界面组件 | `ui_tool` | @dominikmartn | ♥ 7,235 | @dominikmartn 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 6 | 「拿出你现在最强的视频」 | `other` | @suna_gaku | ♥ 6,776 | @suna_gaku 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 7 | 用代码临摹一幅画，问它是不是透了原图，它说原图这里有斑、它的没有 | `other` | @yohakutoink | ♥ 6,484 | @yohakutoink 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 8 | 用 Tripo 做 3D 模型，再让它做出手游风格的大厅界面，反馈两三次，背景和运镜都在对话里交代 | `game_concept` | @Dstudio_ai | ♥ 5,385 | @Dstudio_ai 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 9 | 录下自己唱和吹口哨的每一个音，64 段单音拼起来就能用人声演奏几乎任何歌曲，视频里没有放任何原曲 | `other` | @aj_dev_smith | ♥ 5,319 | @aj_dev_smith 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 10 | 一句话让它「用尽全力做一段让人不舒服的视频」 | `other` | @matabee_GTO | ♥ 5,031 | @matabee_GTO 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 11 | 让 Fable 5.2 不用文字来讲代数量子引力 | `simulation_physics` | @cammakingminds | ♥ 5,009 | @cammakingminds 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |
| 12 | 像素风的高斯泼溅场景，用 Fable 5.2 做的 | `3d_scene` | @JungleSilicon | ♥ 4,925 | @JungleSilicon 用 Claude Fable 5.2 做的视频演示，作者没有公开可打开的链接，完整视频在原帖里。 |

---

## 二、新一轮重选：全库最值得迭代的 Top 20 作品

### 筛选纪律与评分模型
1. **硬性准入闸门**：必须本地**零 Console/Page Error、零本地 404** 流畅可运行（`runtimeStatus === "playable"`），**非空屏**，且本地镜像包含**可读可二开的源码**（`!isMinified`，排除 SaaS 壳与无法安全反编译的压缩产物）。符合全项硬条件的干净候选池共 **115** 款。
2. **复合迭代价值公式**：`0.30 × 玩法/功能钩子 + 0.20 × 视听起点 + 0.15 × 手感/打磨 + 0.20 × (代码质量+可改造度)/2 + 0.15 × max(社区热力信号, 综合分)`。
3. **9 赛道多样性与新老均衡**：覆盖射击、动作冒险、竞速飞行、策略模拟、益智解谜、探索沙盒、3D 场景、创意工具与程序化动画全部 9 大分类，同作者最多入选 2 款、首轮 V3 已打磨作品至多保留 3 款作为跨代参照（文末另附 **10 款 100% 全新未迭代替补席**，方便直接开启 20 个零重复的新迭代会话）。

### Top 20 全景汇总表

| # | 作品 | 分类 | 来源 / 首轮状态 | X 点赞 | 四维评分 (总: 玩/视/手/码) | 规模 / FPS | 复合分 | 核心入选一句话 |
|---:|---|---|---|---:|---|---|---:|---|
| 1 | [Boo-mas](#top20-boo-mas) | `puzzle` | 原库精选 | — | **9** (9/9.5/9.5/9) | 90,923L / 2522KB · 47fps | **9.37** | 零贴图零音频的Three.js圣诞杰作，球面圈灯玩法、音画与打磨俱佳。 |
| 2 | [One Heartbeat](#top20-one-heartbeat) | `tools` | **FableList 新增** | ♥ 153 | **9.5** (9/9.5/9.5/9.5) | 3,742L / 475KB · 61fps | **9.34** | 零第三方库手写 WebGL2 心脏生理模拟器，建模、血流与波形精准合一。 |
| 3 | [Go for Launch](#top20-go-for-launch) | `racing` | **FableList 新增** | ♥ 5 | **9** (9/9/9/9) | 2,656L / 210KB · 61fps | **9.19** | 单文件纯代码铸就的硬核阿波罗登月驾驶舱杰作，多总线合成音与十类仪表玩法俱臻上乘。 |
| 4 | [Evensong](#top20-evensong) | `action` | 原库精选 | — | **9** (8.5/9.5/9/9.5) | 117,004L / 85701KB · 61fps | **9.19** | 本批次工程与视听标杆之作，具备 HDR 多pass 后处理、真水面反射波纹与电影级音画协同。 |
| 5 | [The Tallow Deep](#top20-the-tallow-deep) | `action` | 原库精选 · *(V3已改)* | — | **9** (9/9/9/9) | 6,692L / 560KB · 61fps | **9.19** | 单文件实现 WebGL2 HDR 光影与十层哥特恐怖地牢，系统深度堪称标杆。 |
| 6 | [LANTERNFALL](#top20-lanternfall) | `action` | **FableList 新增** | ♥ 1,449 | **9** (8.5/9.5/9/9) | 3,834L / 4732KB · 47fps | **9.14** | 单文件 3834 行源码打造的暗黑荒原小队 RPG 标杆，HDR 管线与全采样音效惊艳。 |
| 7 | [INFALL — you are the black hole](#top20-infall-you-are-the-black-hole) | `action` | **FableList 新增** | ♥ 4 | **9** (8.5/9.5/9/9) | 5,018L / 2518KB · 61fps | **9.14** | 以硬核 GLSL 史瓦西引力透镜与 19 数量级真实尺度吞噬为核心的 WebGL 标杆杰作。 |
| 8 | [Crash Quota](#top20-crash-quota) | `racing` | 原库精选 · *(V3已改)* | — | **9** (9/8.5/9/9.5) | 22,947L / 887KB · 62fps | **9.14** | 零外部依赖自研 WebGL2 渲染与实车形变物理，工程与手感均达全批顶尖水准。 |
| 9 | [Black Tide](#top20-black-tide-hdab0j) | `shooter` | 原库精选 | — | **9** (8.5/9.5/9/8.5) | 6,450L / 1620KB · 56fps | **9.09** | 单文件 WebGL2 标杆之作：程序化手部 IK、雨水着色器与工业级港口枪战氛围惊人。 |
| 10 | [Saltline](#top20-saltline-fable-5-2-fps) | `shooter` | **双站重合** | ♥ 15,089 | **8.5** (8.5/9/8.5/8.5) | 6,194L / 1390KB · 47fps | **9.06** | 单文件浏览器 FPS 标杆，雨夜港口光影、机械生物动作与枪械手感俱佳。 |
| 11 | [Cozy Lisbon](#top20-cozy-lisbon) | `racing` | **FableList 新增** | ♥ 172 | **9** (8.5/9.5/8.5/8.5) | 5,174L / 1099KB · 27fps | **9.02** | 以 WebGL2 墨线多渲染目标与四套现场生成式电台重现全城里斯本的标杆级治愈飞行杰作。 |
| 12 | [Escape the Fable](#top20-escape-the-fable) | `puzzle` | 原库精选 | — | **9** (9/8.5/8.5/9) | 85,192L / 2385KB · 43fps | **9.02** | 工程与谜题生成俱佳的复古 3D 密室，附带求解校验与关卡工坊，堪称网页解谜标杆。 |
| 13 | [Papertrails](#top20-papertrails) | `explore` | **双站重合** | ♥ 2,424 | **9** (8/9.5/9/9) | 5,698L / 20250KB · 53fps | **9.00** | 纸艺立体书美学与物理折叠、声效合成俱臻上乘的Three.js探索佳作。 |
| 14 | [Promptronic 3000](#top20-promptronic-3000) | `tools` | **FableList 新增** | ♥ 55 | **9** (9/9/9/8.5) | 22,447L / 3126KB · 62fps | **8.99** | 兼具硬核每采样 DSP 合成引擎与复古像素工业美学的网页模块合成器标杆。 |
| 15 | [Cinderwatch: a tower defense in a single HTML file](#top20-cinderwatch-a-tower-defense-in-a-single-html) | `strategy` | **FableList 新增** | ♥ 2,448 | **8.5** (8.5/9/8.5/9) | 5,634L / 1085KB · 33fps | **8.98** | 单文件 5634 行源码打造的 3D 霜雪塔防，合批渲染、后处理与 AI 指挥官兼备。 |
| 16 | [Last Return](#top20-last-return) | `explore` | 原库精选 | — | **9** (9/9/8.5/9) | 32,443L / 3905KB · 56fps | **8.96** | 原生WebGL2激光点云与盲眼声学猎手精密咬合的硬核恐怖工程标杆之作。 |
| 17 | [Hidden Layers: a glasswing butterfly in a glasshouse](#top20-hidden-layers-a-glasswing-butterfly-in-a-glasshouse) | `world3d` | **FableList 新增** | ♥ 230 | **9** (8.5/9.5/9/8.5) | 14,736L / 2074KB · 38fps | **8.94** | 纯代码打造透翅蝶与六重数字温室世界，诗意叙事与微距着色的视觉音频巅峰之作。 |
| 18 | [The Last Good Pelican](#top20-the-last-good-pelican) | `animation` | **FableList 新增** | ♥ 144 | **9** (8.5/9/9/9) | 20,599L / 1888KB · 61fps | **8.89** | 纯手写 Canvas 2D 与 Web Audio 驱动的 60 秒手绘风短片，确定性管线与音画同步达到标杆水准。 |
| 19 | [天师摇人](#top20-tianshi-yaoren) | `strategy` | 原库精选 · *(V3已改)* | — | **8.5** (9/8.5/8.5/8.5) | 939L / 115KB · 61fps | **8.89** | 中式民俗美术与老虎机+合成塔防机制完美融合，完成度极高的策略佳作。 |
| 20 | [Pine Hollow — a living ski hill](#top20-pine-hollow-a-living-ski-hill) | `world3d` | **FableList 新增** | ♥ 30 | **9** (8.5/9/9/8.5) | 3,169L / 13714KB · 56fps | **8.84** | 以单文件构建出鲜活生态、自动导演分镜与移轴微缩光影的 3D 滑雪场标杆之作，细节与灵魂感拉满。 |

## 三、Top 20 逐款源码诊断与 V2 迭代路线图

<a id="top20-boo-mas"></a>
### #1 Boo-mas (`boo-mas`)

- **赛道与来源**：`puzzle`（标签：puzzle） | **来源**：原库精选 | **作者**：robinduckett
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/boo-mas)（27 文件 / 90,923 行 / 2521.5 KB） | **技术栈**：Three.js (187), WebGL, Canvas 2D, Web Audio API | **Chrome 实测**：47 FPS，像素变化 96.09%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 9 · 视听 9.5 · 手感 9.5 · 代码 9） | **复合迭代分**：**9.37**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/boo-mas/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/boo-mas/02_active.png)
- **总评**：零贴图零音频的Three.js圣诞杰作，球面圈灯玩法、音画与打磨俱佳。
- **架构优势**：全工程27个文件（约2,582 KB、90,923行，含Three.js r187底座及约17个高内聚src/业务模块，其中main.js 1,531行、world.js 1,115行、audio.js 634行、garland.js 258行）。基于Three.js r187开启HalfFloatType多重采样HDR渲染管线与ACESFilmicToneMapping，通过renderer.setEffects串联UnrealBloomPass与自研BooFinal ShaderPass（含冲击波折射、边缘色散、暗角、午夜红闪及胶片颗粒）。全游戏零外部图片与音频文件，地形、雪屋、小幽灵及圣诞帽均由程序化几何体与Shader构建，16小节自适应圣诞颂歌（AudioEngine）亦全部由Web Audio API实时合成。
- **当前痛点**：图形管线对中低端设备负载偏高：HDR HalfFloatTarget、UnrealBloomPass、自定义全屏着色器叠加2048x2048阴影贴图与极光粒子，在本地无头720p环境下实测帧率为47 FPS，缺少动态画质降级策略。；静态代码扫描显示ui/错误回退路径共使用12处innerHTML，且未采用固定物理步长（fixedStep=false，仅window.boo.step调试接口使用定步长）；此外manifest静态扫描记录了19个Three.js vendor示例未引用路径的404告警，但实际运行时零报错。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：增加帧率自适应降级机制：当连续数秒FPS低于50时自动关闭HalfFloat HDR缓冲、降低阴影贴图分辨率（2048降至1024）或减弱Bloom采样，确保手机端稳定60 FPS。；将UI层中的innerHTML拼接替换为安全的textContent与DOM节点构建，消除潜在注入与重排开销。
  - **P1（核心内容与机制扩张）**：为主循环引入固定时间步长累加器以消除极端掉帧下的球面碰撞/圈选误差，并加入每日固定seed排行榜与幽灵皮肤/灯串配色解锁。；扩展后期生态与敌人变体，如释放暴风雪减速或会分裂的精英Humbug，强化第6夜星球半径封顶（R=42）后的策略深度。
  - **P2（架构/产品级跃升）**：推出同Seed异步幽灵竞速（Ghost Replay分享码）或双人合作点亮超大星球的WebRTC/房间联机模式。；开放创意工坊式的星球生态参数编辑器，允许玩家自定义群系配色、天气频率与关卡目标并一键分享链接。

<a id="top20-one-heartbeat"></a>
### #2 One Heartbeat / One Heartbeat 跳动的 3D 心脏 (`one-heartbeat`)

- **赛道与来源**：`tools`（标签：tools） | **来源**：本次 FableList 新增 | **作者**：@clockendbader · **X 点赞**：♥ 153
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/one-heartbeat)（13 文件 / 3,742 行 / 475.3 KB） | **技术栈**：WebGL2, Canvas 2D, Web Audio API | **Chrome 实测**：61 FPS，像素变化 22.73%，0 报错/0 404
- **评审得分**：综合 **9.5/10**（玩法/体验 9 · 视听 9.5 · 手感 9.5 · 代码 9.5） | **复合迭代分**：**9.34**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/one-heartbeat/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/one-heartbeat/02_active.png)
- **总评**：零第三方库手写 WebGL2 心脏生理模拟器，建模、血流与波形精准合一。
- **架构优势**：非压缩全可读源码共 13 个文件（486,743 字节，总计 3,742 行），零第三方引擎与外部模型依赖。js/geometry.js（858 行）基于椭球、蛋形体与胶囊体等有向距离场（SDF）原语配合手写 Surface-Nets 网格化器生成四腔室、四大瓣膜、乳头肌、冠脉及希氏束-浦肯野传导网络；js/physio.js（558 行）以 DT=0.0002 s 固定积分步长求解闭环集中参数循环系统 ODE，基于时间可变弹性模量与伯努利压差自发驱动瓣膜开合（支持正常、房颤 af、完全性房室传导阻滞 chb 与主动脉瓣狭窄 as），并写入 8,192 样本环形缓冲区；js/renderer.js（393 行）为纯 WebGL2（#version 300 es）着色器管线，在顶点着色器 deform() 中按腔室容积实时形变心脏与切面，片元着色器支持瓣膜钙化噪声与电传导荧光脉冲；js/blood.js（135 行）执行体积守恒的血液粒子平流；js/charts.js（248 行）在 Canvas 2D 实时绘制同轴 Wiggers 曲线；js/audio.js（85 行）用 Web Audio API 合成 S1/S2 瓣膜闭合音与主动脉狭窄杂音；js/app.js（480 行）与 js/i18n.js 统筹双语（含阿拉伯语 RTL）与交互状态。
- **当前痛点**：静态分析显示未监听 visibilitychange 后台暂停（hasVisibilityPause=false），切换标签页后 ODE 积分与 WebGL 渲染仍持续空转消耗资源。；未显式编写 WebGL Buffer/Program 的清理释放逻辑（disposeCount=0），且 js/app.js 与 i18n 渲染存在 29 处 innerHTML 模板拼接。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：补充 document visibilitychange 监听，在页面进入后台时自动暂停 rAF 渲染与物理音轨（murmurGain 置零），并添加 WebGL 上下文丢失与销毁清理钩子。；逐步将 app.js 中非必要富文本处的 innerHTML 替换为安全的 DOM 节点构建或 textContent。
  - **P1（核心内容与机制扩张）**：支持在右侧 Wiggers 示波图上点击或拖拽时间光标，反向定格 3D 心脏对应时刻的瓣膜与血流状态。；扩充教学病例库（如二尖瓣反流、室间隔缺损），并允许同屏分栏对比“正常 vs 病变”双心脏跳动与波形差异。
  - **P2（架构/产品级跃升）**：开放前负荷、外周阻力与心肌收缩力等生理常数调节抽屉，面向医学院校推出可嵌入教案的交互式病例评测模式。

<a id="top20-go-for-launch"></a>
### #3 Go for Launch / Go for Launch 从地球到月球驾驶舱 (`go-for-launch`)

- **赛道与来源**：`racing`（标签：racing） | **来源**：本次 FableList 新增 | **作者**：@clockendbader · **X 点赞**：♥ 5
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/go-for-launch)（1 文件 / 2,656 行 / 210.0 KB） | **技术栈**：Three.js, Canvas 2D, Web Audio API | **Chrome 实测**：61 FPS，像素变化 92.82%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 9 · 视听 9 · 手感 9 · 代码 9） | **复合迭代分**：**9.19**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/go-for-launch/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/go-for-launch/02_active.png)
- **总评**：单文件纯代码铸就的硬核阿波罗登月驾驶舱杰作，多总线合成音与十类仪表玩法俱臻上乘。
- **架构优势**：全作浓缩于单个非压缩 index.html（210.0 KB、2656 行）。需纠正标签误判：源码全文未使用 Three.js/WebGL，而是纯粹依靠 HTML5 Canvas 2D、DOM 菜单与 Web Audio/Speech API 构建。工程分层极度清晰：核心状态 newShip() 与 Script 生成器协程驱动 8 个飞行阶段（stBoard 至月面降落）；Input 总线统一收敛键盘（1-8 开关、QWEASD 制导计算机、方向键姿态等）、触摸热区 ZONES 与内置自动试玩代理（?auto=good）；Cockpit.build(k) 按逻辑分辨率 1600×900 预烘焙静态金属底板 body 与夜光图例 glowCv；View 负责舷窗外蓝天、发射塔架、星场、地月缩放与月表着陆视效；Snd 模块构建了带 DynamicsCompressorNode 的五路混音总线（eng/amb/sfx/alarm/radio）及全程序化音频。
- **当前痛点**：单文件 2656 行随着任务种类（TK 中 10 种交互模型）与阶段剧本扩充已略显臃肿，未拆分独立 ES 模块不利于大型团队协作维护。；静态分析显示 disposeCount 为 0：窗口尺寸频繁变化时 Cockpit.build(k) 会重绘两张高分屏离屏 Canvas 却未显式释放旧位图引用；此外全套 Web Audio 常驻循环振荡器在会话期间持续挂载。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在 Cockpit.build(k) 重建离屏 Canvas 前将旧 body/glowCv 宽高置零以加速 GC 回收，避免极端缩放场景内存堆积。；为首次接触复杂座舱的新手在 CADET 难度加入可选「暂停指引导览」，缓解首局面对 10 余个仪表区域的认知负荷。
  - **P1（核心内容与机制扩张）**：将单一 index.html 源码拆分为 state/audio/cockpit/stages 等清晰模块再通过轻量打包脚本输出单文件发行版，兼顾开发可维护性与单文件便携性。；扩充突发故障分支池（如再入大气层或月面二次悬停避障事件），提升多次重玩指挥官难度时的不可预测性。
  - **P2（架构/产品级跃升）**：增加「无尽故障训练模式」与可导出分享的飞行黑匣子遥测回放图谱，并开放自定义剧本 JSON 接口供航天迷共创任务。

<a id="top20-evensong"></a>
### #4 Evensong (`evensong`)

- **赛道与来源**：`action`（标签：action） | **来源**：原库精选 | **作者**：evensong-phi.vercel.app
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/evensong)（301 文件 / 117,004 行 / 85700.6 KB） | **技术栈**：Three.js (186), glTF / 3D Assets, WebGL, Web Audio API | **Chrome 实测**：61 FPS，像素变化 28.17%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9.5 · 手感 9 · 代码 9.5） | **复合迭代分**：**9.19**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/evensong/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/evensong/02_active.png)
- **总评**：本批次工程与视听标杆之作，具备 HDR 多pass 后处理、真水面反射波纹与电影级音画协同。
- **架构优势**：高度工业化的模块化架构（301 个文件、85.7MB），通过 `Bus` 事件总线串联核心模块：`core/loop.js` 提供 `DT = 1/60` 固定逻辑步长与帧间插值 `alpha`（`step(dt)` + `frame(dt, alpha)`），支持顿帧 `hitStop()` 与慢动作 `slow()`；`gfx/renderer.js` 实现自定义 HDR 半浮点多采样渲染管线（`QUALITY` / `PHONE` 质量档位与动态降级阶梯 `_ladder()`），串联环境光遮蔽、体积光柱（shafts）、多级泛光与色调映射；`gfx/water.js` 结合平面镜像反射（`Mirror`）、GPU 波纹模拟场（`Ripples`）与 7 厘米积水表面着色器，监听脚步/翻滚/剑刃拖水自动触发水花；`chars/combat.js` 基于分段线段胶囊扫描（`segSeg`）实现精准挥剑与石柱弹刀（`bladeStopped`）；`audio/audio.js` 以 48kHz Opus 无损解码、24 世音+3 UI 声道池、大教堂卷积混响（`naveImpulse`）、动态人声闪避（`VOICE_DUCK`）与动态压缩器实现无缝音乐切片衔接。
- **当前痛点**：首屏资源体量较大（301 个文件约 85.7MB，含大量高精度 `.webp` 法线/ORM 贴图与 48kHz 音频），弱网环境下首次加载耗时较长。；为实现“不可失败（CANT LOSE）”体验而设计的战败救援循环（`rescue.js`）虽降低挫败感，但对追求高惩罚紧张感的传统魂系硬核玩家而言，缺少可选的“经典死亡重置”模式。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：优化初始加载进度反馈与首包体积（如对非首屏二阶段音频/贴图做后台渐进解码与流式预取），缩短玩家在黑屏标题界面的等待时间。；在设置或开局界面增加“标准挑战（死亡重开）/ 朝圣模式（救援续战）”开关，同时满足轻度体验与硬核魂系玩家需求。
  - **P1（核心内容与机制扩张）**：将 `chapters.js` 中已预留的多章节框架（如 `briar` 章节音乐配置）扩展出第二位风格迥异的 Boss 战，提升内容复玩价值。；补充本地战绩统计面板（用时、受击次数、弹反次数、救援次数）与无伤勋章成就。
  - **P2（架构/产品级跃升）**：针对移动端高分屏实机进行性能 Profile（代码注释亦标注 `NOT MEASURED ON A REAL PHONE`），进一步精细化 `PHONE.low` 的水面反射采样预算。；开放 Boss 练习房（Boss Rush / 二阶段直通入口）与社区速通计时榜单。

<a id="top20-the-tallow-deep"></a>
### #5 The Tallow Deep / The Tallow Deep 脂烛深渊 (`the-tallow-deep`)

- **赛道与来源**：`action`（标签：action, explore） | **来源**：原库精选 · 首轮已完成 V3（`iterations/the-tallow-deep-v2`） | **作者**：chojondocho
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/the-tallow-deep)（1 文件 / 6,692 行 / 559.9 KB） | **技术栈**：WebGL2, Canvas 2D, Web Audio API | **Chrome 实测**：61 FPS，像素变化 42.57%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 9 · 视听 9 · 手感 9 · 代码 9） | **复合迭代分**：**9.19**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-tallow-deep/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-tallow-deep/02_active.png)
- **总评**：单文件实现 WebGL2 HDR 光影与十层哥特恐怖地牢，系统深度堪称标杆。
- **架构优势**：令人惊叹的单文件自包含工程：全部代码与生成逻辑浓缩在单个 573KB（6691 行未混淆）index.html 内，零外部资源依赖。内部完整构建了自定义 WebGL2 渲染管线（world/particles/bright/blur/composite 五组着色器）、程序化 PBR 材质生成器（基于 fbm、worley 与 vnoise 合成反照率与法线 TEXTURE_2D_ARRAY）、全套 3D 几何体与粒子/贴花系统、Web Audio 动态威胁追逐配乐（Music.chase）及十层地牢 Roguelike 规则引擎。
- **当前痛点**：仿真主循环仅对 dt 做了 0.05s 钳位而未采用固定时间步长（fixedStep 为 false），在复杂碰撞或低帧率环境下可能出现细微位移差异。；缺少 pointerlockerror 事件回调提示（虽内置触控与多模式设置作为替代），且 6691 行全部耦合在单个 HTML 文件内虽然便于单文件分发，但给后续模块化维护与多人协作带来较高心智负担。；虽然内置自适应降画质逻辑，但启动阶段程序化生成所有贴图与 WebGL2 多 Pass 泛光在低端核显或手机浏览器上仍存在一定初始化耗时与填充率压力。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：增加 pointerlockerror 事件监听并在无法锁定光标时给出引导提示，同时将玩家移动与碰撞检测重构为固定步长累加（如 1/60s）。；为开局前 30 秒增设轻量级的实景安全走廊教学提示，帮助新玩家迅速掌握举灯（RMB）、省油熄灯（F）与信号弹致盲机制。
  - **P1（核心内容与机制扩张）**：基于现有严谨的 UI 词条结构提取语言映射表，补充简体中文/日语等多语言本地化支持，降低大段哥特英文叙事日志的阅读门槛。；针对 The Wick-Eater 追逐阶段增强空间音频方向感与地牢楼梯声呐/微光指引，避免因完全迷路产生挫败感。
  - **P2（架构/产品级跃升）**：在保持单文件打包构建输出（Vite + singlefile）的前提下，将源码拆分为独立 TS/GLSL 模块以便自动化单元测试与社区维护。；加入自定义种子排行榜（Daily Descent）、无尽深渊层及更多职业流派构筑遗物。

<a id="top20-lanternfall"></a>
### #6 LANTERNFALL (`lanternfall`)

- **赛道与来源**：`action`（标签：action） | **来源**：本次 FableList 新增 | **作者**：@loktar00 · **X 点赞**：♥ 1,449
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/lanternfall)（1 文件 / 3,834 行 / 4732.2 KB） | **技术栈**：Three.js, WebGL, Canvas 2D, Web Audio API | **Chrome 实测**：47 FPS，像素变化 94.62%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9.5 · 手感 9 · 代码 9） | **复合迭代分**：**9.14**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lanternfall/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lanternfall/02_active.png)
- **总评**：单文件 3834 行源码打造的暗黑荒原小队 RPG 标杆，HDR 管线与全采样音效惊艳。
- **架构优势**：整部作品打包于单个可读的 `index.html`（4,732.2 KB、3,834 行，`isMinified: false`），内部分模块清晰标注（`util`、`kit`、`humanoid rig`、`heroes`、`monsters`、`animation`、`world`、`render pipeline`、`effects`、`game data`、`game logic`、`interface`、`audio`、`main`）。角色与怪物全部由自定义 `Geo` 放样几何与 CPU 蒙皮 `Figure` 骨骼驱动（`HumanAnim`、`QuadAnim`、`WispAnim`，自带 IK 与步态平稳度统计工具 `LF.ikReport`/`LF.gaitReport`/`LF.rootReport`）；渲染管线（`LF.gfx`）使用 MSAA 半浮点离屏缓冲 `rtScene`，经 `mFog`（8 采样 AO + 指数高度雾 + 4 光源解析点光散射）、4 级 `mDown` 降采样泛光至 `mFinal`（22 采样景深 + AgX 色调映射 + 冷暖分离调色）输出。逻辑层（`LF.game`）严格运行在 `DT = 1/60` 固定步长累加器上并支持切屏追赶模拟（`catchUp`）；音频层（`LF.audio`）零振荡器，全部采用内嵌 157 段真实录音采样（`LF.SFX`）与两首内嵌 OGG 音轨（`MUSIC_B64`）。
- **当前痛点**：将 157 段音频采样与 2 首 OGG 曲目全部以 Base64 内嵌在单文件 HTML 中，导致首包体积膨胀至约 4.73 MB，在弱网环境下首次加载会有一定等待开销。；由于采用高规格 HalfFloat MSAA 与多 Pass 全屏着色器，虽已配置 `cap = 2.1e6` 总像素上限保护，但在开启高倍速或软件渲染时帧率会降至约 47 FPS，缺少显式的图形画质（如关闭景深/降低 MSAA）调节入口。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在菜单（`MENU`）中开放图形档位切换（允许手动开关 `mFinal` 22 采样景深、降低 MSAA 采样或雾散射质量），帮助中低端笔记本与移动设备稳跑 60 FPS。；在主界面或初次进图时增加 1–2 句轻量操作气泡提示（点击敌人集火、点击地面集结走位、空格键释放提灯耀斑），避免部分玩家误以为是纯无操作挂机。
  - **P1（核心内容与机制扩张）**：拓展可解锁职业（代码已预留 `apothecary` 与 `rimebinder`）之间的羁绊技能与更多高阶遗物特效（`RELIC_SPECIALS`），丰富多周目配队策略。；增加不同荒原区域（`REACHES`）的环境机制差异（如风雪减速、沼泽毒雾迫使更频繁依赖 `FLARE` 照明），强化“光源即生存”核心主题。
  - **P2（架构/产品级跃升）**：提供分包异步音频资源构建选项（将 `MUSIC_B64` 与高码率音效外置按需加载），在保留单文件发行版的同时推出首屏秒开轻量版。；依托已有的确定性种子（`mulberry(run.seed)`）与离线追赶机制，扩展每日同种子挑战与通关构筑分享卡片。

<a id="top20-infall-you-are-the-black-hole"></a>
### #7 INFALL — you are the black hole / INFALL 你就是黑洞 (`infall-you-are-the-black-hole`)

- **赛道与来源**：`action`（标签：action） | **来源**：本次 FableList 新增 | **作者**：@AugustCastilIo · **X 点赞**：♥ 4
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/infall-you-are-the-black-hole)（15 文件 / 5,018 行 / 2518.5 KB） | **技术栈**：Three.js (187), WebGL, Canvas 2D, Web Audio API | **Chrome 实测**：61 FPS，像素变化 53.47%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9.5 · 手感 9 · 代码 9） | **复合迭代分**：**9.14**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/infall-you-are-the-black-hole/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/infall-you-are-the-black-hole/02_active.png)
- **总评**：以硬核 GLSL 史瓦西引力透镜与 19 数量级真实尺度吞噬为核心的 WebGL 标杆杰作。
- **架构优势**：项目共 15 个本地文件（总计 2,578,922 字节、5,018 行，未混淆），核心逻辑与内联 Three.js r187 均集成于 741.9KB 的 index.html，辅以 9 张行星 .webp 贴图与本地 STIX Two Text 字体。渲染管线由后处理类 il 驱动：采用 rtBack/rtScene（含 DepthTexture）与分帧更新的 envRT 环境立方体贴图，在片段着色器 A2 中执行史瓦西光线弯曲积分、diskShade() 吸积盘多普勒束聚与黑体辐射着色及 segHit() 深度二分遮挡判定，并串联 6 级降/升采样 Bloom（P2/I2）与 ACES 色调映射（L2）。
- **当前痛点**：manifest.status 为 partial_assets（1 处外部引用返回非 200），且 index.html 头部引用了 guscastillo.com 与 gus-pulse.vercel.app 外链遥测脚本，离线环境存在外链冗余。；全量 Three.js 与 5,000 余行代码耦合在单份 index.html 中，且 toggleList()/update() 等处使用了 8 次 innerHTML 拼接 DOM，不利于长期模块化维护。；UI 仅暴露基础开关而未提供引力透镜采样步数（uSteps）或闪烁减弱选项，仅能通过 URL 参数 ?low=1 或 ?nolens 调整画质。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：剥离离线状态下无响应的外部统计脚本（gus-pulse 等）并排查剩余 1 处非 200 资源引用，确保纯静态包零网络告警。；在暂停面板中增加「引力透镜画质（高/低）」与「减弱屏幕闪光」设置项，替代隐藏的 URL 参数。
  - **P1（核心内容与机制扩张）**：将着色器（GLSL）、天体词典（xn）、音频引擎（gl）与 UI（pl）拆分为标准 ES Modules，并将 8 处 innerHTML 替换为安全的 DOM 构建。；为大型天体潮汐剥离阶段增加更直观的引力牵引线或质量转移百分比微提示，降低新手在恒星/星系阶段找不到可吞噬目标时的迷失感。
  - **P2（架构/产品级跃升）**：围绕对数尺度图鉴（Everything eaten）拓展科普百科卡片与特定天体挑战模式（如限时吞噬太阳系或避开双黑洞追猎的竞速榜）。

<a id="top20-crash-quota"></a>
### #8 Crash Quota / Crash Quota：配额撞毁 (`crash-quota`)

- **赛道与来源**：`racing`（标签：racing, action） | **来源**：原库精选 · 首轮已完成 V3（`iterations/crash-quota-v2`） | **作者**：Mythfinity
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/crash-quota)（26 文件 / 22,947 行 / 887.4 KB） | **技术栈**：WebGL2, Canvas 2D, Web Audio API | **Chrome 实测**：62 FPS，像素变化 97.28%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 9 · 视听 8.5 · 手感 9 · 代码 9.5） | **复合迭代分**：**9.14**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crash-quota/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crash-quota/02_active.png)
- **总评**：零外部依赖自研 WebGL2 渲染与实车形变物理，工程与手感均达全批顶尖水准。
- **架构优势**：项目共 26 个纯原生 JS 文件（908.7 KB、22947 行未混淆代码），无任何第三方框架依赖。包含 2042 行自研 WebGL2 渲染器（src/engine/renderer.js）、跨站放样车体变形（src/art/car-art.js）、SAT 分离轴碰撞与半街机物理（src/game/vehicle.js）、曲率预计算驱动的狂暴 AI（src/game/ai.js）、40 个独立状态机假人（src/game/dummies.js）、固定 60 Hz 步长规则中枢（src/game/game.js）及 1483 行纯合成器音效与动态音乐系统（src/sys/audio.js）。
- **当前痛点**：资源销毁钩子覆盖尚简：静态分析显示 disposeCount 仅 3（虽然世界几何常驻且稳态零分配，但若未来扩充多张地图切换仍需补全批量 Mesh/Texture 清理）。；演示局规模有限：当前仅提供 Bashwell Proving Ground 单张试验场及 60 秒班次倒计时框架，耐玩深度受制于 Demo 篇幅。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在现有胜利结算或标题菜单加入「自由破坏 / 无尽加时」模式开关，解除 60 秒 Demo 时限限制以释放耐玩度。；为车库选车界面增加更直观的实车 3D 转台预览与各车型冲撞质量/装甲数据条对比。
  - **P1（核心内容与机制扩张）**：复用现有模块化工业构件管线扩充 2–3 张新试验场地图（如港口集装箱区、泥地越野场或立体立交桥），配合不同地形摩擦参数。；深化局部损伤系统，例如引擎冒黑烟减速、轮胎爆胎漂移或撞掉车门零件飞散。
  - **P2（架构/产品级跃升）**：基于确定性种子（seed + fixed 60 Hz step）开发本地分屏或 WebRTC 联机拆车竞技场。；加入多班次职业晋升体系与自定义实验车辆涂装/撞击保险杠改装系统。

<a id="top20-black-tide-hdab0j"></a>
### #9 Black Tide (`black-tide-hdab0j`)

- **赛道与来源**：`shooter`（标签：shooter） | **来源**：原库精选 | **作者**：—
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/black-tide-hdab0j)（1 文件 / 6,450 行 / 1619.9 KB） | **技术栈**：Three.js (180), WebGL2, Canvas 2D, Web Audio API | **Chrome 实测**：56 FPS，像素变化 97.41%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9.5 · 手感 9 · 代码 8.5） | **复合迭代分**：**9.09**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/black-tide-hdab0j/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/black-tide-hdab0j/02_active.png)
- **总评**：单文件 WebGL2 标杆之作：程序化手部 IK、雨水着色器与工业级港口枪战氛围惊人。
- **架构优势**：全作以 1.62MB（6450 行）单文件 index.html 交付，内联完整 Three.js r180 引擎及全部 3D 资产生成管线（无外部模型/贴图文件依赖）。在 Saltline 原版工业港口基础上重构为海盗劫案任务（Mission：破解 3 座中继站读取货单、从 6 个集装箱中识别真保险箱并守住舷梯撤离）与波次坚守模式（Holdout），支持 Standard/Hard/Brutal 三档难度。工程上实现了全程序化几何构造（PAC-9 Longshore 突击步枪与 PAC-4 Bosun 手枪均由几何基元拼装并带枪身刻字）、双骨反向运动学与 15 自由度手指关节混合系统（Nd/YL）、基于 onBeforeCompile 注入的自定义手臂织物/皮革与动态雨水聚珠着色器（armSurface/armMicro/armBump），以及纯程序化风雷海浪/枪声/无线电合成音频管线。
- **当前痛点**：1.62MB 单文件将 Three.js 库、海量程序化几何函数、着色器与 UI 样式全量打包进单个 HTML，首屏解析编译与着色器首次编译卡顿风险较高。；armMicro 片元着色器中的双层雨滴（for int o=0; o<2）与屏幕空间导数法线（armBump 的 dFdx/dFdy）、2048 阴影贴图对中低端移动设备 GPU 压力较大，且强依赖外链 Google Fonts（Big Shoulders Display / IBM Plex Mono）。；UI 构建包含 7 处模板字符串 innerHTML 渲染，且主更新循环采用可变 dt 而未切分固定物理步长，低帧率下弹道或角色碰撞步进精度略有浮动。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在首帧进场或部署加载阶段（WAITING FOR FIRST LIGHT）增加 renderer.compileAsync 预编译常用着色器变体，消除首次开火或切换室内外雨滴着色器时的微卡顿。；针对移动设备默认自动降级至 low/medium 渲染档位（缩小 shadowMap 分辨率并跳过雨滴微珠着色循环），确保手机端也能稳定跑在 50+ FPS。
  - **P1（核心内容与机制扩张）**：扩充任务变体与海盗劫案工具（如烟雾弹、中继干扰器或可破坏锁具），为“真假六个箱子”推理环节增加更多港口线索交互与随机港口布局。；补充动态音乐层（潜行低音脉冲随警报级别升调为战斗鼓点）与命中/击杀音效的空间混响区分，进一步强化港口纵深感。
  - **P2（架构/产品级跃升）**：将 6450 行单体结构拆分为标准模块化构建管线（保留单文件导出脚本用于分发），并引入基于 WebRTC/WebSocket 的 2–4 人合作劫案模式。；开放自定义 Holdout 挑战参数（如敌兵配比、潮汐能见度、武器限制）与个人战绩/评级榜单持久化。

<a id="top20-saltline-fable-5-2-fps"></a>
### #10 Saltline (`saltline-fable-5-2-fps`)

- **赛道与来源**：`shooter`（标签：shooter） | **来源**：双站重合 | **作者**：@felixrieseberg · **X 点赞**：♥ 15,089
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/saltline-fable-5-2-fps)（1 文件 / 6,194 行 / 1390.2 KB） | **技术栈**：Three.js (180), WebGL2, Canvas 2D, Web Audio API | **Chrome 实测**：47 FPS，像素变化 98.24%，0 报错/0 404
- **评审得分**：综合 **8.5/10**（玩法/体验 8.5 · 视听 9 · 手感 8.5 · 代码 8.5） | **复合迭代分**：**9.06**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-fable-5-2-fps/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-fable-5-2-fps/02_active.png)
- **总评**：单文件浏览器 FPS 标杆，雨夜港口光影、机械生物动作与枪械手感俱佳。
- **架构优势**：项目采用 1390.2 KB（6194 行）单文件 HTML 打包结构，内嵌 Three.js r180 与完整自研子系统。渲染层通过 low 到 ultra 四档预设动态调节分辨率缩放（scale 0.7–1.0）、MSAA（0–4x）、阴影贴图（2048–4096）、体积光步进（volSteps 12–40）、AO 与平面水洼反射；角色方面以程序化骨骼构建器 iu 驱动四旋翼无人机 Gull（Q_）与四足机械犬 Hound（Z_，内置双连杆逆运动学解算器 q_）；武器模块 dm 基于弹簧阻尼（pa/ma）处理 PAC-9 步枪后坐力、视角晃动与多段换弹关键帧，并全链路使用 Web Audio API 合成空间音效与枪声。
- **当前痛点**：主循环缺少时间步长钳位（dtClamp=false）与固定物理步长（fixedStep=false），在浏览器切换标签恢复或低帧率卡顿时可能造成位移穿透或弹簧系统（ma）失稳风险。；未实现独立音频静音快捷键/开关（hasMuteToggle=false），且依赖外部 Google Fonts CDN；单文件 6194 行 esbuild 打包形态缺乏独立模块边界，后续多人或内容扩展维护成本偏高。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在主循环中补充 dt = Math.min(rawDt, 0.05) 步长钳位，并为弹簧与物理更新引入子步或固定步长，防止切后台/掉帧引起的穿模与抖动。；补充 M 键及设置面板内的全局静音开关，同时优化标题页背景水印透明度与无线电字幕自动换行，消除文字重叠与尾部截断。
  - **P1（核心内容与机制扩张）**：在 PAC-9 步枪之外增加副武器（战术手枪/霰弹枪）或投掷物（EMP 手雷瘫痪 Hound 护盾），丰富中继防守战的战术破局手段。；增加多难度档位、局内战术小地图/中继方向引导脉冲，以及结算后的分项评分排行榜本地持久化。
  - **P2（架构/产品级跃升）**：拆解单文件打包架构为可复用的模块化引擎工程，剥离外部字体依赖以支持离线 PWA。；基于现有港口关卡结构拓展多张码头/货轮夜间地图，并探索轻量级双人合作 PvE 联机模式。

<a id="top20-cozy-lisbon"></a>
### #11 Cozy Lisbon / Cozy Lisbon 飞越里斯本 (`cozy-lisbon`)

- **赛道与来源**：`racing`（标签：racing） | **来源**：本次 FableList 新增 | **作者**：@goncalo_canhoto · **X 点赞**：♥ 172
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/cozy-lisbon)（12 文件 / 5,174 行 / 1098.7 KB） | **技术栈**：Three.js, WebGL | **Chrome 实测**：27 FPS，像素变化 73.31%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9.5 · 手感 8.5 · 代码 8.5） | **复合迭代分**：**9.02**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/cozy-lisbon/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/cozy-lisbon/02_active.png)
- **总评**：以 WebGL2 墨线多渲染目标与四套现场生成式电台重现全城里斯本的标杆级治愈飞行杰作。
- **架构优势**：项目共 12 个文件（`index.html` 6.5 KB、`assets/index-BYpiA--F.js` 807.8 KB / 5,076 行、样式 `index-Do1JnShh.css` 26.8 KB 及本土风格字体 `Caprasimo`、`Shantell Sans`）。核心渲染管线 `Iu` 基于 WebGL 2 多渲染目标（MRT `gbuf`：同时输出颜色 `tColor` 与法线/深度 `tGeo`）实现屏幕空间钢笔墨线描边（`inkU`）、双通道 Bloom（`bloomA`/`bloomB`）、2048px 阴影贴图（`shadowRT`）与穿云淡出效果（`uFade`）；地理系统涵盖两万八千余栋红瓦屋顶、松树与 45+ 真实地标；音频子系统 `oh`/`ah`/`th` 纯手工通过 Web Audio API 合成发动机、风声、擦水声、海鸥、教堂钟声与 4 套风格迥异的里斯本电台。
- **当前痛点**：图形管线像素填充压力较高：WebGL 2 MRT 双通道渲染 + 屏幕空间描边 + 2048px 阴影 + Bloom 在集成显卡或无头软件光栅化模式下负荷较重，即便触发自适应降采样仍可能掉至 30 FPS 以下。；部分细节仍有打磨空间：`01_initial.png` 中加载遮罩与葡式蓝白瓷砖底纹叠加导致标题页文字偏淡；核心业务逻辑全部打包在单一 807 KB JS 文件中（另有少量 `innerHTML` 模板拼接），未单独拆分地理数据与音频引擎。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：优化加载过渡幕布与标题按钮的对比度（在瓷砖花纹与“Take off”文字下方增加更实的纸质底卡或描边），避免淡入过程中文字不易辨认。；在 `Auto` 画质下允许更积极地降级阴影分辨率（如从 2048 降至 1024）或关闭高耗时 Bloom 通道，将低端核显/软件渲染设备帧率稳定拉升至 45–60 FPS。
  - **P1（核心内容与机制扩张）**：在暂停界面或相册中增加已解锁隐藏彩蛋线索提示与快速传送至已发现机场/地标的功能，降低全图鉴收集的赶路重复感。；加入可切换的机翼第一人称/机头视角与一键导出高清明信片合集图功能。
  - **P2（架构/产品级跃升）**：将 `index-BYpiA--F.js` 中的地理地标数据、WebGL2 MRT 描边管线与 Web Audio 合成电台拆分为独立可复用开源包。；沿用同一手绘墨线与生成式电台架构拓展系列城市 DLC（如“Cozy Kyoto”或“Cozy Porto”）。

<a id="top20-escape-the-fable"></a>
### #12 Escape the Fable / Escape the Fable 逃离寓言 (`escape-the-fable`)

- **赛道与来源**：`puzzle`（标签：puzzle） | **来源**：原库精选 | **作者**：ai-gamez-r-funz
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/escape-the-fable)（25 文件 / 85,192 行 / 2385.5 KB） | **技术栈**：Three.js (187), WebGL, Canvas 2D, Web Audio API | **Chrome 实测**：43 FPS，像素变化 97.88%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 9 · 视听 8.5 · 手感 8.5 · 代码 9） | **复合迭代分**：**9.02**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/escape-the-fable/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/escape-the-fable/02_active.png)
- **总评**：工程与谜题生成俱佳的复古 3D 密室，附带求解校验与关卡工坊，堪称网页解谜标杆。
- **架构优势**：项目共 25 个未混淆 ES Module 文件（总计 2,442,749 字节、85,192 行，含本地托管的 Three.js r187 `three.module.js` 与 `three.core.js`）。模块职责清晰：`main.js` 管理 `App` 生命周期、URL 哈希路由与背景巡游 `MenuScene`；`generator.js` 的 `generate()` / `build()` 采用“从出口逆向生长锁链树”的程序化生成算法，并借助 `manifest.js` 中的 `checkLevel()` 求解器验证房间 100% 可逃脱，同时叠加 `hidePhoto()` 找茬暗格与 `addAid()` 隐形墨水/放大镜机制；`world.js` 构建房间几何、光影、悬停高亮与动态开启动画；`player.js` 负责第一人称碰撞与视角；`editor.js` 提供完整关卡工坊。
- **当前痛点**：缺少切屏自动暂停（`hasVisibilityPause=false`），玩家切换标签页后 `Game` 计时器仍会继续走表。；渲染光照开销在软件 WebGL 下偏重：`world.js` 启用了 1024×1024 投射阴影的吊灯 `PointLight` 及最多 3 个额外道具点光源，本地无头试玩帧率为 43 FPS，移动端或核显设备帧率易进一步波动。；触控交互仅停留在基础适配：`platform` 为桌面端，虽有 `hasTouchSupport=true` 标记，但标题页与第一人称移动仍高度依赖 `WASD` 与指针锁定，缺乏虚拟摇杆与移动端专属交互按键；另外存在 4 处 `innerHTML` 拼接（SVG/文本片段）及 `manifest` 静态扫描器误抓 `three.module.js` 内部路径导致的 20 条假性 404 记录。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在 `main.js` 监听 `visibilitychange` 事件，页面失焦时自动暂停游戏计时与音效，切回时平滑恢复 `last` 时间戳。；在设置或菜单中增加画质开关（关闭额外点光源动态阴影或将阴影贴图降至 512×512），提升低配设备与无头环境的运行帧率至 60 FPS。
  - **P1（核心内容与机制扩张）**：为平板与触屏浏览器补充浮层双指/虚拟摇杆及“点击准星交互”快捷按钮，补齐移动端可玩性。；扩展主题道具库与组合谜题变体，并在结算面板增加每把锁的耗时拆解与推理路径回放。
  - **P2（架构/产品级跃升）**：依托已有的 `Editor` 关卡工坊与 `encodeShare()` URL/JSON 分享链路，建设社区密室种子广场与每日挑战排行榜。；将内置 `innerHTML` 模板片段全部替换为安全的 DOM `createElement` 构造，并支持多语言本地化（含简体中文界面与谜题文本）。

<a id="top20-papertrails"></a>
### #13 Papertrails (`papertrails`)

- **赛道与来源**：`explore`（标签：explore） | **来源**：双站重合 | **作者**：@xikhar · **X 点赞**：♥ 2,424
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/papertrails)（21 文件 / 5,698 行 / 20250.3 KB） | **技术栈**：Three.js, glTF / 3D Assets, WebGL | **Chrome 实测**：53 FPS，像素变化 60.02%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8 · 视听 9.5 · 手感 9 · 代码 9） | **复合迭代分**：**9.00**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/papertrails/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/papertrails/02_active.png)
- **总评**：纸艺立体书美学与物理折叠、声效合成俱臻上乘的Three.js探索佳作。
- **架构优势**：共包含 21 个文件（总计约 20.25 MB），核心逻辑打包为 Vite 产物 assets/index-D1PC4J-z.js（1,026.3 KB，5,665 行），配合 models/tiles.glb（6.0 MB）、models/traveller.glb（83 KB）及纸张法线/纤维/木桌纹理与艺术图集。采用 Wave Function Collapse（WFC）生成包含 Heartland、Desert、Snow、Blossom、Pinewood 五大生物群系的无尽立体书世界；核心模块涵盖子步进弹簧铰链折叠与风摆物理（T(e) 与 applyWind）、多通道自定义后处理管线 ly（Screen-Space AO、Tile 散景景深 gather/fill、Bloom 与光溢 spill、ACES 色调映射、胶片颗粒、色散、边缘轮廓与草地偏色抑制）、实时烘焙 2048px 手绘地图册 Xx，以及纯代码合成的 Web Audio 音效与钢琴配乐引擎（Vy/By/ab/Xy）。（注：因代码经过打包压缩，静态分析未检出内置的 Web Audio 与源码末行 window.addEventListener('resize', D) 逻辑。）
- **当前痛点**：总资源体积高达 20.25 MB（其中 models/tiles.glb 占 6.0 MB，animals.png 占 4.5 MB，atlas.webp 占 2.8 MB），首次加载耗时较长，且抓取清单显示 7 处冗余相对路径引用在静态分析时曾返回 404（运行时被正确路径的 19 个资源兜底）。；默认 high 画质开启全套 AO + 多遍 Bokeh 景深 + Bloom 后处理，在 1280x720 桌面无头环境中仅跑出 53 FPS，缺少激进的动态分辨率或自动降级策略，中低端移动设备帧率承压。；index.html 将 html/body 及 canvas#atlas 设为 cursor: none 且仅在底部提供纯键盘操作提示（Tab/N/M/V），手机与平板用户缺少直观的触控快捷键图标。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：对 models/tiles.glb 启用 Draco 网格压缩并将 animals.png、print_atlas.png 等大体积贴图转为 WebP/KTX2，力争将首屏总资源压降至 8 MB 以内。；在画面左下或右上角增加极简半透明触控图标栏（地图、昼夜、音乐、视角切换），并取消桌面端全局 cursor: none 或改用精致纸笔自定义光标。
  - **P1（核心内容与机制扩张）**：引入基于帧时间监控的自适应画质调节（如连续低于 50 FPS 时自动降低 postScale 或关闭散景高采样数），保障笔记本核显与移动浏览器稳跑 60 FPS。；为五大生物群系补充更多环境交互细节与收集图鉴界面，例如靠近小动物折纸引发动作反应、收集齐特定组合解锁特别明信片。
  - **P2（架构/产品级跃升）**：增加“立体书拍照模式”（可自由调节焦平面、光圈虚化与昼夜色温并一键生成高分辨率明信片分享）。；开放种子共享与社区自定义纸艺贴片/配色主题包（Theme JSON + GLB），让玩家创作并漫游彼此的折叠世界。

<a id="top20-promptronic-3000"></a>
### #14 Promptronic 3000 / Promptronic 3000 Agent 模块合成器 (`promptronic-3000`)

- **赛道与来源**：`tools`（标签：tools） | **来源**：本次 FableList 新增 | **作者**：@fabianstelzer · **X 点赞**：♥ 55
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/promptronic-3000)（203 文件 / 22,447 行 / 3126.2 KB） | **技术栈**：Canvas 2D, Web Audio API | **Chrome 实测**：62 FPS，像素变化 75.74%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 9 · 视听 9 · 手感 9 · 代码 8.5） | **复合迭代分**：**8.99**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/promptronic-3000/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/promptronic-3000/02_active.png)
- **总评**：兼具硬核每采样 DSP 合成引擎与复古像素工业美学的网页模块合成器标杆。
- **架构优势**：项目包含 203 个文件（3,201,205 B，22,447 行未压缩模块源码），基于 Vite 构建，入口 `index.html` 加载 `assets/index-HzGtoJ_5.js` 与 `assets/index-CHWlmNs8.css`，并配备 `api/modules` 及数十个独立合成器模块（如 `808-B8Kt58Zj.js`、`clock-CtgS2Y3g.js`、`adsr-Wn1KzCxK.js`、`additive-D02dlW3N.js` 等）。每个模块遵循标准声明式契约（`id`、`inputs`/`outputs`、`params` 含 `exp`/线性映射、`init(sr)`、`tick(i, o, p, s)` 每采样 DSP 计算与 `looks.svga` Canvas 2D 面板绘制），并支持通过 `rt()` 与 `hn()` 校验并动态加载 Agent 生成的新模块。
- **当前痛点**：静态分析显示 `disposeCount: 0`，长时间高频添加/删除大量自定义模块时缺少显式的 Canvas 与音频节点清理跟踪。；`rt()` 通过 `new Function(t)()` 动态执行模块源码（触发静态检测 `eval: true`），若未来接入公开社区分享模块需加强沙箱隔离。；Agent MCP 工坊面板在无本地后端服务（WebSocket/MCP 桥接）的纯静态镜像下无法联网生成新模块。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：为 `rt()` 动态编译的第三方或 Agent 模块增加隔离沙箱（如独立 AudioWorklet/Worker 边界或白名单校验），降低 `new Function` 直接在主线程执行的安全隐患。；在检测到 `/api` 或 MCP 连接不可用时，为 `AGENT` 面板提供若干离线预设 Patch 与模块源码示例，提升静态部署体验。
  - **P1（核心内容与机制扩张）**：在模块销毁与切换音色时补充显式资源清理逻辑，释放离屏 Canvas 与临时缓冲区引用。；优化窄屏及移动端触控拖拽线缆与推子操作区域，增强跨设备演奏便利性。
  - **P2（架构/产品级跃升）**：全面迁移 `tick()` 逐采样循环至独立 AudioWorkletProcessor 线程，减轻高复音与复杂调制网络下的主线程压力。；开放社区 Patch 广场与标准 WebMIDI 硬件控制器映射导出，完善从网页实验到现场演出的工作流。

<a id="top20-cinderwatch-a-tower-defense-in-a-single-html"></a>
### #15 Cinderwatch: a tower defense in a single HTML file / Cinderwatch 单文件塔防 (`cinderwatch-a-tower-defense-in-a-single-html`)

- **赛道与来源**：`strategy`（标签：strategy） | **来源**：本次 FableList 新增 | **作者**：@kevin_t_ngo · **X 点赞**：♥ 2,448
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/cinderwatch-a-tower-defense-in-a-single-html)（1 文件 / 5,634 行 / 1084.7 KB） | **技术栈**：Three.js, WebGL, Canvas 2D, Web Audio API | **Chrome 实测**：33 FPS，像素变化 89.76%，0 报错/0 404
- **评审得分**：综合 **8.5/10**（玩法/体验 8.5 · 视听 9 · 手感 8.5 · 代码 9） | **复合迭代分**：**8.98**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/cinderwatch-a-tower-defense-in-a-single-html/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/cinderwatch-a-tower-defense-in-a-single-html/02_active.png)
- **总评**：单文件 5634 行源码打造的 3D 霜雪塔防，合批渲染、后处理与 AI 指挥官兼备。
- **架构优势**：整部作品以单一未压缩 `index.html`（1084.7 KB、5,634 行）自洽交付，基于 Three.js `WebGLRenderer` 与 `OrthographicCamera` 构建 3D 等距棋盘。核心采用高度工程化的自定义合批架构（`Soup` 顶点批处理、`SpriteBatch`、`SegBatch`、`DecalBatch`）和程序化 11 层细节纹理图集（`makeDetailTextures()`）；渲染管线包含 `PCFShadowMap` 实时阴影与两段全屏后处理（`M.atmo` 实现 10 采样深度屏幕空间环境光遮蔽、动态高度雾与点光源散射，`M.dof` 实现 40 采样散景景深）。玩法逻辑涵盖 `buildBoard()` 地形与路线生成、4 类防御塔（`archer`、`bombard`、`spire`、`guard`）、`shatter()` 物理碎裂粒子、Web Audio 合成音效与 `aiThink()` 自动布防指挥官。
- **当前痛点**：40 采样 `M.dof` 景深、10 采样 `M.atmo` AO 加上实时阴影在无硬件加速或软件渲染环境下 GPU 负担较重，实测帧率降至 33 FPS；且 `step(rdt)` 在倍速模式下仅循环执行可变步长而非严格固定步长累加器，高倍速时物理/弹道步进精度会随帧率波动。；全量逻辑与着色器耦合在 5,634 行单一 IIFE 闭包中（虽源码可读），后期若扩展更多地形生态与联机排行榜会受限于单文件可维护性。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在设置或快捷栏新增后处理质量开关（允许单独关闭 `M.dof` 40 采样景深或降低 `M.atmo` AO 采样数），让中低端设备或浏览器软渲染轻松突破 50–60 FPS。；将倍速循环从直接重复调用 `step(rdt)` 改为固定步长累加器（如 `FIXED_DT = 1/60`），保证 1x/2x/3x 倍速下弹道命中与兵营 AI 行为完全一致。
  - **P1（核心内容与机制扩张）**：为 `You command` 手动模式补充塔基建造范围预览、防御塔伤害统计面板与一键切换优先目标策略（最前/残血/重甲/对空）。；扩展无尽模式之外的预设战役挑战关与特殊词缀（如极寒减攻速、熔岩地形持续灼烧），提升塔防策略复玩价值。
  - **P2（架构/产品级跃升）**：开源单文件之外拆出模块化构建脚本与自定义地图种子分享码，方便社区玩家设计并分享等距棋盘地形。；引入每日挑战排行榜与 AI 指挥官性格配置（如“稳健防空流”“前压近战流”），打造可比拼布防评分的异步竞技体验。

<a id="top20-last-return"></a>
### #16 Last Return / Last Return 最后的回波 (`last-return`)

- **赛道与来源**：`explore`（标签：explore） | **来源**：原库精选 | **作者**：Stefan Knol
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/last-return)（1 文件 / 32,443 行 / 3904.6 KB） | **技术栈**：Three.js, WebGL2, Canvas 2D, Web Audio API | **Chrome 实测**：56 FPS，像素变化 48.72%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 9 · 视听 9 · 手感 8.5 · 代码 9） | **复合迭代分**：**8.96**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/last-return/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/last-return/02_active.png)
- **总评**：原生WebGL2激光点云与盲眼声学猎手精密咬合的硬核恐怖工程标杆之作。
- **架构优势**：尽管单文件 index.html 体积达 3,904.6 KB（32,443 行未混淆源码，构建版本 1.39.0），其内部由 build.js 按严格模块化结构打包了 00-config.js 至 13-start.js 共 36 个以上清晰注释的源文件及设计的房间、物件与生物定义（静态分析误判含 Three.js，实查 06-renderer.js 为手写原生 WebGL2 渲染管线）。核心渲染中所有实体仅以纯黑深度缓冲遮挡背景，可见世界全由 20 字节步长环形缓冲区（POINT_STRIDE_BYTES = 20）与 GLSL ES 3.00 着色器（POINT_VERTEX_SHADER 支持 4 套色板、距离衰减、受干扰坐标抖动 uInterference 与点寿命淡出）驱动；03-levelgen.js 在 512x512 网格构建固定站 Kessel-9 及种子随机地下设施；08-hollow.js 与 08-director.js 实现盲眼声学猎手五态 AI（钻通风管、顶棚活板门、砸门、被激光束激怒与减速）；07-audio.js 纯程序化合成柴油发电机、升降机电机、脚步声与 3D 空间音效；11-together.js 与 11-voice.js 更内置了 30Hz/10Hz WebSocket 联机同步与语音通信系统。
- **当前痛点**：页面静态引入了外部 Google Fonts（https://fonts.googleapis.com），在离线或网络受限地区会导致字体请求阻塞或退化为系统默认字体。；静态分析未检测到常规全局 resize 监听器与 WebGL 资源 disposeCount，需注意长时间多局重开时的缓冲区管理及 webglcontextlost 恢复机制。；在 02_active.png 刚进入电梯、点云数量尚不多（974 个点）时桌面端实测帧率为 56 FPS（未跑满 60），后续深入复杂多室区域积累上万个点云后存在一定 GPU 点精灵填充率压力。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：将 Google Fonts 字体文件本地内嵌（或替换为系统等宽/无衬线字体栈），实现彻底的 100% 离线可玩，消除外部 CDN 请求隐患。；补充标准 window resize 与 webglcontextlost 恢复事件处理，并在高点云密度时增加根据帧率动态调节点云上限或点径的自适应开关。
  - **P1（核心内容与机制扩张）**：部署公开可用的 WebSocket 中继服务器，并在标题页面向普通玩家开放“一键创建/搜索联机大厅”，充分发挥内置 11-together.js 与语音联机的巨大潜力。；新增教学靶场或“安全探测模式（Survey only）”下的阶段引导，降低新手初次面对纯黑点云迷向与潜行机制的上手门槛。
  - **P2（架构/产品级跃升）**：将源码内置的工坊系统（03-workshop-rooms.js、04-workshop-creatures.js）包装为可视化的浏览器端关卡/怪物编辑器，支持导出分享 JSON 模组。；拓展更多随机设施主题（如淹水反应堆、深井矿道）与差异化声学怪物变体，丰富长线重玩体验。

<a id="top20-hidden-layers-a-glasswing-butterfly-in-a-glasshouse"></a>
### #17 Hidden Layers: a glasswing butterfly in a glasshouse / Hidden Layers 玻璃温室里的透翅蝶 (`hidden-layers-a-glasswing-butterfly-in-a-glasshouse`)

- **赛道与来源**：`world3d`（标签：world3d） | **来源**：本次 FableList 新增 | **作者**：@ky__zo · **X 点赞**：♥ 230
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/hidden-layers-a-glasswing-butterfly-in-a-glasshouse)（31 文件 / 14,736 行 / 2073.6 KB） | **技术栈**：Three.js, WebGL, Web Audio API | **Chrome 实测**：38 FPS，像素变化 75.44%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9.5 · 手感 9 · 代码 8.5） | **复合迭代分**：**8.94**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hidden-layers-a-glasswing-butterfly-in-a-glasshouse/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hidden-layers-a-glasswing-butterfly-in-a-glasshouse/02_active.png)
- **总评**：纯代码打造透翅蝶与六重数字温室世界，诗意叙事与微距着色的视觉音频巅峰之作。
- **架构优势**：项目共 31 个文件（约 2.07 MB、14,736 行），由 Vite 拆分为核心调度 `assets/index-BKHgp9l7.js`（4,680 行）、蝴蝶程序化生成与着色模块 `butterfly-BiMebKa3.js`（1,071 行）、轨道摄影 `shots-CxMNW-ee.js` 及六大世界分包（`conservatory`、`latent`、`corpus`、`descent`、`loom`、`mirror`）。零外部模型与位图贴图：透翅蝶翅膀通过多段样条轮廓、叶脉距离场与离屏图集 `mt()` 烘焙，配合 `bfWingLocal`/`bfPigmentBand` 着色器还原半透明膜、橙黑鳞片边缘与翅脉光学散射，并独创 3-tap 运动模糊射线投影阴影 `bfShadow`；温室植物（龟背竹、蕨类、棕榈、兰花等）与 6,800+ 根胸毛亦全部数学构建。内置自适应分辨率缩放控制器 `_adaptResolution` 与多总线 Web Audio 合成器。
- **当前痛点**：镜像状态显示 `partial_assets`（8 个非关键外围/分享卡片资源未拉取），且复杂玻璃雾化与全屏多通道后处理在本地实测下帧率为 38 fps，对集成显卡有一定压力；静态指标 `touch=false` 与 `resize=false` 提示触屏手势支持相对薄弱（虽核心调度监听了 `resize` 与 `coarse` 指针，但整体飞行操控仍以桌面滚轮与键鼠为核心）
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：为温室玻璃模糊与多通道后处理增加可手动切换的低/中/高画质档位，帮助笔记本核显稳固达到 60 fps；补充并完善移动端触控滑屏阻尼调校与竖屏字幕排版测试，让手机端体验与桌面滚轮一致顺滑
  - **P1（核心内容与机制扩张）**：在 `01–06` 层切换衔接期增加更直观的自由探索提示（如翼膜彩蛋收集位置微光引导），强化互动参与感；补全本地镜像缺失的 `og.jpg`、`favicon.svg` 等元资源文件，使 `manifest` 达到完整离线状态
  - **P2（架构/产品级跃升）**：开放独立“蝴蝶形态与温室光学实验室”调试页，允许技术美术直接调节翅脉密度、缩放倍率与玻璃雾气散射参数；将这套分包按需加载 + 着色器统一后处理框架（`Uv` 世界槽位与 `Finisher` 混合管线）抽离为开源交互式叙事引擎

<a id="top20-the-last-good-pelican"></a>
### #18 The Last Good Pelican / The Last Good Pelican 最后一只画对的鹈鹕 (`the-last-good-pelican`)

- **赛道与来源**：`animation`（标签：animation） | **来源**：本次 FableList 新增 | **作者**：@chetaslua · **X 点赞**：♥ 144
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/the-last-good-pelican)（25 文件 / 20,599 行 / 1887.6 KB） | **技术栈**：Canvas 2D, Web Audio API | **Chrome 实测**：61 FPS，像素变化 99.97%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9 · 手感 9 · 代码 9） | **复合迭代分**：**8.89**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-last-good-pelican/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-last-good-pelican/02_active.png)
- **总评**：纯手写 Canvas 2D 与 Web Audio 驱动的 60 秒手绘风短片，确定性管线与音画同步达到标杆水准。
- **架构优势**：本地完整镜像共 25 个文件（静态分析统计 1,932,902 字节、20,599 行源码），通过 tools/build.mjs 将 src/00-core.js 至 src/90-player.js 按序拼接为可离线运行的单文件 index.html（614.1 KB，与 pelican.html 一致）。核心渲染采用纯时间函数 PEL.render(ctx, t)（60 FPS、人物一拍二 TWOS=12），00-core.js 与 18-paintkit.js 提供确定性哈希噪声（h1/h2/rng/fbm2）、纸张纹理与铅笔水粉笔刷；05-stage.js 统一维护 18 个分镜（PEL.CUTS / PEL.SHOTS）、剧情节拍 PEL.T 与单车运动学 PEL.ride（WR=0.33、GEAR=2.1）；50-sound.js 纯用 Web Audio API 实时合成 D 大调配乐与海浪、钟声、刹车等拟音并严格对齐 PEL.T；90-player.js 负责 DPR 上限钳制（clamp 至 2）、基于渲染耗时的自适应分辨率降档 maxK 与音频时钟主同步 filmTime()。
- **当前痛点**：静态分析指标检测到 hasWebSocket=true 实为审查截图脚本 tools/shoot.mjs 连接 Chrome CDP 的误报；但正片播放器 90-player.js 确实缺少 visibilitychange 切后台自动暂停机制（hasVisibilityPause=false）与触屏手势支持（hasTouchSupport=false）。；由于画面由音频时钟驱动且 PEL.render 为无状态纯时间函数，未实现基于 deltaTime 的慢帧钳制（hasDeltaClamp=false）；低性能设备在复杂多图层水粉合成阶段仅靠 maxK 步进降档可能出现短暂掉帧。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：在 90-player.js 中监听 visibilitychange，页面切入后台时自动调用 pause() 并挂起 AudioContext，避免后台持续占用渲染与音频资源。；补充触屏端播放控制条与滑动进度条交互，改善移动端/平板端对键盘快捷键（Space/Arrow/F/R）的依赖。
  - **P1（核心内容与机制扩张）**：在画面角落增加可自动隐藏的极简进度条、静音切换按钮及 18 镜头章节直达索引，方便观众回看特定片段。；将 18-paintkit.js 的开场背景预烘焙过程拆分为异步切片或微任务，并在片头实时显示精细烘焙百分比。
  - **P2（架构/产品级跃升）**：开放片内参数面板（如线条沸腾频率 TWOS、纸张纹理强度与声道独奏 ?solo=music/foley 调试开关），打造纯代码动画教学拆解模式。

<a id="top20-tianshi-yaoren"></a>
### #19 天师摇人 (`tianshi-yaoren`)

- **赛道与来源**：`strategy`（标签：strategy, puzzle） | **来源**：原库精选 · 首轮已完成 V3（`iterations/tianshi-yaoren-v2`） | **作者**：zhgarylu
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/tianshi-yaoren)（5 文件 / 939 行 / 115.1 KB） | **技术栈**：Canvas 2D, Web Audio API | **Chrome 实测**：61 FPS，像素变化 93.04%，0 报错/0 404
- **评审得分**：综合 **8.5/10**（玩法/体验 9 · 视听 8.5 · 手感 8.5 · 代码 8.5） | **复合迭代分**：**8.89**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tianshi-yaoren/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tianshi-yaoren/02_active.png)
- **总评**：中式民俗美术与老虎机+合成塔防机制完美融合，完成度极高的策略佳作。
- **架构优势**：5 个文件共 117,828 字节（939 行清晰 ES Module）：index.html 仅 8.5 KB 负责双端响应式排版（横竖屏自适应）；art.js（349 行）完全使用 Canvas 路径、径向渐变与描边函数在内存中程序化绘制桃木剑、糯米炮、雷公符、镇宅狮、招财猫、天师印、钟馗及 9 种妖怪（ghost、paper、jiangshi、maojiang、flyer、coffin、wuchang、bride、hanba），并通过 sprite(name, px, aura) 与 white(name, px) 按 DPR 缓存为离屏位图；game.js（512 行）驱动 600×840 逻辑战场、3×3 八卦功德机（8 条连线）、拖拽/点选炼化合成（最高 MAXL = 9 层，3 层觉醒）、12 种法宝 RELICS、五声音阶木鱼配乐（TUNE）与本地语音播放，且内置 bot(dt) 与 __merit.sim() 无头数值平衡压测器。
- **当前痛点**：静态检查显示缺少 visibilitychange 暂停处理，切出标签页后音频节拍调度 music() 与恢复瞬间的状态同步不够稳健；主循环在 2× 倍速下未使用固定物理子步，极端高攻速下弹道命中判定精度有限。；本地镜像仅包含 voice/index.json 与 voice/v00.mp3，其余语音片段若被触发会静默 catch 失败；index.html 存在 4 处 innerHTML 赋值，且调试对象 window.__merit 与代打逻辑直接暴露在生产脚本中。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：补全或合并其余缺失的 voice/*.mp3 语音资源，并在页面 visibilitychange 隐藏时自动暂停游戏计时与 music() 节拍，避免切屏损失波次或声音错乱。；生产构建剥离或开关控制 __merit 调试接口与 bot() 代码，并对 2× 倍速下的激光/弹道更新引入固定时间步长（如 maxStep = 1/60）以消除高速穿模风险。
  - **P1（核心内容与机制扩张）**：在战场上新增法器属性弹窗/悬停详情与 DPS 统计面板，帮助玩家直观理解各法器觉醒后的具体增益（如糯米减速比例、雷公符连锁数）。；增加「无尽镇妖模式」与更高难度的「天劫模式」（含更多妖王词缀与转轴负面诅咒），进一步放大 12 种法宝构筑的重玩价值。
  - **P2（架构/产品级跃升）**：加入更多道教民俗法器与羁绊图鉴（如八卦阵位共鸣、黑白无常双 Boss 机制），并接入本地图鉴解锁与每周固定种子排行榜。；探索跨局道观养成与民俗法宝图鉴体系，通过局外累积功德解锁新符箓变体与外观皮肤。

<a id="top20-pine-hollow-a-living-ski-hill"></a>
### #20 Pine Hollow — a living ski hill / Pine Hollow 会动的滑雪场 (`pine-hollow-a-living-ski-hill`)

- **赛道与来源**：`world3d`（标签：world3d） | **来源**：本次 FableList 新增 | **作者**：@loktar00 · **X 点赞**：♥ 30
- **本地工程与实测**：[源码目录](file:///Users/paulrock/Antigravity/fable52game/games/pine-hollow-a-living-ski-hill)（1 文件 / 3,169 行 / 13713.9 KB） | **技术栈**：Three.js, WebGL, Canvas 2D, Web Audio API | **Chrome 实测**：56 FPS，像素变化 53.17%，0 报错/0 404
- **评审得分**：综合 **9/10**（玩法/体验 8.5 · 视听 9 · 手感 9 · 代码 8.5） | **复合迭代分**：**8.84**
- **实测截图**：[01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pine-hollow-a-living-ski-hill/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pine-hollow-a-living-ski-hill/02_active.png)
- **总评**：以单文件构建出鲜活生态、自动导演分镜与移轴微缩光影的 3D 滑雪场标杆之作，细节与灵魂感拉满。
- **架构优势**：采用单文件 `index.html`（14,042,993 字节，3,168 行）封装，除第 48 行内联 Three.js 引擎与第 2845 行 13.1 MB 编码音频包 `window.__snd` 外，业务源码完全可读且通过 IIFE 清晰划分为配置（`a00_config.js`）、地形与实体生态（`World`、`ChairLift`、`Carpet`、`Snowcat`、`SnowmanProject`）、智能导演与脚本短片（`SH.Director`、`SH.Hook`）、实例化渲染（`r10_core.js`）、空间音效（`r14_audio.js`）、移轴泛光后处理（`r14_post.js`）及主循环（`r15_main.js`）。仿真层严格解耦 DOM 与 Three.js，使用固定步长 `DT = 1/60`（单帧最多步进 5 次）与插值绘制，并内置约 210 万像素渲染上限与 `webglcontextlost` 保护。
- **当前痛点**：单文件内联全部音频导致体积高达 13.7 MB，且首个渲染帧因着色器编译、实例化批次初始化与后处理管线建置在实测初始画面呈现 `1 fps`。；未实现 `visibilitychange` 后台暂停（`hasVisibilityPause: false`），切换标签页后仍持续运行仿真与渲染；`tags()` 随角色状态切换直接重写 `el.innerHTML`；抓取清单记录 39 处外部/备用路径引用返回非 200（所幸运行时由内联 `__snd` 兜底而无报错）。
- **后续迭代方向**：
  - **P0（稳定性与体验闭环）**：为 `r15_main.js` 增加 `document.visibilitychange` 监听，在页面切至后台时暂停 `requestAnimationFrame` 与音频调度并重置 `last` 时间戳，避免回切时无效步进或耗电。；在 `r15_main.js` 的 `tags()` 中改用 `textContent` 更新已创建的 `<b>` 和 `<span>` 子节点，消除 `innerHTML` 字符串拼接；并增加首帧平滑淡入遮罩以掩盖 `1 fps` 的着色器首帧预热期。
  - **P1（核心内容与机制扩张）**：将 13.1 MB 内联音频拆分为按需加载的压缩 Opus/WebM 资源或提供静音轻量首包，显著缩短冷启动下载与解码延迟。；开放界面内“常客追踪花名册”与“时段快切面板”（拂晓/正午/黄金时刻/夜场灯光雪道），让无需记忆 URL 参数 `?tod=` 的普通用户也能一键切换氛围与视角。
  - **P2（架构/产品级跃升）**：在保持自动生态魅力的前提下，增加轻量经营或交互玩法模式（如手动驾驶压雪车整修雪道、调度造雪机覆盖薄雪区、自定义布置跳台与旗门）。；引入 WebGPU 或 InstancedMesh 材质合并进一步降低 DrawCall，并支持自定义镜头路径录制与 WebM 短片一键导出。

---

## 四、10 款 100% 全新未迭代高潜力替补席（排除首轮 V3 已改动项目）

若希望第二批启动的 20 个迭代会话**完全避开首轮已完成 V3 改造的 10 款作品**，可用以下替补高分项目替换 Top 20 中的已迭代条目：

| # | 作品 (`slug`) | 分类 | 来源 | X 点赞 | 综合分 | 规模 / FPS | 一句话推荐理由 |
|---:|---|---|---|---:|---:|---|---|
| 1 | **Uno com Escada: a Fiat Uno with a ladder on a race circuit** (`uno-com-escada-a-fiat-uno-with-a`) | `racing` | fablelist | ♥ 9,188 | **8.5** | 8,183L · 63fps | 单文件 603 KB 零外部依赖手搓 WebGPU 延迟管线、120Hz 车辆物理与合成音引擎的技术奇迹。 |
| 2 | **Liquid Labyrinth** (`liquid-labyrinth`) | `puzzle` | aiarcade | — | **9** | 4,497L · 61fps | 晶莹剔透的双画布 3D 重力液体迷宫，自定义着色器与回放系统打磨极佳。 |
| 3 | **Sugar vs. Ants — a picnic tower defense** (`sugar-vs-ants-a-picnic-tower-defense`) | `strategy` | fablelist | ♥ 202 | **8.5** | 1,041L · 56fps | 手绘蜡笔美术与采样级 Web Audio 编曲双双惊艳的野餐垫 2D 塔防标杆。 |
| 4 | **Lumenwake — a sky-island action RPG in one HTML file** (`lumenwake-a-sky-island-action-rpg-in-one`) | `action` | fablelist | ♥ 261 | **9** | 735L · 52fps | 单文件802KB内手写WebGL2光线步进铅笔渲染与完整刷宝ARPG体系，浏览器工程典范。 |
| 5 | **Turbo Stack** (`turbo-stack`) | `racing` | fablelist | ♥ 48 | **9** | 4,908L · 61fps | 原生精灵堆叠体素赛车标杆，零依赖实现120Hz漂移物理与芯片配乐。 |
| 6 | **DEAD SUMMER — an open-world zombie game** (`dead-summer-an-open-world-zombie-game`) | `action` | fablelist | ♥ 12 | **9** | 93,595L · 61fps | 模块化工程典范，程序化音效、骨骼重定向与切顶着色器兼备，61帧流畅可玩。 |
| 7 | **HIGHLINE — A Rooftop Run at Golden Hour** (`highline`) | `action` | aiarcade | — | **9** | 67,677L · 44fps | 工程与手感俱佳的第一人称 3D 跑酷标杆，黄金时刻光影与 120Hz 物理表现突出。 |
| 8 | **Giant Leap** (`giant-leap`) | `action` | fablelist | ♥ 22 | **9** | 2,160L · 62fps | 以极简操作承载双星引力跳跃的硬核浪漫小品，物理内核解耦清晰、视听与镜头调度皆达标杆水准。 |
| 9 | **Paper Snow — a snow day game in one HTML file** (`paper-snow-a-snow-day-game-in-one`) | `action` | fablelist | ♥ 51 | **9** | 122L · 61fps | 98KB单文件实现带实时雪地压痕与纸艺材质的WebGL2神作，零报错标杆。 |
| 10 | **切りもどし ― 鋏と春の小さな鉢 (Cutting Back)** (`kirimodoshi`) | `puzzle` | aiarcade | — | **8.5** | 1,129L · 61fps | 独具和纸墨韵的盆栽修剪解谜，顶端优势规则与零素材古筝合成音效精巧迷人。 |