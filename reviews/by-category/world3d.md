# 3D Worlds & Scenes (3D场景与漫游) 分类专题评审与迭代报告（共 56 款）

- **平均分**: 综合 5.97 / 玩法 5.58 / 视听 6.08 / 手感 5.84 / 代码 6.51

| # | 游戏 | 综合 | 运行状态 | 一句话总评 |
| ---: | --- | ---: | --- | --- |
| 1 | [Claude App on a Blender laptop](#game-claude-app-on-a-blender-laptop) | **3** | `blocked_antibot` | 虽在社交平台热度极高，但因托管于受反爬门控的 Claude Artifact，本地完全无法还原运行。 |
| 2 | [Painted Valley](#game-painted-valley) | **4** | `playable_with_warnings` | 本地仅镜像了 Patch.gg 平台外壳，核心 3D 手绘山谷 iframe 因 CSP frame-ancestors 策略被拦截而无法显示。 |
| 3 | [Pocket City](#game-pocket-city) | **8** | `playable_with_warnings` | 基于 Web Worker + OffscreenCanvas 多线程栅格化的手绘街角图鉴，GIS 细节与季节氛围惊艳。 |
| 4 | [Ancient Babylon, 600 BC](#game-ancient-babylon-600-bc) | **3** | `blocked_antibot` | 受制于 claude.ai 的反爬与登录态门控，本地无法获取古巴比伦 3D 重建源码并运行。 |
| 5 | [1 km² of Indiranagar](#game-1-km2-of-indiranagar) | **8.5** | `playable` | 融合真实GIS地图与程序化街景的班加罗尔3D街区，光影、车流与双语地标表现俱佳。 |
| 6 | [Rome, AD 320](#game-rome-ad-320) | **7.5** | `playable_with_warnings` | 架构庞大且音效与动态画质俱佳的古罗马城，但镜像缺失15个地标模块致核心建筑留白。 |
| 7 | [Room at Dawn](#game-room-at-dawn) | **5.5** | `playable_with_warnings` | 源码含CPU路径追踪烘焙与HDR管线极精致，但未构建Vite源码致本地卡死在加载页。 |
| 8 | [ER-6 Terrain Explorer — a self-driving Mars rover](#game-er-6-terrain-explorer-a-self-driving-mars) | **6.5** | `playable` | 摇臂悬挂与遥测系统设计扎实，但首屏三模式着色器预编译耗时近11秒拖累体验。 |
| 9 | [Exponential — a first-person spaceship in the browser](#game-exponential-a-first-person-spaceship-in-the-browser) | **4** | `playable_with_warnings` | WebGPU与多Worker架构颇具野心，但根绝对路径与缺失布料贴图致启动即报错。 |
| 10 | [Ship 42 Catch](#game-ship-42-catch) | **8.5** | `playable` | 单文件1738行精准复刻星舰筷子回收42秒，兼具三套渲染模式、剖面图与多机位遥测。 |
| 11 | [The Blue Hour — an art deco city at night](#game-the-blue-hour-an-art-deco-city-at) | **3** | `playable_with_warnings` | 仅抓回Patch.gg外层Next.js壳页面，内嵌游戏被CSP帧策略拦截完全无法运行。 |
| 12 | [Fire in Ice](#game-fire-in-ice) | **4** | `playable_with_warnings` | 本地入口路径 404 导致黑屏无法运行，但其原生 WebGPU 流体与冰体追踪代码极具硬核深度。 |
| 13 | [Walking Block: a walking Soviet apartment block](#game-walking-block-a-walking-soviet-apartment-block) | **3** | `playable_with_warnings` | 仅镜像了 GitHub 仓库的文档、效果图与音频资产，缺失核心源码与入口页导致本地 404 无法运行。 |
| 14 | [Bay Area Through Time](#game-bay-area-through-time) | **7.5** | `playable_with_warnings` | 以地理空间数据与自定义着色器演绎湾区 250 年变迁，视觉考究但外围瓦片缺失且帧率偏低。 |
| 15 | [Procedural Arm Rig](#game-procedural-arm-rig) | **9** | `playable` | 单文件 982 行实现 38 骨肌肉变形、Surface Nets 网格化与手部碰撞求解，程序化绑定标杆。 |
| 16 | [The Garden](#game-the-garden) | **4** | `playable_with_warnings` | 核心场景包 `garden.solstice` 缺失导致 404 停留在加载遮罩，但 Rust/WASM 流式引擎与纯合成音景架构精良。 |
| 17 | [Chill Taoist Vibe: a Taoist temple hill](#game-chill-taoist-vibe-a-taoist-temple-hill) | **8** | `playable_with_warnings` | 吉卜力画风的仙山道观沙盒，地形植被、四季星象与上香许愿交互俱全，完成度颇高。 |
| 18 | [Hidden Layers: a glasswing butterfly in a glasshouse](#game-hidden-layers-a-glasswing-butterfly-in-a-glasshouse) | **9** | `playable` | 纯代码打造透翅蝶与六重数字温室世界，诗意叙事与微距着色的视觉音频巅峰之作。 |
| 19 | [Light & Debris — push 100,000+ shards around with light](#game-light-debris-push-100-000-shards-around-with) | **7** | `playable` | WebGPU 计算着色器驱动 15 万碎片与 WGSL 传送门切景，但后台三世界预热导致本地首屏停留在 1 fps 加载中。 |
| 20 | [A Claude demo you can walk into](#game-a-claude-demo-you-can-walk-into) | **3** | `blocked_antibot` | 受 claude.ai Cloudflare 反爬与 SPA 鉴权门控阻断，本地未抓到可运行源码且实测呈现 404 报错页。 |
| 21 | [Orca Jelly](#game-orca-jelly) | **3** | `blocked_antibot` | 托管于 claude.ai 受反爬与 SPA 鉴权门控阻断，本地无有效源码可审且实测显示 Claude 404 页面。 |
| 22 | [Code Planet](#game-code-planet) | **9** | `playable` | 纯代码 WebGPU 实时生成的完整星球生态，四叉树地形、草海樱花、海洋云层与轨道无缝贯通。 |
| 23 | [LanternTown: a lantern-lit town square](#game-lanterntown-a-lantern-lit-town-square) | **5.5** | `playable_with_warnings` | 源码工程水准极高的 Three.js 集群光照小镇，但本地镜像路径错位引发核心模块 404，试玩卡死在加载页。 |
| 24 | [Voxel World in a Bottle](#game-voxel-world-in-a-bottle) | **3** | `blocked_antibot` | 原作为 claude.ai 受鉴权与 Cloudflare 门控作品，本地无有效源码镜像且试玩仅显示 404 页面。 |
| 25 | [Sky Islands — fly through floating islands above a sea of clouds](#game-sky-islands-fly-through-floating-islands-above-a) | **8.5** | `playable` | 82.5 KB 单文件 WebGL 奇迹：程序化浮空岛、流体瀑布、30 万株草叶与合成风鸟声景流畅交融。 |
| 26 | [Beautiful Wonderland](#game-beautiful-wonderland) | **5.5** | `playable_with_warnings` | 手绘涂抹风4K短片与管线源码极佳，但未构建直跑报模块错误黑屏。 |
| 27 | [Impossible Spaces](#game-impossible-spaces) | **4** | `playable_with_warnings` | 外层patch.gg壳可加载，但核心3D传送门iframe被CSP拦截无法游玩。 |
| 28 | [Rain-Soaked Noodle Stall — a pixel diorama](#game-rain-soaked-noodle-stall-a-pixel-diorama) | **3** | `playable_with_warnings` | 本地镜像仅捕获Claude 404空壳与反爬脚本，雨夜面摊场景完全缺失。 |
| 29 | [3D Sailing Ship](#game-3d-sailing-ship) | **2.5** | `blocked_antibot` | 受Claude Artifact反爬与鉴权门控阻断，无本地可运行源码与画面。 |
| 30 | [Pirate Ship](#game-pirate-ship) | **7.5** | `playable_with_warnings` | 实为模型评测画廊主站，内嵌海盗船纯代码WebGL场景技术密度极高。 |
| 31 | [Pixel Village](#game-pixel-village) | **4** | `playable_with_warnings` | 受限于patch.gg平台CSP嵌套拦截，海崖像素村3D画布无法在本地渲染。 |
| 32 | [Coralback Ray](#game-coralback-ray) | **9** | `playable` | 单GLB无骨骼着色器驱动的珊瑚背鳐深海叙事标杆，视听与物理质感一流。 |
| 33 | [SR-71 engine teardown](#game-sr-71-engine-teardown) | **8.5** | `playable_with_warnings` | 硬核且极富美感的 J58 发动机 3D 剖视交互科普，马赫推力分配直观震撼。 |
| 34 | [Vancouver From Above](#game-vancouver-from-above) | **8.5** | `playable` | 单页内嵌高密度城市地理引擎与程序化水上飞机飞行体验，表现极佳。 |
| 35 | [Windblown: walk a girl through eight worlds](#game-windblown-walk-a-girl-through-eight-worlds) | **7** | `playable_with_warnings` | 单图生成的高斯泼溅光影惊艳，惜本地镜像缺失后续七个世界与动作资源。 |
| 36 | [Bridge Layer — a bridge-laying machine you can take apart](#game-bridge-layer-a-bridge-laying-machine-you-can) | **3.5** | `playable_with_warnings` | 底层架构宏大但因核心配置 bridge-layer.json 404，本地实测完全白屏。 |
| 37 | [Jerusalem at Passover](#game-jerusalem-at-passover) | **3.5** | `broken` | 26模块源码工程水准极高，惜本地所有 GLB 与高度图为空文件导致加载超时崩溃。 |
| 38 | [Summer Festival: a seaside town at night](#game-summer-festival-a-seaside-town-at-night) | **7.5** | `playable_with_warnings` | 日系夏日祭典氛围与程序化音景出色，惜试玩时角色与摊位模型 404 降级为胶囊替身。 |
| 39 | [Vice Corner: a pixel diorama of a Vice City street corner](#game-vice-corner-a-pixel-diorama-of-a-vice) | **2.5** | `broken` | 仅抓取到 Claude 托管外壳与反爬挑战脚本，本地零游戏内容且超时。 |
| 40 | [Matrix Vibe](#game-matrix-vibe) | **8** | `playable` | 以全程序化雨夜矩阵都市、体积云与 6-DOF 音爆飞行为亮点的赛博漫游佳作，仅片头加载渐显节奏偏慢。 |
| 41 | [Pine Hollow — a living ski hill](#game-pine-hollow-a-living-ski-hill) | **9** | `playable` | 以单文件构建出鲜活生态、自动导演分镜与移轴微缩光影的 3D 滑雪场标杆之作，细节与灵魂感拉满。 |
| 42 | [Vancouver, golden hour over English Bay](#game-vancouver-golden-hour-over-english-bay) | **7** | `playable` | 纯 Canvas 2D 算法模拟水粉、彩铅与炭笔纸面肌理的温哥华黄昏全景画作，艺术完成度高但缺乏动态与交互。 |
| 43 | [Pixel art to 3D world](#game-pixel-art-to-3d-world) | **3** | `blocked_antibot` | 受 claude.ai Cloudflare 反爬与鉴权沙盒门控阻断，本地无法镜像且实测渲染为 404 错误页。 |
| 44 | [Galaxy Dive](#game-galaxy-dive) | **8.5** | `playable` | 368 行代码实现 65 万恒星对数螺旋星系与 HDR 多级泛光潜入体验的 WebGL 天体奇观。 |
| 45 | [Calibre 5.2 watch](#game-calibre-5-2-watch) | **8.5** | `playable` | 纯代码构建 21 钻机械表机芯并依托 Three.js WebGPU 呈现显微级金属光影与拆解交互的技术标杆。 |
| 46 | [San Francisco at golden hour](#game-san-francisco-at-golden-hour) | **7.5** | `playable` | 仅 43.7 KB 纯手写 Canvas 2D 代码勾勒出金门大桥、水波倒影与爬坡叮当车的旧金山黄昏动态画卷。 |
| 47 | [Voxel Colosseum](#game-voxel-colosseum) | **3** | `blocked_antibot` | 受 Claude 反爬与鉴权门控阻断，本地无有效可运行源码与 3D 画面。 |
| 48 | [Dafeiyu Live3D — an interactive undersea character](#game-dafeiyu-live3d-an-interactive-undersea-character) | **8.5** | `playable` | Tripo 3D 结合多段弹簧骨物理与语音唇形交互的海底角色乐园，互动维度极丰富。 |
| 49 | [HX-6 Hexapod, Three Worlds](#game-hx-6-hexapod-three-worlds) | **8.5** | `playable` | 297 行单文件实现解析逆运动学、静力载荷求解与三星球地形自适应的硬核六足仿真。 |
| 50 | [One-way Trip to a Black Hole](#game-one-way-trip-to-a-black-hole) | **7.5** | `playable_with_warnings` | 以黑洞引力透镜与 WebGL2 粒子吞噬重构个人官网，视效精湛但整体仍偏滚动叙事展示。 |
| 51 | [Red Wing private jet](#game-red-wing-private-jet) | **7.5** | `playable_with_warnings` | 全程序化建造私人飞机内外舱与透视管线的商业级 3D 工程，受限于缺失视频 404。 |
| 52 | [Da Vinci's Living Codex](#game-da-vinci-s-living-codex) | **9** | `playable` | 零外部素材纯代码打造达·芬奇手稿活态机械工坊，美术与声学工艺双绝。 |
| 53 | [Belt Stress Test](#game-belt-stress-test) | **3** | `blocked_antibot` | 受 Claude 反爬、鉴权与 CSP 阻断，本地无法运行小行星带压测。 |
| 54 | [A Hamlet on a Giant Snail](#game-a-hamlet-on-a-giant-snail) | **3** | `blocked_antibot` | 受限于 Claude Artifact 反爬与鉴权隔离，本地未能镜像源码与运行，实测呈现空白报错页。 |
| 55 | [Wooden Pagoda Transformation](#game-wooden-pagoda-transformation) | **3** | `blocked_antibot` | 受 Claude Artifact 鉴权门控阻断无法离线运行，本地仅捕获 404 报错页面，核心变身与音频体验不可见。 |
| 56 | [Francis Turbine Explorer](#game-francis-turbine-explorer) | **8.5** | `playable` | 博物馆级 3D 混流式水轮机交互展台，剖切、爆炸视图、水流粒子与物理发电计算器打磨极精良。 |

<a id="game-claude-app-on-a-blender-laptop"></a>
### Claude App on a Blender laptop (`claude-app-on-a-blender-laptop`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: Claude Artifact
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 虽在社交平台热度极高，但因托管于受反爬门控的 Claude Artifact，本地完全无法还原运行。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/claude-app-on-a-blender-laptop/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/claude-app-on-a-blender-laptop/02_active.png)

**1. 代码评审**
- **架构与实现**: 该条目指向 claude.ai/artifact/QGWUAjRrzRzZWGcQzSMLfa，原创意为 Blender 4K 渲染房间内笔记本屏幕上的仿 Claude App 交互网页。本地离线镜像抓取了 10 个平台框架文件（1,199,293 字节），但均被 Cloudflare 与 SPA 登录态框架拦截，staticAnalysis.fileCount 为 0，无任何可读或可审计的业务代码。
- **代码亮点**:
  - X 平台获 7,082 点赞说明「AI 结合 Blender 场景与屏幕内嵌 Web 应用」的跨媒介叙事具有极强传播吸引力。
  - 静态检测与清单明确标出 External Artifact (Gated) 与 blocked_antibot 状态，准确隔离了平台鉴权障碍。
- **缺陷与风险**:
  - 完全无法脱离 claude.ai 会话环境运行，离线包缺少目标 Artifact 的全部 HTML/CSS/JS 与交互逻辑。
  - 本地沙盒访问触发 6 条 404 错误（包含 /api/frame/bc6c819b-be91-4b08-9a58-17799ff72cf9、/api/account?parts=identity、/cdn-cgi/challenge-platform/scripts/jsd/main.js 与 /new），无法开展代码质量评估。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 blocked_antibot，FPS 为 0，isBlank 为 true，像素变化率为 2.39%；控制台报 404 资源加载失败，且存在 6 条本地 API 及挑战脚本 404 请求。
- **画面与 HUD**: 实测截图 01_initial.png 显示 Claude 的「Page not found」错误页；02_active.png 仅余白底左上角「Not found」文本，未能展示任何仿 Claude App 界面或 Blender 房间场景内容。
- **玩法与手感**: 由于核心网页未能镜像到本地，无法体验其模拟对话交互、界面切换或与 3D 渲染画面的联动效果。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 Artifact 代码导出为独立单页 HTML 并托管到开放静态域名（如 Vercel、Cloudflare Pages），消除 Cloudflare 挑战与登录壁垒。
  - 在独立页面中内嵌或联动 Blender 房间交互视图，使观众可直接点击笔记本屏幕进入沉浸体验。
- **P1 中期玩法深度与内容扩展**:
  - 若作为 3D 展陈项目发布，可结合 Three.js / glTF 加载轻量化房间模型，并将笔记本贴图替换为交互式 HTML/Canvas 纹理，而非仅展示孤立的屏幕网页。
- **P2 长期架构与生态演进**:
  - 建立从 Blender 场景烘焙（Lightmap + PBR）到 WebGL 实时漫游的自动化管线，让「一条提示词生成的 4K 房间」真正成为浏览器内可自由探索的 3D 空间。

---

<a id="game-painted-valley"></a>
### Painted Valley (`painted-valley`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Next.js, React, Three.js, Rapier Physics
- **四维评分**: 综合 **4/10**（玩法 3.5 · 视听 3.5 · 手感 3.5 · 代码 4.5）
- **实测遥测**: FPS=61, 像素变化=53.74%, Console Errors=1, Local 404=0
- **静态规模**: 39 文件, 2777.9 KB, 244 行 (含压缩/打包 JS)
- **一句话总评**: 本地仅镜像了 Patch.gg 平台外壳，核心 3D 手绘山谷 iframe 因 CSP frame-ancestors 策略被拦截而无法显示。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/painted-valley/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/painted-valley/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地目录共含 39 个文件（manifest 总计 4,161,658 字节，staticAnalysis 统计 2,844,607 字节、244 行，isMinified 为 true），但全部为 patch.gg 托管平台的 Next.js / Turbopack 构建产物（index.html 与 _next/static/chunks/*.js）以及 1 张 1920×1080 JPEG 预览图（__origin__/api/v1/projects/blendi/painted-valley/repo/raw）。真正承载 Three.js 手绘山谷与 Rapier Physics 漫游的运行沙盒部署在独立的 patchusercontent.com iframe 子域，未包含在本地镜像中。
- **代码亮点**:
  - Patch.gg 外壳页具备完整的 Schema.org 软件元信息（MIT / CC0 开源协议、git.patch.gg 仓库指向）与规范的 React/Turbopack 静态资源组织。
  - 本地外壳具备基本的 resize、visibilitychange 与触控事件监听框架，主页面本身无 JS 运行时崩溃。
- **缺陷与风险**:
  - 核心 3D 沙盒资源缺失（manifest 标记 partial_assets，10 项资产返回非 200），且外部 iframe（01a1cd64361b77aabb85b391ef0c6f09-production.patchusercontent.com）强制下发 CSP 指令 frame-ancestors https://patch.gg，在本地镜像域下直接被浏览器拒绝嵌入。
  - 本地脚本全部经过 Turbopack 压缩混淆，且未包含任何可读的 Three.js 着色器或 Rapier 物理控制器源码，无法进行底层渲染与碰撞逻辑审计。

**2. 试玩评测**
- **运行与性能**: 虽然外层 Patch.gg 页面在 Chrome 中维持 61 FPS（pixelDiffPct 53.74%、nonBlankPct 58.3%、无 pageError 与本地 404），但控制台抛出阻断性 CSP 错误：Framing 'https://01a1cd64361b77aabb85b391ef0c6f09-production.patchusercontent.com/' violates frame-ancestors https://patch.gg，导致核心游戏视口未能加载。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均清晰呈现 Patch.gg 深色侧栏（PLAY/BUILD/remix/clone/share）与「painted valley @blendi」标题区，但中央主画布区域为空白灰底与浏览器破损文件图标，02_active.png 显示「01a1cd64361b77aabb85b391ef0c6f09-production.patchusercontent.com refused to connect.」，手绘风山谷、白云、瓦顶村落与漫游主角均未渲染。
- **玩法与手感**: 由于核心 iframe 被 CSP 策略屏蔽，本地试玩中完全无法体验吉卜力风格山谷的步行漫游、视角控制、物理碰撞及场景氛围。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 从作者开源仓库（git.patch.gg/blendi/painted-valley.git）直接拉取并构建纯前端静态版本，绕开 patch.gg 平台外壳与 patchusercontent.com 的 CSP frame-ancestors 限制。
  - 修正本地镜像抓包逻辑，针对 iframe 嵌入型托管作品（如 patch.gg）自动递归抓取内嵌沙盒 URL 的全部 Three.js 与 Rapier WASM 资产。
- **P1 中期玩法深度与内容扩展**:
  - 在独立运行版本中补充手绘笔触着色器质量分级、草地密度调节与键盘/手柄漫游指引 HUD，兼顾低配核显帧率。
  - 加入环境风声、虫鸣与脚步声等 Web Audio 音景（当前 staticAnalysis 显示 hasAudioApi 为 false），增强山谷沉浸感。
- **P2 长期架构与生态演进**:
  - 将手绘平面色块+墨线渲染管线封装为可复用的 Three.js 风格化材质包，支持加载自定义地形高度图与村落预设。

---

<a id="game-pocket-city"></a>
### Pocket City (`pocket-city`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Canvas 2D, Web Workers, OffscreenCanvas
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8.5 · 手感 7.5 · 代码 8）
- **实测遥测**: FPS=43, 像素变化=19.8%, Console Errors=1, Local 404=2
- **静态规模**: 5 文件, 7114.7 KB, 5,859 行
- **一句话总评**: 基于 Web Worker + OffscreenCanvas 多线程栅格化的手绘街角图鉴，GIS 细节与季节氛围惊艳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pocket-city/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pocket-city/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目未混淆（staticAnalysis 统计 5 个核心文件、7,285,485 字节、5,859 行；其中 index.html 达 5,745 行、2,542.7KB）。技术架构极具特色：将内联的 projection、models、engine、shanghaiEngine、singaporeEngine、foliage 与 painter 脚本段拼接为 Blob URL，在 startWorkers() 中依据 CPU 核心数动态拉起 2–5 个 Web Worker，利用 OffscreenCanvas 在 renderFrame() 中并行计算正交投影（camBasis/P()）、3 阶卡通着色（step3/tone）、手绘墨线抖动（WOBBLE/pdR()）及 Path2D 缓存印章（stamp()/stamps Map），再通过 transferToImageBitmap() 回传主画布 #fig 渲染。
- **代码亮点**:
  - 精细的渲染优化策略：stamps 缓存机制将静止建筑栅格化，并与随时间飘动的晾衣绳（laundry）及扶梯踏板（treads）分离合成；同时配备完备的 ResizeObserver、visibilitychange 暂停及主线程 fallback() 回退路径。
  - 真实城建数据驱动（3DBAG 98 栋建筑、阿姆斯特丹树木名录 43 棵树、OSM 桥渠）结合 streetSimulation/gridHit 车道防碰撞仿真，支持阿姆斯特丹、上海、新加坡等城市及四季/国王节/冰封运河等天气事件切换。
  - 交互完备度高，覆盖鼠标拖拽旋转、滚轮与双指捏合缩放、键盘方向键/Home/+/- 快捷键以及 Cinematic/Bridge view/Along the quay/Bird's-eye 等机位平滑插值。
- **缺陷与风险**:
  - 首次加载完成 1,200ms 后自动弹出「Pocket City and Pocket Nature」模态框（pc-skill-shown），遮挡初始城市景观；且弹窗内 portofino-preview.webp 与 sapa-preview.webp 在本地 404 裂图。
  - 内含 /api/subscribe 软性邮箱门槛（skill-gate）及外部 /_vercel/insights/script.js、Google Fonts 依赖；回退渲染路径使用 new Function 构造器（静态分析触发 hasEval: true），且存在 10 处 innerHTML 使用。
  - 旋转镜头时 stamps 缓存失效并需重新执行 compileInk() 正则解析 XML 风格路径标记，导致交互期间 CPU 栅格开销偏高（实测 43 FPS），且全站未集成 Web Audio 环境音效（hasAudioApi 为 false）。

**2. 试玩评测**
- **运行与性能**: 本地实测运行在 43 FPS，pixelDiffPct 为 19.8%，nonBlankPct 达 100%，无 pageError；但存在 1 条控制台 404 报错与 2 条本地静态资源 404（/games/pocket-city/skill/portofino-preview.webp 与 sapa-preview.webp）。
- **画面与 HUD**: 01_initial.png 与 02_active.png 展现极高水准的出版级街道图鉴美学：左侧米纸质感控制栏清晰列出「Amsterdam · Reguliersgracht × Keizersgracht」经纬度、春夏秋冬筹码、特殊场景下拉框与手绘 SVG 地图图例（Buildings/Registered trees/Bridges/Canals），右侧画布配有指南针、20 m 比例尺与 101% 缩放器。美中不足是中央被自动弹出的 Skill 介绍弹窗占据大半画面，且弹窗顶部两张示范卡片显示为破损图片占位。
- **玩法与手感**: 作为 3D 街角微缩漫游与创意图鉴工具，旋转观察运河建筑立面、点击图例飞掠聚焦（focusCameras）及切换四季雪景/冰封运河的探索体验极富治愈感；若首次进入不强制弹窗遮挡且加上微风流水环境音，沉浸度会更上一层楼。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 取消首次加载 1.2 秒后自动弹出 #skill 模态框的逻辑，改为由用户主动点击「Get the skill」或左下角入口打开，让首屏直接展示完整城市景观。
  - 补齐或内联 skill/portofino-preview.webp 与 sapa-preview.webp 资源，修复模态框内的 404 裂图。
- **P1 中期玩法深度与内容扩展**:
  - 优化 compileInk() 几何管线：让各图元生成器直接输出结构化 Path2D/指令数组而非先拼接 XML 字符串再正则解析，降低相机旋转时的 CPU 占用以冲击 60 FPS。
  - 加入温和的城市白噪音与季节环境音（如雨雪声、运河水波与自行车铃声）并接入静音开关。
- **P2 长期架构与生态演进**:
  - 将 Colorfigures 等距矢量引擎与 OSM/3DBAG 数据解析器解耦为独立前端服务或离线 CLI，实现输入任意经纬度即可在浏览器端实时生成可旋转手绘街角。

---

<a id="game-ancient-babylon-600-bc"></a>
### Ancient Babylon, 600 BC (`ancient-babylon-600-bc`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: Claude Artifact
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受制于 claude.ai 的反爬与登录态门控，本地无法获取古巴比伦 3D 重建源码并运行。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ancient-babylon-600-bc/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ancient-babylon-600-bc/02_active.png)

**1. 代码评审**
- **架构与实现**: 原作品托管于 claude.ai/artifact/CTjrZXVdUgKJ6qJXrvvr28，定位为依据历史文献与建筑图纸重建公元前 600 年巴比伦古城的自由漫游 3D 场景。离线镜像仅抓取到 10 个平台认证外壳文件（1,198,243 字节），本地代码摘要确认未获得任何可运行源码（staticAnalysis.fileCount 为 0）。
- **代码亮点**:
  - X 平台获 1,164 点赞印证了「AI 自主考据历史图纸并长时运行生成古文明 3D 场景」的题材价值。
  - 评测清单与静态分析如实记录了 blocked_antibot 门控状态及缺失原因。
- **缺陷与风险**:
  - 受 Cloudflare 挑战与 Claude Artifact 登录框拦截，本地离线环境完全缺失 3D 渲染引擎、古建筑几何体及漫游控制代码。
  - 本地试玩请求引发 6 条 404 错误（包括 /api/frame/5cd045f7-185e-426f-8221-e23b2070ca5d、/api/account?parts=identity、/cdn-cgi/challenge-platform/scripts/jsd/main.js 与 /new），无法开展工程质量评估。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 blocked_antibot，FPS 为 0，isBlank 为 true，像素变化率 2.39%；控制台报 1 条 404 资源加载失败，伴随 6 条本地 API 与 Cloudflare 脚本 404。
- **画面与 HUD**: 01_initial.png 为 Claude 官方「Page not found」拦截页，02_active.png 为白屏左上角「Not found」文本，未能看到巴比伦城墙、神庙、空中花园或漫游指引 UI。
- **玩法与手感**: 因未加载任何 WebGL / 3D 场景与碰撞体数据，无法评估自由漫游移动手感、史料建筑细节及渲染性能。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将巴比伦 3D 场景源码从 Claude Artifact 迁移至独立无鉴权静态托管（如 GitHub Pages/Vercel），避免外部访客与评测环境受 Cloudflare 门控阻断。
  - 若项目依赖外部纹理或历史建筑数据文件，应统一内联或同源打包进发布目录。
- **P1 中期玩法深度与内容扩展**:
  - 为自由漫游体验加入导览传送点（如伊什塔尔门、马尔杜克神庙、幼发拉底河岸）与历史考据旁白卡片，兼顾探索感与科普性。
- **P2 长期架构与生态演进**:
  - 将 8 小时自动考据生成的建筑参数沉淀为可版本化的 JSON/glTF 场景管线，并结合实例化渲染与 LOD 策略支撑更大规模古城复原。

---

<a id="game-1-km2-of-indiranagar"></a>
### 1 km² of Indiranagar (`1-km2-of-indiranagar`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=31, 像素变化=74.17%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 7429.1 KB, 4,970 行
- **一句话总评**: 融合真实GIS地图与程序化街景的班加罗尔3D街区，光影、车流与双语地标表现俱佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/1-km2-of-indiranagar/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/1-km2-of-indiranagar/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地完整镜像共 5 个文件（总计 7,607,371 字节，约 7.43 MB），包含主页面 index.html（173 行）、内联 Three.js r184 与核心渲染逻辑的 viewer.js（4,795 行）、空间结构与路网数据 scene.json（1,489.6 KB）、二进制几何缓冲 scene.bin（4,635.3 KB）及卡纳达语字体 fonts/NotoSansKannada.ttf（626.3 KB）。入口 G_() 检查 WebGL2 与浮点渲染目标支持后初始化场景；Ka 类基于班加罗尔经纬度（12.97865°N, 77.64014°E）计算太阳星历 Pc()/Ic()，配合 fitShadow() 动态贴合 4096×4096 阴影图；后处理管线 $a 串联深度 AO、双边滤波、Bloom 泛光、ACES 色调映射与移轴微缩镜头（Miniature lens）；Ju() 动态烘焙 4096px 卡纳达语+英语双语商铺招牌图集；Zu() 构建紫线高架地铁及 Indiranagar 地铁站；rf() 基于道路拓扑生成汽车、三轮摩的（auto）、公交、摩托车与行人交通流；hf/ff() 按 67 个真实树种复原 3,352 棵行道树并随月份函数 uf() 实时呈现花期。
- **代码亮点**:
  - 数据驱动与程序化表现结合紧密：将 OpenStreetMap、Google Open Buildings、BBMP 树木普查与高程数据离线打包为 scene.json/scene.bin，并在运行期以 46 处资源释放点、InstancedMesh 批处理和动态字体图集还原高密度热带街区质感。
  - 环境光影与视觉导览打磨极高：自定义天体光照、夜间路灯泛光池（lamp-pools）、移轴模糊及碰撞避让的屏幕空间双语地标系统 Ja，配合主循环 Et 中当 FPS 低于 26 时自动降级树木阴影与行人可见性的自适应保护，工程完成度出色。
- **缺陷与风险**:
  - 4096×4096 级联/高精度阴影贴图与多 Pass 后处理（AO + 16 采样移轴模糊 + Bloom）导致桌面无头浏览器实测仅 31 FPS，中低端核显负载偏高。
  - 未接入 Web Audio 环境音景（缺失车流、地铁报站与城市底噪），且静态分析显示页面级 resize 与 visibilitychange 后台降频暂停机制尚不完善。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，实测帧率 31 FPS、pixelDiffPct 74.17%、nonBlankPct 100%，控制台错误、页面异常与本地 404 均为 0，整体启动加载与昼夜交互完全正常。
- **画面与 HUD**: 01_initial.png 呈现下午 2:24 日光下的 Indiranagar 等轴测鸟瞰，1,991 栋建筑、紫线弧形高架与青绿色地铁站顶棚、3,352 棵多树冠行道树及 Toit 等地标胶囊清晰可读，卡纳达语与英文双语路牌借助 NotoSansKannada 完整显示；右上、左下、右下磨砂深色面板布局克制协调。02_active.png 切换至下午 5:09 傍晚光影，暖金斜射光与长投影带来显著氛围跃迁。
- **玩法与手感**: 作为 3D 城市场景漫游作品，支持等轴测（Isometric）与自由轨道（Orbit）视角切换、5 个地标一键直达（Whole frame、Metro、Toit、Cornerstone Park、CMH × 100 Feet）、时间轴与季节月份滑块联动太阳高度角与四类当季开花树种统计，探索感与信息密度俱佳；唯独缺少第一人称地面漫步与声景反馈。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为移轴模糊与 4096 阴影贴图增加画质档位开关，并在 visibilitychange 切至后台时暂停 rAF 循环与交通仿真以降低闲置功耗。
  - 补充基于 Web Audio API 的分层城市声景（主干道车鸣、地铁高架轰鸣、公园鸟鸣随视角高度衰减）及静音开关。
- **P1 中期玩法深度与内容扩展**:
  - 增加第一人称街面漫步/随车视角与紫线地铁列车实时班次动画，强化 100 Feet Road 街头尺度沉浸感。
  - 支持点击任意建筑、树木或地铁站弹出真实普查属性卡片（树种学名、花期月份、建筑用途）。
- **P2 长期架构与生态演进**:
  - 将 GIS 管线（scene.json/scene.bin 生成器）模板化开源，支持用户输入任意城市 1 km² 经纬度一键生成同款数字孪生微缩街区。

---

<a id="game-rome-ad-320"></a>
### Rome, AD 320 (`rome-ad-320`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7 · 视听 7.5 · 手感 7 · 代码 8.5）
- **实测遥测**: FPS=63, 像素变化=99.94%, Console Errors=15, Local 404=30
- **静态规模**: 430 文件, 4359.0 KB, 107,722 行
- **一句话总评**: 架构庞大且音效与动态画质俱佳的古罗马城，但镜像缺失15个地标模块致核心建筑留白。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rome-ad-320/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rome-ad-320/02_active.png)

**1. 代码评审**
- **架构与实现**: 工程规模宏大，源码完整可读且无混淆（统计共 430 个文件、约 107,722 行，本地清单救回 388 个文件，约 4.20–4.46 MB），使用本地 vendor/three/three.module.js。入口 src/main.js 定义 App 类及 9 级自动画质阶梯 TUNE（通过 tune()/setTune() 动态调节特效、渲染分辨率倍率、细节半径与 MSAA 采样），串联 Shadows、Sky、TerrainMesh 与 Water；src/boot.js 的 boot() 按阶段拉起 City 街区织体、Monuments 地标管理器、StreetLife 与 Figures 群体动画、River 河道舟楫、Weather 天气、Suburb/Flora 郊野植被与 Tour 导览；src/fabric/worker.js 负责在 Web Worker 中按 far/near/close 三级 LOD 异步生成地形地块与古迹几何；src/audio/audio.js 则统领 14 个纯算法合成的 Web Audio 子模块（含 Place 墙体遮挡衰减、Beds 环境底噪、Walkers 步态音与 Spots 集市叫卖）。
- **代码亮点**:
  - 极高水准的流式 LOD 与性能自适应工程：Monuments（src/monuments/manager.js）与 Worker 池按相机距离流式加载远/中/近三层建筑与雕像网格，配合 App.tune() 基于 90 帧中位数耗时平滑升降画质，保障了 63 FPS 流畅帧率。
  - 全程序化零采样空间音频引擎：无需外部音频文件，由 Web Audio 合成器结合墙壁遮挡射线检测（pl.occ）、室内混响权重与时间/天气变化实时生成罗马城声景，并内置 __audioProbe() 性能探针。
- **缺陷与风险**:
  - 镜像资源不完整（partial_assets）：src/monuments/ 目录下仅保留 boats.js、bridge*.js、kit*.js、manager.js 与 upgrade.js，缺失 forum.js、colosseum.js、palatine.js、pantheon 相关（如 valley/fora/caesar/capitol/maxentius/arch/markets/venusroma/theatre/quadriporticus/island/baths）共 15 个地标动态导入模块，导致运行时 Worker 抛出 15 条 TypeError 并产生 30 条 404 请求。
  - 虽然后台通过 Monuments._request() 的异常捕获防止了整站崩溃，但核心历史地标无法渲染，严重削弱了“穿越古罗马”的核心体验。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable_with_warnings，实测帧率稳定 63 FPS、pixelDiffPct 99.94%、nonBlankPct 100%、无页面主线程报错（pageErrors 为 0），但 Worker 线程因 15 个地标模块缺失触发 15 条动态 import 报错及 30 条 local404s。
- **画面与 HUD**: 01_initial.png 展示典雅的罗马衬线体加载幕布（ROMA anno Domini CCCXX — RAISING THE INSULAE）与左下角 Prompt 查阅入口；02_active.png 呈现正午 13:30（hora VIII diei）的古罗马全城鸟瞰：台伯河蜿蜒穿城、桥梁与成片红瓦公寓楼（insulae）密集铺开、云影投射真实自然，顶部 Places/Overview/Tour 与时间控制栏简洁耐看。然而画面中大竞技场、斗兽场、帕拉蒂尼山与广场区域因模块 404 均呈现大块平坦灰白色空地基座，视觉落差明显。
- **玩法与手感**: 全景自由飞行、自动环绕、30 秒昼夜循环（Day in 30 s）、地标快捷跳转及声音开关等基础交互顺滑跟手，街区尺度宏阔；但由于最具代表性的 15 处纪念碑式建筑全部缺席，近距离降落探索的回报率大幅下降。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 从源站补全 src/monuments/ 下缺失的 15 个地标生成器模块（forum.js、colosseum.js、palatine.js、baths.js 等），消除所有 Worker 404 与城市核心区的灰白留白地块。
  - 在 Monuments._loadFar() 模块加载失败时增加轻量程序化体块占位或显式状态提示，避免裸露大面积白板底面。
- **P1 中期玩法深度与内容扩展**:
  - 补齐构建信息弹窗（Prompt）与界面中的键盘/触控飞行教学引导，提升首次进入街巷尺度漫游的上手效率。
  - 针对低端核显提供一键禁用高开销远景云影与动态人物数的显式画质开关。
- **P2 长期架构与生态演进**:
  - 围绕既有“街区日常交互+历史事件（斗兽场角斗、广场演说）”脚本框架，开放时间轴书签与考古文献对照解说层。

---

<a id="game-room-at-dawn"></a>
### Room at Dawn (`room-at-dawn`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Vite, three-mesh-bvh, n8ao
- **四维评分**: 综合 **5.5/10**（玩法 4 · 视听 5 · 手感 4.5 · 代码 8.5）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 48 文件, 20384.9 KB, 10,416 行
- **一句话总评**: 源码含CPU路径追踪烘焙与HDR管线极精致，但未构建Vite源码致本地卡死在加载页。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/room-at-dawn/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/room-at-dawn/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地仓库完整保存了 GitHub 开源项目 Leonxlnx/room-at-dawn 的 48 个未构建源码文件（总计 20,874,167 字节，10,416 行），依赖 three@^0.187.0、n8ao@^2.0.1、three-mesh-bvh@^0.9.18 与 vite@^8.3.8。代码工程水准极高：index.html 加载 /src/main.js，boot() 构建全程序化卧室几何与贴图（无任何外部 3D 模型或图片），读取 12.76 MB 的 public/bake/gi.bin 逐顶点全局光照烘焙数据（或通过 src/bake/baker.js + worker.js 在多核 Worker 上用 BVH 与窗口 MIS 采样实时烘焙）；src/render/pipeline.js 实现了接触环境光遮蔽（AO_FS + AOBLUR_FS）、室内外曝光分离（COMP_FS）、Bloom 与支持实时 8-bit sRGB / 离线 10-bit PQ HDR10 短片渲染（Halton 子像素抖动、薄透镜景深与 180° 快门累积）的双输出管线；src/game/game.js 提供指针锁定 WASD 漫游、自适应分辨率缩放（scale 随帧耗时在 0.5–1.0 间调节）、C 键电影运镜循环及环境鸟鸣/钢琴音频播放。
- **代码亮点**:
  - 图形学与程序化建模造诣极深：纯代码生成被褥高度场、悬链线绿萝藤蔓、带 11.8 万片叶卡的室外摇曳树木，并手写 CPU BVH 路径追踪烘焙器与 HDR 后处理管线，架构清晰且附带详尽的 docs/ARCHITECTURE.md。
  - 性能自适应与交互细节完备：game.js 内置每秒一次的帧时间统计与动态分辨率缩放（24 ms 降采样、12.5 ms 回升），并结合视线朝向窗外时的自适应曝光渐变，兼顾画质与集显流畅度。
- **缺陷与风险**:
  - 未执行生产构建（source_only_unbuilt 实质状态）：本地目录缺少 node_modules 与 vite build 产物 dist/，而 index.html 直接通过原生 ESM 加载 /src/main.js 且源码使用裸模块名 "three"，导致静态 HTTP 服务器下浏览器直接抛出未捕获模块解析错误，完全无法进入场景。
  - 源码层在指针锁定失败时未注册 pointerlockerror 回调，且缺少 visibilitychange 切后台暂停循环与移动端触控漫游支持。

**2. 试玩评测**
- **运行与性能**: 本地试玩虽标记为 playable_with_warnings（FPS 62、nonBlankPct 100%），但实测出现致命 pageError：Failed to resolve module specifier "three"，pixelDiffPct 为 0%，主脚本未能执行，场景从未启动。
- **画面与 HUD**: 01_initial.png 与 02_active.png 画面完全一致，均永久停留在深色背景（#0b0d10）居中的“6:51 / growing the room...”加载遮罩页；源码设计中原本准备的“CLICK TO ENTER”进入卡片、操作提示条与室内黎明光影画面均未能加载出来。
- **玩法与手感**: 从源码 src/game/game.js 与 README 可确认原项目规划了第一人称指针锁定步行（WASD/Shift 慢走/Ctrl 下蹲）、电影运镜切换（C 键）及真实录制的黎明鸟鸣与钢琴曲伴奏；但在当前未构建的本地环境下，所有交互与视听体验均不可用。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在镜像打包流程中执行 npm install && npm run build（或通过 importmap 映射本地 vendor/three 与 three-mesh-bvh），将可直接运行的 dist/ 静态产物作为入口，彻底修复裸模块名报错。
  - 在 src/game/game.js 中补充 pointerlockerror 监听与无指针锁定时的鼠标拖拽兜底视角控制，防止浏览器沙箱拦截锁定后无法环顾房间。
- **P1 中期玩法深度与内容扩展**:
  - 为 public/bake/gi.bin（12.76 MB）与音频资源增加分阶段加载进度百分比反馈与半精度/压缩存储优化，缩短首屏等待时间。
  - 补充 visibilitychange 自动静音与暂停主循环，并适配移动端虚拟摇杆与触控视角。
- **P2 长期架构与生态演进**:
  - 将 CPU BVH 烘焙器与室内光影参数面板（时间、窗帘开合、色温调节）产品化，打造开源 WebGL 建筑光影教学与场景编辑模板。

---

<a id="game-er-6-terrain-explorer-a-self-driving-mars"></a>
### ER-6 Terrain Explorer — a self-driving Mars rover (`er-6-terrain-explorer-a-self-driving-mars`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, SVG
- **四维评分**: 综合 **6.5/10**（玩法 6.5 · 视听 6.5 · 手感 6 · 代码 7.5）
- **实测遥测**: FPS=28, 像素变化=5.66%, Console Errors=0, Local 404=0
- **静态规模**: 13 文件, 918.3 KB, 4,910 行
- **一句话总评**: 摇臂悬挂与遥测系统设计扎实，但首屏三模式着色器预编译耗时近11秒拖累体验。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/er-6-terrain-explorer-a-self-driving-mars/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/er-6-terrain-explorer-a-self-driving-mars/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地镜像包含 13 个文件（总计 940,359 字节），主逻辑打包为可读但变量经过压缩的 Vite 产物 assets/index-IUeVgBPd.js（781.9 KB，含 Three.js 与应用控制器 eg）、样式表 index-7r2T8rcX.css（22.0 KB）及自托管 IBM Plex Mono 字体。应用对象 eg 完整构建了 6 轮摇臂-转向架（rocker-bogie）火星车机械运动学与 6-DOF 地形求解器、自动巡航与路径规划器（nav.mode = 'CRUISE'）、可部署侦察旋翼机（scoutView）、激光雷达扫描着色器（uScan / uScanAngle）、太阳能翼板与裂变反应堆热电仿真、轮下扬尘粒子系统（emitDust()）以及 4 个实时 Canvas 遥测面板（navMap、suspView、loadsView、powerView）和正交小视口（minis.render()）。
- **代码亮点**:
  - 工程制图美学与分阶段加载诊断极具辨识度：加载页以航天器总装蓝图（DWG VX-226）形式实时打印每个子系统初始化毫秒耗时，并配有 51 处资源释放点与动态分辨率调控 paceResolution(t)。
  - 物理与系统仿真深度高：6 轮独立接地与转向、车轮轨迹（tracks.update）、爆炸分解视图与 X-Ray/多渲染模式联动紧凑，主循环 tick() 采用 Math.min(0.05, ...) 步长限幅确保物理稳定。
- **缺陷与风险**:
  - 首屏阻塞性着色器编译耗时过长：实测面板数据显示 SHADERS · 3 RENDER MODES 耗时 7.78 秒、PANELS · WIDGETS · ORTHO VIEWS 耗时 1.01 秒、FIRST LIGHT · WARM-UP FRAMES 耗时 865 毫秒，总计约 10.81 秒才完成加载动画并触发 1000ms 退场，导致常规试玩窗口期内 3D 场景尚未交出控制权。
  - 缺失 Web Audio 机械/环境音效与 visibilitychange 后台暂停逻辑，且将全部 Three.js 与 3 种渲染模式着色器在首屏同步编译，造成无头浏览器下仅 28 FPS 的运行开销与局部资产清单中 1 条外部预览图（og.jpg）非 200 状态。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，帧率 28 FPS，consoleErrors、pageErrors 与 local404s 均为 0，但 pixelDiffPct 仅 5.66%，说明捕获窗口内画面变化主要集中在加载进度表推进而非 3D 漫游。
- **画面与 HUD**: 01_initial.png 定格在 T+3.45 S、进度 76% 的“VEHICLE ID ER-6 TERRAIN EXPLORER”工程蓝图加载纸页上，六轮摇臂结构线稿、尺寸标线与分项耗时列表排布精致考究；02_active.png 在 T+10.81 S 刚刚到达 100%（“SHEET COMPLETE · HANDING OVER CONTROLS”），正处于 loader.finish() 的 260ms 延时与 1s 渐隐阶段，仍未展现出 3D 火星地表与实机遥测 HUD。
- **玩法与手感**: 从源码验证该作具备自动驾驶寻路、手动油门接管、多地形切换、悬架受力图与侦察机伴飞等丰富玩法与极客级可玩深度；但受限于近 11 秒的首屏阻塞编译与 28 FPS 的渲染压力，实测未能及时进入真实 3D 驾驶环节，上手流畅度明显受影响。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 3 套渲染模式（含 X-Ray 等非常驻着色器）改为按需懒编译或异步 KHR_parallel_shader_compile 预热，把首屏等待从 ~11 秒压降至 2 秒内。
  - 优化正交小视口 minis.render() 与 4 个遥测 Canvas 的刷新频率及阴影贴图尺寸，将基础帧率从 28 FPS 提升至 45–60 FPS。
- **P1 中期玩法深度与内容扩展**:
  - 增加 Web Audio 轮毂碾压砂石声、伺服转向电机音与火星风噪，以及可切换的预设挑战路线（陡坡/乱石阵/陨石坑避障）。
  - 补充 visibilitychange 后台暂停与一键复位/重规划目标点快捷引导。
- **P2 长期架构与生态演进**:
  - 开放自定义悬架几何参数（轮距、摇臂比例、重力与大气密度）实验室模式，面向航空航天与机器人爱好者提供可分享的测试地形工况。

---

<a id="game-exponential-a-first-person-spaceship-in-the-browser"></a>
### Exponential — a first-person spaceship in the browser (`exponential-a-first-person-spaceship-in-the-browser`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGPU, WebGL, Cannon.js, glTF
- **四维评分**: 综合 **4/10**（玩法 3 · 视听 3.5 · 手感 4 · 代码 6）
- **实测遥测**: FPS=63, 像素变化=7.26%, Console Errors=2, Local 404=24
- **静态规模**: 32 文件, 47879.0 KB, 624 行 (含压缩/打包 JS)
- **一句话总评**: WebGPU与多Worker架构颇具野心，但根绝对路径与缺失布料贴图致启动即报错。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/exponential-a-first-person-spaceship-in-the-browser/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/exponential-a-first-person-spaceship-in-the-browser/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地镜像归档了 33 个文件（总计 49,028,078 字节，约 47.9 MB），为高度压缩混淆的 Vite 生产构建包，包含轻量化引导入口 assets/index-4nQPJORZ.js（3.6 KB）、核心引擎与 Three.js WebGPU/TSL 节点着色器包 assets/boot-uEfk35b-.js（2.15 MB）、三个专用 Worker（build.worker、painterAtlas.worker、prepare.worker）、猫头鹰模型 models/owl.glb（2.89 MB）、5 首背景音轨与音效、以及 brushed/copper/panel/steel 共 12 张高分辨率 PBR 贴图，结合 Cannon.js 实现第一人称飞船物理漫游。
- **代码亮点**:
  - 面向现代浏览器的重型 WebGPU + 多 Worker 架构：采用引导壳与主包分离的加载策略，内建 66 处资源释放点、可见性暂停，以及结构化的启动故障诊断面板 #fault（可精确输出崩溃阶段、视口 DPR、WebGPU 检测状态与调用栈）。
  - 资源管线规格高：配备完整的金属拉丝、铜材与舱壁法线/粗糙度 PBR 贴图及多首独立配乐，具备完整飞船内外探索的产品野心。
- **缺陷与风险**:
  - 关键资源 404 导致启动硬崩溃：boot-uEfk35b-.js 在 loading surfaces 阶段通过根绝对路径 /textures/linen-{basecolor,normal,roughness}.jpg 与 /textures/knit-{basecolor,normal,roughness}.jpg 请求布料与针织贴图，不仅本地 textures/ 目录缺失这 6 个文件，且根路径在子路径部署（/games/<slug>/）下全部命中根站 404（累计 24 条 404 请求），又未做降级默认材质兜底，直接抛出异常中断启动。
  - 入口脚本通过指针与 UA 检测（S()）直接对触控/移动设备展示 desktop-only 拦截提示，限制了跨设备可访问性。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable_with_warnings，FPS 63、pixelDiffPct 7.26%、nonBlankPct 28.78%，存在 2 条 consoleErrors 与 24 条 /textures/linen-*.jpg、/textures/knit-*.jpg 的 local404s，飞船在加载至 8% 时即终止启动。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均显示黑底琥珀字的故障诊断画面“THE SHIP COULD NOT START / The ship could not start.”，清晰列出 stage: loading surfaces、1280×720、webgpu present 以及 boot-uEfk35b-.js:542 的贴图加载失败栈；原计划的驾驶舱视角、交互键位提示（E/R/WASD）与飞船内景均未能出现。
- **玩法与手感**: 由于启动阶段在材质加载环节直接报错退出，玩家无法进入飞船内部或切换外部视角（R 键），Cannon.js 物理移动、空间声学与可交互设施体验在本地完全无法触发。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将所有 /textures/、/models/、/sounds/ 等资源请求改用 Vite 相对 base（./ 或 import.meta.env.BASE_URL），并补全缺失的 linen-* 与 knit-* 6 张贴图文件。
  - 在材质加载器中为非核心表面贴图增加 404 容错回退（回退为纯色/程序化噪声 Roughness 材质），确保单张贴图失败不致整船崩溃。
- **P1 中期玩法深度与内容扩展**:
  - 为不支持 WebGPU 的环境提供明确的 WebGL2 降级渲染路径与性能档位提示，并优化 49 MB 资源包的纹理压缩（KTX2/BasisU）以加快首屏加载。
  - 放宽或优化桌面端检测逻辑，允许带外接键鼠的平板或触控设备正常进入体验。
- **P2 长期架构与生态演进**:
  - 在现有飞船探索基础上补充任务指引系统、舰桥控制台交互模拟及飞船巡航状态切换，提升探索目的性。

---

<a id="game-ship-42-catch"></a>
### Ship 42 Catch (`ship-42-catch`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, SVG
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=52, 像素变化=27.49%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 141.7 KB, 1,738 行
- **一句话总评**: 单文件1738行精准复刻星舰筷子回收42秒，兼具三套渲染模式、剖面图与多机位遥测。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ship-42-catch/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ship-42-catch/02_active.png)

**1. 代码评审**
- **架构与实现**: 令人惊叹的单文件创意工程杰作，全部逻辑集中在 1 个未混淆的 index.html（145,093 字节，1,737 行），通过 importmap 引入 Three.js 0.160.0 及后处理模块。核心模块划分井然：buildTrajectory() 基于帧测速度节点 VY_KNOTS 进行双 pass 箱式滤波平滑并从捕获点逆向积分出 42 秒六自由度轨迹与姿态四元数；GROUND_GLSL 与 oceanMat 用 fwidth 抗锯齿过程着色器绘制博卡奇卡潮滩、泻湖与海岸碎浪；Beams 实例化构建发射塔、机械臂与随 carriageY()/armAngle() 联动的绞车钢索；hullTextures() 程序生成 2048px 六边形隔热瓦、环焊缝与再入烧蚀变色贴图（含“S42 DON'T PANIC”涂装）；后处理链叠加基于深度缓冲的体渲染云层 CloudPass、UnrealBloomPass 与逐机位调色 gradePass；支持 Visual / Blueprint cut-away（动态剖切面 clipPlane + 防重叠 SVG 引线标注 updateLabels()）/ Thermal IR（铁彩虹热成像着色器）三套渲染模式及 6,000 粒子环形缓冲 PP。
- **代码亮点**:
  - 工程美学与物理复现精度极高：精细还原直播多机位时差（DT_ONB=-1.2s、DT_CROWD=1.45s）、破云空洞、冷气排气曳迹及内部 LOX/CH4 头锥储箱消耗动画，并内置自适应 DPR 降档保护与 prefers-reduced-motion 尊重。
  - 单文件内完成广电级分屏排版（layout()）、4 通道 Canvas 实时遥测曲线（prepCharts/drawCharts）与 YouTube IFrame API 逐帧同步机制（initVideo/vidTick）。
- **缺陷与风险**:
  - 强依赖外网 CDN（cdn.jsdelivr.net 加载 Three.js、fonts.googleapis.com、youtube.com/iframe_api），完全断网或内网受限环境下将无法加载引擎与直播同屏对照。
  - HUD 仪表重绘函数 gaugeSvg()、attSvg()、engSvg() 与剖面标注 updateLabels() 在播放期间频繁通过 innerHTML 拼接重写 SVG，存在一定 DOM 垃圾回收开销；且缺少 Web Audio 程序化猛禽发动机轰鸣音效（静音/音频仅依赖 YouTube 播放器）与后台切出暂停。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，实测帧率 52 FPS、pixelDiffPct 27.49%、nonBlankPct 39.47%，consoleErrors、pageErrors 与 local404s 均为 0，整体加载、分屏渲染与时间轴推进运行稳定。
- **画面与 HUD**: 01_initial.png 与 02_active.png 精准呈现广电直播级 16:9 画面框：前 13 秒自动采用“ONBOARD CAMERA（舰体后襟翼云层俯视）+ GROUND CAMERA（远眺双发射塔海平线）”双机位分屏；下方仪表清晰显示速度（393 -> 389 KM/H）、高度（1.5 -> 1.3 KM）、T+22:32:02 至 22:32:05 计时与姿态/猛禽发动机点火环形指示；顶部 Visual/Blueprint/Thermal 与 8 机位按钮、底部带事件节点标记（In cloud、Break-out、Ignition、Lean、Upright、3->2、Catch、Venting）的进度条层次分明，专业感极强。
- **玩法与手感**: 虽然定位为 3D 事件复现交互可视化而非传统对抗游戏，但提供 8 种机位即时切换（含 Free orbit 自由拖拽环绕与 Side elevation 正交侧视）、三套风格迥异的渲染模式、1/4× 至 1× 变速及逐秒步进、飞行轨迹幽灵线（P 键）与遥测抽屉（T 键），互动探索维度与工程叙事节奏均属一流。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 Three.js 核心与字体资源本地化打包，消除对 jsdelivr 与 Google Fonts 的外部强依赖，确保离线归档可独立运行。
  - 用 Web Audio API 合成猛禽发动机点火轰鸣、跨音速激波与推进剂泄压白噪，使未挂载 YouTube 直播时仍有饱满的视听冲击力。
- **P1 中期玩法深度与内容扩展**:
  - 将 updateHUD() 与 updateLabels() 的 SVG 刷新由每帧 innerHTML 重建改为预创建 SVG 节点属性更新（setAttribute/transform），减少 DOM 重排与 GC 抖动。
  - 补充移动端触控拖拽提示、双指缩放及 visibilitychange 后台自动暂停。
- **P2 长期架构与生态演进**:
  - 扩展“星舰捕获事件库”（对比不同飞行架次轨迹与风场参数），并支持导出高帧率剖面图/热成像对比短视频。

---

<a id="game-the-blue-hour-an-art-deco-city-at"></a>
### The Blue Hour — an art deco city at night (`the-blue-hour-an-art-deco-city-at`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Next.js, React, Rapier Physics, SVG
- **四维评分**: 综合 **3/10**（玩法 2.5 · 视听 2.5 · 手感 3 · 代码 4.5）
- **实测遥测**: FPS=63, 像素变化=92.77%, Console Errors=1, Local 404=0
- **静态规模**: 434 文件, 28675.3 KB, 1,806 行 (含压缩/打包 JS)
- **一句话总评**: 仅抓回Patch.gg外层Next.js壳页面，内嵌游戏被CSP帧策略拦截完全无法运行。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-blue-hour-an-art-deco-city-at/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-blue-hour-an-art-deco-city-at/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地镜像目录（manifest 记录 35 个文件 / 静态分析索引 434 项共 29.36 MB 平台资源）实际抓取的是托管平台 patch.gg 的 Next.js Turbopack 外壳页面（index.html 约 41.4 KB，包含 GamePlayer 组件与平台静态 chunk），而非《The Blue Hour》游戏本体。GamePlayer 通过 <iframe src="https://01a1aefc7c5e77558db96522dace5652-production.patchusercontent.com/"> 跨域挂载真正运行在独立用户内容域名下的 Rapier 物理与 3D 渲染场景。
- **代码亮点**:
  - 外层平台外壳保留了完整的 Next.js 响应式顶栏、登录入口与全屏控制框架，静态分析显示其包含 DPR 限幅、窗口 resize 与 visibilitychange 检测。
  - 页面内嵌了清晰的发行版本元信息（version 0.5.17）与多分辨率 WebP 封面索引结构。
- **缺陷与风险**:
  - CSP frame-ancestors 门控阻断运行：远端游戏子域 01a1aefc7c5e77558db96522dace5652-production.patchusercontent.com 响应头强制限制 frame-ancestors https://patch.gg，在本地 127.0.0.1 镜像环境下 iframe 被浏览器直接拦截，控制台报出 CSP 违规错误，真正的 3D 装饰艺术风夜景城市完全未加载。
  - 本地归档缺少游戏本体源码与资产（所抓内容均为经过混淆的 Next.js 平台外层脚本且含 11 处 innerHTML），导致无法在离线环境中独立验证其 Rapier 物理与渲染实现。

**2. 试玩评测**
- **运行与性能**: 本地试玩虽由外层页面标记为 playable_with_warnings（FPS 63、pixelDiffPct 92.77%、nonBlankPct 93.79%），但控制台明确报错：Framing 'https://01a1aefc7c5e77558db96522dace5652-production.patchusercontent.com/' violates Content Security Policy directive: "frame-ancestors https://patch.gg"，游戏内核完全未执行。
- **画面与 HUD**: 01_initial.png 仅在顶部显示一条黑色平台导航栏（the blue hour v0.5.17 / sign in / fullscreen），下方占满视口的浅灰色区域中央只有一个破损文档图标；02_active.png 进一步显示浏览器原生错误文案“01a1aefc7c5e77558db96522dace5652-production.patchusercontent.com refused to connect.”，完全看不到任何 3D 夜景画面。
- **玩法与手感**: 由于核心 iframe 被 CSP 策略彻底拒绝连接，原宣传的《蝙蝠侠》动画风格装饰艺术夜色城市漫游、飞行/物理交互与空间氛围在本地环境下均为零体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 针对 patch.gg 平台托管作品，改为直接抓取并镜像其底层实际载荷域名（*.patchusercontent.com）的静态资源，或改从作者开源仓库构建独立可运行版本，绕开平台壳的 CSP 嵌套限制。
  - 在外层 GamePlayer 容器检测到 iframe 加载失败或 CSP 拒绝时，提供清晰的直达原站链接按钮而非仅展示浏览器原生灰色报错图标。
- **P1 中期玩法深度与内容扩展**:
  - 在完成游戏本体静态化迁移后，对 Rapier WASM 物理模块与夜色城市着色器进行本地无头实测，补充帧率与显存基线数据。
- **P2 长期架构与生态演进**:
  - 若以开源独立 WebGL 应用形态发布，建议提供标准静态包（ZIP/GitHub Pages）与免登录快速试玩入口，避免强绑定特定托管平台的 iframe 权限模型。

---

<a id="game-fire-in-ice"></a>
### Fire in Ice (`fire-in-ice`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: WebGPU, WGSL, Vanilla JS, Canvas 2D
- **四维评分**: 综合 **4/10**（玩法 3 · 视听 3 · 手感 3 · 代码 6.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=6
- **静态规模**: 10 文件, 10580.7 KB, 5,867 行
- **一句话总评**: 本地入口路径 404 导致黑屏无法运行，但其原生 WebGPU 流体与冰体追踪代码极具硬核深度。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/fire-in-ice/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/fire-in-ice/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目共 10 个文件（10.3 MB、5,867 行），完全不依赖 Three.js，全部图形与模拟逻辑封装在 `__origin__/assets/main-C5MqBfdB.js`（5,838 行）及预加载脚本 `scene-Bp2xV6Qb.js` 中。源码包含自研 `#include` 预处理器 `P()`，在 WebGPU 上组织了多套 WGSL 计算与渲染管线：预烘焙 3D SDF（`160×196×140` `rgba16float`）、3D 噪声场 `noiseTex`（64³）、`simAdvect`/`simDiffuse`/`simViscosity`/`simDivergence`/`simPressure`（红黑 SOR 配合 `readonly_and_readwrite_storage_textures`）与 `simProject` 构成的可压缩 Navier-Stokes 火焰流体求解器，通过 `simBricks` 稀疏列出含气砖块并以间接调度跳过冰体空区，再由 `simZones` 统计 4 层火焰辐射照度驱动冰面动态照明，配合气泡网格 `bubble-grid-CHFX49gA.bin`、裂纹图集、CIE 黑体辐射 LUT（600K–2600K）及 Catmull-Rom 时域超分合成管线完成渲染。
- **代码亮点**:
  - 原生 WebGPU + WGSL 稀疏体素间接调度（`simBricks` + `dispatchWorkgroupsIndirect`）与红黑 SOR 压力求解，工程物理建模水准极高
  - 通过 4 层火焰测光区（`simZones`）与黑体 LUT 将动态火焰实时转化为冰腔内壁的折射与漫反射光源，并附带 `sparkler` 烟花模式与分组着色器诊断逻辑
- **缺陷与风险**:
  - 本地镜像 `index.html` 仍使用 `../assets/scene-Bp2xV6Qb.js`、`../assets/main-C5MqBfdB.js` 和 `../assets/scene-Cfj6gGAI.css`，在本地服务路径 `/games/fire-in-ice/` 下解析为 `/games/assets/...` 返回 HTTP 404，导致脚本完全未执行
  - 强依赖浏览器 WebGPU `readonly_and_readwrite_storage_textures` 扩展特性且无 WebGL2 降级方案，静态检查显示 `disposeCount=0`、`dtClamp=false`、`resize=false` 且缺乏音频模块

**2. 试玩评测**
- **运行与性能**: 本地试玩虽标记为 `playable_with_warnings`（遥测 `fps: 63`、`nonBlankPct: 100`），但因 `index.html` 引用的 JS/CSS 入口文件全部触发 404（`local404s` 记录 6 条资源失败、`consoleErrors` 报 404），`pixelDiffPct` 为 0，页面实际并未启动任何 WebGPU 上下文或动画渲染。
- **画面与 HUD**: 实测截图 `01_initial.png` 与 `02_active.png` 均呈现完全相同的纯深灰黑屏（无任何 3D 画面，也无状态文本可见）。`index.html` 中虽定义了 `#view` 画布与 `#status` 进度条 DOM，但在入口脚本缺失下 `#status` 保持 `hidden` 状态。
- **玩法与手感**: 由于本地构建路径断裂导致无法进入实际场景，无法在本地实测中体验到镜头拖拽旋转、缩放或火焰与冰块互动手感；从 `index.html` 的 `aria-label` 与代码可知原设计支持拖拽旋转、滚轮缩放及双击复位视角。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修正本地镜像 `index.html` 中的资源路径为 `./__origin__/assets/...`（或将 `__origin__/assets` 同步至同级 `assets/`），消除入口 JS/CSS 的 404 阻塞
  - 在 `#status` 中增加模块加载失败的兜底提示与非 WebGPU 环境的静态预览图降级，避免白屏或纯黑屏无反馈
- **P1 中期玩法深度与内容扩展**:
  - 补充 `ResizeObserver` 自适应画布重建与 GPU 缓冲/纹理 `destroy()` 生命周期清理逻辑，完善窗口尺寸变化与页签休眠资源管理
  - 添加 Web Audio 程序化火焰噼啪声与冰裂环境音，并结合已有的 `hasMuteToggle` 状态联动控制
- **P2 长期架构与生态演进**:
  - 提供轻量化渲染档位（降低射线步进次数、禁用次级散射或缩小体素模拟网格 `B=[64,104,64]`），提升中低端 GPU 兼容性
  - 开放公开的图形参数面板（如冰体厚度、气泡密度、火焰热膨胀系数 `expansion`）与截图导出功能，增强技术演示的可探索性

---

<a id="game-walking-block-a-walking-soviet-apartment-block"></a>
### Walking Block: a walking Soviet apartment block (`walking-block-a-walking-soviet-apartment-block`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL
- **四维评分**: 综合 **3/10**（玩法 2.5 · 视听 3 · 手感 2.5 · 代码 3）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=1
- **静态规模**: 81 文件, 81623.1 KB, 0 行
- **一句话总评**: 仅镜像了 GitHub 仓库的文档、效果图与音频资产，缺失核心源码与入口页导致本地 404 无法运行。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/walking-block-a-walking-soviet-apartment-block/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/walking-block-a-walking-soviet-apartment-block/02_active.png)

**1. 代码评审**
- **架构与实现**: 本条目镜像自 GitHub 仓库 `Leonxlnx/walking-block`，本地目录共 81 个文件（约 81.6 MB），但仅包含 `README.md`、`LICENSE`、`docs/` 下的 4 张渲染效果图（`hero.jpg`、`foot.jpg`、`belly.jpg`、`away.jpg`）以及 `audio/` 下的背景音乐（`the_long_dark.mp3`）与 70 余个环境/机械拟音 `.mp3` 文件及 `CREDITS.md`。仓库原设计中的 `package.json`、`src/`（`main.js`、`post.js`、`gait.js`、`mods/building.js`、`mods/legs.js` 等 Three.js 模块）与 `tools/` 离线渲染脚本均未被拉取，根目录下没有 `index.html`，静态代码行数为 0。
- **代码亮点**:
  - 音频资产整理规范，`audio/CREDITS.md` 完整记录了 CC-BY 4.0 配乐与 CC0 机械/泥泞/环境音效授权，音色资产库丰富完整
  - 项目文档 `README.md` 对模块化架构（无贴图纯程序化建筑、八足步态逆向运动学、后处理管线与 `/?free`/`/?shot=` 参数）说明清晰，并附有高完成度参考图
- **缺陷与风险**:
  - 本地镜像严重残缺：缺少 `index.html`、`package.json` 以及全部 `src/` 与 `tools/` JavaScript 源码，无法执行构建或启动预览
  - 直接访问 `/games/walking-block-a-walking-soviet-apartment-block/` 触发 HTTP 404，导致前端渲染、物理步态与音频混合逻辑完全不可检验

**2. 试玩评测**
- **运行与性能**: 本地试玩虽标记为 `playable_with_warnings`（`fps: 62`、`nonBlankPct: 100`），但 `local404s` 显示入口请求 `/games/walking-block-a-walking-soviet-apartment-block/` 返回 404，页面直接输出纯文本错误 `File not found in game 'walking-block-a-walking-soviet-apartment-block': index.html`，`pixelDiffPct` 为 0。
- **画面与 HUD**: 实测截图 `01_initial.png` 与 `02_active.png` 均为纯白底左上角单行等宽字体 404 报错文本，无任何 3D 场景、HUD 或交互界面。仅能从本地 `docs/` 目录中的静态效果图确认原作者成品具备苏联板楼八足行走的写实氛围。
- **玩法与手感**: 由于核心代码与可执行网页彻底缺失，本地完全无法运行或体验 45 秒时间线播放、自由轨道相机漫游等设计功能，交互可玩性为零。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充拉取原仓库完整 `src/`、`package.json`、`index.html` 及 `tools/` 目录，或从发布版本构建静态网页包部署至根目录
  - 若作为源码仓库托管，在集成流程中配置 Vite/Parcel 静态构建流水线以生成可直接在浏览器访问的 `dist/index.html`
- **P1 中期玩法深度与内容扩展**:
  - 针对原项目 540 万三角面的高负载特性，在实时模式入口默认启用 `&scale=0.5` 分辨率缩放与 LOD 切换，避免集成显卡卡顿
  - 为在线浏览增加浏览器端实时 Web Audio 混音播放逻辑，将 `audio/sfx/` 中的脚步泥泞声、液压声与无状态步态周期 `gait.js` 实时同步
- **P2 长期架构与生态演进**:
  - 将 `/?free` 轨道相机模式扩展为可交互控制面板（调节行进速度、步态相位、雾气浓度与昼夜光线），增强在线探索深度
  - 利用离线渲染工具链导出的视频流作为 WebGL 降级兜底，让低性能设备也能流畅欣赏完整 45 秒影像

---

<a id="game-bay-area-through-time"></a>
### Bay Area Through Time (`bay-area-through-time`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: deck.gl, MapLibre GL, WebGL, Web Workers, Canvas 2D
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 8 · 手感 7.5 · 代码 7.5）
- **实测遥测**: FPS=18, 像素变化=52.97%, Console Errors=14, Local 404=21
- **静态规模**: 151 文件, 44767.8 KB, 8,693 行 (含压缩/打包 JS)
- **一句话总评**: 以地理空间数据与自定义着色器演绎湾区 250 年变迁，视觉考究但外围瓦片缺失且帧率偏低。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/bay-area-through-time/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/bay-area-through-time/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 151 个文件（约 44.8 MB），由 Vite 打包，核心逻辑集中在 `assets/index-Cjo4IMuH.js`（8,635 行，内置 MapLibre GL 与 deck.gl 渲染管线）并搭配 3 个后台 Web Worker（`assets/buildings-worker-pwN_Q9rd.js` 与 `assets/terrain-worker-CmiV6kzN.js`）异步解压 `.bin.gz` 二进制空间瓦片。`BuildingLayer` 继承并注入定制 GLSL 着色器，利用 `vBuild` 控制建筑自下而上生长（木构/钢架脚手架到外墙覆层过渡），并用 `vFire` 实现 1906 年火灾期间墙体焦黑与屋顶火焰闪烁；`TrainLayer` 基于实例化渲染与纹理查找表驱动历史轨道交通；另有 `golden_gate_bridge`、`transamerica_pyramid`、`salesforce_tower`、`oracle_park`、`painted_ladies` 等大量纯代码程序化地标模型构建器。
- **代码亮点**:
  - 极佳的时空可视化工程设计：用 GPU 着色器驱动建筑施工演进、火灾损毁及空间四叉树分块裁剪（`ox()` 按时间跨度与视口包围盒过滤区块）
  - 多线程 Worker 解压二进制列式数据（`buildings-worker` / `terrain-worker`）配合 `Cormorant Garamond` 与 `EB Garamond` 本地字体，还原出纸质历史地图集质感
- **缺陷与风险**:
  - 外围区域瓦片镜像不完整：`local404s` 记录 21 个 `.bin.gz` 请求返回 404（包括 `tiles/terrain/12/653/1583.bin.gz`、`data/region-buildings/13/1313/3161.bin.gz` 与 `data/region-streets/12/655/1580.bin.gz`），持续触发控制台 Error
  - 本地实测帧率仅 18 fps，渲染负载较重，且静态分析显示缺少 `dtClamp`、`dprClamp` 与 `visibilityPause`，主包代码已压缩且缺乏音效

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 `playable_with_warnings`，可正常加载并推动时间轴演化（`pixelDiffPct: 52.97`），但平均帧率仅 `18 fps`，且在视野缩放与推进年份时产生 21 条地形/建筑/街道瓦片 404 请求与对应控制台报错（无 `pageErrors`）。
- **画面与 HUD**: 对比 `01_initial.png`（1848）与 `02_active.png`（1857），旧金山半岛与海湾地形、植被着色及地形晕渲表现细腻，`Cormorant Garamond` 衬线地名标注（如 `San Francisco`、`Twin Peaks`、`Alcatraz Island`）清晰优雅；右上角 `POPULATION` 从 `812`（`San Francisco`）跳升至 `97,886`（`Bay Area (10 counties)`），同时市区迅速长出细密街网与建筑体块。底部时间滑块配红色历史事件刻度线、`Story` 导览按钮与 `6 yr/s` 倍速选择器排版克制、对比度良好。
- **玩法与手感**: 玩法围绕 1769–2026 年时间轴推演、倍速播放、事件节点跳转与 `Story` 导览展开，能直观对比淘金热、1906 地震大火、桥梁与摩天楼落成等城市脉冲；但 18 fps 的流畅度使拖拽平移和连续缩放在局部密集建筑区略显迟滞。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全缺失的外围地形、建筑与街道 `.bin.gz` 瓦片包，或为 404 瓦片返回空占位缓存以避免反复重试与控制台报错刷屏
  - 在初始化阶段加入设备性能探测与 DPR 上限钳制（如最大 `1.5`），对高密度建筑区块启用更激进的屏幕空间细节剔除，将帧率提升至 30+ fps
- **P1 中期玩法深度与内容扩展**:
  - 增加 `visibilitychange` 页面失焦暂停逻辑与平滑时间插值，避免切出标签页后时间轴异常跳变
  - 为 `Story` 导览模式补充历史事件图文卡片与建筑点击详情弹窗的快捷检索栏，提升历史探索效率
- **P2 长期架构与生态演进**:
  - 加入时代背景声景（如 19 世纪港口汽笛、有轨电车铃声、现代都市车流），随年份与缩放层级动态混音
  - 抽象通用的时空城市瓦片格式与 `BuildingLayer` 着色器模块，拓展至纽约、伦敦或东京等其他城市历史数据集

---

<a id="game-procedural-arm-rig"></a>
### Procedural Arm Rig (`procedural-arm-rig`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 8.5 · 手感 9 · 代码 9）
- **实测遥测**: FPS=60, 像素变化=96.12%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 64.4 KB, 983 行
- **一句话总评**: 单文件 982 行实现 38 骨肌肉变形、Surface Nets 网格化与手部碰撞求解，程序化绑定标杆。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/procedural-arm-rig/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/procedural-arm-rig/02_active.png)

**1. 代码评审**
- **架构与实现**: 整套系统收敛于单个 982 行 `index.html`（64.4 KB），通过 importmap 引入 `three@0.160.0`、`OrbitControls`、`RGBELoader` 与 `RoundedBoxGeometry`。核心包含三层技术管线：1）38 根骨骼层次（含 `elbowHalf` 等分斜接修正骨与 `half.scale.z` 防塌陷拉伸、`tw1..tw3` 三段前臂旋前分配以及指节半角辅骨 `F.helpers`）；2）`addTube()` 108 段超椭圆手臂管状网格（叠加 `BUMPS` 高斯肌群隆起与肱二头肌/前臂发力相对变形目标 `morphTargetInfluences`）无缝衔接基于 `202×78×122` 网格的 `handSDF` Surface Nets 等值面网格生成；3）解析双骨 IK + 极向量约束 + 6ms 子步二阶阻尼弹簧（`stepSprings`）+ 肌腱联动 + 胶囊/线段接触求解器（`resolveFinger`/`hits`），还内置了 `direct()` 双画幅同步录制管线。
- **代码亮点**:
  - 手掌与五指采用距离场平滑并集（`smin`）+ Surface Nets 抽取网格并按指数衰减混合骨骼权重，彻底消除了手指根部与虎口的接缝与蒙皮穿帮
  - 手指闭合采用关节逐节接触检测（`hits()` 同时检测手掌、桌面、蓝球以及拇指对其他四指胶囊碰撞），抓取球体与敲击桌面时手指能自然停靠包裹而非穿模
  - 代码结构极度紧凑清晰，配以详尽的解剖学与物理注释，桌面木纹 `woodTexture()` 与凹凸贴图也完全由 Canvas 2D 程序化生成
- **缺陷与风险**:
  - Three.js 模块与环境贴图 `royal_esplanade_1k.hdr` 依赖外部 `cdn.jsdelivr.net` 与 GitHub CDN，完全离线环境会导致环境光缺失
  - 静态检查显示 `disposeCount=0` 且缺少 `visibilitychange` 后台暂停（切出标签页后 `dt` 虽被钳制在 `0.05` 秒，但仍持续空转渲染），且全项目无 Web Audio 音效

**2. 试玩评测**
- **运行与性能**: 本地运行极度稳定，实测状态 `playable`，帧率稳定满帧 `60 fps`，`pixelDiffPct` 达 `96.12%`，控制台零报错、零页面异常、零本地 404。
- **画面与 HUD**: 实测截图 `01_initial.png` 与 `02_active.png` 画面质感出众：`MeshPhysicalMaterial` 皮肤带有柔和清漆与 `sheen` 次表面光泽感，木桌纹理细腻且带软阴影，发亮蓝球在近景握持时反馈直观。UI 采用毛玻璃胶囊控件：左上角标题、右上角 `Skin / X-ray / Weights` 视图切换、左下角实时关节角度遥测（`Elbow flex`、`Forearm twist`、`Wrist flex`、`Wrist deviation`）以及底部 7 种动作模式切换条，层次分明且不遮挡主体。
- **玩法与手感**: 互动与观赏体验俱佳：在 `Reach & grab` 模式下可用鼠标直接拖拽蓝球触发手部追逐与指节逐段包络抓取，还可随时切换 `Pick & place`、`Finger wave`、`Wave`、`Clench`、`Finger roll` 与 `Rest`（支持数字键 1–7、空格暂停、`X` 键透视骨骼），弹簧惯性与前臂速度拖尾带来的重叠动作手感非常自然。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 `three@0.160.0` 与 `royal_esplanade_1k.hdr` 本地化打包，或在 HDRI 加载失败时用程序化 `PMREMGenerator` 摄影棚灯箱替代外链依赖
  - 补充 `visibilitychange` 暂停机制与窗口卸载时的几何体/纹理 `dispose()` 清理，降低后台功耗
- **P1 中期玩法深度与内容扩展**:
  - 增加 Web Audio 轻度物理反馈音（球体落桌轻叩、手指敲桌律动、肌肉/界面切换微音效），进一步强化触觉联想
  - 在界面中开放手部动力学参数滑块（弹簧刚度 `w`、阻尼比 `zeta`、肌肉发力倍率）与自定义球体大小/多物体抓放切换
- **P2 长期架构与生态演进**:
  - 支持接入 MediaPipe / WebXR 手势追踪作为 IK 与手指目标输入源，将该绑定器升级为浏览器端实时动捕与虚拟手交互组件
  - 提供 glTF/GLB 导出或动作关键帧序列导出能力，方便动画师直接复用这套程序化骨骼与权重配置

---

<a id="game-the-garden"></a>
### The Garden (`the-garden`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: WebAssembly, WebGPU, Web Audio API, Vanilla JS
- **四维评分**: 综合 **4/10**（玩法 3 · 视听 3 · 手感 3.5 · 代码 6.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=1
- **静态规模**: 3 文件, 1749.6 KB, 3,083 行
- **一句话总评**: 核心场景包 `garden.solstice` 缺失导致 404 停留在加载遮罩，但 Rust/WASM 流式引擎与纯合成音景架构精良。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-garden/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-garden/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地镜像包含 3 个文件（约 1.75 MB）：730 行 `index.html` 与 `pkg/solstice_viewer.js`（92.6 KB）、`pkg/solstice_viewer_bg.wasm`（1.62 MB）构成的 Rust/WASM + WebGPU 场景查看器 `WebViewer`。`index.html` 实现了完善的渐进式流式管线：`SceneFile` 优先以 HTTP `Range` 分片读取 `.solstice` 场景包（无 Range 支持时回退整包流式进度读取），`Streamer` 将相邻缺口 ≤256 KB、总量 ≤8 MB 的页请求合并，经浏览器原生 `DecompressionStream("deflate-raw")` 解压后投递给 WASM 引擎；漫游层则由 `Ground` 解析二进制地形高度场与树干障碍表、`tourPath()` 生成闭合 Catmull-Rom 导览路径，并配以 170 余行纯 Web Audio `Soundscape`（布朗/白噪风声、池塘拍岸水声、4 种雀鸟声学合成、黄昏蟋蟀及 1.6 秒脉冲卷积混响）。
- **代码亮点**:
  - WebGPU 流式资源调度设计非常工程化：WASM 侧按视锥反馈请求页（`stream_requests`），JS 侧合并 HTTP Range 区间并异步解压投递（`deliver`），兼顾 1.5 GB 几何预算与首屏启动速度
  - 零录音文件依赖的 `Soundscape` 纯合成自然音景，能根据太阳高度（`daylight`）与距池塘距离（`nearWater`）平滑切换昼夜鸟鸣、蟋蟀与水声混响
- **缺陷与风险**:
  - 关键场景资产 `assets/garden.solstice`（及可选 `.walk` 碰撞数据）在本地镜像中未抓取成功（`manifest.status = "partial_assets"`），导致 `SceneFile.read()` 在读取文件头时直接抛出 HTTP 404 错误并中止启动
  - 静态检查显示无 `resize` 事件监听器（实际使用了 `ResizeObserver`）、无 `visibilitychange` 后台暂停且 `disposeCount=0`，同时强制依赖 WebGPU 适配器

**2. 试玩评测**
- **运行与性能**: 本地试玩虽标记为 `playable_with_warnings`（`fps: 63`、`nonBlankPct: 100`），但 `local404s` 记录 `/games/the-garden/assets/garden.solstice` 返回 404，`pixelDiffPct` 为 0。WASM 模块虽加载成功，但因场景文件缺失无法初始化渲染画面，始终停留在入口错误提示状态。
- **画面与 HUD**: 实测截图 `01_initial.png` 与 `02_active.png` 完全一致：居中呈现深墨绿径向渐变的 `#veil` 帷幕界面，采用衬线体展示标题 `The Garden`、副标题 `Willows over still water, oaks behind, and June in the borders.` 以及下方珊瑚红色报错信息 `Could not load assets/garden.solstice (HTTP 404).`。底部的 `Stroll / Sound / Hour / Calm / Full screen` 控制栏因未完成加载而保持隐藏。
- **玩法与手感**: 由于无法跨过 `#veil` 进入 3D 花园，未能实测自动漫游、WASD 第一人称指针锁定步行、触屏双指移动、时间滑块昼夜光影变化或 Web Audio 音景的实际表现。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全或重新镜像完整的 `assets/garden.solstice` 与 `assets/garden.walk` 资源包（或支持外链回源读取并配置 CORS），解除 HTTP 404 启动阻塞
  - 在错误态界面提供更明确的诊断引导（区分本地缺失资产与浏览器不支持 WebGPU）并附带静态演示预览或重试按钮
- **P1 中期玩法深度与内容扩展**:
  - 为 `tick` 主循环补充 `document.visibilityState === 'hidden'` 暂停与 `Soundscape` 静音同步，避免后台标签页持续占用 GPU
  - 增加 `pointerlockerror` 异常捕获与提示，避免非安全上下文或沙盒 iframe 中请求指针锁定静默失败
- **P2 长期架构与生态演进**:
  - 为超大型 `.solstice` 场景包增加多级精度（如低配轻量入口包 + 高清按需流式包），提升弱网与集成显卡用户的首屏进入成功率
  - 开放植物/天气/萤火虫等场景参数脚本接口，使这套 Rust/WASM WebGPU 流式渲染器可复用于更多自然生态数字标本

---

<a id="game-chill-taoist-vibe-a-taoist-temple-hill"></a>
### Chill Taoist Vibe: a Taoist temple hill (`chill-taoist-vibe-a-taoist-temple-hill`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, glTF / 3D Assets, WebAssembly, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8.5 · 手感 8 · 代码 7.5）
- **实测遥测**: FPS=30, 像素变化=72.35%, Console Errors=1, Local 404=1
- **静态规模**: 63 文件, 15803.8 KB, 6,124 行
- **一句话总评**: 吉卜力画风的仙山道观沙盒，地形植被、四季星象与上香许愿交互俱全，完成度颇高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/chill-taoist-vibe-a-taoist-temple-hill/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/chill-taoist-vibe-a-taoist-temple-hill/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 63 个文件（约 15.4 MB），核心基于内联打包的 Three.js r147 驱动，结合来自 Tripo3D/Blender 的 GLB 角色与神像模型（经 `__origin__` 路径托管）以及 `audio/nature-bed.mp3` 和 Web Audio 合成音效。世界构建采用分层架构：前置 `YUNYIN` 空间布局与 `defineScene` 使用山脊分形噪声 `rmf()` 与 5,000 滴水力侵蚀 `t.erode()` 生成浮空仙山、瀑布、听澜湖与溪谷，并按坡度/水距/视线通道分布 1,350 棵树、300 丛灌木及大量蕨类花草；天空穹顶则通过 `i4`/`a4` 离屏 3 目标烘焙远山轮廓、云海与昼夜过渡（含北斗七星 `DIP[7]`、月亮与极光），主交互层内置 12 处以上 POI（拜三清、香炉持香粒子、撞钟击鼓、许愿树红绸）及第一人称行走、打坐、站桩系统。
- **代码亮点**:
  - 美术与技术结合极其用心：远山/云海三通道着色器预烘焙、四季色彩平滑插值 `jd()`（含积雪线与落叶变色）及人物视角视线通道剔除，构图具有高度手工感
  - 交互闭环与容错处理扎实：许愿墙逻辑在 `/api/wishes` 不可用时能自动退化为 `localStorage` 本地持久化（`yy.wishes.v1`），并配有完善的移动端虚拟摇杆与触控按钮
- **缺陷与风险**:
  - 静态本地托管环境下 `/api/wishes` 返回 HTTP 404，触发 1 条控制台资源加载错误；字体样式表依赖外部 `fonts.googleapis.com`
  - 主循环缺少时间步长钳制（`dtClamp=false`）与固定步长（`fixedStep=false`），同时未绑定 `pointerlockerror` 异常处理，且单文件 `index.html` 体积达 1.8 MB（内含超长 SVG mask base64 与打包束）

**2. 试玩评测**
- **运行与性能**: 本地实测状态 `playable_with_warnings`，稳定在 `30 fps`（1280×720），交互前后 `pixelDiffPct` 达 `72.35%`，无 `pageErrors`，仅存在 1 个后端接口 `/games/chill-taoist-vibe-a-taoist-temple-hill/api/wishes` 的 404 请求警告。
- **画面与 HUD**: 实测截图观感惊艳：`01_initial.png` 展现 `#yySplash` 白色 SVG 书法标志在吉卜力蓝天白云与翠绿山峦上淡出；`02_active.png` 进入实景，近景老道人坐在摇椅上，身旁石桌茶壶、石井、古琴、荷花锦鲤池清晰可辨，远景拱桥、山门、三清殿与尖峰层层递进。左下角 `♪ 声音` 与右下角 `场景 / 动作 / 环境 / 设置` 磨砂胶囊按钮清晰易读（注：右侧云层边缘存在轻微抖动噪点颗粒）。
- **玩法与手感**: 除摇椅静坐、自由/漫游视角切换外，玩家可在山道行走（`E` 键交互坐下、打坐、站桩、礼拜、上香、撞钟击鼓与许愿树挂红绸）并实时切换春夏秋冬与晨昏天气，兼具禅意氛围箱庭与轻度仪式感互动乐趣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在纯静态托管模式下通过环境检测或配置开关跳过对 `/api/wishes` 的网络请求，直接启用 `localStorage` 演示模式，消除启动 404 控制台报错
  - 为主循环添加 `Math.min(dt, 0.05)` 帧间隔钳制及 `pointerlockerror` 容错回调，防止切屏后物理或粒子突变
- **P1 中期玩法深度与内容扩展**:
  - 优化右侧天空积云采样抖动算法（增加时间平滑或蓝噪点抖动），消除 30 fps 下云朵边缘的颗粒感
  - 将 Google Fonts 字体离线内置并把 1.8 MB 单体 `index.html` 中的三方引擎/场景脚本拆分为按需加载的独立 chunk，改善首屏加载速度
- **P2 长期架构与生态演进**:
  - 增加更多道观微交互与动态叙事（如跟随老道人上山早课的 AI 伴行日程、古琴可弹奏音阶、山间流萤与四季雨雪粒子联动）
  - 依托已存在的 WebSocket 与公共坐标协议，扩展轻量多人在山共修模式（共享打坐蒲团与实时红绸许愿墙）

---

<a id="game-hidden-layers-a-glasswing-butterfly-in-a-glasshouse"></a>
### Hidden Layers: a glasswing butterfly in a glasshouse (`hidden-layers-a-glasswing-butterfly-in-a-glasshouse`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=38, 像素变化=75.44%, Console Errors=0, Local 404=0
- **静态规模**: 31 文件, 2073.6 KB, 14,736 行
- **一句话总评**: 纯代码打造透翅蝶与六重数字温室世界，诗意叙事与微距着色的视觉音频巅峰之作。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hidden-layers-a-glasswing-butterfly-in-a-glasshouse/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hidden-layers-a-glasswing-butterfly-in-a-glasshouse/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 31 个文件（约 2.07 MB、14,736 行），由 Vite 拆分为核心调度 `assets/index-BKHgp9l7.js`（4,680 行）、蝴蝶程序化生成与着色模块 `butterfly-BiMebKa3.js`（1,071 行）、轨道摄影 `shots-CxMNW-ee.js` 及六大世界分包（`conservatory`、`latent`、`corpus`、`descent`、`loom`、`mirror`）。零外部模型与位图贴图：透翅蝶翅膀通过多段样条轮廓、叶脉距离场与离屏图集 `mt()` 烘焙，配合 `bfWingLocal`/`bfPigmentBand` 着色器还原半透明膜、橙黑鳞片边缘与翅脉光学散射，并独创 3-tap 运动模糊射线投影阴影 `bfShadow`；温室植物（龟背竹、蕨类、棕榈、兰花等）与 6,800+ 根胸毛亦全部数学构建。内置自适应分辨率缩放控制器 `_adaptResolution` 与多总线 Web Audio 合成器。
- **代码亮点**:
  - 纯代码程序化艺术表现力达到极致：从蝴蝶翅脉次像素抗锯齿处理（防止远景发黑如烟熏玻璃）到温室玻璃雾气折射与树叶随风投影抖动（`shadowSway`），细节严丝合缝
  - 资源管理与自适应管线规范：代码内实际实现了 187 处 `dispose()` 清理（`unload()` 切换世界时销毁旧RenderTarget与音频总线）、帧间隔钳制 `Math.min(t/1e3, 1/20)` 与基于帧耗时 EMA 的分辨率自适应
- **缺陷与风险**:
  - 镜像状态显示 `partial_assets`（8 个非关键外围/分享卡片资源未拉取），且复杂玻璃雾化与全屏多通道后处理在本地实测下帧率为 38 fps，对集成显卡有一定压力
  - 静态指标 `touch=false` 与 `resize=false` 提示触屏手势支持相对薄弱（虽核心调度监听了 `resize` 与 `coarse` 指针，但整体飞行操控仍以桌面滚轮与键鼠为核心）

**2. 试玩评测**
- **运行与性能**: 本地试玩状态 `playable`，实测平均 `38 fps`，`pixelDiffPct` 为 `75.44%`（`nonBlankPct: 64.28%`），全程 0 控制台报错、0 页面异常、0 本地 404，六大世界切换与自适应缩放运行顺畅。
- **画面与 HUD**: 实测截图极具电影质感：`01_initial.png` 展现蝴蝶伏于深色温室框柱上的沉静载入界面（居中极细提示 `Rendering layer`）；`02_active.png` 点亮后透翅蝶橙黑镶边透明双翼在暖雾背光玻璃前剔透通明，细节纤毫毕现。UI 极简克制：左上角 `Hidden Layers` 与 SVG 翅脉收集徽标、右上角 `Watch off | Sound on | Keys`、右侧 `01–06` 垂直层进度条、左下角 `Conservatory 01 / 06 Perception` 与底部居中衬线诗句字幕 `Everything I know about leaves, I learned through glass.` 浑然一体。
- **玩法与手感**: 体验定位为“可交互数字诗意短片”：玩家通过滚轮控制透翅蝶沿 Catmull-Rom 空间轨道穿过六重象征神经网络隐层的世界，亦可开启 `Watch` 自动巡航模式、按 `1–6` 跳转或点击翼膜单元格点亮收集并发出清脆五声音阶钟鸣（`uiBus.bell`），节奏舒缓、沉浸感极强。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为温室玻璃模糊与多通道后处理增加可手动切换的低/中/高画质档位，帮助笔记本核显稳固达到 60 fps
  - 补充并完善移动端触控滑屏阻尼调校与竖屏字幕排版测试，让手机端体验与桌面滚轮一致顺滑
- **P1 中期玩法深度与内容扩展**:
  - 在 `01–06` 层切换衔接期增加更直观的自由探索提示（如翼膜彩蛋收集位置微光引导），强化互动参与感
  - 补全本地镜像缺失的 `og.jpg`、`favicon.svg` 等元资源文件，使 `manifest` 达到完整离线状态
- **P2 长期架构与生态演进**:
  - 开放独立“蝴蝶形态与温室光学实验室”调试页，允许技术美术直接调节翅脉密度、缩放倍率与玻璃雾气散射参数
  - 将这套分包按需加载 + 着色器统一后处理框架（`Uv` 世界槽位与 `Finisher` 混合管线）抽离为开源交互式叙事引擎

---

<a id="game-light-debris-push-100-000-shards-around-with"></a>
### Light & Debris — push 100,000+ shards around with light (`light-debris-push-100-000-shards-around-with`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGPU, TSL, WGSL, lil-gui
- **四维评分**: 综合 **7/10**（玩法 6.5 · 视听 7 · 手感 6.5 · 代码 8）
- **实测遥测**: FPS=1, 像素变化=0.1%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 107.4 KB, 1,363 行
- **一句话总评**: WebGPU 计算着色器驱动 15 万碎片与 WGSL 传送门切景，但后台三世界预热导致本地首屏停留在 1 fps 加载中。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/light-debris-push-100-000-shards-around-with/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/light-debris-push-100-000-shards-around-with/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 HTML（109,935 字节、1,363 行、未压缩），基于 Three.js 0.187.0（three.webgpu.js 与 three.tsl.js）及 lil-gui 0.20.0 构建。物理状态通过 instancedArray 存放在 pos、vel、home、rot、quat 五组 GPU 缓冲中，由 computeUpdate 计算点光源 3D 推力与视线对齐推力（uReach）、回弹弹簧（uReturn）、三角波空间扰动（uDrift）、边界框约束（uBox）、地面反弹及四元数自转。几何体包含岩石、尖刺体、扭曲棒、RoundedBoxGeometry 与挤出齿轮/螺母等十余种程序化造型，并按尺寸切分为 geoTiny/geoLo/geoHi 三级 LOD 实例网格；渲染端使用 TSL 构建 pass、MRT 法线、ssao、godRaysAt 深度射线步进体积光、haloAt 光晕、色散、dof 景深、bloom 泛光及暗角颗粒，并内置 hud/white/alarm 三套视觉主题与自定义 WGSL 传送门切景着色器（ptDist/ptMask/ptRing/ptGlow）。
- **代码亮点**:
  - 十余万级刚体碎片的力学积分、边界碰撞与姿态四元数全部下沉至 WebGPU Compute Shader，CPU 零逐实例矩阵更新
  - 传送门切景采用自定义 WGSL 噪声边缘与镜头扭曲（ptMask/ptRing），支持通过 getCoalescedEvents 连续采样光标画圈手势触发，配合内外双相机 FOV/景深平滑过渡
- **缺陷与风险**:
  - 首帧后第 3 帧触发 buildOther() 在后台同时构造并预编译其余两个主题世界（各 15 万碎片、点光源 6 面阴影贴图、SSAO/DoF/Bloom 及 3 套双世界传送门管线），且 loaded 状态等待 warm === 0 与 24 帧平滑，导致性能不足环境下长时间卡在加载遮罩
  - 静态检测 disposeCount=0，缺少 GPU 缓冲与渲染管线卸载清理；hasAudioApi=false，全程无交互音效或环境声场反馈；lil-gui 参数面板与提示文案全为日文且无多语言切换

**2. 试玩评测**
- **运行与性能**: 本地试玩虽无 Console Error、Page Error 与 404，但实测帧率仅 1 fps（activeTextSnippet 末尾回升至 8 fps）、像素变化率 diffPct 仅为 0.1%、非空白占比 15.46%。因三世界预热过重，直到截图阶段仍未通过 loaded 门限，未能进入顺畅的实时交互渲染态。
- **画面与 HUD**: 结合 01_initial.png 与 02_active.png 可见，画面中央始终停留暗背景上的「読み込み中」加载文字，3D 碎片与光柱主体尚未显现；仅右侧日文 lil-gui 调参面板（調整 / 動き / 光 / 見た目 / 個数・画質）清晰可读，hud 主题自带的 FUNTECH 遥测边框仅在底层微弱透出。
- **玩法与手感**: 从交互设计与源码参数（押す強さ 200、光の届く範囲 4.82、空気の抵抗 0.86）可见其核心体验偏向声光电装置级的光标驱散互动与画圈切景，具备极高的参数可玩性与视觉想象力，但本地高画质（15 万碎片 + 点光源阴影 + SSAO + DoF）硬件门槛过高，实际可玩手感在本次实测中被漫长加载与 1 fps 严重削弱。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 取消首屏启动后立即预建全部三个主题世界的策略，改为仅加载当前主题，在用户点击「見た目を変える」或开始画圈手势时按需懒加载/异步构建次主题
  - 优化默认画质档位与加载解锁条件：默认降低点光源阴影与 SSAO 采样开销（或以 6 万–9 万碎片作为跨设备默认值），并缩短 loaded 遮罩等待阈值，避免页面长期卡在「読み込み中」
- **P1 中期玩法深度与内容扩展**:
  - 接入 Web Audio API 合成随推力速度、碎片碰撞密度与传送门开启进度实时变化的动态声景，补足感官反馈闭环
  - 为 lil-gui 调参面板与画圈引导提示增加中/英文 i18n 映射，并补充非 WebGPU 环境下的更友好降级预览提示
- **P2 长期架构与生态演进**:
  - 补全 GPU Storage Buffer、RenderPipeline 与几何体/材质的 dispose() 生命周期管理，支持无刷新安全切换碎片数量与画质
  - 探索增加音乐频谱驱动模式或预设力场模式（吸引/涡旋/爆炸），将技术演示升级为可持续创作的交互视觉工具

---

<a id="game-a-claude-demo-you-can-walk-into"></a>
### A Claude demo you can walk into (`a-claude-demo-you-can-walk-into`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: External Artifact (Gated)
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=2, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受 claude.ai Cloudflare 反爬与 SPA 鉴权门控阻断，本地未抓到可运行源码且实测呈现 404 报错页。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/a-claude-demo-you-can-walk-into/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/a-claude-demo-you-can-walk-into/02_active.png)

**1. 代码评审**
- **架构与实现**: 原作品托管于 claude.ai/artifact/R6YBDkAm2GjAC5A65D9djx，由于目标站点存在 Cloudflare 人机挑战与 iframe 鉴权框架限制，本地镜像未能提取出任何实际可运行的 3D 场景或逻辑源码（静态分析 fileCount=0、totalBytes=0、engines 为空）。
- **代码亮点**:
  - 从条目元数据与 215 次 X 点赞热度可见其「走进房间并坐到任意电脑前」的空间交互构思具备一定社区传播吸引力
  - 本地归档流程准确识别了受门控状态并保留了请求报错遥测，避免误判为离线纯静态站点
- **缺陷与风险**:
  - 完全受阻于 claude.ai 外部鉴权与 frame-ancestors CSP 策略（仅允许 claude.ai / claudeusercontent.com 嵌套），无法脱离原平台离线运行或审计真实渲染/物理代码
  - 缺少作者独立的 GitHub 源码仓库或静态页镜像地址，导致所有资源请求（/api/frame/...、/api/account、/cdn-cgi/challenge-platform/...、/new）在本地全部 404

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 blocked_antibot：fps 为 0，isBlank 为 true，pixelDiffPct 为 2.39%。控制台抛出资源 404 错误及 frame-ancestors CSP 违例警告，本地共记录 6 条 404/ERR_ABORTED 请求，核心 3D 场景完全未能启动。
- **画面与 HUD**: 实测截图 01_initial.png 仅显示 Claude 官方 SPA 兜底的「Page not found — Claude can help with many things, but finding this page isn’t one of them. Go back home」提示页面，无任何 3D 房间画面或玩法 HUD。
- **玩法与手感**: 由于本地镜像无法绕过反爬与登录/帧隔离门控，无法体验「走进场景并坐到电脑前」的实际交互流程与操作手感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 从 Claude Artifact 导出独立单页 HTML/JS 代码并托管至 GitHub Pages 或独立静态 CDN，彻底剥离 claude.ai 的 iframe 鉴权与 Cloudflare 挑战依赖
  - 移除代码对 /api/account、/api/frame 等平台私有接口的隐式耦合，确保离线或第三方嵌入环境可直接加载
- **P1 中期玩法深度与内容扩展**:
  - 在独立运行版本中完善第一人称漫游碰撞、靠近电脑触发交互高亮提示与平滑坐下视角过渡动画
  - 补充触屏虚拟摇杆与 Esc 指针锁定异常处理，兼顾桌面端与移动端体验
- **P2 长期架构与生态演进**:
  - 将房间内的多台虚拟电脑接入可交互的模拟桌面或迷你网页沙盒，打造真正可嵌套探索的微型元宇宙演示间

---

<a id="game-orca-jelly"></a>
### Orca Jelly (`orca-jelly`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: External Artifact (Gated)
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 托管于 claude.ai 受反爬与 SPA 鉴权门控阻断，本地无有效源码可审且实测显示 Claude 404 页面。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/orca-jelly/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/orca-jelly/02_active.png)

**1. 代码评审**
- **架构与实现**: 原作品链接为 claude.ai/artifact/2PBXuQAnWDS2NpiPXHNLfL，因受到 Cloudflare 挑战与 Claude Artifact SPA 沙盒鉴权帧限制，本地镜像未获取到真实渲染与软体物理源码（静态分析 fileCount=0、totalBytes=0、engines 为空）。
- **代码亮点**:
  - 主题聚焦软体果冻虎鲸材质研究，在社区获得 204 次 X 点赞，材质与对比实验定位清晰
  - 本地检测管线完整捕获了平台鉴权阻断与缺失接口路径，状态标注准确
- **缺陷与风险**:
  - 作品深度绑定 claude.ai 沙盒容器且缺少外部源码仓库（sourceRepoUrl 为 null），离线镜像后核心业务逻辑完全缺失
  - 本地运行时请求 /api/frame/...、/api/account?parts=identity、/cdn-cgi/challenge-platform/scripts/jsd/main.js 与 /new 均返回 404 或 ERR_ABORTED

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 blocked_antibot：fps 为 0，isBlank 为 true，pixelDiffPct 为 2.39%。存在控制台 404 报错与 6 条本地资源加载失败记录，无法进入软体材质演示画面。
- **画面与 HUD**: 实测截图 01_initial.png 仅呈现白底居中的 Claude 徽标与「Page not found」404 界面（含「Go back home」按钮），未渲染出任何虎鲸模型、果冻着色器或交互控件。
- **玩法与手感**: 因前端框架受门控阻断而未加载场景，软体弹性形变、次表面散射材质效果及交互旋转/戳刺手感均无法在本地验证。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将软体果冻虎鲸的 Three.js/WebGL 源码从 Claude Artifact 迁移至 GitHub Pages 或独立静态站发布，解除外部鉴权与反爬门控
  - 自包含所有着色器与材质贴图逻辑，避免依赖平台级 /api/frame 运行时注入
- **P1 中期玩法深度与内容扩展**:
  - 在可运行版本中增加鼠标拖拽/戳击软体网格的物理反馈以及折射率、果冻透光度、环境光照预设切换面板
  - 加入与对比版本（Opus）的同屏分屏或一键切换对比模式，提升材质研究展示价值
- **P2 长期架构与生态演进**:
  - 探索将软体形变与体渲染升级至 WebGPU/TSL 实现更细腻的次表面散射与实时自阴影效果

---

<a id="game-code-planet"></a>
### Code Planet (`code-planet`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGPU, TSL, WGSL, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=36, 像素变化=100%, Console Errors=0, Local 404=0
- **静态规模**: 3 文件, 1104.8 KB, 1,319 行
- **一句话总评**: 纯代码 WebGPU 实时生成的完整星球生态，四叉树地形、草海樱花、海洋云层与轨道无缝贯通。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/code-planet/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/code-planet/02_active.png)

**1. 代码评审**
- **架构与实现**: 工程包含 3 个文件（index.html 8.6KB、打包后的 assets/index-B2NxmJML.js 1,088.3KB、assets/index-DjD0iaZZ.css 7.9KB），基于 Three.js WebGPU 后端与 TSL/WGSL 构建。地形系统 hU 采用立方体球面四叉树调度（cH）与 1,024 槽位 LRU 缓存（lH），在 GPU 上以 128x128 分块计算生成 4096x4096 高度/法线图集（generateTile），配合带裙边防裂缝的 33x33 瓦片网格（mU）消除 LOD 接缝；地表着色器 iH 实现草原、金色草甸、樱花、针叶林与裸岩的三平面混合及局部生态区划；草丛与花簇通过 GPU 槽位映射与地形高度重采样着色器（grassSlotCell、grassGroundHeights）大规模实例化渲染，并叠加 QH 多尺度风场晶格、海浪拍岸溯上（runup/shade）与树冠阴影图（DH）；同时内置开场电影运镜导演 gY（从地面草叶一路拉升至外太空轨道）、四语首屏防闪烁本地化（zh/en/ja/ko）及移动端虚拟摇杆 YU。
- **代码亮点**:
  - 从单根草叶、樱花树冠到海洋波浪、体积云与行星大气全程纯代码在浏览器端 GPU 实时生成，资源释放计数 disposeCount=52 显示出良好的缓存与资源管理意识
  - 开场运镜导演 gY 与尺度自适应飞行速度（贴地漫步至高空跨洲疾驰）自然衔接，配套时间滑块、天气切换（晴/多云/暴风雨）、星球种子分享、拍照截图及静音控制（startSound/sound.mute）产品完成度极高
- **缺陷与风险**:
  - 静态分析显示 hasDprClamp=false、hasResizeHandler=false 与 hasVisibilityPause=false，高分屏下缺乏显式像素比封顶与后台切页暂停机制，窗口尺寸变化后的适配亦有隐患
  - 未压缩 JS 产物体积达 1,088.3 KB，且强依赖浏览器 WebGPU 支持（不支持时回退至提示页 unsupported.title），缺少 WebGL2 兼容分支

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 playable，零 Console Error、零 Page Error 且零 404。实测帧率稳定在 36 fps，pixelDiffPct 达 100%，加载管线在本地顺利完成着色器编译、地形铺设并进入流畅实时渲染。
- **画面与 HUD**: 01_initial.png 展示深邃极简的黑底蓝光行星地平线加载页，进度条与「Compiling shaders…」阶段提示清晰优雅；02_active.png 已切入鲜活的星球地表实景：前景高密度摇曳的黄绿草叶、头顶层叠盛放的粉红樱花枝桠与紫色野花细节丰富，太阳透过枝叶形成柔和眩光与远景云天层次分明（截图中过渡标题字样仍在淡出收尾），界面无冗余遮挡。
- **玩法与手感**: 从草叶微观视角一键跳过或自然过渡到自由飞行，可沿地表探索不同地貌、拉升冲出大气层俯瞰整颗星球，并通过底部可自动隐藏的控制栏实时调节日出日落时间、天气状态、随机种子与画质档位，兼具技术震撼力与轻量化漫游乐趣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在渲染循环与容器初始化中补齐 devicePixelRatio 上限钳制（如 Math.min(dpr, 2)）、window resize 事件响应与 document.visibilitychange 自动降频/暂停
  - 为加载淡出遮罩缩短或错开标题文字残留叠化时间，避免进入场景前数帧出现文字与亮部枝叶轻度重影
- **P1 中期玩法深度与内容扩展**:
  - 增加地标/生态群落快速传送书签（如樱花林、海岸线、高山、近地轨道），方便玩家直达最具观赏性的风景点
  - 在控制栏旁增加可选的极简高度与海拔/纬度遥测条，强化从地表飞向太空的尺度跨越感
- **P2 长期架构与生态演进**:
  - 引入渐进式着色器分帧编译或更激进的动态分辨率缩放，将中低端核显的帧率从 36 fps 进一步推向 60 fps
  - 探索加入可切换的轨道摄影轨道模式或多人异步「星球打卡坐标分享」图鉴功能

---

<a id="game-lanterntown-a-lantern-lit-town-square"></a>
### LanternTown: a lantern-lit town square (`lanterntown-a-lantern-lit-town-square`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGPU, WebGL2, WebAssembly, glTF / 3D Assets, Canvas 2D
- **四维评分**: 综合 **5.5/10**（玩法 4.5 · 视听 5 · 手感 4.5 · 代码 8.5）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=8
- **静态规模**: 73 文件, 54497.9 KB, 181,198 行
- **一句话总评**: 源码工程水准极高的 Three.js 集群光照小镇，但本地镜像路径错位引发核心模块 404，试玩卡死在加载页。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lanterntown-a-lantern-lit-town-square/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lanterntown-a-lantern-lit-town-square/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 73 个文件（约 53–55 MB、181,198 行未压缩源码），核心引擎位于 __origin__/LanternTown/engine/，基于 Three.js r186 构建了支持 WebGPU 与 WebGL2 双后端的小镇漫游框架。源码包含自研 Forward+ 集群光照节点 ClusteredLightsNode.js（WebGPU 走 Compute 分簇，WebGL2 回退至 CPU 24x14x20 网格打包浮点 DataTexture）与灯笼遮光罩衰减节点 capFactor/reachFactor；town.js 实现基于区域的斜坡/拱桥导航碰撞系统 Nav、静态合批与 LOD0/1/2 流式调度；lite.js/astc4.js/bc7m6.js/pvs.js 则支撑烘焙版本（GLB + ASTC/BC7 纹理压缩 + PVS 可见性剔除）与 Studio 流式版本双模式切换，并集成 GTAO、自然泛光（natbloom.js）及屏幕空间反射（SSRNode）。
- **代码亮点**:
  - 集群光照实现极为扎实，针对 WebGL2 Transform Feedback 无法安全执行集群计算的问题专门写了稳定的 CPU 集群回退管线，且对高架灯笼与街道地灯做了仰角截光建模
  - 同时支持面向低配/移动端的烘焙运行时（High/Medium/Low/Phone 四档）与面向桌面 4GB 显存的流式引擎（Studio），配套 shift-lens 建筑摄影机视点巡游与虚拟摇杆
- **缺陷与风险**:
  - 本地镜像目录布局错位导致致命加载阻断：根目录 index.html（importmap ../node_modules/three/...、telemetry.js）与 main.js（import ../engine/engine.js 等）仍使用上级相对路径，而真实引擎与依赖被抓取到了 __origin__/LanternTown/ 子目录，造成本地运行时请求 /games/engine/*.js 全部 404，主场景无法启动
  - 静态检测 hasAudioApi=false 与 hasPointerLockError=false，夜色广场缺少环境氛围声景，指针锁定失败亦缺少异常兜底监听

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable_with_warnings：虽然测试框架记录到空闲循环 fps 为 62，但像素变化率 pixelDiffPct 为 0%、Console 报出资源 404 错误，且 local404s 明确列出 /games/engine/telemetry.js?page=town、/games/engine/engine.js、/games/engine/town.js 与 /games/engine/lite.js 均返回 404/ERR_ABORTED，3D 小镇实际未完成初始化。
- **画面与 HUD**: 01_initial.png 与 02_active.png 两张截图完全一致：仅可见全屏深色遮罩 #veil 上的金色衬线标题「LANTERN TOWN SQUARE」、副标题「lighting the lamps…」以及 0% 静止的空进度条，未能渲染出灯笼广场实景与右上角画质/视点切换菜单。
- **玩法与手感**: 源码中具备完整的 WASD/触屏摇杆行走、台阶碰撞、按 V 切换预设摄影机机位与按键 L 切换光照烘焙风格等设计，但在本次本地部署环境下因脚本 404 停留在加载遮罩，实际试玩阶段尚无法操作漫游。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复本地镜像相对路径或目录层级：将 __origin__/LanternTown/ 下的 engine/、node_modules/、out/ 映射至正确相对位置（或统一重写 index.html importmap 与 main.js 中的 ../engine/ 引用），确保本地零 404 启动 3D 场景并重新复测
  - 为 canvas.requestPointerLock() 补充 pointerlockerror 事件监听与友好的拖拽视角自动回退提示
- **P1 中期玩法深度与内容扩展**:
  - 接入 Web Audio API 合成夜间广场氛围音（微风、远处水声、脚步石板声与咖啡馆暖光环境底噪），匹配灯火夜景情绪
  - 精简默认加载链路中的遥测脚本请求（telemetry.js），避免离线或本地沙盒环境下产生多余告警与阻塞
- **P2 长期架构与生态演进**:
  - 使用现代构建工具将 73 个分散文件及烘焙资源打包为轻量清晰的静态发布包，降低跨站镜像与离线分发成本

---

<a id="game-voxel-world-in-a-bottle"></a>
### Voxel World in a Bottle (`voxel-world-in-a-bottle`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: External Artifact (Gated)
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 原作为 claude.ai 受鉴权与 Cloudflare 门控作品，本地无有效源码镜像且试玩仅显示 404 页面。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/voxel-world-in-a-bottle/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/voxel-world-in-a-bottle/02_active.png)

**1. 代码评审**
- **架构与实现**: 作品托管于 claude.ai/artifact/9EgZpErM17kH2a9Q3WXW6f，抓取阶段因受 Cloudflare 人机挑战与 Claude Artifact SPA 鉴权框架拦截，本地未获得可运行的体素渲染源码（静态分析 fileCount=0、totalBytes=0、engines 为空）。
- **代码亮点**:
  - 「瓶中体素微缩世界」概念鲜明，在社交平台获得 162 次 X 点赞，适合微缩景观类 3D 展示
  - 镜像与评测遥测准确识别出受限状态（blocked_antibot），防止对无法访问的作品作出虚假技术判断
- **缺陷与风险**:
  - 强依赖 claude.ai 认证会话且未提供独立 GitHub 仓库或公共静态托管地址，导致跨环境复用与源码审计完全不可行
  - 本地沙盒访问触发 /api/frame/...、/api/account?parts=identity、/cdn-cgi/challenge-platform/scripts/jsd/main.js 与 /new 等 6 条 404/中止请求

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 blocked_antibot：fps 为 0，isBlank 为 true，pixelDiffPct 为 2.39%，伴随控制台资源 404 报错。玻璃瓶微缩体素场景未能加载。
- **画面与 HUD**: 实测截图 01_initial.png 仅呈现 Claude 官方 SPA 兜底的「Page not found / Go back home」错误提示界面，未见到任何体素方格、玻璃材质折射或操作界面。
- **玩法与手感**: 由于页面被外部鉴权阻断停留在 404 画面，无法评估微缩世界的环绕视角控制、光影表现及体素交互体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将瓶中体素世界的完整 Three.js/WebGL 代码导出为单页 HTML 并部署至 GitHub Pages 等无鉴权静态托管平台
  - 剥离对 Claude Artifact 容器 API 的任何运行时依赖，保证本地直接打开即可渲染
- **P1 中期玩法深度与内容扩展**:
  - 增加玻璃瓶剖面透视切换、昼夜光照旋转以及微缩体素块点击增删或天气粒子开关
  - 补充触屏双指缩放与阻尼 OrbitControls 手感调优
- **P2 长期架构与生态演进**:
  - 引入贪心网格合并（Greedy Meshing）与实例化工件批处理，提升高密度体素微缩场景在移动端的渲染帧率

---

<a id="game-sky-islands-fly-through-floating-islands-above-a"></a>
### Sky Islands — fly through floating islands above a sea of clouds (`sky-islands-fly-through-floating-islands-above-a`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Web Audio API, GLSL, Single File
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=49, 像素变化=96.85%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 82.5 KB, 722 行
- **一句话总评**: 82.5 KB 单文件 WebGL 奇迹：程序化浮空岛、流体瀑布、30 万株草叶与合成风鸟声景流畅交融。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sky-islands-fly-through-floating-islands-above-a/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sky-islands-fly-through-floating-islands-above-a/02_active.png)

**1. 代码评审**
- **架构与实现**: 极致精炼的单文件 HTML（84,512 字节 / 82.5 KB、722 行未压缩源码），基于 Three.js 0.170.0 与 WebGL2/GLSL3 管线打造。程序化内核在启动时生成 64³ 平铺 Perlin-Worley Data3DTexture（tN），构建 8 座带岩层纹理、悬根、随机树冠（LF）、农舍炊烟与 6 道瀑布（WTV/WTF 弹道空气阻力运动学 + 屏幕空间反射 + 岩石泡沫尾流 + SPM 飞沫雾气）的浮空岛（ISL）；近景环绕相机实例化 30 万簇三叶草与野花（NGM，依托 GPU 烘焙的岛屿高度掩码图集 tHt），配合 64 只 Boids 群飞鸟（BD/BRM）、带时域重投影 TAA 的光线步进体积云海（mCloud + mTaa）、6 级降采样泛光 + ACES 色调映射 + 可选景深（mFinal），并基于帧耗时 EMA（ema）实现 4 档画质（QL 0–3）自动降级；音频层 mkAudio 完全通过 Web Audio API 实时合成多频段风声 LFO、瀑布距离立体声声像、ConvolverNode 混响与三类鸟鸣，还内建了离线 WAV 导出接口（SI.wav）。
- **代码亮点**:
  - 不到 85 KB 的单文件体积内完整囊括了体积云海 TAA、瀑布流体与岸边碎石泡沫着色、近景 30 万簇草木、Boids 鸟群及全程序化空间声景，密度与审美均属顶尖
  - 工程鲁棒性考虑周全，包含 4 档动态性能自适应降级（resize 重新分配半浮点 RenderTarget 并释放旧目标）、带滚转倾斜的第一人称飞行阻尼物理及岛屿平滑地形防穿模
- **缺陷与风险**:
  - 缺少静音开关按钮或快捷键（hasMuteToggle=false），且缺少 visibilitychange 切屏暂停机制（hasVisibilityPause=false），标签页后台时鸟鸣 setInterval 仍会持续向 AudioContext 排入音符
  - requestPointerLock 未绑定 pointerlockerror 异常处理；静态分析 disposeCount=1，仅在 resize 时释放 RenderTarget，页面销毁时未完整清理全局几何体与纹理资源

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，零 Console Error、零 Page Error 与零 404。实测运行帧率达 49 fps，pixelDiffPct 高达 96.85%、nonBlankPct 为 100%，开场电影运镜与交互切换丝滑稳定。
- **画面与 HUD**: 01_initial.png 呈现出落日金辉穿透悬浮群岛剪影、多道白练瀑布跌入厚重体积云海的电影级构图，下方居中衬线体「SKY ISLANDS / CLICK TO FLY」及操作键位提示（W S 调速、A D 平移、Space/Shift 升降）排版克制通透；02_active.png 中引导 HUD 优雅淡出，上方天空出现盘旋飞鸟群，云雾散射与水面亮部高光表现极佳。
- **玩法与手感**: 点击屏幕即可由自动巡航无缝切换至第一人称自由飞行，WS 控制推力、AD 侧飞、鼠标环顾附带自然压坡滚转与动态 FOV 拉伸，接近瀑布时立体声水声随之放大，飞跃浮空岛群与云海的沉浸感极强。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充静音切换快捷键（如 M 键）与右上角极简图标，并监听 visibilitychange 在切出标签页时暂停 rAF 循环、AudioContext 挂起及鸟鸣定时器
  - 为指针锁定添加 pointerlockerror 事件监听并在无法锁定鼠标时自动提示或切入拖拽视角模式
- **P1 中期玩法深度与内容扩展**:
  - 在浮空岛群间加入可穿行的上升气流风环或探索打卡标记，为自由飞行提供轻量化探索目标与速度反馈
  - 增加照片级隐藏 HUD 截图与日照角度（太阳高度）实时调节选项，进一步释放画面表现力
- **P2 长期架构与生态演进**:
  - 开放外置源码拆分工程化构建脚本与 URL 参数预设面板，兼顾教学可读性与跨设备移动端触控虚拟摇杆 HUD 提示

---

<a id="game-beautiful-wonderland"></a>
### Beautiful Wonderland (`beautiful-wonderland`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL2, Canvas 2D, Vite
- **四维评分**: 综合 **5.5/10**（玩法 4.5 · 视听 6.5 · 手感 5 · 代码 8.5）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 46 文件, 2854.5 KB, 7,219 行
- **一句话总评**: 手绘涂抹风4K短片与管线源码极佳，但未构建直跑报模块错误黑屏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/beautiful-wonderland/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/beautiful-wonderland/02_active.png)

**1. 代码评审**
- **架构与实现**: 源码未压缩，共46个文件、7219行，采用Vite+Three.js(0.180.0)模块化组织：src/core/env.js关闭Three.js色彩管理建立画室sRGB直混四时段调色板(noon/golden/sunset/dusk)；src/core/pipeline.js实现阴影Pass、倒影Pass、MSAA、结构张量与各向异性Kuwahara滤镜(KUWAHARA_FRAG)及天空笔触合成(COMPOSITE_FRAG)，并支持4x4分块4K离线渲染；src/film/timeline.js以纯时间函数t编排8段镜头对齐64.7 BPM节拍；src/world/parts/actors.js构建11骨骼红风筝孩童、飞鸟、蝴蝶与萤火虫。
- **代码亮点**:
  - 后处理链路完成度高，使用Structure Tensor驱动各向异性Kuwahara涂抹并在Premultiplied Alpha下保持天空轮廓锐度
  - 全场景逻辑完全由时间t与确定性随机makeRng驱动，兼容实时播放与乱序分块4K离线渲染
  - 具备清晰的paintMaterial材质工厂与自动同步生成的深度阴影twin材质，工程可读性与文档完备
- **缺陷与风险**:
  - 未提供构建后的dist产物或importmap，index.html直接加载/src/main.js导致bare specifier "three"无法解析而运行中断
  - 仓库因第三方版权限制未附带public/audio/mix.mp3原始音频文件，实时演示默认静音
  - 源码未开启DPR上限夹紧(hasDprClamp=false)且缺少页面失焦暂停(visibilityPause=false)

**2. 试玩评测**
- **运行与性能**: 虽遥测标记为playable_with_warnings且录得62 FPS，但因缺少Vite构建或node_modules，页面抛出"Failed to resolve module specifier three"错误，pixelDiffPct为0，实际未能启动WebGL渲染循环。
- **画面与 HUD**: 01_initial.png与02_active.png均停留在#0e1420纯深色背景上，左下角#hud未写入任何计时信息；参考docs/stills下的静态成片可见极具动画美术感，但本地静态镜像完全黑屏无法呈现。
- **玩法与手感**: 源码设计了实时循环播放、Space暂停与左右方向键进度拖拽及?q=live|high|film画质切换，属于偏观赏与时间轴巡检的3D短片体验，但当前本地静态环境中完全不可交互。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 执行vite build生成静态dist产物或补充CDN importmap，解决bare specifier "three"解析失败黑屏问题
  - 补全页面首屏错误兜底提示与无音频时的合成环境音fallback，避免静默黑屏
- **P1 中期玩法深度与内容扩展**:
  - 在暂停状态下正式接入自由视角轨道/漫游控制(源码注释已提及但尚未完善交互)，提升场景可探索性
  - 添加visibilitychange监听暂停rAF与音画同步，并补充devicePixelRatio上限限制保护高分屏GPU
- **P2 长期架构与生态演进**:
  - 将自定义Kuwahara手绘渲染管线与四时段调色板抽离为独立Three.js后处理插件，配合在线片段编排器开源复用
  - 提供内置Web Audio程序化风声/鸟鸣音景包，使网页版无需外部下载版权音频即可完整体验

---

<a id="game-impossible-spaces"></a>
### Impossible Spaces (`impossible-spaces`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, Rapier Physics, Next.js, React, WebGL
- **四维评分**: 综合 **4/10**（玩法 3.5 · 视听 3.5 · 手感 4 · 代码 4.5）
- **实测遥测**: FPS=61, 像素变化=53.41%, Console Errors=1, Local 404=0
- **静态规模**: 39 文件, 2550.0 KB, 262 行 (含压缩/打包 JS)
- **一句话总评**: 外层patch.gg壳可加载，但核心3D传送门iframe被CSP拦截无法游玩。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/impossible-spaces/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/impossible-spaces/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地镜像为patch.gg平台的Next.js/Turbopack打包壳（39个文件、约2.61MB，代码高度压缩），真正的Three.js+Rapier物理非欧几里得传送门场景托管在外部子域patchusercontent.com并通过iframe嵌入，未剥离平台外壳。
- **代码亮点**:
  - 外层Next.js平台界面具备完善的响应式布局、快捷键搜索及房间预设参数说明结构
  - 原作品元数据(JSON-LD)完整记录了MIT/CC0开源协议、Git仓库地址与传送门递归深度配置思路
- **缺陷与风险**:
  - 核心场景iframe因命中CSP指令"frame-ancestors https://patch.gg"在本地跨域拒绝连接，完全无法加载WebGL内容
  - 资源镜像不完整(partial_assets)，6处外部缩略图(thumbs/rooms/*.webp)与运行包未能本地化
  - 静态分析显示打包代码缺少deltaTime钳位(hasDeltaClamp=false)与DPR限制，且存在6处innerHTML及无音频支持

**2. 试玩评测**
- **运行与性能**: 本地实测帧率61 FPS、pixelDiffPct为53.41%，但Console明确报错CSP frame-ancestors拦截了01a1c7def6e1776ea7c9571fbfea6609-production.patchusercontent.com，所谓运行表现仅来自外层网页壳重绘，实际3D传送门引擎未启动。
- **画面与 HUD**: 01_initial.png与02_active.png均只展示patch.gg黑色侧边栏与顶部搜索框，中央游戏画布区为浅灰空白并显示浏览器崩溃页图标及"refused to connect"提示，下方的房间选择与"Views deep 5"说明仅作静态文本存在。
- **玩法与手感**: 从页面说明可知原作为可跨洞口穿行、投球与切换7种空间房间(tunnel/hut/corridor等)的3D物理实验，但本地环境下完全无法进入画布交互，无实质游玩手感可言。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 直接从原仓库git.patch.gg/blendi/impossible-spaces.git拉取纯Three.js+Rapier源码并独立构建，绕开patch.gg的CSP iframe限制
  - 补齐rooms/*.webp缩略图与缺失静态资源，消除partial_assets状态
- **P1 中期玩法深度与内容扩展**:
  - 为传送门渲染与Rapier物理步进补充固定时间步长(fixedTimestep)与dt钳位，防止高刷或切屏穿透
  - 接入基础空间音效（穿门回响与抛球碰撞音）增强非欧空间沉浸感
- **P2 长期架构与生态演进**:
  - 将多递归传送门Stencil/RenderTarget系统封装为可配置关卡编辑器，允许玩家自定义连接任意洞口打造解谜关卡

---

<a id="game-rain-soaked-noodle-stall-a-pixel-diorama"></a>
### Rain-Soaked Noodle Stall — a pixel diorama (`rain-soaked-noodle-stall-a-pixel-diorama`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: HTML5, SPA Shell, WebRTC
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3.5）
- **实测遥测**: FPS=63, 像素变化=2.39%, Console Errors=1, Local 404=6
- **静态规模**: 9 文件, 1188.0 KB, 7 行 (含压缩/打包 JS)
- **一句话总评**: 本地镜像仅捕获Claude 404空壳与反爬脚本，雨夜面摊场景完全缺失。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rain-soaked-noodle-stall-a-pixel-diorama/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rain-soaked-noodle-stall-a-pixel-diorama/02_active.png)

**1. 代码评审**
- **架构与实现**: 镜像目录共9个核心文本文件(1.21MB)，全部为claude.ai/artifact的SPA框架壳(frame-shell-CAxGKCKM.js、shared-frame-boot-C8drRm0y.js)及Cloudflare challenge混淆脚本(cdn-cgi/challenge-platform)，并未抓取到实际的3D像素立体画渲染源码。
- **代码亮点**:
  - 目录元数据保留了作者GitHub仓库源地址(github.com/cola5939/pixel-dioramas)，具备后续直接溯源修复的可能性
  - SPA外壳内置了i18n多语言探测与RTL方向兼容逻辑
- **缺陷与风险**:
  - 未获取任何Three.js/WebGL场景代码或像素着色器资产，本地执行直接落入Claude路由404兜底页面
  - 大量耦合/api/frame/...、/api/account及/cdn-cgi/challenge-platform等在线接口请求，离线全部404失败
  - 代码经过高度混淆压缩且无WebGL资源释放(disposeCount=0)与音频能力

**2. 试玩评测**
- **运行与性能**: 虽然遥测记录为playable_with_warnings、63 FPS且nonBlankPct为100%，但这仅因白色背景的404错误页被判定非黑屏；实际Console报错Resource 404，6条本地API与challenge请求返回404或ERR_ABORTED，diffPct仅2.39%。
- **画面与 HUD**: 01_initial.png为居中的Claude图标与"Page not found"白色错误页及"Go back home"按钮；点击交互触发02_active.png后跳转为左上角纯文本"Not found"，完全看不到灯笼、热汤与小猫的像素立体画。
- **玩法与手感**: 预期中的拖拽旋转360度观察雨夜面摊像素微缩景观在本地完全无法启动，无任何3D交互体验可评。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 放弃抓取claude.ai在线Artifact壳，改用元数据中的sourceRepoUrl(cola5939/pixel-dioramas)拉取并部署真实可独立运行的HTML/JS源码
  - 剥离所有/api/frame与/cdn-cgi外部依赖，确保纯静态本地服务零404启动
- **P1 中期玩法深度与内容扩展**:
  - 为3D像素立体画补全移动端触控双指缩放与阻尼惯性轨道控制，并加入雨声与炉火环境音效
  - 增加相机预设机位按钮（猫的特写、汤锅蒸汽、霓虹招牌全景）提升观赏引导
- **P2 长期架构与生态演进**:
  - 围绕pixel-dioramas建立标准化的微型像素3D展示框与时间/天气切换器（暴雨、雾夜、清晨），拓展为系列化电子桌面微景观

---

<a id="game-3d-sailing-ship"></a>
### 3D Sailing Ship (`3d-sailing-ship`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: Three.js (External Artifact Gated)
- **四维评分**: 综合 **2.5/10**（玩法 2.5 · 视听 2.5 · 手感 2.5 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.4%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受Claude Artifact反爬与鉴权门控阻断，无本地可运行源码与画面。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/3d-sailing-ship/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/3d-sailing-ship/02_active.png)

**1. 代码评审**
- **架构与实现**: 静态分析显示有效游戏源码fileCount为0、totalBytes为0，本地仅存11个无法离线脱离平台运行的claude.ai SPA壳与Cloudflare防护文件，且该条目没有GitHub开源仓库(sourceRepoUrl为null)。
- **代码亮点**:
  - 摘要与标签准确标记了External Artifact (Gated)与blocked_antibot状态，未掩盖不可镜像事实
- **缺陷与风险**:
  - 原链接claude.ai/artifact/7ge282etTXSS4edGFTFa85被Cloudflare反爬与SPA鉴权iframe严格拦截，离线环境无法获取任何Three.js代码
  - 缺少独立托管链接或公开源代码仓库备份，导致评测完全受阻

**2. 试玩评测**
- **运行与性能**: 本地实测状态为blocked_antibot，FPS为0、isBlank判定为true；/api/frame/...、/api/account、/cdn-cgi/challenge-platform/scripts/jsd/main.js及/new共6项请求全部404或ERR_ABORTED，diffPct仅2.4%。
- **画面与 HUD**: 01_initial.png呈现白底Claude"Page not found"错误界面，02_active.png进一步退化为左上角"Not found"纯文本，未能渲染出任何3D帆船或海面像素。
- **玩法与手感**: 由于作品代码未成功获取，本地完全无法进行任何场景漫游、帆船操控或视角交互评测。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 联系作者或从公开分享渠道将Artifact源码导出为独立的单页HTML或GitHub Pages托管，移除claude.ai鉴权门控
  - 在游戏目录中剔除无效的Cloudflare challenge缓存文件以免干扰后续批量试玩
- **P1 中期玩法深度与内容扩展**:
  - 独立化发布后补充基础OrbitControls与相机预设快捷键，并在首屏提供控制提示浮层
- **P2 长期架构与生态演进**:
  - 增加程序化海浪浮力响应与风向调帆交互，使纯Three.js帆船演示进化为轻量化航海沙盒

---

<a id="game-pirate-ship"></a>
### Pirate Ship (`pirate-ship`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, WebSocket
- **四维评分**: 综合 **7.5/10**（玩法 7 · 视听 7.5 · 手感 7 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=62.64%, Console Errors=0, Local 404=30
- **静态规模**: 58 文件, 42620.9 KB, 138,186 行
- **一句话总评**: 实为模型评测画廊主站，内嵌海盗船纯代码WebGL场景技术密度极高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pirate-ship/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pirate-ship/02_active.png)

**1. 代码评审**
- **架构与实现**: 工程规模庞大（58个文件、43.6MB、138,186行未压缩代码）。入口index.html与app.js实为@notjazii的"Model Tests"49款AI作品展示站，tests/子目录内完整包含两个纯代码生成的海盗船3D场景：fable-5-2-xhigh-pirate-ship-sunset/index.html(686.4KB)与opus-next-pirate-ship-sunset/index.html。主站app.js以Canvas 2D实现等轴测方块波浪交互(heightAt/toGrid)并用IntersectionObserver按视口启停内嵌iframe；海盗船子页面内置全套Three.js与自定义GLSL，实现2048x2048阴影、水面反射RT、程序化岛屿(Yv)、顶点振翅海鸥(wingRot)与跳跃海豚(spine)及动态分辨率缩放。
- **代码亮点**:
  - 内嵌海盗船场景零外部3D模型依赖，程序化Loft船体/帆索、海浪浮沉、海鸥海豚与炮击(d.fire)表现惊艳
  - 内建真实GPU基准测试与帧率自适应降级机制(渲染tier切换与0.55~1.0分辨率缩放)，并处理了DPR限制
  - 主站app.js设计精良，支持明暗主题切换、模型/标签过滤与触控Tap-to-play防误触遮罩
- **缺陷与风险**:
  - 目录入口URL直接指向画廊首页而非tests/fable-5-2-xhigh-pirate-ship-sunset/index.html，导致评测首页错位
  - app.js的IntersectionObserver在快速滚动离开视口时将iframe.src置为about:blank，引发多达30条net::ERR_ABORTED网络中止告警
  - 主站依赖外部workers.dev WebSocket在线人数统计与Google Fonts，且整体未发现Web Audio音效(hasAudioApi=false)及资源dispose清理(disposeCount=0)

**2. 试玩评测**
- **运行与性能**: 本地61 FPS流畅运行，0 console/page error，pixelDiffPct达62.64%；但local404s记录了30个tests/*嵌套iframe的net::ERR_ABORTED（系滚动卸载iframe触发）。主站与海盗船子页本地文件均完整可运行。
- **画面与 HUD**: 01_initial.png呈现暖米白编辑风"Model Tests"首页与右侧可悬停抬升、点击起波的等轴测方块阵列，统计栏清晰；02_active.png展示了模型跑马灯与整齐的测试卡片网格。但默认截图未直接进入内嵌的海盗船落日3D画布。
- **玩法与手感**: 首页等轴测方块波浪交互灵敏且具备明暗主题与筛选体验；深入打开tests/fable-5-2-xhigh-pirate-ship-sunset/index.html后可拖拽环绕海盗船、滚轮缩放并用空格键发射舰炮，具备良好的3D场景互动感，唯缺少海浪与炮声效。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将收录入口或默认跳转直接指向tests/fable-5-2-xhigh-pirate-ship-sunset/index.html，避免评测与用户误停留在画廊索引页
  - 在app.js的IntersectionObserver中增加防抖/延迟卸载，避免快速滚动时频繁触发iframe加载中止ERR_ABORTED
- **P1 中期玩法深度与内容扩展**:
  - 为海盗船场景接入Web Audio程序化海浪、风帆鼓动与火炮轰鸣音效，并补充deltaTime钳位与切屏暂停
  - 为主站WebSocket失败提供静默降级或隐藏离线红点提示，减少离线控制台噪声
- **P2 长期架构与生态演进**:
  - 在Model Tests平台内建立统一的帧率/性能HUD对比面板，方便横向直观比较不同模型生成同一Pirate Ship提示词的渲染开销

---

<a id="game-pixel-village"></a>
### Pixel Village (`pixel-village`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, Rapier Physics, Next.js, React, WebGL
- **四维评分**: 综合 **4/10**（玩法 3.5 · 视听 3.5 · 手感 4 · 代码 4.5）
- **实测遥测**: FPS=61, 像素变化=53.73%, Console Errors=1, Local 404=0
- **静态规模**: 39 文件, 2709.9 KB, 219 行 (含压缩/打包 JS)
- **一句话总评**: 受限于patch.gg平台CSP嵌套拦截，海崖像素村3D画布无法在本地渲染。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pixel-village/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pixel-village/02_active.png)

**1. 代码评审**
- **架构与实现**: 结构与impossible-spaces同源，属于patch.gg平台的Next.js/Turbopack外壳打包（39个文件、已压缩），真实Three.js海崖像素村场景运行在独立的patchusercontent.com沙盒iframe中，本地仅抓到平台门户界面与文档摘要。
- **代码亮点**:
  - 平台外壳加载迅速并保留了完整的README描述（程序化像素纹理、低角度夕阳及围绕漫游者的锐利景深透镜）
  - 平台框架具备页面可见性暂停与基础本地存储能力
- **缺陷与风险**:
  - 核心iframe(01a1f6e705207042bfb2635869fc6e33-production.patchusercontent.com)因CSP策略"frame-ancestors https://patch.gg"在本地被强制拦截
  - 资产下载不完整(partial_assets)，存在6个非200资源引用
  - 压缩脚本缺乏deltaTime钳位(hasDeltaClamp=false)、无DPR限制且无Web Audio API

**2. 试玩评测**
- **运行与性能**: 本地壳层运行在61 FPS、pixelDiffPct为53.73%、nonBlankPct为58.31%，但Console报CSP frame-ancestors拒绝连接错误，导致中央3D游戏视口全程未初始化，无法评估真实WebGL性能。
- **画面与 HUD**: 01_initial.png与02_active.png仅可见patch.gg暗色导航栏、"pixel village"像素风标题与收藏/remix按钮，画布主区域为大块灰底并显示断连图标及"refused to connect"字样，夕阳海崖像素村画面完全缺席。
- **玩法与手感**: 无法加载3D村落与漫游角色控制，当前本地环境下没有可玩的漫游或镜头互动体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 直接从作者Git仓库git.patch.gg/blendi/pixel-village.git独立构建发布，脱离patch.gg外层CSP iframe限制
  - 修复partial_assets中缺失的6项静态资源引用，保证离线完整运行
- **P1 中期玩法深度与内容扩展**:
  - 独立运行版本中增加Web Audio海浪风声与黄昏虫鸣氛围音，并加入景深透镜半径与像素分辨率切换控件
  - 补充deltaTime上限钳位与显式GPU资源dispose清理流程
- **P2 长期架构与生态演进**:
  - 将代码驱动的像素化表面着色器与局部锐利景深透镜抽象为开源Three.js后处理演示模板，支持昼夜时间轴调节

---

<a id="game-coralback-ray"></a>
### Coralback Ray (`coralback-ray`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL2, Web Audio API, Vite
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=60, 像素变化=95.45%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 4385.7 KB, 3,346 行 (含压缩/打包 JS)
- **一句话总评**: 单GLB无骨骼着色器驱动的珊瑚背鳐深海叙事标杆，视听与物理质感一流。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/coralback-ray/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/coralback-ray/02_active.png)

**1. 代码评审**
- **架构与实现**: 极简高效5文件Vite打包产物(4.49MB)，核心围绕单一Tripo AI生成的GLB(creature-model.js)与4K贴图(creature-4096.jpg)。在assets/index-qlDVINGG.js中完全抛弃传统骨骼蒙皮，通过uPhase/uAmp/uSpine/uTailBend/uTwist/uRollLag/uPupil等数十个Uniform在顶点着色器内驱动扑翼波浪传播与头部/瞳孔微动；物理层采用扑翼推力与二次方阻力平衡、Strouhal数计算、二阶弹簧阻尼fr()平滑、以及跃出水面后的重力抛物线(Kr=9.5)。
- **代码亮点**:
  - 工程鲁棒性极强：内置着色器link校验Ta()、离屏readPixels绘制自检ka()及full→simple→basic→关后处理四级自动回退，配合自适应DPR缩放与NaN状态看门狗va()
  - Web Audio程序化声景精致：On()生成4秒交叉淡入淡出布朗噪声流，经0.09Hz LFO调制低通滤波器并随下潜深度动态收窄截止频率(430-250*d)，辅以跃水带通水花声与正弦交互提示音
  - 具备时间步长钳位(<=0.2s)与40ms子步细分，显式几何/材质销毁达39处(disposeCount=39)
- **缺陷与风险**:
  - 页面隐藏时未自动暂停rAF循环(visibilityPause=false)，仅跳过了readPixels自检
  - 静态标记缺乏完善触控手势支持(hasTouchSupport=false)，移动端长滚动固定章节(440vh/460vh)与拖拽引导易冲突
  - 按键盘D键会直接弹出底部技术诊断栏，普通用户或自动化按键易误触影响观感，且字体依赖Google Fonts外部CDN

**2. 试玩评测**
- **运行与性能**: 本地完美运行，status为playable，稳定60 FPS，pixelDiffPct高达95.45%，nonBlankPct为100%，零Console错误、零Page错误、零本地404。
- **画面与 HUD**: 01_initial.png呈现极具杂志排版美感的跨海平面分界画面：Canvas2D动态遮罩让"Coralback"大标题在水面上下呈深墨与纯白反色，配合丁达尔光束、右侧DEPTH 004 M/LIGHT 100%标尺及旋转"SCROLL TO DIVE"徽章，层次极强；02_active.png下潜至60米深海(LIGHT 21%)，鳐鱼珊瑚角与翼面荧光在深蓝水体中通透亮起，底部诊断条实证webgl2 full管线全开且无任何回退。
- **玩法与手感**: 融合滚动叙事(解剖五段特写、横向运动学三段拆解、40~120m深度带)与实时生物交互：指针悬停触发好奇/惬意/翻滚炫技，长按拖动引导巡游，点击水体投喂发光饵料，高速划过触发受惊逃逸，将指针拉出水面甚至能引诱鳐鱼跃空翻腾，生物反馈灵动自然。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将D键调试面板改为组合键(如Shift+D)或保留三击Logo触发，避免普通玩家误触底部黑条
  - 补充document.hidden时的rAF/AudioContext自动挂起恢复，降低后台功耗
- **P1 中期玩法深度与内容扩展**:
  - 针对移动端触控优化pinned章节的滚动与长按拖拽手势分离，补全触控指示器
  - 将DM Mono、Instrument Serif等字体本地化打包，彻底消除Google Fonts外链依赖
- **P2 长期架构与生态演进**:
  - 开放多物种图鉴或群体共生生态模式，并支持用户自定义光照深度、水流速度与拍照截图模式

---

<a id="game-sr-71-engine-teardown"></a>
### SR-71 engine teardown (`sr-71-engine-teardown`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGPU, glTF / 3D Assets, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=63, 像素变化=74.78%, Console Errors=1, Local 404=1
- **静态规模**: 29 文件, 16046.3 KB, 753 行 (含压缩/打包 JS)
- **一句话总评**: 硬核且极富美感的 J58 发动机 3D 剖视交互科普，马赫推力分配直观震撼。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sr-71-engine-teardown/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sr-71-engine-teardown/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 29 个文件（约 16.4MB），核心围绕 Three.js WebGPU 管线（three.webgpu-OE4T6ry8.js 约 735.9KB）与 glTF 高精模型（airframe.glb 约 11.2MB）构建。主控模块 sr71-kAaAo4dl.js（66.5KB）串联 OrbitControls、RoomEnvironment、HDRLoader、SSRNode 屏幕空间反射及 DepthOfFieldNode 景深节点，并通过 labchrome-yLco68qI.js 与 HTML 模板渲染悬浮仪表与 3D 空间标注 SVG 连线。
- **代码亮点**:
  - 渲染与工程素养扎实：启用 WebGPU 后端与后处理节点（SSRNode、DepthOfFieldNode），支持 DPR 限制、页面切后台暂停（visibilitychange）及多达 201 处 GPU 资源 dispose 释放。
  - 航空热力学数据映射直观：将马赫数 0–3.2+ 滑杆与激波锥平移（Spike 26 in aft）、6 根旁通管开闭及“进气道 54% / 核心机 17% / 尾喷管 29%”推力柱状图实时联动，并配合 Web Audio 合成引擎声场。
- **缺陷与风险**:
  - 静态资源缺失：代码引用的空气动力实验室品牌图 airsup-wordmark.webp 在本地返回 404，导致左上角品牌栏出现裂图。
  - 健壮性细节不足：源码中缺少窗口 resize 自适应监听、帧步长 dtClamp/fixedStep 钳位与全局静音开关（hasMuteToggle 为 false），且 HUD 存在 7 处 innerHTML 字符串拼接。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测稳定运行在 63 FPS，像素变化率达 74.78%，无页面脚本异常，仅存在 1 个 /plm/rocket-engine/airsup-wordmark.webp 的 404 控制台报错。
- **画面与 HUD**: 01_initial.png 为加载阶段深色底板（#070b14）；02_active.png 完美呈现 80,000 英尺高空巡航视角下的短舱剖视图，压缩机叶片与 3,200°F 加力燃烧室自发光质感极佳。顶部 Plane/Inside/Apart/Heat 标签、左下角 MACH 3.2 读数与右下角推力占比条清晰易读，但左上角 Airsup 图标裂图，且左侧 SPIKE 空间标签在默认视角略微贴边被裁切（显示为 IKE）。
- **玩法与手感**: 作为互动式 3D 工程科普标杆，单旋钮驱动整套物理与剖切状态切换极其顺滑，4 种观察模式兼具结构拆解与热力学叙事，OrbitControls 拖拽缩放跟手度高，但缺少音频静音按钮与视角复位快捷键提示。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全或内联 airsup-wordmark.webp（或改用 SVG 矢量字标），消除左上角裂图与控制台 404 报错。
  - 为 WebGL/WebGPU 画布补充 window.resize 响应与 3D SVG 标签的屏幕边缘安全区钳位（避免 SPIKE 标签出界），并加入右上角音频静音开关。
- **P1 中期玩法深度与内容扩展**:
  - 增加关键工况节点书签（如起飞 M0.3、跨音速 M1.2、旁通开启 M2.0、巡航 M3.2）一键跳转与流场粒子动画开关。
  - 在 Heat 模式下补充各截面温度/压强数值浮标与中英文术语双语切换，降低普通读者理解门槛。
- **P2 长期架构与生态演进**:
  - 抽离 labchrome 与 sr71 耦合模板为可复用 PLM 工程剖视组件库，使用声明式 DOM 更新替代 innerHTML 拼接，统一接入时间步长钳位。

---

<a id="game-vancouver-from-above"></a>
### Vancouver From Above (`vancouver-from-above`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=54, 像素变化=68.16%, Console Errors=0, Local 404=0
- **静态规模**: 11 文件, 11152.4 KB, 881 行 (含压缩/打包 JS)
- **一句话总评**: 单页内嵌高密度城市地理引擎与程序化水上飞机飞行体验，表现极佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/vancouver-from-above/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/vancouver-from-above/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 11 个文件（约 11.4MB），核心逻辑精炼地内联于 index.html（74.4KB，878 行）的 ES Module 中，加载 Three.js 0.160.0 及本地二进制地形/植被数据（near.bin、far.bin、trees.bin、buildings.json、meta.json）。代码以极低包体实现了地球曲率下沉算法 drop(x, z)（EARTH=63710）、近远景双级地形、按 2km 网格分块的 InstancedMesh 森林（sq），以及手工校准 OSM 坐标的温哥华地标群。
- **代码亮点**:
  - 极致的几何与性能工程：利用 Canvas 2D 径向渐变贴图 blot 驱动 256 槽位船尾泡沫环形缓冲区 froth(dt) 与往返航线 sail(t, dt)；通过 TOPS 屋顶栅格与桥面线段检测 deck(x, z, alt) 为飞行模式提供轻量精准的立体碰撞。
  - 全程序化 Web Audio 音景：audio() 函数在首次点击 Fly 时构建包含双锯齿波+方波引擎、低频震颤 LFO、风噪/水花滤波器及动态压缩器的完整音频图，支持舱内外低通滤波切换（1600Hz/9000Hz）及 localStorage 静音记忆（fly-mute）。
- **缺陷与风险**:
  - GPU 资源生命周期缺失：静态分析显示 disposeCount 为 0，且核心动画与状态强耦合在单文件脚本中，未做模块化拆分。
  - 外部依赖与浮标注入：Three.js 通过 cdn.jsdelivr.net 实时加载，离线环境存在风险；页面额外挂载了 _webly/a.js 封闭 Shadow DOM 浮标脚本。

**2. 试玩评测**
- **运行与性能**: 本地运行状态为完全可玩（playable），实测 54 FPS，像素变化率 68.16%，无任何 Console Error、Page Error 或 404 资源缺失。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均展现出壮阔的北岸雪山、斯坦利公园针叶林、市中心建筑天际线及布勒内湾往来货轮与尾迹。城市建筑虽为素色 Lambert 材质但层次与阴影通透，狮门大桥主缆、五帆广场与科学世界圆顶辨识度高。底部显示 VANCOUVER · 49.28°N 123.12°W、FLY 按钮及右下角 Made with Webly 浮标，唯独底部居中 FLY 胶囊与 © OpenStreetMap · Credits 文字位置略显拥挤重合。
- **玩法与手感**: 兼顾高空鸟瞰拖拽/捏合缩放漫游与 Coal Harbour 起飞的水上飞机模式（含失速速度 VS=26、起落水花音效、追尾/座舱双视角切换及碰撞反馈），探索自由度与趣味性兼备，交互完成度在同赛道作品中名列前茅。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 调整底部居中 FLY 按钮与 © OpenStreetMap · Credits 的水平间距或分层布局，消除文字贴靠/遮挡。
  - 将 cdn.jsdelivr.net 的 Three.js 依赖本地化打包，确保纯离线环境稳定启动。
- **P1 中期玩法深度与内容扩展**:
  - 为市中心核心建筑增加程序化立面窗格纹理与傍晚/夜景照明切换模式，进一步提升低空飞掠观感。
  - 在飞行模式加入航线打卡点或地标语音/文字导览气泡，增强探索目的性。
- **P2 长期架构与生态演进**:
  - 将 878 行单文件脚本拆分为地形、城市建筑、船舶模拟与飞行物理四个独立 ES 模块，并补充材质/几何体 dispose 清理流程。

---

<a id="game-windblown-walk-a-girl-through-eight-worlds"></a>
### Windblown: walk a girl through eight worlds (`windblown-walk-a-girl-through-eight-worlds`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: PlayCanvas, Gaussian Splatting, WebGL, WebAssembly, glTF / 3D Assets
- **四维评分**: 综合 **7/10**（玩法 6.5 · 视听 8.5 · 手感 7 · 代码 7）
- **实测遥测**: FPS=61, 像素变化=62.08%, Console Errors=2, Local 404=12
- **静态规模**: 12 文件, 12984.2 KB, 18,232 行 (含压缩/打包 JS)
- **一句话总评**: 单图生成的高斯泼溅光影惊艳，惜本地镜像缺失后续七个世界与动作资源。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/windblown-walk-a-girl-through-eight-worlds/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/windblown-walk-a-girl-through-eight-worlds/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 12 个文件（约 13.3MB），打包主脚本 explore-Bm0e-302.js（1.77MB）基于 PlayCanvas 引擎与 Web Worker 二进制高斯泼溅管线（binary-gsplat-worker-DzgF2txD.js），以 WebGL 后端驱动（hT.create 配置 maxPixelRatio 上限为 2）。人物 characters/girl_F.vsplat 与场景 scenes/dining.sog 分别配合 height.json 高度场及 obst.json 障碍网格进行地面贴合与碰撞，并定义了 dining、pasture、courtyard、bridge、interior、greenhouse、orchard、lighthouse 八个世界。
- **代码亮点**:
  - 前沿 3D 表现技术：将单图生成的 .sog 场景高斯泼溅与可动 .vsplat 角色高斯泼溅结合，搭配 standing_idle.glb / walking.glb 骨骼驱动，实现了真实感极强的光照融合。
  - 移动端与触控适配意识良好：具备像素比上限钳位、#src 原图对照缩放卡片以及针对 pointer: coarse 设备自动切换触控操作提示的逻辑。
- **缺陷与风险**:
  - 本地资源镜像严重残缺：除首关 dining（The Green Room）外，后续世界（如 pasture.sog/.height.json/.obst.json）、4 套过门特技动作（ZLJ_1r、XGL_2r、XCW_3r、ZDR_4r 的 .glb 与 .track.json）及参考原图 originals/dining.jpg 均报 404（共 12 条），并引发 JSON 解析 pageError（Unexpected token 'N'）。
  - 基础健壮性与声景空白：全作未集成 Web Audio 音效或环境声（hasAudioApi 为 false），且静态分析缺少窗口 resize 与页面后台暂停机制，GPU 资源 disposeCount 为 0。

**2. 试玩评测**
- **运行与性能**: 本地试玩帧率达 61 FPS，像素变化率 62.08%，首关可流畅交互，但因缺失第二关、过门动作及原图资源产生 12 个 404 与 1 条未捕获 JSON 解析异常。
- **画面与 HUD**: 01_initial.png 与 02_active.png 高度还原油画般的“The Green Room”窗边午后光影，飘动白纱、木地板阳光投影与女孩卷发针织衫细节柔和自然；居中标题随交互平滑淡出，底部衬线体操作提示（WASD to walk · Drag to look · Space at a portal）典雅清晰，但右上角原图展示框因 originals/dining.jpg 404 出现破损图标。
- **玩法与手感**: 首关室内第三人称行走与拖拽环视响应灵敏，然而本作核心卖点“用俯冲/跳跃/侧手翻穿过传送门遍历八个世界”在本地因后续场景与动作资产 404 而无法兑现，整体体验止步于单房间漫步。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全 8 个世界的 .sog/.height.json/.obst.json 资产、4 套过门特技动画（ZLJ_1r 等）及各关 originals/*.jpg 参考原图，或为缺失资源增加优雅降级提示与错误捕获。
  - 补充 window.resize 与 visibilitychange 暂停逻辑，避免切屏空转与视口拉伸。
- **P1 中期玩法深度与内容扩展**:
  - 引入 Web Audio API 为每个世界配制轻量化环境音（室内木屋微风、牧场鸟鸣、海边灯塔海浪等）与脚步/传送门转场音效。
  - 增加世界快速直达目录或已完成世界进度条，方便玩家回访已解锁场景。
- **P2 长期架构与生态演进**:
  - 实现跨世界流式预加载与上一场景 .sog/.vsplat 显存及时 dispose 释放机制，防止连续穿越多世界后内存溢出。

---

<a id="game-bridge-layer-a-bridge-laying-machine-you-can"></a>
### Bridge Layer — a bridge-laying machine you can take apart (`bridge-layer-a-bridge-laying-machine-you-can`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGPU, WebAssembly, glTF / 3D Assets, Web Audio API
- **四维评分**: 综合 **3.5/10**（玩法 3 · 视听 3 · 手感 3.5 · 代码 6.5）
- **实测遥测**: FPS=62, 像素变化=0.78%, Console Errors=2, Local 404=2
- **静态规模**: 150 文件, 62745.3 KB, 800 行 (含压缩/打包 JS)
- **一句话总评**: 底层架构宏大但因核心配置 bridge-layer.json 404，本地实测完全白屏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/bridge-layer-a-bridge-laying-machine-you-can/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/bridge-layer-a-bridge-laying-machine-you-can/02_active.png)

**1. 代码评审**
- **架构与实现**: 镜像共含 150 个文件（约 64.3MB），主入口 bridgelayer-lJKJfKmJ.js（64KB）基于 Three.js WebGPU、Meshopt 解码器、SSR/景深后处理节点、18 个自然环境 .glb 及 Web Audio 管线构建，源码内包含 4,370 零件级车辆组装类 Mt、架桥运动规划器 Ht 与结构载荷计算器 Kt。
- **代码亮点**:
  - 原工程架构规格高：拆解了地形/水域着色器、桥梁动力学规划、卡车通行测试与 202 处 GPU 资源 dispose 清理，并具备 DPR 限制与后台暂停逻辑。
  - 模型与资产管线完备：集成了 Meshopt 压缩解码与物理/环境音频支持，支持高复杂度工业数字孪生展示。
- **缺陷与风险**:
  - 关键启动链路阻断：bridgelayer-lJKJfKmJ.js 在构建车辆 Mt 与主 #ui 之前执行 fetch(`${Q}bridgelayer/bridge-layer.json`).then(e=>e.json())；本地镜像缺失 bridge-layer.json 及 crew_3.glb，404 返回 "Not found" 文本引发 SyntaxError，且未做 res.ok 校验与异常兜底，直接中断整条初始化流程。
  - 本地运行时缺少 resize 自适应监听、帧步长钳位与全局静音按钮。

**2. 试玩评测**
- **运行与性能**: 尽管自动化遥测将状态标记为 playable_with_warnings（帧率 62 FPS），但像素变化率仅 0.78%，控制台持续报错 404 及 SyntaxError: Unexpected token 'N', "Not found" is not valid JSON，3D 场景实际未能加载。
- **画面与 HUD**: 实查 01_initial.png 为整屏浅灰蓝底色（#dfe6ee）；02_active.png 除右上角出现一个“Get your digital twin”按钮外，画布区域与核心拆解/河道宽度控制 HUD 全部空白，没有任何车辆、河流或桥梁几何体渲染。
- **玩法与手感**: 由于核心数据文件 bridge-layer.json 缺失导致异步初始化静默失败，标榜的 4,370 零件拆解、26 米架桥演示与载重测试在本地完全无法体验，当前镜像实质不可玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即补全 /plm/rocket-engine/bridgelayer/bridge-layer.json 与 crew_3.glb 资产，恢复车辆、桥梁与环境加载。
  - 在 fetch() 链路上增加 response.ok 检查与 try/catch 降级提示界面，禁止因单文件 404 导致全屏静默白屏。
- **P1 中期玩法深度与内容扩展**:
  - 补充加载进度条与资源分阶段挂载（先渲染地形与河道，再渐进加载 4,370 零件总成），改善首屏等待体验。
  - 增加窗口 resize 监听与音频静音开关，完善基础桌面端交互控件。
- **P2 长期架构与生态演进**:
  - 将 64MB 级巨型工业零件资产按 LOD/分块按需流式加载，降低首次打开带宽压力并提升低端 GPU 兼容性。

---

<a id="game-jerusalem-at-passover"></a>
### Jerusalem at Passover (`jerusalem-at-passover`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `broken` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D
- **四维评分**: 综合 **3.5/10**（玩法 3 · 视听 3 · 手感 3 · 代码 8.5）
- **实测遥测**: FPS=0, 像素变化=—%, Console Errors=1, Local 404=0
- **静态规模**: 64 文件, 6830.3 KB, 10,579 行
- **一句话总评**: 26模块源码工程水准极高，惜本地所有 GLB 与高度图为空文件导致加载超时崩溃。

**1. 代码评审**
- **架构与实现**: 未混淆的高质量模块化 ES 架构，js/ 目录下共有 26 个清晰拆分的模块（总计 10,579 行），涵盖 main.js 主循环、world.js 瓦片批处理与 DetailLod、nav.js 三态导航（Overview/Walk/Fly）、atmosphere.js 八时段 GLSL 天空穹顶、collision.js（结合 three-mesh-bvh 0.8.3）、tour.js 历史导览与 places.js 空间标注。采用 Three.js 0.170.0 与 Khronos NeutralToneMapping。
- **代码亮点**:
  - 罕见的工业级 Web3D 工程素养：实现了空闲分帧预热 BVH 碰撞树（collider.warm）、低矮门楣自动弯腰穿过姿态（POSTURES / STOOPED）、WebGL 上下文丢失自动状态恢复（webglcontextlost）、帧率自适应缩放 resScale 及完整的 PointerLock 错误处理。
  - 严谨的史学可视化设计：支持图层变体互斥规划（planLayers）与“学术推测结构”紫色着色对比（tintOn），兼顾可信度标识与漫游可读性。
- **缺陷与风险**:
  - 本地几何与地形资产全部损毁：实查 assets/ 目录，terrain.glb、temple_mount.glb、city_fabric.glb 等所有 .glb 模型以及 heightmap.bin、instances.json 均为 0 字节空文件，导致无法构建任何 3D 地形与建筑。
  - 重度外链依赖且缺少音频：index.html 通过 importmap 从 cdn.jsdelivr.net 拉取 Three.js 与 three-mesh-bvh，loader.js 亦从 CDN 加载 Draco 解码器；同时全作未集成 Web Audio API 环境声或脚步声（hasAudioApi 为 false）。

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 broken（FPS=0），触发 Hard timeout 36000ms 硬超时；无可用运行截图，主要受限于 0 字节空资产解析阻塞与 CDN 依赖等待。
- **画面与 HUD**: 因运行时超时中断未产出实际渲染截图，无法评估实景画面。但从 index.html 与 js/ui.js 结构可知，其内置了顶栏模式切换、Final Week 导览抽屉、Places 搜索、Layers 推测着色面板及小地图控件，结构完整且具备无障碍属性。
- **玩法与手感**: 源码设计了高自由度的全城飞越、街头步行、自动弯腰穿巷与“最后一周”时间线导览机制，但由于本地 3D 模型和高度图为空文件且页面硬超时，实际完全无法进入游玩或漫游。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 重新完整拉取 assets/ 下全部 .glb 模型、heightmap.bin 与 instances.json（替换当前的 0 字节空文件），并将 Three.js、three-mesh-bvh 与 Draco 解码器本地化。
  - 在 loader.js 的 fetchBytes() 中增加字节数为 0 的显式校验与单资源加载超时机制，避免因空文件或网络卡死导致界面无限等待。
- **P1 中期玩法深度与内容扩展**:
  - 接入 Web Audio API 补充古代街市远景声场、脚步材质反馈（石板/泥土）及导览翻页微音效，补齐听觉沉浸感。
  - 在加载屏提供最小化预览降级模式（当部分历史建筑加载失败时仍允许基于纯地形和路网进入游览）。
- **P2 长期架构与生态演进**:
  - 引入渐进式流式区块卸载与压缩 KTX2 纹理，控制大规模历史城市在移动端浏览器中的显存峰值。

---

<a id="game-summer-festival-a-seaside-town-at-night"></a>
### Summer Festival: a seaside town at night (`summer-festival-a-seaside-town-at-night`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGPU, glTF / 3D Assets, WebGL, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7.5 · 手感 7.5 · 代码 7.5）
- **实测遥测**: FPS=62, 像素变化=81.3%, Console Errors=1, Local 404=8
- **静态规模**: 18 文件, 13083.9 KB, 575 行
- **一句话总评**: 日系夏日祭典氛围与程序化音景出色，惜试玩时角色与摊位模型 404 降级为胶囊替身。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/summer-festival-a-seaside-town-at-night/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/summer-festival-a-seaside-town-at-night/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 18 个文件（约 13.4MB），主打包文件 assets/index-CMGykFEP.js（1.15MB）基于 Three.js WebGPU/TSL 渲染管线构建，集成了 2048x2048 方向光阴影、Bloom 泛光后处理（this.post）、四时段光影系统（this.tod）、风场弹簧系统（$P）、5 项祭典小游戏任务与 localStorage 存档（summer-festival/save/v1）。
- **代码亮点**:
  - 完备的降级容错与隐藏音景：源码在 her.load() 加载 heroine.glb 失败时能优雅回退至 makePlaceholder() 避免崩溃；且包内完整实现了多总线 AudioContext 合成器（music/amb/fx 三通道 + 双级 DynamicsCompressorNode），实时合成风声、海浪、人群嘈杂、烤串滋啦声与猫咪呼噜声（静态分析因单行超长未检出）。
  - 桌面端渲染调优到位：代码中实际实现了像素比限制（Math.min(devicePixelRatio||1, 1.5)）、帧步长钳位（Math.min(r, 1/20)）以及 resize 自适应。
- **缺陷与风险**:
  - 试玩期关键模型 404：playtest 期间 models/heroine.glb、stalls.glb、people.glb 与 cats.glb 均触发 404（各 2 次，共 8 条），导致角色、摊位与 NPC 无法在实测画面中正常现身。
  - 运行生命周期保护偏弱：确实缺少 visibilitychange 切后台暂停逻辑与 PointerLock 错误监听（hasVisibilityPause 与 hasPointerLockError 均为 false），且未提供触控摇杆适配。

**2. 试玩评测**
- **运行与性能**: 本地运行流畅（62 FPS），像素变化率达 81.3%，画面无空白，但控制台录得 8 条 models/*.glb 404 加载失败告警（注：后续补全资源已落盘但试玩截图处于降级态）。
- **画面与 HUD**: 01_initial.png 标题界面极具动画美术质感，暖黄纸灯笼、手绘黑色描边商店街与衬线标题“夏祭り / Summer Festival”配合得相得益彰；02_active.png 左上角 5 项祭典清单、右上角四时段按钮、中心路径指引（Scoop a goldfish · 35 m）及底部键位栏（WASD/Shift/E/T/G/1-4）排布清晰。受 404 影响，主角在两张截图中均呈现为深蓝色胶囊+棕色球头的降级替身。
- **玩法与手感**: 探索目标明确（捞金鱼、苹果糖、套圈、选面具、点水灯）并辅以寻猫与烟花成就，表情动作快捷键（1-4）丰富了散步仪式感；但缺少高精度角色与摊位模型加载后，现场互动反馈在当前实测态下打了一定折扣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 确保构建与部署路径下 ./models/heroine.glb、stalls.glb、people.glb、cats.glb 稳定可达并在首屏预加载完成前给出精准进度，消除胶囊替身降级。
  - 补充 visibilitychange 自动静音/暂停帧更新及 pointerlockerror 事件监听，防止切屏空转与锁鼠异常。
- **P1 中期玩法深度与内容扩展**:
  - 为手机端和触控板补充虚拟摇杆与一键交互按钮，改变当前纯键鼠（touch=false）的操作局限。
  - 在摊位交互中细化捞金鱼纸网耐久度、套圈抛物线力度条等小游戏视觉反馈。
- **P2 长期架构与生态演进**:
  - 将 1.15MB 单体打包产物按场景区块与小游戏逻辑进行动态拆包（Code Splitting），缩短首屏加载并降低 WebGPU 着色器首帧编译卡顿。

---

<a id="game-vice-corner-a-pixel-diorama-of-a-vice"></a>
### Vice Corner: a pixel diorama of a Vice City street corner (`vice-corner-a-pixel-diorama-of-a-vice`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `broken` | **技术栈**: Vanilla DOM, Claude Artifact Shell
- **四维评分**: 综合 **2.5/10**（玩法 2.5 · 视听 2.5 · 手感 2.5 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=—%, Console Errors=1, Local 404=0
- **静态规模**: 2 文件, 83.2 KB, 4 行 (含压缩/打包 JS)
- **一句话总评**: 仅抓取到 Claude 托管外壳与反爬挑战脚本，本地零游戏内容且超时。

**1. 代码评审**
- **架构与实现**: 本地镜像目录仅包含 2 个文件（共 85.2KB）：index.html（40.8KB）与 __origin__/cdn-cgi/challenge-platform/scripts/jsd/main.js（42.4KB）。实际检查 index.html 源码确认，其内容为 Anthropic Claude Artifact 通用宿主壳页面（标题为 Claude Artifact），通过外链加载 https://assets-proxy.anthropic.com/.../frame-shell-CAxGKCKM.js，并向 /api/frame/c0b4d28c-bae7-44ab-8855-d797f0c05728 请求沙盒内嵌作品本体。
- **代码亮点**:
  - 宿主壳本身包含基本的国际化与加载超时兜底脚本（__framePrebootWatch 在 60 秒后展示重试按钮），并内嵌基础响应式骨架样式。
- **缺陷与风险**:
  - 未获取到真实游戏源码：真正的《罪恶都市》街角像素立体画前端代码托管在沙盒 iframe（frame.claudeusercontent.com）及 /api/frame 接口后方，本地镜像完全不含任何像素立体画渲染、网格或交互逻辑。
  - 反爬门控与强在线耦合：index.html 底部内嵌 Cloudflare 隐形挑战脚本（/cdn-cgi/challenge-platform/scripts/jsd/main.js）且依赖 Anthropic 私有 API 与 CDN 资源，离线/本地环境必然无法鉴权拉取内容。

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 broken（FPS=0），触发 Hard timeout 36000ms 硬超时，未能产生任何可渲染界面与实测截图。
- **画面与 HUD**: 无实测截图；结合 index.html DOM 结构可见本地仅停留在 #hdr 灰色骨架占位条与中心 #loading 旋转指示器状态，#frame-slot 内无法加载出像素立体画视图。
- **玩法与手感**: 由于本地未包含真实游戏内容且受制于 Claude 托管接口与 Cloudflare 挑战门控，完全无法进入拖拽旋转像素街角的体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 停止镜像 claude.ai/artifact 外壳页面，改为直接从原作者公开 GitHub 仓库（https://github.com/cola5939/pixel-dioramas）拉取并构建独立静态版本。
  - 移除 Cloudflare challenge-platform 与 Anthropic frame-shell 外壳脚本，避免离线运行阻塞。
- **P1 中期玩法深度与内容扩展**:
  - 补全独立部署的构建脚本（如 Vite/静态资源内联），确保在无外部代理环境下可秒开预览立体画。
  - 为像素立体画补充轨道相机阻尼、复位按钮及昼夜/霓虹灯效切换控件。
- **P2 长期架构与生态演进**:
  - 建立基于源码仓库优先（sourceRepoUrl-first）的收录与校验流程，在入库阶段自动识别并拦截仅含第三方平台托管壳与反爬脚本的无效镜像。

---

<a id="game-matrix-vibe"></a>
### Matrix Vibe (`matrix-vibe`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 7.5 · 视听 8.5 · 手感 8 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=66.97%, Console Errors=0, Local 404=0
- **静态规模**: 8 文件, 745.7 KB, 4,993 行 (含压缩/打包 JS)
- **一句话总评**: 以全程序化雨夜矩阵都市、体积云与 6-DOF 音爆飞行为亮点的赛博漫游佳作，仅片头加载渐显节奏偏慢。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/matrix-vibe/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/matrix-vibe/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 8 个文件、总计 763,583 字节（约 745.7 KB），采用 Vite 构建拆分为主循环 `assets/index-DtLqnizS.js`（12.8 KB）、导览与着色器模块 `assets/tours-BZ38cLVI.js`（59.6 KB）、Three.js 与界面运行时 `assets/ui-CG_CU-7t.js`（558.1 KB）及 `sky/galaxy.jpg`、`sky/moon.jpg`、`sky/stars.bin` 等天空资产。核心入口程序化生成 64x64x64 3D 体积噪声纹理 `uNoise3` 与 256x256 云层覆盖纹理 `uCover`，通过 `be()` 驱动 6-DOF 飞行物理、碰撞震动 `q.shake` 与横滚倾角，并在 `De()` 中集成动态分辨率降档（FPS < 48 时逐步将 `i.quality` 下调至最低 0.55）。`tours-BZ38cLVI.js` 实现了 `Ne.film`、`Pe.city`、`Pe.train`、`Pe.wave`、`Pe.sky`、`Fe.loop` 等 6 条导览路线，并内置 SDF 人物光线步进（`person(vec3 p)`）与片假名矩阵代码雨 Canvas 叠层。
- **代码亮点**:
  - 程序化渲染与大气层次极丰富：结合高空 3D 噪声云层 `ye()`、暴雨/闪电光照 `uFlashPos`/`uFlashDir`、玻璃/湿地面镜面反射及色差故障后处理，无大型外部模型仍具电影感。
  - 飞行手感与交互反馈完整：支持指针锁定（`requestPointerLock`）+ WASD/QE/Shift 加速 + 子弹时间（`KeyF`）+ 超过马赫 0.92 触发音爆，且同时提供触屏虚拟摇杆（`stick`/`knob`）与移动端快捷按钮。
- **缺陷与风险**:
  - 构建产物为压缩混淆包（`isMinified: true`），缺乏源码映射不利于二次维护；且未注册 `pointerlockerror` 监听，仅在 `requestPointerLock().catch(() => {})` 中静默吞掉权限失败。
  - 未实现 `[1]`–`[6]` 状态开关（雨、车流、故障、代码密度、音效、音乐）的 `localStorage` 持久化；静态分析未检出显式 `resize` 标记与独立 `dt` 保护封装，且片头打字机演出耗时约 4.5 秒，导致首屏进入真实 3D 场景较慢。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 `playable`，初始帧率 61 FPS，激活并进入 `CINEMATIC` 漫游后帧率维持在 50 FPS，像素变化率 `pixelDiffPct` 达 66.97%，`consoleErrors`、`pageErrors` 与 `local404s` 均为 0。初始画面 `nonBlankPct` 仅 2.53%，反映出片头打字遮罩占用较长时间。
- **画面与 HUD**: 结合 `01_initial.png` 与 `02_active.png` 可见：初始帧为纯黑终端屏幕中央闪烁绿色荧光字样 `Wake up now█`；进入活跃帧后绿色等距网格地面、线框建筑骨架与雨夜雾气逐步展开，左上角 `FPS 50 / SEED CDD5E7DC / MACH 0.00 / CINEMATIC`、右上角 6 枚方框快捷键开关（`[1] RAIN ON` 至 `[6] MUSIC ON`）及底部半透明操作提示栏排版克制清晰，具有极强的黑客帝国终端美学辨识度，但淡出中的 `Wake up now...` 在 `02_active.png` 中仍略遮挡画面中心视野。
- **玩法与手感**: 定位为高氛围 3D 自由飞行与电影化巡游场景。`Space` 弹射、`Shift` 冲刺加速、`F` 子弹时间慢放、闪电雷鸣配合 `C` 电影运镜与 `R` 切换随机种子，带来了爽快的超音速穿梭与黑客氛围体验；但缺乏可探索地标目标、任务指引或可交互室内节点触发入口，游玩循环以视听漫游为主。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 加快首屏打字机开场节奏或允许任意按键/点击立即跳过 `intro` 遮罩，避免前 3–4 秒黑屏影响第一印象与留存。
  - 补充 `document.addEventListener('pointerlockerror', ...)` 提示反馈与 `localStorage` 记忆 `[1]`–`[6]` 视听开关偏好，并优化城市区块预生成以缓解过渡帧从 61 FPS 掉至 50 FPS 的抖动。
- **P1 中期玩法深度与内容扩展**:
  - 将 `tours-BZ38cLVI.js` 中隐藏的 `train`、`loop`（走廊与楼梯间 SDF 人物）等电影片段接入可见 UI 导览菜单，而不仅依赖 `?tour=` URL 参数触发。
  - 增加地标信标导航（如高塔闪电引雷点、地铁站入口）与隐藏“红蓝药丸/母体故障”收集挑战，为自由飞行提供轻量探索目标。
- **P2 长期架构与生态演进**:
  - 开放开源未混淆构建流水线与 Seed 分享短链功能，支持玩家自定义色调主题（经典绿/金黄/赛博洋红）与相机录制导出。
  - 扩展为多人同屏异步飞行幽灵轨迹或低延迟 WebRTC 编队巡游模式，强化社区共创与社交传播。

---

<a id="game-pine-hollow-a-living-ski-hill"></a>
### Pine Hollow — a living ski hill (`pine-hollow-a-living-ski-hill`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=56, 像素变化=53.17%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 13713.9 KB, 3,169 行
- **一句话总评**: 以单文件构建出鲜活生态、自动导演分镜与移轴微缩光影的 3D 滑雪场标杆之作，细节与灵魂感拉满。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pine-hollow-a-living-ski-hill/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pine-hollow-a-living-ski-hill/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用单文件 `index.html`（14,042,993 字节，3,168 行）封装，除第 48 行内联 Three.js 引擎与第 2845 行 13.1 MB 编码音频包 `window.__snd` 外，业务源码完全可读且通过 IIFE 清晰划分为配置（`a00_config.js`）、地形与实体生态（`World`、`ChairLift`、`Carpet`、`Snowcat`、`SnowmanProject`）、智能导演与脚本短片（`SH.Director`、`SH.Hook`）、实例化渲染（`r10_core.js`）、空间音效（`r14_audio.js`）、移轴泛光后处理（`r14_post.js`）及主循环（`r15_main.js`）。仿真层严格解耦 DOM 与 Three.js，使用固定步长 `DT = 1/60`（单帧最多步进 5 次）与插值绘制，并内置约 210 万像素渲染上限与 `webglcontextlost` 保护。
- **代码亮点**:
  - 极具生命力的多角色 AI 生态：`SH.CONFIG` 调度 104 名雪友、巡逻队、压雪车、滑雪学校及 7 位具名常客（Bea、Old Tom、Rosa、Nils、Gus、June、Pip），完整模拟排队上缆车、分组乘梯、摔倒救援、热可可亭消费与堆雪人过程。
  - 罕见的电影级自动导演系统：`SH.Director` 通过加权候选事件池追踪高光时刻，支持大跳台缓存录制与慢动作回放（`replay`）、`witnesses()` 缆车目击者反应切镜，并在用户拖拽/滚轮接管镜头 7 秒无操作后平滑收回控制权。
- **缺陷与风险**:
  - 单文件内联全部音频导致体积高达 13.7 MB，且首个渲染帧因着色器编译、实例化批次初始化与后处理管线建置在实测初始画面呈现 `1 fps`。
  - 未实现 `visibilitychange` 后台暂停（`hasVisibilityPause: false`），切换标签页后仍持续运行仿真与渲染；`tags()` 随角色状态切换直接重写 `el.innerHTML`；抓取清单记录 39 处外部/备用路径引用返回非 200（所幸运行时由内联 `__snd` 兜底而无报错）。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 `playable`，稳定运行帧率达 56 FPS（`02_active.png` HUD 实时显示 `43 fps`），像素变化率 `pixelDiffPct` 为 53.17%，`nonBlankPct` 100%，`consoleErrors`、`pageErrors` 与 `local404s` 全部为 0。首帧截图记录到 `1 fps` 的冷启动瞬时卡顿，随后迅速恢复流畅。
- **画面与 HUD**: 观察 `01_initial.png` 与 `02_active.png`：移轴景深（`FS_FINAL`）让远近前景停车场车辆与山顶针叶林呈现迷人的微缩模型柔焦，中心雪道上木屋露台、红色起点拱门、造雪机喷雾、压雪车红色车身与数十个动态滑雪小人清晰生动；雪面还保留真实滑行雪痕（`fx.tracks.tex`）。HUD 仅保留左上角磨砂胶囊标题 `Pine Hollow a living ski hill`、右上角 `fps` 指示器与右下角 `Click anywhere for sound` / `Sound on` 提示，不遮挡视野且支持 `F` 隐藏帧率、`D` 切换导演。
- **玩法与手感**: 属于“观察者生态 + 微缩摄影沙盒”体验：打开即可享受自动导演带领观众穿梭于全山缆车、U 型跳台慢放回放与昼夜交替（420 秒全天周期，支持 `?tod=night` 与 `?record=hook` 30 秒电影模式）；用户也可随时用鼠标拖拽平移、滚轮缩放（8m–190m 视高）并用键盘切换声音与导演，节奏松弛治愈且信息密度极高。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为 `r15_main.js` 增加 `document.visibilitychange` 监听，在页面切至后台时暂停 `requestAnimationFrame` 与音频调度并重置 `last` 时间戳，避免回切时无效步进或耗电。
  - 在 `r15_main.js` 的 `tags()` 中改用 `textContent` 更新已创建的 `<b>` 和 `<span>` 子节点，消除 `innerHTML` 字符串拼接；并增加首帧平滑淡入遮罩以掩盖 `1 fps` 的着色器首帧预热期。
- **P1 中期玩法深度与内容扩展**:
  - 将 13.1 MB 内联音频拆分为按需加载的压缩 Opus/WebM 资源或提供静音轻量首包，显著缩短冷启动下载与解码延迟。
  - 开放界面内“常客追踪花名册”与“时段快切面板”（拂晓/正午/黄金时刻/夜场灯光雪道），让无需记忆 URL 参数 `?tod=` 的普通用户也能一键切换氛围与视角。
- **P2 长期架构与生态演进**:
  - 在保持自动生态魅力的前提下，增加轻量经营或交互玩法模式（如手动驾驶压雪车整修雪道、调度造雪机覆盖薄雪区、自定义布置跳台与旗门）。
  - 引入 WebGPU 或 InstancedMesh 材质合并进一步降低 DrawCall，并支持自定义镜头路径录制与 WebM 短片一键导出。

---

<a id="game-vancouver-golden-hour-over-english-bay"></a>
### Vancouver, golden hour over English Bay (`vancouver-golden-hour-over-english-bay`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D
- **四维评分**: 综合 **7/10**（玩法 5 · 视听 8.5 · 手感 6.5 · 代码 7.5）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 6 文件, 2017.4 KB, 1,286 行 (含压缩/打包 JS)
- **一句话总评**: 纯 Canvas 2D 算法模拟水粉、彩铅与炭笔纸面肌理的温哥华黄昏全景画作，艺术完成度高但缺乏动态与交互。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/vancouver-golden-hour-over-english-bay/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/vancouver-golden-hour-over-english-bay/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目包含 6 个文件、总计 2,065,825 字节，核心架构为渐进式展示：`index.html` 先渲染预生成的快照 `view.webp` / `view.jpg` 保证秒开，随后在桌面端（`innerWidth >= 900` 且非粗指针设备）于 `load` 后延迟 300ms 动态加载 `draw.js`（83.3 KB，1,197 行）在 3600x2400 画布上实时完成绘制并淡入覆盖。`draw.js` 通过 `buildPaper()` 构建共享纸张凹凸高度图 `hmap = new Float32Array(CW * H)`，利用 `makeMask()` 为 `pastel`、`smudge`、`pencil`、`oil`、`char` 五种干画材生成吃色蒙版，配合 `layer()` 合成 `mark()`、`streak()`、`hatch()`、`scribble()`、`sketchLine()` 等拟真笔触绘制出涵盖点灰角至北温的 3600px 三联全景。
- **代码亮点**:
  - 极其细腻的传统媒介算法模拟：通过 2D 值噪声、链纹正弦扰动与五套不同阈值的纸纹遮罩（`destination-in` 与 `multiply` 混合），在纯 Canvas 2D 中还原了蜡笔颗粒、彩铅排线与纸张咬色质感。
  - 全部场景元素均由确定性随机函数 `R()`（mulberry32）与程序几何生成，包括狮门大桥、斯坦利公园森林、海面金色夕阳倒影、货轮帆船、水上飞机、海堤骑行人物与因纽特石堆（Inukshuk）。
- **缺陷与风险**:
  - 全片为一次性静态绘制，不存在 `requestAnimationFrame` 动画循环（`hasRafLoop: false`）及任何交互操作，桌面端 `object-fit: cover` 甚至直接裁掉了 `CW=3600` 三联画左右两翼的大片内容。
  - 未绑定 `resize` 响应与 DPR 限幅；`draw.js` 启动时在主线程同步计算 864 万像素的 `hmap` 与五张等大蒙版画布存在明显阻塞；且底部导航栏 `<a href="panels/panorama.jpg" download>` 指向的静态资源未包含在本地镜像包中。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 `playable`，帧率读数 62 FPS，因无持续动态绘制，像素变化率 `pixelDiffPct` 为 0%，`nonBlankPct` 为 100%，`consoleErrors`、`pageErrors` 与 `local404s` 均为 0。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png` 画面完全一致：全屏呈现粉金晚霞下的温哥华英吉利湾全景，云层柔和、远山带光影层次、水面太阳光柱闪烁感与前景海堤黄叶秋树、骑行者长投影宛如手工色粉插画；界面仅底部正中一枚极小的半透明 `Download full panorama` 链接与右下角 `Made with Webly` 浮标，视觉纯净，但未提示用户该画面为 3600x2400 三联全景的居中裁切版本。
- **玩法与手感**: 严格来说属于程序化数字插画展示而非游戏或可漫游 3D 场景。缺少平移/缩放浏览全幅三联画的视口控制、缺少画面动态元素（如水上飞机滑过、帆船微晃或水波闪烁），用户打开后除欣赏画面与点击下载外没有进一步交互闭环。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为桌面端增加水平拖拽平移（Pan）与滚轮缩放（Zoom）交互，或提供“中幅/全三联画”视口切换按钮，让用户能完整欣赏被 `object-fit: cover` 裁掉的左右两联风景。
  - 将底部下载链接改为直接从当前实时渲染的 `<canvas id="c">` 导出 PNG/JPEG（`canvas.toBlob`），彻底修复 `panels/panorama.jpg` 缺失导致的无效下载。
- **P1 中期玩法深度与内容扩展**:
  - 将 `buildPaper()` 与分层绘制拆分到分片空闲回调或 OffscreenCanvas Worker 中，并补充绘制进度条或图元逐笔绘制回放（Timelapse）开关，凸显“纯 JS 作画”的工程奇观。
  - 加入轻量的“微动模式”开关（如水上飞机飞越、海面高光闪烁、海堤行人与帆船缓行），在保留纸本质感的同时提升观感生命力。
- **P2 长期架构与生态演进**:
  - 将 `pastel`/`pencil`/`oil`/`char` 五层干画材管线抽离为独立可复用的 Web 创意绘画引擎，支持用户切换时段调色盘或导入自定义简笔轮廓自动转译为色粉彩铅风景。

---

<a id="game-pixel-art-to-3d-world"></a>
### Pixel art to 3D world (`pixel-art-to-3d-world`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: External Artifact (Gated)
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.4%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受 claude.ai Cloudflare 反爬与鉴权沙盒门控阻断，本地无法镜像且实测渲染为 404 错误页。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pixel-art-to-3d-world/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pixel-art-to-3d-world/02_active.png)

**1. 代码评审**
- **架构与实现**: 源链接托管于 `https://claude.ai/artifact/HGk1WNqTgrGEE8ndBkEipB`。因外站受 Cloudflare 挑战页与 SPA 身份鉴权接口门控，本地镜像未获取到任何可执行的 3D 场景或像素体素源码：`staticAnalysis.fileCount` 为 0（`totalBytes: 0`、`totalLines: 0`），代码摘要文件明确标记无本地可运行源码（仅保留外围抓取到的 10 个壳资源框架文件）。
- **代码亮点**:
  - 从目录元信息可见其创意构想颇具教育趣味（将二维像素画立体化为可步入的 3D 世界，并由鲸鱼引导拆解制作过程）。
- **缺陷与风险**:
  - 严重托管门控受阻（`blocked_antibot`）：`claude.ai/artifact/` 依赖线上 `/api/frame/...`、`/api/account?parts=identity` 与 Cloudflare `/cdn-cgi/challenge-platform/` 验证，离线静态环境完全不可运行。
  - 本地试玩产生 1 条控制台 404 错误与 6 条本地 404 请求失败记录，无法读取或验证原作品的实际渲染引擎、体素网格生成或交互实现。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 `blocked_antibot`，`fps` 为 0，`isBlank` 为 `true`，`pixelDiffPct` 仅 2.4%。共触发 1 条控制台 `404 (Not Found)` 错误及 6 处本地 404（包括 `/api/frame/83c4e153-ace0-426f-b9f4-5607876791ec`、`/api/account?parts=identity`、`/cdn-cgi/challenge-platform/scripts/jsd/main.js` 及 `/new`）。
- **画面与 HUD**: 经核查 `01_initial.png` 与 `02_active.png` 实测截图：初始帧显示 Claude 平台白底错误页“Page not found — Claude can help with many things, but finding this page isn’t one of them.”并附带黑色 `Go back home` 按钮；活跃帧进一步退化为纯白页面左上角一行纯文本 `Not found`。实际像素画 3D 世界及任何作品 HUD 均未能渲染。
- **玩法与手感**: 由于门控失效与后端接口缺失，作品在本地评测环境中完全不可进入、不可交互，实际可玩性与体验完成度在当前离线评测中视为不可用。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 请作者或维护者将 Artifact 源码导出为独立无鉴权依赖的单文件 HTML 或静态 Vite 构建包，脱离 `claude.ai/artifact` 的动态 iframe 与账号接口依赖。
  - 将全部依赖库与像素画纹理内联或随同目录本地打包，确保零外部 404 与离线可启动。
- **P1 中期玩法深度与内容扩展**:
  - 在脱离平台门控并补齐可运行源码后，补充重新抓包与本地试玩回归测试，核查像素转体素网格的渲染性能及“鲸鱼引导拆解”交互流畅度。
- **P2 长期架构与生态演进**:
  - 建立标准化的自主托管发布规范（如 GitHub Pages / Vercel 静态部署），从根源避免创意编程作品因宿主平台反爬或链接失效而无法复现。

---

<a id="game-galaxy-dive"></a>
### Galaxy Dive (`galaxy-dive`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (0.160.0), WebGL
- **四维评分**: 综合 **8.5/10**（玩法 7.5 · 视听 9 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=49, 像素变化=71.43%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 36.3 KB, 369 行
- **一句话总评**: 368 行代码实现 65 万恒星对数螺旋星系与 HDR 多级泛光潜入体验的 WebGL 天体奇观。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/galaxy-dive/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/galaxy-dive/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 `index.html`（37,222 字节，仅 368 行非压缩源码），基于 CDN 引入的 `three@0.160.0` 构建。核心通过确定性随机数 `R()`、高斯分布 `G()` 与分形噪声 `fbm()`，结合对数螺旋臂模型（`WIND = 3.27`、`armA()`、`armSig()`）生成总容量逾 74 万顶点/实例的星系缓冲（含老盘面与核球 `oldS`、年轻旋臂蓝星 `youngS`、背景与视差场星 `fieldS`/`skyS`、衍射星 `heroS`，以及柔光 `glowB`、吸收尘埃带 `dustB`、电离氢区 `hiiB` 与远景星系 `bgB`）。渲染管线采用 `HalfFloatType` 浮点离屏缓冲 `rtScene` 与四分之一分辨率 `rtGlow`（降低 9 万个发光精灵的填充率压力），串联 7 级下采样/上采样泛光（`downM`/`upM`）和含 ACES 色调映射与暗角抖动的合成 Pass（`outM`）。
- **代码亮点**:
  - 天文物理与光学建模极为考究：亮星着色器实现高斯核+幂律翼 PSF（`starFS`）及四叉望远镜衍射芒（`heroS`）；尘埃带采用乘法混合（`MUL`）按 RGB 波长差异吸收蓝光呈现真实褐暗尘带；潜入核心时通过 `uExposure` 模拟人眼暗适应，接近核球时触发强光白屏并柔和退回深空。
  - 交互响应与自适应性能设计优雅：支持指针拖拽旋转、滚轮/双指缩放、双击射线拾取星盘平面坐标（`flyTo()`）飞往任意旋臂局部，支持 `prefers-reduced-motion` 及单向降档画质保护（`quality *= 0.82`）。
- **缺陷与风险**:
  - 零音频体验（`hasAudioApi: false`），潜入数万光年深空缺乏环境声景烘托；外部依赖 `cdn.jsdelivr.net` 与 `fonts.googleapis.com` 存在离线或 CDN 波动风险。
  - 约 65 万颗恒星在 `setTimeout(..., 80)` 内于主线程同步生成，冷启动瞬间会有短暂卡顿；`quality` 降档后不可自动回升，且缺少 `visibilitychange` 后台暂停（`hasVisibilityPause: false`）与退出时的完整 GPU 资源释放（仅 `rtAcc.dispose()` 1 处）。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 `playable`，帧率达 49 FPS，像素变化率 `pixelDiffPct` 为 71.43%，`nonBlankPct` 为 48.45%（深空纯黑背景占比合理），`consoleErrors`、`pageErrors` 与 `local404s` 均为 0。
- **画面与 HUD**: 结合 `01_initial.png` 与 `02_active.png` 可见：初始视角位于 130,000 光年外俯瞰整座螺旋星系，淡黄核球、蓝白年轻旋臂、粉红 H-II 恒星形成区与暗褐尘埃带层次分明；执行潜入操作后 `02_active.png` 推进至距核心 36,000 光年处的星盘边缘斜视角，前景亮星自动绽放锐利十字衍射星芒与柔和辉光。HUD 采用 `IBM Plex Mono` 等宽字体，左下角实时跳变光年距读数与渐隐操作引导，右下角两枚半透明磨砂胶囊按钮（`DIVE INTO THE CORE`、`BACK TO DEEP SPACE`）配色与太空质感完美融为一体。
- **玩法与手感**: 属于极简交互式宇宙漫游体验：除了点击一键潜入核球（`Space`）与返回深空（`R`/`Esc`）外，双击星盘任一旋臂区域即可平滑调整目标点并飞近端详尘埃与粉红星云团块。缓动曲线（`ease = 1 - exp(-dt * 4.5)`）阻尼极顺滑，但长期停留后缺少星座/星云标注或可调渲染参数面板。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 引入基于 Web Audio API 的程序化深空低频宇宙风声景与星核接近共鸣音，提升潜入过程的沉浸冲击力。
  - 添加 `visibilitychange` 监听以在页面切后台时暂停 `requestAnimationFrame`，并将 `quality` 降档改为带滞后阈值的双向自适应，避免偶发卡顿后画质永久锁低。
- **P1 中期玩法深度与内容扩展**:
  - 将 65 万粒子的初始化生成迁移至 Web Worker 或分帧异步填充，缩短主线程首屏 `Lighting 650,000 stars...` 等待时间；同时本地打包 Three.js 以消除 CDN 断网隐患。
  - 增加轻量“天体观测预设”或旋臂地标标注（如银心棒旋核球、猎户臂 H-II 区），并开放曝光/泛光强度/星系形态微调小抽屉。
- **P2 长期架构与生态演进**:
  - 探索将星系形态拓展为“宇宙巡礼模式”（旋涡星系、椭圆星系、碰撞星系对与黑洞吸积盘多天体切换），并支持将实时星图导出为高分辨率桌面壁纸。

---

<a id="game-calibre-5-2-watch"></a>
### Calibre 5.2 watch (`calibre-5-2-watch`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGPU, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=71.28%, Console Errors=0, Local 404=0
- **静态规模**: 8 文件, 1355.7 KB, 605 行 (含压缩/打包 JS)
- **一句话总评**: 纯代码构建 21 钻机械表机芯并依托 Three.js WebGPU 呈现显微级金属光影与拆解交互的技术标杆。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/calibre-5-2-watch/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/calibre-5-2-watch/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 8 个文件、总计 1,388,262 字节，采用 Vite 打包架构，由超大核心运行时 `assets/index-DcnzxLgH.js`（1,132.0 KB，包含 Three.js WebGPU 后端与 TSL/WGSL 着色器节点编译器）、机械表业务模块 `assets/watch-Gr4sU-KO.js`（175.4 KB）、`OrbitControls-qw4zlA4u.js`（19.6 KB）及样式表 `watch-pn8XeFqP.css` 构成。业务层完全以代码生成完整机械轮系传动结构（涵盖 `barrel`、`centreWheel`、`thirdWheel`、`fourthWheel`、`escapeWheel`、`ratchetWheel`、`crownWheel`、`windingPinion` 及各级小齿轮），结合 `dof`/`bokeh` 浅景深、环境贴图金属反射与 `AudioContext` + `createBiquadFilter` 合成 18,000 bph 擒纵滴答声，并包含完善的 `dispose` 释放（145 处）与移动端/非 WebGPU 浏览器拦截门控（`#gate`）。
- **代码亮点**:
  - 惊人的纯代码工业建模精度：每一枚黄铜齿轮齿形、蓝钢螺丝、红宝石轴承与夹板鱼鳞纹（Perlage）均由程序生成且遵循真实传动齿比运转，并非静态贴图模型。
  - 完善的微距摄影级展示能力：依托 WebGPU TSL 着色管线提供真实浅景深虚化与金属高光，辅以爆炸装配滑杆（`SPACE`）、表背翻转（`F`）、7 组相机视角（`1`–`7`，如游丝擒纵/传动轮系/发条盒/表盘指针）、手动上链（`W`）与 33 秒导览影片模式（`D`）。
- **缺陷与风险**:
  - 技术门槛高且首屏加载偏重：1.13 MB 主包导致冷启动初始化较慢（`01_initial.png` 仍停留在橙色进度条 `#bootbar` 阶段），且对无 WebGPU 支持的设备或移动端直接拦截（`#gate`）。
  - 构建产物中 `index.html` 仍保留了模板占位注释（`PLACEHOLDER icons from the studio template`），抓包清单亦显示 2 处非核心资源（如模板图标引用）返回非 200；静态检测显示缺少显式 `dtClamp`、`dprClamp` 与窗口 `resize` 标记。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome（支持 WebGPU）实测状态为 `playable`，稳定帧率达 61 FPS，像素变化率 `pixelDiffPct` 高达 71.28%，`consoleErrors`、`pageErrors` 与 `local404s` 均为 0。由于 WebGPU 管线初始化与资产加载需要时间，首帧截图 `01_initial.png` 捕获到的是黑底加载进度条（`nonBlankPct: 0.03`），进入就绪态后表现极佳。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`：`01_initial.png` 仅中央一道细长橙色进度条；`02_active.png` 呈现令人惊叹的微距摄影级机芯爆炸图——拉丝精钢表壳、精致鱼鳞纹主夹板、镂空黄铜齿轮、红宝石轴眼与浅景深虚化的夹板组件跃然屏上，右上角标注 `THE FILM · 33 SECONDS`，底部提供 `ASSEMBLED — APART` 连续滑杆以及一目了然的按键键帽 HUD（`SPACE PUT BACK`、`F FLIP`、`1..7 VIEWS`、`W WIND`、`S SLOW MOTION`、`L LIGHT`、`T LABELS`、`M SOUND`、`H HIDE`、`D FILM`），排版堪比瑞士高级制表官网。
- **玩法与手感**: 定位为交互式机械表科普与 3D 工艺赏析工具。在 `APART` 拆解状态与 `SLOW MOTION` 慢动作下观察擒纵叉逐齿释放发条能量的过程极度解压且具教育意义；`T` 键零件标注与 `1`–`7` 预设特写让复杂轮系结构清晰易懂，`W` 键上链与 `M` 键机械滴答声进一步增强了把玩质感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 替换 `index.html` 中遗留的 studio template 占位 favicon，修复缺失图标引用导致的构建抓包非 200 问题，并在加载条阶段补充标题与品牌识别文字避免纯黑等待。
  - 显式补充 `dt` 夹紧与 `devicePixelRatio` 上限保护（防止超高分屏下 WebGPU 景深与泛光开销失控），并在切后台时自动暂停动画与滴答音频。
- **P1 中期玩法深度与内容扩展**:
  - 为不支持 WebGPU 的 Safari/旧版浏览器或移动端提供 WebGL2 降级渲染分支或精简交互预览，替代一刀切的 `#gate` 阻断页。
  - 在 `LABELS`（`T` 键）开启时支持点击任一齿轮/宝石零件弹出对应的制表工艺卡片与传动比说明，增强互动教学深度。
- **P2 长期架构与生态演进**:
  - 拓展为可自定义表壳材质（玫瑰金/钛金属）、盘面配色与复杂功能模块（陀飞轮、月相、计时码表）的在线虚拟制表工坊。

---

<a id="game-san-francisco-at-golden-hour"></a>
### San Francisco at golden hour (`san-francisco-at-golden-hour`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D
- **四维评分**: 综合 **7.5/10**（玩法 6 · 视听 8.5 · 手感 7.5 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=3.85%, Console Errors=0, Local 404=0
- **静态规模**: 4 文件, 63.2 KB, 1,325 行 (含压缩/打包 JS)
- **一句话总评**: 仅 43.7 KB 纯手写 Canvas 2D 代码勾勒出金门大桥、水波倒影与爬坡叮当车的旧金山黄昏动态画卷。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/san-francisco-at-golden-hour/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/san-francisco-at-golden-hour/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目仅 4 个文件、总体积 64,672 字节，核心逻辑全部集中在结构工整、注释详尽的 `sf.js`（43.7 KB，1,262 行）中。采用经典的动静分层渲染架构：`layout()` 在初始化与防抖 `resize` 时将远山天空 `back`、金门大桥 `bridge`、含科伊特塔/泛美金字塔/Salesforce 大厦的市区天际线 `city`、前景斜坡街道 `fore` 以及胶片噪点 `grain` 与暗角 `vignette` 预绘至离屏 Canvas；每帧 `render(t)` 将静态层合成为水位线以上画布 `top`，随后交由 `drawWater(t)` 逐水平条带采样倒映并与飘动海雾（`drawPuffs`）、拍翅海鸥（`drawGulls`）和缓坡往返的叮当车（`carState`、`drawCar`）合成。
- **代码亮点**:
  - 极致的零依赖性能与工程克制：不引入任何图片或 3D 库，依靠确定性 `rng()`（mulberry32）与离屏缓存分层把单帧绘制开销压到极低，轻松满帧运行。
  - 物理感与光影氛围兼备：`drawWater(t)` 按对数波频与景深振幅切分水平条带模拟海湾涟漪倒影，并叠加日落光柱与随机闪烁金斑（`glints.sun`/`glints.bay`）；完整支持 `prefers-reduced-motion` 减弱动态模式及 `dpr <= 2` 限幅。
- **缺陷与风险**:
  - 作为动态风景画卷缺少任何玩家交互入口（无鼠标视差、无点击缆车鸣铃或时间轴调节），且完全没有海浪/海鸥/缆车铃声等 Web Audio 环境音。
  - `sf.js` 主循环直接使用 `performance.now()` 墙钟时间驱动，自身未在 `visibilitychange` 切后台时暂停 `requestAnimationFrame`（静态检测的 `visibilityPause` 来自外围脚本），且 `drawWater(t)` 每帧执行上百次细条带 `drawImage` 在高刷高分辨率屏幕上仍有进一步合并优化空间。

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 `playable`，稳定运行在 61 FPS，像素变化率 `pixelDiffPct` 为 3.85%（主要由水波折射闪烁、海鸥飞翔、雾气飘移及缆车缓行贡献），`nonBlankPct` 100%，`consoleErrors`、`pageErrors` 与 `local404s` 均为 0。
- **画面与 HUD**: 观察 `01_initial.png` 与 `02_active.png`：紫橙渐变的黄金时刻天空烘托着被雾气轻笼的金门大桥，桥塔航空警示红灯与落日余晖柔和扩散，对岸电报山科伊特塔与金融区摩天楼剪影错落有致，海面逐波摇曳的倒影、右侧爬坡途中透出暖黄车厢灯光的复古缆车与路灯草坡光点共同组成极高完成度的矢量插画质感。全屏无多余 UI 干扰，仅右下角带有宿主平台 `Made with Webly` 徽标。
- **玩法与手感**: 属于“数字冥想窗景 / 实时程序艺术”体验。观察叮当车以 96 秒为周期沿缓坡爬升停靠再滑行下山、海鸥间歇扑翅滑翔以及金门海峡海雾流动，节奏舒缓惬意；但因为没有任何可控参数或交互触发点，观赏数分钟后缺乏主动探索驱动力。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为 `sf.js` 增加鼠标/陀螺仪轻量视差偏移，并支持点击前景叮当车触发加速或车灯闪烁、点击天空切换黄昏/蓝调时刻光照，赋予画面基础把玩感。
  - 在 `sf.js` 内直接监听 `document.visibilitychange` 暂停/恢复 `raf` 循环并采用累积时钟替代绝对 `now`，防止切回页面时动画突跳。
- **P1 中期玩法深度与内容扩展**:
  - 利用 Web Audio API 合成轻柔的海湾浪声、远方雾号、海鸥鸣叫与叮当车“当当”铜铃声（附带右上角极简静音开关），补齐音画同步体验。
  - 优化 `drawWater(t)` 切片步长或提供画面导出壁纸功能，将纯代码矢量风景转化为实用桌面/屏保资产。
- **P2 长期架构与生态演进**:
  - 将该离屏分层渲染管线模板化，扩展为多城市黄金时刻系列交互明信片（如旧金山/东京/纽约），支持自定义天气雾浓度、时间滑块与 URL 分享。

---

<a id="game-voxel-colosseum"></a>
### Voxel Colosseum (`voxel-colosseum`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: External Artifact (Gated)
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.4%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受 Claude 反爬与鉴权门控阻断，本地无有效可运行源码与 3D 画面。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/voxel-colosseum/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/voxel-colosseum/02_active.png)

**1. 代码评审**
- **架构与实现**: 原作品托管于 claude.ai/artifact/7nmzhxeamcunJbKVK32ptz，无公开源代码仓库（sourceRepoUrl 为 null）。本地镜像仅抓获 10 个总计 1,221,154 字节的平台 SPA 与认证外壳文件，staticAnalysis 显示有效游戏源码 fileCount 为 0、totalLines 为 0，代码摘要确认本地无任何可运行的 Three.js 或体素渲染逻辑。
- **代码亮点**:
  - 清单与技术标签如实标注了 External Artifact (Gated) 与 blocked_antibot 状态，未将认证壳误判为可玩构建
  - “走入废墟内环”的体素建筑漫游题材明确（X 获 20 赞），并提出与 Opus 5.5 立体模型版进行横向对比
- **缺陷与风险**:
  - 受 Cloudflare 挑战与 Claude Artifact 鉴权 iframe 拦截，离线环境无法提取体素网格生成、碰撞与漫游控制源码
  - 本地试玩触发 /api/frame/36fb07dd-7eed-4060-bea4-f0913c2e9aeb、/api/account?parts=identity、/cdn-cgi/challenge-platform/scripts/jsd/main.js 与 /new 等 6 项 404/ERR_ABORTED 错误

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 blocked_antibot，实测 FPS 为 0、isBlank 为 true、像素变化率 diffPct 仅 2.4%；控制台报 1 条 404 资源加载失败，伴随 6 条本地 API 与 Cloudflare 挑战脚本 404。
- **画面与 HUD**: 01_initial.png 显示纯白背景的 Claude 官方「Page not found」错误页，initialTextSnippet 为 "Page not found Claude can help with many things, but finding this page isn’t one of them. Go back home"，activeTextSnippet 进一步退化为 "Not found"，完全未见体素斗兽场或漫游 HUD。
- **玩法与手感**: 由于本地未能获取到有效的 WebGL 渲染画布、体素地形与角色控制脚本，无法验证走入罗马斗兽场废墟内环的移动手感、碰撞边界及场景探索体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将体素斗兽场源码从 Claude Artifact 导出为独立无鉴权的单页 HTML 或 GitHub Pages 静态托管版本，彻底脱离平台 iframe 门控
  - 清理本地镜像目录中无效的 Cloudflare /cdn-cgi 与平台 SPA 缓存壳文件
- **P1 中期玩法深度与内容扩展**:
  - 独立发布后补充第一人称 WASD/触控摇杆漫游与视角预设（俯瞰全景 / 废墟内环 / 看台走廊），提供清晰的交互提示
- **P2 长期架构与生态演进**:
  - 引入体素合并或实例化渲染（InstancedMesh）与空间八叉树碰撞检测，并增加历史复原与残垣废墟一键切换对比功能

---

<a id="game-dafeiyu-live3d-an-interactive-undersea-character"></a>
### Dafeiyu Live3D — an interactive undersea character (`dafeiyu-live3d-an-interactive-undersea-character`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=0.44%, Console Errors=0, Local 404=0
- **静态规模**: 58 文件, 4014.0 KB, 4,396 行
- **一句话总评**: Tripo 3D 结合多段弹簧骨物理与语音唇形交互的海底角色乐园，互动维度极丰富。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/dafeiyu-live3d-an-interactive-undersea-character/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/dafeiyu-live3d-an-interactive-undersea-character/02_active.png)

**1. 代码评审**
- **架构与实现**: 多文件工程共 58 个资源（总计 4.11 MB），核心 app.js（908.9 KB）将 Three.js r187 与业务交互逻辑（第 4246 行约 72.8 KB）统一打包，配合 assets/models/*.glb、assets/audio/*.mp3 与换装 .webp 贴图。系统架构围绕骨骼动画混合器 Qd（结合程序化关键帧 Dn/Ut 与 Tripo 文生动作 GLB 剪辑，内置 ux() 上臂防穿模胶囊碰撞）、弹簧骨链物理 tf（WT 配置 hair/tail/fin/ahoge 四类链条按 1/60 步长积分）、眼部与头颈跟随 mE()（Ze.look()）、精细部位射线拾取 pf()、道具交互（x0/aE 饭团喂食、xx/lE 沙滩球、u0/hE 鲸鱼/金鱼伴游）、粒子精灵系统 rf 以及基于 Web Audio API 的语音/合成声效引擎 sf（含 AnalyserNode 驱动嘴型 Ze.talk）构建。
- **代码亮点**:
  - 交互颗粒度极细：pf() 结合顶点 _part 与 skinIndex 区分摸头、戳脸、拽尾巴、拔呆毛、拉头发、挠肚子等区域，触发对应表情、语音、粒子与 dfy_love 好感度成长
  - 物理与防穿模打磨扎实：tf 类实现了带重力、风场与鼠标拖拽抓取的弹簧骨链，ux() 对上臂与头部包围椭球体执行实时防穿模纠正
- **缺陷与风险**:
  - 开屏音频解锁门 #loader（#btnStart「点我进入（会有声音）」）会完全遮挡 3D 主舞台，若未精准点击该按钮则无法直接进入场景画面；且 Go = !1 关闭了成年版/Q版切换按钮 #btnChar
  - app.js 将完整的 Three.js 库源码与单行压缩后的 72.8 KB 业务代码混编在同一文件中，缺乏独立音效静音按钮（#btnMusic 仅控制背景音乐），且未见完善的移动端触控反馈提示与全套独立单元测试结构

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 playable，实测帧率稳定在 61 FPS，Console Error、Page Error 与本地 404 均为 0，资源加载与生命周期表现干净。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均呈现深浅渐变的蔚蓝海底背景与居中的白底加载卡片（「大肥鱼 Live3D 乐园」、进度条与黄色「点我进入（会有声音）」按钮）。尽管后台交互文本已触发「哈哈哈，太好笑了吧！」气泡，但自动化试玩未能点消 #loader 遮罩导致界面 diffPct 仅 0.44%；从 index.html 与代码结构可见主舞台配备了底部提示条、右上角圆形工具栏与右侧 4 页签互动面板。
- **玩法与手感**: 具备极高的桌面宠物/虚拟角色伴侣娱乐性：除了眼睛与头部实时追踪光标（含快速划动触发头晕 dizzy 彩蛋），还支持拖拽饭团逗弄喂食、抛掷沙滩球砸头、换装切换贴图及拍照导出，配合语音播放实时驱动口型与 BGM 闪避压低（setTargetAtTime），互动正反馈非常充足。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 优化开屏门控逻辑：允许点击页面任意区域或提供 URL 参数/静音预览直接进入 3D 主舞台，避免自动化测试或无声浏览用户被加载卡阻拦
  - 拆分 app.js 中的 Three.js 底层库与业务模块源码，并增设全局主音量静音开关（同时覆盖语音与 SFX）
- **P1 中期玩法深度与内容扩展**:
  - 在生产环境开放成年版/Q版双模型切换入口（#btnChar），优化换装贴图预加载与移动端窄屏下的底部交互面板排版
- **P2 长期架构与生态演进**:
  - 开放自定义 VRM/GLB 模型与贴图导入工作流，并引入基于麦克风输入或大模型对话的实时语义回应机制

---

<a id="game-hx-6-hexapod-three-worlds"></a>
### HX-6 Hexapod, Three Worlds (`hx-6-hexapod-three-worlds`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=50, 像素变化=45.02%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 46.1 KB, 298 行
- **一句话总评**: 297 行单文件实现解析逆运动学、静力载荷求解与三星球地形自适应的硬核六足仿真。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hx-6-hexapod-three-worlds/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hx-6-hexapod-three-worlds/02_active.png)

**1. 代码评审**
- **架构与实现**: 纯单文件 index.html（47.1 KB，297 行，无压缩）基于 Three.js 0.160.0 构建。渲染管线集成 EffectComposer、GTAOPass、UnrealBloomPass、OutputPass 与 RoomEnvironment 环境反射。核心算法涵盖：三自由度解析逆运动学 ik(L, P)（coxa/femur/tibia 关节解算）、支持 tripod/ripple/wave 的多步态控制器 step(dt)（含邻腿互锁防撞 NB、可达限位 L.reach>0.965 与越障抬脚弧 CLR=0.11）、实时 3×3 法方程静力分配求解器 metrics() 与单调链凸包稳定裕度计算 hull()/margin()，以及支持 lab/mars/moon/europa 平滑渐变混合的程序化地形 terr()、岩石实例化渲染 rocks 与 180 个足迹环 prints。
- **代码亮点**:
  - 极致的单文件工程密度与代码可读性：297 行内严谨完成了真正的足式机器人运动学、步态状态机、静力学接触力分配与支撑多边形实时几何计算
  - 视觉与信息呈现高度统一：支持 X-RAY 透视机身内部电池组/主控板、24 秒导演巡航 TOUR 模式，以及 Canvas 2D 绘制的高精度实时工程遥测卡片
- **缺陷与风险**:
  - hud() 中的 6 张核心遥测面板硬编码门槛为 full = LW>=1500 && LH>=820，导致笔记本小屏或移动端完全隐藏支撑多边形与足端载荷面板
  - 星球切换插值期间（S.wk < 1）每帧置 terrDirty=true 重建 257×257 CPU 地形网格与法线，叠加 16 采样 GTAOPass 使实测帧率降至 50 FPS；且完全缺失 Web Audio 机械音效与 visibilitychange 后台暂停

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 playable，实测帧率 50 FPS、像素变化率 diffPct 达 45.02%，Console Error、Page Error 与本地 404 均为 0。
- **画面与 HUD**: 01_initial.png 与 02_active.png 展现出极高的工业级科研美学：居中高细节白棕配色六足机器人行走于火星碎石沙丘之上，左右两侧 6 张圆角白色遥测卡片（01 WORLD、02 FOOTFALL、03 LEG LOADS、04 SUPPORT POLYGON、05 ATTITUDE、06 TERRAIN AHEAD）排版克制精准，支持多边形与重心十字一目了然。02_active.png 中调整 SPEED 至 0.30 与 TURN 至 -10°/s 后，姿态与稳定裕度（+0.265 m 变为 +0.277 m）及足端力实时响应，唯一小瑕疵是底部左右角的纯文本大字标题在深色石块阴影下衬底对比度略弱。
- **玩法与手感**: 具备极佳的工程玩具操控感：玩家既可通过底部胶囊控制栏切换四个世界重力环境、三种步态、速度/转向/机身高度滑块与机位预设（HERO/SIDE/TOP/LEG），也支持鼠标拖拽环绕观察和 WASD/方向键实时驾驶，步态随地形起伏自适应落脚非常自然。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 优化 hud() 响应式缩放逻辑，移除 1500×820 强制隐藏阈值，改为紧凑/可折叠遥测模式以适配 1280px 及移动端屏幕
  - 为底部左右角大字号状态文字增加微弱半透明底衬或边缘遮罩提升对比度，并补充 visibilitychange 后台暂停与 GTAO 开关选项以冲刺满帧 60 FPS
- **P1 中期玩法深度与内容扩展**:
  - 增加 Web Audio API 程序化舵机伺服音与不同地表（沙尘、月壤、冰裂）触地音效，并将星球切换地形重算改为分片或 GPU 顶点混合
- **P2 长期架构与生态演进**:
  - 引入更真实的三维力矩/摩擦力锥约束与大坡度翻车失稳物理判定，以及交互式目标点自主路径规划

---

<a id="game-one-way-trip-to-a-black-hole"></a>
### One-way Trip to a Black Hole (`one-way-trip-to-a-black-hole`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: WebGL2, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7 · 视听 8.5 · 手感 8 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=51.11%, Console Errors=1, Local 404=2
- **静态规模**: 22 文件, 1877.5 KB, 1,083 行 (含压缩/打包 JS)
- **一句话总评**: 以黑洞引力透镜与 WebGL2 粒子吞噬重构个人官网，视效精湛但整体仍偏滚动叙事展示。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/one-way-trip-to-a-black-hole/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/one-way-trip-to-a-black-hole/02_active.png)

**1. 代码评审**
- **架构与实现**: 多文件站点共 22 个文件（1.92 MB），核心交互与图形管线集中在 main.js（859 行，实际结构清晰可读）。整站由单一 ticks 循环驱动三层视觉引擎：1）Canvas 2D 引力透镜星空背景 sky，按点透镜公式实现光标及黑洞周围星光弯曲与高速红蓝微色散拖尾；2）全屏 WebGL1 片段着色器 scene，基于昼夜云图贴图（earth-day.jpg/earth-night.jpg/earth-clouds.jpg）完成地球大气散射与日出耀斑渲染，并在终章绘制带相对论多普勒色偏与爱因斯坦环的黑洞吸积盘 disk(q)；3）WebGL2 Transform Feedback GPU 粒子系统 swarm（桌面端 110,000 粒子），将访客输入文字从输入框吸入事件视界并导出 1200×630 任务纪念卡。同时集成离屏行星渲染器与中英双语平滑滚屏分页。
- **代码亮点**:
  - 手写着色器与 GPU 粒子功底扎实：无需臃肿外部引擎即实现了高质量 Ray-Sphere 地球、相对论黑洞吸积盘及 11 万级 Transform Feedback 文字吞噬
  - 性能降级意识良好：内置帧耗时监控自动阶梯下调分辨率 quality、深空阶段自动清屏早退，并完整支持 prefers-reduced-motion 无障碍降级
- **缺陷与风险**:
  - 本地镜像中残留了原站 Cloudflare 探测脚本引用，导致试玩时控制台出现 /cdn-cgi/challenge-platform/scripts/jsd/main.js 404 告警
  - 页面同时创建了 sky、scene（WebGL1）、pg（WebGL1 行星离屏）与 swarm（WebGL2）多个绘图上下文，且均未注册 webglcontextlost 恢复与显式 dispose 释放；前中段仍以个人业务文案浏览为主，缺少 visibilitychange 后台暂停

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 playable_with_warnings，实测 61 FPS 流畅运行，像素变化率 diffPct 达 51.11%，无 JS 运行时报错（pageErrors 为 0），仅存在 1 条 Cloudflare challenge 脚本 404 控制台警告。
- **画面与 HUD**: 极简太空暗黑美学与中英排版极具质感：01_initial.png 中地球晨昏线、城市夜灯与日出眩光层次分明，左下角遥测 HUD（「任务 · ZK-135642 / 01 / 地球 / 高度 0 km」）沉浸感极强；02_active.png 滚屏点火升空至 256 km 后呈现航天飞机助推器分离画面，但左下角「关于我 ↗」描边按钮与「任务 · ZK-135642」半透明 HUD 文字发生重叠，且顶部「向下滚动，点火升空 ↓」贴近主导航栏下方尚未完全隐去。
- **玩法与手感**: 定位为创意叙事个人官网而非传统游戏，滚轮阻尼分页（hop/glide）配合航天遥测播报营造了很好的“点火升空—深空巡航—坠入黑洞”节奏；终章将用户输入想法吸入黑洞并生成分享图的设计记忆点突出，但在抵达黑洞前交互维度相对有限。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 清理 index.html 中的 Cloudflare /cdn-cgi/challenge-platform 注入脚本消除本地 404 控制台报错
  - 调整第 2 阶段（天际线）左下角遥测 HUD 与「关于我 ↗」按钮的布局间距，并在开始滚动后即时淡出底部滚动提示避免贴顶遮挡
- **P1 中期玩法深度与内容扩展**:
  - 为 WebGL1/WebGL2 画布补充 webglcontextlost 容错恢复与 visibilitychange 后台节流，并在主舞台左下/右下醒目化声音开关反馈
- **P2 长期架构与生态演进**:
  - 在中段深空服务卡片巡航阶段增加更多飞船姿态微操或可点击行星探索彩蛋，进一步弥合“展示网站”与“互动体验”的边界

---

<a id="game-red-wing-private-jet"></a>
### Red Wing private jet (`red-wing-private-jet`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 8.5 · 手感 8 · 代码 7）
- **实测遥测**: FPS=61, 像素变化=99.97%, Console Errors=1, Local 404=2
- **静态规模**: 43 文件, 9978.6 KB, 11,436 行
- **一句话总评**: 全程序化建造私人飞机内外舱与透视管线的商业级 3D 工程，受限于缺失视频 404。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/red-wing-private-jet/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/red-wing-private-jet/02_active.png)

**1. 代码评审**
- **架构与实现**: 多文件大型展示项目共 43 个文件（10.2 MB），主文件 index.html 长达 6383 行（556 KB，另有 warp-day.js、globe-redwing.html 等模块）。核心基于 Three.js 全程序化构建公务机几何结构：涵盖 fuselageTexture/finTexture 程序化涂装纹理、襟翼/副翼联动 poseSurfaces()、起落架收放 poseGear()、可点击放下的两段式伸缩舷梯与舱门 setDoor()、机舱内景（club seats 实例化座椅、休息区 xLounge、屏幕 xTv、卧室 xState、洗手间 xLav）以及 X-Ray 透视管线着色器（jetShader、ghost、flow）+ UnrealBloomPass 后处理与 captureCabinEnv 室内外环境探针切换，并附带 Web Audio API 合成布朗噪声气流与引擎音 sound()/tickSound()。
- **代码亮点**:
  - 零外部 3D 模型依赖却实现了惊人的机舱内外细节精度：从机翼剖面到舷梯扶手、胡桃木壁板与机舱内部光影探针切换全部由代码精确建模
  - 工业级动效与交互细节丰富：登机牌锯齿撕裂预加载动画 __rwTear、机舱内平滑过道漫游插值以及实时模拟客舱气压/引擎声效
- **缺陷与风险**:
  - 本地镜像缺失 redwing-hero-scrub-1080.mp4（及移动/4K 版视频文件），导致主视觉视频加载触发 404 控制台报错并退化为静态海报
  - index.html 单文件膨胀至 6383 行且堆叠了十余个独立补丁式 <script>（含 v16–v37 及 patch_board.py 痕迹），同时常驻 4–5 个并行 requestAnimationFrame 轮询；第 4346 行 wheel 监听首行直接 return; 屏蔽了滚轮缩放，且 EXPLORE 模式在默认着陆页中需滚至停机坪段落方才解锁

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 playable_with_warnings，实测维持 61 FPS、像素变化率 diffPct 高达 99.97%，无 JS 运行时异常，仅因缺失 /games/red-wing-private-jet/redwing-hero-scrub-1080.mp4 产生 1 条 404 控制台错误。
- **画面与 HUD**: 01_initial.png 呈现出极富创意的 YUL→NCE 登机牌预加载画面，锯齿撕裂边缘与百分比进度极具品牌高级感；02_active.png 进入撕票后的云海正面机头视图，顶部导航栏（「Red Wing / Aircraft / Routes / Cabin / Ownership / Book」）清晰利落，但因缺失滚动视频仅显示静态海报，且左下角白色字幕因裁切或入场位移显示为残缺的 "ur own jet. / ur own time."（首字母 Yo 被截断）。
- **玩法与手感**: 全站融合了豪华航空品牌官网与 3D 登机漫游体验：用户滚动至停机坪段落后可绕机观察、点击舱门放下舷梯步入机舱逐一穿梭于会客厅、卧室与洗手间，搭配 Web Audio 氛围声场极具代入感；但在未进入探索段落前交互以长页面滚动驱动为主，直达探索的入口略显隐蔽。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补齐 redwing-hero-scrub-1080.mp4 视频资源或增加加载失败时的静态海报优雅降级（避免直接向 <video>.src 赋失效路径触发 404）
  - 修复 02_active.png 首屏左下角 .hero-caps 标题左侧裁切显示问题，并排查第 4346 行 wheel 监听器的死代码 return;
- **P1 中期玩法深度与内容扩展**:
  - 将 6383 行 index.html 拆分为模块化 ES Modules，合并多余的全局 rAF 循环并添加 visibilitychange 后台暂停
  - 在首屏导航栏或浮动控件中提供“直接步入 3D 停机坪探索”的快捷按钮，缩短核心 3D 漫游触达路径
- **P2 长期架构与生态演进**:
  - 为手机端提供贴图分辨率分级加载与 3D 机舱内部开关门/灯光调节等更深入的互动功能

---

<a id="game-da-vinci-s-living-codex"></a>
### Da Vinci's Living Codex (`da-vinci-s-living-codex`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=26, 像素变化=27.85%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 150.0 KB, 255 行 (含压缩/打包 JS)
- **一句话总评**: 零外部素材纯代码打造达·芬奇手稿活态机械工坊，美术与声学工艺双绝。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/da-vinci-s-living-codex/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/da-vinci-s-living-codex/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 index.html（150.0 KB，打包压缩态，基于 Three.js 0.170.0 与 LineSegments2）做到零外部 3D 模型、零图片纹理、零音频文件全程序化生成。渲染层通过全屏自定义 GLSL 片段着色器实时生成木质桌面与手工羊皮纸纹理（含 fbm 纤维、水渍晕圈、墨滴飞溅 spatter、折痕与纸背透字），并通过 uSplitX 分界线实时将 3D 机械装置剖分为左侧「羽毛笔实时手绘墨线与交叉排线 uHatch」与右侧「胡桃木、亚麻布与黄铜实体材质」。交互层涵盖扑翼机（I Ornithopter）、自动车（II Self-Propelled Cart）、空气螺旋桨（III Aerial Screw）等多件机械，支持黄铜曲柄摇动传动、刻度尺滑块零件爆炸拆解（Explode）及悬停考据气泡、黄铜放大镜（mirror）实时翻转解码达·芬奇镜像反写笔记。音频层内置 Paul Kellet 粉红噪声发生器与 DynamicsCompressor，纯 Web Audio API 实时合成羽毛笔沙沙声 quill、木块碰撞 thud/clack、棘轮 ratchet、齿轮咬合 tooth、木纹吱呀 creak、黄铜共鸣 brass 与翻页声 page。
- **代码亮点**:
  - 创意工程与历史考据的巅峰融合：墨线草图/木制实体动态分界与反向意大利语镜像放大镜机制，将交互机制本身做成了叙事隐喻
  - 纯代码过程式声学与材质系统极度克制而逼真，150 KB 单文件即实现媲美博物馆交互展项的视听质感
- **缺陷与风险**:
  - 实测运行帧率偏低（26 FPS），全屏多倍 fbm 纸张/桌面片元着色器每帧实时重算叠加 LineSegments2 宽线渲染带来了较高的 GPU 填充率开销
  - 静态分析显示缺少 delta time 上限钳制（hasDeltaClamp: false）与后台失焦暂停（hasVisibilityPause: false）；且 Three.js 与字体强依赖外部 CDN（jsDelivr/Google Fonts），离线弱网会触发 9 秒加载超时提示

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 playable，实测帧率 26 FPS、像素变化率 diffPct 为 27.85%，Console Error、Page Error 与本地 404 均为 0。
- **画面与 HUD**: 01_initial.png 与 02_active.png 视觉完成度堪称标杆：顶部 4 枚古典书签（I ORNITHOPTER 至 IV WHAT NEXT?）、中央波浪状墨线/实木分割手柄（← ink | timber →）、右上角正在将反写手稿实时还原为清晰英文 "by mathematics" 的黄铜放大镜、左下角手摇曲柄与右下角黄铜拆解标尺浑然一体。02_active.png 中滑开拆解标尺并悬停零部件后，精确弹出「FOOT TREADLE」脚踏板高清墨线剖析与考据文字，排版犹如实体珍本画册。
- **玩法与手感**: 把玩感极强：摇动曲柄时机械连杆严格遵循运动学传动（同时触发棘轮与木结构声效），拖拽拆解标尺可逐层拉出数十个构件并点击查看达·芬奇原典设计原理，拖动放大镜阅读镜像手写笔记更是充满探索发现的惊喜。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将静态的羊皮纸肌理、水渍与木桌背景着色器烘焙为按视口尺寸缓存的离屏纹理（仅 resize 或翻页时更新），有望将实测帧率从 26 FPS 提升至 60 FPS
  - 补充帧间隔 dt 上限钳制与 visibilitychange 后台渲染暂停，并在主界面提供更显眼的声音开启引导（当前右上角 Sound: off 默认静音）
- **P1 中期玩法深度与内容扩展**:
  - 优化移动端单指旋转、双指缩放与底部黄铜曲柄/拆解尺的触控命中热区，避免窄屏下 UI 元素的挤压
- **P2 长期架构与生态演进**:
  - 在「IV What Next?」之后继续扩展投石机、装甲车、水车等更多《大西洋古抄本》机械装置，并提供开源可读的模块源码与离线打包版

---

<a id="game-belt-stress-test"></a>
### Belt Stress Test (`belt-stress-test`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: External Artifact (Gated)
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=2, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受 Claude 反爬、鉴权与 CSP 阻断，本地无法运行小行星带压测。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/belt-stress-test/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/belt-stress-test/02_active.png)

**1. 代码评审**
- **架构与实现**: 原作品托管于 claude.ai/artifact/FETrKoitcqxPQjbQvZd79C，无公开源代码仓库（sourceRepoUrl 为 null）。本地镜像仅包含 10 个总计 1,190,470 字节的平台外壳与防爬页面文件，staticAnalysis 报告有效游戏代码 fileCount 为 0，无法观测其声称的约 20,000 颗环绕小行星实例化渲染与动态掉帧压测算法。
- **代码亮点**:
  - 清单如实记录了 External Artifact (Gated) 标签与 blocked_antibot 状态，准确暴露了平台门控与 CSP 限制
  - “持续添加小行星直至设备跌破 30 FPS”的 GPU 实例化压力测试概念简洁明了，契合浏览器 3D 性能基准测试场景
- **缺陷与风险**:
  - 受 Cloudflare 挑战、SPA 登录门控以及 claudeusercontent.com 的 CSP frame-ancestors 策略多重限制，本地无法获取或内嵌运行任何 3D 源码
  - 试玩期间控制台触发 404 及 CSP 违规报错，并伴随 /api/frame/7341284b-e003-4c91-9fb5-77fbbec57f33、/api/account?parts=identity、/cdn-cgi/challenge-platform/scripts/jsd/main.js 与 /new 等 6 项失败请求

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 blocked_antibot，实测 FPS 为 0、isBlank 为 true、像素变化率 diffPct 仅 2.39%；控制台报资源 404 与 CSP frame-ancestors 拦截错误，另有 6 条本地请求 404/ERR_ABORTED。
- **画面与 HUD**: 01_initial.png 为白底居中显示 Claude 标志与「Page not found」提示的平台拦截页，02_active.png 退化为纯文本 "Not found"，完全未见任何小行星带画面或实时 FPS / 岩石计数监控 HUD。
- **玩法与手感**: 由于压测脚本与 WebGL 画布均未成功加载，本地无法测试 2 万颗小行星环绕帧率、自动增量压测曲线以及相机缩放交互。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将小行星带压测源码从 Claude Artifact 迁移至独立无鉴权静态页面（如 GitHub Pages 或 Vercel）托管，绕开 frame-ancestors 与 Cloudflare 门控
  - 清除本地缓存目录中残留的 /cdn-cgi 与 SPA 认证外壳文件
- **P1 中期玩法深度与内容扩展**:
  - 独立化后为压测工具补充实时帧率折线图、Draw Call / 三角面数统计面板以及目标帧率阈值切换（30 / 60 / 120 FPS）
- **P2 长期架构与生态演进**:
  - 扩展 InstancedMesh 与 WebGPU Compute Shader 同屏渲染对比模式，并提供一键导出设备图形基准评分报告功能

---

<a id="game-a-hamlet-on-a-giant-snail"></a>
### A Hamlet on a Giant Snail (`a-hamlet-on-a-giant-snail`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: WebGL2, HTML5
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=2, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受限于 Claude Artifact 反爬与鉴权隔离，本地未能镜像源码与运行，实测呈现空白报错页。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/a-hamlet-on-a-giant-snail/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/a-hamlet-on-a-giant-snail/02_active.png)

**1. 代码评审**
- **架构与实现**: 原作品托管于 claude.ai/artifact 沙箱，标称无第三方库手写 WebGL2 实现约 5500 棵树与昼夜循环；但本地抓包镜像（10 个文件、约 1.22 MB）仅捕获了宿主平台的 SPA 错误外壳，data/code-digests/a-hamlet-on-a-giant-snail.txt 显示无有效本地源码（staticAnalysis.fileCount=0）。
- **代码亮点**:
  - 从目录元信息可见其创作目标明确：纯手写 WebGL2 管线且零外部材质与引擎依赖。
  - 支持携带生成提示词（hasPrompt=true），便于后续复现或重构。
- **缺陷与风险**:
  - 受 Cloudflare 与 claudeusercontent.com 的 CSP frame-ancestors 策略隔离，无法离线镜像真实 HTML/GLSL 源码。
  - 本地测试触发 6 个 404 请求（含 /api/frame/*、/api/account、/cdn-cgi/challenge-platform/* 与 /new）及控制台 CSP 报错，完全无法执行。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 blocked_antibot，实测 0 FPS，isBlank 为 true，pixelDiffPct 仅 2.39%；伴随两条控制台错误与 6 个本地 404，核心 WebGL2 场景未能加载。
- **画面与 HUD**: 查看 01_initial.png 可见居中的 Claude“Page not found”提示页与“Go back home”按钮；02_active.png 仅剩左上角纯文本“Not found”，未见任何 3D 蜗牛村庄或 HUD。
- **玩法与手感**: 因运行环境受阻，昼夜循环、相机漫游与场景渲染均无法触达，实际可玩性与交互反馈为零。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 从原作者或原始对话导出独立单文件 HTML（剥离 claude.ai iframe 壳）并托管至 GitHub Pages 或本地目录。
  - 重新运行本地 Chrome 试玩管道，补采真实 WebGL2 帧率、着色器编译耗时与交互截图。
- **P1 中期玩法深度与内容扩展**:
  - 若源码依赖特定浏览器扩展或未钳制 DPR，补齐 devicePixelRatio 上限（如 <=2）与 requestAnimationFrame delta 钳制。
  - 为 3D 漫游补充操作提示 HUD 与昼夜时间轴滑块，提升探索直观度。
- **P2 长期架构与生态演进**:
  - 将手写 WebGL2 实例化树木（instancing）与天空盒着色器沉淀为可复用的零依赖迷你引擎模板。
  - 增加移动端触控双指缩放与虚拟摇杆支持，适配跨端浏览。

---

<a id="game-wooden-pagoda-transformation"></a>
### Wooden Pagoda Transformation (`wooden-pagoda-transformation`)

- **分类**: world3d | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: HTML5, Web Audio API
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 3 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=2, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受 Claude Artifact 鉴权门控阻断无法离线运行，本地仅捕获 404 报错页面，核心变身与音频体验不可见。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/wooden-pagoda-transformation/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/wooden-pagoda-transformation/02_active.png)

**1. 代码评审**
- **架构与实现**: 作品托管于 claude.ai/artifact，介绍称以 3357 个构件组装五层木塔并变身为斗笠女侠，且配乐由代码实时合成；然而镜像阶段被 Cloudflare 与跨域 iframe 鉴权拦截，code-digest 确认本地无可用源码（staticAnalysis.fileCount=0）。
- **代码亮点**:
  - 概念设定具备鲜明的程序化造型与实时音频合成（代码现算配乐）结合特色。
  - 保留了原始提示词标记（hasPrompt=true），具备重新生成与迁移的基础条件。
- **缺陷与风险**:
  - 依赖 claudeusercontent.com 私有帧接口（/api/frame/*），离线环境下无法加载核心脚本与 3D 构件逻辑。
  - 本地回放产生 CSP frame-ancestors 违规错误与 6 处 404 请求，静态分析无法提取任何引擎或生命周期指标。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 blocked_antibot，实测帧率 0 FPS，isBlank 为 true，pixelDiffPct 为 2.39%；本地服务返回 6 个 404 及两条控制台错误，应用未启动。
- **画面与 HUD**: 01_initial.png 显示标准的 Claude“Page not found”错误界面，02_active.png 为白底黑字“Not found”；既无木塔三维造型，也无拖拽或点击变身界面。
- **玩法与手感**: 由于被反爬与登录帧门控阻断，拖拽视角、点击触发 3357 构件重组变身以及程序化配乐均无法实测体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 Artifact 内容迁移为无鉴权依赖的独立静态 HTML 文件，彻底移除对 /api/frame 与 /cdn-cgi 的请求。
  - 补齐本地镜像后重新校验 Web Audio 解锁（首次点击触发 AudioContext.resume）与动画性能。
- **P1 中期玩法深度与内容扩展**:
  - 针对 3357 个构件的变形过渡，检查是否采用 InstancedMesh 或合并几何体以降低 Draw Call 压力。
  - 在画面角落补充“拖拽旋转 / 点击变身 / 静音开关”轻量 HUD 引导。
- **P2 长期架构与生态演进**:
  - 开放变形阶段进度条与视角预设（塔形态/剑客形态特写），增强展示与传播性。
  - 增加 WebGL 上下文丢失恢复与 reduced-motion 降级过渡方案。

---

<a id="game-francis-turbine-explorer"></a>
### Francis Turbine Explorer (`francis-turbine-explorer`)

- **分类**: world3d, explore | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, React, React Three Fiber, GSAP, WebGL2
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=47.99%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 1178.7 KB, 4,097 行
- **一句话总评**: 博物馆级 3D 混流式水轮机交互展台，剖切、爆炸视图、水流粒子与物理发电计算器打磨极精良。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/francis-turbine-explorer/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/francis-turbine-explorer/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 Vite 产物（index.html 约 1.18 MB、4096 行），集成 React、React Three Fiber（R3F）、Drei、Zustand 与 GSAP。核心场景（v9/d9）启用了 localClippingEnabled 与 2048px 阴影贴图；水流系统（a9）使用自定义着色器 Points 与环形历史缓冲区 LineSegments 轨迹线，首帧预热 260 步；发电计算器（EE）精确建模 P = ρ × g × Q × H_net × η（ρ=1000, g=9.81, η=0.90），支持英法双语字典切换。
- **代码亮点**:
  - 三维交互细节极佳：U2 射线拾取会跳过半透明/被剖切区域（x<0 且 z>0），避免选中不可见外壳；相机焦点切换采用 GSAP 1.7s 四元数球面插值（SLERP）。
  - 性能与资源管理扎实：Canvas 限制 dpr={[1, 1.75]}，d9/a9 内部分别做了 0.25s 与 0.05s 的帧间隔钳制，支持 prefers-reduced-motion 与键盘 Escape/方向键导航。
- **缺陷与风险**:
  - 虽静态扫描命中 Web Audio API，但源码核查确认仅来自 Three.js 内置 AudioContext/AudioListener 类，应用层并未编写水声或机组运转音效。
  - HTML 头部仍引用外部 Google Fonts（Instrument Serif / Inter），且代码内残留 Drei CDN HDRI 常量字符串（所幸实际 <Environment> 使用了本地程序化 Lightformer，离线未报错）。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 playable，实测稳定 61 FPS，pixelDiffPct 达 47.99%，nonBlankPct 100%，零 Console/Page Error 与零本地 404，核心展台开箱即用。
- **画面与 HUD**: 01_initial.png 展示深炭灰（#111315）工业美学界面，左侧衬线大标题“The Power of Water”搭配右侧全 3D 水轮机与青色发光流线粒子；02_active.png 切换至 Explore 模式后，左侧浮动面板清晰呈现视角预设、Cutaway/X-ray/Exploded/Water flow/Labels 开关及选中部件“Tailrace”的科普卡片，信息层级克制且可读性极强。
- **玩法与手感**: 具备“Guided tour（分步导览+4题交互测验）— Explore（自由剖切拆解与部件拾取）— Control the power（导叶开度与净水头双滑块实时演算功率与损耗条）”完整三段式体验，镜头阻尼跟手、水流流速随导叶开度实时响应，完成度极高。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 Google Fonts 字体文件本地化或提供完整系统衬线降级栈，消除离线环境下 manifest 的外部资产告警。
  - 在 Exploded 爆炸视图开启时保留更柔和的水流参考线或标注提示，避免水粒子淡出后略显空旷。
- **P1 中期玩法深度与内容扩展**:
  - 基于 Web Audio API 补充随导叶开度与流量变化的水流湍动声与发电机低频嗡鸣，并提供静音开关。
  - 在 Control 模式中增加典型水电站工况预设（如满发、低水头、空载同步）及效率曲线图。
- **P2 长期架构与生态演进**:
  - 扩展为水电工程系列展台，对比混流式（Francis）、轴流式（Kaplan）与冲击式（Pelton）水轮机的适用水头与结构差异。
  - 支持 URL 参数直达特定教学章节或部件视角，便于课堂教学与科普嵌入。

---
