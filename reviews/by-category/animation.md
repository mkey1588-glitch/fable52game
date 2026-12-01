# Animation & Film (程序化动画与短片) 分类专题评审与迭代报告（共 21 款）

- **平均分**: 综合 6.19 / 玩法 5.52 / 视听 6.43 / 手感 5.81 / 代码 6.79

| # | 游戏 | 综合 | 运行状态 | 一句话总评 |
| ---: | --- | ---: | --- | --- |
| 1 | [Crimson Loong](#game-crimson-loong) | **8.5** | `playable` | 零外部素材纯代码 Three.js 巨龙短片，渲染与合成水准极高，唯冷启动较重。 |
| 2 | [Cat Garden: a botanical garden through a cat's eyes](#game-cat-garden-a-botanical-garden-through-a-cat) | **6.5** | `source_only_unbuilt` | 自研 Metal 路径追踪与 NumPy 拟音的猫眼植物园短片源码，硬核但未构建。 |
| 3 | [Robovac POV: a lifelike film from a robot vacuum's view](#game-robovac-pov-a-lifelike-film-from-a-robot) | **6.5** | `source_only_unbuilt` | 硬件光追与 240 Hz 动力学的扫地机视角短片源码，拟真度高但缺 Web 构建。 |
| 4 | [Shred Kit paper-shred template](#game-shred-kit-paper-shred-template) | **6.5** | `source_only_unbuilt` | 专为 AI 协同打造的 Blender 碎纸动画模板，工程化出色但依赖本地离线渲染。 |
| 5 | [The Pelican, Tired of the Road](#game-the-pelican-tired-of-the-road) | **8.5** | `playable` | 零素材纯 Canvas 2D 水粉风 60 秒短片，音画同源同步，62 fps 极佳表现。 |
| 6 | [Mechanical Moon](#game-mechanical-moon) | **6** | `source_only_unbuilt` | Blender EEVEE 程序化机械月球短片源码，创意壮观但含硬编码与缺失素材。 |
| 7 | [Castle Cinematic](#game-castle-cinematic) | **6** | `source_only_unbuilt` | 约九千行 Python 构建的 Blender 5.2 哥特古堡 4K 短片工程，架构模块化但属未构建离线脚本无法在浏览器试玩。 |
| 8 | [Momotaro — an anime-style short without video generation](#game-momotaro-an-anime-style-short-without-video-generation) | **2.5** | `blocked_antibot` | 受 claude.ai 反爬与鉴权门控阻断，本地无有效源码镜像且试玩仅见 404 错误页，无法实际体验。 |
| 9 | [One Sweep](#game-one-sweep) | **3.5** | `playable_with_warnings` | 本地镜像缺失 index.html 与 src 核心代码导致实测 404 报错无法运行，仅留存音频 DSP 管线与契约文档。 |
| 10 | [Ballpoint](#game-ballpoint) | **5.5** | `source_only_unbuilt` | 硬核微距物理模拟的圆珠笔书写 Blender Cycles 源码，数学建模精细但无音频与网页运行时。 |
| 11 | [Godzilla Nights](#game-godzilla-nights) | **8** | `needs_backend_or_media` | 纯 Canvas 2D 绘制的四联哥斯拉动态海报画廊，光影笔触与分层调度表现出色，仅缺声效且被工具脚本触发误判。 |
| 12 | [Ink Dragon: a drop of ink becomes a dragon](#game-ink-dragon-a-drop-of-ink-becomes-a) | **6** | `source_only_unbuilt` | 基于 Python 拉格朗日墨片与 OpenVDB 体积生成的 Blender 水墨神龙短片管线，算法扎实但属未构建离线源码。 |
| 13 | [The Last Good Pelican](#game-the-last-good-pelican) | **9** | `playable` | 纯手写 Canvas 2D 与 Web Audio 驱动的 60 秒手绘风短片，确定性管线与音画同步达到标杆水准。 |
| 14 | [Dragon of a Thousand Peaks](#game-dragon-of-a-thousand-peaks) | **5.5** | `broken` | 零外部素材纯代码生成的90秒3D双龙斗法短片架构极硬核，但同步重度初始化导致本地加载超时卡死。 |
| 15 | [Koi Pond Keycap](#game-koi-pond-keycap) | **5** | `source_only_unbuilt` | 纯Python驱动Blender Cycles离线渲染的树脂键帽短片项目，非Web运行时且本地镜像缺失核心脚本。 |
| 16 | [Blackout](#game-blackout) | **4** | `playable_with_warnings` | 生产契约与Python音画DSP管线极具工业水准，但本地镜像缺失Web入口与JS源码导致404白屏。 |
| 17 | [Blade Runner 2099 spinner lift-off shot](#game-blade-runner-2099-spinner-lift-off-shot) | **3** | `broken` | 镜像拉取超时（45秒无响应）且原作系Blender/Houdini离线VFX管线，本地完全不可用。 |
| 18 | [Robot Hand on a Spiral Staircase](#game-robot-hand-on-a-spiral-staircase) | **4** | `playable_with_warnings` | WebGPU物理查看器前端代码规范现代，但未构建`.tsx`且缺失monorepo核心物理包导致彻底黑屏。 |
| 19 | [Ryu](#game-ryu) | **9** | `playable` | 完成度极高的76秒WebGL2动画短片标杆：手绘Kuwahara着色、防穿模解算与全合成音画开箱可播。 |
| 20 | [Kagami](#game-kagami) | **8.5** | `playable` | 镜面反射与8扇区Kuwahara着色极其惊艳的84秒日式机甲决斗动画，工作台流畅但实时版暂缺音频。 |
| 21 | [Kumiko Launch Film](#game-kumiko-launch-film) | **8** | `playable` | Astro与Canvas 2D构建的交互演示兼宣传片，61FPS零报错，惟视频藏于浮窗。 |

<a id="game-crimson-loong"></a>
### Crimson Loong (`crimson-loong`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=9, 像素变化=0.3%, Console Errors=0, Local 404=0
- **静态规模**: 44 文件, 12232.7 KB, 24,505 行
- **一句话总评**: 零外部素材纯代码 Three.js 巨龙短片，渲染与合成水准极高，唯冷启动较重。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crimson-loong/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crimson-loong/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目共 44 个文件、24,505 行非压缩源码（约 12.5 MB），src/ 按 00_util.js 至 90_main.js 顺序模块化拆分并由 tools/build.py 内联 Three.js r180 编译为单文件 index.html（1966.4 KB）。88_film.js 以 80 bpm 冻结节拍表 Film.T 与单调三次插值 CAM/LOOK 驱动全片；60_dragon.js 将双龙动画解耦为轨线、游动波、脉冲冲击与瞄准四层纯时间函数，并通过 Seat 空间哈希将红龙盘绕吸附至岩体顶点及 rollLimit 抑制翻转；80_post.js 实现 MSAA HDR、屏幕空间 AO（mAO/mAOBlur）、四级防萤火虫泛光（mDown0/mDown/mUp）、体积光束（mShaft）与 ACES 映射；85_audio.js 在 Web Worker 中合成二胡、笛子、古筝、箫、玻璃琴及双龙声效；90_main.js 实现分阶段异步加载、EXT_disjoint_timer_query_webgl2 动态画质分级（QL 6 档 + tier 植被/阴影减半）与 webglcontextlost 自动恢复。
- **代码亮点**:
  - 严格实现零外部资源单文件离线运行，网格（10_sdf.js/30_rock.js/35_arch.js/40_flora.js）、贴图、体积云及民族器乐配乐全部程序化生成，disposeCount 达 125
  - 画面与音频共享 Film.T 纯函数时间轴，支持任意帧随机渲染、Space 音画同步暂停及基于 GPU 计时器的自适应分辨率降级
- **缺陷与风险**:
  - 启动阶段需执行多帧 Sky.bakeStep(R, 40) 云层烘焙、4096x4096 PCFSoftShadowMap 及 FIRST LIGHT 预热（frame(0) 与 0.62*DUR），在无头软件 WebGL 或低端显卡上加载耗时极长
  - 缺少移动端触控视角偏移支持（hasTouchSupport 为 false），且静态检测因内联 Three.js r180 字符串出现 hasWebSocket 与 Map API 误报

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 playable，零 consoleErrors、零 pageErrors、零 local404s。受限于启动阶段高负载程序化世界构建与 4K 阴影/体积云烘焙，短时自动化试玩窗口录得 fps 为 9、pixelDiffPct 为 0.3%、nonBlankPct 为 69.49%。
- **画面与 HUD**: 实测截图 01_initial.png 与 02_active.png 均捕获于精美的深绯红暗调加载屏（#ld）：居中发光红色书法体“赤龍”与“CRIMSON LOONG”，下方 1px 金色进度条伴随“GROWING MAPLES AND PINES”（约 50%）推进至“FIRST LIGHT”（约 100%）。画面排版克制雅致，但自动化试玩结束时刚完成首光预热，正片 3D 峡谷尚未淡入显示。
- **玩法与手感**: 交互定位为可微调视角的实时 3D 电影：支持指针微偏机位（pointermove）、Space 音画同步暂停恢复以及点击/M 键开启与静音 Web Worker 合成配乐；若硬件支持 WebGL 2 浮点渲染目标（RGBA16F），可完整呈现从红龙盘峰、白龙破云到双龙争珠的 90 秒连贯镜头语言。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为冷启动增加“快速/轻量模式”预设（如初始使用 2048 阴影贴图、减半 Sky.bakeStep 采样步数），缩短首帧淡入等待时间
  - 在加载进度卡顿超过阈值时允许自动降级 tier=1，改善低端集显与无头环境的首屏表现
- **P1 中期玩法深度与内容扩展**:
  - 增加底部可隐藏的播放控制条（进度拖拽、90 秒关键节拍章节跳转如 OMEN/CLASH1/BEAM/FINALE）
  - 补全触摸屏拖拽微调视角与双指缩放控制，完善移动端体验
- **P2 长期架构与生态演进**:
  - 探索利用 WebGPU Compute Shader 加速体积云烘焙与龙鳞/流体粒子实时模拟
  - 将 10_sdf.js、60_dragon.js 与 85_audio.js 的时间轴编排抽离为可复用的 WebGL 实时短片引擎

---

<a id="game-cat-garden-a-botanical-garden-through-a-cat"></a>
### Cat Garden: a botanical garden through a cat's eyes (`cat-garden-a-botanical-garden-through-a-cat`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: C++, Objective-C++, Metal, Python, NumPy, FFmpeg
- **四维评分**: 综合 **6.5/10**（玩法 6 · 视听 6.5 · 手感 6 · 代码 6.5）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 32 文件, 2534.3 KB, 594 行
- **一句话总评**: 自研 Metal 路径追踪与 NumPy 拟音的猫眼植物园短片源码，硬核但未构建。

**1. 代码评审**
- **架构与实现**: 仓库共 32 个文件（约 2.59 MB），核心为面向上机离线渲染的 C++/Objective-C++ 与 Metal 计算管线。src/render.metal（1,020 行）未调用 Metal 硬件光追库，而是手写基于 CPU binned SAH 构建的双层 BVH 与 Möller–Trumbore 栈遍历，支持约 3.95 亿实例化三角形、Kronecker 低差异 16 spp 采样、高度剪切风场 swayK、植物三瓣透射及温室单次散射雾；src/cat.h（466 行）以 240 Hz 模拟猫眼 POV（PCHIP 样条轨迹、步长驱动步态微颤、二阶弹簧眼动追踪 GazeK 及联动景深）；src/main.mm（316 行）以 GCD 并行执行泛光、色差、眨眼遮罩（PP.blink）与 ACES 色调映射；src/audio.py 与 src/assemble.py 基于事件时间轴合成 5 种地面脚步、7 种鸟鸣及多普勒虫鸣，并执行 8 邻域去噪 despeckle()。
- **代码亮点**:
  - 生物力学级第一视角模拟细腻，通过低机位（10–23 cm）、椭圆光圈散景及弹簧凝视跟踪真实区分“猫眼”与“人蹲姿”
  - 全流程零外部贴图/模型/音频素材，并以累积缓冲 Alpha 通道样本数校验自动重渲残缺帧，附带 qc_report.txt 与 audio_report.txt 质检闭环
- **缺陷与风险**:
  - 属于 source_only_unbuilt 原生项目，强依赖 macOS Apple Silicon、Metal 与 ffmpeg，无法直接在浏览器中运行或交互
  - 贴地穿行草丛导致光线频繁掠射大量草叶，README 实测 M4 Max 全片渲染耗时达 183.9 分钟；16 spp 浅景深前景易出现帧间沸腾噪点，且 audio_report.txt 显示被仙人掌刺痛的“mrrp”声（+1.3 dB）容易被环境音掩蔽

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 source_only_unbuilt，未提供 Web 构建产物与浏览器可执行入口（fps 为 0，isBlank 为 true，无运行报错或 404）。
- **画面与 HUD**: 因属离线原生源码仓库，playtest_screenshots 目录无 01_initial.png 与 02_active.png 实测截图；从源码及 README 架构可知全片为 1920x1080 @ 30fps 无 UI 遮罩的 110 秒纯摄影机一镜到底画面，包含真实眨眼暗角与镜头起雾效果。
- **玩法与手感**: 在浏览器端尚不可玩或观看实时交互版本；按源码设计，其核心体验在于连续 110 秒跟随猫的嗅探、扑蝶、饮水惊跳与跃墙晒太阳的沉浸式 POV 叙事节奏。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 构建轻量级 Web 展示壳或 WebGPU/Three.js 降采样实时漫游版本，使该作品可在浏览器中直接预览或交互
  - 优化音频混音增益配置，提升如仙人掌刺痛叫声等关键叙事音效相对于风声与草叶沙沙声的信噪比
- **P1 中期玩法深度与内容扩展**:
  - 引入时域降噪（如 SVGF 或历史帧重投影），消除 16 spp 下浅景深前景蒲公英与枯叶的帧间噪点闪烁
  - 增加猫身体经过草丛时的局部物理拨草与动态阴影可见性，强化第一视角在场感
- **P2 长期架构与生态演进**:
  - 将 src/cat.h 的多模态动物视听感知与凝视弹簧系统抽离为通用第一视角摄像机插件
  - 探索将简化版路径追踪管线移植至浏览器 WebGPU 计算着色器，实现交互式植物园探险

---

<a id="game-robovac-pov-a-lifelike-film-from-a-robot"></a>
### Robovac POV: a lifelike film from a robot vacuum's view (`robovac-pov-a-lifelike-film-from-a-robot`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: C++, Objective-C++, Metal Raytracing, Python, NumPy, SciPy, FFmpeg
- **四维评分**: 综合 **6.5/10**（玩法 6 · 视听 6.5 · 手感 6 · 代码 6.5）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 19 文件, 1979.0 KB, 271 行
- **一句话总评**: 硬件光追与 240 Hz 动力学的扫地机视角短片源码，拟真度高但缺 Web 构建。

**1. 代码评审**
- **架构与实现**: 仓库包含 19 个文件（约 2.02 MB），架构紧凑清晰。src/render.metal（614 行）直接调用 Metal 硬件光线追踪（#include <metal_raytracing>，instance_acceleration_structure），实现 112° 球极投影镜头、窗户传送门采光（portal[4]）及 22 种程序化材质（含约 90 万根地毯纤维与 SDF 恐龙玩具）；src/main.mm（405 行）预烘焙 3D 间照辐照度体素网格（g0..g5），通过 combine() 合成直接与间接光照并执行三尺度眩光 blurSep()、横向色差及高光去饱和（desat）；src/path.h（183 行）以 240 Hz 模拟双轮差速驱动、2 cm 地毯坡度（rugH）、木地板缝隙颠簸（PLANK_W=0.14f）与弹簧悬挂（wn=34.0f, wk=75.0f）；src/audio.py（271 行）使用 SciPy 滤波器与 reverb_ir FFT 卷积合成风机、边刷、麦片碎裂（cereal_crunch）及碰撞声。
- **代码亮点**:
  - 硬件光追加速结构搭配预烘焙 3D 间照网格与窗户传送门采样，在室内大面积间接光场景中兼顾了写实度与收敛速度
  - 机器人动力学与声音管线同源耦合（timeline.json），地板缝隙、地毯边缘抬升与撞击恐龙的物理震动均有精确音画对齐
- **缺陷与风险**:
  - 状态为 source_only_unbuilt，仅可在 Apple Silicon macOS 上配合 Xcode 工具链与 ffmpeg 本地编译渲染，缺少任何浏览器可运行入口
  - 沙发底部约 7 秒片段因刻意限制自动曝光而整体偏暗；除恐龙玩具外，地面麦片与灰尘对边刷无物理交互，且间接光网格使深阴影接触略显柔和

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 source_only_unbuilt，无浏览器运行时产物（fps 为 0，isBlank 为 true，无前端报错或 404）。
- **画面与 HUD**: 由于属于未构建的离线原生工程，playtest_screenshots 无 01_initial.png 与 02_active.png 截图；从 src/main.mm 与 README 描述可知成品为无 HUD 的 1920x1080 @ 30fps 写实广角机械视角短片，包含镜头眩光、颗粒与暗角特征。
- **玩法与手感**: 当前版本无法在浏览器中交互试玩；从 src/path.h 路径脚本看，作品通过低矮贴地视角的碰撞震动与沙发底幽闭穿梭营造了极强的机械拟真沉浸感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 增加 Web 端成片播放入口或导出精简版室内场景至 Three.js/WebGL，提供可直接试玩的浏览器漫游版本
  - 微调沙发底暗部自动曝光下限与局部补光，避免长约 7 秒的低照度片段失去地面纹理可读性
- **P1 中期玩法深度与内容扩展**:
  - 为地面麦片圈与浮尘粒增加边刷扫动、弹飞与吸入的简单刚体/粒子物理响应
  - 根据实际听感人工校音，平衡风机持续底噪与碰撞/清扫事件音的动态范围
- **P2 长期架构与生态演进**:
  - 基于 src/path.h 的差速控制与碰撞探测逻辑，开发面向 Web 端的扫地机器人 SLAM 避障教学交互模拟器
  - 支持从配置文件导入不同户型平面图，自动生成对应公寓场景与清扫路径短片

---

<a id="game-shred-kit-paper-shred-template"></a>
### Shred Kit paper-shred template (`shred-kit-paper-shred-template`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: Python, Blender 5.x, OpenCV, FFmpeg
- **四维评分**: 综合 **6.5/10**（玩法 6 · 视听 6.5 · 手感 6 · 代码 6.5）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 32 文件, 23759.3 KB, 2,763 行
- **一句话总评**: 专为 AI 协同打造的 Blender 碎纸动画模板，工程化出色但依赖本地离线渲染。

**1. 代码评审**
- **架构与实现**: 仓库共 32 个文件、2,763 行源码（含样片与无损音效共 24.3 MB）。入口 kit.py（361 行）提供面向人机协同的完整 CLI 流水线（doctor 环境自检、fields 字段说明、set 配置修改、validate 校验、poster 秒级出图、stills 低清四格预览、estimate 耗时预估与 render 全片输出）；scripts/shred.py（1,381 行）在 Blender 5.x 中程序化生成带半透边缘的纸条材质（paper_set）、各向异性车削钢材切刀（steel_material）、26 通道碎纸刀盘与基于高度图防穿模的丝带级联（Stack），并以 --subs 子帧采样合成真实运动模糊；scripts/sound.py 依据渲染生成的 _cues.csv 精确对齐撕纸、坠落与碎纸机音效并混音至 -14 LUFS。
- **代码亮点**:
  - 工程化与防呆校验极强：cmd_validate 内置纸墨对比度检查（>= 4.5:1）、强调色对比检查（>= 2.0:1）及下伸字母重叠预警，AGENTS.md 完整规范了 Agent 交互式引导流程
  - 支持 preview/draft/final 三档画质与 --social 一键导出 60/30fps 竖屏视频及封面图，实用性突出
- **缺陷与风险**:
  - 状态为 source_only_unbuilt，强依赖本地 Blender 5.x、OpenCV、ffmpeg 与独立 GPU（README 标明 RTX 4070 最终渲染约 75 分钟），无法在浏览器端运行或实时预览 3D 碎纸
  - 镜头路径与四段剪辑结构（H/A/FO/C）完全写死以保证模板稳定性，可定制自由度受限；此外静态分析在 Python 脚本中检出 hasEval 标记，需注意排查动态求值路径

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 source_only_unbuilt，无 Web 可执行构建（fps 为 0，isBlank 为 true，无浏览器控制台错误或 404）。
- **画面与 HUD**: 因属本地 Blender Python CLI 模板套件，playtest_screenshots 无 01_initial.png 与 02_active.png 截图；从 kit.py 与 shred.py 源码可知其输出为 1080x1920 @ 60fps 竖屏循环短片，具备高对比度印刷海报排版、26 条碎纸瀑布与真实物理层叠遮挡。
- **玩法与手感**: 在浏览器端暂无直接交互预览界面；作为创意生产模板，其命令行体验（validate -> poster -> stills -> estimate -> render）节奏合理，能有效降低 3D 动态海报的试错成本。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 开发基于 WebGL/Three.js 或 Canvas 2D 的浏览器端实时配置器，支持实时预览 brief.json 排版配色与低精度碎纸动态效果
  - 审查并消除脚本中的潜在 eval/动态执行逻辑，增强自动化模板安全性
- **P1 中期玩法深度与内容扩展**:
  - 在保持节奏校准的前提下，开放碎纸条数（当前固定 26 通道）、纸张材质预设与镜头推进曲线参数供进阶用户调节
  - 提供 Docker 一键镜像，封装 Blender 5.x、Python 依赖与常用字体，降低本地环境配置门槛
- **P2 长期架构与生态演进**:
  - 演进为云端沙盒渲染 Web SaaS，允许创作者在网页端对话修改 brief.json 并按需触发 GPU 队列出片
  - 扩展更多平面物料物理模板（如折纸展开、热敏小票打印、活字印刷压印）形成创意视频模板矩阵

---

<a id="game-the-pelican-tired-of-the-road"></a>
### The Pelican, Tired of the Road (`the-pelican-tired-of-the-road`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API, HTML5
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=62, 像素变化=85.98%, Console Errors=0, Local 404=0
- **静态规模**: 33 文件, 9905.5 KB, 6,100 行
- **一句话总评**: 零素材纯 Canvas 2D 水粉风 60 秒短片，音画同源同步，62 fps 极佳表现。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-pelican-tired-of-the-road/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-pelican-tired-of-the-road/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 33 个文件、6,100 行清晰可维护源码，build.js 将 src/*.js 打包为仅 309.6 KB 的自包含单文件 index.html（与 film.html 一致）。src/story.js（123 行）作为唯一时间轴真源，以 24 fps / 1440 帧 / 华尔兹 24 帧一小节定义 7 幕镜头切点（CUTS）、角色动作与 buildEvents()；src/paint.js（194 行）实现自定义水粉画笔引擎（softSprite 缓存径向渐变、wash、paintMass、cumulus 积云、blades 草叶）；src/hero.js 与 src/bench.js 通过逆向运动学 HR_ik 与手抖褐线轮廓 HR_cel 绘制主角骑车鹈鹕及 4 位按四拍量化抽帧（q4）的“AI 基准失败作”鹈鹕；src/shots.js 提供纯帧函数 drawFrame(ctx, f) 与离焦虚化 blurred()；src/audio.js（420 行）逐采样点合成模态共振打击乐、限带单周期波表乐器及海风拟音；src/player.js（24 行）以生成器分步预烘焙三套布景与 48 kHz AudioBuffer，并以 AudioContext.currentTime 驱动播放。
- **代码亮点**:
  - “单一时间轴派生画面与音频事件”的设计使华尔兹节拍、蹬踏动作与音效起振高度咬合，309 KB 单文件零网络请求即可离线畅播
  - 纯 Canvas 2D 程序化模拟出极高完成度的水粉厚涂质感、空气透视、动态风吹草浪及移轴变焦（rack focus）效果
- **缺陷与风险**:
  - 静态检测显示缺少响应式缩放重绘（hasResizeHandler 为 false）、DPR 上限钳制（hasDprClamp 为 false）、页面切后台自动暂停（hasVisibilityPause 为 false）、独立静音按键（hasMuteToggle 为 false）及触屏手势支持
  - player.js 强依赖 AudioContext.currentTime 推进帧率，若浏览器限制音频自动播放或上下文未就绪时缺乏基于 performance.now() 的无声降级时钟

**2. 试玩评测**
- **运行与性能**: 本地 Chrome 实测状态为 playable，运行极其流畅：实测 fps 达 62、pixelDiffPct 为 85.98%、nonBlankPct 为 100%，零 consoleErrors、零 pageErrors、零 local404s。
- **画面与 HUD**: 实测截图 01_initial.png 展示米白色水粉底加载界面，居中为手绘红框三圆点进度徽章；02_active.png 呈现极佳的 1920x1080 海岸全景构图：干画笔斜纹蓝天与巨大立体白积云、远景灯塔与红顶山城聚落、中景碧海帆船、前景白栅栏与骑红色单车的鹈鹕、右下角卧墙橘猫，画面中央悬浮手绘风红三角播放按钮，色彩与可读性俱佳。
- **玩法与手感**: 定位为精雕细琢的交互式 2D 动画播放器，支持点击播放/暂停、Space 键启停、R 键重播及左右方向键（暂停时逐帧步进、播放时 ±2 秒快进退），将“AI 画骑车鹈鹕基准梗”转化为温情完整的 60 秒视听体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 src/player.js 增加静音切换按钮（M 键/角标）、visibilitychange 自动暂停以及无音频上下文时的 performance.now() 时钟回退
  - 补充窗口 resize 适配与移动端触摸手势（点击暂停、左右滑动快进退）
- **P1 中期玩法深度与内容扩展**:
  - 增加可自动隐藏的底部时间轴进度条与 7 幕章节标记点，方便观众回看特定段落
  - 将启动阶段全量 60 秒 48 kHz 音频合成改造为分段或 Web Worker 异步合成，进一步缩短首屏烘焙等待
- **P2 长期架构与生态演进**:
  - 将 src/paint.js 的水粉笔刷系统与 src/story.js 分镜事件引擎抽离为开源零素材 2D 动画创作框架
  - 增加互动彩蛋模式（如点击镜头中的缺陷对照鹈鹕可查看其“生成提示词”与修复前后对比）

---

<a id="game-mechanical-moon"></a>
### Mechanical Moon (`mechanical-moon`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: Python, Blender 4.5 (EEVEE Next), NumPy, FFmpeg
- **四维评分**: 综合 **6/10**（玩法 5.5 · 视听 6.5 · 手感 5.5 · 代码 5.5）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 50 文件, 25599.9 KB, 7,346 行
- **一句话总评**: Blender EEVEE 程序化机械月球短片源码，创意壮观但含硬编码与缺失素材。

**1. 代码评审**
- **架构与实现**: 仓库共 50 个文件、7,346 行源码（含样片 MP4 与剧照共 26.2 MB），基于 Blender 4.5 LTS（EEVEE Next）与 Python 全程序化构建 45 秒（1,350 帧 @ 30fps）机械月球短片。scripts/config.py 定义月球外岩壳（R=100、CRUST_T=6）、金属内壳（HULL_R=94）、中央发条万向节包络（GIMBAL_R=66、CORE_R=7）及 fBm 噪声扰动的裂口场 open_field()；scripts/common.py 用 NumPy 向量化实现确定性 3D 噪声（noise3）；scripts/assemble.py 整合 crust.blend、mech.blend、arch.blend 与 env.blend（缺省时提供 StandInHull 兜底）；scripts/mix_audio.py 读取 audio/manifest.json，依据 11 镜头切点 CUT 构建分段线性包络 env()/steps() 与峰值对齐 hit()，通过 FFmpeg 混音。
- **代码亮点**:
  - 复杂巨构（裂壳、哥特式长廊、万向节发条核心与夜海环境）完全通过 Python 脚本模块化生成并支持多阶段分体组装
  - mix_audio.py 基于镜头切点自动生成精确到毫秒的音量包络与转场交叉淡化，音画节奏结构化程度高
- **缺陷与风险**:
  - 状态为 source_only_unbuilt，且外部 CC 音乐/音效文件与 audio/manifest.json、中间 .blend 资产均未纳入仓库，导致 mix_audio.py 无法直接复现混音
  - render_range.ps1、final_render.ps1、encode.ps1 与 contact.ps1 硬编码了原作者的 Windows 绝对路径（E:\fable3ddemos\3ddemo 与 E:\Apps\Blender\blender-4.5.13-windows-x64\blender.exe），跨平台迁移需手动改写
  - scripts/ 目录遗留 _patch_v2.py 至 _patch_v4.py 等多个直接通过字符串替换原地修改 look.py、shots.py 的一次性补丁脚本，可维护性受损

**2. 试玩评测**
- **运行与性能**: 本地运行状态为 source_only_unbuilt，无 Web 运行时入口与浏览器可运行产物（fps 为 0，isBlank 为 true，无前端报错或 404）。
- **画面与 HUD**: 因属未构建的 Blender Python 离线工程，playtest_screenshots 无 01_initial.png 与 02_active.png 截图；根据源码 config.py 与 README 说明，成片为无 HUD 的 1080p 夜景机械奇观短片，核心设计亮点为外冷蓝月光与核心暖金色高能发光体的强对比。
- **玩法与手感**: 当前在浏览器中不可交互试玩；从 11 个分镜配置（如 01_sea 至 06_rings、07_galleries、11_final）可见全片以海面远景入画再深入月球内部发条长廊的宏大镜头调度为核心。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 _patch_v2.py 至 _patch_v4.py 的改动正式合并回 look.py、shots.py 等源文件并清理补丁脚本
  - 消除四个 .ps1 脚本中的 E:\ 绝对路径硬编码，统一改用 common.py 的相对路径 PROJ 并补充 macOS/Linux Shell 入口
- **P1 中期玩法深度与内容扩展**:
  - 提供一键下载开源音效脚本或程序化音频兜底方案，使 mix_audio.py 在缺失外部商业/CC 音频时仍可跑通
  - 导出轻量化 glTF/GLB 模型并在仓库内附带 Three.js 浏览器交互漫游预览页
- **P2 长期架构与生态演进**:
  - 将多阶段脚本重构为单一可传参 CLI（类似 shred-kit 的 build/render/encode 管线），支持自定义月球裂口角度与核心转速
  - 接入实时 WebGPU/Three.js 渲染管线，让用户可在网页端自由环绕观察机械月球内部结构

---

<a id="game-castle-cinematic"></a>
### Castle Cinematic (`castle-cinematic`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: Python, Blender, EEVEE, PowerShell, FFmpeg
- **四维评分**: 综合 **6/10**（玩法 5 · 视听 6.5 · 手感 5.5 · 代码 7）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 59 文件, 3251.4 KB, 10,765 行
- **一句话总评**: 约九千行 Python 构建的 Blender 5.2 哥特古堡 4K 短片工程，架构模块化但属未构建离线脚本无法在浏览器试玩。

**1. 代码评审**
- **架构与实现**: 本地共镜像 59 个文件（总计 3,329,467 字节、10,765 行，其中约 9,000 行为 Python 场景代码），无 index.html 或 Web 运行时。入口 build.py 接收 --mods、--cam、--res、--samples、--quality 等参数，通过 scene/setup.py 初始化场景并依次调用 scene/mods/ 下 11 个模块（sky、landscape、terrace、castle、water、vegetation、props、birds、cameras、comp、perf）；scene/common.py 封装网格构建器 MB 与节点树辅助类 NT；scene/gothic.py 与 scene/mods/castle.py 以参数化方式生成尖拱窗、飞扶壁、雕像与角塔（rect_block）；scene/mods/sky.py 用单一世界着色器实现三层程序化日落云层与按像素角分辨率 PIXEL_RAD 驱动的噪声 LOD；scene/mods/perf.py 专设渲染性能通道。
- **代码亮点**:
  - 高度工程化的模块边界与性能剖析意识：scene/mods/perf.py 实测太阳阴影占帧耗时 70%，因而针对性关闭远景山体、森林 veg_forest 与水体共约 760 万三角面的太阳投射阴影（SUN_MAX_SHADOW_RES=0.05），并配合 tools/bl.ps1 进行双进程并发与 7 GB 空闲内存保护。
  - 纯程序化资产管线完备：除外链音频需下载外，78 种程序材质、约 23,000 棵森林树木、哥特建筑细节与 7 个运镜镜头全部由代码生成且文档（PROMPT.md、docs/AGENT_BRIEF.md、docs/STATUS.md）记录详尽。
- **缺陷与风险**:
  - 属于未构建的离线 Blender 5.2 渲染工程（source_only_unbuilt），缺少浏览器端 WebGL/WebGPU 实时预览入口及预烘焙成片视频，普通用户在网页环境中无法直接运行或交互。
  - 自动化构建脚本 tools/*.ps1 强依赖 Windows PowerShell 7 与写死路径的 Blender 5.2 可执行文件，macOS/Linux 需手动逐条调用命令行；且 Mixkit/Freesound 音轨因版权协议未随库分发，需运行 tools/fetch_audio.ps1 拉取。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 source_only_unbuilt，未提供前端入口 index.html，浏览器实测 FPS=0、pixelDiffPct=0%、isBlank=true，playtest_screenshots 目录下无运行期截图。
- **画面与 HUD**: 本地 Chrome 无实测截图可评；源码内不含任何 HUD 或 Web UI（全片通过 render_frames.py 离线输出 3840×2160 序列帧并由 tools/make_video.ps1 封装成片），仓库 docs/media/ 中仅存 6 张预设静态宣传渲染图。
- **玩法与手感**: 作为非实时、非交互式的离线电影渲染管线，作品本身不具备网页端交互或游玩循环；其核心价值在于通过 Python 参数调整古堡结构、天光云层与 7 组推拉摇移镜头来验证多 Agent 协同生成复杂 3D 影视资产的工程可行性。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为仓库补全跨平台 Python 启动脚本（替代 Windows 专属 tools/*.ps1），支持 macOS/Linux 自动探测 Blender 5.2 路径并执行预览帧渲染。
  - 在仓库或发布页附带一条低码率预览视频及简易离线静态 HTML 播放器，至少保证无 Blender 环境时也能直接观赏成片。
- **P1 中期玩法深度与内容扩展**:
  - 增加简化版 glTF/GLB 轻量化烘焙导出脚本，将古堡主体、悬崖露台与烘焙光照贴图导出至 Three.js 网页查看器，实现浏览器 3D 漫游。
  - 将 audio/CREDITS.md 中的音轨拉取与混音流程容器化或提供 CC0 替代音包，减少外部链接失效风险。
- **P2 长期架构与生态演进**:
  - 把 scene/gothic.py 与 scene/mods/sky.py 提炼为独立的开源 Blender 程序化建筑与大气节点库，支持通过 JSON 配置文件一键生成不同季节与时段的古堡场景。

---

<a id="game-momotaro-an-anime-style-short-without-video-generation"></a>
### Momotaro — an anime-style short without video generation (`momotaro-an-anime-style-short-without-video-generation`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `blocked_antibot` | **技术栈**: Claude Artifacts, Three.js
- **四维评分**: 综合 **2.5/10**（玩法 2.5 · 视听 2.5 · 手感 2.5 · 代码 2.5）
- **实测遥测**: FPS=0, 像素变化=2.39%, Console Errors=1, Local 404=6
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 受 claude.ai 反爬与鉴权门控阻断，本地无有效源码镜像且试玩仅见 404 错误页，无法实际体验。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/momotaro-an-anime-style-short-without-video-generation/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/momotaro-an-anime-style-short-without-video-generation/02_active.png)

**1. 代码评审**
- **架构与实现**: 原作品托管于 claude.ai/artifact/Ri6CzrAWoVdyGTTrpwMW44，据公开简介称采用 Three.js 搭建 3D 背景并结合空间叠层赛璐璐图层与代码驱动火焰/蒸汽光效制作《桃太郎》短片。但受 Cloudflare 人机验证与 SPA 登录鉴权框架拦截，本地未镜像到任何有效可运行源码（staticAnalysis 显示 fileCount=0、totalBytes=0、totalLines=0，code-digests 亦确认无本地源码）；manifest 中残留的 10 个文件（1,226,639 字节）仅为 claude.ai 网关错误壳页面与前端静态路由片段。
- **代码亮点**:
  - 仅能从公开元数据确认其创作立意具有参考性：以纯代码 Three.js 3D 空间叠加赛璐璐分层替代视频生成 AI，体现多景别叙事动画探索方向；本地镜像层面无可验证的代码实现亮点。
- **缺陷与风险**:
  - 严格受限于平台闭源与反爬门控（blocked_antibot）：本地容器无法绕过 claude.ai 登录态与 Cloudflare 挑战获取真实 Artifact 源码，导致代码评审与离线运行全部受阻。
  - 本地服务运行时产生 6 条 HTTP 404 请求失败（包括 /api/frame/...、/api/account、/cdn-cgi/challenge-platform/scripts/jsd/main.js 与 /new），无法加载任何三维场景或交互逻辑。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 blocked_antibot，实测 FPS=0，isBlank=true，pixelDiffPct=2.39%（仅为错误页面内部文本跳变），伴随 1 条控制台资源加载错误与 6 个本地 404 接口报错，完全无法启动作品。
- **画面与 HUD**: 01_initial.png 显示 Claude 品牌标志及“Page not found — Claude can help with many things, but finding this page isn’t one of them.”带按钮错误提示页；02_active.png 进一步退化为白底黑字纯文本“Not found”，未见任何《桃太郎》短片画面或播放器 HUD。
- **玩法与手感**: 由于实测全程被平台 404 与鉴权门控拦截，本地未能进入短片播放或交互界面，画面表现、镜头节奏及操作手感均无法客观验证。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 联系原作者或通过公开渠道将 Artifact 导出为独立开源静态 HTML / GitHub 仓库，摆脱 claude.ai 鉴权与 Cloudflare 反爬门控束缚。
  - 在收录目录中对此类外链门控作品明确标注“需跳转原站登录查看”，避免本地镜像评测队列重复无效抓包。
- **P1 中期玩法深度与内容扩展**:
  - 若迁移为独立 Web 项目，需将 Three.js 依赖本地化（或使用可靠 CDN 回退）并内嵌离线资产，确保无外部 API 请求即可直接运行。
  - 补全短片播控栏（播放/暂停、场景章节跳转、静音按钮）以提升网页观影完整度。
- **P2 长期架构与生态演进**:
  - 推动将 Artifact 赛璐璐分层着色器与粒子火焰代码模块化开源，便于社区对无视频 AI 的纯代码动漫渲染技术进行复现与基准评测。

---

<a id="game-one-sweep"></a>
### One Sweep (`one-sweep`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL2, Python, NumPy, SciPy, SoundFile
- **四维评分**: 综合 **3.5/10**（玩法 3 · 视听 3.5 · 手感 3 · 代码 5.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=1
- **静态规模**: 34 文件, 1884.5 KB, 3,482 行
- **一句话总评**: 本地镜像缺失 index.html 与 src 核心代码导致实测 404 报错无法运行，仅留存音频 DSP 管线与契约文档。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/one-sweep/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/one-sweep/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地实际仅镜像了 34 个文件（1,929,741 字节、3,482 行），包含项目契约 CONTRACT.md（21 KB）、README.md、docs/ 下 8 张分镜静帧 JPG，以及完整的 Python 音频制作子系统 audio/（含 audio/render.py 1,121 行、dsp.py 402 行、sfx.py、sweep_sfx.py、cues_live.json 与 dump_cues.mjs）。然而，原仓库的网页前端入口 index.html、全部 Three.js r170 场景脚本 src/*.js、vendor/ 依赖与 js 质检渲染脚本均未被镜像到本地 games/one-sweep/ 目录。从可读的 audio/render.py 与 CONTRACT.md 可见，原设计规划了 31 个镜头（78.2 秒、24 fps）的多渲染目标（MRT）赛璐璐/Kuwahara 水粉/墨线后处理管线，音频端通过正则解析 src/shots.js 并读取 audio/cues_live.json 中的打击声像与距离参数，以 48 kHz 双精度浮点 DSP 合成 C 小调交响与音效。
- **代码亮点**:
  - 已镜像的音频工程水准颇高：audio/lib/dsp.py 与 audio/render.py 实现了确定性种子采样、基于镜头机位点积计算的声像定位（pan/dist/front）及音画帧对齐（fq），可精准响应 live impacts 节拍。
  - CONTRACT.md 展示了清晰的多 Agent 协作规范：明确规定文件所有权、世界状态连续性规则、BVH 穿模检测（tools/qa.mjs）与脚底防滑检测（tools/feet.mjs）标准。
- **缺陷与风险**:
  - 严重镜像残缺阻断运行：本地缺少 index.html、src/*.js 与 vendor/，导致 Chrome 访问 /games/one-sweep/ 直接返回 HTTP 404（“File not found in game 'one-sweep': index.html”）；batch_36.json 自动遥测因 404 错误页非全白而误标为 playable_with_warnings（63 FPS），但实际上像素变化率 pixelDiffPct=0%，完全无法观影或交互。
  - audio/render.py 在执行时会直接读取缺失的 ../src/shots.js，因此在当前残缺目录结构下连音频渲染脚本也无法直接跑通，且 CC0 管弦乐采样需另行通过 fetch_samples.py 下载。

**2. 试玩评测**
- **运行与性能**: 虽然 batch_36.json 记录 localRunStatus 为 playable_with_warnings、FPS=63，但结合 local404s（/games/one-sweep/ 状态 404）、pixelDiffPct=0% 及实测截图核验，本地环境因缺失 index.html 而处于完全不可运行报错状态。
- **画面与 HUD**: 01_initial.png 与 02_active.png 两张实测截图均显示纯白背景左上角一行等宽报错文本“File not found in game 'one-sweep': index.html”，无任何 3D 画面或播放器 HUD（仅仓库 docs/*.jpg 中留存原项目渲染静帧可供参考项目原貌）。
- **玩法与手感**: 由于核心 WebGL2 渲染端未随库镜像，本地完全无法体验 78 秒水豚清洁工对决外星领主的实时漫游/播控与时间轴拖拽功能，实测可玩性与观影体验受阻。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即从上游仓库 anstapnever/one-sweep 补全抓取缺失的 index.html、src/、vendor/ 及 tools/ 目录，彻底消除 /games/one-sweep/ 的 404 阻塞。
  - 修复本地试玩评测管道的误判逻辑：当入口返回 HTTP 404 或出现“File not found”提示文本时，禁止将其标记为 playable_with_warnings。
- **P1 中期玩法深度与内容扩展**:
  - 为已下载的 audio/ 管线预先打包轻量级生成的 out/soundtrack.wav 或 Web Audio 回退音轨，让网页端无需额外配置 Python 环境即可音画同步播放。
  - 在 WORKBENCH 播放器中补充画质降档开关（关闭 Kuwahara 油画滤镜或降低阴影贴图精度），确保中端核显也能流畅播放。
- **P2 长期架构与生态演进**:
  - 将 CONTRACT.md 定义的 BVH 穿模与滑步自动化 QA 流程（qa.mjs/feet.mjs）沉淀为通用 WebGL 短片 CI 质检工具链。

---

<a id="game-ballpoint"></a>
### Ballpoint (`ballpoint`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: Python, Blender, Cycles, NumPy, SciPy, Pillow, FFmpeg
- **四维评分**: 综合 **5.5/10**（玩法 4.5 · 视听 6 · 手感 5.5 · 代码 7）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 11 文件, 69.1 KB, 1,629 行
- **一句话总评**: 硬核微距物理模拟的圆珠笔书写 Blender Cycles 源码，数学建模精细但无音频与网页运行时。

**1. 代码评审**
- **架构与实现**: 本地共镜像 11 个文件（总计 70,781 字节、1,629 行源码），全部为离线 Python 与 Blender 4.5 LTS 脚本，无 index.html 或预设媒体预览。管线按严格依赖顺序拆分：tools/hand.py 使用向心 Catmull-Rom（catmull）生成“Fable 5.2”连笔中心线，并依据三分之二次幂律（v ~ curvature^-1/3）、最小急动度提笔弧线与 960 Hz 采样生成时间轨迹 assets/hand.npz；tools/paper.py 在 40.96 mm 无缝图块上以 5 微米/纹素精度铺设数十万根纤维素纸纤维并压光；tools/ink.py 逐纹素模拟钢珠接触纸峰转移油墨、30 微米压痕（DEPTH=30.0）与高速断墨条纹；tools/rig.py 通过四元数积分（quat_mul）求解笔尖钢珠真实滚动与跟拍对焦曲线；tools/build.py 组装 work/pen.blend；tools/render.py 调度 Cycles 渲染；tools/finish.py 对 16-bit PNG 执行暖白纸面色调、高光晕影（halation）、横向色差、暗角与传感器噪点后处理。
- **代码亮点**:
  - 微距物理细节考究至极：从书写动力学三分之二次幂律、5 µm 纸纤维起伏决定墨迹边缘破损，到钢珠四元数纯滚动积分与 16-bit 全流程无损色彩管理（finish.py 直接通过 ffmpeg 读取 rgb48le 避免 8-bit 量化带），工程严谨度极高。
  - 代码结构精炼清晰：全项目仅 1,629 行却完整覆盖书写轨迹、纸张几何、墨水物理、摄影机运镜与电影级胶片级联调色，注释准确说明物理量纲（毫米/微米坐标系）。
- **缺陷与风险**:
  - 属于未构建离线工程（source_only_unbuilt），需安装 Blender 4.5 LTS、约 6 GB 磁盘空间及数小时 Cycles 光追渲染才能产出画面，仓库内甚至未附带示例静帧或成品视频，浏览器端完全无法运行。
  - 尽管作品定位为“圆珠笔微距 ASMR”，但源码中完全没有任何声音合成或音频混音模块（hasAudioApi=false，无纸笔摩擦沙沙声生成脚本），与 ASMR 主题定位存在明显缺口。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 source_only_unbuilt，本地无前端页面与可执行构建产物，浏览器试玩 FPS=0、pixelDiffPct=0%、isBlank=true，无运行期截图。
- **画面与 HUD**: 无 playtest_screenshots 实测截图，仓库亦未包含 docs 预览图；程序本身面向 Blender Cycles 离线 1920×1080 序列帧渲染，不含任何网页 HUD 或界面。
- **玩法与手感**: 无交互式网页玩法体验；从源码参数设计来看，22 秒镜头由特写钢珠起步、平稳跟随书写轨迹并在落笔后 0.4 秒拉远俯瞰“Fable 5.2”全貌，同时焦点由笔尖顺滑过渡到字迹，镜头节奏颇具微距电影感，唯独缺失同期声效使 ASMR 沉浸感打了折扣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 基于 tools/hand.py 输出的 960 Hz 速度与笔压曲线（vel/press），用 Python/SciPy 补充程序化 ASMR 音效合成脚本（纸纤维摩擦高频噪声、落笔轻叩与提笔空切声），补全核心卖点。
  - 在仓库中附带一段低码率预览 MP4 或关键帧联系表（及可选静态 HTML 展示页），方便无 Blender 环境的用户直接查看效果。
- **P1 中期玩法深度与内容扩展**:
  - 编写单命令流水线驱动脚本（自动串联 hand -> paper -> ink -> build -> render -> finish），并支持自定义任意文字或 SVG 路径输入替换硬编码的 STROKES。
  - 增加低采样快速预览预设（如 480p / 16 spp），缩短开发者本地验证周期。
- **P2 长期架构与生态演进**:
  - 将 5 µm 纸张高度场与笔迹贴图导入 WebGL2 / Three.js 实时微距着色器管线，实现网页端实时可交互写字与灯光角度调节。

---

<a id="game-godzilla-nights"></a>
### Godzilla Nights (`godzilla-nights`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `needs_backend_or_media` | **技术栈**: HTML5, Canvas 2D, JavaScript
- **四维评分**: 综合 **8/10**（玩法 7.5 · 视听 8.5 · 手感 8 · 代码 8）
- **实测遥测**: FPS=60, 像素变化=69.35%, Console Errors=0, Local 404=0
- **静态规模**: 15 文件, 1077.9 KB, 8,619 行
- **一句话总评**: 纯 Canvas 2D 绘制的四联哥斯拉动态海报画廊，光影笔触与分层调度表现出色，仅缺声效且被工具脚本触发误判。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/godzilla-nights/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/godzilla-nights/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地完整镜像共 15 个文件（总计 1,103,758 字节、8,619 行），核心由 index.html（163 行）、共享工具库 pieces/common.js（94 行）以及四幅独立海报模块 pieces/p1.js 至 pieces/p4.js（各 81.9–127.4 KB）构成，另有 dist/godzilla-nights.html 单文件构建产物。index.html 通过 window.PIECES 注册面板，使用队列泵 pump()（基于 setTimeout 分帧让出主线程）异步初始化四块 1:2 竖幅画布，避免首屏阻塞；结合 ResizeObserver 与防抖重绘、DPR 上限 2（最高宽度 1200 px）完成自适应布局；common.js 提供确定性 mulberry32 随机数 GZ.rng、分形噪声 GZ.noise/GZ.fbm、Catmull-Rom 样条 GZ.spline、动态火焰喉光 GZ.mouthFire 与胶片颗粒 GZ.grain。
- **代码亮点**:
  - 非阻塞分步初始化策略：pump() 按面板顺序逐一执行 initPanel 并间隔 16 ms 让出绘制周期，使页面先亮出“drawing…”占位状态再逐张呈现，首屏交互响应极快。
  - 纯代码程序化质感丰富：四幅海报在统一接口下演绎出红烬剪影、紫光射线、星夜涡流吐息与像素点阵夜空四种截然不同的美术风格，并支持平滑指针视差与确定性 ?cap&p=&t= 截图基准模式。
- **缺陷与风险**:
  - batch_36.json 中的 hasWebSocket=true 与 localRunStatus=needs_backend_or_media 属于静态分析误报——实际 WebSocket 仅出现在本地截图辅助脚本 tools/live.mjs（连接 Chrome CDP），网页本体可完全离线独立运行。
  - 作品未接入 Web Audio API 声景（hasAudioApi=false，缺少怪兽低吼、火焰/电浆吐息或都市风声），pieces/p1.js–p4.js 内嵌大量预测量归一化轮廓坐标数组（单文件高达 127 KB），且缺少页面切后台暂停（hasVisibilityPause=false）与移动端滑动切换支持。

**2. 试玩评测**
- **运行与性能**: 清单标记为 needs_backend_or_media（因 tools/live.mjs 触发 WebSocket 误判），但实际本地 Chrome 实测完全正常：稳定 60 FPS，pixelDiffPct 为 69.35%，nonBlankPct 为 71.99%，控制台报错、页面异常与本地 404 均为 0。
- **画面与 HUD**: 01_initial.png 展示深黑画廊背景中并排陈列的四幅 1:2 竖构图动态海报（01 — Red Ash 烈焰剪影、02 — Violet Beam 紫束穿云、03 — Starry Breath 梵高式星夜吐息、04 — Ink Night 像素点阵夜空），底部极简等宽字体 HUD“GODZILLA NIGHTS · four living posters drawn in code · click a poster to focus · ← → / 1–4 · esc for all”对比度克制清晰；02_active.png 呈现点击或快捷键聚焦第一幅“01 — Red Ash”后的居中放大状态，火光与余烬细节更加突出。
- **玩法与手感**: 作为互动动态海报展陈作品，支持点击任意海报进入单幅聚焦、数字键 1–4 / 左右方向键切幅、Esc 返回全景四联视图以及轻微鼠标视差响应；交互干脆利落，但聚焦后除了视觉微动与视差外缺少进一步参数调节或声画互动层次。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将静态扫描范围与构建工具（tools/live.mjs、tools/shot.mjs）隔离，修正本地运行状态误判并补充 visibilitychange 切后台暂停 rAF 逻辑。
  - 为移动端触屏添加左右滑动切换海报与双指/点击缩放聚焦提示，完善无键盘环境的操作体验。
- **P1 中期玩法深度与内容扩展**:
  - 引入 Web Audio API 为四幅海报各自合成匹配氛围的轻量环境音景（火焰爆裂、高能紫光嗡鸣、夜风星辉、低沉吼声），并提供全局静音开关。
  - 在单幅聚焦模式下增加“实时渲染倍率 / 颗粒度 / 吐息强度”折叠微调面板与一键导出高清静帧 PNG 功能。
- **P2 长期架构与生态演进**:
  - 将 pieces/*.js 中的静态轮廓多边形进一步参数化压缩或支持 OffscreenCanvas Worker 后台初始化，缩小单文件体积并提升高分屏初始化效率。

---

<a id="game-ink-dragon-a-drop-of-ink-becomes-a"></a>
### Ink Dragon: a drop of ink becomes a dragon (`ink-dragon-a-drop-of-ink-becomes-a`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: Python, Blender, Cycles, OpenVDB, NumPy, FFmpeg
- **四维评分**: 综合 **6/10**（玩法 5 · 视听 6.5 · 手感 5.5 · 代码 7）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 23 文件, 16972.2 KB, 4,190 行
- **一句话总评**: 基于 Python 拉格朗日墨片与 OpenVDB 体积生成的 Blender 水墨神龙短片管线，算法扎实但属未构建离线源码。

**1. 代码评审**
- **架构与实现**: 本地共镜像 23 个文件（总计 17,379,557 字节，主要为 14.99 MB 的成片 media/ink_dragon_1080p30.mp4 与 1.73 MB 的联系表 media/contact_sheet.png，代码共 4,190 行），无 index.html 前端页面。核心仿真与成片管线位于 scripts/：ink/film.py 通过单调三次插值 pchip(KNOTS) 控制 45 秒成片时间与 12.6 秒仿真时间的变速映射，并以 int16 量化函数 quant/dequant 压缩存储拉格朗日墨水控制网格，串联 Surface、Plume、Film、Dissolve 类；ink/dragon.py 使用 SdfBox 构建龙头、鹿角（Catmull-Rom 链条）、利齿及约 1,200 条游丝墨片组成的龙体；shots.py 定义 14 个镜头与逐镜头体素精度；assemble.py 整合 Cycles 渲染帧与 fill_missing.py/match_fill.py 运动补偿插值帧并交由 ffmpeg 调色压制。
- **代码亮点**:
  - 存储与算力优化精巧：用 int16 量化坐标网格（Q_LO/Q_SPAN）大幅压缩仿真缓存体积，并对 1,350 帧中的 357 帧过渡帧采用运动补偿插值加局部细节匹配（match_fill.py）替代全量 Cycles 渲染，在保证首尾无缝循环的同时显著节省渲染时间。
  - 水墨造型物理感强：结合涡环流场平流墨片与高精度有向距离场（head_v5 SDF 体素 0.10 mm）雕刻东亚神龙细节，并配合闭式水面波纹模型 surface_model.py 与实拍参数化玻璃杯布景。
- **缺陷与风险**:
  - 属于离线 Blender 5.2.3 Cycles + OpenVDB Python 工程（source_only_unbuilt），仓库未包含前端展示页 index.html，也未附带 VDB 缓存与原始渲染序列帧，浏览器端无法直接交互运行。
  - 音效与配乐依赖外部下载（audio/CREDITS.md 列出的 Freesound/OpenGameArt 资源未随库内置），且缺少一键校验外部依赖（pyopenvdb、Blender 版本、ffmpeg）的环境自检脚本。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 source_only_unbuilt，因无浏览器可执行入口，playtest 实测 FPS=0、pixelDiffPct=0%、isBlank=true，playtest_screenshots 无截图记录。
- **画面与 HUD**: 无浏览器端运行截图及 HUD 界面可评；成片通过 scripts/assemble.py 离线输出至 media/ink_dragon_1080p30.mp4，源码中无任何网页 UI 或播放控件。
- **玩法与手感**: 作为纯粹的计算机图形学离线影片生成管线，不支持实时互动与游玩；创作价值集中在物理仿真与程序化造型融合——从墨滴入水溅射、涡环翻卷、龙形凝聚到消散重归清水的全周期时间重映射节奏严谨且首尾无缝闭环。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在目录根部补充一个轻量级 index.html 展示页，内嵌本地已镜像的 media/ink_dragon_1080p30.mp4 播放器、media/contact_sheet.png 分镜图及参数说明，让本地试玩平台可直接播放成片。
  - 在 scripts/run_film.py 入口增加 Blender/NumPy/OpenVDB 依赖版本检测与磁盘空间预警，避免中途渲染失败。
- **P1 中期玩法深度与内容扩展**:
  - 基于 Three.js + WebGL2 体积光线步进或粒子片层近似，为 Dragon SDF 与涡环墨片建立实时低模网页预览器，支持用户拖拽观察龙头造型与时间轴。
  - 将 14 个镜头的机位、体素分辨率与重定时曲线抽离为 JSON 配置，方便复用管线生成不同水墨生物。
- **P2 长期架构与生态演进**:
  - 将 Lagrangian ink sheets + SDF 体积烘焙模块封装为标准 Blender 插件，开放给动画师在图形界面内交互式调节墨水黏度与游丝密度。

---

<a id="game-the-last-good-pelican"></a>
### The Last Good Pelican (`the-last-good-pelican`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: HTML5, Canvas 2D, Web Audio API, JavaScript
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9 · 手感 9 · 代码 9）
- **实测遥测**: FPS=61, 像素变化=99.97%, Console Errors=0, Local 404=0
- **静态规模**: 25 文件, 1887.6 KB, 20,599 行
- **一句话总评**: 纯手写 Canvas 2D 与 Web Audio 驱动的 60 秒手绘风短片，确定性管线与音画同步达到标杆水准。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-last-good-pelican/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-last-good-pelican/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地完整镜像共 25 个文件（静态分析统计 1,932,902 字节、20,599 行源码），通过 tools/build.mjs 将 src/00-core.js 至 src/90-player.js 按序拼接为可离线运行的单文件 index.html（614.1 KB，与 pelican.html 一致）。核心渲染采用纯时间函数 PEL.render(ctx, t)（60 FPS、人物一拍二 TWOS=12），00-core.js 与 18-paintkit.js 提供确定性哈希噪声（h1/h2/rng/fbm2）、纸张纹理与铅笔水粉笔刷；05-stage.js 统一维护 18 个分镜（PEL.CUTS / PEL.SHOTS）、剧情节拍 PEL.T 与单车运动学 PEL.ride（WR=0.33、GEAR=2.1）；50-sound.js 纯用 Web Audio API 实时合成 D 大调配乐与海浪、钟声、刹车等拟音并严格对齐 PEL.T；90-player.js 负责 DPR 上限钳制（clamp 至 2）、基于渲染耗时的自适应分辨率降档 maxK 与音频时钟主同步 filmTime()。
- **代码亮点**:
  - 零外部依赖与严格确定性：无 CDN、无图片/音频资源、无 Math.random()，所有画面重绘、文字笔画与水粉背景均由种子噪声与几何公式实时生成，任意时间点 seek 均可精确复现。
  - 音画单一数据源协同：画面分镜、单车踏频、海浪涨落与 Web Audio 合成器共用 05-stage.js 中的时间表与运动学积分表，还内置 90-player.js 的帧耗时自适应降分辨率保护与 ?t=/?frame= 调试定位能力。
- **缺陷与风险**:
  - 静态分析指标检测到 hasWebSocket=true 实为审查截图脚本 tools/shoot.mjs 连接 Chrome CDP 的误报；但正片播放器 90-player.js 确实缺少 visibilitychange 切后台自动暂停机制（hasVisibilityPause=false）与触屏手势支持（hasTouchSupport=false）。
  - 由于画面由音频时钟驱动且 PEL.render 为无状态纯时间函数，未实现基于 deltaTime 的慢帧钳制（hasDeltaClamp=false）；低性能设备在复杂多图层水粉合成阶段仅靠 maxK 步进降档可能出现短暂掉帧。

**2. 试玩评测**
- **运行与性能**: localRunStatus 为 playable，实测稳定 61 FPS，pixelDiffPct 高达 99.97%，nonBlankPct 为 100%，控制台报错、页面异常及本地 404 均为 0，离线启动与全片播放完全流畅。
- **画面与 HUD**: 01_initial.png 展示质感极佳的手绘纸张片头卡：图钉固定的米色画纸左上角标注手写体“no. 52”，中央是系红围巾的鹈鹕骑行蓝绿色单车，下方手写铅笔标题“the last good pelican”与呼吸脉冲提示“click to begin”居中清晰；02_active.png 进入正片首个黎明前海滨小镇远景镜头，钟楼古钟、暖黄亮灯窗口、各家烟囱袅袅白烟、微弱星点与远景飞鸟构成极具绘本张力的水粉手绘画面。
- **玩法与手感**: 作为 60 秒交互式可定位动画短片，支持点击/空格播放暂停、左右方向键逐帧步进（加 Shift 步进 12 帧）、F 全屏与 R 重播，且点击即无缝解锁 Web Audio 实时配乐；18 个镜头切换克制而富有叙事节奏，机械声效与画面呼吸感高度统一。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 90-player.js 中监听 visibilitychange，页面切入后台时自动调用 pause() 并挂起 AudioContext，避免后台持续占用渲染与音频资源。
  - 补充触屏端播放控制条与滑动进度条交互，改善移动端/平板端对键盘快捷键（Space/Arrow/F/R）的依赖。
- **P1 中期玩法深度与内容扩展**:
  - 在画面角落增加可自动隐藏的极简进度条、静音切换按钮及 18 镜头章节直达索引，方便观众回看特定片段。
  - 将 18-paintkit.js 的开场背景预烘焙过程拆分为异步切片或微任务，并在片头实时显示精细烘焙百分比。
- **P2 长期架构与生态演进**:
  - 开放片内参数面板（如线条沸腾频率 TWOS、纸张纹理强度与声道独奏 ?solo=music/foley 调试开关），打造纯代码动画教学拆解模式。

---

<a id="game-dragon-of-a-thousand-peaks"></a>
### Dragon of a Thousand Peaks (`dragon-of-a-thousand-peaks`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `broken` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **5.5/10**（玩法 4.5 · 视听 5.5 · 手感 4.5 · 代码 7.5）
- **实测遥测**: FPS=0, 像素变化=—%, Console Errors=1, Local 404=0
- **静态规模**: 38 文件, 4951.7 KB, 28,684 行
- **一句话总评**: 零外部素材纯代码生成的90秒3D双龙斗法短片架构极硬核，但同步重度初始化导致本地加载超时卡死。

**1. 代码评审**
- **架构与实现**: 全项目共38个文件、28,684行未压缩源码，基于Three.js r180 (WebGL2)、Canvas 2D与Web Audio API构建并打包为1.63MB单页`dist/thousand-peaks.html`（根目录`index.html`通过`location.replace`跳转）。通过全局命名空间`K`串联14个模块：`00_core.js`提供数学噪声与`K.bake`纹理烘焙；`02_film.js`以纯时间函数`update(F)`驱动20个镜头、`tracks.red`/`tracks.gold`飞行样条与`cv`曲线；`80_post.js`实现半分辨率深度重建AO（`mAO`/`mAOBlur`）、6级Karis平均Bloom（`mDown`/`mUp`）、体积光柱（`mRays`）与ACES色调映射（`mFinal`）；`85_audio.js`以100Hz采样电影状态（`gather()`）并派发8个Web Worker合成-16 LUFS配乐与音效。
- **代码亮点**:
  - 零贴图零模型全程序化管线完备，GPU端烘焙反照率/法线/粗糙度贴图且每帧严格为时间`t`的纯函数
  - `90_main.js`具备`autoScale`动态降分辨率（`MAXPX = 3.7e6`）、`Math.min(.1, dt)`步长钳制、79处`dispose`清理与键鼠/触控交互（空格暂停、方向键快进、`M`静音、`R`重播）
- **缺陷与风险**:
  - `dist/thousand-peaks.html`内联脚本在`DOMContentLoaded`触发前同步执行全部模块`m.init()`（百座喀斯特峰林、寺庙、植被、水面反射及纹理烘焙）、`K.makeEnvMap()`与预热帧`frame(K.film.T.key)`，阻塞主线程导致无头Chrome在14,000ms内无法完成页面加载
  - GPU管线开销极高（4096阴影贴图、半分辨率AO与6级Bloom），即使作者实测在Apple M4 1080p下仍需20–30ms/帧

**2. 试玩评测**
- **运行与性能**: 本地Chrome试玩状态为`broken`，`page.goto`等待`domcontentloaded`超过14,000ms超时失败，FPS为0、`isBlank`为true，未生成有效实测截图。
- **画面与 HUD**: 因在`DOMContentLoaded`阶段即超时中断，未能捕获`01_initial.png`与`02_active.png`。从`src/shell.html`可见UI极为克制，仅含全屏画布`#c`、居中加载环`#load`、右下角声音图标提示`#hint`与底部2px渐变进度条`#bar`（暂停或调试时显现）。
- **玩法与手感**: 源码设计了播放/暂停、±5秒跳转、静音、重播及`?t=`/`?cam=`调试接口，但受限于启动阶段同步构建整个3D世界与音频Worker预处理，本地试玩环境无法顺利进入可观看与交互状态。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将`src/90_main.js`中的`mods`初始化循环、`K.makeEnvMap()`与着色器预热拆分为异步分帧任务（通过`requestAnimationFrame`或微任务让步），确保`DOMContentLoaded`秒级完成并实时更新`#load`进度
  - 默认启用`?scale=1`或更保守的初始渲染倍率（如0.75x），并在启动时跳过重度预热帧或延迟编译非首屏镜头材质
- **P1 中期玩法深度与内容扩展**:
  - 将`85_audio.js`的8路Web Worker合成延后至首帧画面渲染完成或用户首次交互后渐进执行，避免启动峰值抢占CPU资源
  - 增加可见的轻量播放控制条（时间码、镜头跳转胶囊、画质档位切换），方便低配设备用户手动降档流畅观看
- **P2 长期架构与生态演进**:
  - 提供预烘焙纹理/几何缓存或WebGPU计算着色器分支，进一步降低1080p实时播放帧耗时至16ms以内

---

<a id="game-koi-pond-keycap"></a>
### Koi Pond Keycap (`koi-pond-keycap`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `source_only_unbuilt` | **技术栈**: Blender Python, Cycles, MP4 Video
- **四维评分**: 综合 **5/10**（玩法 3.5 · 视听 6 · 手感 5 · 代码 5.5）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 4 文件, 10893.7 KB, 0 行
- **一句话总评**: 纯Python驱动Blender Cycles离线渲染的树脂键帽短片项目，非Web运行时且本地镜像缺失核心脚本。

**1. 代码评审**
- **架构与实现**: 本地镜像处于`source_only_unbuilt`状态，共4个文件（`README.md`、`audio/CREDITS.md`、`.gitignore`及10.87MB的`out/deep_sea_keycap_preview.mp4`），无任何HTML/JS/WebGL入口文件，代码行数统计为0。据`README.md`说明，原项目采用Blender 5.2 + Cycles全程序化Python管线（`common.py`、`sim.py`、`keyboard.py`、`keycap.py`、`koi.py`、`pond.py`、`lighting.py`、`shots.py`、`render_film.py`、`post.py`、`sound.py`），在离线CPU环境耗时约13小时渲染出45秒1080p30成片。
- **代码亮点**:
  - `README.md`模块划分与物理/渲染思路清晰，记录了树脂腔体折射、水面晃动模态与闭合时间函数模拟等实现设计
  - `audio/CREDITS.md`版权归属标注规范，完整保留了CC0与CC-BY音效音乐来源
- **缺陷与风险**:
  - 作品本质为Blender离线影视渲染工程而非HTML5/WebGL浏览器交互项目，缺少`index.html`及任何浏览器可运行构建产物
  - 当前工作区镜像不完整，既未同步`README.md`中描述的`src/*.py`程序化建模脚本，也缺少主片`out/koi_keycap.mp4`，仅存附加版预览视频`out/deep_sea_keycap_preview.mp4`

**2. 试玩评测**
- **运行与性能**: 本地Chrome试玩状态为`source_only_unbuilt`，FPS为0、`pixelDiffPct`为0、`isBlank`为true，无运行时报错或截图。
- **画面与 HUD**: 无浏览器实测截图（`screenshots`为空），不存在Web HUD界面或Canvas输出。
- **玩法与手感**: 由于缺少Web运行载体与交互控制层，无法在浏览器中评估帧率稳定性、键帽按压交互手感或镜头浏览体验，仅能视为离线预渲染短片资产。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全仓库镜像或至少在根目录提供内嵌`<video>`播放器的轻量`index.html`展示页，使浏览器访问可直接播放`out/deep_sea_keycap_preview.mp4`与主片
  - 若需纳入源码代码评审，需重新拉取原仓库`src/*.py`核心程序化建模与模拟脚本
- **P1 中期玩法深度与内容扩展**:
  - 使用Three.js或WebGPU移植键帽透明折射材质、水面涟漪高度场与锦鲤游动路径，实现浏览器端可点击按压的实时交互版
- **P2 长期架构与生态演进**:
  - 结合Web Audio合成机械轴体“Thock”触发音效与水波物理反馈，打造支持自定义键帽配色的在线客制化预览工具

---

<a id="game-blackout"></a>
### Blackout (`blackout`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js (Upstream Unmirrored), Python, NumPy, SciPy
- **四维评分**: 综合 **4/10**（玩法 3 · 视听 4.5 · 手感 3 · 代码 6）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=1
- **静态规模**: 29 文件, 1445.1 KB, 3,362 行
- **一句话总评**: 生产契约与Python音画DSP管线极具工业水准，但本地镜像缺失Web入口与JS源码导致404白屏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/blackout/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/blackout/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地共29个文件（1,479,732字节，3,362行可读代码），但仅镜像了`CONTRACT.md`、`README.md`、`docs/*.jpg`（8张剧照）与`audio/`子系统（`audio/render.py`、`audio/lib/dsp.py`、`audio/lib/sfx.py`、`audio/lib/sfx2.py`及分析/Cue工具脚本）。虽然`README.md`与`CONTRACT.md`详述了基于Three.js r170 (WebGL2)的多通道动画引擎（`index.html`、`src/engine.js`、`src/land*.js`、`src/orrery*.js`、`src/mech*.js`、`src/folk*.js`、`src/fx*.js`及`three-mesh-bvh`碰撞质检工具`tools/qa.mjs`），但上述前端文件在本地`games/blackout/`中均未镜像。
- **代码亮点**:
  - `audio/lib/dsp.py`与`audio/lib/sfx2.py`实现了一套确定性48kHz浮点立体声DSP与音效引擎（含`midi()`/`hz()`/`pan()`/`env_points()`及`pierce_shatter()`/`implosion()`/`ring_fall()`等剧情定制声效）
  - `CONTRACT.md`工程规范极高，完整定义了78.5秒/24fps/34个镜头的`SHOTS`与`CUES`表、部门文件所有权隔离及BVH防穿模质检标准
- **缺陷与风险**:
  - 本地镜像严重残缺：缺少`index.html`、`src/`全部WebGL2渲染代码与`vendor/`依赖，导致本地HTTP服务直接返回404
  - `audio/README.md`指出管弦乐采样需额外运行`fetch_samples.py`联网下载，离线环境下无法直接重现完整配乐混音

**2. 试玩评测**
- **运行与性能**: 本地试玩虽标记为`playable_with_warnings`且名义FPS为62，但实质请求`/games/blackout/`返回HTTP 404（`local404s`记录1条），`pixelDiffPct`为0%，页面仅静态输出`File not found in game 'blackout': index.html`。
- **画面与 HUD**: 实测截图`01_initial.png`与`02_active.png`完全一致，均为纯白底黑字错误提示页面（左上角显示`File not found in game 'blackout': index.html`），未渲染任何3D场景、角色或播放控制栏。
- **玩法与手感**: 由于前端工作台与Three.js场景代码缺失，本地完全无法进行动画播放、时间轴拖拽或镜头查看，实测体验等同于不可运行状态。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复仓库镜像脚本，从原GitHub仓库`anstapnever/blackout`完整拉取`index.html`、`src/`、`tools/`与`vendor/`目录，消除本地404报错
  - 核对`tools/check.mjs`与`index.html`的静态资源路径，确保无需构建步骤即可通过本地静态服务器打开时间轴工作台
- **P1 中期玩法深度与内容扩展**:
  - 将Python生成的`out/soundtrack.wav`与前端工作台播放器绑定同步（或提供纯Web Audio轻量降级音轨），解决无在线下载采样时的静音问题
- **P2 长期架构与生态演进**:
  - 参考同系列`ryu`或`dragon-of-a-thousand-peaks`，导出免本地Python依赖的单文件离线WebGL播放器`dist/blackout.html`

---

<a id="game-blade-runner-2099-spinner-lift-off-shot"></a>
### Blade Runner 2099 spinner lift-off shot (`blade-runner-2099-spinner-lift-off-shot`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `broken` | **技术栈**: Blender Python (Unmirrored), Houdini Pyro (Unmirrored)
- **四维评分**: 综合 **3/10**（玩法 2.5 · 视听 3 · 手感 2.5 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 镜像拉取超时（45秒无响应）且原作系Blender/Houdini离线VFX管线，本地完全不可用。

**1. 代码评审**
- **架构与实现**: 代码摘要与清单显示`manifest.status`为`unreachable`（`Timeout after 45000ms`），本地`games/blade-runner-2099-spinner-lift-off-shot/`目录不存在，文件数`fileCount`为0、字节数与代码行数为0。根据目录元数据描述，原GitHub仓库`apekshik/blade-runner-2099-spinner`为Blender Python建模、Houdini Pyro流体烟雾解算、合成脚本与七层实录声音组成的离线VFX影视管线，并非浏览器WebGL应用。
- **代码亮点**:
  - 元数据及代码摘要明确如实标注了`unreachable`超时原因，未虚构不可达仓库的内部实现
- **缺陷与风险**:
  - GitHub数据源拉取在45秒后超时中断，本地无任何源码、文档或渲染成品可供静态审查
  - 即使成功拉取源码，Blender与Houdini Pyro均属重型桌面离线CG软件栈，无法在标准HTML5/WebGL浏览器沙盒中直接运行

**2. 试玩评测**
- **运行与性能**: 本地Chrome试玩状态为`broken`，FPS为0、`pixelDiffPct`为0、`isBlank`为true，无任何截图或有效请求。
- **画面与 HUD**: 因无本地文件与截图（`screenshots`为空），画面、构图及UI可读性均无法观测与评测。
- **玩法与手感**: 完全受阻于镜像拉取超时与离线VFX技术栈壁垒，不具备浏览器端播放或交互能力。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 检查网络或以浅克隆（`git clone --depth 1`）重试拉取`apekshik/blade-runner-2099-spinner`仓库，确认代码体积与大文件资产分布
  - 在离线管线项目中附带成片MP4/WebM及静帧预览页`index.html`，避免评测器访问时直接空目录报错
- **P1 中期玩法深度与内容扩展**:
  - 将飞行车Spinner核心模型导出为优化后的glTF/GLB，结合Three.js体积光与粒子喷流Shader搭建轻量化Web展示页
- **P2 长期架构与生态演进**:
  - 面向WebGPU探索实时稀疏体素烟雾（Pyro近似）与赛博朋克雨夜反射管线，让离线电影镜头转为可交互的浏览器实时Demo

---

<a id="game-robot-hand-on-a-spiral-staircase"></a>
### Robot Hand on a Spiral Staircase (`robot-hand-on-a-spiral-staircase`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, React, TypeGPU, WebGPU, Vite
- **四维评分**: 综合 **4/10**（玩法 3.5 · 视听 3 · 手感 3 · 代码 6.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=0
- **静态规模**: 14 文件, 46.8 KB, 1,238 行
- **一句话总评**: WebGPU物理查看器前端代码规范现代，但未构建`.tsx`且缺失monorepo核心物理包导致彻底黑屏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/robot-hand-on-a-spiral-staircase/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/robot-hand-on-a-spiral-staircase/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地镜像了`skild-ai/steel-webgpu`的`apps/viewer`子目录，共14个文件、1,238行未压缩TypeScript/React源码。`package.json`基于`react@19.3.1`、`@react-three/fiber@9.8.2`、`three@0.187.0`、`typegpu@0.12.9`与`vite-plus`，并依赖`"@skild-ai/steel-webgpu": "workspace:*"`核心物理引擎包。`src/demo/App.tsx`管理URL查询参数与画廊弹窗；`src/steel/SteelDemo.tsx`与`hudStore.ts`通过`useSyncExternalStore`实现HUD与3D画布解耦渲染，并内置分阶段加载计时（`formatLoadStages`）；`scripts/browser.ts`与`scripts/e2e.ts`提供GPU Buffer泄漏检测（`__probe`）与自动化端到端测试。
- **代码亮点**:
  - `HudStore`结合`useSyncExternalStore`的外部状态订阅设计避免了物理遥测高频刷新触发React Three Fiber画布重渲染
  - URL参数驱动设计完善（支持`?demo=`、`?ss=`、`?it=`、`?sleep=`、`?nest=`、`?collision`），且自带完善的Playwright GPU显存泄漏与无subgroup降级测试套件
- **缺陷与风险**:
  - `index.html`直接引用未编译的`<script type="module" src="/src/demo/main.tsx">`，且仓库未执行构建产出`dist/`，静态HTTP服务器以`application/octet-stream`返回`.tsx`被Chrome严格MIME校验直接拒绝
  - 仅镜像了`apps/viewer`子目录，缺失`workspace:*`对应的`@skild-ai/steel-webgpu`物理求解器源码与`assets/`场景资源，本地即便安装依赖也无法直接打包运行；此外静态分析显示`hasResizeHandler: false`、`hasDprClamp: false`、`disposeCount: 1`

**2. 试玩评测**
- **运行与性能**: 本地试玩状态名义为`playable_with_warnings`（空白页63 FPS），但控制台报出致命模块加载错误`Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "application/octet-stream"`，`pixelDiffPct`为0%。
- **画面与 HUD**: 实测截图`01_initial.png`与`02_active.png`完全相同，均为通体深灰底色（`index.html`内联CSS设定的`#1d2125`背景），页面上没有任何3D手部模型、螺旋楼梯场景或HUD控制面板渲染出来。
- **玩法与手感**: 由于React应用入口根本未能挂载，所有物理模拟、视角拖拽、碰撞体切换与求解器调参功能在本地均无法触发与体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在原monorepo根目录执行`vp build`打包`apps/viewer`（包含`@skild-ai/steel-webgpu`与场景静态资产）并将`dist/`编译产物部署到项目根目录
  - 补充WebGPU不可用时的清晰前端提示与优雅降级文案（目前`SteelDemo.tsx`已有`unsupported`状态定义，但需打包生效后才能展示）
- **P1 中期玩法深度与内容扩展**:
  - 在`SteelDemo.tsx`中补齐画布`ResizeObserver`/窗口尺寸监听与`dpr`上限钳制，并增加加载失败或场景切换时的Three.js几何材质`dispose`清理
- **P2 长期架构与生态演进**:
  - 增加直接指向“机器手指走螺旋楼梯”主题场景的默认落地参数（当前`App.tsx`默认`DEFAULT_SCENE = 'bolt_sweep'`），并在界面上开放手指步态关键帧控制与外力拖拽交互

---

<a id="game-ryu"></a>
### Ryu (`ryu`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8 · 视听 9.5 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=60, 像素变化=33.51%, Console Errors=0, Local 404=0
- **静态规模**: 117 文件, 19149.6 KB, 67,991 行
- **一句话总评**: 完成度极高的76秒WebGL2动画短片标杆：手绘Kuwahara着色、防穿模解算与全合成音画开箱可播。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ryu/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ryu/02_active.png)

**1. 代码评审**
- **架构与实现**: 全仓库117个文件、67,991行未压缩代码（含`dist/ryu.html`与`dist/ryu_lite.html`单文件版），基于Three.js r160 (WebGL2)打造。`src/main.js`采用纯时间函数`pose(t)`架构（76秒、24fps、1824帧、30个镜头，覆盖`island`/`shrine`/`paddies`/`town`/`sea`/`storm`/`sky`场景组）；`src/pipeline.js`构建了10阶段多通道卡通渲染管线（角色阴影、海面镜像反射、4x MSAA MRT主通道、背景各向异性Kuwahara油画滤镜`PAINT_FS`、前景卡通描边`INK_FS`、大气散射与体积光柱`ATMOS_FS`、特效叠加、UnrealBloom与高调胶片调色`GRADE_FS`）；`src/keeper-contacts.js`为`clawd.glb`吉祥物与扫帚提供段对体防穿模求解器；`src/audio.js`与`audio-*.js`通过`OfflineAudioContext`无采样全合成配乐并标准化至-14 LUFS / -2.4 dBTP。
- **代码亮点**:
  - 电影级手绘动画工程化程度极高：角色二拍一（`onTwos` 12fps）与水效三拍一（`onThrees` 8fps）精准复刻赛璐珞动画节奏，且每帧严格幂等支持随机帧跳转渲染
  - 音画全栈闭环且调试能力完备：支持`?t=`/`?f=`/`?shot=`/`?cam=`/`?debug=id|depth|normal|mask|raw`等URL参数，并完整处理了`MUS_DB`/`WORLD_DB`分镜动态响度与门控闪避
- **缺陷与风险**:
  - `staticAnalysis`及`src/main.js`显示画布固定按`1920/scale × 1080/scale`创建，缺少窗口`resize`自适应监听、DPR钳制（`hasDprClamp: false`）及页面失焦暂停（`hasVisibilityPause: false`）
  - `src/ui.js`未提供音轨静音按钮（`hasMuteToggle: false`），且`samples: 4` MSAA加上多遍Kuwahara后处理导致实测`02_active.png`界面实时帧率仅约`18 fps`；117个文件规模下仅检测到12处`dispose`调用

**2. 试玩评测**
- **运行与性能**: 本地Chrome试玩状态为`playable`，浏览器rAF统计60 FPS，像素变化率`pixelDiffPct`达33.51%，`nonBlankPct`为100%，控制台错误、页面异常与404请求均为0。
- **画面与 HUD**: 实测截图`01_initial.png`展现极具吉卜力/新海诚韵味的夏日晴海孤岛：深蓝海面泛起条状高光与倒影，中央翠绿山峰经Kuwahara笔触化处理呈现柔和手绘质感，高耸的奶油白积雨云带有清透的淡紫阴影。底部半透明渐变控制栏（`#mc-bar`）排布清晰，精确显示播放键`▶`、时间码`0.00 s · f0`、镜头说明与`01`–`30`分段进度条；`02_active.png`推进至`1.79 s · f43`，按钮切换为`❚❚`，海岛明显拉近构图，当前镜头`01`以橙色游标（`#ffb070`）高亮并实测显示`18 fps`，所有文字在高对比深色渐变底上清晰可读。
- **玩法与手感**: 作为互动观影工作台，点击播放、时间轴拖拽及键盘快捷键（空格播放/暂停、方向键逐帧/逐秒、`[`/`]`切换镜头、`H`隐藏HUD、`F`全屏）响应干脆；唯一遗憾是默认`scale=2`下实时渲染仅18fps，连续播放在中低端GPU上略有掉帧感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在`src/ui.js`控制栏补充一键静音开关（`M`键）与渲染分辨率倍率切换下拉框（`scale=2` / `scale=3` / `scale=1`），让实时帧率可一键拉升至24fps以上
  - 为`src/main.js`补充`resize`监听、`visibilitychange`后台自动暂停渲染以及更完整的部门`dispose()`释放链路
- **P1 中期玩法深度与内容扩展**:
  - 根据实时帧耗时动态降级Kuwahara采样半径（`paint.radius`）或关闭4x MSAA，实现类似`dragon-of-a-thousand-peaks`的`autoScale`自适应稳帧机制
- **P2 长期架构与生态演进**:
  - 进一步将`index.html`在线调试器与`dist/ryu.html`离线音画合流播放器能力统一，让用户在工作台实时播放时也能即时收听Web Audio合成音轨

---

<a id="game-kagami"></a>
### Kagami (`kagami`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=54, 像素变化=6.29%, Console Errors=0, Local 404=0
- **静态规模**: 64 文件, 32253.3 KB, 64,173 行
- **一句话总评**: 镜面反射与8扇区Kuwahara着色极其惊艳的84秒日式机甲决斗动画，工作台流畅但实时版暂缺音频。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/kagami/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/kagami/02_active.png)

**1. 代码评审**
- **架构与实现**: 全仓库64个文件、64,173行未压缩源码（另含27.5MB离线成品播放器`dist/kagami.html`），基于Three.js r160 (WebGL2)与Canvas 2D构建。`src/shots.js`定义84秒、24fps共2016帧的40个镜头与`CITY`/`PASS`/`LAKE`/`SKY`四大场景，通过`evalFrame(frame, q)`实现无状态逐帧求值；`src/main.js`使用`guard()`隔离部门异常、以`X-Probe: 1`静默探测模块加载并内置双遍更新确定性校验；核心视觉引擎`src/anime/post.js`（1,154行）集成了`ID`多目标渲染路由（天空/赛璐珞描边/无描边特效/背景油画）、半分辨率镜面反射摄像机（通过`LAYER.MAIN_ONLY`/`LAYER.REFLECT_ONLY`与8组`uRipple`水波，让镜中巨人UTSUTSHI破镜前仅存于倒影中）、8扇区各向异性Kuwahara涂抹与冲击帧（Impact Frames）后处理。
- **代码亮点**:
  - 镜面图层机制（`LAYER.REFLECT_ONLY`）与屏幕空间水波扭曲在创意与工程上高度统一，完美服务于“镜中第三者”叙事诡计
  - 工作台`src/workbench.js`支持40个分镜按场景色块（`LAKE`/`SKY`/`CITY`/`PASS`）直观分段着色，并给出单帧毫秒级渲染耗时监控
- **缺陷与风险**:
  - 浏览器实时工作台无音频输出（`hasAudioApi: false`）：配乐与音效由Python脚本`tools/sound/build.py`离线合成并仅嵌入`dist/kagami.html`视频播放器，访问`index.html`观看时全程静音
  - 静态检查显示`disposeCount: 0`，缺少`resize`自适应、DPR钳制与后台失焦暂停（`hasVisibilityPause: false`）；同时`01_initial.png`/`02_active.png`显示单帧渲染耗时达43–99ms（约10–23fps实际渲染吞吐）

**2. 试玩评测**
- **运行与性能**: 本地Chrome试玩状态为`playable`，浏览器rAF帧率54 FPS，像素变化率`pixelDiffPct`为6.29%，`nonBlankPct`为100%，控制台错误、页面异常与404报错均为0。
- **画面与 HUD**: 实测截图`01_initial.png`构图震撼：巨大橙金落日贴于地平线，两侧厚重积雨云呈桃金受光面与蓝紫暗部，与镜面湖水形成几乎对称的倒影；黑红围巾的SUMI与纯白羽织的YUKI分立左右对峙。底部`#bar`深色控制栏显示`play`按钮、蓝色进度条、`s01 open · LAKE · f 0000 · 0.00 s · lt 0.00/3.50 · 99 ms`及蓝/橙分色40段镜头轨；`02_active.png`运行至`f 0059 · 2.46 s · lt 2.46/3.50 · 43 ms`，`pause`状态激活，水面微澜与角色飘带细腻推进，所有HUD信息清晰醒目。
- **玩法与手感**: 40个色块分镜条配合键盘快捷键（空格播停、方向键单帧/12帧步进、上下键切镜头、`1`–`4`跳四分之一片长）让检视整部短片的节奏与构图非常顺手；唯独`index.html`工作台缺少声音反馈且高复杂度镜头单帧耗时接近43–99ms。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在`index.html`工作台中接入预渲染音轨（或轻量Web Audio合成同步播放），消除实时预览静音遗憾
  - 在`src/workbench.js`与`src/main.js`中增加动态缩放开关（如`?s=0.5`按钮）及`visibilitychange`失焦暂停，降低99ms首帧冷启动与持续GPU负载
- **P1 中期玩法深度与内容扩展**:
  - 为各场景切换（`CITY`/`PASS`/`LAKE`/`SKY`）和`AnimePost`离屏RenderTarget补充`dispose()`资源回收与窗口`resize`重配逻辑，防止长时间拖拽调试显存累积
- **P2 长期架构与生态演进**:
  - 将镜面巨人层与8扇区Kuwahara着色器抽离为可复用的Three.js开源后处理插件，并增加触控手势支持以适配移动端浏览

---

<a id="game-kumiko-launch-film"></a>
### Kumiko Launch Film (`kumiko-launch-film`)

- **分类**: animation | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Astro, HTML5 Canvas 2D, HTML5 Video, SVG, CSS3
- **四维评分**: 综合 **8/10**（玩法 7.5 · 视听 8 · 手感 8 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=65.49%, Console Errors=0, Local 404=0
- **静态规模**: 36 文件, 4769.6 KB, 27 行 (含压缩/打包 JS)
- **一句话总评**: Astro与Canvas 2D构建的交互演示兼宣传片，61FPS零报错，惟视频藏于浮窗。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/kumiko-launch-film/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/kumiko-launch-film/02_active.png)

**1. 代码评审**
- **架构与实现**: 站点共含 36 个文件、约 4.88 MB（其中 video/kumiko-trailer.mp4 约 4.19 MB、video/kumiko-trailer-loop.mp4 约 105.7 KB，并自托管 Geist、Geist Mono、Instrument Serif 与 Caveat 字体）。前端由 Astro + Vite 构建为模块化压缩产物，核心渲染与窗口模拟引擎位于 _astro/desk.BkufCUMI.js（34.7 KB）：封装桌面合成器类 B（逻辑宽度 LW=1600、32:9 超宽比例，移动端自动切换 lite 模式 1100 宽与 1.6 比例，resize() 限制 devicePixelRatio <= 2），内置 u() 六种自适应分屏算法（focus、halves、thirds、studio、stack、columns）、y()/arrow() 的 ⌃⌥ 方向键状态机、zoneAt()/enableDrag() 的 QWE/ASD/ZXC 九宫格拖拽吸附、L() 程序化绘制 10 款桌面应用（含语法着色 P() 与文本换行缓存 D）、离屏网格渐变壁纸缓存 _wall 与 1/18 缩采样隐私模糊 drawWin()，以及基于 IntersectionObserver 的全局 rAF 调度器 U()。_astro/home.ctNnnt-N.js（11.5 KB）编排首屏 #heroMon 自动脚本演出与 #playMon 交互沙盒（关键词意图匹配 v()、快照撤销 snapshot()/restore() 与 Share-safe/Meeting/Focus 开关）；_astro/Trailer.astro_astro_type_script_index_0_lang.CiT5SpnU.js 负责右下角 #trailer 循环预览浮窗与 <dialog id="film"> 懒加载完整 46 秒宣传片。
- **代码亮点**:
  - 核心视觉、字体与交互沙盒零外部运行时依赖，借助 IntersectionObserver 门控全局 rAF 循环 U() 及 #try 区块懒初始化，并尊重 prefers-reduced-motion 与 navigator.connection.saveData，空闲功耗与加载开销控制出色。
  - desk.BkufCUMI.js 仅 34.7 KB 即在 Canvas 2D 中高保真还原 10 款 macOS 应用窗口、菜单栏、Dock 与四次方缓动动画，结合 DPR <= 2 钳制、壁纸离屏缓存与 document.fonts.ready 度量缓存清理，渲染锐利且帧率稳健。
- **缺陷与风险**:
  - 产品形态与 animation 赛道定位存在错位：实际抓取的是 Kumiko 官网着陆页（usekumiko.app），46 秒宣传片 kumiko-trailer.mp4 仅缩在右下角 212px 浮窗 #trailer 中，需主动点击才会打开 <dialog id="film">，首屏默认突出的是定价倒计时与交互桌面演示而非影片主舞台。
  - 窗口内页缺乏离屏缓存且存在外链退化风险：drawWin() 在非模糊状态下每帧直接调用 L() 全量重绘所有可见窗口的矢量与文本，多窗口动画叠加高分屏时存在重复光栅化开销；Launch.astro_astro_type_script_index_0_lang.DyFveyuv.js 在 localhost 下跳过 /api/v1/launch 且硬编码 Black Friday 截止时间戳 1796083199000，页脚 Product Hunt、MacPip 等第三方徽章仍指向外链域名，离线环境易出现外链图片失效。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 playable，帧率稳定在 61 FPS，像素变化率 pixelDiffPct 达 65.49%，非空白像素占比 nonBlankPct 为 99.35%（isBlank: false），consoleErrors、pageErrors 与 local404s 均为空数组，运行时零报错、零缺图，36 个本地资产与补齐的 2 个运行时资源协同正常。
- **画面与 HUD**: 结合 01_initial.png 与 02_active.png 实测画面来看：01_initial.png 呈现高水准浅色编辑风排版，顶部红点促销条配毛玻璃圆角导航栏，Instrument Serif 大标题以蓝色斜体强调 asking.，辅以 Caveat 手写体折扣标注与红色 SVG 动态删除线，右下角带“watch it with sound ↓”手写引导的黑色视频缩略浮窗辨识度极高；02_active.png 下滚后展示 32:9 超宽曲面显示器硬件边框，屏内渐变壁纸、macOS 菜单栏、彩虹流光命令条（Review PR 482 an 与 ⌥ Space 键帽）以及 Notes、Editor、Browser PR、Terminal、Slack 五窗口和底部 Dock 层次清晰、文字锐利。不过 02_active.png 也反映出顶部 sticky 导航条 nav.top 在滚动经过首屏按钮区时会直接压住 Buy for €7.20 与 Download for Mac 按钮文字，产生短暂视觉遮挡。
- **玩法与手感**: 就互动体验而言，首屏 #heroMon 的自动化指令演出（自动打字、展开 .kplan 布局方案并平滑分屏）配合 #try 区的 #playMon 沙盒带来了远超普通落地页的交互深度：支持鼠标拖拽触发 QWE/ASD/ZXC 九宫格吸附、悬停时按 ⌃⌥+方向键连续循环分屏、Share screen 实时离屏模糊私密窗口、Join a call 联动顶部摄像头绿灯与通话分栏，以及 Undo 快照回退；但若从“Launch Film 宣传片”视角审视，有声正片必须手动点击右下角浮窗才能展开模态框播放，核心影片的入口与沉浸感偏弱。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 增设“影院模式”直达入口或支持通过 URL 参数（如 ?play=film）首屏自动弹出 #film 视频播放器，并补充音量记忆与字幕轨道，避免核心宣传片被埋在右下角浮窗中。
  - 修复 nav.top 在滚动经过首屏 CTA 按钮时的半透明重叠遮挡（提高导航背板不透明度或调整首屏底部间距），并清理静态镜像中过期的 Black Friday 硬编码倒计时文案。
- **P1 中期玩法深度与内容扩展**:
  - 为 desk.BkufCUMI.js 中的窗口静态内容区域引入按窗口 ID 与尺寸键控的离屏 Canvas 缓存，仅在缩放、切页或光标闪烁时局部刷新，降低 60 FPS 多窗口动画的绘制耗时。
  - 扩展 #playMon 交互沙盒的自然语言意图词库与提示预设，并补充移动端触控拖拽及手势分屏交互，替代当前小屏下仅首屏静态图或首次交互才激活的保守策略。
- **P2 长期架构与生态演进**:
  - 完成页脚第三方徽章与 /api/v1/launch 接口降级数据的完全本地化，同时将窗口合成器 B 与应用绘制器 L 抽离为独立的“Canvas 2D 产品交互演示引擎”组件。
  - 打通视频时间轴与 Canvas 桌面模拟器的双向同步，使宣传片播放到对应镜头时用户可随时暂停并直接接管当前桌面窗口布局进行试用，实现“可交互宣传片”形态升级。

---
