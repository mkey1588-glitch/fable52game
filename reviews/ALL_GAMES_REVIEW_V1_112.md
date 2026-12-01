# fable52.games (aiarcade.games) 全量 112 款游戏代码评审、试玩评测与迭代报告

> 生成时间：2026-11-24T05:20:48.738Z | 本地服务入口：`http://127.0.0.1:3452` | 覆盖游戏总数：**112 / 112**

## 一、全库概览与实测统计

- **下载镜像分布**: `downloaded_single_file`: 28 · `downloaded_multifile`: 73 · `unreachable`: 3 · `partial_assets`: 8（共 5134 个文件，778.40 MB）
- **本地自动化试玩状态**: `playable`: 73 · `playable_with_warnings`: 31 · `broken`: 3 · `needs_backend_or_media`: 5
- **技术栈分布（静态检测）**: Web Audio API: 93 · Canvas 2D: 82 · WebGL: 61 · Three.js: 40 · glTF / 3D Assets: 23 · WebGL2: 14 · Three.js (170): 8 · WebAssembly: 8 · Three.js (187): 6 · Three.js (180): 5 · Three.js (186): 5 · Rapier Physics: 3 · SVG: 3 · Three.js (0.160.0): 3 · React: 3 · Three.js (0.170.0): 2 · MediaPipe: 2 · WebGPU: 2 · Three.js (169): 1 · Cannon.js: 1 · Three.js (0): 1 · PixiJS: 1 · Next.js: 1
- **全库平均评分**: 综合 **7.48** / 玩法 7.52 / 视听 7.58 / 手感 7.24 / 代码质量 7.67

### 各类别平均表现

| 分类 | 游戏数 | 综合均分 | 玩法 | 视听 | 手感 | 代码 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Shooter (射击) | 17 | 7 | 7.15 | 7.29 | 6.65 | 7.15 |
| Action & Adventure (动作冒险) | 40 | 7.39 | 7.47 | 7.49 | 7.16 | 7.6 |
| Racing & Flying (竞速飞行) | 16 | 7.84 | 7.84 | 7.94 | 7.63 | 8.09 |
| Strategy & Sim (策略模拟) | 14 | 7.14 | 7.39 | 6.89 | 6.86 | 7.46 |
| Puzzle & Casual (益智休闲) | 30 | 7.57 | 7.57 | 7.68 | 7.4 | 7.67 |
| Explore & Sandbox (探索沙盒) | 23 | 8.02 | 7.85 | 8.13 | 7.85 | 8.07 |

## 二、Top 15 高分标杆与高迭代潜力作品

| 排名 | 游戏 | 综合 | 玩法/视听/手感/代码 | 运行状态 | 一句话总评 |
| ---: | --- | ---: | --- | --- | --- |
| 1 | [MOTHLIGHT // Vesper-9](#game-mothlight) | **9** | 8.5/9.5/8.5/8.5 | `playable` | 单文件内实现雨夜霓虹反射、动态降采样与漂移氮气竞速，视听与工程完成度堪称惊艳。 |
| 2 | [What the Water Keeps](#game-what-the-water-keeps) | **9** | 8.5/9.5/9/9 | `playable` | 水彩水粉着色与纯合成音景交融的八重夜航诗意小品，移动端单通道优化极具标杆意义。 |
| 3 | [Evensong](#game-evensong) | **9** | 8.5/9.5/9/9.5 | `playable` | 本批次工程与视听标杆之作，具备 HDR 多pass 后处理、真水面反射波纹与电影级音画协同。 |
| 4 | [Tidebell 潮钟](#game-tidebell) | **9** | 8.5/9.5/9/9 | `playable` | 深海体积光束、程序化焦散与水下物理声学共振的视听奇迹，单文件工程巅峰之一。 |
| 5 | [Black Tide](#game-black-tide-hdab0j) | **9** | 8.5/9.5/9/8.5 | `playable` | 单文件 WebGL2 标杆之作：程序化手部 IK、雨水着色器与工业级港口枪战氛围惊人。 |
| 6 | [Papertrails](#game-papertrails) | **9** | 8/9.5/9/9 | `playable` | 纸艺立体书美学与物理折叠、声效合成俱臻上乘的Three.js探索佳作。 |
| 7 | [Last Return](#game-last-return) | **9** | 9/9/8.5/9 | `playable` | 原生WebGL2激光点云与盲眼声学猎手精密咬合的硬核恐怖工程标杆之作。 |
| 8 | [Saltwake — The Drowned Abbey](#game-saltwake) | **9** | 8.5/9/8.5/9 | `playable` | 单文件交付的惊艳之作，兼具哥特 3D 渲染、空间音频与软件光栅回退机制。 |
| 9 | [Boo-mas](#game-boo-mas) | **9** | 9/9.5/9.5/9 | `playable` | 零贴图零音频的Three.js圣诞杰作，球面圈灯玩法、音画与打磨俱佳。 |
| 10 | [Escape the Fable](#game-escape-the-fable) | **9** | 9/8.5/8.5/9 | `playable` | 工程与谜题生成俱佳的复古 3D 密室，附带求解校验与关卡工坊，堪称网页解谜标杆。 |
| 11 | [Liquid Labyrinth](#game-liquid-labyrinth) | **9** | 8.5/9/9/8.5 | `playable` | 晶莹剔透的双画布 3D 重力液体迷宫，自定义着色器与回放系统打磨极佳。 |
| 12 | [うしろのハニワ (The Haniwa Behind You)](#game-ushiro-no-haniwa) | **9** | 9/8.5/9/9.5 | `playable` | 纯 CPU 软件光栅渲染与状态空间死局检测兼具，把“木头人”视线谜题做成了迷宫神作。 |
| 13 | [The Tallow Deep](#game-the-tallow-deep) | **9** | 9/9/9/9 | `playable` | 单文件实现 WebGL2 HDR 光影与十层哥特恐怖地牢，系统深度堪称标杆。 |
| 14 | [Crash Quota](#game-crash-quota) | **9** | 9/8.5/9/9.5 | `playable` | 零外部依赖自研 WebGL2 渲染与实车形变物理，工程与手感均达全批顶尖水准。 |
| 15 | [HIGHLINE — A Rooftop Run at Golden Hour](#game-highline) | **9** | 8.5/9/8.5/9 | `playable` | 工程与手感俱佳的第一人称 3D 跑酷标杆，黄金时刻光影与 120Hz 物理表现突出。 |

## 三、跨项目工程共性洞察（AI 单文件生成游戏的优势与顽疾）

1. **优势共性**：大量 3D 作品熟练运用 Three.js + WebGL 程序化纹理（Canvas2D 生成法线/粗糙度贴图）与 Web Audio API 零外部资源音色合成，无需外部模型/音频 CDN 即可实现高氛围光影与反馈。
2. **常见工程隐患**：部分单文件作品在动画主循环中频繁 `new THREE.Vector3/Matrix4` 产生 GC 抖动；部分作品缺少 `deltaTime` 上限钳制（切标签页恢复后易穿透穿模）、缺少 `PointerLockError` 降级与 WebGL 上下文 `dispose()` 清理；多文件外链作品若使用根绝对路径（`/assets/...`）在子路径镜像时易出现 404（本本地服务已通过内存重写 + Referer 兜底修复）。
3. **共性迭代方向**：补齐触控端虚拟摇杆与 UI 缩放、加入 `localStorage` 存档与 Ghost/Leaderboard、拆分音频/物理/渲染模块并引入固定时间步长物理更新。

## 四、112 款游戏总索引表

| # | 游戏 | 托管 | 运行状态 | 综合 (玩/视/手/码) | 技术栈 | 一句话总评 |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | [Saltline](#game-saltline-fable-5-2-fps) | author-hosted | `playable` | **8.5** (8.5/9/8.5/8.5) | Three.js (r180), WebGL2, Canvas 2D | 单文件浏览器 FPS 标杆，雨夜港口光影、机械生物动作与枪械手感俱佳。 |
| 2 | [Pocket Soccer 3D](#game-pocket-soccer-3d) | author-hosted | `playable_with_warnings` | **7** (7.5/6.5/7/6.5) | Three.js, WebGL, Canvas 2D | 规则完备的七人制 3D 掌上足球，但单文件臃肿且缺乏帧间隔钳制与资源释放。 |
| 3 | [MOTHLIGHT // Vesper-9](#game-mothlight) | self-hosted | `playable` | **9** (8.5/9.5/8.5/8.5) | Three.js, WebGL, GLSL | 单文件内实现雨夜霓虹反射、动态降采样与漂移氮气竞速，视听与工程完成度堪称惊艳。 |
| 4 | [Saltline Brawl](#game-saltline-brawl) | author-hosted | `playable` | **6.5** (7/6/6.5/7.5) | Canvas 2D, Web Audio API | 仅 716 行原生 JS 实现扎实清版格斗手感，但美术较为原型化且 AI 与关卡体量尚属 Demo。 |
| 5 | [重庆（试玩版）· CHONGQING](#game-chongqing) | author-hosted | `playable_with_warnings` | **8.5** (8.5/9/8/9) | Three.js, glTF / 3D Assets, WebGL2 | 工业级三维山城沙盒与硬核驾驶计时赛，渐进式资源调度与动态遮挡裁剪工程水准极高。 |
| 6 | [黑神话：悟空 · 虎先锋](#game-wukong-tiger-vanguard) | author-hosted | `playable_with_warnings` | **8.5** (8.5/8/8/8.5) | Three.js r186, three-mesh-bvh, glTF / GLB | 工程完成度极高的同人 3D Boss 战，行为树、BVH 碰撞与三棍势体系俱全，唯部分特效贴图缺失。 |
| 7 | [青云宗 · 御剑采灵](#game-qingyun-sword-flight) | self-hosted | `playable` | **8.5** (7.5/9/8.5/8.5) | Three.js, WebGL, Canvas 2D | 水墨开篇化彩卷的仙侠御剑佳作，体积云海与镜面湖泊在单文件 2.2 MB 内实现极高水准。 |
| 8 | [天师摇人](#game-tianshi-yaoren) | author-hosted | `playable` | **8.5** (9/8.5/8.5/8.5) | Canvas 2D, Web Audio API | 中式民俗美术与老虎机+合成塔防机制完美融合，完成度极高的策略佳作。 |
| 9 | [What the Water Keeps](#game-what-the-water-keeps) | author-hosted | `playable` | **9** (8.5/9.5/9/9) | Three.js, glTF / 3D Assets, WebGL | 水彩水粉着色与纯合成音景交融的八重夜航诗意小品，移动端单通道优化极具标杆意义。 |
| 10 | [几猫3A大作](#game-jimao-cs) | self-hosted | `playable` | **8** (8/8.5/7.5/7.5) | Three.js (r180), WebGL2, Canvas 2D | 基于 Saltline 的完整中文化改版，全本地化可玩但帧率略低且原创度有限。 |
| 11 | [鹈鹕骑单车 · Pelican on a Bike](#game-pelican-on-a-bike) | author-hosted | `playable` | **8.5** (7.5/9.5/8.5/8) | Three.js (186), WebGL, GLSL Shaders | 零外部贴图纯程序化构建的 3D 海岸单车奇观，海浪天光与物理细节令人惊叹。 |
| 12 | [LUMEN REEL ― まわる灯台と三つの海路](#game-lumen-reel) | author-hosted | `playable` | **8.5** (8.5/8.5/8/8.5) | Canvas 2D, Web Audio API, Vanilla JS | 灯塔光学折射搭配轮盘构筑创意独到，海浪声景合成与光束演算精良。 |
| 13 | [Dustfall](#game-dustfall) | author-hosted | `playable` | **7.5** (8.5/7/7/7.5) | Three.js, glTF / 3D Assets, WebGL | 六章体量扎实、系统丰富的开放世界西部 RPG，但美术精细度、帧率与指针适配仍有打磨空间。 |
| 14 | [Evensong](#game-evensong) | author-hosted | `playable` | **9** (8.5/9.5/9/9.5) | Three.js r186, GLSL, glTF / GLB | 本批次工程与视听标杆之作，具备 HDR 多pass 后处理、真水面反射波纹与电影级音画协同。 |
| 15 | [雾锁山门](#game-wusuo-shanmen) | author-hosted | `playable_with_warnings` | **7.5** (7.5/8.5/7/7.5) | Three.js r170, GLSL, glTF / GLB | 国风山门夜景美术与自定义着色器惊艳，但默认 22 万株草与体积雾在核显/软件渲染下帧率跌至 19 FPS 且音频全 404。 |
| 16 | [BLAMELESS](#game-blameless) | author-hosted | `playable_with_warnings` | **7** (7.5/7.5/6/7) | Three.js (r187), WebGL, Canvas 2D | 程序员值班题材创意十足，但开场过长且存在多处语音与接口 404。 |
| 17 | [Tidebell 潮钟](#game-tidebell) | self-hosted | `playable` | **9** (8.5/9.5/9/9) | Three.js, glTF / 3D Assets, WebGL | 深海体积光束、程序化焦散与水下物理声学共振的视听奇迹，单文件工程巅峰之一。 |
| 18 | [SUBLEVEL 07](#game-sublevel-07-fps-repro) | self-hosted | `playable` | **8.5** (7.5/9/8.5/9) | Three.js (0.170.0), WebGL, Canvas 2D | 128 KB 未混淆单文件写就的 AAA 级视觉工程奇迹，光影反射惊艳但内容偏短。 |
| 19 | [Bayhaven](#game-bayhaven) | author-hosted | `broken` | **2** (2/2/2/2) | Three.js, WebGL | 外部托管地址离线导致抓取失败（broken），无法完成本地源码审计与实机试玩验证。 |
| 20 | [Graveyard Shift](#game-graveyard-shift) | author-hosted | `playable` | **6.5** (7/7.5/5.5/7) | Three.js (r187), WebGL2, Canvas 2D | 软阴影着色器与题材底蕴扎实，但 2.45 MB 体积与漫长图形预加载拖累体验。 |
| 21 | [Ironvale](#game-ironvale) | author-hosted | `playable` | **7.5** (8/7/7/6.5) | Three.js, WebGL | 网页端难得的帝国式三时代 3D 即时战略作品，内容体量惊人但帧率与体积偏重。 |
| 22 | [飞车 3D](#game-feiche-3d) | author-hosted | `playable` | **7** (7.5/7/6.5/6.5) | Three.js (r169), WebGL, Canvas 2D | 玩法还原度颇高的单文件3D同人竞速，集气双喷齐全，但默认高画质拖累帧率。 |
| 23 | [运输船 3D](#game-transport-ship-3d) | author-hosted | `playable` | **7.5** (7.5/7.5/6.5/7.5) | Three.js (r186), WebGL, Canvas 2D | 高度还原 CF 运输船空间结构与蹲跳战术，但默认极致画质帧率仅 22 FPS。 |
| 24 | [Open Skies](#game-flight-simulator-nfljgw) | self-hosted | `playable_with_warnings` | **8** (8.5/7/8/8.5) | Three.js, glTF / 3D Assets, WebGL | 工程体量惊人的单文件六自由度全球飞行模拟器，教培完备但本地缺少高清资源与细腻地景。 |
| 25 | [NIGHTSHIFT: Survive the Midnight](#game-nightshift-fable) | author-hosted | `playable` | **8.5** (8.5/9/8.5/8.5) | Three.js, Rapier Physics, WebAssembly | 融合WASM物理、音轨合成与PBR雨夜渲染的标杆级网页赛车，仅少量UI叠字待修。 |
| 26 | [盐线行动 Online](#game-saltline-online) | author-hosted | `playable_with_warnings` | **3** (3/3/2.5/4.5) | Three.js (r180), WebGL2, Canvas 2D | 堆叠大量联机与外围模块，却因脚本路径 404 彻底卡死在启动门禁。 |
| 27 | [Duskline](#game-duskline-vxn7rh) | self-hosted | `playable` | **8** (7.5/8/8/9) | WebGL2, WebGL, GLSL | 93KB 零依赖纯手写 WebGL2 跑酷佳作，实例化批处理、自定义着色器与自适应降级俱全。 |
| 28 | [Undertow](#game-undertow-y8xvs5) | self-hosted | `playable` | **8.5** (8.5/8.5/8.5/8.5) | Three.js (r180), WebGL2, Canvas 2D | 暴雨夜港拖拽模拟佳作，物理子步、拖拽张力与纯合成声景结合紧实，完成度极高。 |
| 29 | [Arcfall Artillery](#game-arcfall-artillery-ho7odp) | author-hosted | `needs_backend_or_media` | **8** (8.5/8.5/7.5/7.5) | Canvas 2D, Web Audio API, PeerJS / WebRTC | 内容极度丰满的卡通弹道炮击佳作，像素地形破坏与软体/液体渲染令人惊艳。 |
| 30 | [MISREMEMBER](#game-misremember) | self-hosted | `playable` | **8.5** (8.5/9/8.5/9) | Three.js, glTF / 3D Assets, WebGL | 以视锥监测与模版缓冲传送门驱动的心理恐怖神作，闭眼穿墙与点头交互极具巧思。 |
| 31 | [TukTuk: وسّع يا باشا](#game-tuktuk) | author-hosted | `playable` | **7** (6.5/7.5/7/6.5) | Three.js (r187), WebGL, Canvas 2D | 全代码程序化构建的开罗街头突突车跑酷，美术风格鲜明但存在动态资源未销毁隐患。 |
| 32 | [海克斯大乱斗](#game-hextech-aram) | author-hosted | `broken` | **3** (3/2.5/2.5/3) | Web 端联机应用（源码不可达） | 作者自托管站点返回 HTTP 503 服务不可用，无法获取源码与试玩截图，当前处于完全中断状态。 |
| 33 | [Papertrails](#game-papertrails) | author-hosted | `playable` | **9** (8/9.5/9/9) | Three.js, WebGL2, glTF / 3D Assets | 纸艺立体书美学与物理折叠、声效合成俱臻上乘的Three.js探索佳作。 |
| 34 | [太阳系三维沙盘 · Solar System 3D](#game-solar-system-3d) | self-hosted | `playable` | **7.5** (7.5/7.5/7.5/8) | Three.js, WebGL, Canvas 2D | 天文数据扎实、比例双模切换流畅的WebGL太阳系科普沙盘，标签防遮挡与音频待补。 |
| 35 | [Black Tide](#game-black-tide-hdab0j) | self-hosted | `playable` | **9** (8.5/9.5/9/8.5) | Three.js (r180), WebGL2, GLSL Shaders | 单文件 WebGL2 标杆之作：程序化手部 IK、雨水着色器与工业级港口枪战氛围惊人。 |
| 36 | [烬堡 EMBERHOLD](#game-emberhold-xwn1lu) | self-hosted | `playable` | **6.5** (7/5.5/6/7.5) | Three.js (0.170.0), WebGL, Canvas 2D | 单文件硬核魂系架构与IK动作惊艳，但牢房点光与泛光严重过曝。 |
| 37 | [广州漂移](#game-gz-drift) | author-hosted | `playable_with_warnings` | **5.5** (6/5.5/4.5/7.5) | Three.js, WebGL, Canvas 2D | 源码湿地反射与漂移外卖设计扎实，但本地镜像因importmap路径404无法启动。 |
| 38 | [Shuttle Strike](#game-shuttle-strike) | author-hosted | `needs_backend_or_media` | **7.5** (7/8/7/7.5) | Three.js (0.160.0), MediaPipe, WebGL | 融合 MediaPipe 摄像头手势追踪与 240Hz 羽毛球物理的第一人称体育佳作。 |
| 39 | [三借芭蕉扇](#game-sanjie-bajiaoshan) | author-hosted | `playable` | **8** (8/8/7.5/8.5) | HTML5 Canvas 2D, DOM/CSS, Web Audio API | 架构严谨、国风美术考究的西游回合制RPG，规则逻辑与表现完全解耦。 |
| 40 | [Daedalus](#game-daedalus) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/8.5) | Canvas 2D, SVG, Web Audio API | 古希腊机械与神话交织的 30 关精巧谜题合集，视听仪式感与逻辑纯度俱佳。 |
| 41 | [Pocket Roads: Midnight Pass](#game-pocket-roads) | author-hosted | `playable` | **8** (7.5/8/8/8) | Three.js, glTF / 3D Assets, WebGL | 模块化ES6架构清澈、兼顾真实玩具车校准模式的阿尔卑斯计时赛，视听手感俱佳。 |
| 42 | [晶塔守卫](#game-crystal-tower-defense) | author-hosted | `playable_with_warnings` | **5** (6.5/4.5/3.5/8) | Three.js, WebGL, Canvas 2D | 塔防源码与着色特效极强，但相对路径导入映射在本地环境全部 404 致黑屏。 |
| 43 | [Sternenjäger](#game-sternenjaeger) | author-hosted | `playable` | **7.5** (7.5/7/7.5/8) | Canvas 2D, Web Audio API, Gamepad API | 紧凑精致的 40KB 单文件竖版科幻弹幕，确定性波次与纯合成音效完成度极高。 |
| 44 | [Hamster Colony](#game-hamster-colony) | author-hosted | `playable` | **8.5** (8/8.5/8.5/8) | Three.js (0.160.0), WebGL, Canvas 2D | 单文件自包含、AI生态闭环完整且UI仪表盘精致的低多边形仓鼠生态箱模拟器。 |
| 45 | [潮汐战线 Tidemark](#game-tidemark) | author-hosted | `playable_with_warnings` | **3.5** (3/2.5/4.5/4) | HTML5, Iframe Shell, CSS3 | 《高级战争》式战棋壳包装精致，但本地镜像缺失游戏本体文件导致仅显示黑屏。 |
| 46 | [Boo-mas](#game-boo-mas) | author-hosted | `playable` | **9** (9/9.5/9.5/9) | Three.js (187), WebGL, Canvas 2D | 零贴图零音频的Three.js圣诞杰作，球面圈灯玩法、音画与打磨俱佳。 |
| 47 | [Hanford Reach](#game-hanford-reach) | author-hosted | `playable` | **7** (5.5/7.5/7/8.5) | Three.js, WebGL | 哥伦比亚河废墟漫步光影极佳，但目前仅完成可探索场景，缺乏建造循环与音频。 |
| 48 | [骑手](#game-rider) | author-hosted | `playable_with_warnings` | **6.5** (7.5/7/5.5/8) | Three.js, WebGL, Canvas 2D | 外卖叙事与着色器管线野心勃勃，但本地镜像路径断裂导致首屏黑屏。 |
| 49 | [Ripcore](#game-ripcore) | author-hosted | `playable` | **8** (8/8.5/8/7.5) | Three.js, WebGL, glTF | 物理碰撞、DIY车库与竞技场视效俱佳的3D战斗陀螺对决。 |
| 50 | [LAST LIGHT — Rooftop Run](#game-last-light-rooftop-run) | author-hosted | `playable_with_warnings` | **7** (8/8/5.5/8.5) | Three.js (r170), WebGL, GLSL | 底层架构与物理管线堪称标杆，但因缺失贴图阻塞加载而未能进入实机试玩。 |
| 51 | [Harvest Standoff](#game-harvest-standoff) | author-hosted | `playable` | **7.5** (7.5/7/7/7.5) | Three.js, WebGL, Canvas 2D | 合家欢 5v5 农场水枪攻防战，规则与 Bot AI 颇具巧思，但画面偏简模积木且缺少静音与切屏暂停。 |
| 52 | [Circular Tic Tac Toe](#game-circular-tic-tac-toe) | author-hosted | `playable_with_warnings` | **8** (8/7.5/8/8.5) | SVG, Canvas 2D, Web Worker | 用 32 位位棋盘与置换表 Alpha-Beta 打造的环形四子棋，算法工程堪称教科书级。 |
| 53 | [Saltwake — The Drowned Abbey](#game-saltwake) | author-hosted | `playable` | **9** (8.5/9/8.5/9) | Three.js (r160), WebGL2, Canvas 2D | 单文件交付的惊艳之作，兼具哥特 3D 渲染、空间音频与软件光栅回退机制。 |
| 54 | [皮衣老黄](#game-chip-jacket) | author-hosted | `playable_with_warnings` | **5** (6.5/4/3.5/7.5) | Three.js, WebGL, Canvas 2D | 386 行浓缩核弹厂 3D 商战与发布会机制，却因父级路径依赖导致本地无法启动。 |
| 55 | [暖光玩具房 · V25](#game-warm-toy-room-v25) | author-hosted | `playable_with_warnings` | **5** (4.5/5.5/6/7) | Godot Engine (WebAssembly), WebGL2, Web Audio API | Godot加载壳与触控编辑器打磨精细，但270MB分片缺失导致本地未能进房。 |
| 56 | [MAKINAMON · 脉冲版](#game-makinamon-pulso) | author-hosted | `playable` | **8** (8.5/8.5/8/8) | HTML5 Canvas 2D, Web Audio API | 纯粹手写GBC像素引擎与四声道芯片音频极佳，唯高刷屏未锁步长。 |
| 57 | [Riftline](#game-riftline) | author-hosted | `needs_backend_or_media` | **8** (8/8/8/8.5) | Three.js, WebGL2, Canvas 2D | 模块划分教科书级清晰的 Three.js 英雄射击：3 段瞬移与时间回溯机制手感爽快。 |
| 58 | [Emberdeep](#game-emberdeep) | author-hosted | `playable` | **7.5** (8/8/7.5/7) | Three.js, WebGL, Canvas 2D | 功能完备的WebRTC联机3D地牢探索，着色器质感细腻但单包体量偏重。 |
| 59 | [Last Return](#game-last-return) | author-hosted | `playable` | **9** (9/9/8.5/9) | WebGL2, GLSL ES 3.00, Canvas 2D | 原生WebGL2激光点云与盲眼声学猎手精密咬合的硬核恐怖工程标杆之作。 |
| 60 | [BREACH · 运输船联机大厅](#game-breach-transport-ship-online) | author-hosted | `broken` | **2** (2/2/2/2) | 3D FPS, Multiplayer | 外链服务器返回 HTTP 503 导致源码与资源完全不可达，本地无法启动试玩。 |
| 61 | [SHUTTERPINE](#game-shutterpine) | author-hosted | `playable` | **8** (8/8/8/7.5) | Three.js, WebGL, glTF / 3D Assets | 镜头冻结机制与林雾叙事氛围俱佳的暗夜悬疑探险，细节适配仍有提升空间。 |
| 62 | [T-Minus](#game-t-minus) | author-hosted | `playable_with_warnings` | **7** (7.5/6.5/7/6.5) | HTML5, CSS3, WebRTC | 四人航天任务协作架构完整且 UI 质感突出，但缺失本地音频与部分立绘资产。 |
| 63 | [Duel Knights 骑士决斗](#game-duel-knights) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/8.5) | Three.js (0.160.0), WebGL, Canvas 2D | 本批次标杆级3D冷兵器剑斗，扫掠判招、习惯学习AI与金属视听俱精。 |
| 64 | [The Tallow Deep](#game-the-tallow-deep) | author-hosted | `playable` | **9** (9/9/9/9) | WebGL2, Canvas 2D, Web Audio API | 单文件实现 WebGL2 HDR 光影与十层哥特恐怖地牢，系统深度堪称标杆。 |
| 65 | [The County](#game-the-county) | author-hosted | `playable` | **8.5** (8.5/9/8.5/8.5) | Three.js, WebGL, Web Audio API | 地下生长机制与缅因州农场氛围独树一帜，气象着色器与排版质感属本批标杆。 |
| 66 | [Becario del Universo](#game-becario-del-universo) | author-hosted | `playable` | **7.5** (7.5/7.5/7.5/7) | Canvas 2D, Web Audio API | 幽默感十足的「宇宙无薪实习生」13 合 1 极速微游戏，触控体验明快俏皮。 |
| 67 | [Starship Dogfight](#game-starship-dogfight) | author-hosted | `playable` | **6.5** (7/7.5/6.5/6) | Three.js, WebGL2, Rapier Physics (WASM) | Rapier 物理与后处理炫酷的 3D 太空缠斗，但高面数与巨型贴图拖累帧率。 |
| 68 | [Boring Game](#game-boring-game-sf-bay-transit) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/8.5) | Three.js, WebGL, Web Workers | 真实地理数据驱动体素旧金山轨交规划，多线程建网与策略深度俱佳。 |
| 69 | [怒砸办公室](#game-office-smash) | author-hosted | `playable_with_warnings` | **6** (6.5/6/6/6) | Three.js, WebGL, Web Audio API | 单文件Three.js解压砸物爽游，音效反馈足但本地因依赖路径404未渲染。 |
| 70 | [Crash Quota](#game-crash-quota) | author-hosted | `playable` | **9** (9/8.5/9/9.5) | WebGL2, Canvas 2D, Web Audio API | 零外部依赖自研 WebGL2 渲染与实车形变物理，工程与手感均达全批顶尖水准。 |
| 71 | [夜市套圈](#game-night-market-ring) | author-hosted | `playable_with_warnings` | **6.5** (7/6.5/6.5/6.5) | Three.js, WebGL, Canvas 2D | 物理感与烟火气兼备的夜市套圈小品，受限于本地模块路径错误暂未渲染。 |
| 72 | [Apex Lap: Blender Edition](#game-apex-lap-blender) | author-hosted | `playable` | **7.5** (7.5/7.5/7/7.5) | Three.js, glTF / 3D Assets, WebGL | Blender glTF 建模与云天着色器拉满视觉表现，可惜零音频且物理步长未固定。 |
| 73 | [Apex Lap](#game-apex-lap) | author-hosted | `playable` | **7** (7.5/6.5/7.5/8) | Three.js, WebGL | 纯代码构建 120Hz 固定步长与曲率寻路 AI 的扎实原型，但缺音效且造型偏简陋。 |
| 74 | [Spillway Run](#game-spillway-run) | author-hosted | `playable` | **8.5** (8/9/8.5/8) | SVG, Web Audio API, Vanilla JS | 工业蓝图美学与 SVG 矢量质感堪称惊艳，可切换施工图纸叠加层颇具巧思。 |
| 75 | [HIGHLINE — A Rooftop Run at Golden Hour](#game-highline) | author-hosted | `playable` | **9** (8.5/9/8.5/9) | Three.js, WebGL, GLSL | 工程与手感俱佳的第一人称 3D 跑酷标杆，黄金时刻光影与 120Hz 物理表现突出。 |
| 76 | [Lantern Drift · 天燈漂流](#game-lantern-drift-astra) | author-hosted | `playable` | **7.5** (7/8/7.5/7) | React, HTML5 Canvas 2D, Web Audio API | 平溪天灯题材与浮世绘插画美感独树一帜，多语言本地化完善但节奏深度偏轻量。 |
| 77 | [清潮](#game-qingchao) | author-hosted | `playable_with_warnings` | **5.5** (6/5/5/7.5) | Three.js, WebGL2, EffectComposer | 双线割草源码机制扎实，但本地因相对 importmap 路径 404 导致全黑无法进局。 |
| 78 | [Blackburn Type D](#game-blackburn-type-d) | author-hosted | `playable` | **8.5** (8/9/8.5/8) | Three.js, glTF / 3D Assets, WebGL | 航空博物馆策展级 3D 历史飞行体验，交互模型鉴赏与人文叙事融合极佳。 |
| 79 | [Raptor Race](#game-raptor-race) | author-hosted | `playable_with_warnings` | **8.5** (8.5/9/8.5/8.5) | Three.js, WebGL, GLSL | 手绘质感 GLSL 着色与动态多轨配乐相得益彰，极具电影感的史前森林跑酷佳作。 |
| 80 | [Lantern Drift · 天燈漂流 (Claude Fable 5.2)](#game-lantern-drift-fable) | author-hosted | `playable` | **8** (7.5/8.5/8/7.5) | React, Canvas 2D, Web Audio API | 剪纸美术与多语言配置精良，资源与触控适配完整，玩法偏轻量无尽躲避。 |
| 81 | [Dusk Runner — Rooftop Time Trial](#game-dusk-runner) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/8.5) | Three.js, WebGL, glTF | 镜之边缘风第一人称 3D 跑酷计时赛，120Hz 物理与空间合批完成度极高。 |
| 82 | [Mall Action (Claude Fable 5.2)](#game-mall-action-fable) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/8) | WebGL, GLSL, Canvas 2D | 零外部素材的 8 位复古谍战佳作，自研像素引擎与 WebGL CRT 着色器兼顾流畅度与情怀。 |
| 83 | [挤地铁](#game-metro-rush) | author-hosted | `playable_with_warnings` | **7** (7.5/6.5/6.5/7) | Three.js, WebGL, Canvas 2D | 机制鲜活的早高峰人群推挤模拟，实例化渲染扎实但本地因依赖404未运行。 |
| 84 | [摸鱼大师](#game-moyu-master) | author-hosted | `playable_with_warnings` | **6.5** (6.5/6.5/6/6) | Three.js, WebGL, Canvas 2D | 脑洞十足的单指职场潜行小品，因依赖404本地未加载且角色倾身动画被误注释。 |
| 85 | [夕陽郵航 (Sunset Airmail)](#game-xiyang-youhang-astra) | author-hosted | `playable_with_warnings` | **5** (4.5/4.5/5/6) | Canvas 2D, SVG, HTML5 | 街机外壳与无障碍工程细腻，但因 ../../assets/ 路径硬编码 404 且无降级方案导致本地完全卡死。 |
| 86 | [吃啥拉啥](#game-eat-and-go) | author-hosted | `playable_with_warnings` | **5** (6.5/6.5/3.5/7) | Three.js, WebGL, EffectComposer | 源码设计脑洞大开且实例化架构精良，但因相对路径 importmap 失效导致本地黑屏报错。 |
| 87 | [Mall Action (Claude Opus 5.5)](#game-mall-action-opus) | author-hosted | `playable` | **8** (8.5/8/8/7.5) | PixiJS, WebGL, WebGPU | 基于 PixiJS v8 的多场景复古商场动作游戏，玩法完整且 60 帧稳跑，惟引擎包体偏重。 |
| 88 | [Escape the Fable](#game-escape-the-fable) | author-hosted | `playable` | **9** (9/8.5/8.5/9) | Three.js (r187), WebGL, Canvas 2D | 工程与谜题生成俱佳的复古 3D 密室，附带求解校验与关卡工坊，堪称网页解谜标杆。 |
| 89 | [Santa Express: Chimney Panic!](#game-santa-express) | author-hosted | `playable` | **8** (7.5/9/8.5/8) | Three.js, WebGL 2, Web Audio API | 月夜极光北欧雪村 3D 表现力出众，动态分辨率与资源回收机制成熟。 |
| 90 | [Mini RPG](#game-mini-rpg) | author-hosted | `playable_with_warnings` | **7.5** (8/7.5/7/7.5) | Canvas 2D, Web Audio API, HTML5 Audio | 传统像素回合制内容扎实，意图预告与无尽塔出彩，但音频探测引发较多 404。 |
| 91 | [Gabriel's Sweet Town](#game-gabriels-sweet-town) | author-hosted | `playable_with_warnings` | **8** (8/8/8/8) | SVG, DOM, Web Audio API | 纯SVG+DOM模块化打造的儿童过家家离线沙盒，触屏交互温和流畅。 |
| 92 | [搓澡大师](#game-scrub-master) | author-hosted | `playable_with_warnings` | **7** (7.5/6.5/6.5/7) | Three.js, WebGL, Canvas 2D | 实时泥垢纹理与泥条物理极具创意，工程结构精干但本地因依赖404未渲染。 |
| 93 | [EarthFM · Listening Game](#game-earthfm) | author-hosted | `playable` | **5.5** (5/6.5/5/5.5) | Next.js, React, Turbopack | NASA 地球数据听觉化立意新颖，但本地镜像缺失 JS 分片与音频资源导致无法进入正戏。 |
| 94 | [Rufus Crush](#game-rufus-crush) | author-hosted | `playable_with_warnings` | **7.5** (7.5/7.5/7.5/7.5) | WebAssembly, WebGL2, Web Audio API | Rust/WASM驱动的千关离线三消，PWA完备但受限于404脚本及竖屏黑边。 |
| 95 | [The Long Climb](#game-the-long-climb) | author-hosted | `playable` | **7.5** (8/6.5/7/7.5) | Three.js, WebGL, Canvas 2D | 以黄仁勋创立 NVIDIA 为蓝本的 3D 开放世界商战模拟，系统硬核但跨纪元镜像缺失。 |
| 96 | [相亲角速配](#game-matchmaking-corner) | author-hosted | `playable_with_warnings` | **5.5** (6.5/6/4.5/6) | Three.js, WebGL, Canvas 2D | 题材接地气且卡片逻辑清晰，但镜像 importmap 路径断链导致本地直接无法启动。 |
| 97 | [切りもどし ― 鋏と春の小さな鉢 (Cutting Back)](#game-kirimodoshi) | author-hosted | `playable` | **8.5** (8.5/9/8.5/9) | Canvas 2D, Web Audio API | 独具和纸墨韵的盆栽修剪解谜，顶端优势规则与零素材古筝合成音效精巧迷人。 |
| 98 | [MAPLE RUN](#game-maple-run) | author-hosted | `playable` | **8.5** (8/9/8/8) | PlayCanvas, WebGPU, WGSL | WebGPU 与 3D 高斯泼溅骨骼驱动技术的先锋应用，秋日铁道跑酷视效惊艳。 |
| 99 | [Fault Line Echoes](#game-fault-line-echoes-hkbbj1) | self-hosted | `needs_backend_or_media` | **8** (8/8/7.5/7.5) | Three.js, Rapier Physics, WebAssembly | 集级联阴影与 Rapier 物理的 3D 开放冒险，实测 27 帧且联机依赖后端。 |
| 100 | [Mall Action](#game-mall-action-astra) | author-hosted | `playable` | **7** (8/8/6/7) | Canvas 2D, Web Audio API, Gamepad API | 像素美术与代码结构最清澈的《商场特工》实现，但无缓存逐像素 fillRect 渲染导致实测仅 3 FPS。 |
| 101 | [ぽん、と森は灯る (Pon, the Forest Lights Up)](#game-pon-to-mori-wa-tomoru) | author-hosted | `playable` | **8.5** (8.5/9/8/8.5) | Canvas 2D, Web Audio API | 诗意十足的暗夜森林孢子弹射游戏，120Hz 物理引擎与五声音阶合成音景浑然一体。 |
| 102 | [ひとつぶ庭園 (One-Grain Garden)](#game-hitotsubu-teien) | author-hosted | `playable` | **8.5** (8/8.5/8/8.5) | Canvas 2D, Web Audio API, Cellular Automata | 78KB纯原生落沙细胞自动机解谜诗篇，物理反应、声景与夜庭美学高度统一。 |
| 103 | [Лисёнок и огненный жёлудь](#game-lisenok-game) | author-hosted | `playable` | **8** (8/7.5/7.5/8) | HTML5 Canvas 2D, Web Audio API, Vanilla JS | 86KB 单文件零依赖还原经典平台跳跃手感，物理调校与芯片音乐完成度极高。 |
| 104 | [柑仔的晚霞航空信](#game-ganzi-wanxia-hangkongxin) | author-hosted | `playable_with_warnings` | **5.5** (5.5/4.5/5.5/7) | Canvas 2D, Web Audio API | 源码兼顾无障碍与触控，但硬编码路径导致本地镜像全图 404 无法开玩。 |
| 105 | [捏泡泡纸](#game-bubble-wrap) | author-hosted | `playable_with_warnings` | **5.5** (6.5/6.5/4.5/6) | Three.js, WebGL, GLSL Shaders | 三维实例化泡泡与连环爆破手感设计扎实，但与同作者另一作品一样因 importmap 404 本地瘫痪。 |
| 106 | [ひつじが いっぴき (One Sheep: Koro the Sheepdog's Day)](#game-hitsuji-ga-ippiki) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/8.5) | Canvas 2D, Web Audio API, Vanilla JS | 核心驱赶力学克制而精妙，手绘绘本画风与无外部素材合成音效完成度极高。 |
| 107 | [Rawza Ring](#game-rawza-ring) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/8.5) | Three.js, WebGL, Canvas 2D | 基于真实 OSM 路网与自绘马赛克清真寺打造的黄金时刻街道赛标杆。 |
| 108 | [Liquid Labyrinth](#game-liquid-labyrinth) | author-hosted | `playable` | **9** (8.5/9/9/8.5) | Three.js, WebGL, GLSL Shaders | 晶莹剔透的双画布 3D 重力液体迷宫，自定义着色器与回放系统打磨极佳。 |
| 109 | [うしろのハニワ (The Haniwa Behind You)](#game-ushiro-no-haniwa) | author-hosted | `playable` | **9** (9/8.5/9/9.5) | Canvas 2D, Software Raycaster, Web Audio API | 纯 CPU 软件光栅渲染与状态空间死局检测兼具，把“木头人”视线谜题做成了迷宫神作。 |
| 110 | [EMBERDEEP ― 燈守りの坑道 (Lampkeeper's Mine)](#game-emberdeep-tomoshimori) | author-hosted | `playable` | **8.5** (8.5/8.5/8.5/9) | Canvas 2D, Web Audio API | 零外部素材的纯 Canvas 动作 RPG 佳作，确定性仿真与冷暖光影表现俱佳。 |
| 111 | [Jester](#game-jester) | author-hosted | `needs_backend_or_media` | **7.5** (7.5/8.5/8/7.5) | MediaPipe, Three.js, Canvas 2D | 手工艺剪贴画美术极具感染力，融合姿态识别与剪辑合拍的派对点子出彩。 |
| 112 | [REEL DELVE ― まわる迷宮と三人の旅](#game-reel-delve) | author-hosted | `playable` | **8.5** (8.5/8/8.5/9) | Canvas 2D, Web Audio API, Vanilla JS | 把老虎机转轴与三人地下城编队完美融合，纯逻辑推演架构极其扎实。 |

## 五、逐款详细代码评审、试玩评测与迭代建议（112 款完整版）

<a id="game-saltline-fable-5-2-fps"></a>
### Saltline (`saltline-fable-5-2-fps`)

- **分类**: shooter, 第一人称射击 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r180), WebGL2, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=47, 像素变化=98.24%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 1390.2 KB, 6,194 行
- **一句话总评**: 单文件浏览器 FPS 标杆，雨夜港口光影、机械生物动作与枪械手感俱佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-fable-5-2-fps/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-fable-5-2-fps/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目采用 1390.2 KB（6194 行）单文件 HTML 打包结构，内嵌 Three.js r180 与完整自研子系统。渲染层通过 low 到 ultra 四档预设动态调节分辨率缩放（scale 0.7–1.0）、MSAA（0–4x）、阴影贴图（2048–4096）、体积光步进（volSteps 12–40）、AO 与平面水洼反射；角色方面以程序化骨骼构建器 iu 驱动四旋翼无人机 Gull（Q_）与四足机械犬 Hound（Z_，内置双连杆逆运动学解算器 q_）；武器模块 dm 基于弹簧阻尼（pa/ma）处理 PAC-9 步枪后坐力、视角晃动与多段换弹关键帧，并全链路使用 Web Audio API 合成空间音效与枪声。
- **代码亮点**:
  - 程序化骨骼动画与 AI 协同设计出色：Hound 具备实时步态 IK（q_）与受击冲量反馈，Gull 与 Hound 共用令牌抢占（requestToken/releaseToken）与视野/警觉状态机（think），避免敌人扎堆齐射。
  - 高完成度渲染与第一人称武器细节：支持平面水洼反射、体积光束、雨丝粒子，PAC-9 枪械含三平面 PBR 材质、索引指形变、透明红点瞄具与枪口火焰着色器（N_），且源码含 96 处资源 dispose 清理与 DPR 上限钳位。
- **缺陷与风险**:
  - 主循环缺少时间步长钳位（dtClamp=false）与固定物理步长（fixedStep=false），在浏览器切换标签恢复或低帧率卡顿时可能造成位移穿透或弹簧系统（ma）失稳风险。
  - 未实现独立音频静音快捷键/开关（hasMuteToggle=false），且依赖外部 Google Fonts CDN；单文件 6194 行 esbuild 打包形态缺乏独立模块边界，后续多人或内容扩展维护成本偏高。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测稳定运行，平均帧率 47 FPS，主画布 1280x720 正常渲染（nonBlankPct 45.08%），点击 DEPLOY 后场景画面剧烈切换，像素变化率 pixelDiffPct 高达 98.24%；全程零 Console Error、零 Page Error、零本地 404 及外链报错，启动与部署极其稳健。
- **画面与 HUD**: 01_initial.png 首屏采用军事简报风深色排版，左侧 DEPLOY/SETTINGS/CONTROLS 与右下键鼠+触控双端按键图例层次清晰，仅居中背景巨型水印 SALTLINE 与前景 SALTLINE READY 略有字符重叠；02_active.png 进入四号泊位后表现惊艳，黄昏破云强光穿过雨幕与龙门吊，湿滑柏油路呈现清晰倒影，枪身棱角与反光极具质感，左下角任务标牌与底部 CONTROL 无线电字幕可读性强（仅长句尾部截断需留意）。
- **玩法与手感**: 围绕“切断堆场 A、库房 B、码头 C 三座上行中继并乘艇撤离”构建出紧凑的 4 分半潜入突围循环，切断中继后机械巡逻强度递增，无人机三连发与机械犬近身扑击形成良好压迫感。支持 PointerLock（含错误监听）及移动端双拇指虚拟摇杆与开火/瞄准/换弹/跳跃触控按键，桌面与手机端均有可玩性。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在主循环中补充 dt = Math.min(rawDt, 0.05) 步长钳位，并为弹簧与物理更新引入子步或固定步长，防止切后台/掉帧引起的穿模与抖动。
  - 补充 M 键及设置面板内的全局静音开关，同时优化标题页背景水印透明度与无线电字幕自动换行，消除文字重叠与尾部截断。
- **P1 中期玩法深度与内容扩展**:
  - 在 PAC-9 步枪之外增加副武器（战术手枪/霰弹枪）或投掷物（EMP 手雷瘫痪 Hound 护盾），丰富中继防守战的战术破局手段。
  - 增加多难度档位、局内战术小地图/中继方向引导脉冲，以及结算后的分项评分排行榜本地持久化。
- **P2 长期架构与生态演进**:
  - 拆解单文件打包架构为可复用的模块化引擎工程，剥离外部字体依赖以支持离线 PWA。
  - 基于现有港口关卡结构拓展多张码头/货轮夜间地图，并探索轻量级双人合作 PvE 联机模式。

---

<a id="game-pocket-soccer-3d"></a>
### Pocket Soccer 3D (`pocket-soccer-3d`)

- **分类**: 体育竞技, 足球模拟, 策略 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API, PWA
- **四维评分**: 综合 **7/10**（玩法 7.5 · 视听 6.5 · 手感 7 · 代码 6.5）
- **实测遥测**: FPS=61, 像素变化=94.31%, Console Errors=1, Local 404=0
- **静态规模**: 4 文件, 1363.8 KB, 1,240 行 (含压缩/打包 JS)
- **一句话总评**: 规则完备的七人制 3D 掌上足球，但单文件臃肿且缺乏帧间隔钳制与资源释放。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pocket-soccer-3d/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pocket-soccer-3d/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用单文件 HTML 架构（1,396,529 字节、1,239 行），`<script #1>` 内嵌 Base64 启动图 `BG_DATA` 与音频数据，`<script #2>` 为 963 行游戏主逻辑，外部依赖 `cdnjs.cloudflare.com` 的 Three.js r128。通过 `ctex()` 在 Canvas 2D 动态绘制球场草皮条纹、看台观众与球衣背号贴图；使用 `makeBody()` 拼接圆柱与球体关节构建 7v7 球员模型；音频由 `initAudio()` 与 Web Audio API 合成（`noiseBuf`、`startCrowd`、`tone`）并叠加语音/音效；进度与名人堂通过 `localStorage` 的 `pocketSoccer3d.v2` 键持久化。
- **代码亮点**:
  - 足球规则与战术系统完整：内置 `FORMS` 阵型切换（2-3-1、3-2-1、2-2-2、1-3-2）、越位/犯规开关、红黄牌（`card()`）、点球大战（`pk`）、换人（`subs`）及 8 支递进 AI 球队（`LEVELS`）。
  - 移动端与离线体验考虑周全：提供 `manifest.webmanifest` 与图标、虚拟摇杆（`#joyZone`）与三键布局（`#btnA`/`#btnB`/`#btnC`），支持横竖屏视角切换、DPR 上限钳制（`Math.min(devicePixelRatio, 2)`）及 `visibilitychange` 自动存档与暂停。
- **缺陷与风险**:
  - 第 1230 行主动调用 `navigator.serviceWorker.register('sw.js')`，但离线镜像包中缺失 `sw.js`，导致本地试玩触发 `A bad HTTP response code (404) was received when fetching the script.` 报错；且 Three.js r128 仍依赖外链 CDN。
  - 主循环缺少时间步长钳制（`dtClamp=false`）与固定步长物理更新（`fixedStep=false`），高刷屏或切后台瞬间物理穿透风险较高；`disposeCount=0` 且 `innerHTML` 存在 2 处使用（第 1153 行表格拼接），长期多局运行存在显存与代码维护隐患。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器 1280×720 分辨率实测稳定 61 FPS，Canvas 正常渲染（非空白率 97.31%），启动前后像素变化率达 94.31%，无未捕获 Page Error；唯一异常为缺失 `sw.js` 产生的 1 条 404 Console Error。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`：`01_initial.png` 为高精度 AI 生成球场草皮与足球特写启动页，斜体粗体 `POCKET SOCCER 3D` 标题与右上角 `SOUND ON` 胶囊按钮清晰醒目；`02_active.png` 展示实时 3D 球场全景，双色条纹草坪、印有 `FABLE 5.2` 与 `ARENA ONE` 的场边广告牌、多层彩色看台与 7v7 球员阴影层次分明，但人物模型偏几何积木风、光照略显平淡。中央 `HALL OF FAME` 弹窗排版干净，黄色 `CONTINUE` 按钮对比度高。
- **玩法与手感**: 面向触屏设备优化到位，左手拖拽摇杆配合右侧传球/射门/铲球/切换与体力条反馈明确，同时暴露 `window.__game` 便于调试；但未在桌面端提供更直观的键鼠操作提示悬浮层，且试玩脚本点击进入后停留在名人堂弹层，实际盘带对抗中的球权粘滞感仍受非固定物理步长制约。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 `requestAnimationFrame` 主循环中增加 `dt = Math.min(dt, 0.05)` 钳制并拆分固定物理步长（如 60Hz），防止掉帧时足球穿模或 AI 瞬移。
  - 将 Three.js r128 与缺失的 `sw.js` 本地化或优雅降级，消除本地/弱网环境下的 404 脚本报错并实现真正离线可玩。
- **P1 中期玩法深度与内容扩展**:
  - 为桌面端补充键盘按键提示（如方向键/WASD + 射门/传球键位映射 HUD）并优化球员受击/铲球时的粒子尘土与镜头震动反馈。
  - 丰富球场天气与昼夜光照预设，升级球员骨骼朝向平滑插值与门将扑救动画过渡。
- **P2 长期架构与生态演进**:
  - 将 1.24MB 单文件拆分为模块化构建并引入 `BufferGeometry`/`Texture` 回收机制，降低低端机内存占用。
  - 基于 WebRTC DataChannel 或轻量 WebSocket 房间服探索 1v1 在线联机对战与自定义球队涂装分享。

---

<a id="game-mothlight"></a>
### MOTHLIGHT // Vesper-9 (`mothlight`)

- **分类**: racing | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, GLSL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=64, 像素变化=85.7%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 1143.9 KB, 4,830 行 (含压缩/打包 JS)
- **一句话总评**: 单文件内实现雨夜霓虹反射、动态降采样与漂移氮气竞速，视听与工程完成度堪称惊艳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mothlight/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mothlight/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作打包为单个 1.14 MB 的自包含 HTML 文件（4,830 行，isMinified=true，内联 Three.js r170、程序化几何体与多套自定义 GLSL 着色器），零外部 CDN 依赖。内部采用主 WebGL 渲染画布配合 2D 小地图/罗盘辅助画布（共 3 个 Canvas），涵盖 5 大街区、12 道光门路线、交通车辆碰撞、Q 键城市脉冲扫描与地方存储进度持久化。
- **代码亮点**:
  - 自研着色器表现力极强：车辆与雨夜湿滑路面实现基于环境贴图（uEnv）与菲涅尔反射（pow(1.0 - ndv, 4.0)）的清漆高光、刹车尾灯爆发（uBrake）、Q 键扩散光环（pulseRing(vWorld)）、指数雾效（applyFog）及随机雷电闪烁（uFlash）。
  - 自适应性能与物理鲁棒性出色：帧循环 Uu() 持续监测帧耗时（t > 0.026 连续超 90 帧时自动下调 pixelRatio 最低至 0.75 并重设渲染尺寸），Du() 在帧间隔大于 20ms 时自动开启 2 次物理子步进，且源码内含 51 处显式资源释放（disposeCount=51）。
  - 漂移充能与声学联动细腻：Space 手刹甩尾蓄积氮气、Shift 喷射加速，Web Audio 引擎（gn.engine）实时映射车速、油门、侧滑角与远景雷声（gn.thunder）。
- **缺陷与风险**:
  - 缺失 visibilitychange 自动暂停（hasVisibilityPause=false），切换浏览器标签页后声音与天气计时仍在后台推进。
  - 单文件 1.14 MB 压缩打包模式不利于团队协作维护，且缺乏移动端触控方向盘/踏板适配（hasTouchSupport=false）。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩状态 playable，1280x720 下以 64 FPS 流畅运行，像素变化率 85.70%，Console Errors、Page Errors 与 Local 404 均为 0。
- **画面与 HUD**: 01_initial.png 俯瞰雨夜霓虹线框摩天楼群与发光飞蛾，标题排版与世界观文案极具赛博浪漫感；02_active.png 进入 HALCYON CORE 街区实机视角，湿滑沥青路面倒映霓虹灯牌、车尾红色灯带锐利、前方青色光门与人行道持伞行人营造出极强的电影级雨夜氛围；四周科幻 HUD 布局合理（左上街区卡、顶部罗盘与 GRIP/BOOST 条、右上 ECHOES 0/12 与计时、左下网格路径小地图、右下数字时速表），仅发车瞬间中央大字横幅略微遮挡正前方视野。
- **玩法与手感**: 手刹漂移积攒氮气接直道冲刺的正反馈极佳，Q 键脉冲扫城与 R 键秒回上一道光门大幅降低了在立交与街区间迷路或卡死车流时的挫败感，C 键支持尾随/机盖双视角切换。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 监听 document visibilitychange 事件，失焦时自动暂停物理计时、引擎音频并清零按键状态。
  - 缩短起跑时屏幕正中央大字街区横幅的持续时间或上移至顶部罗盘下方，减少对正前方光门与车流的视野遮挡。
- **P1 中期玩法深度与内容扩展**:
  - 增加赛道模式选择（如自由巡航模式、与自身幽灵车竞速的 Time Attack 模式）以及更多高架桥与地下隧道立交路段。
  - 提供移动端虚拟油门/左右转向触控按钮与陀螺仪转向选项。
- **P2 长期架构与生态演进**:
  - 拆分为模块化工程源码并加入车辆涂装/性能调校车库，借助已有街区生态拓展警匪追逐或派送任务玩法。
  - 接入全局分段排行榜与每日天气/光门随机路线挑战。

---

<a id="game-saltline-brawl"></a>
### Saltline Brawl (`saltline-brawl`)

- **分类**: action | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API
- **四维评分**: 综合 **6.5/10**（玩法 7 · 视听 6 · 手感 6.5 · 代码 7.5）
- **实测遥测**: FPS=60, 像素变化=85.28%, Console Errors=0, Local 404=0
- **静态规模**: 3 文件, 33.9 KB, 716 行
- **一句话总评**: 仅 716 行原生 JS 实现扎实清版格斗手感，但美术较为原型化且 AI 与关卡体量尚属 Demo。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-brawl/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-brawl/02_active.png)

**1. 代码评审**
- **架构与实现**: 极简紧凑的 3 文件结构（index.html、src/ai.js、src/game.js，总计 716 行 / 33.9 KB，未混淆）。核心逻辑集中在 game.js（960x540 Canvas 2D），涵盖三段连击（jab -> cross -> upper）、空中飞踢、消耗血量的旋风大招（spinPaid）、4 个锁屏波次（WAVES）、可破坏木桶（BARRELS）、受击顿帧（hitstop）、震屏（shake）与 Web Audio 音效；敌人决策被独立抽离至 ai.js 的 chooseEnemyIntent(info)。
- **代码亮点**:
  - 打击反馈链路完整：利用 hitstop 期间保留输入缓冲（pressed 暂不清空）、攻击有效帧窗口（a0..a1）、护甲（armor）与击倒起身无敌帧（inv），以极小代码量做出了正宗清版动作手感。
  - 工程测试友好：ai.js 接口清晰且隔离了同屏攻击人数上限（attackersNow >= 2），game.js 底部暴露 window.__brawl.step(seconds, input) 支持无头自动化步进评测。
- **缺陷与风险**:
  - src/ai.js 仍留有未完成的 // TODO(you): this is a deliberately plain baseline... 占位注释，行为树过于朴素（Boss 港务长无视冷却无脑返回 attack，小兵缺少包抄站位与防空机制）。
  - 缺少基础产品化能力：无 Resize/DPR 高分屏适配、无 visibilitychange 自动暂停、无 localStorage 最高分持久化、无静音键与触控/手柄支持。
  - 音频仅含单次触发的噪声/方波/锯齿波 SFX，缺乏背景音乐与音效防重叠限流。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩状态 playable，960x540 画布满帧运行于 60 FPS，像素变化率 85.28%，Console Errors、Page Errors 与 Local 404 均为 0。
- **画面与 HUD**: 01_initial.png 展示暮色紫橙渐变港口剪影与 SALTLINE BRAWL 标题及底部键位提示；02_active.png 中主角 MARA 位于木板码头，左上角金黄血条配 ×2 生命数、顶部居中 7 位计分牌及中央 STAGE 1 — PIER NINE 提示清晰醒目，但角色与敌人完全由几何矩形/胶囊拼接（limb/pose），表现力偏原型 Demo 水准。
- **玩法与手感**: 四场锁屏遭遇战搭配 Dock Rat、Gull、带霸体的 Stevedore 及抡铁锚的港务长 Boss 节奏明快，命中小兵攒连击、危急时扣血换旋风清场的风险收益清晰；受限于单一关卡与单调几何画风，通关耗时较短。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 完善 src/ai.js：为敌人加入包抄槽位分配（左右夹击错峰）、针对跳跃玩家的防空反击，以及 Boss 港务长冲锋/重砸后的硬直破绽窗口。
  - 补充 visibilitychange 暂停、M 键静音、localStorage 最高分记录与画布 DPR 清晰度缩放。
- **P1 中期玩法深度与内容扩展**:
  - 扩充第 2、第 3 关（如集装箱货轮甲板与冷库仓库），引入可拾取近战武器（铁管/鱼叉）与投技（近身自动抓投）。
  - 使用 Web Audio 合成一套低保真合成器摇滚 BGM，并优化角色精灵轮廓与受击闪白帧表现。
- **P2 长期架构与生态演进**:
  - 支持本地双人同屏合作（P1 WASD + P2 方向键或 Gamepad），还原街机《恐龙快打》核心多人乐趣。
  - 引入多角色选择（如速度型与力量型船员）与无尽码头生存挑战模式。

---

<a id="game-chongqing"></a>
### 重庆（试玩版）· CHONGQING (`chongqing`)

- **分类**: explore, racing | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, glTF / 3D Assets, WebGL2, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8 · 代码 9）
- **实测遥测**: FPS=35, 像素变化=85.51%, Console Errors=1, Local 404=30
- **静态规模**: 194 文件, 22072.5 KB, 75,346 行
- **一句话总评**: 工业级三维山城沙盒与硬核驾驶计时赛，渐进式资源调度与动态遮挡裁剪工程水准极高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/chongqing/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/chongqing/02_active.png)

**1. 代码评审**
- **架构与实现**: 高度模块化未混淆 ES 架构，含 194 个文件（总计约 22.6 MB，75346 行），由 `js/main.js` 协调 `assets.js`（首屏缩略图 `assets_min/` 优先加载 + 后台 `A.upgrade()` 无缝替换高清纹理 + 国内 CDN 回退）、`world.js` / `terrain.js` / `hyd.js`（李子坝穿楼站台与洪崖洞烘焙光照贴图）、`drive.js`（基于侧偏角抓地曲线与分离轴 `sat()` 凸包碰撞的刚体驾驶）、`race.js`（计时赛、10Hz 幽灵车插值与二维码成绩卡 `cardPaint`）、`ssr.js` 及 `EffectComposer`（GTAO + Bloom + SMAA）。
- **代码亮点**:
  - `main.js` 的 `camCutPatch` 在片元着色器内从屏幕深度反推像素到镜头-车身连线管径并按蓝噪抖动裁剪遮挡树叶，`updVegLamps` 每 4 帧动态筛选最近 12 盏路灯注入植被着色器，解决立体树冠挡镜头与夜林无受光两大痛点。
  - 极其完备的跨设备性能治理：内置 `bench()` 跑分、低画质像素上限、`main.js` 帧循环内自动关闭 `gtao`（<42 FPS）并进一步降至 0.75× 分辨率（<34 FPS），同时支持 36 次 Halton 抖动定格拍照 `stillStep()` 与离线电影渲染 `__cine`。
  - `race.js` 兼具在线排行榜接口与断网纯本地降级能力，支持前次最佳幽灵车重影对比与 3:4 竖版分享图生成。
- **缺陷与风险**:
  - 本地镜像试玩触发了大量 `/games/chongqing/assets2/` 资源 404（包括 `hyd2_wall.jpg`、`m_bigsuv.bin`、`m_cqsedan.bin`、`leafcards.webp` 等）及 1 条资源加载 Console Error，导致 `runtimeStatus` 降为 `playable_with_warnings`。
  - 重度后处理与城市场景使无头测试帧率停留在 35 FPS，且缺少 `visibilitychange` 后台切页暂停机制（`hasVisibilityPause=false`）。
  - 在 `01_initial.png` 开始页状态下，底部的模式切换栏文字隐约透显在左下/底部说明文字后方，存在轻微叠层干扰。

**2. 试玩评测**
- **运行与性能**: 本地运行状态 `playable_with_warnings`：无 `pageErrors`，但存在 1 条 404 Console Error 及 30+ 个 `assets2/` 路径的 `local404s`（源于后台高精度模型与升级贴图未随镜像完整下载）。核心场景仍可正常渲染，实测 35 FPS，像素变化率 85.51%，`nonBlankPct` 99.9%。
- **画面与 HUD**: `01_initial.png` 与 `02_active.png` 精准还原了蓝调时刻的洪崖洞吊脚楼群、嘉陵江游船倒影与高密度渝中天际线，灯火暖光与冷蓝夜空形成强烈戏剧张力。进入游览后底部胶囊工具栏集合了「1 无人机 / 2 坐轻轨 / 3 开车 / K 计时赛 / 4 自动游览 / 时段 / 天气 / 拍照 / 画质 / 中英文 / 静音」，信息密度虽高但排布紧凑有序；唯一需修整的是初始界面下模式栏尚未完全遮蔽而产生微弱文字重叠。
- **玩法与手感**: 兼顾「零门槛观光」与「技术向赛车」：玩家既可乘坐 6 节编组单轨列车穿越居民楼 6–8 层，也可随时按 `1-4` 无缝接管无人机或驾驶车辆沿滨江路与立交匝道飘移跑圈（支持手刹与 3 条 0.9–3.2 km 计时赛道），手机端亦提供触控驾驶按钮。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复开始页启动遮罩的层级与显隐时机（`started` 前彻底隐藏底部模式栏），消除 `01_initial.png` 底部文字重影。
  - 在离线/镜像环境中为 `assets2/` 升级清单补充容错回退（缺失时静默保留基础几何与 `assets_min/` 贴图而不报错），并添加 `visibilitychange` 自动暂停与静音。
- **P1 中期玩法深度与内容扩展**:
  - 针对桌面中端显卡进一步优化车辆与远景楼宇的 draw call 合批与实例化阴影剔除，将默认高画质帧率从 35 FPS 推进至 50+ FPS。
  - 在自由驾驶与计时赛中增加更多山城地标打卡点与轻轨时刻表同步交互提示，丰富「观光+玩法」耦合。
- **P2 长期架构与生态演进**:
  - 扩大渝中半岛可驾驶路网（如加入千厮门大桥跨江往返与更多立交多层环道），并支持多人联机幽灵车同屏飙车与自定义赛道标记分享。

---

<a id="game-wukong-tiger-vanguard"></a>
### 黑神话：悟空 · 虎先锋 (`wukong-tiger-vanguard`)

- **分类**: 动作, 3D Boss 战, 同人硬核 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js r186, three-mesh-bvh, glTF / GLB, WebGL, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=97.88%, Console Errors=1, Local 404=24
- **静态规模**: 1163 文件, 114767.8 KB, 199,516 行
- **一句话总评**: 工程完成度极高的同人 3D Boss 战，行为树、BVH 碰撞与三棍势体系俱全，唯部分特效贴图缺失。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/wukong-tiger-vanguard/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/wukong-tiger-vanguard/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用标准 ES Module 模块化工程（含 `importmap`、Three.js r186、`three-mesh-bvh` 及 24 个职责清晰的 `src/*.js` 模块，总体积约 57.6MB）。`assets.js` 定义了包含 `arena.glb`、自定义二进制 `collision.bin`（`WKC1` 格式）、`wukong.glb`、`tiger.glb`、三棍势/法术/变身/精魄在内的完整 glTF 资源清单，并支持无服务端资源时通过 `useLocalFolder()` 选取本地文件夹加载。`render.js` 使用 `PMREMGenerator` 生成天空渐变环境光（IBL）与 `ACESFilmicToneMapping`，并让太阳阴影视锥体随玩家移动（`followSun`）。`combat.js` 实现骨骼挂点胶囊体扫描（`HitTracker` + `segSegDist2`）与双方胶囊阻塞滑移（`blockMove`）；`boss.js` 还原了带行为树、EQS 走位（`EqsMoveTask`）、连招预算、根运动匹配（`LocoMatcher`）与铜头铁臂（`BUFF_STONE`）的虎先锋 AI。
- **代码亮点**:
  - 战斗判定与摄像机防穿墙严谨：利用 `MeshBVH` + `acceleratedRaycast` 加速 45 米内遮挡检测，并通过 `HitTracker` 对骨骼每帧位置做扫掠线段距离判定，避免高速挥棍漏判。
  - 系统还原度与性能意识兼顾：`main.js` 对时间步长钳制在 `1/20` 秒内，`Renderer` 对移动端自动降级为 `dpr <= 1` 与 `1024` 阴影贴图；`GameAudio`（`audio.js`）采用 32kHz Opus 解码与 40 声道上限控制并支持局部时停（`worldSlow`）。
- **缺陷与风险**:
  - 本地运行时 `assets/vfx/*.webp` 共 24 张粒子与法术特效贴图返回 404（如 `T_ImpactDust_01.webp`、`spells_ding.webp`），引发 `Texture marked for update but no image data found` 警告并削弱受击/定身光效表现。
  - Three.js r186 API 出现多处弃用警告（`THREE.Clock`、`PCFSoftShadowMap`、`BVH maxLeafSize`），且 `pointerLock` 缺少 `pointerlockerror` 容错处理；远景山体岩石在未加载高清/平滑法线处呈明显低模棱面。

**2. 试玩评测**
- **运行与性能**: 本地实测帧率稳定 61 FPS，无 Page Error，画面变化率达 97.88%；存在 24 个本地 VFX `.webp` 贴图 404 请求与 4 类 Three.js/BVH API 弃用 Console Warning。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`：`01_initial.png` 为极简深褐鎏金开屏（“黑神话：悟空 第二回 · 卧虎寺 · 虎先锋 就绪 点击开始”），字体排版考究；`02_active.png` 展现卧虎寺血池庭院实景，佛像石雕、石板地面与天命人背影光影写实度高，但左右两侧远景岩壁呈低面数几何棱面，与中景精细模型存在割裂。左下角葫芦（6 口）/血蓝棍势条、中下 `虎先锋` Boss 血条与右下角 6 格法术技能栏（定身、聚形、劈/立/戳、赤潮、棍花、广谋）及 4 个棍势豆可读性佳，但右上角常驻按键说明半透明面板面积较大，在默认视角下会遮挡部分枯树与天空。
- **玩法与手感**: 覆盖轻重棍蓄力、切棍势（`Z/X/C` 识破/风云转/退寸进尺）、完美闪身触发 `worldSlow`、定身术（`1`）、聚形散气假身嘲讽（`2` + `Boss.foe`）、赤潮变身（`4`）与精魄广谋（`F`），操作上限与黑神话原味极强；键位数量较多且缺少新手分段引导，首战学习成本偏高。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补齐或将缺失的 24 张 `assets/vfx/*.webp` 特效贴图（如 `T_ImpactDust_01.webp`、`spells_ding.webp`）内联为兜底程序纹理，消除 404 与 `Texture marked for update` 警告。
  - 为 `requestPointerLock` 增加 `pointerlockerror` 监听与提示，并将右上角帮助面板默认折叠或缩窄边距，减少战斗视野遮挡。
- **P1 中期玩法深度与内容扩展**:
  - 将 `THREE.Clock` 迁移至 Three.js r186 推荐的 `THREE.Timer`、将 `PCFSoftShadowMap` 替换为 `PCFShadowMap`，并把 `BVH` 的 `maxLeafSize` 更新为 `targetLeafSize`。
  - 为外围低模山岩启用平滑着色与雾效过渡（`FogExp2`），弱化远景多边形棱角感。
- **P2 长期架构与生态演进**:
  - 引入章节 Boss 连战模式（如虎伥、石先锋等）与难度/无伤挑战排行榜（接入 `localStorage` 战绩保存）。
  - 增加资源分包按需流式加载与 WebGPU 后端（`vendor/three/build/three.webgpu.js` 已预置在依赖中）的实验性渲染切换。

---

<a id="game-qingyun-sword-flight"></a>
### 青云宗 · 御剑采灵 (`qingyun-sword-flight`)

- **分类**: explore, racing | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 7.5 · 视听 9 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=47, 像素变化=96.02%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 2247.7 KB, 4,726 行 (含压缩/打包 JS)
- **一句话总评**: 水墨开篇化彩卷的仙侠御剑佳作，体积云海与镜面湖泊在单文件 2.2 MB 内实现极高水准。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/qingyun-sword-flight/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/qingyun-sword-flight/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件自包含 HTML（约 2.25 MB，4726 行），内嵌 Three.js r170、多通道后处理管线与程序化仙侠模型/音效系统。核心渲染函数 `du()` 串联了阴影覆写通道 `hr`、平面镜面湖泊反射通道 `kc`（通过 `uMirror = -1` 与 `Vt.scale.y = -1` 翻转场景）、主场景 `Zn`、体积云步进着色器 `Vc`（最多 40 步 raymarch）、径向丁达尔光束 `uu`、泛光模糊 `$c`/`Ts` 及最终合成着色器 `Ps`。
- **代码亮点**:
  - 开场水墨渲染转场（`Ps` 着色器中的 `uInk` 参数）通过 Sobel 边缘墨线、多层宣纸噪点与径向晕染将黑白水墨画无缝过渡为彩色仙境，艺术表现力极强。
  - 完善的运行守护机制：主循环内建 FPS 监控（连续低于 40 FPS 自动调用 `Uo('low', false)` 降画质）、`visibilitychange` 音频挂起与 `disposeCount=30`，同时原生兼容桌面键鼠与触屏双虚拟摇杆/升降按键。
- **缺陷与风险**:
  - `requestPointerLock()` 缺少 `pointerlockerror` 事件容错处理，在部分沙盒 iframe 或拒绝锁定的环境下未做显式提示降级（虽同时支持鼠标按住拖拽）。
  - 飞行物理（`Ng()`）与动画更新使用无固定时间步长的指数平滑插值，且全文件打包为单行压缩体量 2.25 MB，未拆分子模块不利于多人协作维护。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态 `playable`，1280×720 下实测 47 FPS，点击「开始御剑」后画面像素变化率高达 96.02%，0 Console Error、0 Page Error、0 本地 404，水墨到彩色的开场转场与物理飞行稳定流畅。
- **画面与 HUD**: `01_initial.png` 呈现惊艳的黑白水墨山峰与湖面倒影，搭配金色书法「青云宗」标题及半透明深青毛玻璃操作说明卡，双语对照清晰易读；`02_active.png` 切换至晴空云海与桃花峰峦，湖面精准倒映仙门、群山与灵气光球，屏幕上仅保留左上「灵气 0/20」、右上计时器、屏外灵气距离标记及右下「画质 高 / 声音 开」胶囊按钮，层次分明。
- **玩法与手感**: 围绕「收集 20 道灵气 -> 点亮青云宗山门 -> 穿门通关」展开，具备御剑尾迹 `Og()`、掠水波纹 `Co` 与浮空石撞击击退反馈，但核心循环较为单一，除避让慢速旋转浮空石外缺少加速冲刺、风环或限时挑战机制。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充 `pointerlockerror` 监听与优雅降级提示，并增加「重置位置/校准视角」快捷键防止穿模或方向迷失。
  - 加入剑气冲刺（如消耗灵力槽或冷却技能）与收集灵气时的短暂速度爆发，强化御剑破空的爽快感。
- **P1 中期玩法深度与内容扩展**:
  - 在 20 道灵气收集外增加「云海穿环竞速赛道」、多阶段飞行试炼（如限时穿过移动浮岩峡谷）及本地最佳通关记录。
  - 增加不同御剑外观（青霜剑、金乌剑等）与御剑姿态特写镜头选项。
- **P2 长期架构与生态演进**:
  - 将 4726 行单文件工程拆分为标准 Vite/ES 模块工程，引入鬼影竞速排行榜与多玩家云海同屏御剑漫游模式。

---

<a id="game-tianshi-yaoren"></a>
### 天师摇人 (`tianshi-yaoren`)

- **分类**: strategy, puzzle, 塔防, 老虎机肉鸽 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 9 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=93.04%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 115.1 KB, 939 行
- **一句话总评**: 中式民俗美术与老虎机+合成塔防机制完美融合，完成度极高的策略佳作。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tianshi-yaoren/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tianshi-yaoren/02_active.png)

**1. 代码评审**
- **架构与实现**: 5 个文件共 117,828 字节（939 行清晰 ES Module）：index.html 仅 8.5 KB 负责双端响应式排版（横竖屏自适应）；art.js（349 行）完全使用 Canvas 路径、径向渐变与描边函数在内存中程序化绘制桃木剑、糯米炮、雷公符、镇宅狮、招财猫、天师印、钟馗及 9 种妖怪（ghost、paper、jiangshi、maojiang、flyer、coffin、wuchang、bride、hanba），并通过 sprite(name, px, aura) 与 white(name, px) 按 DPR 缓存为离屏位图；game.js（512 行）驱动 600×840 逻辑战场、3×3 八卦功德机（8 条连线）、拖拽/点选炼化合成（最高 MAXL = 9 层，3 层觉醒）、12 种法宝 RELICS、五声音阶木鱼配乐（TUNE）与本地语音播放，且内置 bot(dt) 与 __merit.sim() 无头数值平衡压测器。
- **代码亮点**:
  - 极具巧思的矢量转位图缓存管线（art.js）：零外部图片依赖却呈现出精细的粗描边国风民俗画风，支持受击纯白剪影闪烁（white()）与不同倍率无锯齿缩放，性能与画质兼得。
  - 策略循环自洽且内置自动化平衡测试：摇人（消耗香火或保底返还）-> 4×3 阵地拖拽叠层觉醒 -> 三印连线触发「天师降临」钟馗清场切屏特效（drawCut）-> 波次间三选一改盘面概率（RELICS），并通过 __merit.sim(20) 在开发期验证通关数值曲线。
- **缺陷与风险**:
  - 静态检查显示缺少 visibilitychange 暂停处理，切出标签页后音频节拍调度 music() 与恢复瞬间的状态同步不够稳健；主循环在 2× 倍速下未使用固定物理子步，极端高攻速下弹道命中判定精度有限。
  - 本地镜像仅包含 voice/index.json 与 voice/v00.mp3，其余语音片段若被触发会静默 catch 失败；index.html 存在 4 处 innerHTML 赋值，且调试对象 window.__merit 与代打逻辑直接暴露在生产脚本中。

**2. 试玩评测**
- **运行与性能**: 本地实测稳定 61 FPS，无任何控制台报错、页面错误或 404 请求（状态 playable）；画布 1280×720 非空白率 99.85%，交互前后像素变化率高达 93.04%，点击开坛后立即进入第 1 波攻防与八卦摇奖循环。
- **画面与 HUD**: 01_initial.png 采用深紫夜幕暗纹配合烫金楷体「天师摇人」标题、鬼门关剪影与规则导览，右侧半透预览 3×3 功德机转轴，主次清晰；02_active.png 左侧为 600×840 鬼门关战场与 4×3 八角符文阵位（底部红线黄符结界醒目），顶部栏直观显示波次（第 1/10 波）、结界血条（100/100）、香火（100）、倍速与静音按钮；右侧八卦功德机面板图标色彩对比鲜明（青剑、绿碗、黄符、红狮、紫印、粉猫），汉字标签与「摇人（免费）」大按钮在桌面和手机上均极易辨识。
- **玩法与手感**: 「摇出三连线召唤法器 + 拖到同类身上炼化 + 3 层渡劫觉醒」把随机爽感与阵地资源管理结合得非常紧密，白无常封锁转轴（lock）、鬼新娘召怪与千年旱魃 Boss 迫使玩家在输出与防线之间灵活取舍，空格/回车/数字键快捷键与触控拖拽均响应顺滑。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全或合并其余缺失的 voice/*.mp3 语音资源，并在页面 visibilitychange 隐藏时自动暂停游戏计时与 music() 节拍，避免切屏损失波次或声音错乱。
  - 生产构建剥离或开关控制 __merit 调试接口与 bot() 代码，并对 2× 倍速下的激光/弹道更新引入固定时间步长（如 maxStep = 1/60）以消除高速穿模风险。
- **P1 中期玩法深度与内容扩展**:
  - 在战场上新增法器属性弹窗/悬停详情与 DPS 统计面板，帮助玩家直观理解各法器觉醒后的具体增益（如糯米减速比例、雷公符连锁数）。
  - 增加「无尽镇妖模式」与更高难度的「天劫模式」（含更多妖王词缀与转轴负面诅咒），进一步放大 12 种法宝构筑的重玩价值。
- **P2 长期架构与生态演进**:
  - 加入更多道教民俗法器与羁绊图鉴（如八卦阵位共鸣、黑白无常双 Boss 机制），并接入本地图鉴解锁与每周固定种子排行榜。
  - 探索跨局道观养成与民俗法宝图鉴体系，通过局外累积功德解锁新符箓变体与外观皮肤。

---

<a id="game-what-the-water-keeps"></a>
### What the Water Keeps (`what-the-water-keeps`)

- **分类**: explore | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 9 · 代码 9）
- **实测遥测**: FPS=49, 像素变化=69.92%, Console Errors=0, Local 404=0
- **静态规模**: 302 文件, 36109.4 KB, 206,536 行 (含压缩/打包 JS)
- **一句话总评**: 水彩水粉着色与纯合成音景交融的八重夜航诗意小品，移动端单通道优化极具标杆意义。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/what-the-water-keeps/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/what-the-water-keeps/02_active.png)

**1. 代码评审**
- **架构与实现**: 多文件 ES 模块化架构，共 302 个文件（约 37.0 MB），包含 `src/main.js`、`src/engine/`（`engine.js`、`post.js`、`gouache.js`、`water-final.js`、`audio.js`、`boat.js`、`wayfinder.js`）以及 8 个独立生态区域目录（`src/realms/landing`、`reach`、`orchard`、`town`、`theatre`、`sea`、`snow`、`sky`）。`Engine` 内置性能调节器 `govern()` 与移动端单次渲染通道 `QUALITY.phone.light`（通过 `post.js` 中的 `LatePass` 复写 `e.pre` 颜色与 `gl_FragDepth` 后仅绘制 `LAYER_LATE` 水面与半透明物），`audio.js`（1467 行）实现零采样全程序化 Web Audio 混音与卷积混响。
- **代码亮点**:
  - `gouache.js` 通过 `gouacheShared` 构建三阶水粉渐变着色模型，结合程序化焦散纹理 `causticTexture()`、三平面干笔触贴图 `drybrush.webp`、8 盏局部光源 `uLights` 与船头提灯交互，统一全场景手绘质感。
  - `post.js` 的 `FinalShader` 实现了保色相与分通道混合的电影级曲线 `curve()` / `tonemap()`，并在 `#ifdef LIGHT` 移动端分支内嵌 9 邻域 FXAA 与锐化补偿 `clean()`，兼顾画质与性能。
  - 工程规范完善：支持 `disposeCount=153` 资源释放、`dtClamp`、`dprClamp`、`visibilitychange` 暂停及 `index.html` 内联首屏并行预取队列 `window.__first`。
- **缺陷与风险**:
  - 完整资产包体量达 37.0 MB（302 个文件），其中 `assets/audio/music_a.m4a` 单文件约 3.8 MB，弱网环境下首包与跨区预加载压力较大。
  - 本地镜像抓取日志显示 `failedAssets` 记录了 415 处静态引用（多为示例/占位路径或 `src/art/` 相对回退路径），虽运行时补救 15 项且本地测试 0 个 `local404s`，仍建议清理无效占位引用。
  - 物理模拟采用变步长 `dtClamp` 而非固定时间步长（`fixedStep=false`），极低帧率下船体碰撞回弹可能出现轻微步长抖动。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测表现稳健：1280×720 分辨率下稳定运行在 49 FPS，像素变化率 `pixelDiffPct` 为 69.92%，非空白率 100%，全程 0 Console Error、0 Page Error、0 本地 404，资源加载与场景切换均正常。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`，黄昏金橙色水彩天际线、木质栈桥、水上莲花灯与吊灯桥洞在带有水面波纹反射的河道中呈现出极高的美术完成度。`01_initial.png` 标题采用 Cormorant Garamond 衬线体并在下方做出水面倒影与细线进度条；进入试玩后 `02_active.png` 仅保留右上角音乐/暂停两个半透明圆形按钮及底部轻量级 `WASD` 与拖拽视角提示，视觉沉浸感几乎零遮挡。
- **玩法与手感**: 主打无胜负压力的慢节奏第一人称乘船漂流体验：既可任由水流穿过八个昼夜交替、风格迥异的境界，也可使用 `WASD`/方向键划桨转向或拖拽环顾四周，并配备浮灯引路 `wayfinder.js` 防止迷航，支持桌面与移动端触屏。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 清理代码中未使用的 `vendor/three/` 与 `src/art/` 无效路径引用，减少无效探测请求；为船体碰撞引入固定子步长积分以消除低帧率偶发抖动。
  - 在 HUD 增加极简境界进度指示（如当前所处流域名称淡入提示与八盏灯笼点亮状态），提升长途航行的空间锚点感。
- **P1 中期玩法深度与内容扩展**:
  - 为每个流域增加可选的轻度交互彩蛋（如提灯靠近岸边遗留器物触发简短诗意字幕或声景共鸣），丰富重复游玩价值。
  - 提供画质与水面反射独立开关及照片模式隐藏 UI 快捷键，方便不同配置设备与截图党玩家。
- **P2 长期架构与生态演进**:
  - 基于 `src/cine.js` 现有电影机位系统拓展可分享的“航行明信片/轨迹回放”功能，并结合异步流式音频分片降低 `music_a.m4a` 首屏阻塞。
  - 开放流域参数 JSON 规范，支持社区创作者基于 `gouacheShared` 与 `kit.js` 拼装自定义河道与生态章节。

---

<a id="game-jimao-cs"></a>
### 几猫3A大作 (`jimao-cs`)

- **分类**: shooter, 第一人称射击 | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r180), WebGL2, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8.5 · 手感 7.5 · 代码 7.5）
- **实测遥测**: FPS=31, 像素变化=49.65%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 1392.3 KB, 6,215 行
- **一句话总评**: 基于 Saltline 的完整中文化改版，全本地化可玩但帧率略低且原创度有限。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/jimao-cs/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/jimao-cs/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目为 1392.3 KB（6215 行）单文件 HTML，经与 saltline-fable-5-2-fps 源码逐段对比，底层同样内嵌 Three.js r180、体积光/平面反射渲染管线、iu 骨骼与 q_ 逆运动学机械犬、Gull 无人机 AI、PAC-9 弹簧阻尼枪械及 Web Audio 合成器。改动主要集中在 UI 文案、罗盘方位、任务标识（A/B/C 改为甲/乙/丙号中继）以及在设置弹窗中新增 data-tab="about" 的「项目介绍」分页，同时剥离了外部 Google Fonts CDN 依赖以实现全自托管。
- **代码亮点**:
  - 完整实现端到端中文汉化并去除外部 CDN 请求（externalCdnDeps 为空），在离线/内网沙箱环境加载无阻塞风险。
  - 完整保留了原版高规格的 WebGL2 渲染管线、96 处资源 dispose 清理、DPR 钳位、窗口失焦暂停与 PointerLock 错误容错机制。
- **缺陷与风险**:
  - 工程本质为字符串与品牌替换二创，未对原版缺失 dtClamp、无固定物理步长及无全局静音开关等底层隐患做任何修复。
  - 本地试玩默认画质下帧率跌至 31 FPS（较原版 47 FPS 明显偏低），且新增的「项目介绍」页签自称「使用 Fable5.2 自主研发国产 3A FPS 大作」，缺乏对原版作者与开源上游的致谢标注。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测可运行，但帧率仅 31 FPS，主画布 1280x720，nonBlankPct 100%，pixelDiffPct 49.65%，自动化点击未能命中部署按钮（clickedStart 为 null）。全程无 Console Error、Page Error 与 404 错误，稳定性良好但首帧与默认画质性能负载偏重。
- **画面与 HUD**: 01_initial.png 仍停留在黑底「几猫 / 正在准备首帧画面」橙色进度条加载界面，反映着色器与场景初始化耗时略长；02_active.png 已进入「几猫港区」首帧淡入画面，保留了雨夜集装箱、湿滑地面倒影与 PAC-9 枪身质感，但整体曝光处于淡入初期偏暗，左下角「几猫突击小队 · 单兵行动，无人支援」字号偏小且未完整展示顶部罗盘与任务 HUD。
- **玩法与手感**: 核心玩法、敌人数值与关卡路线与 Saltline 完全一致（切断甲乙丙三座中继后前往码头南端乘几猫撤离艇逃生），中文化后的罗盘（西/西北/北/东北等）与指挥中心无线电提示降低了国内玩家理解门槛；但 31 FPS 在无头或中低端设备上会使高速瞄准与扫射跟手度下降，同样支持桌面键鼠与移动端触控。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 默认根据显卡性能或首帧耗时自动将画质从 ultra 降级至 medium/high（关闭默认 4x MSAA 或降低体积光步数），确保主流设备稳定 50–60 FPS。
  - 在「项目介绍」分页补充明确的开源上游致谢与本地化说明，并修复 dtClamp 与增加全局静音开关。
- **P1 中期玩法深度与内容扩展**:
  - 围绕「几猫港区」主题加入差异化美术与玩法要素（如中式集装箱涂装、本土化武器名称、中文语音合成/配音无线电）。
  - 优化首帧淡入与加载进度提示，避免首屏加载停滞过久导致自动化或玩家误判卡死。
- **P2 长期架构与生态演进**:
  - 重构为独立中文战术关卡编辑器或合作模式，脱离单纯换皮定位，建立差异化关卡与敌人变体。

---

<a id="game-pelican-on-a-bike"></a>
### 鹈鹕骑单车 · Pelican on a Bike (`pelican-on-a-bike`)

- **分类**: casual, puzzle, 3D驾驶, 程序化生成 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (186), WebGL, GLSL Shaders, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 7.5 · 视听 9.5 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=27, 像素变化=93.66%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 799.3 KB, 5,448 行
- **一句话总评**: 零外部贴图纯程序化构建的 3D 海岸单车奇观，海浪天光与物理细节令人惊叹。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pelican-on-a-bike/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pelican-on-a-bike/02_active.png)

**1. 代码评审**
- **架构与实现**: 单 HTML 文件 818,474 字节（5,448 行，内联打包 Three.js r186、lil-gui 与全套游戏逻辑）。工程层面几乎把 WebGL 程序化技术栈拉满：自定义 5 波叠加 Gerstner 海浪顶点/片元着色器（sS/rS，并在 JS 侧通过 i0 对相位进行双精度取模以杜绝长距离骑行后的浮点抖动）、7 阶段动态昼夜天空盒与银河繁星/月相环形山/FBM 云层着色器（eS/xh）、7 块环形复用的无限海岸地形（Oa = 7, en = 72）、双骨骼 IK 踩踏驱动（An.update）、Verlet 积分红围巾布料物理（Y0）、onBeforeCompile 注入的实例化树冠风吹摆动、Canvas 2D 程序化柏油路/交通牌纹理（l0/d0）、后处理泛光与动态速度色差通道，以及生成式 Web Audio 音乐引擎（Ee）。
- **代码亮点**:
  - 极高水准的纯数学渲染工程：不依赖任何外部图片或模型文件，仅靠噪声函数、路径挤出（Zi）与多通道 GLSL 着色器即实现了带次表面透光、岸边浪花、路灯水面倒影与雾效融合的海岸线，并配合 72 处显式 dispose 资源管理及 visibilitychange 暂停支持。
  - 极具生命力的交互与物理反馈：单车链条/辐条/清漆涂装细节丰富，鹈鹕脚踏遵循真实双骨骼 IK，高速骑行时红围巾随风飘动并叠加相机色差（uAberration），还支持点击鹈鹕/车铃触发彩蛋、5 种视角切换与 14 项即时成就。
- **缺陷与风险**:
  - 静态分析与实测暴露高渲染开销与 DPR 未钳位风险（hasDprClamp = false）：同时运行高精度海浪置换、多层 FBM 天空云、实时阴影与泛光后处理，导致本地无头浏览器试玩仅跑出 27 FPS，中低端移动设备需手动调低画质档位。
  - 缺乏 localStorage 持久化（hasLocalStorage = false），玩家的 14 项成就、最高抓鱼数与累计里程在刷新后全部清零；此外近 800 KB 单文件内联未压缩引擎代码不利于后续模块化维护。

**2. 试玩评测**
- **运行与性能**: 本地实测可稳定启动并进入骑行（状态 playable），无任何控制台错误或页面报错，但受复杂片元着色器与软件/无头渲染影响帧率为 27 FPS；画布 1280×720 非空白率 100%，交互后像素变化率达 93.66%。
- **画面与 HUD**: 01_initial.png 以虚化海岸夕阳与复古单车为背景，居中呈现手绘矢量鹈鹕图标、技术特性标签（IK 踩踏、Verlet 围巾、Gerstner 海浪等）与「开始骑行 / 静音进入」按钮；02_active.png 展现极具电影感的黄昏海滨公路，左侧海面波光粼粼、椰树随风摇曳，右侧低多边形绿树成荫，鹈鹕稳坐车座、红围巾向后飘起；四角半透明磨砂 HUD 布局考究（左上角标、顶部 5 机位切换、右上工具栏、左下 26 KM/H 码表与踏频/档位、右下抓鱼计数与 17:24 时间轴），中央还弹出「嘎——！」「起飞！」成就卡片，可读性与美感俱佳。
- **玩法与手感**: 「W/S 变速 + A/D 变道抓鱼 + 空格跳跃 + T 放手特技」配合 5 档齿轮踏频手感非常轻松惬意，镜头可在自由环绕、追随、侧面跟拍、电影运镜与鹈鹕第一视角间无缝切换；但核心玩法偏重「休闲观光与收集」，缺乏障碍物规避、时间挑战或连续特技连击等深层目标驱动。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 WebGLRenderer 初始化与画质预设中强制引入 DPR 上限钳位（如 Math.min(devicePixelRatio, 1.5)）及自动降帧适配（连续掉帧时自动降低云层/海浪 FBM 采样精度），确保中端设备与浏览器稳定 60 FPS。
  - 接入 localStorage 持久化保存 14 项成就进度、累计骑行里程、最高鱼获数及用户画质/音量偏好。
- **P1 中期玩法深度与内容扩展**:
  - 丰富车道玩法密度：加入海岸随机障碍（水坑、螃蟹横穿、海风逆风阵风）与腾空跳跃吃金鱼/连续特技倍率系统，提升「抓鱼小游戏」的挑战性。
  - 在自由拍照模式中增加滤镜、定格慢放与一键导出高清海报功能，放大其视觉奇观属性。
- **P2 长期架构与生态演进**:
  - 将单文件拆分为规范 ES 模块并构建轻量资源管线，加入多段海岸生态地貌（灯塔悬崖、跨海木桥、夜市码头）与异步幽灵车手竞速排行。
  - 支持玩家导出/分享天气与海况参数预设码，或探索轻量级多车手沿海自由漫游联机模式。

---

<a id="game-lumen-reel"></a>
### LUMEN REEL ― まわる灯台と三つの海路 (`lumen-reel`)

- **分类**: puzzle, strategy, 策略构筑 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API, Vanilla JS
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=2.29%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 104.0 KB, 1,830 行
- **一句话总评**: 灯塔光学折射搭配轮盘构筑创意独到，海浪声景合成与光束演算精良。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lumen-reel/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lumen-reel/02_active.png)

**1. 代码评审**
- **架构与实现**: 由 5 个未混淆文件组成，共 106,446 B（1,830 行）：无外部依赖的光学与航路模拟核心 js/sim.js（15.4KB，暴露 window.LR）、程序化音频引擎 js/audio.js（5.9KB，利用 4 秒平滑噪声缓冲与 0.11Hz LFO 低通滤波实时合成起伏海浪声并配合五声音阶旋律）、专用绘制模块 js/render.js（24.0KB）及游戏状态机与工坊系统 js/main.js（57.7KB，含 DPR 钳位与窗口缩放）。支持 localStorage 存档续关与「荒海」高难模式（需光量 ×1.5）。
- **代码亮点**:
  - 极具创造力的光学转轴规则（LR.compute）：将灯室抽象为 3 行×3~4 列转轴，光学组件涵盖增幅火焰（flame）、倍增透镜（lens）、上下折光镜（up/down）、分光棱镜（prism）及越照越强的成长型种火（ember），并支持同排三连「ゾロ目」全局倍乘、海鸥遮挡驱散（GULL_SHOO=3）与五种特性迥异的夜航船只（含需一次性全额照亮的雾船 fog 与跨三航道巨轮 liner）。
  - 氛围声画合一：纯 Web Audio 合成的潮汐白噪海浪声与柔和五声音阶 BGM 极大地强化了守夜灯塔意境，且「夜明けの工房（黎明工坊）」允许替换、升级、交换与删减转轴格子以构筑强力光路。
- **缺陷与风险**:
  - 由于全交互按钮均绘制在 Canvas 内部（V.items 碰撞矩形），标题页主按钮「はじめる」位于偏右坐标 (710, 400, 280, 66)，缺少 DOM 语义化按钮或键盘直接空格开局热键，导致自动化试玩脚本未能命中开始按钮（clickedStart=null），也影响屏幕阅读器可访问性。
  - 缺少 visibilitychange 切屏暂停处理（hasVisibilityPause=false），切换标签页时 scheduleMusic 定时器与海浪背景音仍会持续运转；js/main.js 达 960 行，海战流程与工坊界面逻辑耦合较紧。

**2. 试玩评测**
- **运行与性能**: 本地实测帧率稳定 61 FPS，1280×720 画布渲染完整（nonBlankPct 100%），0 Console Error 与 0 404。因 Canvas 开始按钮偏右且无 DOM 按钮锚点，自动试玩未能点进战斗，02_active.png 仍停留在标题画面（pixelDiffPct 2.29% 来自星光闪烁、海面波纹与光束脉冲动画），真实核心玩法已通过源码完整核验。
- **画面与 HUD**: 01_initial.png 与 02_active.png 展现出深邃静谧的夜海美学：左侧高耸的红白灯塔灯室直接透明展示 3×3 光学转轴（火焰 +1、蓝色透镜 ×2）并向右射出三道透亮光束；右侧海面点缀着岛屿剪影、新月星空与标有数字「3」的迷航小船，主标题「LUMEN REEL」金色粗体醒目，按钮「はじめる」质感温润。
- **玩法与手感**: 在「旋转随机性」与「发条微调（nudge / hold 固定轴）」之间取得了出色平衡：照射前先用虚线实时预览各海路最终流明输出，再决定是否消耗发条上下微调一格以抢救濒临触礁的红圈危船或凑出齐排倍率；5 个夜晚渐进解锁第 4 根转轴与巨轮客船，通关后开启 1.5 倍需光量的「荒海」模式延长了重复可玩性。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在标题界面绑定 Space/Enter 键直接触发「はじめる」，并为主要交互控件提供透明覆盖的 DOM 语义化按钮或 ARIA 热区，提升键盘党、读屏用户及自动化测试的可达性。
  - 监听 visibilitychange 事件，在页面隐藏时自动挂起 AudioContext 与音乐调度计时器，避免后台持续消耗音频资源。
- **P1 中期玩法深度与内容扩展**:
  - 在标题画面增加 10 秒可交互光路小剧场或支持简体中文/英语本地化切换，帮助海外玩家快速理解「雾船阈值」「海鸥驱散」「ゾロ目倍率」等特色机制。
  - 将 js/main.js 中的黎明工坊商店渲染逻辑拆分为独立模块，并增加「流明光路计算明细悬停提示（如 1→+1→×2）」，让复杂折光加乘更一目了然。
- **P2 长期架构与生态演进**:
  - 推出「无尽灯塔守夜模式」与特殊天气词缀（如雷暴遮蔽某航道、顺风加速船只），并支持分享通关时最终组装完成的 4 轴光学蓝图。

---

<a id="game-dustfall"></a>
### Dustfall (`dustfall`)

- **分类**: explore, action | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 8.5 · 视听 7 · 手感 7 · 代码 7.5）
- **实测遥测**: FPS=34, 像素变化=91.59%, Console Errors=0, Local 404=0
- **静态规模**: 36 文件, 13289.6 KB, 4,338 行
- **一句话总评**: 六章体量扎实、系统丰富的开放世界西部 RPG，但美术精细度、帧率与指针适配仍有打磨空间。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/dustfall/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/dustfall/02_active.png)

**1. 代码评审**
- **架构与实现**: Vite 打包的多文件工程（36 个文件，约 13.6 MB），核心逻辑集中在 `assets/index-Da3mDYhM.js`（4315 行，包含完整 Three.js 场景与任务系统），搭配 `human.glb`（约 6.5 MB）、`horse.glb`、`cow.glb`、`wolf.glb` 等骨骼动画模型与地面 PBR 贴图。内建六章主线任务机 `V_` / `W_`、AI 行为与通缉系统 `Ug()` / `Jg()`、17000 实例 GPU 摇曳草地着色器 `uh()`、24 小时昼夜与五态天气系统 `Ah()`、西部对决 `R_()` / `z_()`、21 点小游戏 `blackjack()` 及程序化音效合成器 `J`。
- **代码亮点**:
  - 玩法系统覆盖极其全面：含骑马驯服与羁绊喂养、潜行/死眼减速射击、动物狩猎剥皮与篝火烹饪、钓鱼、悬赏看板、酒馆 21 点及双线道德结局，可玩内容远超一般网页试玩。
  - 角色换装与复用设计巧妙：通过 `$h()` / `eg()` 对单一 `human.glb` 骨骼提取皮肤权重并动态生成衬衫、马甲、外套、帽子及警徽网格壳，实现数十名 NPC 差异化外观。
  - 内建自适应动态分辨率 `ev()`：当 2.5 秒均值低于 30 FPS 时自动阶梯下调 DPR（最低至 0.6），高于 56 FPS 时再缓步回调。
- **缺陷与风险**:
  - `assets/human.glb` 单模型体积高达 6.5 MB 且未见 Draco/Meshopt 压缩，加载压力偏重；场景建筑与地形材质偏基础几何拼接，精致度不及系统深度。
  - 完全缺乏移动端触控适配（`hasTouchSupport=false`）与页面失焦自动暂停（`hasVisibilityPause=false`）；指针锁定提示依赖点击画布，但在多弹窗切换后偶有需要二次点击捕获的割裂感。
  - 托管注入脚本 `/.netlify/scripts/hud` 在页面右下角生成固定徽标，在实测画面中直接遮挡了右下角武器状态栏。

**2. 试玩评测**
- **运行与性能**: 本地实测状态 `playable`，无控制台报错、页面异常或 404。在 1280×720 视口下实测 FPS 为 34，受限于帧率自适应模块 `ev()`，主画布内部分辨率已自动降采样至 `1088×612`（约 0.85 倍缩放），点击 `NEW GAME` 后像素变化率 91.59%。
- **画面与 HUD**: `01_initial.png` 采用经典西部海报风标题框，白底红字衬线排版干净利落；`02_active.png` 展现出高度致敬《荒野大镖客》的 HUD 布局——左下圆形小地图（独立 Canvas 绘制）、四枚环形状态核心（生命/体力/死眼专注/饥饿）、左上任务栏与右上金钱/时间/荣誉滑条，字体对比度优秀。不足之处在于远景山体与水塔模型较为粗糙，且右下角「Powered by Netlify」悬浮胶囊直接盖住了左下方的 `Holstered` 武器信息框。
- **玩法与手感**: 六章叙事推进顺畅，从镇上杂货店起步、驯马建营、狩猎潜行到终局牧场枪战对决节奏完整；骑乘与拔枪瞄准（`Q` 键时间减速）反馈明确，但 34 FPS 基准下镜头转向与枪战跟手度略显沉重，且纯键鼠定位限制了手机端游玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 调整右下角武器弹药 HUD 的底部边距或隐藏宿主平台默认 `hud` 徽标，彻底解决「Holstered」状态栏被遮挡的问题。
  - 对 `human.glb` 等模型启用 Draco/Meshopt 压缩并将草地/地形绘制距离分级化，将基准帧率从 34 FPS 提升至 50+ FPS，减少 `1088×612` 降采样模糊。
- **P1 中期玩法深度与内容扩展**:
  - 为人物移动、草地与建筑补充更高精度的 PBR 法线/边缘细节及角色面部动作，缩短「玩法丰富度」与「视觉表现力」之间的落差。
  - 添加页面 `visibilitychange` 自动暂停、可自定义键位映射以及基础的虚拟摇杆与触控交互支持。
- **P2 长期架构与生态演进**:
  - 在 Sorrel 盆地之外拓展动态随机遭遇事件与多周目荣誉值分支剧情，并支持云端存档导出与社区悬赏任务编辑器。

---

<a id="game-evensong"></a>
### Evensong (`evensong`)

- **分类**: 动作, 类魂单挑, 黑暗奇幻 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js r186, GLSL, glTF / GLB, WebGL, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 9 · 代码 9.5）
- **实测遥测**: FPS=61, 像素变化=28.17%, Console Errors=0, Local 404=0
- **静态规模**: 301 文件, 85700.6 KB, 117,004 行
- **一句话总评**: 本批次工程与视听标杆之作，具备 HDR 多pass 后处理、真水面反射波纹与电影级音画协同。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/evensong/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/evensong/02_active.png)

**1. 代码评审**
- **架构与实现**: 高度工业化的模块化架构（301 个文件、85.7MB），通过 `Bus` 事件总线串联核心模块：`core/loop.js` 提供 `DT = 1/60` 固定逻辑步长与帧间插值 `alpha`（`step(dt)` + `frame(dt, alpha)`），支持顿帧 `hitStop()` 与慢动作 `slow()`；`gfx/renderer.js` 实现自定义 HDR 半浮点多采样渲染管线（`QUALITY` / `PHONE` 质量档位与动态降级阶梯 `_ladder()`），串联环境光遮蔽、体积光柱（shafts）、多级泛光与色调映射；`gfx/water.js` 结合平面镜像反射（`Mirror`）、GPU 波纹模拟场（`Ripples`）与 7 厘米积水表面着色器，监听脚步/翻滚/剑刃拖水自动触发水花；`chars/combat.js` 基于分段线段胶囊扫描（`segSeg`）实现精准挥剑与石柱弹刀（`bladeStopped`）；`audio/audio.js` 以 48kHz Opus 无损解码、24 世音+3 UI 声道池、大教堂卷积混响（`naveImpulse`）、动态人声闪避（`VOICE_DUCK`）与动态压缩器实现无缝音乐切片衔接。
- **代码亮点**:
  - 极致的 GPU/CPU 自适应调控与内存管理：`Gfx._ladder()` 在掉帧时依次牺牲 MSAA 采样数、AO/光柱采样步数最后才降渲染分辨率，避免画面骤糊；全工程显式资源释放 `disposeCount` 高达 156 处。
  - 可测试性与跨端兼容完备：内置 `?shot`/`?perf`/`?pilot` 确定性随机种子模式与固定步长演练接口，支持键鼠（含完整 `pointerlockerror` 处理）、手柄与移动端双指触控，并贴心提供 Reduced Motion 选项。
- **缺陷与风险**:
  - 首屏资源体量较大（301 个文件约 85.7MB，含大量高精度 `.webp` 法线/ORM 贴图与 48kHz 音频），弱网环境下首次加载耗时较长。
  - 为实现“不可失败（CANT LOSE）”体验而设计的战败救援循环（`rescue.js`）虽降低挫败感，但对追求高惩罚紧张感的传统魂系硬核玩家而言，缺少可选的“经典死亡重置”模式。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测 61 FPS，零 Console Error、零 Console Warning、零 Page Error、零 404 报错。`01_initial.png` 处于淡入加载状态（非空白率 2.18%），`02_active.png` 像素变化率 28.17%，整体运行极其稳健。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`：`01_initial.png` 为极简黑底衬线标题 `EVENSONG` 与细金线进度条；`02_active.png` 虽然停留在 Options 设置浮层，但背景已完整呈现淹没大教堂的惊艳实机画面——哥特式石拱柱廊与玫瑰花窗沐浴在冷蓝月色雾气中，地面黑水清晰倒映出数十盏漂浮烛火与带翼巨人 Boss Ondine 及其波浪形大剑（Flamberge），氛围感与 PBR 湿润材质质感堪称顶级。设置界面采用高对比度细衬线体配金色滑块与底部清晰键位图标，视觉统一性极强。
- **玩法与手感**: 集成了轻重攻击、盾反/格挡、翻滚无敌帧、4 瓶回血药（每瓶回 58/130 HP）及 Boss 半血二阶段转场演出（熄灭烛火并切换金色氛围 `mood.gold`）。从机制设计看，连击节奏、顿帧反馈（`hitStop`）与水面动态交互紧密耦合；美中不足是本地自动试玩误触进入 Options 未能直接推进至实机交战截图。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 优化初始加载进度反馈与首包体积（如对非首屏二阶段音频/贴图做后台渐进解码与流式预取），缩短玩家在黑屏标题界面的等待时间。
  - 在设置或开局界面增加“标准挑战（死亡重开）/ 朝圣模式（救援续战）”开关，同时满足轻度体验与硬核魂系玩家需求。
- **P1 中期玩法深度与内容扩展**:
  - 将 `chapters.js` 中已预留的多章节框架（如 `briar` 章节音乐配置）扩展出第二位风格迥异的 Boss 战，提升内容复玩价值。
  - 补充本地战绩统计面板（用时、受击次数、弹反次数、救援次数）与无伤勋章成就。
- **P2 长期架构与生态演进**:
  - 针对移动端高分屏实机进行性能 Profile（代码注释亦标注 `NOT MEASURED ON A REAL PHONE`），进一步精细化 `PHONE.low` 的水面反射采样预算。
  - 开放 Boss 练习房（Boss Rush / 二阶段直通入口）与社区速通计时榜单。

---

<a id="game-wusuo-shanmen"></a>
### 雾锁山门 (`wusuo-shanmen`)

- **分类**: 动作, 仙侠武侠, 俯视角 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js r170, GLSL, glTF / GLB, Canvas 2D
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 8.5 · 手感 7 · 代码 7.5）
- **实测遥测**: FPS=19, 像素变化=92.63%, Console Errors=1, Local 404=17
- **静态规模**: 132 文件, 25121.7 KB, 4,214 行
- **一句话总评**: 国风山门夜景美术与自定义着色器惊艳，但默认 22 万株草与体积雾在核显/软件渲染下帧率跌至 19 FPS 且音频全 404。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/wusuo-shanmen/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/wusuo-shanmen/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用精简 HTML 壳（`index.html` 169 行）搭配 Vite/esbuild 打包的模块化脚本（`game.cdb73b9b.js` 4,043 行，内联 Three.js r170 与全部渲染/战斗/触控/设置逻辑）。渲染端手写了一整套延迟/HDR 后处理管线：屏幕空间环境光遮蔽（`mAO` + 双边滤波 `mAOBlur`）、带阴影贴图采样与 10 个动态点光源的 Raymarch 体积雾（`mVol`）、6 级降/升采样泛光（`mDown`/`mUp`）、ACES 色调映射（`mGrade`）及 FXAA 抗锯齿与胶片噪点（`mFinal`）。场景通过程序化 1024×1024 掩码纹理（`f_()`）驱动岩石/青苔/积雪/积水 PBR 混合，并用 220,000 实例（`m_()`）绘制随风摇曳且支持角色踩踏推开（`uPush[8]`）的草丛；预警圈、扇形斩击、水墨飞溅（`inkSplat`）与阵法符文全部由自定义 GLSL 片段着色器实现。
- **代码亮点**:
  - 视觉着色器工程力突出：地形积水涟漪、草叶风场/角色物理推开、程序化太极符文与剑气拖尾刀光均用纯数学 GLSL 生成，国风冷夜与暖灯对比极其出彩。
  - 交互配置完善：虽被静态分析误判为无触控，实则源码在尾部完整实现了虚拟摇杆 `#stick`、移动端右侧技能轮盘布局、全屏切换 `#fs`、画质/粒子/高清贴图设置面板 `#set` 及全键位自定义重映射（`Ku()`）。
- **缺陷与风险**:
  - 本地镜像中缺失全部 17 个音频文件（`assets/sfx/chit2.mp3`、`fire2~5.mp3`、`assets/music/combat.mp3`、`boss.mp3`、`assets/voice/n_intro.mp3` 等全部 404），导致试玩全程处于静音状态且触发控制台报错。
  - 默认画质开销过大：开局即渲染 22 万株草实例与多步体积雾光追步进，在无头浏览器/核显环境下实测仅 19 FPS；且未观察到显式 `dt` 上限钳制与页面不可见暂停（`visibilitychange` 仅重置了触控状态）。

**2. 试玩评测**
- **运行与性能**: 本地实测帧率仅 19 FPS（存在明显性能压力），Canvas 非空白率 100%，进入开场剧情后像素变化率 92.63%；无 Page Error，但因 `assets/sfx`、`assets/music`、`assets/voice` 下 17 个 MP3 资源 404 产生控制台报错。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`：`01_initial.png` 展现极具感染力的东方仙侠夜色——大号毛笔书法标题“雾锁山门”悬于石灯笼照亮的暮雪山道之上，紫蓝色苇草随飘雪微光起伏，下方剑客背影与细金线“阵成 100%”进度条意境极佳；`02_active.png` 切换为上下黑边（`.lb`）电影过场视角，镜头沿石阶推向远方亮灯山门，底部居中宋体字幕“师父交代的最后一件事：把撤防令送上镇岳台。”清晰易读，光影层次感极强。
- **玩法与手感**: 核心玩法围绕俯视角拼刀弹反（右键 0.25s 精准格挡攒架势与回耐力）、普攻连招、剑诀（`F`）、万剑归宗大招（`Q`）、御剑（`Shift`）与石像归位/香炉回血展开，最终迎战二阶段镇岳台守将厉苍。机制循环紧凑，但 19 FPS 的本地帧率会直接拖累 0.25 秒弹反窗口的输入判定手感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全并正确部署 `assets/sfx/`、`assets/music/` 与 `assets/voice/` 下的全部 17 个 MP3 音频文件，消除 404 报错并恢复音画同步打击感。
  - 优化默认画质档位与自适应降级阈值：将桌面默认草丛实例从 22 万株下调至 6~8 万株或依据首帧耗时动态缩减 `mVol` 步数，确保中低端显卡/核显稳定 60 FPS 以保障弹反手感。
- **P1 中期玩法深度与内容扩展**:
  - 在游戏主循环中补充 `dt` 上限钳制与 `visibilitychange` 自动暂停，防止切屏恢复后角色瞬移或被 Boss 秒杀。
  - 优化“设置”弹窗在战斗中的快捷呼出（支持 `Esc` 键直接开关）并增加简明弹反时机视觉闪烁提示。
- **P2 长期架构与生态演进**:
  - 利用现有场景与战斗框架扩展更多山门关卡路段、小怪兵种及多结局支线。
  - 引入本地成绩存档（`localStorage` 记录通关时长、弹反次数与无伤成就）与 Boss 挑战模式。

---

<a id="game-blameless"></a>
### BLAMELESS (`blameless`)

- **分类**: shooter, 第一人称射击, 独立实验 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js (r187), WebGL, Canvas 2D, GLSL Shaders, Web Audio API
- **四维评分**: 综合 **7/10**（玩法 7.5 · 视听 7.5 · 手感 6 · 代码 7）
- **实测遥测**: FPS=60, 像素变化=4.81%, Console Errors=1, Local 404=6
- **静态规模**: 34 文件, 1170.2 KB, 4,720 行
- **一句话总评**: 程序员值班题材创意十足，但开场过长且存在多处语音与接口 404。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/blameless/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/blameless/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用 34 个文件共 1170.2 KB 的多文件模块化组织（index.html + style.css + game.js 4474 行 + assets/voice/*.ogg）。渲染层内嵌 Three.js r187，核心依靠全实例化几何管线（Ki 实例化盒体绘制高达 900 个机柜/敌人部件，wc 实例化 2600 个字符广告牌配合 Vx() 字符图集）和自定义后处理框架 dd（实现泛光、CRT 扫描线、色散、故障撕裂 uGlitch 与回滚扭曲 uRewind，并具备启动基准压测函数 calibrate() 动态选择 di 分辨率档位）。音效方面结合了预制 .ogg 调度员语音与纯数学波形合成器 $x。
- **代码亮点**:
  - 极客风题材与玩法机制高度统一：用 HTTP 429 速率限制取代弹夹，切换武器可加快冷却；敌人完美映射生产事故（需 2 秒内双杀的 Race Condition、被注视就瞬移的 Heisenbug、膨胀至 OOM 爆炸的 Memory Leak、三秒周期开火的 Cron 风暴与 Boss 祖传计费单体应用）。
  - GPU 实例化与动态分辨率自适应工程亮眼：利用 InstancedBufferAttribute 的 addUpdateRange 局部更新与 calibrate() 启动帧耗时标定，在低开销下实现极具辨识度的终端机房视觉与代码碎片爆炸粒子（Cd）。
- **缺陷与风险**:
  - 静态检查及实测暴露出严重完整性缺陷：缺少 window resize、DPR 钳位、visibilitychange 暂停及标准化 PointerLock 声明（hasPointerLock=false），且未提供触控支持。
  - 运行时触发 6 个本地 404 请求（assets/voice/breaker.ogg、postmortem.ogg、night.ogg、idle.ogg、assets/music/night.ogg 及后端接口 /api/run），镜像资产缺失与接口依赖未做降级静默处理导致 Console 报错。

**2. 试玩评测**
- **运行与性能**: 本地实测帧率稳定在 60 FPS，但因存在 6 个资源/接口 404 导致状态为 playable_with_warnings；主画布 1280x720 与雷达副画布 132x132 已挂载，但 nonBlankPct 仅 3.43%、pixelDiffPct 仅 4.81%，试玩模拟操作在有限时间内未能跳过开场终端动画进入实际 3D 战斗。
- **画面与 HUD**: 01_initial.png 呈现极简黑底凌晨 03:07 Pager 告警弹窗（[TRIGGERED] INC-2031 prod is down），氛围代入感强但画面像素极少；02_active.png 显示绿色荧光终端敲入 ssh oncall@bastion.prod 与 kubectl 指令的打字机过场（左下角提示 any key to skip），构图简洁清晰但迟迟未见 3D 机房、雷达与顶部错误预算 HUD。
- **玩法与手感**: 拥有 4 把命令行武器（kill -15 / kill -9 / grep -r / rm -rf）、Shift 冲刺无敌帧、Q 键 3 秒自身状态回滚与 F 键 sudo 爆发，机制深度远超普通同人射击，通关后还会生成「无指责事后复盘报告（POSTMORTEM）」；但过长且需多次按键跳过的开场流程与纯桌面键鼠限制提高了初次上手摩擦。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全缺失的 5 个 .ogg 语音/夜班 BGM 资产并在加载失败时静默降级至合成音频，移除或本地 Mock 遗留的 /api/run 请求以彻底消除 404 Console Error。
  - 补充 resize 监听、DPR 上限钳位、dtClamp（防止切屏卡顿）以及在首屏增加显眼的「Skip Intro / 立即接入」按钮，缩短进入 3D 战斗路径。
- **P1 中期玩法深度与内容扩展**:
  - 增加全局音量/静音与 CRT 扫描线开关设置，针对高 DPI 屏与部分浏览器优化 PointerLock 申请失败时的引导提示。
  - 为不同 Bug 敌人补充更清晰的视觉与音频前摇提示（尤其是 Heisenbug 闪烁瞬移与机柜过热区边界警示）。
- **P2 长期架构与生态演进**:
  - 开放自定义故障剧本与敌人波次编辑器（JSON 配置生产事故脚本），支持社区分享「周五上线事故挑战」与本地高分榜。

---

<a id="game-tidebell"></a>
### Tidebell 潮钟 (`tidebell`)

- **分类**: explore | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 9 · 代码 9）
- **实测遥测**: FPS=50, 像素变化=99.33%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 3109.7 KB, 5,636 行 (含压缩/打包 JS)
- **一句话总评**: 深海体积光束、程序化焦散与水下物理声学共振的视听奇迹，单文件工程巅峰之一。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tidebell/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tidebell/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件自包含 HTML（约 3.18 MB，5636 行），集成 Three.js r170、程序化生物与地形构建器及高度定制化的水下渲染管线 `Bh()`。管线包含 4× MSAA 半浮点离屏缓冲 `s`（带深度纹理）、半分辨率 22 步水下体积光柱光线步进 `Dh`、高斯模糊与 4 级 Bloom 金字塔 `c[0..3]`，最终由 `Fh` 进行径向色散、ACES 色调映射、耐压暗角警示 `uPressure` 与唤醒闪光合成。
- **代码亮点**:
  - `z_()` 在启动时程序化生成 512×512 四通道 Perlin + Voronoi 焦散纹理，结合分块地形 `_x()` 与基于视距的实例化珊瑚/海草剔除 `xx()`/`cull()`，兼顾惊艳海底光影与稳定帧率。
  - `md()` 打造了极具空间深度的纯合成水下声景：程序生成 5.5 秒立体声脉冲响应 `ConvolverNode` 水下混响，随下潜深度动态调频的底噪与低音潜流，以及由泛音列 `fl` 驱动的七口潮钟和声与终局鲸歌 `whaleSong()`。
  - 探索系统循环自洽：通过唤醒潮钟逐步解锁 45m -> 95m -> 无限深潜耐压等级 `hl`，配合 `Q` 声呐扫描最近未唤醒目标及 15 种海洋生物图鉴 `Sn` 本地存档。
- **缺陷与风险**:
  - 当前仅支持桌面键鼠（`hasTouchSupport=false`），未针对触屏设备提供虚拟推进与潜浮控件。
  - 缺少 `visibilitychange` 后台切页暂停机制（`hasVisibilityPause=false`），且 `pd()` 中提示条与图鉴条目拼接使用了少量 `innerHTML` 模板（虽内容源自内置静态表 `Sn`，仍建议统一改用安全 DOM 构建）。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测表现优异：1280×720 分辨率下稳跑 50 FPS，像素变化率 `pixelDiffPct` 达 99.33%，非空白率 100%，0 Console Error、0 Page Error、0 本地 404，声画同步与潜航推进响应极佳。
- **画面与 HUD**: `01_initial.png` 展示出令人屏息的浅海沙地焦散光网与体积蓝绿水雾，中央黄色鳍翼微型潜艇质感细腻，大号白色衬线体 `TIDEBELL` 气势十足；唯一小瑕疵是副标题白色斜体文字与潜艇顶部高亮黄鳍重叠，局部对比度略弱。`02_active.png` 中区域横幅 `SUNLIT SHALLOWS` 排版考究，左下角深度仪与耐压条极简清晰，右上角七枚菱形潮钟刻度与顶部快捷键提示布局克制优雅。
- **玩法与手感**: 从浅海珊瑚礁、海藻森林、沉船遗迹一路下潜至深渊热泉与合唱圣殿，每口潮钟的唤醒不仅推进主线音阶与终局鲸群回归，还实质扩展最大下潜深度并伴随船壳受压嗡鸣与探照灯开启，探索驱动力与氛围递进拿捏精准。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在标题页副标题区增加轻微深色文字投影或将默认镜头略微下移，避免白色斜体字与潜艇亮部重叠影响可读性。
  - 补充 `visibilitychange` 自动暂停与音频静音切换同步，并将 `pd()` 内的 `innerHTML` 替换为 `createElement` / `textContent`。
- **P1 中期玩法深度与内容扩展**:
  - 增加移动端触屏双摇杆与一键声呐/开关灯按钮，让这款高完成度的水下探索作品覆盖手机玩家。
  - 为生物图鉴 `logbook` 增加实时 3D 预览缩略图或可点击回放该生物/潮钟的专属声景切片。
- **P2 长期架构与生态演进**:
  - 拓展深渊支线洞穴与海底洋流物理推力区域，引入隐藏声学共鸣谜题及支持拍照滤镜/自由视角的水下摄影模式。

---

<a id="game-sublevel-07-fps-repro"></a>
### SUBLEVEL 07 (`sublevel-07-fps-repro`)

- **分类**: shooter, 第一人称射击 | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (0.170.0), WebGL, Canvas 2D, GLSL Shaders, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 7.5 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=58, 像素变化=88.4%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 127.7 KB, 1,252 行
- **一句话总评**: 128 KB 未混淆单文件写就的 AAA 级视觉工程奇迹，光影反射惊艳但内容偏短。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sublevel-07-fps-repro/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sublevel-07-fps-repro/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目仅 127.7 KB（1251 行）未混淆 ES Module 单文件，通过 importmap 引入 Three.js 0.170.0 及其后处理插件。架构高度凝练：以 mulberry 确定性随机与 fbm 分形噪声在内存实时生成 1024/512 分辨率的反照率、梯度法线与 ORM PBR 纹理（pbr()）；通过 Kit 工具类与 mergeGeometries 自动合并建筑与枪械组件减少 Draw Call；地板通过 onBeforeCompile 注入自定义 GLSL 结合半浮点头像渲染目标 reflRT 实现真·平面水洼反射与粗糙度混合；后处理链串联自研 SceneMSAAPass（软渲染器 SOFT 时自动降为 0 采样）、半分辨率 GTAOPass、UnrealBloomPass、OutputPass 与自定义胶片色散颗粒 ShaderPass。
- **代码亮点**:
  - 极致干净紧凑的图形与音频工程：内置两跳环境立方体贴图烘焙（bakeEnv）、启动全着色器预热渲染消除首帧卡顿、基于帧耗时 ftAvg > 24 自动降档的动态分辨率缩放，以及完整基于 Web Audio 合成与 OfflineAudioContext 离线峰值检测自测方法 audioTest()。
  - 细节丰富的对象池与手感打磨：火花（SPN=600）、烟雾、70 个带多边形偏移的弹孔贴花、弹壳抛壳物理、碎片与曳光弹全部采用固定池复用，主循环第 1232 行实际已实现 Math.min(.05, raw) 步长钳位（静态扫描因变量命名未检出），且支持 G 键切换画质与 M 键静音。
- **缺陷与风险**:
  - 运行完全依赖外部 cdn.jsdelivr.net 拉取 Three.js 模块，离线或弱网环境下无法启动；缺少 visibilitychange 切后台暂停与 pointerlockerror 异常兜底提示。
  - 不支持移动端触控交互（仅面向桌面键鼠），且游戏场景固定为一个 26x18 米冷却剂变电站大厅与单一波次无人机，关卡与资源回收扩展性未作多关口解耦。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测表现极佳，稳定运行在 58 FPS，1280x720 画面覆盖率 74.23%，点击 ENTER 后 pixelDiffPct 达 88.4%；全程零 Console Error、零 Page Error、零本地 404，预热机制使进入战斗过程丝滑无卡顿。
- **画面与 HUD**: 01_initial.png 展现电影级工业地下设施构图：顶部换气扇倾泻出带扇叶旋转阴影的体积光柱与飘浮尘埃，湿滑地面精确倒映环境与警告灯，居中 SUBLEVEL 07 橙白标题与线框按键说明极具质感。02_active.png 进入实机战斗，左下 100 VITALS 血条、右下 28 / 180 RES VK-9 CARBINE 弹药与顶部 WAVE 1 / 3 菱形进度清晰克制；枪身侧面集成动态数字弹药屏、左腕配备实时心电波形护腕与全息红点准星，将信息自然融入三维世界。
- **玩法与手感**: 共 3 波（3/4/6 架）悬浮哨兵无人机从顶部竖井空降，AI 具备悬停锚点选取、分离避障与预判玩家速度的提前量等离子射击；VK-9 步枪射速 11.5 发/秒，腰射扩散与右键开镜精度差异明显，命中正面红色光学传感器触发双倍暴击（50 vs 26 伤害）并伴随金属清脆音与红叉击杀反馈。核心射击循环爽快扎实，但 3 波 13 架敌人仅够 2–3 分钟体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充 document visibilitychange 自动暂停与 pointerlockerror 友好引导条，避免切屏或误拒鼠标锁定时影响对局。
  - 提供本地打包或离线 CDN 回退方案，同时在菜单加入鼠标灵敏度与音频音量滑块（目前仅支持 M 键静音）。
- **P1 中期玩法深度与内容扩展**:
  - 利用现有 Kit 与 AI 框架新增地面自爆/冲锋型敌兵及第二把副武器或电磁手雷，提升不同波次的立体攻防策略。
  - 扩展无尽模式或计时速通评分系统（记录命中率、爆头/光学传感器暴击比与用时）。
- **P2 长期架构与生态演进**:
  - 打通变电站尽头厚重防爆门（blast door），串联多房间流程化地下设施推进关卡，并引入移动端触控适配。

---

<a id="game-bayhaven"></a>
### Bayhaven (`bayhaven`)

- **分类**: explore, action | **托管方式**: author-hosted | **本地运行状态**: `broken` | **技术栈**: Three.js, WebGL
- **四维评分**: 综合 **2/10**（玩法 2 · 视听 2 · 手感 2 · 代码 2）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 外部托管地址离线导致抓取失败（broken），无法完成本地源码审计与实机试玩验证。

**1. 代码评审**
- **架构与实现**: 该项目为 `author-hosted` 外链作品（原托管地址 `https://fablestar.games/play/`，GitHub 开源仓库 `https://github.com/fablestar/bayhaven`）。在本次抓取阶段返回 `Fetch error: fetch failed`，`fileCount=0`、`totalBytes=0`，本地未获取到任何 HTML/JS 源码或资产文件，无法对其真实模块结构进行审计。
- **代码亮点**:
  - 项目采用 MIT 开源协议并在官方简介中公开了演进路线与机制设计（如基于副警视线判定的通缉热度机制），具备良好的社区透明度基础。
- **缺陷与风险**:
  - 线上托管域名 `fablestar.games` 不可达（`fetch failed`），导致平台内嵌或镜像抓取完全失效，属于最高优先级可用性故障。
  - 缺乏静态资产自托管备份机制，一旦作者自建站宕机或 DNS/TLS 异常，所有玩家均会面对白屏。

**2. 试玩评测**
- **运行与性能**: 实测状态 `broken`：由于资源抓取阶段直接失败（`Fetch error: fetch failed`），画布数量 `canvasCount=0`、`fps=0`、`isBlank=true`，无 `01_initial.png` 与 `02_active.png` 截图生成。
- **画面与 HUD**: 因目标站点无法连接且无本地截图产出，无法对真实画面渲染、材质光影及 HUD 可读性作出实测评价。
- **玩法与手感**: 根据公开简介，游戏定位为带有驾驶、步行探索与视线通缉机制的开放世界犯罪喜剧，但当前因站点离线无法实际体验操控手感与关卡节奏。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即排查 `https://fablestar.games/play/` 的服务器/CDN 连通性、DNS 解析与 HTTPS 证书状态，恢复站点可访问性。
  - 由于代码已按 MIT 协议开源于 GitHub，建议在平台侧构建静态版本快照或启用 GitHub Releases 自动镜像，避免外部单点故障。
- **P1 中期玩法深度与内容扩展**:
  - 为开放世界城市流式加载增加离线容错与分块资源校验，并在加载失败时提供明确的错误诊断提示而非空白页。
  - 接入自动化冒烟测试（CI 无头浏览器渲染检查），确保每次自主迭代提交不会破坏线上可玩构建。
- **P2 长期架构与生态演进**:
  - 在稳定运行基础上补充移动端虚拟驾驶控件与低画质 LOD 档位，并建立开放世界任务脚本热更新与玩家存档导出机制。

---

<a id="game-graveyard-shift"></a>
### Graveyard Shift (`graveyard-shift`)

- **分类**: shooter, 僵尸生存 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r187), WebGL2, Canvas 2D, GLSL Shaders, Web Audio API
- **四维评分**: 综合 **6.5/10**（玩法 7 · 视听 7.5 · 手感 5.5 · 代码 7）
- **实测遥测**: FPS=62, 像素变化=16.32%, Console Errors=0, Local 404=0
- **静态规模**: 2 文件, 2452.1 KB, 10,238 行 (含压缩/打包 JS)
- **一句话总评**: 软阴影着色器与题材底蕴扎实，但 2.45 MB 体积与漫长图形预加载拖累体验。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/graveyard-shift/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/graveyard-shift/02_active.png)

**1. 代码评审**
- **架构与实现**: 由 index.html（2447.7 KB）与 _vercel/insights/script.js 共 2 文件组成，总计 10238 行且经过压缩混淆（isMinified=true）。内部基于 Three.js r187 与 WebGL2 搭建，入口采用分阶段异步引导队列 Cse（逐一初始化各子系统并附带异常桩回退与渲染崩溃页 zse()）。亮点在于注入了精细的自定义软阴影 GLSL 着色器（gsMoonShadow 与 gsSpotShadow，内含半影遮挡体搜索 GS_BLOCKER_TAPS 与双线性 PCF 滤波消除接触阴影噪点）及多材质粒子片元着色器（支持法线凹凸与湿润度计算的木屑/碎片渲染），同时具备 140 处资源 dispose 清理与本地存储支持。
- **代码亮点**:
  - 自定义阴影与材质着色器水平极高：手写 PCSS 风格月光与聚光灯半影采样逻辑（含坡度自适应偏移 gsPlaneGradient 与抗筛网噪点双线性过滤），兼顾近处接触阴影质量与大场景光影表现。
  - 健壮的引导容错与基础事件保护：具备分步加载进度条、子系统 fail 兜底降级、140 处资源回收、visibilityPause、pointerLockError 捕获以及完整的移动端横竖屏触控支持。
- **缺陷与风险**:
  - 单 HTML 体积高达 2.45 MB（2510989 字节）且经过代码混淆，同时启动期需要完成 73 步图形/特效预编译（PREPARING GRAPHICS 66 / 73），造成首屏进入耗时过长。
  - 静态指标缺少 DPR 钳位（hasDprClamp=false）、主循环步长钳位（hasDeltaClamp=false）以及全局静音按钮（hasMuteToggle=false），高分辨率屏幕下存在显存与帧率压力。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器在加载期测得 62 FPS，无 Console Error、Page Error 与 404 报错，pixelDiffPct 为 16.32%（主要来自加载进度条推进与 Tip 轮播切换）。但由于 73 步图形准备流程耗时超过试玩采样窗口，自动化测试未能进入 3D 主菜单与实际局内战斗。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均展示了氛围浓厚的雨夜公路加油站主题插画（霓虹风 GRAVEYARD Shift 标志、雨幕、车灯废墟与聚集丧尸群），构图极具美式恐怖大片感；但 02_active.png 左下方「TIP The ammo crate out front...」暗灰色提示文字直接压在深黑湿滑沥青路面上，无半透明底衬导致对比度极低、难以辨认，右下角也尚未过渡到 PLAY/SETTINGS 主界面。
- **玩法与手感**: 结合官方简介与按键引导，游戏构建了经典的使命召唤僵尸模式式路边卡车驿站生存循环：包含 10 把可单次强化的枪械、木板封窗防御、点数解锁区域、恢复电力激活工作台/四台增益机器、神秘武器箱以及 Top 100 排行榜，并支持手机横竖屏触控；但实际首玩需先熬过漫长的 73 步图形烘焙等待。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 优化首屏 73 步图形准备管线：合并重复着色器变体、对非首屏武器/高阶特效采用后台渐进预热，将可交互等待时间压缩至 2–3 秒内。
  - 为加载页左下角 TIP 区域添加半透明深色渐变底板以提升文字可读性，并补充 DPR 上限钳位（max 1.5–2.0）、dtClamp 及静音按钮。
- **P1 中期玩法深度与内容扩展**:
  - 在加载界面增加分阶段跳过/后台编译提示，并为 3D 局内补充更直观的电力开关、封窗交互与墙体买枪引导标记。
  - 拆分 2.45 MB 单体文件为按需懒加载模块与压缩静态资源，降低移动网络首开白屏/加载门槛。
- **P2 长期架构与生态演进**:
  - 增加多张高速公路服务区/汽车旅馆生存地图与特殊变异僵尸波次，并探索基于房间的 2–4 人联机协作求生。

---

<a id="game-ironvale"></a>
### Ironvale (`ironvale`)

- **分类**: strategy | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL
- **四维评分**: 综合 **7.5/10**（玩法 8 · 视听 7 · 手感 7 · 代码 6.5）
- **实测遥测**: FPS=47, 像素变化=85.17%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 12385.7 KB, 7,026 行 (含压缩/打包 JS)
- **一句话总评**: 网页端难得的帝国式三时代 3D 即时战略作品，内容体量惊人但帧率与体积偏重。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ironvale/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ironvale/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目由 5 个文件构成（index.html 自动跳转至 500.8 KB 的压缩核心页 ironvale.html，引入 589.3 KB 的 lib/three.min.js 与高达 11.28 MB 的混淆模型包 models/core.js，总计约 12.1 MB）。围绕经典 RTS 架构实现了 3 条战役线（共 10 章，首章可玩）与遭遇战（Skirmish）、三时代演进（Settlement → Feudal → Iron）、四类资源经济、村民自动作业（AUTO-WORK）、驻军与箭塔防御、战争迷雾、天气系统及奇观倒计时胜利条件。
- **代码亮点**:
  - 在单浏览器环境内完整搭建出高度成熟的经典 RTS 闭环，涵盖科技树建筑前置（如升级封建时代需 400 食物及两座特定采集建筑）、编年史、快捷键映射（R/T/Y/F/G/H/C）与 8 步新手引导。
  - 美术资源整合度高，利用 poly.pizza CC0/CC-BY 资产拼装出极具秋日森林氛围的城镇中心、农田、鹿雕像与栅栏场景。
- **缺陷与风险**:
  - 资源载荷与渲染性能负担重：models/core.js 单体文件高达 11.28 MB（占总包体 89%），且进入实际战局后右上角自测帧率仪直接跌至 27 fps；缺少 DPR 钳制（hasDprClamp: false）与几何/材质销毁（disposeCount: 0）。
  - 系统工程能力缺口明显：完全没有 Web Audio 音效（hasAudioApi: false）；未检测到标准窗口 resize 处理与页面失焦暂停（hasVisibilityPause: false）；仅支持桌面键鼠（hasTouchSupport: false），未对触控屏做交互降级。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，1280×720 下虽无 Console/Page Error 与 404 且测试框架录得平均 47 FPS，但进入 02_active.png 实际战局视图时游戏内建帧率显示已降至 27 fps；点击「Play」后场景完全切入战役地图，nonBlankPct 99.83%，pixelDiffPct 为 85.17%。
- **画面与 HUD**: 01_initial.png 在秋叶彩林与蓝顶城镇中心的实时 3D 环绕背景上叠加古铜金边框选关面板，Campaign/Skirmish 页签与四章进度状态清晰；02_active.png 展示第一章「The Green Vale」任务简报弹窗与完整 RTS HUD：顶部四项资源、人口、时代、天气（Clear）、闲置村民/部队计数、自动采集开关与 27 fps 指示条一目了然，底部城镇中心（2880/2880 HP）信息卡、指令快捷键格与右下带视野锥的战争迷雾小地图专业度极高，唯独未探索区域迷雾过于漆黑，削弱了初期视野明亮度。
- **玩法与手感**: 融合采集、造屋、爆兵、驻防箭塔与奇观胜利的玩法深度在网页小游戏中罕见其匹，引导提示（Step 1 of 8）与「AUTO-WORK ON」降低了上手门槛；但 27 fps 下的镜头拖拽略显沉滞，且全程缺乏点击确认音、伐木采矿与交战号角声，操作反馈不够清脆。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 排查并治理战局 27 FPS 性能瓶颈：合并静态树木/矿石为 InstancedMesh、限制渲染器 DPR 上限至 1.5、降低战争迷雾与阴影贴图的每帧重绘频率。
  - 补充 Web Audio API 基础选中、建造落成、警报号角音效，并加上 window resize 自适应与失焦暂停。
- **P1 中期玩法深度与内容扩展**:
  - 将 11.28 MB 的 models/core.js 拆分为按章节或时代按需流式加载的独立 glTF 分包，大幅缩短首屏等待。
  - 优化战争迷雾边缘过渡与灰暗色调以提升地形可读性，并加入 localStorage 战役关卡进度与局内快速存档。
- **P2 长期架构与生态演进**:
  - 基于现有 Skirmish 遭遇战引擎拓展异步局域网/WebSocket 双人对战与地图编辑器。
  - 在其余两大阵营（Windrider Clans、Stoneholt Clans）实现差异化兵种科技树与独特英雄技能。

---

<a id="game-feiche-3d"></a>
### 飞车 3D (`feiche-3d`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r169), WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7/10**（玩法 7.5 · 视听 7 · 手感 6.5 · 代码 6.5）
- **实测遥测**: FPS=23, 像素变化=95.62%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 701.0 KB, 4,362 行
- **一句话总评**: 玩法还原度颇高的单文件3D同人竞速，集气双喷齐全，但默认高画质拖累帧率。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/feiche-3d/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/feiche-3d/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 index.html（701.0 KB，4,362 行）内嵌完整 Three.js r169 源码及压缩后的主控类 qc。渲染管线集成 EffectComposer、UnrealBloomPass、2048 级阴影贴图、Canvas 2D 速度线叠加层及 skids/smoke/glow 粒子池；音频由 Web Audio API 合成；支持 localStorage 持久化、DPR 限制与移动端触控。
- **代码亮点**:
  - 单文件实现完整竞速机制，涵盖 4 条赛道（11城、情迷爱琴海、法老金字塔、雪地大冒险）、竞速与道具双模式、漂移集气、smallBoost 小喷、双喷、氮气及 AI 车手。
  - 主循环具备时间步长钳位（Math.min），并包含 62 处资源 dispose 清理调用、DPR 限制与自适应视口 resize 处理。
  - 粒子系统与刹车拖痕（skids）根据距离进行剔除优化，在氮气与小喷期间动态调整相机 FOV、镜头震动与 Bloom 辉光强度。
- **缺陷与风险**:
  - 主逻辑（qc 类所在尾段）高度压缩在单行内，与内嵌引擎源码混排，后期维护与模块拆分成本较高。
  - 缺少页面可见性监听（visibilitychange 自动暂停缺失），切出标签页后比赛计时与状态易异常。
  - 默认画质设为 high（极致），同时开启抗锯齿、2048 阴影贴图与 UnrealBloomPass 后处理，无头环境实测仅 23 FPS；另存在 7 处 innerHTML 写入，需注意 XSS 与重排风险。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，零 Console 错误、零 Page 错误与零本地/外链 404，画布正常渲染（4 个 Canvas，主视图 1280×720，pixelDiffPct 达 95.62%），但默认极致画质下实测仅 23 FPS，软件渲染与中低端设备性能余量不足。
- **画面与 HUD**: 01_initial.png 显示选图/赛车/圈数/画质主界面，深蓝底色搭配橙黄渐变的扁平卡片层次清晰，键位引导明确。02_active.png 进入「START·11城」发车倒计时，车辆尾灯泛红光与路边护栏清晰可见，右上角小地图、左上角排名与右下角仪表盘完备，但左下角默认展开的按键说明面板体量偏大，在战斗/竞速视野中略有遮挡。
- **玩法与手感**: 精准复刻端游默认键位（↑↓←→ 控车、Shift+方向漂移、出弯点按 ↑/W 触发小喷、Ctrl 释放氮气或道具），同时支持起始喷射与落地喷；道具赛涵盖导弹、香蕉皮、天使与磁铁。低帧率一定程度削弱了出弯小喷与双喷的判定跟手度，移动端虽预留触控按钮，多指并发操作门槛依然偏高。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将默认画质档位调整为均衡或增加首次启动自动降级策略，在低帧率下自动关闭 2048 实时阴影与 UnrealBloomPass，确保 60 FPS 基线。
  - 补充 visibilitychange 与 blur 事件自动暂停逻辑，避免切屏后倒计时与 AI 车手继续推进。
  - 收窄左下角按键说明弹窗默认尺寸或默认折叠为悬浮小角标（按 H 展开），释放左侧赛道视野。
- **P1 中期玩法深度与内容扩展**:
  - 将内嵌的 Three.js 引擎与业务脚本拆分模块并保留未压缩源码构建流程，清理 innerHTML 拼接为安全的 DOM 节点更新。
  - 优化漂移起漂与回正小喷的时间窗口提示，增加更直观的音画反馈（如方向回正闪烁图标），降低双喷上手门槛。
  - 针对移动端重构触控布局，提供自动油门开关与更大的漂移/喷射拇指热区防误触设计。
- **P2 长期架构与生态演进**:
  - 引入基于 WebRTC 或 WebSocket 的轻量级幽灵车计时赛与实时联机房间，增强竞速社交留存。
  - 开放赛道 JSON 配置格式或内置简易赛道编辑器，支持社区 UGC 地图创作与分享。
  - 完善赛车涂装定制与赛道成绩排行榜系统，探索轻量皮肤解锁或赛季挑战任务。

---

<a id="game-transport-ship-3d"></a>
### 运输船 3D (`transport-ship-3d`)

- **分类**: shooter, 第一人称射击, 团队竞技 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r186), WebGL, Canvas 2D, GLSL Shaders, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7.5 · 手感 6.5 · 代码 7.5）
- **实测遥测**: FPS=22, 像素变化=9.3%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 841.6 KB, 5,123 行
- **一句话总评**: 高度还原 CF 运输船空间结构与蹲跳战术，但默认极致画质帧率仅 22 FPS。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/transport-ship-3d/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/transport-ship-3d/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目为 841.6 KB（5122 行）单文件 HTML，内嵌 Three.js r186 与完整客户端竞技架构。工程模块清晰：环境层 Jl 构建天空盒、云层着色器（$v）、海浪及船体开尔文尾波着色器（Yv），并通过 PMREMGenerator 实时烘焙环境光贴图；物理与导航层由 4 米空间哈希网格 gr（支持旋转包围盒 rayOBB 检测及子步胶囊碰撞体平滑台阶跨越 move）和 A* 寻路网格 Ql（含直线路径拉平 lineFree）构成；表现层包含程序化枪械构造器 Jv（AK-47、M4A1、AWM、MP5、沙鹰、军刀与手雷）、弹簧阻尼第一人称手臂系统 rc、实例化弹孔 xr 与粒子池 tc。
- **代码亮点**:
  - 经典地图物理还原极到位：利用 OBB 空间网格与阶梯/蹲跳支持，精确复刻了船头/船尾出生舱、中路斜放 V 形集装箱、两侧管道及二楼架枪点，A* 寻路配合直线拉平让机器人能稳定走位。
  - 零外部素材自包含：海洋尾波 GLSL、程序化木材/粗糙度/法线纹理、枪模几何合并缓存（Na）以及随光线探针（updateLightProbe）动态变化的室内外手部照明皆在单文件内自给自足。
- **缺陷与风险**:
  - 默认画质预设采用「极致」（4096 阴影贴图、高精度海洋片段着色器、全分辨率 DPR 上限 2），在无头浏览器/核显环境下仅跑出 22 FPS，且调用已被 Three.js r186 弃用的 PCFSoftShadowMap 触发 Console 警告。
  - 缺少主循环 dtClamp 保护与 pointerlockerror 异常监听，无全局静音按钮（hasMuteToggle=false），且切换画质需要整页刷新重载；自动试玩流程中开始菜单按钮容易被误触成难度选项。

**2. 试玩评测**
- **运行与性能**: 本地实测运行状态为 playable，但平均帧率仅 22 FPS 偏低；主画布 1280x720 与雷达等双画布正常初始化，pixelDiffPct 为 9.3%，产生一条 Three.js PCFSoftShadowMap 废弃警告，无报错与 404。因自动化点击未能点中底部「开始游戏」黄色宽按钮（clickedStart 为 null，误触「简单」难度），实测截图停留在主配置弹窗。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均展示了信息密度极高但排版规整的「CROSSFIRE · 团队竞技 运输船」开局设置浮层：左侧为背景故事与完整键位图（含 C 蹲、Shift 静步、B 换枪、F 检视、1–4 切武器），右侧支持阵营（潜伏者/保卫者）、4 把主武器、对战规模（4v4/6v6/8v8）、击杀目标、4 档人机难度、白天/黄昏及画质调节；背景透出带有反光海浪与船舷栏杆的 3D 海景，黄黑字体对比醒目。
- **玩法与手感**: 具备完整团队死斗规则、武器差异化数值（AK-47 高爆头倍率、AWM 开镜单发击杀、MP5 高射速及快切 Q）、复活无敌闪烁保护及 Tab 计分板，并适配移动端触控；但 22 FPS 会显著拖累急停点射与狙击甩枪手感，亟需下调默认画质门槛。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将默认画质调整为「均衡」（2048 阴影贴图、中等海洋分辨率），替换已废弃的 PCFSoftShadowMap 为 PCFShadowMap 以消除警告，并支持局内热切换画质而无需整页重载。
  - 补充 dtClamp 与 pointerlockerror 处理、添加快捷键静音开关，并优化首屏「开始游戏」按钮聚焦与快捷键回车启动。
- **P1 中期玩法深度与内容扩展**:
  - 为机器人 AI 增加掩体探头、听声辨位（响应 Shift 静步与枪声）与二楼高点架枪行为，避免机械式对枪。
  - 增加击杀播报特效、伤害方向指示器及武器后坐力/弹道落点微调反馈，进一步逼近端游枪感。
- **P2 长期架构与生态演进**:
  - 基于现有空间网格与规则框架接入 WebSocket/WebRTC 轻联机房间，实现真正的 4v4 真人运输船对战与观战回放。

---

<a id="game-flight-simulator-nfljgw"></a>
### Open Skies (`flight-simulator-nfljgw`)

- **分类**: racing, explore | **托管方式**: self-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 8.5 · 视听 7 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=50, 像素变化=20.12%, Console Errors=1, Local 404=1
- **静态规模**: 1 文件, 5368.9 KB, 12,276 行
- **一句话总评**: 工程体量惊人的单文件六自由度全球飞行模拟器，教培完备但本地缺少高清资源与细腻地景。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/flight-simulator-nfljgw/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/flight-simulator-nfljgw/02_active.png)

**1. 代码评审**
- **架构与实现**: 体量高达 5.37 MB（12,276 行）的未压缩单文件工程，内聚了完整气动物理仿真（stepSim）、13 款机型数据（AIRCRAFT）、15 课飞行学院（LESSONS）、嵌入式纽约公开地理数据（NYC_DATA 掩码与建筑高度栅格）、RealWorld（Cesium 3D Tiles 接口与自动降级机制）、2D 航图与 Web Audio 引擎音效，并支持多模式操控输入。
- **代码亮点**:
  - 硬核空气动力学建模：stepSim() 实现了 ISA 标准大气密度（isaRho）、迎角/侧滑角升阻力、失速与螺旋自转（s.spin）、地面效应（gef）、长周期俯仰阻尼（phDamp）、襟翼/起落架气动变化及前三点/后三点地面滑跑摩擦。
  - 完善的渐进式教学架构与输入兼容：内置 15 课教学与全球机场航线规划，同时无缝兼容键盘、鼠标操纵杆、触控、设备陀螺仪倾斜及标准手柄。
  - 工程健壮性高：具备 dtClamp、DPR 限制、resize 自适应、visibilitychange 后台暂停以及 56 处显式资源 dispose 清理。
- **缺陷与风险**:
  - 代码结构严重单体化（5.37 MB 单 HTML 内嵌数据、Three.js、Cesium Token 及全部系统），首屏解析与维护负担较重。
  - 本地沙盒环境请求 hd/meta.json（HD_BASE = 'hd/'）触发 404 控制台报错，且在无外网或未启用 RealWorld 实景瓦片时回退为单调的纯色程序化地面。
  - 存在 24 处 innerHTML 界面渲染操作，且缺乏固定物理步长累加器（fixedStep=false），高变帧环境下极端机动精度受限。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable_with_warnings，平均运行帧率达 50 FPS，pixelDiffPct 为 20.12%（因左侧教培侧栏静止，右侧天空视野变化占比较小）。无 Page Error 与外链错误，唯一异常为本地请求 /games/flight-simulator-nfljgw/hd/meta.json 返回 404，导致 1 条 Console Error。
- **画面与 HUD**: 01_initial.png 与 02_active.png 展现了极为清爽的航空手册风格左侧边栏（浅灰蓝底色、清晰的飞行员进阶进度条与教案卡片），字体排版克制易读。但右侧 3D 视口在离线回退模式下仅有蓝色渐变天空、远处绿地边线与袖珍塞斯纳 172 模型，缺少云层立体感与地面参照物，视觉冲击力远逊于其物理深度。
- **玩法与手感**: 从 Lesson 1「俯仰控制空速」起步的教学曲线极其友好，配有明确的目标空速（65 kt）与渐进辅助开关。键盘俯仰/滚转经过指数曲线平滑（keyCurve），油门、配平（T）、襟翼（F/V）、视角（C）与自动驾驶（U）齐全，飞行手感扎实沉稳；但纯离线状态下远景空旷，视觉速度感偏弱。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在加载 hd/meta.json 前增加显式配置开关或本地回退捕获，彻底消除本地/离线环境下的 404 控制台红错。
  - 在离线回退渲染模式下补充程序化低空云层、机场周边地标与跑道灯光粒子，改善巡航教学时的速度感与地景单调问题。
  - 将物理积分封装进固定步长累加器（如 1/60s 或 1/120s），保证跨设备大攻角失速与着陆碰撞表现一致。
- **P1 中期玩法深度与内容扩展**:
  - 拆分 5.37 MB 单体文件为模块化构建（按需懒加载机场数据库、NYC 栅格与各机型 glTF 模型），显著缩短冷启动耗时。
  - 优化第一人称座舱仪表视图与 HUD 指引叠层，使新手在不看左侧长篇文本时也能直接盯住关键空速/姿态目标。
- **P2 长期架构与生态演进**:
  - 扩展特情处置挑战（如侧风盲降、单发失效迫降）与每日全球机场天气挑战排行榜。
  - 探索共享空域多人联机飞越模式或航迹回放导出功能，强化核心飞友社区粘性。

---

<a id="game-nightshift-fable"></a>
### NIGHTSHIFT: Survive the Midnight (`nightshift-fable`)

- **分类**: racing, action | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, Rapier Physics, WebAssembly, glTF / 3D Assets, WebGL, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=59, 像素变化=80.54%, Console Errors=0, Local 404=0
- **静态规模**: 28 文件, 16117.0 KB, 7,974 行 (含压缩/打包 JS)
- **一句话总评**: 融合WASM物理、音轨合成与PBR雨夜渲染的标杆级网页赛车，仅少量UI叠字待修。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/nightshift-fable/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/nightshift-fable/02_active.png)

**1. 代码评审**
- **架构与实现**: 由 Vite 工程化打包的 28 文件项目（总计 16.1 MB），明确拆分为 Three.js 渲染块（three-BuFZTjLb.js）、Rapier WASM 物理引擎（rapier-Ct8Isipz.js）、主业务逻辑（main-CP4ZQMcJ.js 590.5 KB）、GLB 车辆模型及多套 WebP PBR 贴图（asphalt/concrete/metal 的 albedo、normal 与 rough）。世界以 220 m 为区块流式生成高速与隧道，音频采用独立线程的 AudioWorklet 八缸物理引擎合成器（EngineProcessor）。
- **代码亮点**:
  - 顶级网页视听工程：自定义 NsFilm 后期着色器实现高动态对数色调映射、胶片颗粒与受损红边脉冲；雨雾粒子着色器（uSprayShutter）基于镜头相对速度实时拉伸水花；AudioWorklet 按八缸点火序列（FIRING = [0,4,2,6,3,7,1,5]）合成逼真声浪。
  - 严格物理规范与资源管理：集成 Rapier WASM 固定时间步长（fixedStep=true）刚体碰撞，包含 124 处显式 dispose 调用、DPR 钳位、visibilitychange 暂停以及源码实存的 resize 监听（静态分析因模板字符串语法误判为 false）。
  - 画面品质分级策略清晰（按质量档位动态控制交通流上限 trafficMax/oncomingMax、各向异性过滤、体积效果与胶片颗粒）。
- **缺陷与风险**:
  - 完全面向桌面端设计，未提供移动端触控虚拟按键（尽管静态启发式误检 touch=true，FAQ 已说明仅支持键盘与手柄）。
  - 爬取镜像日志显示曾出现 7 条 assets/assets/ 路径 404（幸得 23 项运行时资源抢救成功，本地运行未受阻，但反映资源基址配置存在冗余前缀风险）。
  - 未实现外层 delta time 硬钳位（hasDeltaClamp=false），虽然内部采用固定物理步长，仍建议防护休眠唤醒后的大 delta 堆积。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，实测流畅稳定在 59 FPS，pixelDiffPct 达 80.54%，零 Console 错误、零 Page Error 与零本地/外链运行时 404。
- **画面与 HUD**: 01_initial.png 呈现出近乎主机级的雨夜湿地反光与黑色跑车建模细节（红色刹车卡钳质感突出），但加载完成状态的「NIGHTSHIFT / READY 100%」提示与菜单文字叠压在车身中部，略显杂乱。02_active.png 实机画面极其震撼：路灯在湿沥青上的拉长倒影、城市夜景轮廓、尾灯拉丝与飞溅水雾极具沉浸感；唯右下角「S BRAKE / A D STEER」按键提示与「NITRO」氮气槽存在轻微文字重叠。
- **玩法与手感**: 围绕车流穿行、近距离擦身（Near Miss）连击倍增、4 秒一次氮气爆发与油罐车连环事故规避构建了高肾上腺素的无尽高速循环。搭配 Rapier 物理碰撞、档位切换反馈（GEAR 3 / 143 KM/H）、手刹漂移与标准手柄支持，高速穿梭的车速感与碰撞打击感俱佳。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复主菜单阶段加载文字「NIGHTSHIFT READY 100%」未完全淡出及游戏内右下角 NITRO 能量条与按键提示重叠的 CSS 布局问题。
  - 在驱动主循环外层补充 delta time 上限钳位，防止长时间切屏或锁屏恢复后物理子步循环卡顿。
  - 规范打包构建中的资源公共路径（base path），避免出现冗余的 assets/assets/ 嵌套请求。
- **P1 中期玩法深度与内容扩展**:
  - 补充可选的极简移动端触控转向/氮气交互方案或明确的前端设备拦截引导，改善移动访问体验。
  - 在无尽高速公路基础上增加动态天气阶段切换（如暴雨倾盆、浓雾路段、多车连环事故封路预警）及车辆损伤外观形变。
- **P2 长期架构与生态演进**:
  - 加入多款可解锁车辆与夜间车库性能改装，配合 localStorage/云端连击最高分与距离排行榜提升长线留存。
  - 探索幽灵车挑战与分段检查点计时模式，从纯粹无尽生存拓展出更多竞速目标。

---

<a id="game-saltline-online"></a>
### 盐线行动 Online (`saltline-online`)

- **分类**: shooter, 多人对战, 第一人称射击 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js (r180), WebGL2, Canvas 2D, Web Audio API
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 3 · 手感 2.5 · 代码 4.5）
- **实测遥测**: FPS=60, 像素变化=0%, Console Errors=1, Local 404=3
- **静态规模**: 43 文件, 2136.9 KB, 20,994 行 (含压缩/打包 JS)
- **一句话总评**: 堆叠大量联机与外围模块，却因脚本路径 404 彻底卡死在启动门禁。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-online/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltline-online/02_active.png)

**1. 代码评审**
- **架构与实现**: 共 43 个文件、2136.9 KB（总计 20994 行，核心 bundle 已混淆），以 Three.js r180 为底座外挂了极为庞大的扩展脚本体系：js/boot-gate.js 负责 WebGL2 预检与按序加载 60 个 CORE_SCRIPTS 及 5 个 MODULE_SCRIPTS，外围包含 bayhaven-lift.js（18 层周期电梯同步调度）、audio-tap.js（劫持 AudioNode.connect 录制/推流音频）、client-options.js（性能采样自适应画质）、play-schedule.js（北京时间工作日限玩门禁）、gold-supply.js 与集装箱广告/商城界面等。但核心联机与战场脚本 js/game.bundle.js 从未被成功唤醒执行，且源码未检出真实活跃 WebSocket/WebRTC 实例。
- **代码亮点**:
  - 部分工程子模块颇有巧思：webgl-guard.js 配合 sessionStorage 实现崩溃自动重载恢复；dtClamp、resize、visibilityPause 与音频静音开关均有覆盖；bayhaven-lift.js 通过 UTC 纪元时间取模实现无需服务端帧同步的确定性电梯运动。
  - audio-tap.js 利用 WeakMap 包装原生 AudioNode.connect 为实时语音或录制留出无侵入采集通道，i18n 与中英文切换框架结构完整。
- **缺陷与风险**:
  - 致命路径与资源缺失缺陷：boot-gate.js 第 205 行硬编码使用绝对根路径 '/js/' + file 加载脚本，而在本地子目录镜像环境下缺少 portal-arrival.js 等多份核心模块（实测 /js/portal-arrival.js 返回 404 与 ERR_ABORTED，/api/game/play-schedule 返回 404），导致 loadSequence 直接中断，预加载的 game.bundle.js 根本无法运行。
  - 过度堆叠未解耦的外围业务系统（工作日限玩倒计时、集装箱广告系统、商城、多套强制布局 forced-layout.js 与 20 份独立 CSS），且缺少 DPR 钳位与 PointerLock 异常管理，工程复杂度失控且严重影响首屏稳定性。

**2. 试玩评测**
- **运行与性能**: 虽然状态标记为 playable_with_warnings 且表面上报 60 FPS，但实际上完全无法游玩：pixelDiffPct 为 0%，主画布停留在默认 300x150 像素未初始化 WebGL 场景；Console 报 404 与 preload script 未使用警告，/js/portal-arrival.js 与 /api/game/play-schedule 均返回 404。
- **画面与 HUD**: 01_initial.png 与 02_active.png 两张截图完全一模一样，均卡在黑底加载引导层：居中 SALTLINE 标题下方弹出红框报错卡片「Battlefield assets failed to load / Some game scripts did not load. Check the connection and wake the renderer again.」以及「INITIALIZE AGAIN」重试按钮，右上角中英文切换胶囊正常显示，但全屏无任何 3D 渲染画面。
- **玩法与手感**: 根据简介与模板结构，本作设计了港口多人自由混战、5 秒复活、多区域/电梯/飞船拓展与语音频道功能，并附带了严格的北京时间工作日禁用门禁；然而在实际本地环境中，由于启动链在第 5 个脚本即因 404 熔断，玩家与测试脚本均无法进入选角大厅或任何可操控的战斗界面。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即修复脚本加载路径与镜像缺失：将 boot-gate.js 及 index.html 中的 '/js/'、'/css/' 绝对根路径改为相对路径或基于 document.baseURI 解析，补全缺失的 portal-arrival.js 等全部 CORE_SCRIPTS 依赖，并对 /api/game/play-schedule 提供离线降级默认值。
  - 精简启动链路：将 60 余个串行加载的 CORE_SCRIPTS 通过打包器合并为按需加载的少数 Chunk，避免单个非核心功能脚本（如广告、限玩日程）失败阻断整个 3D 引擎初始化。
- **P1 中期玩法深度与内容扩展**:
  - 剥离或提供开关以关闭非游戏核心干扰模块（如集装箱广告预览、强制横竖屏遮罩与工作日停服门禁），确保纯单机/沙箱离线体验可顺畅进入港口战场。
  - 补充 DPR 钳位与标准 PointerLock 错误处理，确保不同屏幕与浏览器下鼠标锁定和分辨率缩放可控。
- **P2 长期架构与生态演进**:
  - 重构为前后端分离的清晰架构，将多区域地图、房间联机状态同步（WebSocket）与语音通讯（WebRTC）与核心单机原型解耦，建立自动化冒烟测试门禁。

---

<a id="game-duskline-vxn7rh"></a>
### Duskline (`duskline-vxn7rh`)

- **分类**: 动作, 无尽跑酷, 街机 | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: WebGL2, WebGL, GLSL, SVG, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 7.5 · 视听 8 · 手感 8 · 代码 9）
- **实测遥测**: FPS=60, 像素变化=76.12%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 91.0 KB, 2,169 行
- **一句话总评**: 93KB 零依赖纯手写 WebGL2 跑酷佳作，实例化批处理、自定义着色器与自适应降级俱全。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/duskline-vxn7rh/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/duskline-vxn7rh/02_active.png)

**1. 代码评审**
- **架构与实现**: 令人赞叹的零外部依赖单文件架构（`index.html` 仅 93,215 字节、2,168 行，无任何第三方库、CDN 或二进制资产）。图形管线直接基于原生 WebGL2/WebGL1（`initGL`），设计了固定步幅的实例化渲染列表 `IList`（`cubes` 上限 6000、`cyls` 128、`octs` 400、`glows` 1600、`shads` 200），通过 4×3 矩阵与附加属性 `aMisc` 在 `VS_MAIN`/`FS_MAIN` 单 Shader 中区分建筑发光窗格（`mat < 1.5`）、高架轨道枕木（`mat < 2.5`）与列车车窗（`mat < 3.5`），并手写 `SKY_FN` 日落渐层天空盒。物理与手感模块实现 0.09 秒土狼时间（`coyote`）、跳跃/滑铲输入缓冲（`bufJump`、`bufSlide`）、指数平滑换道（`stepPlayer`）与三档渐进障碍生成（`genRow`/`hasEsc` 确保必有生路）。
- **代码亮点**:
  - 工程极度克制且容错完整：包含 5 档帧率自适应画质阶梯（`TIERS` + `perfSample` 自动调节像素比 `pr`、视距 `far` 与速度线数量）、`webglcontextlost`/`webglcontextrestored` 上下文丢失重建、切屏与失焦自动暂停（`visibilitychange` / `blur`）以及最高分本地存储。
  - 纯 Web Audio 程序化合成音景：通过 `tone()`、`noise()` 与 `musStep()` 实时合成节拍伴奏、跳跃/滑铲/火花连击升调音效与警报声，完全零音频素材开销。
- **缺陷与风险**:
  - 静态代码未做 `devicePixelRatio` 单独上限钳制（依赖 `TIERS` 中 `pr` 手动调节），但在高 DPI 大屏下第 0 档 `pr: 2.0` 仍可能带来较高填充率压力；另外静态检测显示 `disposeCount=0`（虽采用固定预分配缓冲区复用而无内存泄漏，但切换重开时全靠数组复写）。
  - 无头试玩中默认进入 `run` 状态时，追击无人机（`emitDrone`）在屏幕正上方偏低位置悬停体积较大，会一定程度遮挡远景上方天空与隧道入口视线。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测稳定 60 FPS，零 Console Error、零 Warning、零 Page Error、零 404，Canvas 非空白率 100%，开跑后像素变化率 76.12%，响应与重启几乎瞬时完成。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`：`01_initial.png` 呈现温暖的橙紫黄昏天际与高架轨道城市剪影，发光窗格纵深感强，斜体 `DUSKLINE` 标题、三枚半透明键位卡（`LANE` / `JUMP` / `SLIDE`）与琥珀色圆角 `START RUN` 按钮视觉层级极佳；`02_active.png` 中左侧能量火花菱形矩阵、远方迎面驶来的发光列车与轨道边缘亮黄护栏辨识度极高，左上角大字斜体 `SCORE 25`、中上暂停/静音圆钮及右上角 `BEST` 显示清晰无遮挡，仅顶部悬停的清扫无人机占据了约四分之一上方视野。
- **玩法与手感**: 三道换线、跳低障、滑高障、踩斜坡上车顶跑酷、双次失误被无人机抓获（6.5 秒危险窗口）及磁铁/护盾道具构成完整爽快的经典跑酷循环；预输入缓冲与土狼时间让高频切换操作极少吞键，兼顾桌面方向键/WASD 与移动端触屏滑动。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 微调追击无人机在常规奔跑状态下的摄像机相对高度与缩放（或在安全状态下略微退至镜头后上方边缘），减少其对画面正上方与远方列车预览视线的遮挡。
  - 在 `resize()` 中为渲染分辨率增加最大像素总数兜底限制，避免超宽屏或 4K 屏幕下初始帧直接吃满高负载。
- **P1 中期玩法深度与内容扩展**:
  - 增加赛道主题/时段变化（如穿过地下霓虹隧道、暴雨闪电段或跨海大桥），打破长跑超过 2 分钟后的视觉单调感。
  - 加入日常任务与里程碑徽章（如“连续车顶奔跑 500 米”“零碰撞突破 5000 分”），并用收集的能量火花解锁机器人外观配色或尾焰。
- **P2 长期架构与生态演进**:
  - 引入每日固定种子挑战赛（代码中已有 `Rng(seed)` 确定性伪随机数生成器，天然支持同图竞速）与离线/轻量排行榜。
  - 扩展更丰富的轨道机关（如移动横向激光门、可破坏箱体与二段跳能量板）以提升高阶技巧上限。

---

<a id="game-undertow-y8xvs5"></a>
### Undertow (`undertow-y8xvs5`)

- **分类**: racing, simulation | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r180), WebGL2, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=57, 像素变化=87.24%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 1713.9 KB, 8,190 行
- **一句话总评**: 暴雨夜港拖拽模拟佳作，物理子步、拖拽张力与纯合成声景结合紧实，完成度极高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/undertow-y8xvs5/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/undertow-y8xvs5/02_active.png)

**1. 代码评审**
- **架构与实现**: 基于 Saltline 引擎的单文件（1.71 MB，8,190 行），包含 Three.js r180 WebGL2 渲染内核、纯代码 Web Audio 合成器 window.UTAudio 以及未压缩的拖船核心系统。业务涵盖 5 个剧情章节（castoff、flotsam、knock、channel、lee）与无尽 Storm Shift 模式，集成浮力姿态同步（syncBody/seaH）、3 次子步物理引擎（physStep）与 200×200 Canvas 雷达（drawRadar）。
- **代码亮点**:
  - 极其优秀的纯 Web Audio 音频工程（UTAudio）：挂载动态压缩器（DynamicsCompressor）与 WaveShaper 饱和塑形，动态驱动主机轰鸣、风暴风浪、缆绳绷紧呻吟、集装箱敲击水听声纳（setKnock/ping）及渡轮汽笛。
  - 扎实的拖曳与水动力建模：physStep() 每帧执行 3 次子步积分，真实计算纵横水阻、风浪推力、弹簧拖缆拉力（tow.F）及超过安全阈值后的断缆应力（snapLine），并配有驳船吊机平滑起吊动画（updateLifts）。
  - 完备的工程防护：99 处 dispose 资源释放、visibilitychange 暂停静音衰减、指针锁定及报错兜底、DPR 限制及完整的移动端虚拟摇杆与按键支持。
- **缺陷与风险**:
  - 静态分析提示主循环外层与内层分离（hasDeltaClamp=false/fixedStep=false），虽然 Saltline 外层使用 Math.min(d, 0.05) 钳位，但在极端掉帧下 physStep 子步仍依赖可变 dt。
  - 单文件 1.71 MB 将底层引擎与剧情逻辑紧密耦合，且存在 10 处 innerHTML 界面文本注入，不利于大规模章节增量扩展。
  - 主界面进入需用户交互后解锁 Web Audio 上下文，在无头自动化或静音浏览场景下初次声画同步存在轻微延迟。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，稳定跑满 57 FPS，pixelDiffPct 达 87.24%，nonBlankPct 为 100%，零 Console 错误、零 Page Error 与零 404，整体运行稳如磐石。
- **画面与 HUD**: 01_initial.png 为极简压抑的暗黑加载页（「UNDERTOW / WAITING FOR FIRST LIGHT」），氛围营造直切主题。02_active.png 进入暴雨夜晚的港口实时画面：斜织雨丝、深沉翻涌的水面纹理、港口龙门吊与货轮轮廓、克制的琥珀金高亮主菜单（BEGIN / CHAPTERS / STORM SHIFT）以及底部键位图例排版极佳，视觉质感在网页 3D 游戏中属一流水准。
- **玩法与手感**: 从穿门控船、打捞浮箱、听水听声纳营救被困男孩 Nico，到清理航道及顶住停电渡轮 Albatross 撞向防波堤，五幕剧情张力十足；无尽 Storm Shift 模式进一步提供三命高压循环。拖拽缆绳需控制油门避免过载崩断（超过约 40 米或拉力过载会断裂），拖船惯性、转舵延迟与波浪摇晃带来了令人信服的船舶操纵手感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为 physStep() 引入固定物理步长累加器，确保低帧率设备上弹簧拖缆与船体碰撞的稳定性一致。
  - 在拖缆张力接近临界断缆（r > 0.85）时增加船尾缆绳高亮/火花粒子预警，减少新手因未听清语音而频繁断缆的挫败感。
- **P1 中期玩法深度与内容扩展**:
  - 将 UI 文本渲染从 innerHTML 迁移至声明式 DOM 节点更新，并按章节或资源模块拆分源码工程。
  - 在 Storm Shift 无尽模式中加入随机港口突发事件（如能见度骤降大雾、浮标熄灭、多箱连锁漂流）与高分回放。
- **P2 长期架构与生态演进**:
  - 扩展多艘特性各异的可解锁拖船（如双推进全回转拖轮、破冰/消防援救艇）及双船协同拖拽大型货轮的挑战关卡。
  - 接入本地/云端成绩榜与章节速通评级（S/A/B 级评价体系），提升二周目重玩价值。

---

<a id="game-arcfall-artillery-ho7odp"></a>
### Arcfall Artillery (`arcfall-artillery-ho7odp`)

- **分类**: shooter, strategy | **托管方式**: author-hosted | **本地运行状态**: `needs_backend_or_media` | **技术栈**: Canvas 2D, Web Audio API, PeerJS / WebRTC
- **四维评分**: 综合 **8/10**（玩法 8.5 · 视听 8.5 · 手感 7.5 · 代码 7.5）
- **实测遥测**: FPS=56, 像素变化=22.63%, Console Errors=0, Local 404=0
- **静态规模**: 51 文件, 972.0 KB, 4,704 行
- **一句话总评**: 内容极度丰满的卡通弹道炮击佳作，像素地形破坏与软体/液体渲染令人惊艳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/arcfall-artillery-ho7odp/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/arcfall-artillery-ho7odp/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作包含 51 个文件（总计 995KB、4704 行），代码按 01-core.js 至 11-social.js 顺序挂载共享全局作用域，配合 35 张 .webp 精灵图。核心引擎为自研 Canvas 2D 系统（并未使用 Cannon.js）：基于 Uint8Array(W*H) 的 solid 位图实现像素级可破坏地形与落海判定，抛射物采用 DT=1/240 固定微步长子步进碰撞检测；包含 19 台差异化载具（VEH，每台 3 种弹药含超级技能）、基于延迟队列的回合调度（finishTurn）、161 节点弹簧海面（updateSea）、多通道墨线轮廓合并液体系统（drawGoo）、Web Audio 实时程序化音效与多主题旋律合成（MUS），以及基于 PeerJS WebRTC 的房主权威 P2P 联机（05-online.js，通过 mulberry32 seeded 确定性同步世界生成）。
- **代码亮点**:
  - 玩法机制与内容深度远超普通 AI 生成网页游戏：19 种角色技能各异（如掘地、雷击、弹跳、重力牵引、吸血、燃烧、灭火推击、地形建造、隐身换位、回响延迟爆破等），叠加风力、天气系统与回合间局内商店（SHOP/ECON）及 09-zh.js 完整中文翻译。
  - 视觉与物理细节打磨突出：载具受击/落地具备弹簧果冻形变（updateJelly），液体飞沫（drawGoo）采用先整批画描边再批处理填色与高光的算法呈现融合粘液质感，海面波纹会随物体落水产生实时物理扰动（seaPoke）。
  - P2P 联机设计务实：05-online.js 实现了基于快照差分（netSnap）、地形修改事件重放（netWrap）、断线 30 秒 AI 接管与 sessionStorage 座位重连（CID）机制。
- **缺陷与风险**:
  - 11 个 JS 文件全量依赖全局变量共享（注释显式说明 share one global scope），耦合度高且不利于树摇优化；开局直接预创建 6 张以上 1280×640 离屏画布（tcv/bcv/pcv/fcv/vcv/ocv）且 disposeCount=0，低端移动设备内存占用偏高。
  - 05-online.js 将自建 TURN 服务器凭据（166.108.205.130:3478 的 username/credential）硬编码在客户端代码中，存在被盗刷流量风险，且 PeerJS 脚本依赖 unpkg.com 外部 CDN。
  - 静态资产与社会化功能（排行榜/账号 PIN 存档/WebRTC 信令）高度依赖外部服务，导致本地离线镜像运行状态为 needs_backend_or_media。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器试玩运行于 56 FPS，43 个 Canvas 节点正常创建，像素变化率 22.63%，无任何 Console Error、Page Error 或本地 404，35 份运行时资源均完整加载；因含 P2P 联机及账号系统依赖，runtimeStatus 标记为 needs_backend_or_media。
- **画面与 HUD**: 01_initial.png 与 02_active.png 显示程序化多层山丘背景、亮眼卡通粗描边 UI、底部武器/道具栏（Dart/Scatter/Tempest 与 Dual/Teleport/Repair/Shield）及角度/蓄力条色彩明快、辨识度极佳。但两张截图中画面中央均被“SAVE YOUR PROGRESS?”账户与 PIN 创建弹窗强行遮盖并虚化背景；尽管如此，02_active.png 背景仍可见对战已实际展开，右方出现了清晰的爆炸闪光与“239”伤害数字。
- **玩法与手感**: 延时队列决定出手顺位（轻击可抢连动、大招与 Dual 推迟下回合）与掘穿岛屿让对手跌海的双赢路径极具策略博弈性，手机横屏触控摇杆、微调角条及按住蓄力按钮逻辑完备；但首屏即弹出强制存档/注册遮罩略微打断了即开即玩的流畅感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将“SAVE YOUR PROGRESS?”弹窗从首次开局强阻塞改为非侵入式右上角角标或首局结束提示，确保用户与自动化试玩进入即直达主战场或快速模式选择。
  - 立即移除客户端 05-online.js 中硬编码的 TURN 服务器固定账号密码，改为通过轻量签名接口下发短期动态凭据，并将 PeerJS 库本地化打包消除对 unpkg.com 的依赖。
- **P1 中期玩法深度与内容扩展**:
  - 按职责将 01-core.js–11-social.js 逐步重构为原生 ES Module，对离屏渲染画布和粒子/Goo 数组增加尺寸复用与显式释放策略，降低移动端内存峰值。
  - 在“How to play”和初次蓄力阶段补充落点风力偏移辅助预估弧线（仅新手/练习模式可选），降低新玩家上手弹道射击的挫败感。
- **P2 长期架构与生态演进**:
  - 升级联机架构，在保留 P2P 的同时提供轻量 WebSocket 中继回退与匹配大厅列表，完善排位赛反作弊校验（防止伪造客户端快照或金币）。
  - 开放自定义地形模板/地图编辑器与载具皮肤工坊，结合赛季通行证或每日残局挑战（Challenge）进一步沉淀长线社区生态。

---

<a id="game-misremember"></a>
### MISREMEMBER (`misremember`)

- **分类**: explore | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=58, 像素变化=100%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 11019.8 KB, 4,113 行 (含压缩/打包 JS)
- **一句话总评**: 以视锥监测与模版缓冲传送门驱动的心理恐怖神作，闭眼穿墙与点头交互极具巧思。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/misremember/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/misremember/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件自包含 HTML（约 11.28 MB，4113 行），集成 Three.js r170、`EffectComposer`（Bloom + OutputPass）、内嵌光烘培房间模型与纹理以及自研「记忆失真」核心引擎。核心模块包括：`Bo` 模版缓冲门户空间管理器（基于 `stencilWrite`/`stencilRef` 实现门后空间无缝切换与动态 `relink()`）、`qu` 视觉漂移调度器（依据视锥检测 `_i`/`zu` 与玩家闭眼状态 `gt` 决定物体何时在视野外发生诡异异变）、盒投影环境反射 `z_`、双晚剧情状态机 `Vu`/`V_` 及空间声场 `Xu()`。
- **代码亮点**:
  - 极具创意的核心交互设计：`Yu()` 追踪鼠标垂直/水平摆动振幅，允许玩家真实「点头/摇头」回答场景便签问题（同时保留 `Y`/`N` 快捷键）；长按空格闭眼（`#lidT`/`#lidB` 眼睑闭合）可穿过仅在睁眼时存在的墙壁，而食品储藏室 `veil: 'seen'` 则要求玩家倒退走入。
  - 极高的视听拟真与氛围细节：采用房间级烘焙光照贴图与盒投影立方体贴图反射（木地板反光），结合 `Al()` 实时绘制 13/14 刻度异变挂钟与走时腕表、`Gu()` 手写便签纹理及 Web Audio `HRTF` 空间双耳音频（随开门角度跨门道折射衰减并在闭眼时压低高频）。
  - 本地运行效率惊人，58 FPS 满帧流畅运行，无任何运行时报错或静态资源缺失。
- **缺陷与风险**:
  - 目前仅完成计划中五个夜晚的前两晚（*Almost* 与 *Count*），剧情在第二晚结束时明确提示后续内容尚未制作完成，完整度受限。
  - 无本地进度保存（`hasLocalStorage=false`）、无移动端触控支持（`hasTouchSupport=false`）且缺少切页自动暂停（`hasVisibilityPause=false`）与 `pointerlockerror` 提示处理。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测极其稳定：1280×720 分辨率下达到 58 FPS（本批次最高），像素变化率 100%，0 Console Error、0 Page Error、0 本地 404，模版门户切换与 HRTF 音效无异常。
- **画面与 HUD**: `01_initial.png` 为极简黑底衬线体开场页，氛围克制压抑；`02_active.png` 进入门厅后画面质感惊艳——复古碎花墙纸、高光木地板、波斯地毯与风景油画在烘焙暖光与动态胶片颗粒加持下宛如实体记忆复现，且完全去除多余 HUD，仅左下角保留极细微的操作提示（局部在深色家具边缘偏暗，但不影响主视野沉浸）。
- **玩法与手感**: 解谜逻辑紧扣「观测即固化、盲视即流动」的心理恐怖主题：探索餐桌、时钟、全家福与错位门廊时，异常只在视线移开或闭眼瞬间悄然滋生（含 `J_` 背后灵体压迫），配合点头/摇头与倒退入室等反直觉机制，心理压迫感与惊艳度极高，唯一遗憾是流程偏短（仅两晚）。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为左下角常驻控制提示增加柔和半透明底衬或在交互几秒后自动淡出，进一步提升文字可读性与纯洁画面感。
  - 补充 `localStorage` 章节自动存档与 `visibilitychange` 切页暂停/释放指针锁逻辑，防止长流程误操作丢失进度。
- **P1 中期玩法深度与内容扩展**:
  - 补完剩余三个夜晚（含第 3–5 晚房间扩展、更多物体锚定道具与多结局收束），将这款原型级杰作推向完整叙事作品。
  - 补充 `pointerlockerror` 显式引导面板，并探索可选的纯鼠标/虚拟摇杆兼容模式以降低键鼠操作门槛。
- **P2 长期架构与生态演进**:
  - 将 `11.28 MB` 单文件重构为分章节按需加载包（拆分烘焙贴图与房间几何），并加入可调节恐怖强度/光敏辅助模式及多语言字幕支持。

---

<a id="game-tuktuk"></a>
### TukTuk: وسّع يا باشا (`tuktuk`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r187), WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7/10**（玩法 6.5 · 视听 7.5 · 手感 7 · 代码 6.5）
- **实测遥测**: FPS=55, 像素变化=92.91%, Console Errors=0, Local 404=0
- **静态规模**: 4 文件, 2126.9 KB, 81,409 行
- **一句话总评**: 全代码程序化构建的开罗街头突突车跑酷，美术风格鲜明但存在动态资源未销毁隐患。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tuktuk/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tuktuk/02_active.png)

**1. 代码评审**
- **架构与实现**: 精简的 4 文件结构（index.html 4.2 KB、game.js 38.9 KB 及本地 Three.js r187 模块），源码完全未压缩且逻辑直白。场景由 7 块可循环道路区块（NCHUNK = 7）组成，所有建筑立面、阿拉伯语商铺招牌（facadeTex）、埃及车牌（plate）、小巴（microbus）、出租车（taxi）、西瓜皮卡（pickup）与减速带（speedBump）均通过几何体合并（bake）及 Canvas 2D 程序化纹理生成；音频由 Web Audio 锯齿波/方波/低频振荡器实时合成。
- **代码亮点**:
  - 零外部模型依赖，通过 bake() 合并静态几何体并复用顶点色材质（FLAT/FLAT2/GLOW），大幅降低 Draw Call，本地跑出 55 FPS 流畅表现。
  - 地道文化细节与视觉氛围出色：RTL 阿拉伯语排版、路边水果摊、跨街彩旗（bunting）及带阿拉伯文车牌与西瓜货物的车辆辨识度极高。
  - 具备确定性随机数生成器 mulberry32(SEED)、Math.min(0.05, dt) 步长钳位、双音喇叭（honk）以及内置演示自动驾驶（autopilot）与截图调试接口。
- **缺陷与风险**:
  - 静态检测 disposeCount 为 0：每次调用 microbus()、taxi()、pickup()、coin() 与 speedBump() 均会新建 BufferGeometry 与 CanvasTexture（如车牌贴图），移出视野后仅执行 traffic.remove()/world.remove() 而未调用 dispose()，长局运行存在显存泄漏风险。
  - 缺少 visibilitychange 切屏自动暂停机制，窗口失焦后车辆位置与碰撞判定仍会在恢复瞬间受影响。
  - 静态资源爬取阶段有 19 条纹理/模型/音频引用返回 404（主要来自未清理的 Three.js 模块内字符串与占位引用），且界面依赖 Google Fonts Cairo 在线字体。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩状态为 playable，稳定维持 55 FPS，pixelDiffPct 达 92.91%，nonBlankPct 为 97.63%。虽然静态抓取报告 19 条无关静态引用 404，但实际运行时 Console、Page Error 与本地/外链运行时请求错误均为 0。
- **画面与 HUD**: 01_initial.png 呈现暖色调夕阳埃及街道、彩旗与黄黑相间突突车背影（车后印有「وسّع يا باشا」），黄黑对比鲜明的标题与「ابدأ」按钮居中清晰。02_active.png 展示实际行驶画面，右上角距离（30 م）与左上角车费（0 ج）卡片紧凑、与背景高对比度易读，唯底部作者署名在部分角度会压住车牌区域。
- **玩法与手感**: 核心为三车道无尽躲避，辅以金币收集（+5 镑）、全路幅不可躲避减速带（强制弹跳并短暂减速）与随距离加快的车速曲线（最高 34）。操作支持键盘方向键/A/D、点击左右半屏及滑动换道，响应干脆（指数平滑换道与车身倾角反馈自然），但玩法深度偏轻，中后期仅靠车流密度提速略显单调。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为车辆、金币与减速带建立对象池或集中管理几何体/贴图模板，在移除或 reset() 时调用 geometry/material/texture.dispose() 消除显存泄漏。
  - 增加 visibilitychange 与 blur 自动暂停逻辑，避免玩家切出后直接撞车结束游戏。
  - 将 Cairo 字体本地化或提供优雅离线字体回退，同时清理打包产物中触发静态扫描 404 的冗余路径引用。
- **P1 中期玩法深度与内容扩展**:
  - 丰富街区生态与障碍变化：加入随机变道车辆、积水打滑带或可撞击路边障碍物，提升三车道博弈纵深。
  - 引入道具与连击系统（如短时加速「鸣笛清路」、磁铁吸金币或连续近距超车加分），增加车费收入的局内正反馈。
- **P2 长期架构与生态演进**:
  - 增加多种突突车皮肤/改装系统与埃及多城市主题路段（如尼罗河滨大道、老城区集市），利用赚取的车费形成局外成长闭环。
  - 提供英文/简体中文等多语言切换支持及轻量级全球/好友里程榜单。

---

<a id="game-hextech-aram"></a>
### 海克斯大乱斗 (`hextech-aram`)

- **分类**: 动作, MOBA, 多人对战 | **托管方式**: author-hosted | **本地运行状态**: `broken` | **技术栈**: Web 端联机应用（源码不可达）
- **四维评分**: 综合 **3/10**（玩法 3 · 视听 2.5 · 手感 2.5 · 代码 3）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 作者自托管站点返回 HTTP 503 服务不可用，无法获取源码与试玩截图，当前处于完全中断状态。

**1. 代码评审**
- **架构与实现**: 根据批次元数据与代码摘要核实，该项目托管于作者个人域名 `https://lol.hanyue.io/`，抓取阶段及试玩阶段均返回 `HTTP 503`，`fileCount` 为 0，本地无任何 HTML/JS 源码与资产可供静态审计。从官方标签（`MOBA`、`Multiplayer`、`Fan-made`）及“在冰封的桥上联机大乱斗”的简介推断，其应当依赖服务端房间匹配或状态同步后端，这也是单一源站 503 即导致前端彻底不可用的典型风险点。
- **代码亮点**:
  - 产品定位明确：聚焦单路冰桥（ARAM）快节奏英雄大乱斗，契合浏览器端即开即玩的多人竞技受众需求。
- **缺陷与风险**:
  - 源站服务当前完全不可达（`HTTP 503`），缺乏静态资源镜像、CDN 容灾或前端离线演示降级方案。
  - 依赖作者自托管动态服务且未公开源码仓库，一旦后端进程宕机或配额耗尽，所有玩家均无法进入游戏。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器与抓取器访问 `https://lol.hanyue.io/` 均收到 `HTTP 503`，`runtimeStatus` 为 `broken`，`fps` 为 0，画布数量为 0，无可用试玩截图。
- **画面与 HUD**: 由于目标站点返回 HTTP 503 且未生成 `01_initial.png` 与 `02_active.png` 截图，无法对其画面构图、材质表现及 HUD 可读性进行实测评估。
- **玩法与手感**: 当前版本无法启动与交互；按官方简介，本作定位桌面端键鼠操作的同人 ARAM 竞技场（未验证触屏支持）。若要提供稳定体验，首要前提是恢复联机服务可用性并补充单机人机练习模式。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 排查并恢复 `https://lol.hanyue.io/` 后端/反向代理服务（解决 HTTP 503），配置进程守护（如 PM2/systemd/容器健康检查）与错误兜底页面。
  - 将纯前端静态资源托管至高可用 CDN（如 Cloudflare Pages / Vercel），与联机 WebSocket 后端解耦，确保前端大厅在匹配服异常时仍可打开并给出明确状态提示。
- **P1 中期玩法深度与内容扩展**:
  - 在无可用在线房间或服务器维护时提供“本地人机对抗（Bot ARAM）”降级玩法，避免用户打开即白屏或报错。
  - 公开并规范桌面端键鼠技能施法、镜头控制与选人阶段倒计时 HUD 引导。
- **P2 长期架构与生态演进**:
  - 引入多区域房间网关与断线重连/状态快照恢复机制，提升多人同屏团战时的同步稳定性。
  - 建立自动化拨测监控与战绩回放/观战系统，完善同人社区长线运营。

---

<a id="game-papertrails"></a>
### Papertrails (`papertrails`)

- **分类**: explore, collectathon, procedural | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL2, glTF / 3D Assets, GLSL Shaders, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8 · 视听 9.5 · 手感 9 · 代码 9）
- **实测遥测**: FPS=53, 像素变化=60.02%, Console Errors=0, Local 404=0
- **静态规模**: 21 文件, 20250.3 KB, 5,698 行
- **一句话总评**: 纸艺立体书美学与物理折叠、声效合成俱臻上乘的Three.js探索佳作。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/papertrails/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/papertrails/02_active.png)

**1. 代码评审**
- **架构与实现**: 共包含 21 个文件（总计约 20.25 MB），核心逻辑打包为 Vite 产物 assets/index-D1PC4J-z.js（1,026.3 KB，5,665 行），配合 models/tiles.glb（6.0 MB）、models/traveller.glb（83 KB）及纸张法线/纤维/木桌纹理与艺术图集。采用 Wave Function Collapse（WFC）生成包含 Heartland、Desert、Snow、Blossom、Pinewood 五大生物群系的无尽立体书世界；核心模块涵盖子步进弹簧铰链折叠与风摆物理（T(e) 与 applyWind）、多通道自定义后处理管线 ly（Screen-Space AO、Tile 散景景深 gather/fill、Bloom 与光溢 spill、ACES 色调映射、胶片颗粒、色散、边缘轮廓与草地偏色抑制）、实时烘焙 2048px 手绘地图册 Xx，以及纯代码合成的 Web Audio 音效与钢琴配乐引擎（Vy/By/ab/Xy）。（注：因代码经过打包压缩，静态分析未检出内置的 Web Audio 与源码末行 window.addEventListener('resize', D) 逻辑。）
- **代码亮点**:
  - 图形渲染与艺术风格高度统一，通过自定义 Shader（c_、zx、ly）将真实纸面纤维凹凸、灯笼冷暖反光、水面折射与移轴散景融入 WebGL2 管线，配合 68 处显式 dispose() 资源清理，内存管理规范。
  - 全程序化音频引擎水准惊人：By/Dy 根据纸片尺寸与开合方向实时合成带包络、带通共振与卷积房间混响的卡纸翻折声及不同地面材质脚步声，ab 模块则以物理建模弦音按和弦进程实时生成舒缓钢琴配乐。
  - 支持 Tab/E 无缝展开动态绘制的手绘羊皮纸地图册（Xx），在 GPU 端同步渲染玩家走过的已探索区块、灯笼位置与收集品统计。
- **缺陷与风险**:
  - 总资源体积高达 20.25 MB（其中 models/tiles.glb 占 6.0 MB，animals.png 占 4.5 MB，atlas.webp 占 2.8 MB），首次加载耗时较长，且抓取清单显示 7 处冗余相对路径引用在静态分析时曾返回 404（运行时被正确路径的 19 个资源兜底）。
  - 默认 high 画质开启全套 AO + 多遍 Bokeh 景深 + Bloom 后处理，在 1280x720 桌面无头环境中仅跑出 53 FPS，缺少激进的动态分辨率或自动降级策略，中低端移动设备帧率承压。
  - index.html 将 html/body 及 canvas#atlas 设为 cursor: none 且仅在底部提供纯键盘操作提示（Tab/N/M/V），手机与平板用户缺少直观的触控快捷键图标。

**2. 试玩评测**
- **运行与性能**: 本地实测可完整运行，1280x720 画布帧率 53 FPS，非空白像素占比 100%，交互前后像素变化率 diffPct 达 60.02%；运行时 19 个关键资源全部正常加载，Console Error、Page Error 与本地 404 均为 0。
- **画面与 HUD**: 对比 01_initial.png 与 02_active.png，画面呈现出令人惊艳的手工立体书微缩世界：前景与远景柔和的移轴虚化、瓦片屋顶与落叶树的折纸立面阴影、纸面折痕纹理、温暖的窗口与路灯透光、烟囱飘出的纸环烟雾以及飞过的折纸飞鸟都极具质感。HUD 极简克制，仅在底部留有一行半透明衬线键位提示，完全不破坏绘本构图，随着角色起步提示栏会优雅淡出。
- **玩法与手感**: 无计时、无失败惩罚的纯正禅意漫游体验：支持 WASD 键盘行走与鼠标/触屏点击拖拽自动寻路，Shift 奔跑、Ctrl 慢步；玩家走近地块时纸片房屋与树木按弹簧阻尼弹起立面，走过灯笼自动点亮并在夜间（N 键）散发暖光，穿过五大群系收集压花树叶、化石贝壳、纸雪花、樱花瓣、猫头鹰羽毛与夜间星辰。操作顺滑治愈，唯移动端缺少地图/昼夜/音乐/切换视角的屏幕上按钮，影响了单手触屏的完整体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 对 models/tiles.glb 启用 Draco 网格压缩并将 animals.png、print_atlas.png 等大体积贴图转为 WebP/KTX2，力争将首屏总资源压降至 8 MB 以内。
  - 在画面左下或右上角增加极简半透明触控图标栏（地图、昼夜、音乐、视角切换），并取消桌面端全局 cursor: none 或改用精致纸笔自定义光标。
- **P1 中期玩法深度与内容扩展**:
  - 引入基于帧时间监控的自适应画质调节（如连续低于 50 FPS 时自动降低 postScale 或关闭散景高采样数），保障笔记本核显与移动浏览器稳跑 60 FPS。
  - 为五大生物群系补充更多环境交互细节与收集图鉴界面，例如靠近小动物折纸引发动作反应、收集齐特定组合解锁特别明信片。
- **P2 长期架构与生态演进**:
  - 增加“立体书拍照模式”（可自由调节焦平面、光圈虚化与昼夜色温并一键生成高分辨率明信片分享）。
  - 开放种子共享与社区自定义纸艺贴片/配色主题包（Theme JSON + GLB），让玩家创作并漫游彼此的折叠世界。

---

<a id="game-solar-system-3d"></a>
### 太阳系三维沙盘 · Solar System 3D (`solar-system-3d`)

- **分类**: explore, simulation, education | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, OrbitControls
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7.5 · 手感 7.5 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=18.22%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 996.4 KB, 1,143 行 (含压缩/打包 JS)
- **一句话总评**: 天文数据扎实、比例双模切换流畅的WebGL太阳系科普沙盘，标签防遮挡与音频待补。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/solar-system-3d/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/solar-system-3d/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目采用单文件 HTML（996.4 KB，总计 1,143 行，主逻辑脚本约 980 行）承载完整 Three.js 场景与 OrbitControls 交互。天体数据库 DEFS 定义了 36 个天体，涵盖太阳、八大行星、矮行星、小行星、哈雷彗星（带 160 粒子彗尾）、主要卫星及旅行者/先驱者/新视野号 5 艘探测器；通过 solveKepler(M, e) 7 次牛顿迭代求解开普勒方程并由 helioPos 映射至黄道三维坐标，探测器轨迹则以 Catmull-Rom 样条（CR）插值历史飞掠节点并线性外推 60 年。借助 makeTexture、glowTexture 与 markerTexture 程序化生成天体纹理与光晕，同时构建了小行星带（3,200 粒子）、柯伊伯带（4,200 粒子）、奥尔特云（7,000 粒子）及 3,500 颗背景星空。
- **代码亮点**:
  - 天体轨道与科普档案严谨详实，内置观赏模式与严格真实比例（applyMode）双模式切换，并在模式切换时正确调用 geometry.dispose() 重建卫星轨道线以防内存泄漏。
  - 多层级拾取逻辑（pick）兼顾 3D 网格射线检测、屏幕空间 18px 最近标记吸附以及随相机距离自适应阈值的粒子带点击，解决了真实比例下天体缩成单像素点难以点击的痛点。
  - 主循环 animate 中使用 Math.min(clock.getDelta(), 0.1) 对时间步长进行钳位，且开启了 DPR 限制与窗口 resize 适配。
- **缺陷与风险**:
  - updateBelts(jd) 每帧在 CPU 上循环更新小行星带与柯伊伯带共 7,400 个粒子的三角函数坐标并置位 position.needsUpdate = true，未能将轨道角速度推进下放至自定义 Vertex Shader。
  - 缺少 document visibilitychange 后台暂停逻辑，且完全未集成 Web Audio API 背景音或交互音效（整作处于完全静音状态）。
  - updateLabels() 仅针对距离母行星小于 13px 的卫星标签做了避让隐藏，缺少全局屏幕空间标签碰撞检测；代码内存在 9 处 innerHTML 拼接操作用于图层列表和档案表。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩表现稳定，主画布分辨率 1280x720，运行帧率稳定在 61 FPS；非空白像素占比 58.15%，交互前后像素变化率 diffPct 为 18.22%；全程零 Console Error、零 Console Warning、零 Page Error 且无本地 404 请求。
- **画面与 HUD**: 结合 01_initial.png 与 02_active.png 可见，深空黑蓝配色与半透明磨砂玻璃面板质感出色，顶部快捷视角按钮（内太阳系、全太阳系、柯伊伯带、奥尔特云、重置视角）与时间倍率滑块布局明确，02_active.png 点击选中“爱神星 433 Eros”后右侧平滑弹出“天体档案”与“聚焦跟随”按钮。不过在默认全太阳系视角下，内太阳系中心区域大量白色中文标签（水星、金星、爱神星、健神星、木星、哈雷彗星等）发生明显重叠；此外左侧常驻“轨道与图层”面板与底部提示栏在窄屏移动端上容易遮挡核心三维区域。
- **玩法与手感**: 左键旋转、滚轮缩放、右键平移、单击查看档案与双击聚焦跟随组成了直观流畅的科普探索循环，时间倍率最高支持 10 年/秒（1 天/秒起步）便于观察外行星公转与彗尾变化。由于缺乏音效反馈与引导式天文任务（如“寻找旅行者 1 号”或“观察土星冲日”），交互乐趣偏静态查阅；移动触控虽有事件支撑，但面板未默认折叠，小屏单指操控舒适度有待加强。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 updateLabels() 中引入基于屏幕包围盒的标签碰撞检测与优先级聚合（按天体类型/距相机距离分级显隐），彻底解决内太阳系中心标签重叠问题。
  - 为左侧“轨道与图层”面板与底部操作提示添加移动端自动折叠抽屉开关，并补充 visibilitychange 监听以在页面失焦时暂停模拟时间累积。
- **P1 中期玩法深度与内容扩展**:
  - 将 updateBelts 中 7,400 个星带粒子的开普勒角速度计算移入自定义 GLSL Vertex Shader，通过单次 uniform uJd 驱动 GPU 运动以降低 CPU 开销。
  - 接入 Web Audio API 合成轻柔的深空环境音垫与天体选中/聚焦/时间变速微反馈音效，并新增“天文导览任务”（如追踪哈雷彗星近日点或探测器交会历史）。
- **P2 长期架构与生态演进**:
  - 新增“航天器第一视角/跟飞模式”、日食/月食及拉格朗日点专题可视化预设，深化天文教学价值。
  - 开放自定义天体参数沙盒与分享链接，允许用户输入自定义偏心率、倾角与质量参数测试轨道演化并导出课堂演示配置。

---

<a id="game-black-tide-hdab0j"></a>
### Black Tide (`black-tide-hdab0j`)

- **分类**: shooter, fps | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r180), WebGL2, GLSL Shaders, Web Audio API, LocalStorage
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9.5 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=56, 像素变化=97.41%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 1619.9 KB, 6,450 行
- **一句话总评**: 单文件 WebGL2 标杆之作：程序化手部 IK、雨水着色器与工业级港口枪战氛围惊人。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/black-tide-hdab0j/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/black-tide-hdab0j/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作以 1.62MB（6450 行）单文件 index.html 交付，内联完整 Three.js r180 引擎及全部 3D 资产生成管线（无外部模型/贴图文件依赖）。在 Saltline 原版工业港口基础上重构为海盗劫案任务（Mission：破解 3 座中继站读取货单、从 6 个集装箱中识别真保险箱并守住舷梯撤离）与波次坚守模式（Holdout），支持 Standard/Hard/Brutal 三档难度。工程上实现了全程序化几何构造（PAC-9 Longshore 突击步枪与 PAC-4 Bosun 手枪均由几何基元拼装并带枪身刻字）、双骨反向运动学与 15 自由度手指关节混合系统（Nd/YL）、基于 onBeforeCompile 注入的自定义手臂织物/皮革与动态雨水聚珠着色器（armSurface/armMicro/armBump），以及纯程序化风雷海浪/枪声/无线电合成音频管线。
- **代码亮点**:
  - 第一人称持枪细节达到 3A 级原型水准：eU/tU 精准求解握把、前护木、弹匣拔插与拉机柄的抓握空间变换（socket/fitGrip），并在冲刺、腰射、开镜（ADS）及战术/空仓换弹间平滑过渡，同时实时响应室内遮雨干湿变化（setWetness）。
  - 渲染与性能意识优异：全局使用 setAnimationLoop 配合 Math.min(p, 0.05) 钳制帧耗时，dpr 限制与画质四档（low/medium/high/ultra）可调，资源销毁调用 disposeCount 达 98 次，有效规避单页长局内存泄漏。
  - 端到端交互细节完备：包含 PointerLock 错误捕获回退、visibilitychange 暂停、动态准星扩散与命中反馈标记、无线电对白字幕系统以及专门重排布局的移动端虚拟摇杆与动作按钮（.is-touch）。
- **缺陷与风险**:
  - 1.62MB 单文件将 Three.js 库、海量程序化几何函数、着色器与 UI 样式全量打包进单个 HTML，首屏解析编译与着色器首次编译卡顿风险较高。
  - armMicro 片元着色器中的双层雨滴（for int o=0; o<2）与屏幕空间导数法线（armBump 的 dFdx/dFdy）、2048 阴影贴图对中低端移动设备 GPU 压力较大，且强依赖外链 Google Fonts（Big Shoulders Display / IBM Plex Mono）。
  - UI 构建包含 7 处模板字符串 innerHTML 渲染，且主更新循环采用可变 dt 而未切分固定物理步长，低帧率下弹道或角色碰撞步进精度略有浮动。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测表现优异：主战场帧率达 56 FPS，1280×720 WebGL2 画布 100% 非空渲染，进入战斗前后像素变化率达 97.41%，Console Error、Page Error 与资源 404 均为 0。
- **画面与 HUD**: 01_initial.png 呈现出冷峻的电影片头式加载界面（大字距无衬线“BLACK TIDE”与下方琥珀色细进度条“WAITING FOR FIRST LIGHT”）。02_active.png 展现了极具临场感的雨夜集装箱码头：阴沉天光穿透薄雾与起重机剪影，雨丝斜掠镜头，箱体表面（HOLMGARD、NORDKAP LINE）拥有做旧贴花与金属高光；右侧 PAC-9 步枪枪身质感与半透明全息瞄准镜框极为逼真，左臂雨衣微湿反光；HUD 采用高对比度琥珀/骨白色，顶部罗盘刻度、左上任务栏（TAP THE RELAYS / MANIFEST）、空间菱形路标（A 41m、B 50m、C 71m）、底部 VELL 无线电字幕及右下 14/150 弹药柱状格信息密度高却毫不杂乱。
- **玩法与手感**: “潜入破译货单—真假保险箱博弈—守点撤离”的三段式任务结构比单纯刷怪更有节奏感与叙事沉浸感；配装切换（Q 切副武器）与 ADS 开镜后准星/HUD 淡出设计贴近硬核战术 FPS。桌面端键鼠锁指针体验极佳，移动端虽然配备全套触控摇杆与开火/开镜/换弹环键，但高画质默认开销下更建议在平板或桌面端游玩以获得稳帧体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在首帧进场或部署加载阶段（WAITING FOR FIRST LIGHT）增加 renderer.compileAsync 预编译常用着色器变体，消除首次开火或切换室内外雨滴着色器时的微卡顿。
  - 针对移动设备默认自动降级至 low/medium 渲染档位（缩小 shadowMap 分辨率并跳过雨滴微珠着色循环），确保手机端也能稳定跑在 50+ FPS。
- **P1 中期玩法深度与内容扩展**:
  - 扩充任务变体与海盗劫案工具（如烟雾弹、中继干扰器或可破坏锁具），为“真假六个箱子”推理环节增加更多港口线索交互与随机港口布局。
  - 补充动态音乐层（潜行低音脉冲随警报级别升调为战斗鼓点）与命中/击杀音效的空间混响区分，进一步强化港口纵深感。
- **P2 长期架构与生态演进**:
  - 将 6450 行单体结构拆分为标准模块化构建管线（保留单文件导出脚本用于分发），并引入基于 WebRTC/WebSocket 的 2–4 人合作劫案模式。
  - 开放自定义 Holdout 挑战参数（如敌兵配比、潮汐能见度、武器限制）与个人战绩/评级榜单持久化。

---

<a id="game-emberhold-xwn1lu"></a>
### 烬堡 EMBERHOLD (`emberhold-xwn1lu`)

- **分类**: 动作, 魂系, ARPG | **托管方式**: self-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (0.170.0), WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **6.5/10**（玩法 7 · 视听 5.5 · 手感 6 · 代码 7.5）
- **实测遥测**: FPS=33, 像素变化=100%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 182.1 KB, 1,723 行
- **一句话总评**: 单文件硬核魂系架构与IK动作惊艳，但牢房点光与泛光严重过曝。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/emberhold-xwn1lu/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/emberhold-xwn1lu/02_active.png)

**1. 代码评审**
- **架构与实现**: 整个项目浓缩于182.1 KB（1722行）的单一index.html文件中，内部按10-core.js至50-game.js清晰划区。渲染端基于Three.js 0.170.0构建了SceneMSAAPass、半分辨率GTAOPass、UnrealBloomPass与自定义胶片调色/受击边缘/色散ShaderPass后处理链，并结合floorMat.onBeforeCompile与reflRT/reflA实现地面湿滑水洼的实时平面倒影；角色端采用程序化几何拼装、关键帧采样（sampleClip/applyPose）及双臂持剑逆向运动学（armIK/swordIK）；音频全由buildAudio在线Web Audio合成。
- **代码亮点**:
  - 动作系统具有纯正魂味：包含输入缓冲（P.buf）、攻击取消窗口、翻滚无敌帧、韧性削减、命中顿帧（G.hs）、武器剑气Trail拖影以及完整的“无名囚室—走廊—石柱厅—灰冕Boss”关卡流。
  - 单文件渲染与性能优化意识强：具备着色器开机预热、主循环Math.min(.05, raw)时间钳制、软件渲染器自动降级（SOFT判定）与帧耗时超24ms时的动态渲染比例缩放（Q.scale）。
- **缺陷与风险**:
  - 严重光源与泛光过曝Bug：进入第1区“无名囚室”时激活vspot('cell', ..., 0x9db8ff, 170)，170超高强度聚光叠加篝火点光（I=26）、火把（I=15）、随身光（I=2.4）、1.25倍环境反射与1.2曝光，导致窄室墙面HDR亮度远超UnrealBloomPass阈值1.1，触发全屏白粉过曝。
  - 桌面端实测在后处理全开下帧率仅33 FPS；工程上缺少localStorage存档、移动端触控支持、visibilitychange切后台暂停与pointerlockerror处理，且控制台存在1条BufferGeometry.toNonIndexed()冗余警告。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测帧率33 FPS，像素变化率diffPct为100%，0个Console Error、Page Error与本地404，仅1条Three.js几何体非索引警告；性能瓶颈主要源于GTAOPass、平面反射重绘及软件渲染环境下的全屏后处理。
- **画面与 HUD**: 01_initial.png标题画面冷暖光柱穿透尘埃与暗角暗红烘托出极强的暗黑奇幻氛围，按键图例直观清晰；然而点击“开始”进入02_active.png后，起始牢房墙面与主角均被刺眼的白粉色泛光淹没，仅左下角余烬瓶数字3、左上角血耐条与右下角灰烬栏尚可辨识。
- **玩法与手感**: 具备轻重攻击连段、空格翻滚、Q锁定、R喝药、篝火升级（体魄/耐力/力量）及“lingkigod”光刃彩蛋，打击反馈与镜头震动设计扎实；但33 FPS帧率与起始牢房的过曝盲区会直接阻碍玩家在开局阶段的视角判断与探索欲望。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即下调无名囚室vspot('cell')聚光灯强度（如从170降至20–35）并重校shrine/torch点光与toneMappingExposure，同时提高UnrealBloomPass阈值或限制仅对火焰/光刃高亮度自发光泛光，根除02_active.png过曝白屏。
  - 在“极致/高/流畅”画质档位外增加首帧软件渲染（SOFT）默认关闭GTAOPass与平面反射的策略，避免低端核显或集显掉帧至33 FPS。
- **P1 中期玩法深度与内容扩展**:
  - 补充visibilitychange自动暂停、pointerlockerror容错提示与localStorage篝火进度/加点自动存档。
  - 为玩家增加盾反/弹反判定以及更多样化的精英怪破防反馈，优化锁敌视角在狭窄走廊撞墙时的拉近平滑度。
- **P2 长期架构与生态演进**:
  - 将单文件按模块拆分构建，为后续扩展第二、第三章节地下城、装备系统与Boss二阶段变招提供清晰工程底座。
  - 补齐移动端触控虚拟按键方案或手柄Gamepad API完整映射。

---

<a id="game-gz-drift"></a>
### 广州漂移 (`gz-drift`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **5.5/10**（玩法 6 · 视听 5.5 · 手感 4.5 · 代码 7.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=14
- **静态规模**: 26 文件, 895.9 KB, 3,437 行
- **一句话总评**: 源码湿地反射与漂移外卖设计扎实，但本地镜像因importmap路径404无法启动。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/gz-drift/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/gz-drift/02_active.png)

**1. 代码评审**
- **架构与实现**: 多文件未压缩 ES 模块架构（26 个文件共 895.9 KB），核心划分为玩法/音频/状态机 game.js（29.5 KB）与场景/着色器/后处理 world.js（56.5 KB），并包含 10 条普通话/粤语配音 MP3 音频与 Three.js 后处理插件。赛道基于 Catmull-Rom 闭合样条串联猎德大桥、珠江新城、广州塔等 8 个广州地标分区（ZNAME）。
- **代码亮点**:
  - 渲染管线极具匠心：world.js 实现了镜像相机与 mirrorRT 离屏渲染的真实雨夜湿地路面反射（roadMat GLSL）、EffectComposer + UnrealBloomPass + 自定义径向速度色差（grade）后处理，并通过 Batch 类合并 InstancedMesh。
  - 具备实用的动态分辨率降级机制 lowerQuality()（当连续 80 帧平均帧耗 > 24ms 时自动沿 QL 阶梯下调像素比），兼顾不同性能设备。
  - 玩法与本土化音频结合紧密：围绕漂移三段蓄力喷射（LVT）、取餐/送达光门与撞击洒汤扣费（S.intact）构建风险收益循环，内置 132 BPM Web Audio 电子伴奏与粤语语音触发系统。
- **缺陷与风险**:
  - 致命本地部署/镜像路径缺陷：index.html 中的 importmap 将 three 映射为 ../vendor/three/build/three.module.js，在本地镜像路径 /games/gz-drift/ 下解析为 /games/vendor/three/... 并全部返回 404，导致 game.js 动态导入报错而游戏完全无法启动。
  - 缺少 visibilitychange 切屏暂停机制与主循环显式 dt 固定步长，切出再切回易产生瞬间倒计时或音乐步进异常。
  - 存在 4 处 innerHTML 拼接及依赖独立目录静态资源加载的脆弱性。

**2. 试玩评测**
- **运行与性能**: 本地试玩记录虽标为 playable_with_warnings（空循环上报 63 FPS），但实测未能成功启动游戏：页面抛出 14 次 /games/vendor/three/... 本地 404 及关键 Page Error（Failed to fetch dynamically imported module: game.js），有效像素占比 nonBlankPct 仅 0.56%，pixelDiffPct 为 0%。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均显示为全黑空白背景，画面中仅渲染出左上角平台外壳自带的「‹ 游戏厅」返回按钮，游戏自身的 WebGL 画布、标题界面、小地图与 HUD 均未能初始化显示。
- **玩法与手感**: 由于本地环境脚本模块加载中断，无法完成实机操作体验；仅从 game.js 源码可确认其已实现自动加速、A/D 转向、空格按住漂移/松开喷射、擦身而过加分（near miss）、送餐完整度扣钱与手机左半屏滑动转向等完整逻辑，但当前本地构建处于不可游玩状态。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即修复 index.html 中的 importmap 相对路径或将 __origin__/everyday-game/vendor 下的 Three.js 文件重映射/打包进当前游戏目录，打通本地运行。
  - 在 import('./game.js') 失败时增加可视化的错误兜底提示层，避免黑屏卡死。
  - 补充 visibilitychange 自动暂停逻辑，防止切屏导致 24 秒初始配送倒计时直接耗尽。
- **P1 中期玩法深度与内容扩展**:
  - 使用 Vite 或 Rollup 将 ES 模块与 Three.js 后处理依赖打包为自包含发布物，彻底杜绝跨目录相对路径引用断裂。
  - 基于实际真机实测微调漂移入弯角偏转（S.yaw -= inp.steer * .16）与防撞无敌时间（S.inv = 1.2），平衡窄路擦车判定与洒汤惩罚曲线。
- **P2 长期架构与生态演进**:
  - 扩充广州多区域夜晚支线订单（如限时双单派送、避雨棚抄近道）及更多电鸡改装涂装。
  - 增加赛道段位计时赛与地区排行榜，打造更具传播性的城市文化竞速名片。

---

<a id="game-shuttle-strike"></a>
### Shuttle Strike (`shuttle-strike`)

- **分类**: sports, puzzle, 第一人称体育, 体感交互 | **托管方式**: author-hosted | **本地运行状态**: `needs_backend_or_media` | **技术栈**: Three.js (0.160.0), MediaPipe, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7 · 视听 8 · 手感 7 · 代码 7.5）
- **实测遥测**: FPS=54, 像素变化=2.4%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 69.6 KB, 1,107 行
- **一句话总评**: 融合 MediaPipe 摄像头手势追踪与 240Hz 羽毛球物理的第一人称体育佳作。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/shuttle-strike/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/shuttle-strike/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 71,314 字节（1,107 行清晰模块化结构），通过 CDN importmap 引入 Three.js 0.160.0 与 @mediapipe/tasks-vision。渲染层采用 HDR EffectComposer（4× MSAA + UnrealBloomPass + 自定义暗角/胶片颗粒 ShaderPass + ACESFilmicToneMapping），搭建了带地面倒影（floorGlow）、动态计分大屏（paintScreen）、多段式广告牌与可动人类对手（makeHuman + POSE 状态机 + 奔跑/凝视球路动画 animateOpponent）的锦标赛场馆；物理层以 H = 1/240 秒固定微步长积分羽毛球重力与空气阻力（K = 0.16），并用线段到球拍中心距离 segDist 判定挥拍击球；音频使用纯 Web Audio 滤波白噪声合成击球声 thwack 与观众欢呼 cheer。
- **代码亮点**:
  - 创新的浏览器端零上传手势映射方案：pollHand 将指节连线向量（lm[5]→lm[17]）映射为球拍翻腕角 hand.roll，并通过带滞回与防抖的握拳/张掌状态机（高速挥拍期间忽略误判）稳定实现高远球、扣杀（SMASH）、平抽（DRIVE）与网前小球（DROP）。
  - 贴心的硬件降级与性能自适应：当检测到无摄像头（NotFoundError）或宿主禁用权限（window.NO_CAM）时可无缝切换鼠标/触屏模式，且主循环内建 perf 动态分辨率阶梯降级机制（连续 90 帧平均帧耗时超 1/50 秒则自动下调 DPR）。
- **缺陷与风险**:
  - 重度依赖外部 CDN（cdn.jsdelivr.net 加载 Three.js 与 MediaPipe WASM/手部模型，fonts.googleapis.com 加载字体），一旦 CDN 受限或离线即无法运行；摄像头主入口在无媒体设备的自动化环境会触发 needs_backend_or_media 状态。
  - 缺失 visibilitychange 暂停与 localStorage 战绩存储；此外玩家站位完全由自动跑位接管（player 自动追踪预测落点），削弱了羽毛球步法与预判博弈深度。

**2. 试玩评测**
- **运行与性能**: 本地实测渲染帧率 54 FPS，无控制台与页面错误，但因自动化环境无物理摄像头，点击「Play with webcam ✋」后触发 NotFoundError 并停留在开局卡片提示可用鼠标继续游玩（状态 needs_backend_or_media，像素变化率 2.4%）。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均展示深蓝半透明卡片居于虚化的 3D 羽毛球赛场之上，顶部可见发光体育馆记分牌、绿色标准单打场地与对侧裁判席；卡片内 GRIP / SWING / SHOTS / PAUSE / FOOTWORK 说明图文并茂，Easy / Normal / Hard 难度条与黄色高亮「Play with webcam」及「Play with mouse」按钮层级清晰，摄像头不可用时的灰色错误提示条反馈明确、不破坏布局。
- **玩法与手感**: 借助 240Hz 物理子步与高/中/低拍位区分，击球瞬间的速度感、球体尾迹（trailPts）与网前落点标记反馈相当真实；但第一人称视角下缺少地面来球落点投影圈辅助，高速来球时对「挥拍击球时机」的纵深判断门槛较高，且鼠标模式与摄像头模式在首屏按钮权重上略偏向后者。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在启动页默认根据 navigator.mediaDevices.enumerateDevices 预检摄像头可用性：无摄像头时将「Play with mouse」设为默认主推高亮按钮，避免新用户误触报错。
  - 补充 visibilitychange 自动暂停比赛与 localStorage 胜负记录/最佳连拍统计，并在羽毛球飞向己方半场时增加地面动态落点光环，显著改善第一人称纵深判断手感。
- **P1 中期玩法深度与内容扩展**:
  - 新增「手动+半自动步法」可选模式（允许 WASD 或方向键微调接球站位并触发扑球/鱼跃救球），释放双人/多局 21 分赛制选项。
  - 将 Three.js 与 MediaPipe 核心包提供本地静态兜底镜像与加载进度条，降低弱网环境下首次加载模型卡顿风险。
- **P2 长期架构与生态演进**:
  - 扩展双打模式或基于 WebRTC 的好友跨屏联机对战，并引入发球规则细分（单双打发球区轮换、界外鹰眼回放慢镜）。
  - 增加赛后挥拍热区与球路落点分布统计面板，借助现有物理采样数据辅助玩家复盘技术动作。

---

<a id="game-sanjie-bajiaoshan"></a>
### 三借芭蕉扇 (`sanjie-bajiaoshan`)

- **分类**: 回合制 RPG, 西游题材, 策略 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: HTML5 Canvas 2D, DOM/CSS, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8 · 手感 7.5 · 代码 8.5）
- **实测遥测**: FPS=60, 像素变化=4.38%, Console Errors=0, Local 404=0
- **静态规模**: 82 文件, 4158.9 KB, 6,777 行
- **一句话总评**: 架构严谨、国风美术考究的西游回合制RPG，规则逻辑与表现完全解耦。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sanjie-bajiaoshan/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sanjie-bajiaoshan/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作由82个独立文件构成（约4.16 MB，6777行），采用原生态ES Module清晰分层为core（dom/assets/audio/store/rng）、rules（battle/campaign/nav/treasure）、data、game、world、battle与ui模块。其中rules/battle.js坚持纯函数确定性逻辑与状态驱动（可脱离浏览器与Node自测共用同种子RNG），完整覆盖金木水火土五行相克（BEATS/ELEMENT_COEF）、阵法修正、七十二变形态切换与多阶段Boss机制；world/scene.js负责四块地图的离屏Canvas整图预绘与寻路移动；core/audio.js以<audio>交叉淡入管理5首BGM，以Web Audio解码缓冲播放24个短音效。
- **代码亮点**:
  - 软件工程规范度极高：规则层无DOM耦合、全随机取自Seeded RNG确保战局可复现，并内置只读状态快照接口window.xiyou.snapshot()用于验证排障。
  - 跨端操作与音频细节贴心：世界探索支持点击地面自动寻路与方向键双模式，audio.js内置visibilitychange自动静音暂停，main.js在pagehide时自动保存世界位置。
- **缺陷与风险**:
  - 全局未注册window.resize自适应刷新（仅battle/fx.js依赖ResizeObserver监听画布尺寸），桌面浏览器中途大幅缩放窗口时大地图视口缩放参数刷新不够及时。
  - 启动boot()仅预加载标题与主角团等核心图标，各大地图场景绘景与后续音频在进图时按需拉取，弱网环境下首次切换场景或进入战斗可能存在短暂异步加载等待。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测稳定60 FPS，0个Console Error、Page Error与本地404，像素变化率diffPct为4.38%（来自标题页飘浮的火星Canvas粒子动画）；由于自动化脚本clickedStart为null，试玩停留在开场标题界面。
- **画面与 HUD**: 01_initial.png与02_active.png均展现出高水准的国风工笔重彩视觉：右侧齐天大圣持金箍棒傲立火焰山前，师徒剪影穿行于山道之间，左侧竖向排布“三借芭蕉扇”书法标题与三枚高对比度半透明功能按钮（“踏上火焰山”、“行前须知”、“设置”），整体构图大气、字号清晰且无任何元素遮挡。
- **玩法与手感**: 从源码核实完整实装了《西游记》第五十九至六十一回主线、四人小队养成、五行相克计算、真假芭蕉扇机制与本机localStorage自动存档，点地即走的操作天然兼顾手机竖横屏与桌面端；仅因测试脚本未触发点击开局，战斗节奏手感需进一步实机深入验证。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为world/scene.js绑定防抖的window.resize事件监听以同步更新view.zoom与视口裁切，避免桌面端拖曳改窗后地图比例失衡。
  - 在场景切换与首战拉取远程绘景图片时补充平滑过场加载指示器，防止慢速网络下短暂黑屏或角色贴图晚现。
- **P1 中期玩法深度与内容扩展**:
  - 在战斗HUD中强化敌我五行相克关系图标提示与Boss蓄力技预警动效，降低玩家记忆五行生克表的认知负担。
  - 优化约一小时主线中跑图遇敌与重复刷怪的节奏，提供可一键开关的遇敌频次调节或低级小怪扫荡机制。
- **P2 长期架构与生态演进**:
  - 基于现有data/rules模块化框架，拓展西游经典章回系列（如盘丝洞、车迟国）与多周目挑战模式。
  - 增加通关图文战报生成与成就图鉴，支持存档JSON导出/导入以防浏览器清理站点数据丢档。

---

<a id="game-daedalus"></a>
### Daedalus (`daedalus`)

- **分类**: puzzle, 神话解谜, 策略 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, SVG, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=60, 像素变化=45.09%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 121.6 KB, 1,641 行
- **一句话总评**: 古希腊机械与神话交织的 30 关精巧谜题合集，视听仪式感与逻辑纯度俱佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/daedalus/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/daedalus/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 124,539 字节（1,641 行代码，零外部运行依赖）。架构上将「纯逻辑规则引擎」与「视听表现层」彻底解耦：Rules 模块包含 5 套完全独立的回合制/物理推演规则——gear（安提基特拉齿轮啮合）、maze（忒修斯与两步追击牛头怪）、mir（阿基米德灼热镜阵光线追踪）、fly（达芬奇螺旋翼顺风滑行与升降风区）以及 are（竞技场侧背刺潜行与危险格预判 danger()），甚至通过 module.exports = Rules 支持 Node 侧离线可解性验证；视觉层由 #fx Canvas 2D 绘制咬合转动的青铜/铜绿锈斑齿轮（gearSprite 程序化刻画希腊字母刻度与铆钉孔）与攀登背景，配以 SVG 希腊回纹边框和 6 个神殿节点；音频层内置多乐器复调合成配乐（soundtrack() 含颤音人声、钟声、拨弦与低音鼓）。
- **代码亮点**:
  - 极具古典工艺美学的程序化 UI 与 Canvas 协同：标题字符逐字去模糊扫光、希腊回纹路径描边动画（stroke-dashoffset）、齿轮贴图自带随机斑驳锈迹与 24 个希腊字母刻度环，在不加载一张图片的情况下营造出博物馆级神话器械质感。
  - 谜题引擎扎实且用户体验细心：所有关卡均提供无限撤销（Z/Backspace）、重置（R）、等待（Space）与进度持久化（daedalus.save.v1），同时完整支持 prefers-reduced-motion 无障碍降级。
- **缺陷与风险**:
  - frame(now) 主循环未做 dt 上限钳位（hasDeltaClamp = false）且缺少 visibilitychange 暂停处理，切屏后可能导致背景粒子或计时插值跳变；页面内仍残留 goatcounter.com 外链统计脚本（在本地触发 localhost 控制台警告）。
  - 全篇纯英文叙事与谜题导语，尚未提供多语言支持；30 个固定关卡打通后缺少步数星级评分（Par Move）或挑战关卡扩展。

**2. 试玩评测**
- **运行与性能**: 本地实测稳定运行在 60 FPS，无页面报错、无 404 请求，仅有一条因本地 localhost 环境触发的 goatcounter 统计提示警告（状态 playable）；试玩点击后从暗金启动环平滑展开至奥林匹斯攀登总览，像素变化率 45.09%。
- **画面与 HUD**: 01_initial.png 呈现极简深邃的暗夜机械仪式感：居中的鎏金齿环内嵌「BEGIN」与「ΔΑΙΔΑΛΟΣ」，暗处可见微弱咬合转动的巨型齿轮背景；02_active.png 展现由海底向奥林匹斯山攀登的竖向神域地图（可见 Apollo 太阳神殿、The Acropolis 雅典卫城与 Athena 神殿、顶部白雪覆盖的 Olympus），黑色神庙徽章与希腊回纹分隔带构图稳重优雅，右上角设有极简金色静音钮，文字字体与对比度极佳。
- **玩法与手感**: 5 种经典机械与棋盘谜题（齿轮、迷宫、光镜、滑翔、角斗场）各自规则简明却富有深度，6 大神域交替轮换保持新鲜感（每完成 5 关解锁 1 位神祇对话），触控点击/滑动与键盘方向键响应清脆，配合空灵竖琴与钟声音效沉浸感极强。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 frame(now) 中增加 Math.min(0.05, dt) 帧时间钳位与 visibilitychange 自动静音/暂停，并移除或条件禁用生产遗留的 goatcounter 第三方脚本引用。
  - 为齿轮与镜面等需要精细点击的试炼在移动端增加拖拽吸附高亮与撤销误触防抖，确保小屏单手操作精准。
- **P1 中期玩法深度与内容扩展**:
  - 利用内置的纯逻辑 Rules 引擎，为 30 个关卡加入「最佳步数（Par）评价」与官方提示系统（基于 BFS 最短路径预计算下一步方向），卡关时提供温和引导。
  - 补充简体中文等主流语言本地化，让更多玩家无障碍理解神祇台词与五项机械试炼规则。
- **P2 长期架构与生态演进**:
  - 基于已解耦的 Rules 与字符地图编码（LV），推出「代达罗斯工坊」自定义关卡编辑器与短链分享功能，并增加每日随机挑战谜题。
  - 面向通关玩家开放五类试炼连续混编的「无尽神谕挑战」模式，进一步释放既有五套规则系统的可玩寿命。

---

<a id="game-pocket-roads"></a>
### Pocket Roads: Midnight Pass (`pocket-roads`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 7.5 · 视听 8 · 手感 8 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=60.64%, Console Errors=0, Local 404=0
- **静态规模**: 22 文件, 6142.7 KB, 6,753 行
- **一句话总评**: 模块化ES6架构清澈、兼顾真实玩具车校准模式的阿尔卑斯计时赛，视听手感俱佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pocket-roads/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pocket-roads/02_active.png)

**1. 代码评审**
- **架构与实现**: 结构极其清澈的 22 文件标准 ES6 模块化工程（核心业务分拆为 src/game.js 14.6 KB、src/world.js 15.3 KB、src/route.js 1.1 KB、src/car.js 1.0 KB、src/audio.js 2.5 KB），配合 coupe.glb 模型与 WebP 天空/路面噪点/云杉贴图。全长 3.2 km 阿尔卑斯山路采用 160 m 分块 InstancedMesh 批次构建并按里程可见性剔除，物理循环采用 1/60s 子步迭代。
- **代码亮点**:
  - 创意且工程化的双模式相机控制：除常规虚拟车模式外，独创物理玩具车校准模式（Calibrate），通过直接偏移投影矩阵 camera.projectionMatrix.elements[8..9] 并隐藏隧道顶盖（this.overhead），让玩家把真玩具车摆在平板屏幕上方驱动山路在车底流动。
  - 高效紧凑的自定义 GLSL 路面着色器（roadFragment）：单次片元计算同时呈现路面湿地反射、车灯照射锥、尾灯刹车红光、车身投影及阿尔卑斯明洞画廊（GALLERY）内部暖光照明。
  - 工程规范优秀：DPR 钳位至 1.65、外层 0.16s 步长上限搭配 1/60s 物理子步、完整 visibilitychange/blur 自动暂停以及简洁有力的 Web Audio 换挡与风噪合成器（MotorAudio）。
- **缺陷与风险**:
  - 静态检测 disposeCount 为 0：由于单局 3.2 km 山路区块在初始化时一次性建完并通过可见性剔除复用，单局内无内存增长，但缺乏页面销毁时的显式 GPU 资源释放。
  - 爬取阶段存在 5 条资源相对路径 404 记录（如 src/alpine-sky.webp 等，本地运行时零报错）；另存在 2 处 records() 的 innerHTML 弹窗拼接。
  - 本地无头探针记录 canvasCount 为 0（与实际截图正常渲染的 WebGL 画布不符，可能与探针采集时机或容器挂载方式相关），且尚未完成真实 iPad 触控多指实机验证。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，实测跑出 61 FPS，pixelDiffPct 为 60.64%，nonBlankPct 为 86.35%，运行时 Console、Page Error 与本地/外链 404 均为 0（遥测字段 canvasCount 误报为 0，实际画面渲染完整）。
- **画面与 HUD**: 01_initial.png 与 02_active.png 展现出极富工业设计美感的汽车仪表盘 UI：深炭灰底栏配七段式橙红 SVG 速度数字（000 KM/H）、右上角实时路线轨迹图（ROUTE TRACE）、两侧圆形双拇指虚拟方向盘与油门刹车滑块，排版精准不挡主路。黄昏阿尔卑斯山景、护栏反光桩、弯道指示箭头与明洞光影氛围细腻。
- **玩法与手感**: 围绕 3.2 公里山路 4 个检查点展开计时赛（金牌 ≤ 1:55、银牌 ≤ 2:15），撞击护栏、雪糕筒或路障会大幅减速并追加 +2 秒罚时，路线曲率会直接作用于横向漂移离心力（drift = curvature * v * v * 0.32）。转向阻尼柔顺且具备碰撞顿挫震动与蜂鸣，非常适合平板双手握持的轻拟真计时体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充 World 销毁时的显式 GPU 资源 dispose 流程，并修复工程内冗余静态资源路径引用。
  - 在真实 iPad/Android 平板横屏浏览器上进行多点触控压力测试，验证左右双圆形控件（steer-pad 与 pedal-pad）同时快速滑动的指针捕获稳定性。
- **P1 中期玩法深度与内容扩展**:
  - 拓展多条风格迥异的山地计时赛段（如雪夜发卡弯、清晨沿海盘山路）及幽灵车影子（Ghost Car）对比功能，增强金牌冲刺动力。
  - 为物理玩具车模式增加视角高度微调与环境光压暗选项，提升实景桌面投影摆拍与把玩的对比度。
- **P2 长期架构与生态演进**:
  - 开放自定义赛段参数与弯道种子生成器，搭配本地/云端个人最佳分段计时（Split Times）分析。
  - 考虑适配 WebXR 或摄像头 AR 识别定位实体玩具车位置，将物理车互动体验进一步深化。

---

<a id="game-crystal-tower-defense"></a>
### 晶塔守卫 (`crystal-tower-defense`)

- **分类**: 策略, 塔防 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **5/10**（玩法 6.5 · 视听 4.5 · 手感 3.5 · 代码 8）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=14
- **静态规模**: 57 文件, 1261.7 KB, 4,972 行
- **一句话总评**: 塔防源码与着色特效极强，但相对路径导入映射在本地环境全部 404 致黑屏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crystal-tower-defense/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crystal-tower-defense/02_active.png)

**1. 代码评审**
- **架构与实现**: 源码未混淆，共 57 个文件、1,291,975 字节、4,972 行，核心集中在 2,156 行的 game.js 与 111 行的 index.html，并附带 Three.js 后处理模块与 42 条预生成中文语音（voice/v00.mp3–v41.mp3）。渲染端采用 EffectComposer + RenderPass + UnrealBloomPass + 自定义 ShaderPass（lens），基于 DepthTexture 计算屏幕空间环境光遮蔽（aoAt）、移轴微缩景深、色散与冲击波折射；逻辑与表现层通过 InstancedMesh（put() 统一合批）及 2000+ 粒子环形缓冲区管理 9 种三阶觉醒塔、13 种敌人（含护盾、虚空相位、飞行与分裂怪）、4 张主题地图及 6 个带斜切动画的大招，音频侧配备 DynamicsCompressorNode 压限、卷积混响、五声音阶连斩音效、持续激光嗡鸣（laserHum）与 MP3/speechSynthesis 双通道语音播报。
- **代码亮点**:
  - 全链路源码工程水准极高：不仅手写了带深度遮蔽与移轴滤镜的定制后处理着色器，还将怪物、子弹、激光、法阵与血条全部纳入 InstancedMesh 与固定池复用，配合 dtClamp、DPR 钳位（上限 2）、resize 监听与 hudCache 差量 DOM 刷新，展现出成熟的 WebGL 性能优化意识。
  - 玩法与视听系统配置饱满：4 张原创主题地形（翠谷、霜原、熔岩裂谷、虚空圣所）各配独立调色盘与天气粒子，Web Audio 自带压缩器防止多技能叠加破音，设计了贴心的 window.__echo 自动化调试钩子。
- **缺陷与风险**:
  - 致命的外部相对路径依赖：index.html 中的 importmap 声明 'three': '../vendor/three/build/three.module.js'，虽然镜像已将文件抓取到 __origin__/everyday-game/vendor/...，但独立部署在 /games/crystal-tower-defense/ 时会向 /games/vendor/three/... 请求并全部 404，致使 game.js 彻底无法启动。
  - 生命周期与移动端细节尚有短板：静态检测确认 hasVisibilityPause 为 false 且 hasTouchSupport 为 false；源码中技能提示依赖桌面端 CSS :hover，陨星坠/流光剑阵依赖鼠标悬停落点且无专门的多指拖拽或触屏施法确认交互；此外 sync() 每帧调用 bolts.filter 存在小额数组分配。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩状态为 playable_with_warnings，页面空跑帧率 62 FPS，但 canvasCount 为 0、nonBlankPct 仅 0.53%、pixelDiffPct 为 0%。网络日志记录 7 组来自 /games/vendor/three/... 的 404 与 ERR_ABORTED 错误，核心模块 game.js 未能执行初始化。
- **画面与 HUD**: 01_initial.png 与 02_active.png 两张实测截图高度一致，整个画面呈纯黑底色，仅左上角渲染出一条来自 index.html 静态 DOM 的圆角「‹ 游戏厅」返回按钮；源码中设计的选关星级卡片、发光晶塔与 3D 沙盘均未在本地成功出图。
- **玩法与手感**: 从源码审阅可见其具备极完整的「建塔—升星觉醒—提前开波赚金—六大招清场」高爽感塔防循环，键盘快捷键（1–9、Q/W/E/R/T/G、U/X、空格/F/P/M）效率极高；但在当前本地运行环境下因依赖路径 404 完全无法进入选关与战斗，跨环境独立运行鲁棒性不足。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即修复 index.html 的 importmap 路径，将 Three.js 与 postprocessing 依赖迁入游戏自身目录（如 ./vendor/three/）或使用 Vite/esbuild 打成自包含模块包，彻底消除跨路径部署 404。
  - 补充 document visibilitychange 监听，在玩家切出标签页时自动进入暂停状态并静音，同时把 sync() 中的每帧 bolts.filter 改为原地压缩复写。
- **P1 中期玩法深度与内容扩展**:
  - 优化移动端触屏体验：增加触屏双步施法（点击大招后再点地面目标点释放陨星坠与流光剑阵），并将仅桌面端可见的 .tw:hover 塔属性气泡改为长按或选中高亮显示。
  - 将 innerHTML 拼装的塔信息浮层改为预创建静态 DOM 元素更新文本，进一步降低频繁刷新的 GC 与解析开销。
- **P2 长期架构与生态演进**:
  - 在四张战役关卡全通后开放「无尽试炼模式」与随机词缀挑战，结合已有 window.__echo 架构开放波次与地图 JSON 导入导出工坊。

---

<a id="game-sternenjaeger"></a>
### Sternenjäger (`sternenjaeger`)

- **分类**: shooter, arcade | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API, Gamepad API, LocalStorage
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7 · 手感 7.5 · 代码 8）
- **实测遥测**: FPS=60, 像素变化=27.19%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 39.6 KB, 652 行
- **一句话总评**: 紧凑精致的 40KB 单文件竖版科幻弹幕，确定性波次与纯合成音效完成度极高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sternenjaeger/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/sternenjaeger/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作收敛于 40.5KB / 652 行的单个 index.html（未混淆），采用 IIFE 隔离全局作用域。渲染基于 480×800 逻辑坐标 Canvas 2D（动态高度 H 适配 640–980，dpr 钳制至 2），主循环通过 Math.min(0.034, ...) 限制最大帧间隔，配合 mulberry 伪随机种子生成器（buildWaves/makeWave）实现 12 星区确定性波次与 3 场 Boss 战（木星站、天王星门、母舰）；音频完全依赖 Web Audio API 的 tone/noise 实时振荡器与白噪声缓冲合成，并内置 #test 与 #shotN 无头自测脚本。
- **代码亮点**:
  - 输入体系完备，在 650 行内同时支持键盘 WASD/方向键、鼠标跟随与右键 EMP、相对触控拖拽（1.3x 位移倍率）以及 pollPad 手柄摇杆与按键映射。
  - 敌人行为状态机与 Boss 阶段设计清晰：包含 8 种敌机/陨石类型（drone、weaver、fighter、kami、heavy、mine、rock、rockS），3 位 Boss 具备 aim/ring/spiral/fan/minion 五类弹幕组合与 40% 血量以下的狂暴提速机制（sp=1.35）。
  - 工程鲁棒性良好：具备 visibilitychange 自动切后台暂停、Web Audio 节流（lastShot<0.14）、同屏敌弹（eb<=260）与粒子（parts<=400）上限保护及 localStorage 进度持久化。
- **缺陷与风险**:
  - 弹幕数组 pb/eb 与粒子数组 parts 在高频射击和爆炸时频繁创建并 splice 销毁对象，缺乏对象池复用，长局后期易触发 GC 抖动；且缺少独立固定物理步长。
  - showOv 与 hideOv 通过拼接 HTML 字符串写回 ov.innerHTML（共 2 处），且全界面仅支持德语并强依赖外链 Google Fonts（Orbitron），离线/弱网下字体会回退。
  - 音频仅有合成音效而缺少背景音乐（BGM）循环层，且触控相对拖拽系数 1.3 硬编码，无法在设置中调节移动灵敏度。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测表现非常稳定，运行帧率稳定在 60 FPS，单画布（540×720）完整渲染无空白，点击 Start 后像素变化率达 27.19%，Console Error、Page Error、本地 404 及外部资源失败数均为 0。
- **画面与 HUD**: 01_initial.png 展示深空暗蓝霓虹风卡片菜单，12 个星区以 4×3 网格排布（第 1 关解锁、其余 11 关带锁图标），下方附带清晰的手机/PC/手柄操作及道具说明。02_active.png 进入“SEKTOR 1 Lunar-Orbit”后，背景有视差滚动星点与行星阴影，玩家矢量战机中心带有亮色护盾圈；左上角绿色船体血条、5 格 WAFFE 武器等级指示及星区编号清晰易读，顶部中央显示分数与倍率倒计时，右上角放置静音/暂停键，右下角醒目的圆形黄边“EMP 1”按钮兼顾了拇指盲操。
- **玩法与手感**: 自动开火 + W 升级火力（最高 5 级）+ EMP 全屏消弹清场构成了直觉清晰的街机闭环，连杀乘区（最高 ×8）鼓励主动清怪而非单纯躲避。桌面端鼠标跟随和键盘均顺滑，竖屏触控逻辑专为手机优化，但在 PC 宽屏下两侧留黑较多，且无手动切换相对/绝对触控模式。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为玩家子弹 pb、敌弹 eb 与粒子 parts 引入预分配定长对象池，消除高频发射/爆炸时的数组增删与垃圾回收卡顿。
  - 增加简中/英文多语言字典切换，并将 Google Fonts 字体声明降级为可选渐进增强，同时用 DOM 节点更新替代 showOv 的 innerHTML 拼接。
- **P1 中期玩法深度与内容扩展**:
  - 利用现有 Web Audio 振荡器模块补充自适应程序化电音 BGM（按星区色相/Boss 狂暴状态切换鼓点与低音律动），强化听觉张力。
  - 开放设置面板中的触控拖拽灵敏度调节（1.0x–2.0x）与可选的自动/手动切换模式，补充无尽挑战模式与星区评分星级。
- **P2 长期架构与生态演进**:
  - 引入多架差异化战机（如激光穿透型、浮游炮追踪型）及局外芯片强化树，延长 12 星区通关后的重玩价值。
  - 增加本地/在线排行榜与每日固定种子星区挑战（复用已有 mulberry PRNG），提升玩家社区竞技粘性。

---

<a id="game-hamster-colony"></a>
### Hamster Colony (`hamster-colony`)

- **分类**: explore, strategy, simulation | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (0.160.0), WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 8.5 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=62, 像素变化=24.22%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 477.5 KB, 4,904 行
- **一句话总评**: 单文件自包含、AI生态闭环完整且UI仪表盘精致的低多边形仓鼠生态箱模拟器。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hamster-colony/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hamster-colony/02_active.png)

**1. 代码评审**
- **架构与实现**: 整作以单文件 games/hamster-colony/index.html（477.5 KB，4,904 行未混淆源码）交付，优先从 jsDelivr 加载 Three.js 0.160.0，并在末尾第 4873–4878 行内嵌了 Base64+Gzip 压缩的 Three.js 离线兜底包（bundledFallback），确保断网可运行。零外部贴图与模型，全部笼舍、滚轮、水瓶、食盆、木屋与仓鼠均由程序化 octobox 几何体搭建。逻辑层实现了昼夜周期（DAY = 140）、种群上限控制（CAPACITY = 10）、含 6 种性格特质（traits）的效用 AI 决策（choose、startAction、arrive、finish）、CELL = 0.47 网格寻路（pathTo）与排队机制（waterQueueSpot/serveQueue）、localStorage 自动存档（burrow.sunflower.v1）以及标签页隐藏时的离线追赶模拟（advance 最高补算 600 秒）；音频层用 Web Audio API 合成低通噪声环境音与随机仓鼠啁啾（chirp）。
- **代码亮点**:
  - AI 行为逻辑高度自洽且细节考究：跑轮与滑梯严格互斥单鼠占用，饮水支持先到先得队列等待，社交需要两名闲置同伴在 socialSpot 汇合，且包含出生、成长、衰老与代际更替平衡机制，4 倍速长时间挂机不崩盘。
  - 现代深色科研观测站（Burrow Observatory）UI 精致专业，通过 CSS Grid 与多档响应式断点（覆盖至 380px）将 3D 观察窗、成员列表、补给进度、4 项 KPI 趋势图卡片与活动日志融合得浑然一体。
  - 性能优化克制合理：主绘制限制在约 45 FPS 间隔（1000/45），阴影贴图每 160ms 或仅在拖拽视角时按需更新，大幅降低持续挂机功耗。
- **缺陷与风险**:
  - 使用 CDN 上的 build/three.min.js 脚本标签触发了 Three.js r160 官方控制台弃用警告（r160 起建议迁移至 ES Modules）。
  - 静态分析显示 disposeCount 为 0 且缺乏显式的窗口 resize 画布自适应重算逻辑；随着仓鼠不断出生死亡交替，长期挂机若未妥善复用或释放旧网格与材质可能积累少量 WebGL 资源残留。
  - 全应用逻辑与内嵌 Base64 压缩版 Three.js 耦合在近 5,000 行的单一 HTML 中，且存在 15 处 innerHTML 动态更新界面卡片，后续模块拆解与维护成本较高。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩帧率达 62 FPS，内嵌观察窗 Canvas 尺寸 886x396（搭配 39 枚精致 SVG 图标），非空白像素占比 100%，交互前后像素变化率 diffPct 为 24.22%；零 Console Error、零 Page Error 与 404，仅存 1 条 Three.js r160 脚本引入弃用警告。
- **画面与 HUD**: 结合 01_initial.png 与 02_active.png 可见，画面呈现极高的“Steam 精品放置模拟”完成度：暗墨绿观测站背景下，3D 仓鼠箱色调温暖柔和，木屑垫料、向日葵、跑轮木纹、蓝色刻度水瓶与谷物食盆清晰可辨，不同毛色的仓鼠头上会浮现圆角气泡状态图标（爱心、水滴等）。右侧栏实时刷新 6 只居民名称与状态（如 Pip Eating、Clover Wheel running）及 Food/Water 百分比条，底部 4 张统计卡带波形装饰图；02_active.png 触发了暂停与 Director Cam 镜头特写，且粮食与饮水数值真实消耗下降（Food 80%→77%、Water 85%→81%）。
- **玩法与手感**: 主打“桌搭/后台陪伴型”生态观察体验，支持鼠标拖拽环绕、滚轮缩放、点击任意仓鼠进行第三人称/跟随观察（显示年龄、代数、性格与四维需求）、0.5x–4x 调速、一键补充粮水（Refill）、导演自动运镜（D 键）与全屏剧场模式（F 键）。操控响应流畅，手机端布局适配齐全；美中不足是玩家可主动干预的手段较少，主要局限于观察与补给。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 Three.js 引入方式从已弃用的 UMD three.min.js 升级为 ES Modules（Import Map 或本地 ESM 打包），彻底消除控制台弃用警告。
  - 补充 window resize 事件以同步更新透视矩阵与渲染器尺寸，并为仓鼠死亡/新生引入对象池复用或显式 geometry/material dispose()。
- **P1 中期玩法深度与内容扩展**:
  - 增加轻量级互动道具与照料行为（如点击投喂葵花籽/草莓零食、清理脏污垫料、更换不同配色跑轮或增加管道玩具），提升主动参与感。
  - 在居民详情与 Journal 页面增设“家族谱系树”可视化弹窗，清晰展示每一代毛色与性格遗传脉络。
- **P2 长期架构与生态演进**:
  - 引入多笼舍分箱管理与季节/节日主题装饰解锁（如冬日绒窝、万圣南瓜屋），延长长期留存。
  - 支持 Web Worker 后台低功耗推演及导出/导入殖民地 JSON 快照，方便玩家跨设备迁移或分享自己的百年仓鼠世家。

---

<a id="game-tidemark"></a>
### 潮汐战线 Tidemark (`tidemark`)

- **分类**: 策略, 战棋 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: HTML5, Iframe Shell, CSS3, Vanilla JS
- **四维评分**: 综合 **3.5/10**（玩法 3 · 视听 2.5 · 手感 4.5 · 代码 4）
- **实测遥测**: FPS=63, 像素变化=3.75%, Console Errors=1, Local 404=1
- **静态规模**: 1 文件, 8.3 KB, 73 行
- **一句话总评**: 《高级战争》式战棋壳包装精致，但本地镜像缺失游戏本体文件导致仅显示黑屏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tidemark/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/tidemark/02_active.png)

**1. 代码评审**
- **架构与实现**: 本地镜像仅下载到 1 个入口壳文件 index.html（8,526 字节、73 行），属于 dsh-game-store.com 平台的游戏托管外框。该壳页面通过 <iframe id='f'> 挂载真实游戏入口，并利用 location.hostname 动态拼接路径：线上主站指向 tidemark.play.dsh-game-store.com/v/dsh-game-tidemark@1.0.11/game/index.html，而本地或非官网域名则回退至 /_play/tidemark/game/index.html。由于镜像抓取器未深入递归托管子域名中的 game/ 目录，本地完全缺少战棋核心逻辑与素材。
- **代码亮点**:
  - 外框交互设计十分细致：顶部胶囊菜单栏支持按住左端图标自由拖拽（含 4px 拖动防误触阈值、setPointerCapture 及 localStorage 坐标记忆）、自动隐藏模式以及移动端防误触拦截（首次点击仅唤醒菜单，第二次才触发按钮）。
  - 全屏与按键隔离考虑周全：进入全屏时尝试调用 navigator.keyboard.lock(['Escape']) 并通过底部提示区分「短按 Esc 取消操作、长按 Esc 退出全屏」，同时使用 CSS env(safe-area-inset-*) 适配移动端刘海屏。
- **缺陷与风险**:
  - 本地镜像严重不完整：本地试玩请求 /_play/tidemark/game/index.html 直接返回 404，导致 33 个兵种、29 位指挥官与六幕战役等全部核心代码和像素资产在本地均无法运行与审计。
  - iframe 沙盒安全配置存在控制台警告：sandbox 同时开启 allow-scripts 与 allow-same-origin 触发浏览器沙盒逃逸风险提示，且同时声明 allow 与 allowfullscreen 导致优先级冲突警告；此外游戏图标强依赖外部 cdn.jsdelivr.net。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable_with_warnings，虽然页面外壳刷新率报告 63 FPS，但 canvasCount 为 0、nonBlankPct 仅 3.38%、pixelDiffPct 仅 3.75%；网络监测明确记录 /_play/tidemark/game/index.html 返回 404，Console 存在 1 条资源加载失败错误与 2 条 iframe sandbox/allow 警告。
- **画面与 HUD**: 01_initial.png 仅在纯黑背景顶部中央展示一枚圆角胶囊浮动条（「潮汐战线 | 全屏 | ✓ 自动隐藏 | 手册 | 回到游戏页」）及其下方黄色操作说明气泡；02_active.png 随着菜单栏自动隐藏，整个 1280×720 视口沦为 100% 纯黑画面，完全看不到任何战棋地图、兵种或战斗 HUD。
- **玩法与手感**: 由于内嵌游戏主体未能在本地加载，无法在本地实测回合制战棋操控、触屏/键盘/手柄响应及同屏多人体验；仅外层浮动工具栏的拖拽、悬停显隐和全屏提示条表现正常，对玩家而言本地版本处于不可游玩状态。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在镜像抓取或分发打包阶段，按壳脚本中的真实子域名规则抓取 tidemark.play.dsh-game-store.com/v/dsh-game-tidemark@1.0.11/game/ 下全部静态资源并改写为相对路径（如 ./game/index.html），同步本地化 jsDelivr 图标。
  - 清理 iframe 属性冲突：移除冗余的 allowfullscreen 属性（仅保留 allow），并根据同源打包方式移除引发警告的 allow-same-origin 与 allow-scripts 组合。
- **P1 中期玩法深度与内容扩展**:
  - 为外壳增加 iframe 加载超时或 404 错误回退页面（提示玩家检查网络或前往源站试玩），避免在子页面缺失时呈现整片纯黑画布。
  - 在本体资源补全后，针对其标称的移动端战棋定位复核小屏棋盘缩放、回合确认误触防护及手动存档稳定性。
- **P2 长期架构与生态演进**:
  - 构建真正独立可离线运行的单包发布产物（如解耦 dsh-game-store 平台壳或提供标准 ZIP 发行包），便于镜像归档与多端分发。
  - 基于开源仓库迭代异步联机对战房间、地图工坊导出分享与战棋 AI 难度分级系统。

---

<a id="game-boo-mas"></a>
### Boo-mas (`boo-mas`)

- **分类**: puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (187), WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 9 · 视听 9.5 · 手感 9.5 · 代码 9）
- **实测遥测**: FPS=47, 像素变化=96.09%, Console Errors=0, Local 404=0
- **静态规模**: 27 文件, 2521.5 KB, 90,923 行
- **一句话总评**: 零贴图零音频的Three.js圣诞杰作，球面圈灯玩法、音画与打磨俱佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/boo-mas/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/boo-mas/02_active.png)

**1. 代码评审**
- **架构与实现**: 全工程27个文件（约2,582 KB、90,923行，含Three.js r187底座及约17个高内聚src/业务模块，其中main.js 1,531行、world.js 1,115行、audio.js 634行、garland.js 258行）。基于Three.js r187开启HalfFloatType多重采样HDR渲染管线与ACESFilmicToneMapping，通过renderer.setEffects串联UnrealBloomPass与自研BooFinal ShaderPass（含冲击波折射、边缘色散、暗角、午夜红闪及胶片颗粒）。全游戏零外部图片与音频文件，地形、雪屋、小幽灵及圣诞帽均由程序化几何体与Shader构建，16小节自适应圣诞颂歌（AudioEngine）亦全部由Web Audio API实时合成。
- **代码亮点**:
  - 球面拓扑玩法与数学实现极其优雅：Garland在单位球面上记录轨迹点并调用arcIntersect与容错吸附（CFG.garland.snap）闭环，结合pointInPoly球面投影判断圈内建筑、树丛与Humbug，甚至支持圈住未眩晕敌人的高风险双倍“Live catch”金礼盒奖励。
  - 工程规范与细节打磨达到标杆级：内置visibilitychange暂停、DPR限制、对象池与槽位固定DOM标记（MARKER_SLOTS=20）、支持URL seed/night参数、完善的可配置CFG表、自适应小调转大调配乐及minimap球面3D投影小地图。
- **缺陷与风险**:
  - 图形管线对中低端设备负载偏高：HDR HalfFloatTarget、UnrealBloomPass、自定义全屏着色器叠加2048x2048阴影贴图与极光粒子，在本地无头720p环境下实测帧率为47 FPS，缺少动态画质降级策略。
  - 静态代码扫描显示ui/错误回退路径共使用12处innerHTML，且未采用固定物理步长（fixedStep=false，仅window.boo.step调试接口使用定步长）；此外manifest静态扫描记录了19个Three.js vendor示例未引用路径的404告警，但实际运行时零报错。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为playable，无任何Console Error、Page Error或运行时404资源缺失，主画布与小地图共2个Canvas稳定运行（主画布1280x720），平均FPS为47，点击“Start haunting”按钮后像素变化率（pixelDiffPct）高达96.09%，状态切换与物理循环完全正常。
- **画面与 HUD**: 01_initial.png标题页极光夜空、戴圣诞帽的可爱幽灵、糖果路灯与圣诞树构图饱满，Fredoka圆润字体、立体红底主按钮及底部三张操作引导卡片视觉统一。02_active.png进入游戏后，雪球星球表面光影通透、彩灯串自发光辉光柔和，左上角进度条与带实时光点指示的透明水晶球小地图、顶部9:02 PM圣诞吊球时钟、左下角SPACE冷却环及右下角剩余灯串长度与静音/暂停按钮层次分明、可读性极强。
- **玩法与手感**: “飞行拖尾—画圈点亮—Boo震晕抢帽敌—收拢礼盒延长灯串”的核心循环流畅且富有策略性：既要规划路线追求大环连击与Live catch倍率，又要提防Humbug啃断灯串或撞掉圣诞帽。同时支持鼠标跟随、WASD/方向键及移动端虚拟摇杆与触控手势，引导提示循序渐进，手感和完成度均属顶级。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 增加帧率自适应降级机制：当连续数秒FPS低于50时自动关闭HalfFloat HDR缓冲、降低阴影贴图分辨率（2048降至1024）或减弱Bloom采样，确保手机端稳定60 FPS。
  - 将UI层中的innerHTML拼接替换为安全的textContent与DOM节点构建，消除潜在注入与重排开销。
- **P1 中期玩法深度与内容扩展**:
  - 为主循环引入固定时间步长累加器以消除极端掉帧下的球面碰撞/圈选误差，并加入每日固定seed排行榜与幽灵皮肤/灯串配色解锁。
  - 扩展后期生态与敌人变体，如释放暴风雪减速或会分裂的精英Humbug，强化第6夜星球半径封顶（R=42）后的策略深度。
- **P2 长期架构与生态演进**:
  - 推出同Seed异步幽灵竞速（Ghost Replay分享码）或双人合作点亮超大星球的WebRTC/房间联机模式。
  - 开放创意工坊式的星球生态参数编辑器，允许玩家自定义群系配色、天气频率与关卡目标并一键分享链接。

---

<a id="game-hanford-reach"></a>
### Hanford Reach (`hanford-reach`)

- **分类**: 策略, 探索 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL
- **四维评分**: 综合 **7/10**（玩法 5.5 · 视听 7.5 · 手感 7 · 代码 8.5）
- **实测遥测**: FPS=36, 像素变化=86.39%, Console Errors=0, Local 404=0
- **静态规模**: 3 文件, 720.2 KB, 5,624 行
- **一句话总评**: 哥伦比亚河废墟漫步光影极佳，但目前仅完成可探索场景，缺乏建造循环与音频。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hanford-reach/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hanford-reach/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目由 3 个核心文件构成，总计 737,442 字节、5,624 行（index.html、assets/index-D2bNE8ls.css 与 assets/index-DRhHGW_I.js）。基于 Three.js 构建了完整的户外 3D 管线：包括三级级联阴影映射（CSM 管理器 md/gd 支持平滑渐变过渡）、自定义 GLSL 天空穹顶着色器（含 FBM 卷云与地平线沙尘雾，并通过 PMREMGenerator 烘焙为场景 IBL 环境光照）、哥伦比亚河自定义水面着色器（交叉涌浪、价值噪声法线波纹、菲涅耳反射、太阳高光及手写指数平方雾）。城镇由 ef 构建器按材质分组合并几何体以压低 Draw Call 并同步生成 AABB 碰撞盒，植被与岩石采用 InstancedMesh 配合 onBeforeCompile 顶点风吹着色器（Mf），角色由 tp 类实现第一/三人称切换与水平/垂直碰撞求解。
- **代码亮点**:
  - 3D 渲染工程扎实：通过 ef.build() 按 concrete、rust、wood、asphalt、paint* 等材质自动合并静态建筑与电线杆悬链线几何体，结合 InstancedMesh 植被摆动与 70 处显式资源 dispose，在复杂废墟小镇场景中保持了良好的渲染管线整洁度。
  - 工程细节与遥测工具完善：主循环内部已实现 dt 截断（Math.min(n, .05)）、window resize 自适应与 visibilitychange 暂停，并内置 F3 实时性能监视器（统计平均 FPS、1% Low、最差帧耗时、Draw Calls 与三角面数）及 F4 一键复制诊断报告，第一/三人称视角（V 键）与鼠标灵敏度支持 localStorage 持久化。
- **缺陷与风险**:
  - 核心玩法尚处于第一阶段（仅世界漫游）：虽标注 Simulation 与 Builder 标签，但当前源码完全未实装资源采集、建筑放置或进度存档机制，探索完小镇后缺乏明确交互目标。
  - 完全缺失音频系统与移动端适配：静态分析确认 hasAudioApi 为 false、hasTouchSupport 为 false；缺乏环境风声、河水声、脚步反馈与触控虚拟摇杆。
  - 画质切换与锁鼠健壮性不足：按 Q 键切换画质预设直接触发 window.location.reload() 整页重载而非热更新材质/阴影参数，且 Pointer Lock 缺少 pointerlockerror 异常兜底处理。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测状态为 playable，Canvas 尺寸 1280×720，平均帧率 36 FPS，nonBlankPct 达 96.04%，交互后像素变化率 pixelDiffPct 高达 86.39%，全程零 Console 报错、零 Page Error 且无任何本地 404 资源缺失。
- **画面与 HUD**: 01_initial.png 展示了柔焦模糊的小镇街道背景与居中衬线体 READY / Click to look around 提示，地面投射出清晰的第一人称角色剪影；02_active.png 进入清晰锐利的黄昏暖光主街，青蓝/砖红木质商铺、电线杆下垂电缆、废弃车辆、远端教堂尖塔与山脊大气透视层次极佳，左下角以半透明按键胶囊列明全部快捷键（WASD、Shift、Space、V、Q、F3 等），可读性良好但初看略显平铺。
- **玩法与手感**: WASD 移动、Shift 奔跑、Space 跳跃及第一/三人称切换响应平滑，建筑物与柱体的碰撞阻挡自然。但目前无任务引导、无交互提示点、无收集或建造操作，几分钟逛完主街与河岸后便无后续反馈，更接近高质量 3D 环境原型而非完整可玩策略建造游戏。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 接入 Web Audio API 合成或加载环境音景（哥伦比亚河流水、荒漠微风、碎石/木板脚步声与 UI 提示音）并提供静音开关，打破当前纯静音漫游的空洞感。
  - 将 Q 键切换画质从 window.location.reload() 改为动态调整渲染分辨率、阴影分辨率与植被密度，并补充 pointerlockerror 提示及指针解锁时的暂停菜单。
- **P1 中期玩法深度与内容扩展**:
  - 落地公开路线图中的第一批据点建造循环：在废墟中投放可拾取木材/废铁/混凝土节点，实装射线拾取高亮、建筑修复/蓝图预览放置与 localStorage 城镇状态存档。
  - 完善 HUD 信息架构，按 H 隐藏后保留精简罗盘或当前交互提示（如靠近可修复建筑时显示 E 键交互），减少左下角常驻键位列表的文字密度。
- **P2 长期架构与生态演进**:
  - 构建跨季度生态与非战斗模拟系统（如引水灌溉、风能/太阳能恢复供电、城镇建筑风貌阶段性演进），呼应其温馨废墟重建的原始设计立意。
  - 探索增加虚拟摇杆与触控视角适配，并在画质高配档位加入 DPR 钳位与移动端降级策略以稳定 60 FPS。

---

<a id="game-rider"></a>
### 骑手 (`rider`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **6.5/10**（玩法 7.5 · 视听 7 · 手感 5.5 · 代码 8）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=2
- **静态规模**: 81 文件, 1433.7 KB, 2,488 行
- **一句话总评**: 外卖叙事与着色器管线野心勃勃，但本地镜像路径断裂导致首屏黑屏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rider/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rider/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 81 个文件（约 1.43 MB、2488 行未混淆源码），采用原生 ES Module 划分为 index.html、game.js（电动车压弯与姿态插值）、world.js（5×5 街区程序化 GLSL 天空/湿滑积水地面着色器及 EffectComposer + UnrealBloomPass + OutputPass 后处理）、sim.js（12 分钟昼夜外卖派单与心情经济）、traffic.js（30 辆实例化 AI 车流与 28 秒红绿灯周期）及 hazards.js（交警查车、学校限速抓拍、施工围挡与路边开门），并配套 voice/voice_sys/voice_npc 共 74 段 MP3 语音与 Web Audio 电机/雨声合成。
- **代码亮点**:
  - 零贴图纯着色器城市渲染极具巧思：world.js 的 skyMat 与 groundMat 在片段着色器内实时计算 FBM 云层、闪电、星空、路面磨损、斑马线及雨天水洼涟漪（ring()）与平面反射（tRefl）。
  - 玩法系统与人文质感结合紧密：sim.js 的 makeOffer() 引入随准点率收紧时限的平台算法（save.algo）、7 种交付突发状况（HANDOFF）与分级语音优先队列（say()），hazards.js 精细还原了交警流动查车（moveCops()）与鬼探头开门。
- **缺陷与风险**:
  - 部署路径强耦合导致启动失败：index.html 的 importmap 使用相对路径 ../vendor/three/build/three.module.js，在本地镜像 /games/rider/ 挂载下解析为 /games/vendor/... 触发 404，导致 game.js 动态导入报错并使游戏逻辑完全未能运行。
  - 工程健壮性存在隐患：缺少页面失焦自动暂停（hasVisibilityPause: false）；sim.js 第 60 行直接用 innerHTML 拼接通知卡片；game.js 每帧无条件调用 camera.updateProjectionMatrix() 并线性遍历 world.lamps 寻找最近路灯，且未采用固定时间步物理积分。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器记录为 playable_with_warnings（帧率 63 FPS、nonBlankPct 88.13%），但实际发生 1 条致命 Page Error（Failed to fetch dynamically imported module: game.js）及 2 条对 /games/vendor/three/build/three.module.js 的 404 请求，pixelDiffPct 为 0%，表明主循环未能真正进入运行态。
- **画面与 HUD**: 实测截图 01_initial.png 与 02_active.png 均呈全黑画面，仅左上角渲染了用于返回大厅的「‹ 游戏厅」按钮；虽在 index.html 与 world.js 中可见完整的顶栏、手机接单卡、小地图（360×360 Canvas）与后处理辉光管线定义，但因模块加载中断均未能呈现在本地实测画面中。
- **玩法与手感**: 从已核验的 game.js 与 sim.js 源码看，核心循环围绕 10:30–22:30 全天跑单展开，支持电门压弯（lean）、湿滑甩尾（me.slip）、电量续航与换电站补能，兼顾键盘（WASD/Y/N/Tab）与触屏拖拽/双键，但在本地镜像未修复 importmap 前无法产生任何实际操控反馈。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复 index.html 中 importmap 的相对路径或将其与 vendor/three 资源一同打包至 ./vendor/ 目录下，同时去除 import('./game.js?t=' + Date.now()) 以恢复正常加载。
  - 为 sim.js 与 game.js 补充 document.visibilitychange 自动暂停计时与音频挂起，并将 sim.js:60 的 innerHTML 替换为安全的 textContent/DOM 节点构造。
- **P1 中期玩法深度与内容扩展**:
  - 引入固定物理时间步长累加器取代仅限幅 0.05s 的可变步长，并缓存 camera.fov 变化阈值与路灯空间网格索引，避免每帧重复计算投影矩阵。
  - 围绕已有的电量与心情系统扩展换电策略选择、电动车改装升级及多天气高峰冲单挑战任务。
- **P2 长期架构与生态演进**:
  - 基于 5×5 街区生成器拓展多城区风貌预设，支持自定义外卖路线与跨玩家单日配送效率榜。
  - 借助已具备的 74 段中文方言/系统语音架构深化剧情事件链，打造具备轻叙事重播价值的独立模拟作品。

---

<a id="game-ripcore"></a>
### Ripcore (`ripcore`)

- **分类**: 动作, 物理竞技, 3D, 1v1 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, glTF, Canvas 2D, HTMLAudioElement
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8.5 · 手感 8 · 代码 7.5）
- **实测遥测**: FPS=61, 像素变化=19.01%, Console Errors=0, Local 404=0
- **静态规模**: 39 文件, 8002.1 KB, 4,450 行
- **一句话总评**: 物理碰撞、DIY车库与竞技场视效俱佳的3D战斗陀螺对决。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ripcore/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ripcore/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共39个文件（约8.0 MB），包含Vite打包产物assets/index-CN2Y0SSH.js（4377行）、金属/地面/徽记/大屏贴图、奖杯模型models/trophy.glb以及28个配音/打击/环境.mp3音频。源码内物理模块（Vc/yx/Gc）完整模拟了战斗碗抛物线曲率重力回归（mt/rx）、陀螺进动偏移（PRECESS）、行进自旋消耗、逆旋碰撞增伤与爆裂度（integrity）/击飞出界（KO_VR）/停转（SPIN_TOPPLE）三大胜负规则；车库系统支持Ring/Disc/Driver三类部件动态拼装3D几何体并实时汇总五维面板；渲染侧编写了带aCross/aAngle属性的自定义GLSL能量冲击波着色器与1500点火花粒子池。
- **代码亮点**:
  - 战斗视觉与物理交互质感出众：冲击波Shader配合高光Bloom、1500点火花池、金属碎片飞溅及trauma镜头冲击缩放，把高速撞击与Burst爆裂瞬间渲染得极富张力。
  - 系统闭环与自测能力强：同时涵盖快速对战、锦标赛天梯、部件解锁车库与货币存档，兼容桌面WASD/拖拽拉弓发射与移动端触控十字键，并内置window.__RIPCORE_QA__完整自动化测试接口。
- **缺陷与风险**:
  - manifest记录源站存在assets/models/trophy.glb 404告警（本地保留了models/trophy.glb），同时页面依赖fonts.googleapis.com外链Orbitron/Rajdhani字体，离线或受限网络下易产生字体回退。
  - 音频采用HTMLAudioElement播放多路短音效而非Web Audio API混音节点图，导致高频连续金属摩擦/碰撞时缺乏基于相对速度的实时音高与滤波调制；切后台visibilitychange仅重置时间基准而未显式挂起比赛状态与音频。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测61 FPS，像素变化率diffPct为19.01%，Console Error、Page Error与本地404均为0；由于自动化流程clickedStart为null，未点击进入对局场景，停留在主菜单持续3D演算界面。
- **画面与 HUD**: 01_initial.png与02_active.png展示极具电竞感的3D战斗陀螺场馆：深邃金属碗内橙蓝双色陀螺高速自转摩擦，碗沿冷蓝霓虹光环与远端发光奖杯、看台人群光点层次分明；中央“RIPCORE”金属火焰Logo、QUICK BATTLE/TOURNAMENT LADDER/GARAGE主按钮及底部操作提示排版整洁对比度高。
- **玩法与手感**: 依据源码核实的拉弓蓄力发射、左旋/右旋策略切换、WASD冲刺、Space蓄能必杀与X切向翻飞机制，兼具物理博弈深度与瞬间逆转爽感；车库部件属性直接关联质量、摩擦衰减与抗爆裂系数，单局1分钟+18秒骤死加时节奏明快。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 统一trophy.glb引用路径并自托管字体资源以彻底消除外链/路径404隐患，同时在visibilitychange隐藏标签页时自动触发比赛暂停与环境音静音。
  - 为主菜单及拉弓发射阶段增加更直观的“逆旋克制/顺旋同速追击”机制气泡提示，降低新手理解门槛。
- **P1 中期玩法深度与内容扩展**:
  - 将碰撞、摩擦（grind）与陀螺旋转嗡鸣（whir）重构至Web Audio API，使音量与音高随转速和撞击强度实时连续变化。
  - 扩充不同碗形竞技场（如带中央凹坑、加速轨道或可变挡板的不同钢碗地形），改变攻防与持久型陀螺的出场率。
- **P2 长期架构与生态演进**:
  - 接入WebRTC联机房间与天梯匹配，实现玩家用各自车库组装的定制陀螺进行实时1v1对决。
  - 在车库增加部件涂装配色自定义、对战回放慢动作绝杀镜头与全局排行榜。

---

<a id="game-last-light-rooftop-run"></a>
### LAST LIGHT — Rooftop Run (`last-light-rooftop-run`)

- **分类**: action, parkour, first-person | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js (r170), WebGL, GLSL, glTF / DRACO, Web Audio API
- **四维评分**: 综合 **7/10**（玩法 8 · 视听 8 · 手感 5.5 · 代码 8.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=2, Local 404=20
- **静态规模**: 138 文件, 15284.0 KB, 67,186 行
- **一句话总评**: 底层架构与物理管线堪称标杆，但因缺失贴图阻塞加载而未能进入实机试玩。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/last-light-rooftop-run/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/last-light-rooftop-run/02_active.png)

**1. 代码评审**
- **架构与实现**: 基于 Three.js r170 构建的 138 文件模块化工程（约 67,186 行，总计约 15.65 MB，未混淆）。核心采用清晰的职责分离：js/boot.js 封装并发上限为 4、带重试机制的 fetch 门控与缓存预热；js/physics.js 以纯 JS 实现 8m 网格索引（CELL=8）静态 AABB 与斜坡（ramp）碰撞世界；js/player.js 运行 120Hz 固定步长（C.dt = 1/120）动量状态机，覆盖 ground/slide/wallrun/climb/mantle/vault/zip 七种移动态；js/renderer.js 注入自定义指数高度雾（installFog）与黄昏天空球（makeSky）、4096 阴影贴图、PMREM 环境光、UnrealBloomPass、速度模糊/速度线后处理（FinalShader）及动态分辨率（adapt）；js/arms.js 基于 SkeletonUtils 对角色骨骼进行双骨骼 IK 裁剪复用；js/ghost.js 以 15Hz 采样记录并配合菲涅尔（Fresnel）着色器渲染最佳成绩幽灵；js/audio.js 完全通过 Web Audio API 合成踩踏不同材质的脚步声、风噪、滑索啸叫与自适应音乐。
- **代码亮点**:
  - 物理与渲染完全解耦：physics.js 与 player.js 零 Three.js 依赖（支持 Node 无头测试），并通过 120Hz 固定步长配合 alpha 插值保证不同刷新率下的跳跃与滑铲手感一致。
  - 工程细节极扎实：renderer.js 对阴影相机做 texel 对齐消除抖动（updateSun），并在 Bloom 高通阈值前过滤 NaN/Inf 防止全屏光斑污染；boot.js 通过排队门控解决静态服务器连接数限制导致的模块加载丢包。
- **缺陷与风险**:
  - 资源加载缺乏容错降级：assets.js 中 tex() 在 fetch 非 200 时直接 throw Error 并在 loadAssets() 的 Promise.all 中引发整体中断，导致可选 PBR 贴图（如 Facade001/metalness.jpg）缺失时直接卡死全游戏启动。
  - 未注册 pointerlockerror 回调、缺少全局静音快捷键与移动端触控适配（hasTouchSupport=false，hasMuteToggle=false），在非桌面键鼠环境及指针锁定被浏览器拒绝时体验受限。

**2. 试玩评测**
- **运行与性能**: 本地无头实测报告状态为 playable_with_warnings，FPS 63，但 pixelDiffPct 为 0%。主要原因是本地镜像缺少 assets/facades/Facade001/metalness.jpg 及 Facade005/*（共触发 20 次本地 404 请求与 2 条 Console Error），assets.js 第 52 行抛出异常后被 main.js 全局 unhandledrejection 捕获并中止启动。
- **画面与 HUD**: 对比 01_initial.png 与 02_active.png，两张截图完全一致，均停留在黑底渐变标题“LAST LIGHT / ROOFTOP RUN”及“LOADING THE CITY…”进度条约一半处，底部以等宽红字输出完整 404 异常堆栈。加载界面排版克制、主标题渐变光晕质感出色，但错误栈直接裸露在游戏画布前且无重试/跳过入口。
- **玩法与手感**: 受限于本地资源 404 中断，未能进入实际 3D 屋顶跑酷试玩。从 player.js 与 config.js 源码可验证其设计了完整的 10 个检查点计时赛、2 条滑索、翻越/攀爬/蹬墙跳、0.32s 落地翻滚缓冲（可将致死着陆速度阈值从 27 m/s 提升至 31 m/s）、V 键 Runner's Vision 高亮引导及内置 ?bot 自动跑酷验证器。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 js/assets.js 中将非必需贴图（metalnessMap、roughnessMap、emissionMap）及部分外墙材质改为优雅降级（404 时记录 warning 并回退至 null 或程序化默认贴图），严禁单张贴图缺失阻塞 Promise.all 启动。
  - 补齐本地镜像缺失的 Facade001/metalness.jpg、Facade005/* 及 HDRI/glTF 静态资源，并在界面错误提示旁增加“忽略缺失贴图继续进入”兜底按钮。
- **P1 中期玩法深度与内容扩展**:
  - 在 js/input.js 补充 pointerlockerror 监听与拖拽视角回退方案，并在暂停面板与快捷键（如 M 键）增加一键静音开关。
  - 扩充赛道与玩法变体：增加每日种子挑战、检查点分段幽灵对比以及更高容错的虚拟摇杆移动端模式。
- **P2 长期架构与生态演进**:
  - 引入社区关卡编辑器（基于 leveldata.js 数据结构导出 JSON）与全球/好友幽灵排行榜（复用 15Hz 紧凑 6-float 录像格式）。
  - 利用 Service Worker 缓存大型 HDRI 与 glTF 模型，并考虑使用 Basis/KTX2 压缩纹理将 15MB+ 资源包体削减 60% 以上。

---

<a id="game-harvest-standoff"></a>
### Harvest Standoff (`harvest-standoff`)

- **分类**: 动作, 团队射击, 休闲竞技 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7 · 手感 7 · 代码 7.5）
- **实测遥测**: FPS=62, 像素变化=19.81%, Console Errors=0, Local 404=0
- **静态规模**: 21 文件, 6065.1 KB, 5,651 行
- **一句话总评**: 合家欢 5v5 农场水枪攻防战，规则与 Bot AI 颇具巧思，但画面偏简模积木且缺少静音与切屏暂停。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/harvest-standoff/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/harvest-standoff/02_active.png)

**1. 代码评审**
- **架构与实现**: 前端资源整合度高（共 21 个文件、6.06MB），`index.html` 内含 5,643 行未混淆打包代码（清晰保留 `src/gfx.js`、`src/bot.js`、`src/combat.js` 等模块注释边界），并随包携带本地 `vendor/three.min.js`、9 张 `.jpg` 农场景观贴图、`audio.mp3` 及 `Lilita One`/`Nunito` 字体。`gfx.js` 通过 `rboxGeo()` 圆角挤出几何体与材质缓存构建农场建筑、5 种动物及农夫骨骼角色；`combat.js` 实现投射物重力抛物线、射线碰撞与命中水花/颜料泼溅（`addSplat`）；`bot.js` 为 5v5 AI 队友与对手提供 `Easy`/`Medium`/`Hard` 三档难度、导航路径寻路、卡死脱困（`stuckT`）、烟雾视野遮挡（`sightBlocked`）与连射点射逻辑；底部还内建了完整的自动化评测钩子 `window.__hs`（支持 `simulate()`、`lineup()` 等）。
- **代码亮点**:
  - 无暴力合家欢设计出彩：巧妙将经典 5v5 爆破拆弹（Stink-Pumpkin 安放与拔塞）和经济局买枪（Corn coins 商店）改造为水枪、番茄、豌豆与面粉烟雾弹大战，规则直观且策略性不减。
  - 资源本地化与健壮性好：完整打包了字体、贴图、音频与 Three.js 核心库，实现 `pointerlockerror` 容错、帧间隔钳制（`Math.min(0.05, ...)`）及本地设置持久化（`hs-mode`、`hs-sens`、`hs-vol`）。
- **缺陷与风险**:
  - 静态检测与代码审查显示缺少快速静音按钮（`hasMuteToggle=false`，仅菜单提供音量滑块）以及 `visibilitychange` 切屏自动暂停逻辑（`visibilityPause=false`）。
  - 当前仅支持单机人机对战（虽然菜单与 `#touch-note` 做了触屏检测，但实际缺少移动端虚拟摇杆与射击控件），且场景远景山丘与树木偏向低模纯色，与精美的 2D Keyart 美术存在一定落差。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测 62 FPS，零 Console Error、零 Warning、零 Page Error、零 404，资源救回率 100%（9 个运行时资产均完整）。需注意试玩器在点击阶段触发了阵营卡片 `The Herd` 而未点击红色 `Play` 按钮，导致 `02_active.png` 仍停留在菜单界面（背景 3D 农场相机持续旋转带来 19.81% 像素变化）。
- **画面与 HUD**: 对比 `01_initial.png` 与 `02_active.png`：菜单面板采用醒目的手绘粗描边卡通贴纸风格（`--cream` 米黄底配粗褐边框与硬阴影），顶部 `Harvest Standoff` Logo 与动物农夫水枪混战插画极具亲和力；`Stink-Pumpkin` / `Last Team Standing` 切换、双阵营卡片、三步玩法卡、双地图（`Sunnyside Farm` / `Applewood Mill`）及 `<kbd>` 键位图例一目了然。背景实景 3D 农场色彩明快（蓝天、绿篱、草垛、谷仓），但山坡与树冠几何体较为简朴。
- **玩法与手感**: 拥有完整 5v5 攻防节奏（6 胜制、5 回合换边、40 秒臭南瓜引信、局内 `B` 键购置不同弹道发射器与面粉/公鸡/泥巴投掷物，支持 `V` 键切换第一/第三人称视角）。全靠 Bot 支撑的 5v5 在 `Medium`/`Hard` 下具备基础掩护与绕后表现，但缺乏真人联机交互，且移动端目前无法顺畅游玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充 `visibilitychange` 自动暂停与 HUD 快捷静音按键（如 `M` 键及局内图标），优化键盘/鼠标离开窗口时的对局体验。
  - 在进入对局按钮 `Play` 处进一步强化焦点/默认确认交互（如支持回车直接开战），避免自动化测试或新玩家误点阵营卡以为已开局。
- **P1 中期玩法深度与内容扩展**:
  - 强化 3D 场景与角色美术表现（增加农场作物细节、风车动态转动、命中水花贴花及更丰富的角色表情动作），拉近实机画面与顶部精美 Keyart 的预期差。
  - 增强 Bot 战术协同（如守护已安放的臭南瓜、主动丢面粉烟雾掩护拆除、根据队友经济决定保钱或起装备）。
- **P2 长期架构与生态演进**:
  - 实现作者规划中的在线多人联机（WebSocket 房间匹配与轻量级服务端权威判定），真正释放 5v5 团队战术乐趣。
  - 补全移动端触屏操作控件（左手虚拟摇杆 + 右手开火/跳跃/换弹/装包按钮）与自定义房间规则。

---

<a id="game-circular-tic-tac-toe"></a>
### Circular Tic Tac Toe (`circular-tic-tac-toe`)

- **分类**: puzzle, strategy, 棋类, 完美AI | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: SVG, Canvas 2D, Web Worker, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 7.5 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=62, 像素变化=21.71%, Console Errors=1, Local 404=0
- **静态规模**: 10 文件, 122.6 KB, 1,946 行
- **一句话总评**: 用 32 位位棋盘与置换表 Alpha-Beta 打造的环形四子棋，算法工程堪称教科书级。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/circular-tic-tac-toe/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/circular-tic-tac-toe/02_active.png)

**1. 代码评审**
- **架构与实现**: 10 个文件共 125,590 字节（1,946 行结构严整的工程代码）：js/engine.js（457 行）用 32 位整型位棋盘表示 4 圈 × 8 扇区共 32 格与 56 条连线（沿环、径向、左右螺旋），内置 16 重圆环对称规范化（SYM / canonical）、无 GC 平行类型化数组置换表 Searcher（Int32Array/Int16Array/Int8Array）以及区分强迫应对与安静着法的扩展搜索深度机制；js/book.js 提供开局库；js/ai-worker.js 将启发式搜索与强制必胜证明器（prover）放入独立 Web Worker 线程以免阻塞 UI，并在不支持 Worker 的环境下回退到主线程分片执行；js/game.js（764 行）用 200×200 viewBox SVG 渲染交互棋盘，支持 chalk（粉笔滤镜 chalk-rough）、neon、comic 三套主题及亮暗模式，并配有撤销/重做指针与 js/audio.js 纯合成音效。
- **代码亮点**:
  - 极高水准的博弈树搜索与前端隔离设计：位运算（ctz = 31 - Math.clz32(x & -x)）配合对称性开局库与 Worker 异步请求序号校验（d.id !== reqId 丢弃过期计算），即便在 Master 完美AI模式下也能秒级响应且界面零卡顿。
  - 细节打磨体贴专业：SVG 粉笔主题利用 feTurbulence + feDisplacementMap 滤镜做出手绘质感，提供 Ctrl+Z/Y 撤销重做、Alt+H 完美提示与无障碍键盘提示，并设计了至少 250–600ms 拟人思考延迟。
- **缺陷与风险**:
  - 本地运行触发 1 条控制台 404 报错（A bad HTTP response code (404) was received when fetching the script）：js/game.js 第 761 行注册了离线脚本 sw.js，但站点镜像未能抓取 sw.js，导致状态降为 playable_with_warnings。
  - index.html 中的彩带画布 <canvas id="confetti"> 未初始化尺寸且无 resize 监听，导致静态与运行时探测显示默认 300×150 画布被 CSS 拉伸至 1280×720（仅在胜利调用 confetti() 时才重设宽高），且静态指标显示缺少专用触控事件增强（touch=false）与 DPR 缩放。

**2. 试玩评测**
- **运行与性能**: 本地实测 62 FPS 极度流畅，无页面异常与本地资产列表缺失，但因 sw.js 注册请求 404 导致控制台出现 1 条报错（状态 playable_with_warnings）；试玩点击「1 Player」进入难度配置页，像素变化率 21.71%。
- **画面与 HUD**: 01_initial.png 展现极具书桌笔记本气息的 Chalk 亮色主题：淡米黄横线纸背景衬托中央圆角卡片，顶部是一枚动态绘制出螺旋四连线的迷你环形棋盘徽标，下方排列彩色「Circular Tic Tac Toe」手写风标题与层次分明的 1 Player / 2 Players / How to play / Settings 按钮；02_active.png 进入「New game」界面，Easy / Medium / Hard / Master 四档分段控制器附带清晰 AI 行为说明文字，并可选择执 X 先手、O 后手或随机，排版干净克制、阅读零负担。
- **玩法与手感**: 32 格环形棋盘加上「沿圆环、放射线、双方向螺旋」共计 56 种四连路径，把传统井字棋的平局困境彻底转化为富有空间想象力的深度策略博弈；4 档 AI 梯度合理，本地双人同屏与即时复盘撤销让对局节奏紧凑耐玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充缺失的 sw.js 或在注册前先探测文件可用性，彻底消除启动时的 404 Console Error。
  - 为 #confetti 画布补充初始化尺寸、DPR 适配与窗口 resize 同步，防止在未触发胜利前保持 300×150 拉伸画布尺寸。
- **P1 中期玩法深度与内容扩展**:
  - 在游戏棋盘界面增加「高亮潜在三连威胁/辅助螺旋引导线」的可选开关（新手友好），并在移动端增加长按预览落子与防误触二次确认选项。
  - 记录本地战绩统计（各难度胜/负/和与连胜记录）并支持对局棋谱导出回放。
- **P2 长期架构与生态演进**:
  - 基于极轻量的着法列表协议（G.moves 字节流）扩展房间号 WebRTC 在线联机对战与天梯计时赛模式。
  - 结合 Searcher 评估分值构建残局挑战题库与对局胜率复盘曲线，深化环形四子棋定式研究体验。

---

<a id="game-saltwake"></a>
### Saltwake — The Drowned Abbey (`saltwake`)

- **分类**: action, explore, roguelike, horror | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r160), WebGL2, Canvas 2D, Web Audio API, Gamepad API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=62, 像素变化=72.45%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 2300.4 KB, 4,892 行
- **一句话总评**: 单文件交付的惊艳之作，兼具哥特 3D 渲染、空间音频与软件光栅回退机制。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltwake/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/saltwake/02_active.png)

**1. 代码评审**
- **架构与实现**: 单 HTML 文件交付（4,892 行，约 2.35 MB，未混淆），内嵌精简版 Three.js r160（SaltEngine）、系统规则模拟、WebGL2 渲染器 AbbeyView、Canvas 2D 软件透视光栅后备渲染器 LanternView 以及全程序化音频引擎 Soundscape。世界生成采用 3×3 九宫格随机生成树与捷径环路（generate + BFS routes），所有静态哥特拱门、石柱、铁链与烛台按“几何体|材质”键经 Batch 合批为 InstancedMesh，配合自定义 worldUV 三平面坐标映射、积水高光（mat.water）与丁达尔光束（mat.shaft）着色器构建出极高复用率的美术表现。
- **代码亮点**:
  - 双渲染管线与极致容错：当 WebGL2 不可用或触发 webglcontextlost 时无缝切换至内置 Canvas 2D 射线步进透视渲染器 LanternView，配合动态分辨率质量调节（view.quality 0.54~0.94）保证跨设备可玩性。
  - 声画叙事深度融合：Soundscape 构建了带卷积混响（Convolver）、立体声声像（StereoPanner）、共振峰过滤人声合唱（choir）与泛音钟声的程序化音景，并与音叉探测（soundFork）、听觉辨音仪式（ritualScreen）和 Boss 吟唱破防玩法严密咬合。
- **缺陷与风险**:
  - 虽然主循环中使用 cap(elapsed, 0, .14) 做了帧时间钳制并运行 1/60 固定步长，但未注册 pointerlockerror 回调；此外 300×150 默认画布在首次进入前未全屏挂载，依赖进入 play 模式后的 resize() 才扩展视口。
  - 部分 UI 面板拼装仍使用 innerHTML 拼接字符串（innerHtmlCount=6），尽管已通过 safeText 转义用户输入，长期维护中仍建议改用模板或 DOM 构建以降低维护心智负担。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 playable，运行稳定在 62 FPS，pixelDiffPct 达 72.45%，全程零 Console Error、零 Page Error、零本地 404，所有资源内联单文件零外部依赖加载。
- **画面与 HUD**: 01_initial.png 呈现出电影级阴郁海港风标题页：月夜下矗立的哥特残垣钟楼与潮湿石桥插画质感极佳，Cormorant Garamond 衬线标题“SALTWAKE”与暗金主按钮“Begin descent”对比清晰，右上角音量/设置与左下角耳机提示克制而专业。02_active.png 展示点击开始后的“Choose your calling”职业选择弹窗，三张手绘风格职业卡（Bellwright/Ferryman/Listener）配以清晰数值与可选 8 位十六进制 Tide code 输入框，视觉层级与字体可读性极佳；因自动化脚本止步于此弹窗，3D 实机地牢界面结合代码内 HUD 与材质管线确认完整。
- **玩法与手感**: 玩法融合第一人称探索、音叉回声定位、耐力/攻击前摇博弈与 Roguelike 局外蜡烛（Votive wax）永久解锁（LEGACIES），包含 3 个深度章节、6 种局内遗物、3 封收集信件及双结局抉择（The Quiet Shore / A Light in the Sound），并同时支持键鼠、触屏双摇杆、标准手柄与温和潮汐（soft）辅助模式。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全 pointerlockerror 事件处理，在沙盒/iframe 或用户拒绝锁鼠标时自动平滑降级为“点击拖拽转向”并给出轻量 HUD 提示。
  - 在标题页预热创建 WebGL 上下文或占位尺寸，避免进入游戏瞬间画布从 300×150 尺寸跳变。
- **P1 中期玩法深度与内容扩展**:
  - 在现有 3×3 房间拓扑基础上引入跨层垂直机关、更多房间变体装饰及可破坏/可交互环境道具，进一步提升多周目探索新鲜感。
  - 增加多语言本地化切换（如简体中文/日文/英文），降低叙事文本与音律解谜的阅读门槛。
- **P2 长期架构与生态演进**:
  - 开放“每日潮汐种子（Daily Tide）”排行榜与速通回放分享，依托当前确定性 seed（random(seed)）架构即可低成本实现公平竞速。
  - 将内联资源管线按需拆分为 PWA 离线包，为后续追加更多深度章节（Depth IV+）与 Boss 变体预留体积空间。

---

<a id="game-chip-jacket"></a>
### 皮衣老黄 (`chip-jacket`)

- **分类**: 策略, 商战 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **5/10**（玩法 6.5 · 视听 4 · 手感 3.5 · 代码 7.5）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=10
- **静态规模**: 29 文件, 863.0 KB, 1,834 行
- **一句话总评**: 386 行浓缩核弹厂 3D 商战与发布会机制，却因父级路径依赖导致本地无法启动。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/chip-jacket/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/chip-jacket/02_active.png)

**1. 代码评审**
- **架构与实现**: 源码完全未混淆，共 29 个文件、883,738 字节、1,834 行。除自备 Three.js 与后处理插件及 15 条中文配音（voice/v00.mp3–v14.mp3）外，全部游戏逻辑高度浓缩在 386 行（43.2 KB）的 game.js 与 117 行的 index.html 中。代码结构紧凑清晰：使用竖屏自适应视口（W = Math.round(Math.min(innerWidth, H * 0.62))）挂载 EffectComposer + UnrealBloomPass + OutputPass 渲染管线；程序化建模的「皮衣老黄」站在 512×256 实时市值折线大屏与 4 道加色聚光灯舞台上，前方是 31 格轴向坐标（q, r）六边形市场版图（每格独立 CanvasTexture 动态绘制收益与攻防值），内建 520 粒子缓冲池、10 个行业梗突发事件（EVENTS）及发布会指针停靠小游戏（startKey/stopKey）。
- **代码亮点**:
  - 极高的代码密度与表达力：仅用 386 行可读性极佳的 JS 就同时实现了 3D 角色关节动画、后处理泛光、动态纹理图表、六边形邻接拓扑、AI 对手决策（rivalAct）、自动代打机器人（bot()）、Web Audio 合成音效与 MP3 语音中断优先级调度（say()）。
  - 竖屏策略交互与基础安全防护到位：支持触摸与桌面快捷键（R/C/T/Space/M），内置 dt 截断（Math.min(0.05, ...)）、DPR 上限钳位（上限 2）、resize 自适应及粒子与发射物材质显式 dispose。
- **缺陷与风险**:
  - 致命的跨目录相对导入失效：index.html 的 importmap 使用父级相对路径 '../vendor/three/build/three.module.js'，且入口脚本通过动态拼接 import('./game.js?t=' + Date.now()) 加载。本地镜像路径为 /games/chip-jacket/ 时请求 /games/vendor/three/... 全部 404，同时触发 game.js 动态导入异常，导致页面无法启动。
  - 状态同步与后台控制不足：缺少 visibilitychange 切屏暂停；refresh() 与 showScreen() 大量使用 innerHTML 字符串拼接（innerHtmlCount 达 16），且在 16:9 桌面宽屏下舞台两侧为空白黑边，缺乏辅助信息展示。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable_with_warnings，虽然空白页面循环报告 62 FPS，但 canvasCount 为 0、pixelDiffPct 为 0%。网络日志记录 5 组 /games/vendor/three/... 404 错误，页面抛出 Page Error：「Failed to fetch dynamically imported module: .../game.js?t=...」。
- **画面与 HUD**: 01_initial.png 与 02_active.png 完全一致，画面仅展示 index.html 定义的深绿径向渐变空背景与左上角「‹ 游戏厅」返回胶囊按钮；源码中设计的 3D 核弹厂发布会舞台、六边形科技版图、底部操作面板与市值榜均未成功挂载。
- **玩法与手感**: 从源码审阅看，12 个季度里平衡「研发换代（降进攻货耗）—扩产备货—挖人提速—抢占 AI/显卡/汽车格子」与发布会「老实/敢吹/封神/翻车」风险博弈的玩法紧凑有趣，非常契合竖屏短局策略节奏；可惜因打包路径问题在本地实际试玩无法进入正片。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 index.html 中的 importmap 修改为同目录相对路径（如 ./vendor/three/build/three.module.js）并将 Three.js 库内置于游戏目录，同时去掉 import('./game.js?t=' + Date.now()) 的时间戳参数以免破坏本地缓存与路径解析。
  - 补充 visibilitychange 监听，在切换浏览器标签页或手机锁屏时自动暂停动画循环与语音/音效。
- **P1 中期玩法深度与内容扩展**:
  - 优化桌面宽屏适配：在保持竖屏主舞台居中的同时，为两侧空闲黑边增加实时战报时间线、各对手公司参数面板或全键盘快捷键提示栏。
  - 将 refresh() 中的高频 innerHTML 拼接重构为局部 DOM textContent/style 更新，避免排行榜与卡片反复重建节点。
- **P2 长期架构与生态演进**:
  - 扩展多章节商业战役（如芯片短缺周期、多架构路线分支研发）与更高难度且带差异化策略偏好的对手 AI，并开放社区自定义事件词条包。

---

<a id="game-warm-toy-room-v25"></a>
### 暖光玩具房 · V25 (`warm-toy-room-v25`)

- **分类**: 动作, 平台跳跃, 3D, 合作解谜 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Godot Engine (WebAssembly), WebGL2, Web Audio API, fflate
- **四维评分**: 综合 **5/10**（玩法 4.5 · 视听 5.5 · 手感 6 · 代码 7）
- **实测遥测**: FPS=63, 像素变化=10.28%, Console Errors=3, Local 404=14
- **静态规模**: 34 文件, 91661.5 KB, 1,793 行 (含压缩/打包 JS)
- **一句话总评**: Godot加载壳与触控编辑器打磨精细，但270MB分片缺失导致本地未能进房。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/warm-toy-room-v25/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/warm-toy-room-v25/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目基于Godot 4单线程WebAssembly导出（boot.js中通过Engine.getMissingFeatures({threads: false})检测特性），外层自建了完整的网页启动器、资源传输层与触控适配层（共34个本地文件）。其中payload.js将index.wasm（3个分片）与index.pck（压缩后约274 MB、解压后约427 MB，拆为00.bin至65.bin共66个分片）纳入清单，由asset-loader.js的ToyroomAssets类负责限流下载、Cache API持久化与fflate-0.8.2.js流式解压，touch.js则独立管理虚拟摇杆与可定制HUD。
- **代码亮点**:
  - ToyroomAssets传输封装严谨：限制最大并发数（active>=3排队）、提供20秒心跳超时重试、支持Cache API断点缓存复用，并避免单次大Buffer拷贝引发内存峰值。
  - 移动端适配与异常兜底体验优秀：boot.js针对webglcontextlost与手机横屏全屏作了专门处理，touch.js与#touch-editor允许玩家自由拖拽虚拟按键位置并调节65%–165%尺寸。
- **缺陷与风险**:
  - 整包资源极其庞大（首载提示270.7 MiB、解压后index.pck高达407 MiB），本地镜像仅完整拉取了00.bin至19.bin（约80 MB），导致运行时请求20.bin–22.bin触发404报错；manifest同时存在index.wasm、index.pck及nothreads.wasm静态探测404。
  - Godot生成的index.js胶水脚本体积达282 KB且包含eval调用，在iOS Safari或低内存移动设备上一次性挂载400+ MB虚拟文件系统极易触发OOM崩溃。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器外壳帧率63 FPS，像素变化率diffPct为10.28%；点击“电脑试玩”后触发asset-loader.js:106请求/payload/index.pck.6068dfe811f0.20.bin至22.bin返回404，Console记录3条错误，无法完成资源挂载而停留在报错重试状态（playable_with_warnings）。
- **画面与 HUD**: 01_initial.png呈现暖棕色渐变磨砂卡片启动页，字体排版舒适，清晰列出“电脑试玩/手机试玩”、270.7 MiB体积预警及WASD/空格/E/L键位说明；02_active.png在报错后切换为“重试载入”与可折叠的JSON错误诊断面板，但3D玩具房本体画面未能渲染。
- **玩法与手感**: 从外壳代码与说明文案推断核心玩法为3D暖光玩具房内双人协作风格的跑跳与搬运解谜收集五枚星光，桌面键鼠锁视角与手机多键触控均已就绪，但受限于分片404缺损，本地试玩未能实际体验角色操控与关卡物理手感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全线上与镜像环境的00.bin–65.bin全量资源分片校验，确保网页端能稳定完成完整.pck挂载并进入房间。
  - 清理Godot导出的冗余高分辨率贴图与未压缩音频，将首屏必须加载的Web包体压缩至50 MiB以内。
- **P1 中期玩法深度与内容扩展**:
  - 利用Godot的ResourceLoader多线程/异步子包拆分机制，改为先加载轻量主厅再按区域流式按需加载道具资源。
  - 在加载界面增加分阶段可读提示与离线缓存占用管理按钮，降低首次下载270 MiB期间的用户跳出率。
- **P2 长期架构与生态演进**:
  - 针对WebGL2优化阴影与实时光照开销，并引入真正可用的WebRTC在线双人联机房间而非仅本地换人切换。
  - 增加低画质精简包（Lite Pack）自动识别分支，适配中低端安卓与iOS移动浏览器内存限制。

---

<a id="game-makinamon-pulso"></a>
### MAKINAMON · 脉冲版 (`makinamon-pulso`)

- **分类**: 角色扮演, 怪兽收集, 像素风, 复古 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: HTML5 Canvas 2D, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 8.5 · 视听 8.5 · 手感 8 · 代码 8）
- **实测遥测**: FPS=60, 像素变化=39.69%, Console Errors=0, Local 404=0
- **静态规模**: 18 文件, 907.2 KB, 7,242 行
- **一句话总评**: 纯粹手写GBC像素引擎与四声道芯片音频极佳，唯高刷屏未锁步长。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/makinamon-pulso/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/makinamon-pulso/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作18个文件（约907 KB，7242行），构建了一套纯手写160×144原生分辨率（CSS放大至640×576）的Game Boy Color风格RPG引擎。engine.js实现帧协程等待队列（wait/until）、缓动补间（tw）、粒子系统及自带西班牙语重音字形的5×7点阵比例字体；art.js使用Bayer 4×4有序抖动（BAYER/gradV）与程序化像素绘制地形建筑并切片assets/mons.png的50种机械生物；audio.js用Web Audio createPeriodicWave精准合成GBC双脉冲波（12.5%/25%/50%）+4-bit 32采样波形表+双频噪波四声道音乐；main.js暴露window.game自动化测试框架与文本溢出检测window.__ovf。
- **代码亮点**:
  - 声画复古还原度极高：audio.js以离线/实时Web Audio波形表还原4-bit颗粒感与A/A'/B乐曲曲式，art.js的Bayer抖动与整数像素呼吸偏移（battle.js）杜绝了亚像素模糊。
  - 工程测试基建完善：自带window.game自动化闯关验证接口与TEST模式文字越界自动监控，且为移动端提供了仿真GBC十字键与A/B/菜单布局（movil.js）。
- **缺陷与风险**:
  - 主循环完全依赖requestAnimationFrame逐帧计步（wait(n)按帧数倒计，缺少dt时间钳制与60fps固定时间步长累加器），在120Hz/144Hz高刷新率显示器上会导致角色移动、对话打字与过场动画倍速运行。
  - index.html仍通过同步document.write拼接时间戳脚本加载13个JS文件，破坏浏览器并行预解析；全西语剧本未做i18n多语言词条抽离。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测60 FPS，像素变化率diffPct为39.69%，0个Console Error、Page Error与本地404，所有运行时切片与逻辑运行零报错。
- **画面与 HUD**: 01_initial.png呈现极具情怀的雨夜铁塔城市剪影标题屏，顶部黄橙渐变像素标题与三只风格鲜明的初始机械兽并列，右下角标注v1.0，底部提示键位；02_active.png顺利推进到博士（ESTAÑO）实验室开场对话，像素头像框、书架背景与带青绿边框的白色对话框锐利清晰，重音字符（ñ/¡）点阵工整。
- **玩法与手感**: 具备50种三段进化机械怪兽图鉴、6枚保险丝道馆挑战、昼夜时段切换（Alt+T）与完整回合制属性克制战斗，探索与对战节奏紧凑；但在现代高刷桌面显示器上亟需补齐帧率锁步，否则手感会偏快。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在engine.js主循环中引入基于performance.now()的固定时间步长累加器（固定60Hz步进+dt上限钳制），彻底解决120Hz/144Hz高刷屏二倍速运行问题。
  - 将index.html的document.write同步加载重构为原生ES Module或静态defer标签，配合manifest缓存版本控制。
- **P1 中期玩法深度与内容扩展**:
  - 抽离剧情对话、招式名称与道具文本为独立JSON语言包，提供英语与简体中文切换以拓展非西语用户群。
  - 在手机竖屏模式下优化GBC虚拟按键震动反馈（Vibration API）与长按连发灵敏度。
- **P2 长期架构与生态演进**:
  - 增加GBC原版四色绿幕/怀旧CRT扫描线滤镜切换开关，以及可分享的怪兽图鉴与通关队伍编码。
  - 探索基于WebRTC的回合制怪兽交换与好友联机对战大厅。

---

<a id="game-riftline"></a>
### Riftline (`riftline`)

- **分类**: shooter, fps | **托管方式**: author-hosted | **本地运行状态**: `needs_backend_or_media` | **技术栈**: Three.js, WebGL2, Canvas 2D, Web Audio API, PeerJS / WebRTC
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=99.64%, Console Errors=0, Local 404=0
- **静态规模**: 16 文件, 861.0 KB, 2,709 行
- **一句话总评**: 模块划分教科书级清晰的 Three.js 英雄射击：3 段瞬移与时间回溯机制手感爽快。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/riftline/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/riftline/02_active.png)

**1. 代码评审**
- **架构与实现**: 工程由 16 个文件构成（总计 881.7KB / 2709 行），采用原生 ES Module 与 importmap 组织，src/ 目录下职责极度清晰：main.js 协调对局与 HUD、world.js 构建 Solace Harbor 海港竞技场与自定义天穹着色器、physics.js 负责 AABB 碰撞与 STEP_UP=0.55 台阶攀爬及射线检测、fighter.js 封装英雄 Vesper 统一仿真（本地玩家与 Bot 共享同一份物理与技能逻辑）、bots.js 实现导航图 BFS 寻路与视距战斗决策、net.js 提供 PeerJS WebRTC P2P 联机及 ?local 参数下的 BroadcastChannel 同域双开测试，另有独立的 viewmodel.js、fx.js、models.js 与纯 Web Audio 合成器 audio.js。
- **代码亮点**:
  - 代码架构与可读性极佳：Bot 与玩家共用 Fighter 类状态机（包含 0.05s 采样率、3 秒位置与血量历史队列用于 Rewind 回溯），避免人机行为与物理规则脱节。
  - 网络与同步工程务实：RemoteFighter 具备 100ms 缓冲插值（INTERP_DELAY=100、SNAP_RATE=1/20）与角度最短路径插值；Net 类独立定时器心跳检测（1s ping、10s 超时断开）避免后台标签页停帧误判断线。
  - 渲染参数规范：Three.js 启用 SRGBColorSpace、ACESFilmicToneMapping、PCFSoftShadowMap 及 dpr<=2 限制，并处理了 iframe 内 PointerLock 失败提示（#nolock）。
- **缺陷与风险**:
  - 缺少 visibilitychange 切后台自动暂停逻辑（hasVisibilityPause=false），且未提供移动端触屏支持（hasTouchSupport=false），在非桌面环境直接锁死提示。
  - 在线模式（G.mode==='online'）的 applyHit 命中结算由攻击方客户端直接计算伤害并发送 {t:'hit', d} 给对手执行扣血，缺乏服务端/房主弹道防篡改校验。
  - disposeCount 仅 2 次（主要释放角色头顶 CanvasTexture 名牌），重复开局或退出返回主菜单时场景与粒子资源复用/回收不够彻底；物理采用可变 dt 钳制而无固定步长。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测极其流畅，帧率稳定 61 FPS，1280×720 画布 100% 有效渲染，点击 PLAY 进入实战后像素变化率高达 99.64%，Console Error、Page Error 与本地 404 均为 0（抓取日志中 2 个 vendor/dist/*.mjs 503 为 PeerJS 未使用的附属引文）。因包含 WebRTC P2P 联机与多媒体依赖，runtimeStatus 为 needs_backend_or_media。
- **画面与 HUD**: 01_initial.png 展示了简洁高对比度的深蓝卡片大厅：上方详尽列出 Vesper 的 4 个技能（Twin Pistols、3 充能 Shift Skip、E Rewind、Q Tick Charge），下方区分人机练习（可选 Bot 数量与 Easy/Normal/Hard 难度）与 Online Duel（房主建房/5位房间码加入），底部内嵌鼠标灵敏度与反转 Y 轴设置。02_active.png 进入海港对局后画面明快清新（蓝天白云、暖色建筑与蓝色护栏），双手对称白色科幻手枪视角立体，HUD 布局专业清晰（顶栏双方比分与 10 杀赛点、准星下方 3 格瞬移充能条、左下 150/150 分段血条、中下 1% Q 充能环、右下 35/40 弹药与 SHIFT/E 技能冷却图标）。
- **玩法与手感**: “高频双枪中近距离输出（11m–30m 伤害衰减）+ 3 段瞬移拉扯 + E 键 3 秒回血回弹脱身 + Q 粘性炸弹”完美复刻经典快节奏英雄决斗循环。Bot 具备按难度分档的反应延迟（0.2s–0.55s）、瞄准抖动、左右横移拉扯与残血回溯意识，单人练习靶场可玩性扎实，但 1v1 对战地图和单一英雄长局后变化会略显单一。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补充 visibilitychange 监听在练习模式自动触发暂停，并在主循环接入固定时间步长（如 60Hz/120Hz accumulator）确保不同刷新率下跳跃高度与瞬移距离一致。
  - 将在线模式伤害校验改为由房主或接收端基于发射起点/朝向与时间戳快照回溯复核，减少单方客户端随意上报高额 {t:'hit'} 包的作弊面。
- **P1 中期玩法深度与内容扩展**:
  - 基于现有 HERO 配置表扩展 2–3 名新英雄（例如长距离精准步枪手、护盾重装或榴弹控制型）及第 2 张立体多层竞技场地图，释放 Hero Shooter 核心潜力。
  - 在菜单与局内补充击杀回放/死亡视角镜头切换以及音频音量独立滑块、准星样式自定义选项。
- **P2 长期架构与生态演进**:
  - 为在线联机模式补齐公共房间浏览器与轻量信令/TURN 中继兜底，解决严格企业/校园 NAT 下 PeerJS 直连失败问题，支持 2v2 或 3v3 小队模式。
  - 增加战绩本地/云端统计与练习赛限时试炼榜（如最快 10 杀速通计时），提升竞技复玩动力。

---

<a id="game-emberdeep"></a>
### Emberdeep (`emberdeep`)

- **分类**: 动作, 地牢探索, 肉鸽, 多人联机 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API, WebRTC, WebSocket
- **四维评分**: 综合 **7.5/10**（玩法 8 · 视听 8 · 手感 7.5 · 代码 7）
- **实测遥测**: FPS=61, 像素变化=91.5%, Console Errors=0, Local 404=0
- **静态规模**: 27 文件, 24269.5 KB, 6,482 行
- **一句话总评**: 功能完备的WebRTC联机3D地牢探索，着色器质感细腻但单包体量偏重。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/emberdeep/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/emberdeep/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目共27个文件（总计约24.3 MB，6481行主入口），核心逻辑与Three.js、后处理模块共同打包进1.58 MB的单文件index.html中，外部仅按生物群系挂载26个.ogg背景音轨（如lobby、elevator、stonework、cinder、frost、chase等各1/2轨）。渲染管线通过onBeforeCompile向标准材质注入fbm3与n3程序化噪声及基于dFdx/dFdy的高度凹凸法线扰动（覆盖锈蚀、织物与毛孔细节），同时集成了WebRTC P2P直连、WebSocket信令、语音/文字聊天（getUserMedia）、移动端触控界面与window.__game调试接口。
- **代码亮点**:
  - 程序化GLSL材质细节丰富，无需大量外部贴图即可在暗调地牢中呈现石砖纹理、金属锈斑与微表面起伏，且具备149处显式资源dispose释放与DPR限制。
  - 联机与交互完备度高，自带免中心服务器的WebRTC房间联机与语音文字通信，支持visibilitychange自动暂停及移动端#tFlash/#tJump触控按钮。
- **缺陷与风险**:
  - index.html将Three.js与全部游戏代码打包为超长单行代码块（部分单行超过100–200 KB），不利于浏览器分块缓存与源码级排障维护。
  - 静态检测未发现pointerlockerror失败回退监听及显式帧时间dt钳制/固定步长循环，高刷新率或切屏恢复时存在移动速度与视角锁定异常风险；24 MB音频包在弱网下首屏拉取负担较重。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测帧率61 FPS，像素变化率diffPct达91.5%，Console Error、Page Error与本地404均为0；遥测记录canvasCount为2且primaryCanvas读取到300x150辅助画布，但主3D画布#gl以1280x720全屏正常渲染。
- **画面与 HUD**: 01_initial.png展示简洁的暖橙色进度条加载界面（提示“Opening the entrance hall”）；02_active.png进入3D中央中庭大厅，红色长地毯正对“DOOR SIMULATOR”升降梯入口，两侧对称排布Floor Archive、Mob Archive与Glitch Archive展厅，棋盘地砖与拱顶冷暖光影对比清晰，标识牌可读性良好。
- **玩法与手感**: 围绕“火把燃尽前收集3枚碎片破除封印并随钟声下潜”的紧张节奏展开，融入类似木头人的苍白雕像凝视机制与多人伪装者玩法，同时内置支持触控的手机端按键布局，桌面与移动端均具备可玩性。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在指针锁定逻辑中补充pointerlockerror事件容错提示，并为rAF主循环增加dt上限钳制（如Math.min(0.05, dt)）以防止切后台跳帧。
  - 在中庭大厅补充更直观的图文交互指引，帮助首次进入的新手快速理解碎片收集与雕像对抗规则。
- **P1 中期玩法深度与内容扩展**:
  - 将26个.ogg音轨改为按当前地牢层生物群系懒加载与预解码队列，显著降低首屏与早期楼层的网络流量消耗。
  - 在HUD中增强火把剩余燃时长短、附近碎片方位听觉/视觉辅助提示与语音聊天状态指示。
- **P2 长期架构与生态演进**:
  - 将打包后的index.html拆分为独立ES模块与公共Three.js依赖以利用HTTP长期缓存，提升二次打开速度。
  - 为WebRTC P2P联机完善房主迁移、断线重连与基础状态校验，并拓展大厅档案室的图鉴成就解锁玩法。

---

<a id="game-last-return"></a>
### Last Return (`last-return`)

- **分类**: explore, horror, procedural | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: WebGL2, GLSL ES 3.00, Canvas 2D, Web Audio API, WebSocket, WebRTC
- **四维评分**: 综合 **9/10**（玩法 9 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=56, 像素变化=48.72%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 3904.6 KB, 32,443 行
- **一句话总评**: 原生WebGL2激光点云与盲眼声学猎手精密咬合的硬核恐怖工程标杆之作。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/last-return/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/last-return/02_active.png)

**1. 代码评审**
- **架构与实现**: 尽管单文件 index.html 体积达 3,904.6 KB（32,443 行未混淆源码，构建版本 1.39.0），其内部由 build.js 按严格模块化结构打包了 00-config.js 至 13-start.js 共 36 个以上清晰注释的源文件及设计的房间、物件与生物定义（静态分析误判含 Three.js，实查 06-renderer.js 为手写原生 WebGL2 渲染管线）。核心渲染中所有实体仅以纯黑深度缓冲遮挡背景，可见世界全由 20 字节步长环形缓冲区（POINT_STRIDE_BYTES = 20）与 GLSL ES 3.00 着色器（POINT_VERTEX_SHADER 支持 4 套色板、距离衰减、受干扰坐标抖动 uInterference 与点寿命淡出）驱动；03-levelgen.js 在 512x512 网格构建固定站 Kessel-9 及种子随机地下设施；08-hollow.js 与 08-director.js 实现盲眼声学猎手五态 AI（钻通风管、顶棚活板门、砸门、被激光束激怒与减速）；07-audio.js 纯程序化合成柴油发电机、升降机电机、脚步声与 3D 空间音效；11-together.js 与 11-voice.js 更内置了 30Hz/10Hz WebSocket 联机同步与语音通信系统。
- **代码亮点**:
  - 工程规范堪称网页端硬核独立游戏典范：固定时间步长、dt 钳位、DPR 上限限制、Pointer Lock 异常容错、失焦保护、横屏触屏双摇杆与多档画质/难度预设一应俱全。
  - 点云视觉、声学机制与恐怖玩法完美统一：“激光扫描照亮环境的同时也会吸引并激怒怪物”迫使玩家在黑暗中权衡每一次扫描、冲刺、下蹲与开关门时机，极具系统深度。
  - 几乎零外部资产依赖，连发电机轰鸣、多材质地面脚步声与 3D 空间方位反馈均通过 Web Audio API 节点网络实时合成。
- **缺陷与风险**:
  - 页面静态引入了外部 Google Fonts（https://fonts.googleapis.com），在离线或网络受限地区会导致字体请求阻塞或退化为系统默认字体。
  - 静态分析未检测到常规全局 resize 监听器与 WebGL 资源 disposeCount，需注意长时间多局重开时的缓冲区管理及 webglcontextlost 恢复机制。
  - 在 02_active.png 刚进入电梯、点云数量尚不多（974 个点）时桌面端实测帧率为 56 FPS（未跑满 60），后续深入复杂多室区域积累上万个点云后存在一定 GPU 点精灵填充率压力。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩稳定运行，存在 3 个 Canvas（主画布 1280x720），帧率 56 FPS，非空白像素占比 47.68%，点击“BEGIN DESCENT”进入游戏后像素变化率 diffPct 为 48.72%；全程零 Console Error、零 Page Error 与本地 404。
- **画面与 HUD**: 01_initial.png 的主界面极具冷战地下勘探工业档案质感：左侧粗犷白字“LAST RETURN”配实时背景激光点云扫描动画、4 档威胁等级与“Kessel-9 / Uncharted annex”地图选择，右侧“FIELD CARD”键位速查表与画质滑块排版如军工技术手册般清晰。点击开始后 02_active.png 置身于漆黑的地下电梯井内，唯有手持扫描仪发射的圆形点云（蓝白距离梯度与橙色门框高光）勾勒出空间轮廓，右下角低多边形扫描仪带橙色发光透镜，左上角“WORK ORDER 4471-B”工单目标（SPOOLS 0/3、MAINS OFF、NO KEYCARD）清晰易读且毫不破坏黑暗压迫感。
- **玩法与手感**: 氛围极度窒息且机制自洽：左键持续喷涂点云、中键/F 发出强力但高噪音的广域全向扫描（Full Sweep）、1/2/3 或滚轮调节光束宽度、C 潜行降噪、Tab 查看地图、V 切换点云色板。配合精准的音频提示与非线性可重玩种子地牢，紧张节奏与探索回报俱佳；高密度点云下稍显吃性能，建议在低端设备调低 Quality 档位。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 Google Fonts 字体文件本地内嵌（或替换为系统等宽/无衬线字体栈），实现彻底的 100% 离线可玩，消除外部 CDN 请求隐患。
  - 补充标准 window resize 与 webglcontextlost 恢复事件处理，并在高点云密度时增加根据帧率动态调节点云上限或点径的自适应开关。
- **P1 中期玩法深度与内容扩展**:
  - 部署公开可用的 WebSocket 中继服务器，并在标题页面向普通玩家开放“一键创建/搜索联机大厅”，充分发挥内置 11-together.js 与语音联机的巨大潜力。
  - 新增教学靶场或“安全探测模式（Survey only）”下的阶段引导，降低新手初次面对纯黑点云迷向与潜行机制的上手门槛。
- **P2 长期架构与生态演进**:
  - 将源码内置的工坊系统（03-workshop-rooms.js、04-workshop-creatures.js）包装为可视化的浏览器端关卡/怪物编辑器，支持导出分享 JSON 模组。
  - 拓展更多随机设施主题（如淹水反应堆、深井矿道）与差异化声学怪物变体，丰富长线重玩体验。

---

<a id="game-breach-transport-ship-online"></a>
### BREACH · 运输船联机大厅 (`breach-transport-ship-online`)

- **分类**: shooter, fps, multiplayer | **托管方式**: author-hosted | **本地运行状态**: `broken` | **技术栈**: 3D FPS, Multiplayer
- **四维评分**: 综合 **2/10**（玩法 2 · 视听 2 · 手感 2 · 代码 2）
- **实测遥测**: FPS=0, 像素变化=0%, Console Errors=0, Local 404=0
- **静态规模**: 0 文件, 0.0 KB, 0 行
- **一句话总评**: 外链服务器返回 HTTP 503 导致源码与资源完全不可达，本地无法启动试玩。

**1. 代码评审**
- **架构与实现**: 由于作者自托管站点（https://cf.hanyue.io/）在抓取与检测期间持续返回 HTTP 503，manifest 状态为 unreachable，本地未获取到任何 HTML/JS 源码或资源文件（fileCount=0，totalBytes=0），因此无法对内部引擎选型、渲染管线或网络同步架构开展源码级审阅。
- **代码亮点**:
  - 从目录元数据可见，产品定位明确聚焦于经典“运输船”对称竞技地图的即时 3D 多人联机 FPS 大厅流程（起名即进房开战，无需注册账号），具有清晰的快餐式多人对战诉求。
- **缺陷与风险**:
  - 强依赖单一作者自托管源站（cf.hanyue.io），在服务器宕机、容器休眠或反代故障（HTTP 503）时前端资源也随之完全不可用。
  - 缺少静态资源镜像与离线降级路径，一旦联机匹配服务中断，玩家连核心场景预览与单人靶场均无法进入。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测判定为 broken：因源站返回 HTTP 503 无法拉取页面，fps=0、canvasCount=0、isBlank=true、pixelDiffPct=0，无任何可用实测截图（screenshots 为空）。
- **画面与 HUD**: 由于目标站点返回 HTTP 503 未能生成 01_initial.png 与 02_active.png，无法对实际 3D 美术风格、运输船场景光影及大厅/局内 HUD 可读性作出观测评价。
- **玩法与手感**: 受限于源站 503 故障，未能进入对局实际验证射击手感与网络延迟。根据公开操作说明，本作面向桌面端键鼠操作（WASD 移动、鼠标瞄准射击），未针对移动端触控做专门适配。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即排查并恢复 cf.hanyue.io 源站服务与反向代理配置，将前端静态资源（HTML/JS/3D 模型/贴图）托管至高可用 CDN 或对象存储，避免后端故障连带前端白屏 503。
  - 在前端加入健壮的联机服务器健康检查与超时提示弹窗，提供重连按钮与清晰的状态反馈。
- **P1 中期玩法深度与内容扩展**:
  - 增加纯本地“离线练习/靶场 AI Bot 模式”，当联机大厅或 WebSocket 信令服不可达时，允许玩家直接在运输船地图中进行人机对战并保持核心体验可玩。
  - 补充断线自动重连、房主迁移或房间状态恢复机制，并针对运输船经典对角掩体结构加入延迟补偿与客户端命中反馈。
- **P2 长期架构与生态演进**:
  - 为多人匹配架构引入多区域边缘节点或无服务器信令 + WebRTC P2P 混合架构，降低单点源站运维成本与跨区对枪延迟。
  - 扩展经典地图池、武器皮肤与观战/回放系统，并视桌面端受众情况决定是否补充移动端虚拟摇杆适配。

---

<a id="game-shutterpine"></a>
### SHUTTERPINE (`shutterpine`)

- **分类**: explore, horror, narrative | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, glTF / 3D Assets, GLSL Shaders
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8 · 手感 8 · 代码 7.5）
- **实测遥测**: FPS=61, 像素变化=95.33%, Console Errors=0, Local 404=0
- **静态规模**: 4 文件, 835.1 KB, 4,708 行 (含压缩/打包 JS)
- **一句话总评**: 镜头冻结机制与林雾叙事氛围俱佳的暗夜悬疑探险，细节适配仍有提升空间。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/shutterpine/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/shutterpine/02_active.png)

**1. 代码评审**
- **架构与实现**: 由 4 个核心构建文件组成（835.1 KB）：index.html、Vite 打包产物 assets/index-DOWngWOe.js（773.6 KB）、样式表 assets/index-DQe-wSjd.css（16.2 KB）与 GLTFLoader-CD-G1nNq.js（44.4 KB）。注：静态清单虽记录 ch0_trailhead.js 至 ch5_lastframe.js 六个路径在抓取时返回 404，但查验 index-DOWngWOe.js 第 4642 行证实 Vite 构建已将序章及全部五章脚本完整内联进 mp 映射表，运行时零缺漏。代码利用 BufferGeometryUtils 合并程序化多层圆锥松树与枯枝顶点色几何体（xd 函数），并通过 onBeforeCompile 注入风吹顶点摆动着色器（Cd）；设计了分章节的大气雾效、太阳方位与调色分级配置，支持双结局分支（Exposure / Let Go）、Pointer Lock 视角、胶卷相册及 localStorage 存档。
- **代码亮点**:
  - 程序化低多边形松林与动态风场着色器结合紧凑，770 余 KB 脚本内即囊括 25–40 分钟的完整 6 幕叙事剧本、触发器状态机、多天气系统与双结局演出。
  - 核心对抗机制“只有胶片取景框能看见 Watcher、凝视定身、充电闪光弹击退”与“手电筒虽能照明却会吸引怪物”形成绝佳的风险博弈，且配置了完整的相册/日志与章节快速跳转（unlockAll）选项。
  - 自带 visibilitychange 失焦自动处理、Pointer Lock 异常捕获以及多达 57 处的 dispose() 清理调用。
- **缺陷与风险**:
  - 静态分析检测出缺少全局 resize 事件响应、缺少 devicePixelRatio 上限钳位，且未检测到主循环 dt 步长钳位，高刷屏或窗口拉伸时容易出现视野比例失调或物理突变。
  - 纯面向桌面键鼠（hasTouchSupport: false），重度依赖 Pointer Lock 与鼠标左右键协同（按住右键举相机、左键拍照），移动端完全无法游玩。
  - 代码静态特征未检出标准 Web Audio 合成调用（hasAudioApi: false、hasMuteToggle: false），尽管标题界面标注“Best played with headphones”且设置菜单含音量滑块，但声音管线实现较为隐蔽或轻量化。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器试玩流畅运行，1280x720 主画布稳定在 61 FPS，非空白像素占比 70.97%，点击“NEW GAME”进入实景后画面变化率 diffPct 高达 95.33%；Console Error、Page Error 与本地 404 全部为 0。
- **画面与 HUD**: 01_initial.png 展示了极富独立心理恐怖气质的标题页面：冷蓝夜色迷雾松林中一条小径延伸向前，衬线标题“SHUTTERPINE”与斜体副标题极具电影海报感，左下角菜单清晰克制，右下角还预留了“EXPOSURE / LET GO”双结局收集徽章。点击进入后的 02_active.png 来到日暮余晖下的 Ashline 步道起点，低多边形双手端着复古相机（前景左下略微露出角色躯干边角），左侧停着失踪姐姐 June 的汽车，右侧木牌字迹清晰，左上角 OBJECTIVE 任务指引与顶部带键帽样式的操作提示气泡可读性极佳。
- **玩法与手感**: 节奏张弛有度，序章以日落探索与环境叙事建立代入感，后续章节逐步引入寻找保险丝、点燃营火取暖（含体力 STAMINA、光照与体温 WARMTH 状态管理）以及与 Watcher 周旋的压迫感。键盘 WASD + 鼠标灵敏度/FOV 可调，Space 跳过台词与 Tab 翻阅日记都很顺手，但缺少移动端适配与辅助准星自定义，新手在首次切换举镜与切手电时需略加适应。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全 window resize 监听器以实时更新相机长宽比和 WebGLRenderer 尺寸，增加 Math.min(window.devicePixelRatio, 2) 限制与帧间隔 dt <= 0.1s 钳位。
  - 优化章节切换淡入淡出时的文本叠加时序，避免序章开场说明文字在转场半透明层上短暂残留重影。
- **P1 中期玩法深度与内容扩展**:
  - 在 ALBUM 相册中开放“本地高清导出 PNG 拍立得相片”与拍照构图评分彩蛋，强化游戏独特的“胶片摄影”主题成就感。
  - 进一步打磨空间音频反馈（脚步地面材质变化、风声随海拔增强、相机机械快门与电容回充电流声），提升“戴耳机游玩”的恐怖沉浸感。
- **P2 长期架构与生态演进**:
  - 增加手柄（Gamepad API）支持与简化的平板虚拟摇杆模式，拓宽非键鼠玩家受众。
  - 扩展二周目隐藏胶卷支线与自由漫游拍照模式，提升 25–40 分钟主线通关后的重玩价值。

---

<a id="game-t-minus"></a>
### T-Minus (`t-minus`)

- **分类**: 策略, 多人合作 | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: HTML5, CSS3, WebRTC, WebSocket, Web Audio API, Canvas 2D
- **四维评分**: 综合 **7/10**（玩法 7.5 · 视听 6.5 · 手感 7 · 代码 6.5）
- **实测遥测**: FPS=63, 像素变化=68.88%, Console Errors=1, Local 404=8
- **静态规模**: 16 文件, 2324.9 KB, 131 行 (含压缩/打包 JS)
- **一句话总评**: 四人航天任务协作架构完整且 UI 质感突出，但缺失本地音频与部分立绘资产。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/t-minus/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/t-minus/02_active.png)

**1. 代码评审**
- **架构与实现**: 应用由 16 个文件构成，总计 2,380,713 字节（约 2.32 MB）、131 行（Vite 构建产物，已压缩混淆）。代码按 4 个玩家工位进行了路由/代码分割（assets/Station-3JdTv02O.js、Station-B-BWN-ke.js、Station-DbRe4BEO.js、Station-DjK7PXIk.js 与 FacilityArt-D6esZpfz.js），主包 assets/index-CdkMn2aD.js（546.4 KB）集成 WebRTC SDP/ICE 候选解析与 WebSocket 信令支持，实现免注册房间码联机；另含自托管字体集与主视觉图 title-earth-HXz_59q4.webp，支持单人 localStorage 存档、Web Audio 音量控制与静音切换。
- **代码亮点**:
  - 工位模块化与联机机制构思清晰：将任务规划、硬件采购、科研推进与公关传播四大职能拆分为独立懒加载 Station 分块，并依托浏览器原生 WebRTC 实现无需账号的 1–4 人弹性协作（支持少人补位与单人游玩）。
  - 基础界面生命周期处理规范：具备 resize 适配、visibilitychange 暂停、触控交互支持以及加载失败时的平滑降级提示（音乐加载失败时界面仍可流畅操作而不崩溃）。
- **缺陷与风险**:
  - 静态资源路径与资产完整度严重受损：本地试玩共触发 7 个 /audio/*.mp3 404（confirmation、attention、completion、setback、launch、music、achievement）；且构建清单显示 19 个静态引用失效，包括 15 张角色立绘（duarte.webp、feld.webp 等返回 404/503）以及 /assets/assets/Station-*.js 的重复前缀动态路径错误。
  - root 绝对路径强耦合：index.html 采用 /fonts/fonts.css 与 /assets/... 根路径引用，且静态检查提示缺失 dtClamp 与 DPR 钳位，子目录部署与非标准环境移植成本偏高。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 playable_with_warnings，无头浏览器运行帧率达 63 FPS，页面由 DOM 与 7 个 SVG 矢量图标构成（canvasCount 为 0），nonBlankPct 为 50.81%。点击「New game」进入任务挑选页面后像素变化率 pixelDiffPct 达 68.88%，无 Page Error，但 Console 报错 1 次（源于 7 个 /audio/*.mp3 的本地 404 请求）。
- **画面与 HUD**: 01_initial.png 展现出极富 NASA 航天控制中心氛围的高级感界面：深空黑底配合高精度地球轨道卫星插画（顶部诚实标注 AI-GENERATED IMAGE），左侧「New game / Join game」按钮高对比易点，底部横向清晰排布四大工位图标与实时 Effects/Music 滑块；02_active.png 进入「Your next mission.」选关页，三档难度目的地卡片（气象卫星、月球冰钻着陆器、火星轨道器+着陆器）与代号输入框排版严谨，仅右下角出现「Music could not load. Reload to retry.」黄色警示。
- **玩法与手感**: 主流程丝滑，单人与多人开局入口直白明确，四大工位分工与递进式任务目标让 NASA Space Apps 主题拥有很强的策略协同感。受制于本地镜像缺失音频文件与 /assets/assets/ 双重前缀导致部分工位静态子块和角色头像拉取失败，实际深层工位协作与音效氛围打了折扣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复 Vite 构建配置的 base 路径与动态导入路径，消除 /assets/assets/ 重复前缀引用，并将缺失的 7 个 /audio/*.mp3 音效音乐与全部角色 .webp 立绘补齐打包进发布产物。
  - 为缺失的音频或立绘资源增加静默降级策略（例如立绘加载失败显示矢量徽章占位、音频自动切至 Web Audio 基础提示音），去除底部「Reload to retry」异常提示。
- **P1 中期玩法深度与内容扩展**:
  - 补全 WebGL/Canvas 动效循环中的 dtClamp 与 DPR 上限控制，同时优化单人模式下同时操作四个工位的快捷切换栏与跨工位待办提醒。
  - 针对多端联机场景增加 WebRTC 连接状态诊断面板与本地模拟多工位测试入口，方便玩家离线体验完整协作流程。
- **P2 长期架构与生态演进**:
  - 引入可配置 TURN 中继降级通道提升复杂校园网/企业网下的 P2P 联机成功率，并开放自定义任务载荷、预算与发射窗口剧本编辑器。

---

<a id="game-duel-knights"></a>
### Duel Knights 骑士决斗 (`duel-knights`)

- **分类**: 动作, 格斗, 冷兵器, 3D | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (0.160.0), WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=62, 像素变化=90.17%, Console Errors=0, Local 404=0
- **静态规模**: 20 文件, 207.0 KB, 3,071 行
- **一句话总评**: 本批次标杆级3D冷兵器剑斗，扫掠判招、习惯学习AI与金属视听俱精。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/duel-knights/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/duel-knights/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作由20个结构极度干净的原生ES模块组成（总计207 KB，3071行），基于Three.js 0.160.0无冗余打包构建。核心模块src/combat.js实现4子步刀刃扫掠线段碰撞（sweep + segSeg）、盾击球体检测、精准弹反时间窗（PARRY_WINDOW）、双刃拼刀（clash）、破防（Guard broken）与处决（Riposte）及物理布娃娃（Ragdoll）；src/brain.js设计了含反应延迟队列（this.q）与习惯学习（hab.agg/blk/dodge）的三档战术AI；src/arena.js负责三座竞技场构建及严格的clearArena() GPU资源释放；src/audio.js纯Web Audio合成金属震颤谐波与低沉号角。
- **代码亮点**:
  - 格斗判定与反馈达到独立精品水准：1/90秒固定步长物理子步配合随机先手轮询防同帧偏置、动态hitstop停顿、慢动作绝杀与双色虚血条，刀刀入肉且博弈严谨。
  - AI拟人度高且工程整洁：Brain不仅能佯攻骗招（feint/bait），还会追踪玩家频繁格挡或闪避倾向并动态调整重击破防权重；切换场地时clearArena()逐项dispose纹理、材质、几何体与阴影防泄漏。
- **缺陷与风险**:
  - 控制台存在1条Three.js 0.160.0 PMREMGenerator警告（sigmaRadians 0.05超出20采样上限触发裁剪）。
  - 纯桌面键鼠设计，尚未提供移动端触控适配；切后台仅依赖window.blur暂停，未同时挂载visibilitychange事件以确保全平台兼容。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测稳定62 FPS，点击“ENTER THE RING”顺利进入决斗回合，像素变化率diffPct达90.17%，Console Error、Page Error与本地404均为0（仅1条PMREM模糊半径警告）。
- **画面与 HUD**: 01_initial.png选人界面的双骑士居中对峙构图极富戏剧张力，两侧面板将7名骑士徽章、武器特色与四维属性条排列得如同实体桌游手册；02_active.png实战画面火把摇曳、石砖接缝与盔甲金属反光质感上乘，顶部红黄双色血耐条、三局胜点菱形标记、Q锁定提醒与底部低侵入操作提示简洁优雅。
- **玩法与手感**: 7位骑士各自拥有差异化武器与招式模组（如长剑、重锤钝击等），轻重攻击、精准弹反、翻滚无敌帧与耐力管理环环相扣，三档难度（Squire/Knight/Warlord）配合“比武大会（The Lists）”连战模式耐玩度极高。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 调整PMREM环境贴图生成的模糊半径参数以消除Three.js控制台裁剪警告，并补充visibilitychange后台自动暂停监听。
  - 在选人界面及战斗初期的弹反时机上增加更醒目的敌方重击起手视听提示（如闪光点或声调爬升），帮助新人掌握Space弹反窗口。
- **P1 中期玩法深度与内容扩展**:
  - 为Ashen Courtyard、Starfall Cloister与Wyrmfire Crucible三座竞技场加入差异化的场景交互机制（如边缘火盆灼烧或立柱地形遮挡），打破目前仅共享平地规则的同质性。
  - 进一步丰富“The Lists”锦标赛模式的战间休整、随机赐福或对手针对性词条成长系统。
- **P2 长期架构与生态演进**:
  - 探索基于WebRTC的在线双人实时骑士PVP模式，配合回滚网络代码（Rollback Netcode）承接现有的确定性招式帧数据。
  - 新增手柄Gamepad API支持与自由训练木桩模式，方便玩家反复练习弹反与变招。

---

<a id="game-the-tallow-deep"></a>
### The Tallow Deep (`the-tallow-deep`)

- **分类**: action, explore, horror, roguelike | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: WebGL2, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 9 · 视听 9 · 手感 9 · 代码 9）
- **实测遥测**: FPS=61, 像素变化=42.57%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 559.9 KB, 6,692 行
- **一句话总评**: 单文件实现 WebGL2 HDR 光影与十层哥特恐怖地牢，系统深度堪称标杆。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-tallow-deep/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-tallow-deep/02_active.png)

**1. 代码评审**
- **架构与实现**: 令人惊叹的单文件自包含工程：全部代码与生成逻辑浓缩在单个 573KB（6691 行未混淆）index.html 内，零外部资源依赖。内部完整构建了自定义 WebGL2 渲染管线（world/particles/bright/blur/composite 五组着色器）、程序化 PBR 材质生成器（基于 fbm、worley 与 vnoise 合成反照率与法线 TEXTURE_2D_ARRAY）、全套 3D 几何体与粒子/贴花系统、Web Audio 动态威胁追逐配乐（Music.chase）及十层地牢 Roguelike 规则引擎。
- **代码亮点**:
  - Renderer 模块在 init() 与 target() 中支持 EXT_color_buffer_float/half_float 的 RGBA16F HDR 离屏帧缓冲与四分之一分辨率多 Pass 泛光后处理，并能自动降级至 RGBA8，同时配备 adaptQuality(raw) 根据实际帧耗时动态下调画质档位与 webglcontextlost 容错恢复。
  - 核心恐怖与玩法机制极富创意：十层地下墓穴与炼油库结构各异，结合灯油/理智双资源博弈以及不可击杀的追猎者「The Wick-Eater」（超时后钟声响起刷新，吞噬沿途火光，仅可用信号弹短暂致盲 3.5 秒逼迫玩家奔向下层楼梯）。
  - 外设与无障碍打磨极其周全：完整支持鼠标指针锁定、Touch 虚拟操控、Input.pollGamepad() 手柄轮询与菜单导航、全键位自定义（DEFAULT_BINDS）、抗闪烁设置（reduceFlash 控制 R.wobble）及 localStorage 元进度解锁（4 职业 3 难度）。
- **缺陷与风险**:
  - 仿真主循环仅对 dt 做了 0.05s 钳位而未采用固定时间步长（fixedStep 为 false），在复杂碰撞或低帧率环境下可能出现细微位移差异。
  - 缺少 pointerlockerror 事件回调提示（虽内置触控与多模式设置作为替代），且 6691 行全部耦合在单个 HTML 文件内虽然便于单文件分发，但给后续模块化维护与多人协作带来较高心智负担。
  - 虽然内置自适应降画质逻辑，但启动阶段程序化生成所有贴图与 WebGL2 多 Pass 泛光在低端核显或手机浏览器上仍存在一定初始化耗时与填充率压力。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩稳定维持 61 FPS，双画布主视口 1280×720，开屏暗黑构图下非空白像素占比 1.56%，进入职业选择后像素变化率 diffPct 达 42.57%，全程 0 Console Error、0 Console Warning、0 Page Error 且无任何 404 请求，运行状态为 playable。
- **画面与 HUD**: 01_initial.png 以极简哥特风格开场：纯黑背景中央一盏带有 CSS 摇曳火焰动画的细长蜡烛与细金分割线，「THE TALLOW DEEP」配以闪烁光线与刺耳音效免责声明，悬疑氛围拉满。02_active.png 进入「CHOOSE YOUR PILGRIM」面板，背景隐约透出实时 3D 渲染的昏暗地牢石砖壁，前景使用古典衬线字体（Trajan/Cinzel/Iowan Old Style）呈现精美金线框选卡，清晰展示 THE LAMPLIGHTER 属性（Vitality 100/Sanity 100/初始装备）与其余 3 个余烬解锁职业的斜纹封印遮罩，排版与视觉质感达到商业独立游戏水准。
- **玩法与手感**: 游戏构建了紧凑高张力的「搜刮补给与铭文—控油照明保理智—听钟声与食芯者赛跑下楼—积累余烬解锁新职业与高难」循环。桌面端键鼠、手柄与移动端触控操作配置齐全，难度阶梯（Pilgrim/Vigil/Nightmare）设计合理，兼顾沉浸恐怖体验与动作深度。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 增加 pointerlockerror 事件监听并在无法锁定光标时给出引导提示，同时将玩家移动与碰撞检测重构为固定步长累加（如 1/60s）。
  - 为开局前 30 秒增设轻量级的实景安全走廊教学提示，帮助新玩家迅速掌握举灯（RMB）、省油熄灯（F）与信号弹致盲机制。
- **P1 中期玩法深度与内容扩展**:
  - 基于现有严谨的 UI 词条结构提取语言映射表，补充简体中文/日语等多语言本地化支持，降低大段哥特英文叙事日志的阅读门槛。
  - 针对 The Wick-Eater 追逐阶段增强空间音频方向感与地牢楼梯声呐/微光指引，避免因完全迷路产生挫败感。
- **P2 长期架构与生态演进**:
  - 在保持单文件打包构建输出（Vite + singlefile）的前提下，将源码拆分为独立 TS/GLSL 模块以便自动化单元测试与社区维护。
  - 加入自定义种子排行榜（Daily Descent）、无尽深渊层及更多职业流派构筑遗物。

---

<a id="game-the-county"></a>
### The County (`the-county`)

- **分类**: 策略, 农场模拟 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=39, 像素变化=100%, Console Errors=0, Local 404=0
- **静态规模**: 12 文件, 3232.1 KB, 7,182 行 (含压缩/打包 JS)
- **一句话总评**: 地下生长机制与缅因州农场氛围独树一帜，气象着色器与排版质感属本批标杆。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-county/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-county/02_active.png)

**1. 代码评审**
- **架构与实现**: 多文件工程共 12 个文件、3,309,635 字节（约 3.23 MB）、7,182 行（已压缩混淆）。代码模块划分极有章法，拆分出 Three.js 核心（assets/three-CyZQL-Dj.js 563.1 KB）、天气与自然环境模拟（assets/weather-DZEkhp15.js 867.3 KB）、主游戏逻辑（assets/index-BqkGQRiY.js 1.38 MB）、通用组件（kit-iUURzo8w.js 15.1 KB）及 4 套自托管展示字体（League Gothic、Caslon Text 常规/斜体、Big Shoulders Stencil）与胶片颗粒纹理。着色器内置 ihash/vnoise/fbm 噪声与 uSway、uWindDir、uWindAt、uGust、uNight、uSnow 等动态气象 uniform，接入 Web Audio 音景与 localStorage 存档。
- **代码亮点**:
  - 美术、着色器与跨平台工程规范高度成熟：全代码包含高达 82 处 dispose 清理、DPR 钳位（hasDprClamp: true）、visibilitychange 自动暂停、触控兼容、安全区（viewport-fit=cover）及 prefers-reduced-motion 无障碍动画降级支持。
  - 加载体验与分包设计讲究：首屏渐进式加载提示（Laying out the land / Mixing the light）配合 modulepreload 与字体预加载，消除文字闪烁并自然过渡至 3D 农庄实景。
- **缺陷与风险**:
  - 缺乏便捷的全局静音开关：静态分析显示 hasMuteToggle 为 false，玩家在桌面或移动端无法通过快捷键（如 M 键）一键屏蔽背景环境音。
  - 静态检测未命中 dtClamp 与显式 resize 事件监听，且资源清单中存在 1 条未哈希旧路径 assets/img/grain.png 的非致命 404（实际运行已成功加载带哈希的 assets/grain-CYj6P9km.png）；此外高密度植被与气象渲染使无头软件环境帧率降至 39 FPS。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，1280×720 Canvas 全屏稳定运行于 39 FPS，nonBlankPct 高达 99.19%；点击「PLAY」后镜头拉升并弹出县农业指导员卡片，像素变化率 pixelDiffPct 达 100%。全程 0 Console Error、0 Page Error、0 本地 404。
- **画面与 HUD**: 01_initial.png 极具电影感：暮色微光下的缅因州红谷仓（推拉门细节考究）、白色双层农舍、木柴堆、白栅栏与柔和摆动的团簇林木，氛围感堪比独立精品；02_active.png 视角拉至高空俯瞰初雪斑驳的耕地与远处森林雾霭，中央弹出仿二十世纪农业公报风格的米黄卡片（「FROM THE COUNTY AGENT: First time on the farm?」），Caslon 衬线与窄体无衬线混排及手指徽标极其考究，可读性与审美均属批次最佳。
- **玩法与手感**: 「作物长在地下，平时只能凭地上苗情、天气与试挖推测收成，直到收获日才揭晓真实产量」的核心策略设计极具悬念感；结合五年期清偿银行贷款与家庭开销的节奏压力，兼顾即时战略视角调度与农业经营模拟。快捷键（Space 暂停、1–3 倍速、I 打开年鉴）及不打断游戏进程的非侵入式提示系统对桌面和触控玩家都很友好。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在顶部/角落 HUD 及快捷键中补齐一键静音与音量调节（如绑定 M 键），改善办公室或公共场合试玩体验。
  - 显式核查主循环 dt 上限截断与浏览器窗口 resize 缩放同步，并清理构建产物中遗留的无效旧路径 assets/img/grain.png 引用。
- **P1 中期玩法深度与内容扩展**:
  - 针对复杂风场/积雪着色器与树木几何提供「低/中/高」画质降级选项，帮助中低端核显与手机端从 39 FPS 跃升至稳定的 60 FPS。
  - 增加中文本地化（尤其是年鉴 I 面板、土壤墒情与病虫害专业术语），进一步降低中文玩家的阅读门槛。
- **P2 长期架构与生态演进**:
  - 扩展五年通关后的深度沙盒系统，如增设更多马铃薯经济品种、农机升级折旧、农产品期货波动以及社区农场种子编号分享榜单。

---

<a id="game-becario-del-universo"></a>
### Becario del Universo (`becario-del-universo`)

- **分类**: puzzle, casual, 瓦力欧风格, 微游戏合集 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7.5 · 手感 7.5 · 代码 7）
- **实测遥测**: FPS=42, 像素变化=37.51%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 48.3 KB, 729 行
- **一句话总评**: 幽默感十足的「宇宙无薪实习生」13 合 1 极速微游戏，触控体验明快俏皮。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/becario-del-universo/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/becario-del-universo/02_active.png)

**1. 代码评审**
- **架构与实现**: 单文件 49,462 字节（729 行干净 JS），围绕 400 × H 竖屏自适应逻辑画布（asp = clamp(vh/vw, 1.45, 2.3)）构建了完整的类《瓦力欧制造》微游戏循环（title -> memo -> prompt -> play -> result -> over）。内置 13 款差异化微游戏（GAMES 数组中包括快速点击点亮太阳 sol、反向心理测试红按钮 boton、拖拽扔飞撞向恐龙的小行星 asteroide、喂食黑洞 agujero、卡点套环土星 saturno、数月亮等），每 5 关加速一次（时间系数 f = Math.max(.58, 1 - .08 * lvl)）；音效采用纯 Web Audio 五声音阶动感贝斯循环（music()）与合成打击/印章音效。
- **代码亮点**:
  - 极具漫画表现力的纯 Canvas 矢量视觉与幽默叙事：从入职胸牌（「合同 138 亿年 / 工资：谢谢」）、卷宗式「宇宙备忘录」到失败/成功大印章（APROBADO / A RR. HH.）与底部燃烧引线倒计时（drawHUD），全由路径与几何体绘制完成，零图片包体。
  - 细节体贴且兼顾无障碍：主循环 frame() 做了 50ms dt 钳位，且全面响应系统 prefers-reduced-motion（reduce 标志会削弱屏幕震动、闪屏与多余抖动粒子），并针对移动端优先设计了大容错拖拽判定（如 r + 36 拾取半径）。
- **缺陷与风险**:
  - 无头桌面浏览器实测仅 42 FPS（虽设置了 dpr = Math.min(devicePixelRatio, 2.5)，但每帧全屏重绘加 2.5 倍上限在软渲染下负担偏高）；且缺少 visibilitychange 自动暂停机制，在 3–5 秒极速反应关卡中切屏极易直接扣命。
  - 全游戏仅支持西班牙语文本且依赖 Google Fonts 外链（Bungee / Courier Prime）；代码中残留了 window.claude.hot 开发期热重载钩子（723–725 行）。

**2. 试玩评测**
- **运行与性能**: 本地实测稳定运行，无任何控制台报错、页面错误或 404（状态 playable），帧率 42 FPS；1280×720 桌面画布非空白率 100%，像素变化率 37.51%，试玩截图成功从标题工牌推进至第 1 关实际游玩画面。
- **画面与 HUD**: 01_initial.png 居中的竖屏星空舞台展示黄白粗描边「BECARIO DEL UNIVERSO」标题、随微风摆动的工牌（地球笑脸头像）与圆润的黄色「TOCA PARA FICHAR」打卡按钮，四周为深空暗蓝留白；02_active.png 进入「TAREA 01 · ¡CUENTA LAS LUNAS!」，紫色气态巨行星带笑脸居中，四颗卫星沿同心轨道运转，下方是三枚大尺寸黄色数字按钮（4 / 5 / 6），顶部展示 4 颗地球生命图标与关数，底部为燃烧火星的波浪引线进度条，视觉对比强烈、字号饱满。
- **玩法与手感**: 节奏明快、洗脑循环曲随关卡 root 音调变调拉满紧迫感，13 个微游戏涵盖点击、长按、拖拽、抛投、反向克制与心算，40 关晋升「老板」的目标清晰；不足之处在于桌面横屏游玩时两侧留白过大，且缺少多语言切换导致非西语玩家需要猜图理解部分文字类任务（如申请表/反话按钮）。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 添加 visibilitychange 页面失焦自动暂停弹窗与恢复倒计时，同时清理生产代码中的 window.claude.hot 开发钩子并将 DPR 上限稳妥降至 2。
  - 为 13 个微游戏补全简短直观的图示动作引导（如手指点击/拖拽/禁止动画 Icon）及英/中双语切换开关，彻底消除西语门槛。
- **P1 中期玩法深度与内容扩展**:
  - 针对桌面宽屏适配两侧辅助视觉边框（如显示「宇宙办公桌/待办便签」装饰与当前职级进度条），并加入键盘快捷映射（1/2/3 与空格对应多选和点击任务）。
  - 增加微游戏图鉴练习模式与 Boss 级高难混合微任务（每 10 关一场加长多阶段考核），延长单局爽感曲线。
- **P2 长期架构与生态演进**:
  - 引入主题皮肤包与每日随机种子挑战榜（Daily Shift），支持玩家自定义任务指令与分享搞笑评估报告图（INFORME DE EVALUACIÓN）。
  - 基于统一的 GAMES 生命周期接口开放社区微游戏扩展规范，持续扩充宇宙实习生荒诞工单库。

---

<a id="game-starship-dogfight"></a>
### Starship Dogfight (`starship-dogfight`)

- **分类**: shooter, arcade | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL2, Rapier Physics (WASM), glTF / GLB, EffectComposer
- **四维评分**: 综合 **6.5/10**（玩法 7 · 视听 7.5 · 手感 6.5 · 代码 6）
- **实测遥测**: FPS=61, 像素变化=96.7%, Console Errors=0, Local 404=0
- **静态规模**: 23 文件, 31788.8 KB, 4,150 行
- **一句话总评**: Rapier 物理与后处理炫酷的 3D 太空缠斗，但高面数与巨型贴图拖累帧率。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/starship-dogfight/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/starship-dogfight/02_active.png)

**1. 代码评审**
- **架构与实现**: 基于 Vite 打包的 23 文件工程（总资源体积高达 32.55MB），主逻辑封装于 assets/index-Du9ZjQKi.js（2.8MB），集成 Three.js + Rapier3D WASM 刚体物理引擎（cg.World）与 GLTFLoader（加载 hero.glb、gunship.glb、asteroid.glb 三个约 2.6–2.9MB 的未压缩模型，外加单张 15.3MB 的 nebula-backdrop.png 及 10 个 MP3 音效）。渲染管线（$0）串联 RenderPass、UnrealBloomPass、OutputPass 与自定义 z0 后处理着色器（实现加速径向模糊 uBoost、径向色差、色彩分级、暗角及胶片颗粒），并在主循环中通过 Math.min(this.clock.getDelta(), 0.05) 钳制时间步长且支持命中顿帧（hitStop）。代码还预埋了多人联网入口（startMulti）与 ?sim=N 战斗大逃杀压测工具（benchStress）。
- **代码亮点**:
  - 后处理与视听氛围构建出色：加速时触发径向动态模糊与色差，命中带 hitStop 顿帧反馈，并配合预判提前量圆环（setLead）与屏幕边缘/世界目标锁定框（updateMpMarkers）增强太空缠斗临场感。
  - 物理与波次结构完整：结合 Rapier WASM 碰撞体进行小行星带规避、护盾受击脉冲（pulseShield）、每波 4+2n 敌机与每 5 波一次的 Dreadnought 巨舰 Boss 战，以及可补充的追踪导弹与雷达扫描。
  - 内置性能诊断数据面板（diagnostics()），实时统计 FPS、Draw Calls、三角面数、几何体/纹理数量及 Rapier 刚体总数，便于开发阶段定位瓶颈。
- **缺陷与风险**:
  - 资源体量严重超标（32.55MB）：nebula-backdrop.png 单张高达 15.3MB 未做压缩或 KTX2/WebP 转换，三大 GLB 模型均未使用 Draco/Meshopt 压缩，静态抓取阶段还出现了 7 次 /assets/assets/ 双前缀路径 404（靠运行时兜底才未报错）。
  - 渲染性能退化明显：实机 Wave 1 场景中三角面高达 1110k tris 且同时活跃 189 个物理刚体，叠加全分辨率 UnrealBloomPass 与自定义 6 次采样径向模糊着色器，导致帧率从标题页 54–60 FPS 直接跌至 36 FPS。
  - 工程收尾不够干净：默认界面顶部长期暴露技术调试栏（FPS/draws/tris/bodies），缺乏正式发布开关；静态分析与代码检查未见完整资源 dispose 释放机制、切后台自动暂停及移动端触控适配。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器可正常启动并进入战斗，标题页约 54–61 FPS，但进入第一波实战后帧率明显跌落至 36 FPS（1110k tris、47 draws、189 bodies）；像素变化率 96.7%，Console Error、Page Error 与本地 404 均为 0。
- **画面与 HUD**: 01_initial.png 展示深空紫色星云与巨型环状行星背景，正中半透明太空巡洋战机与粗体科幻“STARSHIP DOGFIGHT / ARENA”标题极具视觉冲击力，按钮下清晰列出键鼠操作提示。02_active.png 进入 Wave 1 后，双引擎亮蓝喷射尾焰搭配屏幕泛光十分拉风，左下角护盾/船体/加速条及 6 发橙色导弹槽、右上角波次与敌机数、左上角分数倍率及右下角立体敌我雷达均布局规整、色彩区分鲜明；但顶部常驻灰色“36 FPS · 47 draws · 1110k tris”调试栏破坏了沉浸感，且部分高模小行星近景出现偏暗的高光噪块。
- **玩法与手感**: “激光压制 + 锁定导弹爆破 + Boost 冲刺拉扯 + 每 5 波 Boss”节奏紧凑，小行星带提供了天然掩体与碰撞风险。但实战跌至 36 FPS 后高速转向瞄准的跟手度会受影响，纯键鼠控制亦限制了移动设备游玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即压缩并优化资产体积：将 15.3MB nebula-backdrop.png 转换为低分辨率/程序化天空盒或 WebP（<500KB），并对 hero.glb/gunship.glb/asteroid.glb 实施网格减面与 Draco 压缩，将百万三角面压降至 150k–250k 以稳住 60 FPS。
  - 修复 Vite 构建配置中的双重 /assets/assets/ 引用路径隐患，默认隐藏顶部性能调试栏（改为 ?debug=1 开启），并增加 visibilitychange 失焦自动暂停。
- **P1 中期玩法深度与内容扩展**:
  - 为小行星带引入 InstancedMesh 与多级 LOD，在未开启 Boost 时跳过自定义着色器的 6 次径向模糊循环（当前已做分支但可进一步合并后处理 Pass 降低带宽消耗）。
  - 增加自动锁敌辅助微调、机炮过热/不同主武器切换以及清晰的静音按钮，优化连续缠斗的手感与耐玩度。
- **P2 长期架构与生态演进**:
  - 正式上线代码中已预埋的 startMulti 多人空战与大逃杀缩圈模式（setZoneWarn），接入托管 WebSocket 房间服务并完善战机涂装解锁成长线。
  - 增加触屏双摇杆 + 自动吸瞄适配，拓宽移动端与平板玩家群体。

---

<a id="game-boring-game-sf-bay-transit"></a>
### Boring Game (`boring-game-sf-bay-transit`)

- **分类**: 策略, 城市基建 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Web Workers, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=60, 像素变化=97.44%, Console Errors=0, Local 404=0
- **静态规模**: 27 文件, 4294.8 KB, 6,003 行 (含压缩/打包 JS)
- **一句话总评**: 真实地理数据驱动体素旧金山轨交规划，多线程建网与策略深度俱佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/boring-game-sf-bay-transit/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/boring-game-sf-bay-transit/02_active.png)

**1. 代码评审**
- **架构与实现**: 多文件工程共 27 个文件、4,397,896 字节（约 4.29 MB）、6,003 行（已压缩打包）。应用由主逻辑 assets/index-CvIRN1Gy.js（1.22 MB）、UI 面板 assets/hud-B31TT-xc.js（30.8 KB）、独立网格工作线程 assets/mesher.worker-Ggw2HBnT.js（8.7 KB）以及 23 个基于真实测绘的 bayvox-world v1 二进制数据文件（data/manifest.json 采用 EPSG:32610 投影，1m 体素精度与 32 格分块）组成，涵括全局远景地形（1.75 MB）、铁路路网与 The Portal 站区 DEM 及矢量瓦片。渲染基于 Three.js WebGL，配合 Web Audio 音效与静音开关。
- **代码亮点**:
  - Web Worker 异步网格化管线表现优异：将繁重的体素地形与建筑切片三角化计算拆分至 mesher.worker-Ggw2HBnT.js 后台线程，配合 41 处显式 dispose 资源释放与页面不可见暂停（visibilitychange），保证大规模湾区城市场景加载后主线程不卡顿。
  - 真实测绘数据与模拟模型紧密融合：基于 USGS 3DEP/NOAA 高程与 OpenStreetMap/Overture Maps 矢量打包定制二进制格式，并实现 pointerlockerror 捕获、触摸支持与可折叠调试 UI 样式体系。
- **缺陷与风险**:
  - 缺少持久化进度保存：静态检测显示 hasLocalStorage 为 false，玩家完成的任务路线、政策改革组合与成绩无法跨刷新保存。
  - 静态代码指标中未识别出明确的 dt 截断、DPR 上限限制与 resize 监听（isMinified 为 true，存在高分屏或切屏状态下的潜在缩放/帧步长风险）；另外首屏需拉取数 MB 二进制地理包，弱网环境下首加载耗时偏长。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 playable，Canvas 1280×720 全屏渲染稳定在满帧 60 FPS，nonBlankPct 为 100%，点击「Play The Portal」进入任务后像素变化率 pixelDiffPct 达 97.44%。23 个运行时地理二进制资产全部成功加载，0 Console Error、0 Page Error、0 本地 404。
- **画面与 HUD**: 01_initial.png 布局专业且极富编辑排版美感：左侧深海蓝任务栏清晰列出 4 个主线剧本（The Portal、Googleplex spur、Dumbarton to Meta、Silicon branch）及 Free build，右侧展示真实旧金山湾区矢量底图与「Which line is worth it?」经济效益对比表；02_active.png 进入 3D 体素旧金山南区与金融中心，高楼群、街区肌理、海湾大桥桥墩与红/蓝/橙色轨交线辨识度极高，左侧弹出白底「The Portal」任务简报卡片（标注官方 68.4 亿美元方案与波兰基建成本基准），信息层级与文字对比度堪称标杆。
- **玩法与手感**: 将盾构机选型、线路规划、站点周边住宅区划改革与控制成本/工期（控制在波兰基准的 2 倍以内）结合，兼具硬核基建模拟趣味与现实讽刺幽默。桌面端键鼠镜头与 UI 响应极其跟手，但密集的表格数据与英文专业术语在中小屏手机上阅读门槛较高。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 接入 localStorage 保存已通关关卡、最佳造价/工期倍率与自定义线路蓝图，并在标题页展示各任务个人最好成绩。
  - 核查并补全 DPR 上限钳位（如限制不超过 2）、窗口 resize 自适应及主循环最大 dt 截断，降低高分辨率屏幕与切屏恢复时的卡顿风险。
- **P1 中期玩法深度与内容扩展**:
  - 针对窄屏与触控设备优化任务对比表与盾构施工面板的折叠交互，补充简明图例与关键基建改革术语（如环境审批/站城一体）的悬浮解释。
  - 对体素远景地形数据增加渐进式压缩（如 gzip/brotli 预压缩或分片按需流式下载），压缩首包近 4.3 MB 的传输体积。
- **P2 长期架构与生态演进**:
  - 开放完整湾区多阶段沙盒扩展包（如跨海湾第二通道、机场捷运延伸）或支持导入其他城市 OpenStreetMap 切片的通用「盾构基建基准编辑器」。

---

<a id="game-office-smash"></a>
### 怒砸办公室 (`office-smash`)

- **分类**: puzzle, action | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Web Audio API
- **四维评分**: 综合 **6/10**（玩法 6.5 · 视听 6 · 手感 6 · 代码 6）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=10
- **静态规模**: 22 文件, 784.7 KB, 1,663 行
- **一句话总评**: 单文件Three.js解压砸物爽游，音效反馈足但本地因依赖路径404未渲染。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/office-smash/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/office-smash/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目共22个文件（约803.5 KB、1,663行），核心逻辑收敛于75行index.html与257行、32.3 KB的未混淆ES模块game.js中，并附带voice/index.json及v00–v07.mp3中文配音。渲染管线基于Three.js WebGLRenderer（开启PCFSoftShadowMap与2048x2048阴影贴图），经EffectComposer串联RenderPass、UnrealBloomPass与OutputPass；场景以基础几何体程序化拼装5个办公房间（ROOMS）及20类可破坏物件（THINGS），利用SMAX=900的InstancedMesh（shardM）和PMAX=1500的Points（pPoints）驱动碎片与尘埃粒子，音频由Web Audio API动态压缩器与材料映射sfx函数实时合成。
- **代码亮点**:
  - 销毁手感链路完整：hit()结合短时命中顿帧（stop）、屏幕震动（shake）、球棒挥击（bat）、闪光环（flash）与按材质区分的Web Audio合成音效（glass/wood/metal/water等），配合连砸倍率与RAGE_HITS=18的暴走范围波及，爽感节奏明确。
  - 破坏依赖与资源约束清晰：通过blocked()强制先砸完桌面（desk）与置物架（shelf）上的物品才允许砸毁主体家具，并内置window.__smash自动化调试与代打接口，代码紧凑易读。
- **缺陷与风险**:
  - 模块路径可移植性问题：index.html中的importmap指向../vendor/three/build/three.module.js，本地镜像将vendor存于__origin__/everyday-game/vendor/下却未重写映射，导致浏览器请求/games/vendor/...全部404并引发game.js动态加载失败。
  - GPU资源释放与判定精度不足：newRoom()每次调用THINGS[kind].make()重建几何体与材质，而clearRoom()仅执行scene.remove(t.g)，game.js自身未调用dispose()（静态统计的18处dispose来自vendor后处理库），长局存在显存累积风险；strike()采用ray.ray.distanceToPoint()球面阈值判定而非包围盒射线检测，且pGeo属性每帧无条件置needsUpdate=true，缺少visibilitychange后台暂停。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩虽记录FPS为63、nonBlankPct达100%，但实际状态为playable_with_warnings且核心游戏未启动：canvasCount为0、pixelDiffPct为0%，页面捕获10条/games/vendor/three/...的404网络错误及1条Failed to fetch dynamically imported module: .../game.js的Page Error，initialTextSnippet仅含“‹ 游戏厅”。
- **画面与 HUD**: 实测01_initial.png与02_active.png完全一致，仅呈现深青灰渐变背景与左上角“‹ 游戏厅”返回胶囊按钮，Three.js画布与游戏内#hud/#screen均未渲染。结合源码可知，游戏设计为竖屏比例（Math.min(innerWidth, H * 0.62)）搭配顶部三栏损失/目标/连砸数据卡及时间/怒气双进度条，但本次本地环境未能实际呈现。
- **玩法与手感**: 由于本地运行时脚本加载中断，实际游玩交互无法在无头浏览器中触发。基于game.js机制分析，支持pointerdown点砸与pointermove长按横扫一路破坏，拥有工位、茶水间、会议室、财务室、老板办公室5张循环房间与暴走清屏节奏，适合移动端单指划屏，但缺少音量按钮UI（仅键盘KeyM静音）。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复index.html中importmap路径以适配独立托管目录（将../vendor/改为相对当前包或打包内置），并补充页面可见性暂停（visibilitychange）与移动端静音按钮。
  - 改造THINGS构造与clearRoom()流程，缓存共享Geometry/Material或对销毁组递归调用dispose()，同时将pGeo的needsUpdate改为仅在存在活跃粒子时更新。
- **P1 中期玩法深度与内容扩展**:
  - 将strike()的点线距离判定升级为基于Box3或精确碰撞体的射线检测，防止前后景物件误触；为多HP大件（如保险柜、老板椅）增加裂纹反馈与阶段掉落。
  - 扩展道具种类与随机事件（如保安提前巡逻警报、金条宝箱连击奖励），丰富5间办公室循环后的中后期变数。
- **P2 长期架构与生态演进**:
  - 将everyday-game系列共用的Three.js后处理、Web Audio合成器与语音播放器抽离为公共SDK包，消除多游戏重复代码。
  - 引入每日限定办公室挑战榜与自定义房间摆设UGC玩法，增强社区分享与复玩粘性。

---

<a id="game-crash-quota"></a>
### Crash Quota (`crash-quota`)

- **分类**: racing, action | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: WebGL2, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 9 · 视听 8.5 · 手感 9 · 代码 9.5）
- **实测遥测**: FPS=62, 像素变化=97.28%, Console Errors=0, Local 404=0
- **静态规模**: 26 文件, 887.4 KB, 22,947 行
- **一句话总评**: 零外部依赖自研 WebGL2 渲染与实车形变物理，工程与手感均达全批顶尖水准。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crash-quota/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/crash-quota/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 26 个纯原生 JS 文件（908.7 KB、22947 行未混淆代码），无任何第三方框架依赖。包含 2042 行自研 WebGL2 渲染器（src/engine/renderer.js）、跨站放样车体变形（src/art/car-art.js）、SAT 分离轴碰撞与半街机物理（src/game/vehicle.js）、曲率预计算驱动的狂暴 AI（src/game/ai.js）、40 个独立状态机假人（src/game/dummies.js）、固定 60 Hz 步长规则中枢（src/game/game.js）及 1483 行纯合成器音效与动态音乐系统（src/sys/audio.js）。
- **代码亮点**:
  - 教科书级零 GC 渲染与内存管理：renderer.js 使用预分配池化 Float32Array（ITEM_FLOATS = 28）收集绘制指令，支持 3 档阴影、动态分辨率（0.5–1.0）、贴花与软粒子，并完整实现 WebGL 上下文丢失重建。
  - 玩法机制与形变工程深度融合：car-art.js 以 K=13 环点水密放样实现不开裂的实时车身碰撞凹陷（deformCarMesh）；audio.js 驱动 A 混合利底亚调式（142/156 BPM）自适应变奏与 35 种经响度配平的硬软限幅 SFX；支持键盘、触控及标准手柄即插即用。
- **缺陷与风险**:
  - 资源销毁钩子覆盖尚简：静态分析显示 disposeCount 仅 3（虽然世界几何常驻且稳态零分配，但若未来扩充多张地图切换仍需补全批量 Mesh/Texture 清理）。
  - 演示局规模有限：当前仅提供 Bashwell Proving Ground 单张试验场及 60 秒班次倒计时框架，耐玩深度受制于 Demo 篇幅。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，1280×720 下以 62 FPS 满帧运行，0 Console Error、0 Page Error、0 404，nonBlankPct 100%。点击「START SHIFT」后迅速转入赛场倒计时，pixelDiffPct 高达 97.28%。
- **画面与 HUD**: 01_initial.png 呈现极其吸睛的黑黄工业碰撞试验警示牌主菜单，将 3 种胜利路线（跑完 3 圈 / 报废 5 辆失控原型车 / 撞飞 40 个假人）与键鼠/触控切换、独立音效音乐开关清晰排布；02_active.png 显示倒计时「2」后方的蓝色皮卡（MULE），试验场厂房、风力发电机、远处热气球、跳台与红白黑黄护栏构成明亮爽朗的平面着色低多边形世界，阴影锐利，顶部 01:00.0 班次钟、右上目标与 5 台敌车状态格（03/07/11/19/23）、左下时速/氮气/车损条与右下精密小地图极其易读。
- **玩法与手感**: 借鉴《Carmageddon》的三选一通关与「撞击加时」循环节奏极佳：无论是按路线刷圈、与 5 台性格各异（追猎/巡航/堵截/逆行对撞）的原型车硬碰硬，还是追撞会尖叫闪避的 40 个假人，均伴有极爽的连击倍率、车身变形、飞溅粒子与减时修复/复位策略权衡；3 台特色座驾（HORNET/BRUISER/MULE）手感差异鲜明。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在现有胜利结算或标题菜单加入「自由破坏 / 无尽加时」模式开关，解除 60 秒 Demo 时限限制以释放耐玩度。
  - 为车库选车界面增加更直观的实车 3D 转台预览与各车型冲撞质量/装甲数据条对比。
- **P1 中期玩法深度与内容扩展**:
  - 复用现有模块化工业构件管线扩充 2–3 张新试验场地图（如港口集装箱区、泥地越野场或立体立交桥），配合不同地形摩擦参数。
  - 深化局部损伤系统，例如引擎冒黑烟减速、轮胎爆胎漂移或撞掉车门零件飞散。
- **P2 长期架构与生态演进**:
  - 基于确定性种子（seed + fixed 60 Hz step）开发本地分屏或 WebRTC 联机拆车竞技场。
  - 加入多班次职业晋升体系与自定义实验车辆涂装/撞击保险杠改装系统。

---

<a id="game-night-market-ring"></a>
### 夜市套圈 (`night-market-ring`)

- **分类**: puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **6.5/10**（玩法 7 · 视听 6.5 · 手感 6.5 · 代码 6.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=10
- **静态规模**: 22 文件, 793.1 KB, 1,662 行
- **一句话总评**: 物理感与烟火气兼备的夜市套圈小品，受限于本地模块路径错误暂未渲染。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/night-market-ring/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/night-market-ring/02_active.png)

**1. 代码评审**
- **架构与实现**: 全游戏22个文件（约812 KB、1,662行），包含74行index.html、257行29.7 KB的game.js与voice/v00–v07.mp3语音。基于Three.js搭配高强度UnrealBloomPass（0.55）烘托夜市彩灯串与高价值金条/加圈卡辉光；摊位红白条纹布与“套圈 10 元 12 个”招牌由CanvasTexture现场绘制，MAKE表用基础体组合出小黄鸭、香皂、大鹅、电饭煲、金条、电瓶车等11种立式奖品，利用22个复用的TorusGeometry圈池与600粒子Points实现抛掷、弹开及彩纸庆贺特效。
- **代码亮点**:
  - 夜市生态与博弈趣味还原度高：奖品按4排纵深排布，引入随距离增大的风偏（landPoint）、正态分布落点散布（gauss()）、随机漫步大鹅（walk）、左右滑动金条（slide）及老板“脚滑”瞬移防中机制（dodge），策略与节目效果俱佳。
  - 瞄准反馈直观克制：按住上拖时动态绘制12点抛物线轨迹（dots）与地面落点环（aimRing），当预期无风落点命中底座容差时变绿提示，兼顾手机端直觉与不确定性乐趣。
- **缺陷与风险**:
  - 本地镜像importmap指向../vendor/three/引发404，导致game.js模块拉取失败无法渲染；resolve()仅采用XZ平面圆距（d < RING_R - p.r * 0.92）并命中即break，缺乏3D高度套颈或倾斜碰撞物理，且aimRing绿环未反映高波次风偏与高斯离散风险。
  - updateParticles()每帧无论粒子是否存活均执行needsUpdate=true上传缓冲区，缺少visibilitychange页面切出暂停处理。

**2. 试玩评测**
- **运行与性能**: 本地试玩FPS为63、nonBlankPct为100%，状态标记为playable_with_warnings，但实际canvasCount为0、pixelDiffPct为0%；控制台出现/games/vendor/three/...的10次404报错与1次game.js动态导入Page Error，游戏逻辑未执行。
- **画面与 HUD**: 01_initial.png与02_active.png截图中仅可见深色夜空背景（#0d0f1a）和左上角“‹ 游戏厅”返回按钮，未渲染3D摊位、灯泡串与底部手持圆环。由代码推断，HUD设计包含“套到的金额/剩余的圈/连中数”顶部三栏及风向箭头进度条，信息密度适中。
- **玩法与手感**: 受本地404报错影响未能实机操作，但从输入逻辑（setAim将拖拽位移映射为X轴偏角与Z轴投距）判断，按住上拖瞄准、松手抛出的操作极其贴合移动端竖屏单手体验；连中2个送1圈及清大半摊位补货再送4圈的正反馈机制能够有效延长单局心流。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修正index.html中importmap路径使其正确指向本地打包的three模块，恢复WebGL渲染与完整试玩流程。
  - 优化updateParticles()为脏标记按需上传GPU缓冲，并为aimRing增加代表高斯散射范围的半透明虚线圈以提升瞄准公平感。
- **P1 中期玩法深度与内容扩展**:
  - 升级resolve()碰撞判定为简化3D圆环-圆柱/胶囊交叉检测，体现大鹅晃头、酒瓶细颈等不同受击手感与真实卡圈翻倒动画。
  - 拓展多主题摊位（如盲盒区、活物区、复古家电区）及可购买的特技圈（磁力圈、重型防风圈）。
- **P2 长期架构与生态演进**:
  - 整合夜市嘉年华合集入口，与同系列作品共享金币经济与战利品陈列柜（奖品图鉴收藏系统）。
  - 加入好友同摊轮流套圈对战或实时弹幕围观排行榜功能。

---

<a id="game-apex-lap-blender"></a>
### Apex Lap: Blender Edition (`apex-lap-blender`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7.5 · 手感 7 · 代码 7.5）
- **实测遥测**: FPS=55, 像素变化=0.78%, Console Errors=0, Local 404=0
- **静态规模**: 6 文件, 1368.9 KB, 4,572 行
- **一句话总评**: Blender glTF 建模与云天着色器拉满视觉表现，可惜零音频且物理步长未固定。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/apex-lap-blender/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/apex-lap-blender/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 6 个文件（约 1.37 MB、4572 行未混淆 Vite 打包产物），核心由 index-D1D0e3Lk.js 驱动并通过 GLTFLoader（sd()）异步载入 Blender MCP 导出的 car.glb、pieces.glb 与 scenery.glb。渲染端自研物理大气与 Beer-powder 体积感云层着色器（含 Henyey-Greenstein 银边散射），配合 PMREMGenerator 烘焙天空环境反射、InstancedMesh（Dm/Om）批量铺设赛道构件与植被，以及 4 档自适应性能降级控制器（bp/_p）。
- **代码亮点**:
  - 资产管线与细节还原出色：Gm() 精细绑定了 glTF 车辆的四个独立车轮（wheel_fl/fr/rl/rr）、转向角度、车身侧倾/点头阻尼（o.rotation.z/x）、刹车尾灯自发光（car_tail）及氮气喷焰（Hm），并提供半透明幽灵车。
  - 自研渲染质量调度务实：Op() 依据显卡信息与滑动帧时窗口（bp）在 2×DPR+阴影到 0.5×DPR 无阴影四档间平滑降级，保障中低端设备运行流畅度。
- **缺陷与风险**:
  - 音频系统完全缺席：hasAudioApi 为 false，无发动机声浪、轮胎抓地摩擦、碰撞或起跑倒计时音效，极大削弱了竞速临场感。
  - 主循环物理未做固定步长与时间增量限幅：sh() 的帧函数 _(e) 直接将无上限的 (e - g) / 1000 传入物理步进（hasDeltaClamp: false、hasFixedTimestep: false），切屏或掉帧时易造成车辆冲出赛道；同时缺少 visibilitychange 自动暂停与 localStorage 最佳圈速持久化。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，1280×720 分辨率下稳态运行 55 FPS，画面非空白率 100%，Console Error、Page Error 与本地 404 均为 0（静态扫描的 assets/models/*.glb 404 已在运行时由根目录 models/*.glb 兜底加载）。两张截图均落于起跑倒计时阶段，pixelDiffPct 为 0.78%。
- **画面与 HUD**: 对比 01_initial.png 与 02_active.png，Tarn Hollow 赛道视觉水准突出：四台带白条纹与大尾翼的 Orvane GT9 赛车停在发车格，前方 TARN HOLLOW 龙门架与五盏红灯清晰，左侧彩色观众看台与赞助广告牌、右侧分层松阔叶林及远景云海层次分明；倒计时数字（1/2）居中醒目，左上角圈速名次面板、右上角 SVG 环形小地图、左下角键位提示与右下角时速/Boost 条排版干净易读。
- **玩法与手感**: 围绕 3 圈场地赛与「路面 216 km/h / 氮气 270 km/h、松开方回充」的节奏展开，支持 P 键切换演示自动驾驶及触控按钮（np 绑定 [data-control]），操控逻辑清晰；但因缺少声音反馈与碰撞震感，高速过弯和氮气开启的爽快度打了一定折扣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将主循环 _(e) 的可变 dt 改造为带最大步长限幅（如 0.05s）与 120 Hz 固定物理子步累加器，并增加 visibilitychange 自动暂停。
  - 接入 Web Audio API 合成基础发动机转速谐波、氮气喷射、路肩压线与发车倒计时提示音。
- **P1 中期玩法深度与内容扩展**:
  - 引入 localStorage 持久化存储各赛道最佳圈速与幽灵车回放轨迹，并丰富发车灯逐盏熄灭与赛后单圈分段对比。
  - 补充碰撞火花/烟尘粒子特效，并在触屏端将左下角键盘提示自动折叠为移动端触控面板。
- **P2 长期架构与生态演进**:
  - 利用现有 Blender MCP + glTF 模块化构件管线（pieces.glb/scenery.glb）构建多主题赛道编辑器或社区赛道 JSON 分享。
  - 扩展多档调校车辆参数与异步鬼车排行榜对战。

---

<a id="game-apex-lap"></a>
### Apex Lap (`apex-lap`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL
- **四维评分**: 综合 **7/10**（玩法 7.5 · 视听 6.5 · 手感 7.5 · 代码 8）
- **实测遥测**: FPS=52, 像素变化=2.44%, Console Errors=0, Local 404=0
- **静态规模**: 3 文件, 589.6 KB, 4,279 行
- **一句话总评**: 纯代码构建 120Hz 固定步长与曲率寻路 AI 的扎实原型，但缺音效且造型偏简陋。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/apex-lap/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/apex-lap/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目仅 3 个文件（约 589.6 KB、4279 行，内联 Three.js r187，isMinified: false），无任何外部纹理或模型依赖。核心赛道由 12 控制点的向心 Catmull-Rom 样条（ku/Eu，每段 96 采样点并计算曲率 Du）程序化生成；物理采用 120 Hz 固定步长累加器（Jl = 1/120、Ql、上限 Xl = 1），结合下压力抓地力（au）、速度敏感转向（cu）、胶囊脊柱车体碰撞（mu/yu/bu）及曲率反向扫描制动表的 AI 车手系统（Ru/Ku）。
- **代码亮点**:
  - 仿真内核严谨可靠：120 Hz 固定步长与状态插值（Hf）消除了帧率波动对轮胎抓地力与过弯极限的影响，AI 基于路径曲率预计算极速与刹车距离并支持动态避让超车（Vu/Hu）。
  - 纯程序化资源与自适应降级精简高效：利用 DataTexture 噪点贴图生成沥青、草地与红白路肩，配合 3 档像素比/阴影降级（Xf/ep）、移动端触控面板（Yf/Jf）和动态镜头 FOV 缩放（ef）。
- **缺陷与风险**:
  - 无音效与本地存档：hasAudioApi 与 hasLocalStorage 均为 false，既缺乏引擎/碰撞听觉反馈，历史最佳圈速和幽灵车数据也会在刷新页面后丢失。
  - 生命周期与视觉打磨不足：缺少 visibilitychange 自动暂停（切出标签页回来会一次追赶最多 1 秒物理步进）；程序化挤出车体（Vd/Kd）与锥形树林在表现力上明显逊于同题的 Blender 版。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，1280×720 下运行稳定在 52 FPS，0 Console Error、0 Page Error 与 0 404。试玩工具成功点击「START RACE ENTER」按钮，画面由发车待命切入倒计时状态，nonBlankPct 96.58%，pixelDiffPct 为 2.44%。
- **画面与 HUD**: 对比 01_initial.png 与 02_active.png，Twelve Stones Ring 赛道采用明亮日光低多边形风格，四台红/蓝/青/橙 Corvid Mk.3 方块轮廓赛车停在黑白色格子旗龙门架前，远处群山与锥形针叶林清晰。斜切平行四边形 HUD 富有动感，左上角同时展示名次、圈数与 4 名车手实时排位表，右上 SVG 赛道图与右下时速/氮气条可读性优良；02_active.png 中倒计时大字「2」弹出且橙色发车按钮隐藏。
- **玩法与手感**: 核心机制为三圈场地竞速与松开即充氮气加速（消耗速率 1/3 秒^-1、回充 1/10 秒^-1），冲出路面后速度会被严格限制在 72 km/h（Yl(20)）。120 Hz 物理配合键盘与触屏虚拟踏板让转向和追逐响应灵敏，T 键可一键切入 Demo 托管，但无声驾驶削弱了速度紧迫感。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 基于 Web Audio API 补齐三缸/四缸合成引擎音、路肩震动噪点、氮气音与起跑提示音。
  - 补充 visibilitychange 失焦自动暂停，并在离开页面后保存本地最佳单圈（localStorage）及幽灵车轨迹。
- **P1 中期玩法深度与内容扩展**:
  - 丰富车辆几何细节（独立驾驶舱玻璃贴图、制动卡钳与轮胎胎纹旋转）以及碰撞粒子火花。
  - 增加赛道选择器（不同弯道组合预设）与单人纯计时刷圈模式（关闭 AI 干扰）。
- **P2 长期架构与生态演进**:
  - 利用现有的 12 控制点样条生成器（ku）开放玩家可视化赛道编辑与 URL 参数分享（UGC）。
  - 引入在线异步幽灵车排行榜，结合 120 Hz 确定性物理实现回放验证。

---

<a id="game-spillway-run"></a>
### Spillway Run (`spillway-run`)

- **分类**: puzzle, 迷你高尔夫, 物理益智 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: SVG, Web Audio API, Vanilla JS
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=39, 像素变化=0.96%, Console Errors=0, Local 404=0
- **静态规模**: 2 文件, 304.1 KB, 906 行
- **一句话总评**: 工业蓝图美学与 SVG 矢量质感堪称惊艳，可切换施工图纸叠加层颇具巧思。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/spillway-run/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/spillway-run/02_active.png)

**1. 代码评审**
- **架构与实现**: 以 2 个未混淆文件构建（index.html 286.2KB / 906 行内嵌 Barlow Condensed 字体声明、复杂分层 SVG 球场与完整物理脚本；my-hole.svg 17.9KB 为对照蓝图）。渲染完全基于 DOM SVG（viewBox="0 0 1000 555"），物理采用固定步长累加器（frame 中对 elapsed 做 0.12s 钳位并驱动固定 step 迭代），包含双遍线段墙体碰撞求解（bank）、圆形弹簧保险杠（springs）、周期性液压吊桥（updateBridge 的 smoothstep 运动与 matrix 透视投影）、加速传送带（onBelt）及 SVG 粒子池（splash/ripple）。指针瞄准通过 world.getScreenCTM().inverse() 实现跨分辨率坐标映射。
- **代码亮点**:
  - 独创「设计蓝图实时叠加（Blueprint Overlay，O 键切换 setOverlay）」功能，将 SVG 图纸层（#planLayer / #raisedPlan）与球场机关一一对齐，兼具交互式说明书与工程美学展示价值。
  - 细节打磨扎实：Web Audio tone() 在 osc.onended 回调中主动断开节点防泄漏，监听 lostpointercapture 与 visibilitychange 自动取消误触瞄准，并尊重 prefers-reduced-motion 减少动画刺激。
- **缺陷与风险**:
  - 重度依赖 DOM SVG 滤镜（如 feTurbulence #papergrain）与大量波浪 <use> 节点，且每帧更新 SVG transform/d 属性，导致本地无头浏览器实测帧率降至 39 FPS，复杂设备下存在 SVG 栅格化开销瓶颈。
  - 资源清单记录 1 处静态引用 404（%23n），虽然未影响本地实际运行，但需清理无效锚点引用；同时声音默认关闭（sound=false），部分玩家可能错过碰撞、传送带加速与入水音效反馈。

**2. 试玩评测**
- **运行与性能**: 本地实测帧率 39 FPS（19 个 SVG 节点，非空白率 100%），Console/Page Error 与本地 404 均为 0。实测交互触发一次击球（STROKES 由 00 变为 01，球体移至左上弯道）及 Restart，pixelDiffPct 为 0.96%。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均展现出极高水准的「PUTTWORKS MINI GOLF ARCADE」工业水利站视觉风格：深邃水绿色图纸底纹配以管道阀门、涡轮风扇、条纹传送带与立体水池剖面；顶部记分卡（STROKES / PAR 04 / BEST）、右侧「CADDIE NOTES / ROUTE GUIDE」撕页便签详尽图解高风险泄洪道与稳健绕行路线，底部状态条实时显示吊桥周期（BRIDGE • DOWN），字体对比度与排版秩序堪称教科书级。
- **玩法与手感**: 单洞 Par 4 的双路线博弈清晰有趣：走加速带抢过限时开启的吊桥（RISK）或沿上部安全通道借弹簧星形挡板反弹绕行（SAFE）。拉杆蓄力线、球杆退避动画与力道百分比指示手感细腻，但全作仅包含 1 个球洞，耐玩度受限。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 优化 SVG 渲染性能：将静态波浪纹理、背景网格与 papergrain 噪点合并预渲染为离屏位图或精简滤镜区域，力争将帧率从 39 FPS 提升至稳定 60 FPS。
  - 修复打包脚本残留的 %23n 无效资源引用，并在首次击球时引导或默认在交互后安全解锁音频提示。
- **P1 中期玩法深度与内容扩展**:
  - 将当前单洞扩展为「WATERWORKS 主题 3–5 洞系列赛」（如水闸、虹吸管、分流堰等新机关），延续蓝图叠加机制。
  - 为桌面端增加「预测第一段反弹辅助线（微弱虚线）」开关与更明显的吊桥倒计时蜂鸣/视觉闪烁预警。
- **P2 长期架构与生态演进**:
  - 抽象 SVG 球场几何配置（land/walls/belt/bridge JSON 化），允许玩家基于同一套物理内核与蓝图风格创作并分享自定义迷你高尔夫球洞。

---

<a id="game-highline"></a>
### HIGHLINE — A Rooftop Run at Golden Hour (`highline`)

- **分类**: action | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, GLSL, glTF / Draco, HDRI, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=44, 像素变化=97.69%, Console Errors=0, Local 404=0
- **静态规模**: 125 文件, 30708.0 KB, 67,677 行
- **一句话总评**: 工程与手感俱佳的第一人称 3D 跑酷标杆，黄金时刻光影与 120Hz 物理表现突出。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/highline/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/highline/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 125 个文件（67,677 行，约 30.7 MB，未混淆 ES 模块架构），基于 Three.js r170 与 Draco WASM 解码器构建，模块划分高度清晰：main.js 负责启动预编译（R.renderer.compile）、config.js 集中管理 PHYS/MOVE/CAM 调参常量、physics.js 实现空间网格宽相碰撞（CELL=8 的 CollisionWorld 与单轴斜坡 addRamp）、player.js 维护 120Hz 固定步长（PHYS.fixedDt=1/120）跑酷状态机、renderer.js 注入自定义高度雾与黄金时刻后处理链、arms.js 使用独立叠加场景与双骨骼 IK 渲染第一人称手臂以彻底避免穿墙、audio.js 全程使用 Web Audio API 合成环境风声与动态配乐。
- **代码亮点**:
  - 移动与物理调校严谨：player.js 实现土狼时间（0.12s）、跳跃输入缓冲（0.12s）、可变按住跳高（jumpHoldTime: 0.2）、蹬墙跑、攀爬、翻越、斜坡滑铲加速与 GhostRunner/GhostRecorder 最佳成绩幽灵回放（持久化于 localStorage 的 highline.v1）。
  - 渲染管线极具质感：renderer.js 覆写 THREE.ShaderChunk.fog_fragment 实现指数高度雾（hb=0.042, ha=0.02）与太阳方向散射高光，串联 EffectComposer、UnrealBloomPass、OutputPass 与自定义 FinalShader（径向速度模糊+色散、速度线、冷暖调色与暗角），并在首帧前预编译着色器防卡顿。
  - 全流程程序化音频：AudioEngine 构建 DynamicsCompressor 主控总线、脉冲响应卷积混响（makeImpulse），将白/布朗噪声风声滤波器频率实时绑定玩家速度（this.wind.bp.frequency）。
- **缺陷与风险**:
  - 缺少标签页失焦自动暂停（visibilityPause=false）与快捷键静音开关（hasMuteToggle=false），切屏时计时与物理状态依赖 Pointer Lock 退出被动触发。
  - 桌面端 Pointer Lock 强依赖且完全无触控支持（hasTouchSupport=false）；30.7 MB 资源包（含 2K HDRI belfast_sunset_puresky_2k.hdr 与多套 PBR 贴图及 glTF）配合全屏 Bloom 与 8 采样径向模糊后处理，在无头软渲染下帧率降至 44 FPS。
  - 静态下载清单存在 11 条 src/assets/... 路径解析 404（实际运行时已被 104 个 rescuedAssets 兜底补齐，本地运行无 404）。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩状态为 playable，1280x720 分辨率下测得 44 FPS，像素变化率 pixelDiffPct 达 97.69%，Console Errors、Page Errors 与运行时 Local 404 均为 0。
- **画面与 HUD**: 01_initial.png 展示居中半透明暗色启动卡与橙色顶边装饰，键位徽章与 CLICK TO PLAY 提示清晰，背景可见夕阳屋顶剪影；02_active.png 中 2K HDRI 黄金时刻天空、PBR 混凝土屋面、外机模型（exterior_aircon_unit.glb）长投影及橙色跑酷引导线与光柱检查点层次分明，顶部居中计时器（0:01.34、CHECKPOINT 0 / 10）、右上角 FALLS 0 与底部 0 km/h 速度条可读性极佳。
- **玩法与手感**: 从起跑加速、滑铲、蹬墙跑到滑索抓握的节奏衔接紧凑，两条可选捷径与检查点分段计时（bestSplits）极大提升了速通重玩价值；因依赖鼠标锁定与 WASD/Space/Shift/C/E 组合键，仅适合桌面键鼠玩家。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 src/main.js 补充 document visibilitychange 监听，页面隐藏时强制暂停计时器与音乐总线并重置输入状态。
  - 为 AudioEngine 与 UI 增加 M 键快捷静音切换及 HUD 状态提示，避免每次调音量必须打开暂停菜单。
  - 在 renderer.js 中增加画质档位开关（如低配设备降级 UnrealBloomPass 分辨率或关闭 8-tap 径向模糊），将中低端核显帧率稳定至 60 FPS。
- **P1 中期玩法深度与内容扩展**:
  - 扩充第 2 条夜间霓虹或阴雨屋顶赛道，并引入可破坏玻璃窗、弹跳通风管道等新交互机关。
  - 优化资源体积，将未合并的 PBR JPG 贴图压缩为 KTX2/BasisU 并合并图集，缩短首屏加载时长。
- **P2 长期架构与生态演进**:
  - 接入云端排行榜与幽灵数据分享（导出/导入 Ghost JSON 或短链挑战码），强化异步竞速社交体验。
  - 提供轻量级关卡 JSON 编辑器或自定义检查点工具，支持玩家自制屋顶速通路线。

---

<a id="game-lantern-drift-astra"></a>
### Lantern Drift · 天燈漂流 (`lantern-drift-astra`)

- **分类**: action, arcade, endless | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: React, HTML5 Canvas 2D, Web Audio API, OGG Audio, WebP
- **四维评分**: 综合 **7.5/10**（玩法 7 · 视听 8 · 手感 7.5 · 代码 7）
- **实测遥测**: FPS=52, 像素变化=11.35%, Console Errors=0, Local 404=0
- **静态规模**: 46 文件, 5206.4 KB, 15 行 (含压缩/打包 JS)
- **一句话总评**: 平溪天灯题材与浮世绘插画美感独树一帜，多语言本地化完善但节奏深度偏轻量。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lantern-drift-astra/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lantern-drift-astra/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用 React + HTML5 Canvas 2D 构建的 46 文件资源包（总计 5.33 MB，主脚本 assets/index-yB7EqGRD.js 已压缩约 231.9 KB）。配置驱动结构清晰：config/asset-manifest.json 统一管理 7 个 OGG 音效/背景乐与 15 张 WebP 贴图（含繁简日中英四套本地化标题 Logo），config/language/*.json 完整支持 en / zh-tw / zh-cn / ja 四种语言；本地化、本地最高分持久化（localStorage）、静音开关与 visibilitychange 后台暂停均已接入。
- **代码亮点**:
  - 美术资源与多语言工程规范度高：四语本地化不仅覆盖文案，还为每种语言独立配备对应的书法标题 Logo 贴图（logo_title_cn/tw/en/ja.webp）与定制图文说明元素（sym_*.webp）。
  - 资源体量克制合理：全包采用 WebP 纹理与 OGG 压缩音频仅 5.33 MB，加载迅速且具备完整触屏按住半屏漂移与键盘支持。
- **缺陷与风险**:
  - 静态分析显示 rAF 主循环缺乏时间步长上限钳制（hasDeltaClamp=false）与全局窗口 resize 监听（hasResizeHandler=false），在帧率波动或窗口拉伸时可能影响漂移速度稳定性与画布适配。
  - 构建过程中静态引用的 assets/audio/* 与 assets/textures/* 曾触发 22 次历史 404，实际运行时改从 common/ 路径加载（43 个运行期抢救资源），目录映射略显冗余；且本地实测 52 FPS 略低于同批其他 Canvas 2D 作品。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 playable，运行帧率为 52 FPS，pixelDiffPct 为 11.35%，全程零 Console Error、零 Page Error、零本地 404，资源加载与页面交互稳定。
- **画面与 HUD**: 01_initial.png 展现出极富东方韵味的台湾平溪山城夜景：群山、铁轨、瀑布、灯笼街市与中央升空的红橙色孔明灯构成极具温度的版画/绘本插画构图，底部金色按钮“Enter festival”、语言下拉框与静音钮质感考究。02_active.png 为点击“Enter festival”后进入的第二层菜单界面（出现“Release lantern”与“Flight guide”双按钮），因自动化脚本止步于两段式入口的第二步而未实际放飞，未能直接目睹高空障碍飞行态 HUD，但界面整体排版与可读性极佳。
- **玩法与手感**: 结合官方说明与语言配置（zh-cn.json），核心玩法为竖向无尽攀升躲避：按住左右半屏或 ←/→ 控制天灯随风漂移，收集心愿金星加分、接住火星续命（+12 灯火），同时躲避雨云扣火（-21）及电线、飞鸟与屋檐碰撞。单局结构直观轻快，十分契合移动端碎片化体验，但两段式菜单略微拉长了开局路径。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为 rAF 主循环补充 dt 钳制（如 Math.min(dt, 0.05)）及 window.resize 自适应缩放逻辑，同时排查 52 FPS 帧率上限瓶颈以提升高刷屏顺滑度。
  - 精简开局交互流程：允许在首屏直接提供“放天灯”主按钮或支持点击即飞，减少“进入灯节 -> 放天灯”两步点击折损。
- **P1 中期玩法深度与内容扩展**:
  - 丰富高空海拔分段气象与视觉反馈（如山腰薄雾、平流层星海、风切变气流带），让“飞得越高灯火消耗越快”的难度递增更具层次感。
  - 增加天灯定制系统（书写心愿签文字、选择不同灯色与祈福图案）以及局内道具（如暂避风雨的纸伞护盾）。
- **P2 长期架构与生态演进**:
  - 引入“全服放灯夜空”异步社交机制：玩家在高空能偶遇其他玩家放飞并写有心愿签的幽灵天灯并互相点亮续火。
  - 优化资源目录引用，移除构建产物中失效的 assets/* 遗留引用，统一收口到单一静态资源清单。

---

<a id="game-qingchao"></a>
### 清潮 (`qingchao`)

- **分类**: shooter, survival, arcade | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL2, EffectComposer, Web Audio API, LocalStorage
- **四维评分**: 综合 **5.5/10**（玩法 6 · 视听 5 · 手感 5 · 代码 7.5）
- **实测遥测**: FPS=63, 像素变化=0%, Console Errors=1, Local 404=12
- **静态规模**: 77 文件, 3740.4 KB, 3,525 行
- **一句话总评**: 双线割草源码机制扎实，但本地因相对 importmap 路径 404 导致全黑无法进局。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/qingchao/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/qingchao/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作共 77 个文件（3.83MB / 3525 行），核心玩法逻辑集中于 751 行的 game.js（未混淆），搭配 index.html、13 张角色/怪物贴图、13 张武器/奖励图标及 36 条预录中文配音 MP3（voice/v00.mp3–v35.mp3 + voice/index.json）。game.js 设计了左右分道竖屏构图（x<0 为冰块强化道、x>0 为蚀潮怪海道，HALF=8、LINE_Z=1.6），渲染管线采用 Three.js EffectComposer + UnrealBloomPass + OutputPass；大规模同屏渲染使用 InstancedMesh（士兵、最高 1600 只小怪、巨兽、子弹、能量球、碎块、投影共 7 组实例网格）与 6000 粒子环形缓冲自定义 ShaderMaterial；音频由 Web Audio API（含 DynamicsCompressor）实时合成武器/连击音阶与优先级语音播报队列（say()）。
- **代码亮点**:
  - 性能优化与容错意识很强：贴图加载失败时（SPR/ICON 404），角色会无缝回退至程序化合并顶点色 3D 模型（soldierGeo、foeGeo、bruteGeo、golemGeo），确保纯代码也能跑通全套视觉逻辑。
  - 玩法内容丰富：包含 10 把机制迥异的武器（晶弩、连弩、散射铳、回旋刃、雷光炮、冰晶长枪、追踪飞弹、连锁闪电、烈焰喷射、棱光射线）、6 种可召唤巨型帮手（晶石巨像、炎翼飞龙、雷鼓巨龟、星弓巨灵、冰潮巨鲸、晶盾卫士）、Fever 狂热槽及连锁自爆怪机制。
  - 工程测试友好：内置 window.__tide 调试接口与自动代打函数 autoPlay()，便于快速验证不同阶段武器 DPS 与巨兽推进。
- **缺陷与风险**:
  - 致命路径耦合缺陷：index.html 第 42–46 行的 importmap 将 "three" 映射为 "../vendor/three/build/three.module.js"（父级目录相对路径），一旦部署路径层级变动或离线镜像归档（文件实际落盘于 __origin__/everyday-game/vendor/...），立即触发 12 次 404 并导致 game.js 模块加载异常崩溃。
  - index.html 第 67 行使用 import("./game.js?t=" + Date.now()) 强制绕过浏览器缓存，不仅影响线上二次加载速度，也容易在弱网环境造成重复拉取失败。
  - 原站点静态抓取时有 13 张贴图出现 404/503（主要为部分怪物与帮手原画，虽代码已做 3D 模型兜底但美术统一性受损），且缺少 visibilitychange 切后台自动暂停机制。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测状态为 playable_with_warnings，但实际完全无法进入游戏：由于 /games/vendor/three/build/three.module.js 及 postprocessing 模块返回 12 条本地 404（ERR_ABORTED），触发 Page Error（Failed to fetch dynamically imported module: game.js），导致 canvasCount=0、nonBlankPct 仅 10.28%、pixelDiffPct=0%（虽空转计时器读数 63 FPS 但无任何 WebGL 渲染输出）。
- **画面与 HUD**: 实测截图 01_initial.png 与 02_active.png 均呈全黑空白，仅有左上角一条孤立的“‹ 游戏厅”HTML 返回按钮（#home）。因 game.js 未能成功导入执行，Three.js 画布、主标题界面（#screen）与局内 HUD（#top 击杀/阶段/防线计数、#fbar 狂热条、底部武器/小队人数栏）均未能渲染呈现。
- **玩法与手感**: 由于本地运行阻断未能实际操控游玩，无法验证真实帧率与拖拽手感；从 game.js 源码逻辑分析，其左右横向拖动切换“打冰块拿成长 vs 清右侧怪潮保防线”的决策张力明确，且 stage/pointermove 均已考虑移动端竖屏触控，但因缺省相对父目录依赖导致可移植性受损。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即修复 index.html 的 importmap 与脚本路径：将 Three.js 与 addons 收敛至当前游戏目录内部（如 ./vendor/three/...）或打包为自包含单包构建产物，彻底消除跨级相对路径 ../vendor 导致的 404 白屏/黑屏风险。
  - 移除生产环境 index.html 中 ./game.js?t=Date.now() 的时间戳强刷写法，改用构建哈希文件名实现稳定缓存与正常离线加载。
- **P1 中期玩法深度与内容扩展**:
  - 补全静态缺失的 13 张角色/盟友立绘（如 small.png、soldier.png、ally_turtle.png 等），或对缺失贴图统一升级程序化 3D 模型的骨骼/分段动画，避免贴图与方块体混杂带来的视觉割裂。
  - 增加 visibilitychange 自动暂停与局内暂停/静音快捷按钮（当前仅键盘 M 可静音，移动端缺少触控静音与暂停按钮）。
- **P2 长期架构与生态演进**:
  - 丰富“左打增益、右守防线”的双线策略深度，例如加入冰块属性克制（寒冰减速 vs 火焰融冰加成）以及中后期多防线 Boss 战机制。
  - 接入本地/云端关卡成绩榜与每日随机词缀挑战模式，增强短局竖屏肉鸽割草的长期复玩动力。

---

<a id="game-blackburn-type-d"></a>
### Blackburn Type D (`blackburn-type-d`)

- **分类**: racing, explore | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, glTF / 3D Assets, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=62, 像素变化=91.08%, Console Errors=0, Local 404=0
- **静态规模**: 11 文件, 65316.5 KB, 4,751 行 (含压缩/打包 JS)
- **一句话总评**: 航空博物馆策展级 3D 历史飞行体验，交互模型鉴赏与人文叙事融合极佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/blackburn-type-d/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/blackburn-type-d/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目基于 Three.js r186 构建并内联至 5.8 MB 的单文件 index.html（isMinified: true），内含 glTF 飞机与城市资产、Web Audio 引擎合成、Canvas 2D 战术地图及 EN/RU 双语界面，另有 10 个历史档案图文件（实测发现本地镜像因 SPA 回退导致各 .jpg 文件均呈 5.8 MB 副本，使总目录体积膨胀至约 65.3 MB）。静态分析确认其具备 111 处资源 dispose() 调用、DPR 限制、失焦暂停、静音切换、触控虚拟摇杆及 localStorage 存档。
- **代码亮点**:
  - 交互式 3D 藏品级展台与飞行无缝衔接：起飞前可 360° 缩放审视 1912 年布莱克本 D 型单翼机，并支持一键切换「Fabric（亚麻蒙皮）」与「Airframe（内部木梁框架）」透视形态。
  - 工程生命周期规范度高：显式包含大量几何/材质释放（disposeCount=111）、设备像素比钳制、页面不可见自动暂停与本地进度保存。
- **缺陷与风险**:
  - 资产打包与镜像冗余严重：单页高度内联使 index.html 达 5.8 MB，且历史档案图路径受服务端 SPA 回退影响被重复镜像成 10 个 5.8 MB 文件，造成首屏下载与磁盘占用过重。
  - 时间步与窗口响应缺少显式保护：静态分析显示主循环缺少 dt 钳制与固定物理步长（dtClamp=false, fixedStep=false），也未挂载标准 resize 监听（依赖容器尺寸重排，测试画布锁定为 896×655）。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，运行帧率达 62 FPS，画布尺寸 896×655，0 Console/Page Error 与 0 本地 404，nonBlankPct 为 100%。点击「Start flight」后画面由机库展台进入空中巡航，pixelDiffPct 高达 91.08%。
- **画面与 HUD**: 01_initial.png 呈现出堪比专业数字博物馆的左右分栏版式：米白档案纸色调与衬线字体排版、左侧亚麻翼面与木制起落架钢索细节纤毫毕现，支持三种起飞点（Tower district / In the air / Runway）选择；02_active.png 切换为全宽追尾视角的低空飞行画面，木质单翼机正飞越带钟楼（EXCHANGE）与 GRAND HOTEL 的爱德华式砖石街区及田野树篱，前方橙色 1 号历史圆环极具指引感，底部黑底仪表板（空速 79 km/h、离地 54 m、航向 002°、油门 76%）与右下高可读性战术小地图布局克制而优雅。
- **玩法与手感**: 简化但顺手的航空动力学模型配合 4 个空中历史圆环，将飞行探索与百年老飞机的真实档案照片及章节故事（Flight History 标签页）有机结合；键盘俯仰/滚转/油门/方向舵与移动端左下虚拟摇杆、底部油门滑块适配周全，节奏舒缓治愈。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复历史照片静态路径与打包拆分，消除 SPA 回退导致的 5.8 MB 重复大文件，使首屏加载体积降至 10 MB 以内。
  - 在飞行物理步进前增加 Math.min(0.05, dt) 上限保护与 window resize 自适应画布重算。
- **P1 中期玩法深度与内容扩展**:
  - 强化 50 hp 转子引擎的声学分层与螺旋桨风切音，并在低空掠楼或着陆触地时增加微震动与尘土粒子反馈。
  - 为跑道起降（Runway）模式补充进近下滑道指引、接地平顺度评分及风速挑战。
- **P2 长期架构与生态演进**:
  - 扩展「Flight archive」系列机库，引入同期其他早期木构航空器并支持机翼结构剖面标注交互。
  - 增加自由航拍模式与历史航线挑战回放分享。

---

<a id="game-raptor-race"></a>
### Raptor Race (`raptor-race`)

- **分类**: action, runner, 3D | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, GLSL, glTF, Web Audio API, PWA
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=99.27%, Console Errors=1, Local 404=0
- **静态规模**: 43 文件, 12217.8 KB, 5,220 行
- **一句话总评**: 手绘质感 GLSL 着色与动态多轨配乐相得益彰，极具电影感的史前森林跑酷佳作。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/raptor-race/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/raptor-race/02_active.png)

**1. 代码评审**
- **架构与实现**: 由 43 个文件组成（约 12.51 MB），核心脚本 assets/index-DrUW3Mim.js 为未混淆的构建产物（约 5,220 行）。基于 Three.js 打造，内建完整定制着色器系统（Bd）：含分层羽毛绒毛、程序化瞳孔/眨眼虹膜（ROLE_EYE）、树脂琥珀内发光（ROLE_AMBER）、流动溪水（ROLE_WATER）、高度雾与手绘笔触（uBrush）。场景沿着样条路径（Ip）生成 605 米热河森林赛道，植被采用 4 级距离分段（ch=4）动态实例化合批（fh），音频引擎（ym）支持 10 轨分轨录音（music/chase/*.m4a + layers.json）动态分层混音，并在录音缺失时无缝降级至 Web Audio API 程序化弦乐拨奏与鼓组合成。
- **代码亮点**:
  - 顶级审美与细节打磨：小盗龙尾羽与幼雏的骨骼动画、眼神光与眨眼 Shader、蛋壳裂纹渐进表现，以及 605 米关卡分成 9 个情绪与音乐节拍严格同步的段落（含分岔路、潜行空心木与悬崖飞扑结局）。
  - 音频工程水准出众：录制的 10 轨 m4a 循环通过播放速率微调（tapeLean）与节拍网格锁相（onGrid），并与收集琥珀的五声音阶钟声和声对齐。
- **缺陷与风险**:
  - 本地镜像未包含 PWA 的 sw.js，导致页面初始化调用 navigator.serviceWorker.register('sw.js') 时产生 1 条 HTTP 404 控制台报错；此外静态分析显示主循环缺少显式全局 resize 监听与 DPR 上限钳制保护。
  - 主文件 index-DrUW3Mim.js 将 Three.js 引擎源码与游戏逻辑打包为单一 794KB 文件，且部分调试/查看模式（?mode=close、?mode=bench）直接暴露在暂停菜单底部（标注“Rough test run · build 74”）。

**2. 试玩评测**
- **运行与性能**: 本地无头实测状态为 playable_with_warnings，稳定运行在 61 FPS，pixelDiffPct 高达 99.27%，无页面异常（pageErrors=[]）与资源 404（local404s=[]），仅有一条因 sw.js 缺失引发的脚本拉取 404 Console Error。
- **画面与 HUD**: 01_initial.png 展示极具辨识度的粗犷笔刷字体“RAPTOR RACE”主标题与粗犷撕裂感横幅按钮（PLAY / LEVELS / JOURNAL），背景为森林泥土地面，构图饱满。02_active.png 进入热河森林实机跑酷：阳光穿过蕨类与银杏/针叶林投射出柔和光柱与清晰的树影，蓝色恐龙蛋沿棕色小径滚向前方并伴随着金色琥珀光迹，左上角仅保留琥珀计数与 3 颗隐藏发现菱形槽位，右上角暂停按钮，HUD 极度克制且可读性极强。
- **玩法与手感**: 采用经典三道竖屏跑酷操作（左右换道、上滑跳跃、下滑钻行），围绕“与蛋保持距离（拉远超过 26 米则失败）”制造持续紧迫感，并加入磁吸扇风道具、高低风险分岔路、躲避鹦鹉嘴龙幼崽横穿及结尾飞扑接蛋孵化彩蛋，搭配古生物科普图鉴（Journal）与 3D 特写模式，节奏张弛有度。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在构建发布或镜像部署中补全 sw.js 或在非生产路径下跳过 Service Worker 注册，彻底消除启动 404 报错。
  - 为画布渲染器补充全局 window.resize 监听与 devicePixelRatio 上限钳制（如 Math.min(dpr, 2)），避免高分屏移动端发热降频。
- **P1 中期玩法深度与内容扩展**:
  - 将封面主菜单可见的“LEVELS”与结算页“Next: Gobi”真正实装为第二关（戈壁沙漠生态、新障碍与新物种图鉴），兑现多关卡承诺。
  - 优化桌面端横屏宽视口下的相机与触控提示文案（当前偏重 iPhone 竖屏提示），补充键位图标提示与音量滑块。
- **P2 长期架构与生态演进**:
  - 基于现有的节拍驱动分轨音频架构，扩展“无尽热河模式”或每日计时挑战，与全球玩家竞速比拼琥珀收集率与完赛时间。
  - 进一步将科研向的 3D 模型鉴赏模式（?mode=close）独立包装为可交互“古生物博物馆”模式，增强教育传播价值。

---

<a id="game-lantern-drift-fable"></a>
### Lantern Drift · 天燈漂流 (Claude Fable 5.2) (`lantern-drift-fable`)

- **分类**: action, arcade | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: React, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8/10**（玩法 7.5 · 视听 8.5 · 手感 8 · 代码 7.5）
- **实测遥测**: FPS=61, 像素变化=74.1%, Console Errors=0, Local 404=0
- **静态规模**: 34 文件, 2786.0 KB, 27 行 (含压缩/打包 JS)
- **一句话总评**: 剪纸美术与多语言配置精良，资源与触控适配完整，玩法偏轻量无尽躲避。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lantern-drift-fable/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lantern-drift-fable/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目基于 React 与 Vite 打包，共 34 个文件、总体积约 2.85MB。主逻辑编译为混淆压缩的 assets/index-Dy1Y3fsh.js（238.5KB）与 index-svWSO3l8.css，同时以数据驱动方式外部挂载了 config/generalConfiguration.json、config/asset-manifest.json（集中注册 16 张 WebP 剪纸风贴图与 9 条 MP3 音频资源），以及 en、zh-tw、zh-cn、ja 四套独立本地化 JSON 配置。Canvas 渲染结合 DPR 上限钳位、localStorage 纪录存储与 Web Audio / HTML5 音频播放实现完整运行闭环。
- **代码亮点**:
  - 资源清单与多语言解耦架构清晰，asset-manifest.json 将所有贴图（bg_base、deco_lantern、deco_eave、deco_wire、deco_bird 等）与音效统一托管，4 套语言配置完善，本地运行时 31 个资源均被成功接管无一缺失。
  - 静态指标表明内置了 visibilitychange 自动暂停（visibilityPause 为 true）、DPR 钳位、静音切换与完整的移动端触控交互（hasTouchSupport 为 true）。
- **缺陷与风险**:
  - 代码摘要检测显示未对帧间隔做上限钳位（dtClamp 为 false）且未采用固定时间步长（fixedStep 为 false），当浏览器卡顿或从后台恢复时存在时间步突变导致碰撞穿模或火焰快速衰减的风险。
  - 未注册 window resize 事件监听（resize 为 false），动态拖拽浏览器窗口尺寸时依赖 CSS 拉伸而无法实时重算画布像素密度；同时 disposeCount 为 0，且打包产物未保留 Source Map 限制了深层源码调试。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩稳定在 61 FPS，主画布 1280×720，非空白像素占比 100%，点击「Tap to Start」后像素变化率 diffPct 达 74.1%，成功进入上升局内状态（activeTextSnippet 显示 1 8 m），全程 0 Console Error、0 Console Warning、0 Page Error 且 0 404，运行状态为 playable。
- **画面与 HUD**: 01_initial.png 展现出高度统一的剪纸拼贴美术风格：深靛蓝纹理夜空、叠层远山与暖灯笼翘檐老街极具台湾平溪天灯意境，中央红底金框「Tap to Start」按钮与下方 English/繁體中文/简体中文/日本語 四语切换签条清晰美观。02_active.png 显示天灯升空至 8 m 并收集 1 颗星星，左上角火焰能量条（panel_gauge.webp）、右上角星星与高度计量牌质感精致、数字醒目，底部左右两侧圆形红色方向按钮（icon_arrow.webp）搭配中央「← → or A / D to drift」指引直观易懂。
- **玩法与手感**: 核心玩法围绕左右漂移躲避屋檐、电线、飞鸟与雨云，同时拾取火星续命（恢复 30% 火焰）和收集星星冲刺更高海拔展开。操控直观零门槛，屏幕两侧大面积触控区与左右按钮天然契合手机竖/横屏单双手游玩；但作为无尽躲避街机小品，70 米后引入雨云与飞鸟后的长期玩法变数与成长深度仍略显单薄。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在主循环 requestAnimationFrame 回调中增加 Math.min(0.05, dt) 时间步长钳位并补充 resize 监听器，消除掉帧瞬移与窗口缩放模糊问题。
  - 细化高空段雨云与飞鸟生成间距算法，避免随机叠层出现必死封路。
- **P1 中期玩法深度与内容扩展**:
  - 增加不同海拔空域的气象与环境机制（如侧向山风气流带、许愿流星加速段、多色孔明灯外观与祈福语解锁）。
  - 引入连击吸星与擦弹（Grazing）火焰奖励机制，提高中后期操作上限与爽感。
- **P2 长期架构与生态演进**:
  - 梳理并解耦高频 Canvas 物理状态与 React 组件状态更新，减少 HUD 数值变化引发的 DOM 重绘开销。
  - 接入全球好友升空高度榜与祈福天灯放飞分享卡片生成功能。

---

<a id="game-dusk-runner"></a>
### Dusk Runner — Rooftop Time Trial (`dusk-runner`)

- **分类**: action, parkour | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, glTF, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=60, 像素变化=98.61%, Console Errors=0, Local 404=0
- **静态规模**: 60 文件, 22004.2 KB, 10,519 行
- **一句话总评**: 镜之边缘风第一人称 3D 跑酷计时赛，120Hz 物理与空间合批完成度极高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/dusk-runner/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/dusk-runner/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用原生 ES Modules 工程结构，共 60 个文件、10519 行代码（总计约 22.5MB），内置本地 Three.js 核心及后处理 addons、glTF 3D 模型（含 Godot 标准骨骼动画库与空气管道/木箱/丙烷罐）、1K PBR 材质贴图、HDR 天空贴图与自定义字体。核心业务拆分为 game.js（468 行，调度 EffectComposer 泛光管线、120Hz 物理步进与幽灵采样）、level.js（707 行，8 个区段 24 座屋顶关卡与空间分块合批）、player.js（400 行，第一人称跑酷运动学）、actors.js（第一人称手臂与幽灵跑者）与 audio.js（150 行，程序化风噪/低频嗡鸣与动作拟音）。
- **代码亮点**:
  - game.js 的 frame() 实际实现了 1/120 秒固定物理累加步长（while (acc >= 1 / 120) { runner.tick(1 / 120); ... }），并搭配 player.js 中的土狼时间（coyote 0.12s）、跳跃输入缓冲（buffer 0.12s）、斜坡滑铲加速、蹬墙跑/墙跳、攀爬翻越插值（mantle）与滑索挂载（KeyE），造就丝滑精准的跑酷操作手感。
  - level.js 的 emit() 以几何体 UUID、材质 UUID 及 (z/95, x/110) 空间网格划分合批构建 InstancedMesh，在大幅降低 Draw Call 的同时保留视锥剔除；画面经过 ACESFilmicToneMapping、PCFSoftShadowMap 与 UnrealBloomPass 后处理管线呈现出色的黄昏光晕质感。
  - 内置幽灵竞速机制，每 0.1 秒通过 sampleGhost() 采样坐标、偏航角与动作状态并序列化保存至 localStorage，支持玩家不断挑战个人最佳纪录。
- **缺陷与风险**:
  - 未注册 pointerlockerror 事件监听，当浏览器拦截或拒绝指针锁定时缺乏明确错误反馈（虽在 onmousemove 中保留了鼠标按住拖拽视角兜底，但玩家不易察觉）。
  - game.js 使用 window.onmouseup 与 window.onmousemove 直接赋值绑定事件，存在被外部脚本覆盖的风险；HTML 初始 canvas#world 未声明默认宽高属性，进入游戏前呈现 300×150 属性直到 initialize() 后通过 resize() 重设。
  - 源站构建清单曾记录一处 /model.gltf 404（本地试玩已无报错），且完全不支持触控操作（hasTouchSupport 为 false），仅限桌面键鼠游玩。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器试玩稳定运行在 60 FPS，点击「CLICK TO PLAY ↗」后视口渲染为 1280×720（主画布初始属性 300×150、CSS 铺满 1280×720），非空白像素占比 99.9%，交互前后像素变化率 diffPct 达 98.61%，全程 0 Console Error、0 Page Error 且无本地 404，运行状态为 playable。
- **画面与 HUD**: 01_initial.png 首页视觉设计具有高度商业感：插画级黄昏城市屋顶飞跃背景搭配高对比度白色/品红「DUSK RUNNER」粗斜体标题、荧光黄绿主按钮、底部键位提示及右下角「COURSE INTEL」毛玻璃情报卡，专业度出众。02_active.png 进入赛道后，程序化楼宇立面、塔吊剪影、霓虹洋红 Runner's Vision 攀爬引导边与第一人称黑色露指手套双手（createArms）融为一体；左上角计时器 00:04.17、右上角 00/08 检查点进度、右下角实时速度 0 KM/H 与底部操作提示字迹锐利清晰、毫无遮挡。
- **玩法与手感**: 游戏构建了「八大区段冲刺—跑酷链条衔接—刷新分段纪录—与自身最佳幽灵赛跑」的高重复可玩计时赛体验。Runner's Vision 引导线与每段动态提示降低了高速跑酷迷路率，120Hz 步进保证了极限边缘起跳与墙跳的稳定性；不过目前仅有单一课程 Apex District 且缺乏移动端触控适配。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 game.js 中补充 pointerlockerror 事件监听并在无法锁定指针时弹出拖拽视角提示，同时将 window.onmousemove / onmouseup 改为 addEventListener 避免全局事件覆盖。
  - 在初始化阶段预先同步 canvas 绘图缓冲区尺寸，并在设置面板增加视角 FOV 滑块与动态模糊/泛光开关以兼容不同性能设备。
- **P1 中期玩法深度与内容扩展**:
  - 在现有 Course 01 基础上扩展雨夜霓虹、工业高架等新主题赛道（Course 02/03），并在 HUD 中加入每段 Checkpoints 的实时快慢差值（Split Delta +/-）显示。
  - 优化幽灵渲染与音频动态混音，让速度线（#streak）与风声滤波随连击加速产生更强烈的速度感递增。
- **P2 长期架构与生态演进**:
  - 接入云端幽灵录像分享与全球分段排行榜，允许玩家下载高手幽灵数据进行异步对抗或通过 WebRTC 开展同屏轻联机竞速。
  - 开放模块化屋顶赛道 JSON 编辑器，支持玩家自定义放置集装箱、墙壁、管道与滑索并导出分享。

---

<a id="game-mall-action-fable"></a>
### Mall Action (Claude Fable 5.2) (`mall-action-fable`)

- **分类**: action, shooter | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: WebGL, GLSL, Canvas 2D, Web Audio API, Gamepad API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=51.35%, Console Errors=0, Local 404=0
- **静态规模**: 2 文件, 133.7 KB, 1,379 行
- **一句话总评**: 零外部素材的 8 位复古谍战佳作，自研像素引擎与 WebGL CRT 着色器兼顾流畅度与情怀。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mall-action-fable/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mall-action-fable/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目仅 2 个文件（index.html 与 133.0 KB Vite 构建脚本 assets/index-DbwqFbhr.js，1,379 行），零外部图片与音频文件。核心采用 64 色 NES 索引调色板（Uint32Array(64)）与 ASCII 字符像素缓冲器（Ci 类），程序化编译角色（xi）、道具（Q）与 9 套商场店铺主题（Bi）；底层以固定时间步长累加器（o.advance(t)）驱动横版商场与俯视角店铺双模式切换，最终由 WebGL 全屏四边形片元着色器输出。
- **代码亮点**:
  - WebGL CRT 呈现管线兼顾性能与复古质感：片元着色器实现桶形曲率畸变（q.x *= 1.0 + 0.030 * p.y * p.y）、最近邻采样保锐、扫描线、阴影遮罩、暗角与动态噪点（hash），支持 C 键实时开关并持久化到 localStorage。
  - 系统完整性与彩蛋丰富：支持 6 层楼、3 条电梯井、自动扶梯、10 个俯视角搜寻店铺、可打落的吊灯与迪斯科球、照相亭自拍（Spygram 卡片）、通关报纸结算、Black Friday 彩蛋模式及键盘/手柄（Gamepad API）双输入。
  - 生命周期与防抖健壮：监听 visibilitychange 与 blur 自动重置输入与累加器，内置 M 键静音与窗口 Resize 自适应整数缩放。
- **缺陷与风险**:
  - 发布产物为单文件打包（assets/index-DbwqFbhr.js）且未附带 SourceMap，后续排查或二次开发需依赖上游源码仓库。
  - WebGL 上下文未注册 webglcontextlost/webglcontextrestored 恢复监听（disposeCount=0），且静态检测到的触控支持仅用于 pointerdown 解锁音频，缺乏移动端虚拟按键。
  - 开屏 FLICKERSOFT PRESENTS 动画耗时约 3 秒且无法直接被跳过，导致首屏有效像素占比（nonBlankPct）仅 3.9%。

**2. 试玩评测**
- **运行与性能**: 本地实测状态 playable，768x720 画布（256x240 原生 3 倍整数放大）稳定跑满 61 FPS，像素变化率 51.35%，Console Errors、Page Errors 与 Local 404 均为 0。
- **画面与 HUD**: 01_initial.png 展示彩虹色 FLICKERSOFT PRESENTS 开屏与微曲面 CRT 颗粒质感；02_active.png 进入屋顶滑索潜入画面，FOREVER 12、KGB TOYS、SAM BADDY、FOOT LOCKPICKER 等 80 年代商场霓虹橱窗细节生动，顶部黑底 HUD 显示分数 000000、PKG 0/6、生命图标与楼层标识 R，但右侧边缘店铺招牌被视野裁切，且红底楼层框内细字受扫描线叠加后对比度略暗。
- **玩法与手感**: 集潜行攀爬、横版枪战与俯视角搜刮于一体，打落吊灯砸晕特工与多周目难度递增循环趣味性强；操作响应干脆，惟游戏仅面向桌面键盘与手柄，手机端无法游玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 允许玩家按 Enter/Space 或点击屏幕立即跳过 FLICKERSOFT 开屏动画，直接进入标题菜单。
  - 略微调亮顶部 HUD 右侧楼层指示框内文字亮度，或使 HUD 区域扫描线衰减 50%，提升小字号可读性。
  - 为 WebGL 画布补充 webglcontextlost 监听与降级提示，避免系统休眠唤醒后黑屏。
- **P1 中期玩法深度与内容扩展**:
  - 增加移动端虚拟十字键与 A/B 触控浮层，补齐手机浏览器可玩性。
  - 增加商场内部随机事件或每日 Seed 挑战模式，利用已有种子参数（?seed=）拓展重玩度。
- **P2 长期架构与生态演进**:
  - 开放店铺布局与谜题房间模板配置，结合内置的 Sprite Gallery 模式打造像素关卡工坊。
  - 引入本地双人同屏合作或竞速搜包模式，丰富聚会场景体验。

---

<a id="game-metro-rush"></a>
### 挤地铁 (`metro-rush`)

- **分类**: puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7/10**（玩法 7.5 · 视听 6.5 · 手感 6.5 · 代码 7）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=10
- **静态规模**: 56 文件, 1055.7 KB, 1,687 行
- **一句话总评**: 机制鲜活的早高峰人群推挤模拟，实例化渲染扎实但本地因依赖404未运行。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/metro-rush/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/metro-rush/02_active.png)

**1. 代码评审**
- **架构与实现**: 全包56个文件（约1,081 KB、1,687行），由74行index.html、282行29.9 KB的game.js及42条voice/v00–v41.mp3（含“先下后上”“别挤了”等播报）构成。渲染端利用5组容量NMAX=110的InstancedMesh（bodyM、headM、hairM、packM、arrowM）统一绘制百名乘客、背包、手机与下车黄色旋转箭头，站台地贴站名牌由drawSign()在512x160 CanvasTexture上动态重绘（涵盖全球33个知名拥挤地铁站STATIONS），物理核心采用每帧2子步（sub=2）带质量比重的弹性圆-圆碰撞与推手速度传递。
- **代码亮点**:
  - 拥挤视觉反馈与人群差异化出色：5类乘客（普通、小孩、胖子、背包客、低头族zombie）拥有独立半径、质量m与速度spd；受挤压时（p.sq）身体实例在draw()中同步发生纵向拉长、横向变扁及面部涨红变形，并触发随机吱哇音效，幽默生动。
  - InstancedMesh批处理结构高效：多部位共享实例缓冲区与per-instance颜色数组，即使同屏接近110名乘客也仅消耗极少Draw Call，同时完整模拟了列车进站、开门、关门夹人（endDoor）与出站全周期。
- **缺陷与风险**:
  - 本地环境因index.html的../vendor/three/ importmap 404未能导入game.js；collide()内为O(N²)双重循环且每帧执行2子步×2次碰撞检测（上限110人时约2.4万次距离计算/帧），人数继续扩充将成瓶颈。
  - 关门倒计时最后3.5秒时update()每帧调用sfx.beep()完全依赖200ms时间门限节流；pointermove速度计算未做平滑滤波，触屏微小抖动除以dt（最小8ms）可能瞬间产生高达±40的异常推力尖峰。

**2. 试玩评测**
- **运行与性能**: 本地试玩录得FPS 62、nonBlankPct 100%，状态为playable_with_warnings，但实际canvasCount=0、pixelDiffPct=0%，存在10条/games/vendor/three/...的404请求与1条game.js动态加载失败的Page Error，画面停留在初始未加载状态。
- **画面与 HUD**: 01_initial.png与02_active.png仅显示深灰蓝背景和左上角“‹ 游戏厅”返回按钮，俯视角站台、车厢、黄色安全线与实体推手圆盘均未在本地截图渲染。源码中设计了“得分/车次站名/投诉（✗）”三段式顶部HUD及动态提示“X人要下车”，布局清晰。
- **玩法与手感**: 由于本地未能渲染进入实操，交互表现基于源码分析：推手通过Raycaster投射至地面平面并传递拖拽速度，既要让带黄箭头的下车乘客先行清空门区，又要在13秒开门窗口内把够指标的乘客（含顽固低头族与重胖子）硬塞进车厢。先下后上的空间疏导博弈兼具策略性与荒诞乐趣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修正importmap模块路径使游戏在本地及独立路径顺利运行，并对pointermove速度计算加入指数滑动平均（EMA）平滑，避免触屏瞬时速率尖峰把乘客推飞穿模。
  - 将最后3.5秒的sfx.beep()改为秒数跨越整点触发，并补充visibilitychange暂停与静音开关。
- **P1 中期玩法深度与内容扩展**:
  - 引入空间网格哈希（Spatial Hash）替代O(N²)全局两两检测，为后续解锁200人以上超大换乘站与双车门车厢铺平性能基础。
  - 增加车站特色机制（如早高峰雨天撑伞、携带大件行李箱、临时加开空车或突发车门故障）。
- **P2 长期架构与生态演进**:
  - 基于现有33座全球站点构建“世界地铁通勤图鉴”闯关模式与各城市专属涂装车厢。
  - 探索双指/双人本地分屏或联机“抢门大战”竞技玩法。

---

<a id="game-moyu-master"></a>
### 摸鱼大师 (`moyu-master`)

- **分类**: puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **6.5/10**（玩法 6.5 · 视听 6.5 · 手感 6 · 代码 6）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=10
- **静态规模**: 42 文件, 891.7 KB, 1,656 行
- **一句话总评**: 脑洞十足的单指职场潜行小品，因依赖404本地未加载且角色倾身动画被误注释。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/moyu-master/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/moyu-master/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共42个文件（约913 KB、1,656行），主体为74行index.html与251行、26.9 KB的game.js，外加28条voice/v00–v27.mp3中文语音与voice/index.json。技术栈使用Three.js结合EffectComposer、UnrealBloomPass与OutputPass；办公室场景由格子地面CanvasTexture、胶囊与球体拼装的角色（me、mates、boss、hr）、监控摄像头及锥形警戒视线（coneTo）组成，桌面显示器材质实时在Excel表格（texWork）与随机摸鱼画面（playTex）间切换，音频使用Web Audio API合成打字声、轻快摸鱼旋律与警报音效。
- **代码亮点**:
  - 单键风险收益机制设计巧妙：ACTS表内置18种带权重随机摸鱼方式（如刷短视频、带薪拉屎、煮火锅），收益倍率（rate）越高则收手延迟（slow/hideT）越长，配合按住积累至5倍的收益曲线与0.3秒内松手的“极限操作”奖励，张力十足。
  - 三层递进式盯梢状态机紧凑可靠：W_BOSS（含假动作w.fake）、第2天解锁的W_CAM（绿灯/闪烁黄灯/红灯）与第3天解锁的W_HR巡查通过统一的away→warn→look状态机和头顶Sprite警告标（!/盯）协调驱动。
- **缺陷与风险**:
  - 源码第226行存在明显的行内注释误伤Bug：`me.visible = !(slack && act.pose === 'gone');   // 带薪拉屎：人不在座位上 me.rotation.x = -lean; ...` 将角色后仰摸鱼、趴桌睡觉及打字点头动画代码全部吞入单行注释中，导致角色肢体动作实际失效。
  - 本地运行时存在../vendor/three/路径404导致game.js模块加载中断；工作状态(!slack)下update()每帧直接调用sfx.type()全靠95ms限流兜底，且缺少visibilitychange后台切出自动暂停。

**2. 试玩评测**
- **运行与性能**: 本地试玩上报FPS 62、nonBlankPct 100%，但实际判定为playable_with_warnings且游戏模块未运行：canvasCount为0、pixelDiffPct为0%，控制台记录/games/vendor/three/等10条404请求与1条Failed to fetch dynamically imported module: .../game.js的Page Error。
- **画面与 HUD**: 实测01_initial.png与02_active.png画面无变化，仅显示深蓝灰径向背景与左上角“‹ 游戏厅”链接，Three.js办公场景及“摸鱼收入/天数/警告”HUD未能呈现。从index.html样式可知界面面向竖屏单手握持优化，保留了醒目的红色警戒边缘渐变（#hurt）与底部状态提示栏。
- **玩法与手感**: 由于本地依赖404阻断了初始化，交互阶段未产生像素变化。结合源码评估，按住摸鱼、松手装作工作的“一二三木头人”变体极其契合手机竖屏碎片化体验，第2天摄像头与第3天HR的加入能有效避免后期单调，但缺失可见静音按钮与修复前的角色动画削弱了视觉喜剧效果。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立即修复game.js第226行行内注释误吞代码的问题，将me.rotation.x、头部打字摆动与身体起伏逻辑换行恢复，并修正importmap相对路径使本地及独立镜像可正常启动。
  - 补充visibilitychange自动暂停与HUD显式静音按钮，避免切后台时被老板抓包或音频持续播放。
- **P1 中期玩法深度与内容扩展**:
  - 为高风险摸鱼动作制作专属3D桌面道具切换（如煮火锅的冒泡锅具、撸猫模型、敷面膜贴图），取代当前单一手机模型与屏幕文字切换。
  - 增加Boss假动作识别与“快速连点紧急消证”等微操机制，提升第7天难度封顶后的玩法上限。
- **P2 长期架构与生态演进**:
  - 引入职场晋升元进度（实习生→总监工位升级、防窥膜/隔断墙道具解锁）与不同行业主题关卡。
  - 构建每日全球同局盯梢节奏挑战赛，生成带高光时刻回放的“摸鱼日报”分享图。

---

<a id="game-xiyang-youhang-astra"></a>
### 夕陽郵航 (Sunset Airmail) (`xiyang-youhang-astra`)

- **分类**: action, puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Canvas 2D, SVG, HTML5, CSS3, Web Audio API
- **四维评分**: 综合 **5/10**（玩法 4.5 · 视听 4.5 · 手感 5 · 代码 6）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=8
- **静态规模**: 8 文件, 524.1 KB, 364 行
- **一句话总评**: 街机外壳与无障碍工程细腻，但因 ../../assets/ 路径硬编码 404 且无降级方案导致本地完全卡死。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/xiyang-youhang-astra/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/xiyang-youhang-astra/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 8 个文件（364 行代码，约 524.1 KB，未混淆），由 index.html 街机框体、style.css 与 268 行自包含 game.js 组成，另有 5 张位图（title.webp、background.webp、player.png、stamp.png、cloud.png）被镜像存放在 __origin__/ai-game-duel/assets/。game.js 采用清晰的状态机（title/play/paused/lost/won）、ResizeObserver 动态分辨率（DPR 上限 2）与 60 秒横版卷轴躲避收集循环。
- **代码亮点**:
  - 无障碍与移动端细节到位：支持 prefers-reduced-motion 减弱动效、aria-live 实时播报（#announce）、setPointerCapture 相对拖拽触控与 WASD/方向键双端操控，并通过 visibilitychange 与 blur 自动暂停。
  - 数值节奏紧凑明确：内置 8 段开场定序波次（line=[.53,.33,.53,.70,.41,.24,.62,.78]）引导玩家熟悉航线，连续收集 3 枚邮票触发 150 分邮戳奖励，1.65 秒受击无敌帧与 3 颗爱心容错设计合理。
- **缺陷与风险**:
  - 致命资源路径耦合缺陷：game.js 的 boot() 通过 ../../assets/... 请求 5 张图像，index.html 航线图鉴同样引用 ../../assets/stamp.png 与 cloud.png；在本地镜像目录结构下全部解析为服务器根路径 /assets/ 触发 8 次 404，且 catch 分支将 loaded 锁死为 false 并禁用开始按钮（launch.disabled=true），无任何 Canvas 矢量兜底绘制导致游戏完全无法开局。
  - 音频与内容深度偏薄：仅使用单一 OscillatorNode（tone()）播放正弦/三角波短音效，缺乏背景音乐；敌人类型仅有上下正弦微幅晃动的雷云，60 秒单局后缺乏后续航线关卡。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩状态 playable_with_warnings，帧率 62 FPS，但因 8 个 /assets/*.png|.webp 资源全部 404，界面弹出“無法載入飛行圖像，請重新整理頁面。”，像素变化率 pixelDiffPct 为 0%，游戏无法进入飞行阶段。
- **画面与 HUD**: 01_initial.png 与 02_active.png 完全一致：外围“貓掌遊戲室”深紫街机面板、得分/最高紀錄/三颗像素红心、底部“橘灣郵局 → 日落燈塔”进度条与操作指南图标排版精致；但主舞台 Canvas 因图片解码失败呈纯紫渐变空背景，且“開始飛行”按钮处于禁用灰态，实际飞行画面在本地不可见。
- **玩法与手感**: 从源码逻辑推演，其 60 秒飞行+连击集章+触摸拖拽手感对轻度手机端玩家十分友好，但当前本地部署必须先修复资源路径或增加矢量绘制兜底才能实际体验。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 game.js（boot 函数）与 index.html 中的 ../../assets/ 路径修正为相对当前目录或支持可配置资产根路径（如 ./assets/ 或探测 __origin__ 回退），彻底消除 404。
  - 在 boot() 的 catch 兜底逻辑中实现 Canvas 2D 程序化矢量/几何图形替代绘制（小猫纸飞机、金边邮票、闪电雷云与晚霞渐变），确保即使图片离线或 404 时仍可解除 launch.disabled 正常开玩。
- **P1 中期玩法深度与内容扩展**:
  - 使用 Web Audio API 合成轻快的 Lo-Fi 晚霞背景旋律，并为“郵戳獎勵 ＋250”增加粒子拖尾与纸飞机翻滚特效。
  - 扩展多班航线关卡（如第 02 班夜航灯塔、强侧风气流、加速顺风带与可拾取护盾信封），打破 60 秒单局上限。
- **P2 长期架构与生态演进**:
  - 支持简繁中文与英文多语言切换，并在“貓掌遊戲室”框架下接入每日航线挑战与好友分数分享卡片。

---

<a id="game-eat-and-go"></a>
### 吃啥拉啥 (`eat-and-go`)

- **分类**: action, arcade, 3D, comedy | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, EffectComposer, Web Audio API
- **四维评分**: 综合 **5/10**（玩法 6.5 · 视听 6.5 · 手感 3.5 · 代码 7）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=12
- **静态规模**: 48 文件, 970.9 KB, 3,258 行
- **一句话总评**: 源码设计脑洞大开且实例化架构精良，但因相对路径 importmap 失效导致本地黑屏报错。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/eat-and-go/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/eat-and-go/02_active.png)

**1. 代码评审**
- **架构与实现**: 源码为未混淆的高可读性结构（48 个文件，总计约 994 KB / 3,258 行），核心逻辑集中在 479 行的 game.js 中：基于 Three.js 渲染与 EffectComposer + UnrealBloomPass 后处理，利用 mergeGeometries 与 InstancedMesh 高效合批渲染小兽“吞吞”、300 只级追兵、食物、7 种特化排泄物弹道及 5,000 粒子环形缓冲池（pPoints）；音频层将 Web Audio 锯齿波+LFO 颤音合成屁声（FARTS）与 33 条预生成中文 MP3 语音（voice/v00~v32.mp3 + voice/index.json）按优先级队列调度。
- **代码亮点**:
  - 极强的游戏性与喜剧表现力：设计了玉米（连发）、辣椒（喷火）、冰淇淋（AOE 冰冻）、豆子（毒气击退）、西瓜（巨型保龄球）、彩虹糖（全屏吸食+翻倍）与石头（触发 2.6 秒便秘积压并“一泻千里”爆发）7 种机制迥异的吃拉联动，配合“三连同款超级加倍”形成极佳策略爽感。
  - 性能意识出色：所有场景实体、碎块与树林全部采用 InstancedMesh + 顶点色与实例色渲染，无外部模型加载负担，并内置 window.__eat 自动代打调试接口。
- **缺陷与风险**:
  - 致命部署路径耦合缺陷：index.html 中的 importmap 使用跨上级相对路径 "three": "../vendor/three/build/three.module.js"，在作者 GitHub Pages 子目录结构下有效，但独立镜像部署后解析为 /games/vendor/... 触发 6 个核心模块 404，直接导致 game.js 动态导入失败（Failed to fetch dynamically imported module）。
  - 静态分析及源码显示缺少 visibilitychange 切屏自动暂停保护，且标题/结算切换依赖内联 style 属性选择器控制 #home 返回按钮显隐，略显脆弱。

**2. 试玩评测**
- **运行与性能**: 本地无头实测状态为 playable_with_warnings，虽然页面空帧 FPS 记为 62，但 canvasCount 为 0、pixelDiffPct 为 0%。因为 /games/vendor/three/... 等 6 个 Three.js 核心文件全部返回本地 404，触发 pageErrors 报错中断了 game.js 执行，导致 Three.js 画布未能创建。
- **画面与 HUD**: 01_initial.png 与 02_active.png 完全一致，画面仅显示 CSS 径向渐变背景与左上角一枚棕色“‹ 游戏厅”返回链接按钮，标题界面（#screen）与 3D 跑酷舞台完全未渲染出来。从 index.html 样式与 game.js 源码可确认原版具备竖屏限宽舞台、醒目顶栏得分/体力/肚子里三格队列及动画弹字特效，但本地实测均不可见。
- **玩法与手感**: 本地测试环境因模块加载中断而无法交互试玩；结合 game.js 完整逻辑评估，其核心操控为左右拖拽/指针跟随转向（兼容 A/D 与方向键），5 秒渐进式难度曲线与连吃三连机制上手零门槛且娱乐性极强，但必须先修复路径依赖问题才具备基本可玩性。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将 index.html 中 importmap 的 "three" 与 "three/addons/" 映射修正为包内自包含路径（如 ./vendor/three/... 或构建打包进单包），彻底消除跨目录相对路径导致的 404 白屏故障。
  - 补充 document.visibilitychange 暂停与恢复机制，避免玩家切出微信/浏览器后被后方追兵秒杀。
- **P1 中期玩法深度与内容扩展**:
  - 增加主动“憋气/冲刺”或“手动释放存货”按键，让玩家能把“三连”或“便秘积压”精准留到胖怪 Boss 贴脸时爆发，提升操作上限。
  - 丰富赛道中段视觉变化与阶段性 Boss 追兵形态，缓解 10 关之后单纯数值膨胀（1.33^(stageN-1)）带来的审美疲劳。
- **P2 长期架构与生态演进**:
  - 接入离线资源缓存与轻量化排行榜，记录“最高连击/最高关数/解锁全部屁种图鉴”，强化搞怪社交分享属性。
  - 拓展双人同屏合作或无尽 Boss Rush 模式，并将语音播报配置扩展为多方言/趣味音色包。

---

<a id="game-mall-action-opus"></a>
### Mall Action (Claude Opus 5.5) (`mall-action-opus`)

- **分类**: action, shooter | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: PixiJS, WebGL, WebGPU, Web Audio API, Gamepad API
- **四维评分**: 综合 **8/10**（玩法 8.5 · 视听 8 · 手感 8 · 代码 7.5）
- **实测遥测**: FPS=60, 像素变化=56.24%, Console Errors=0, Local 404=0
- **静态规模**: 11 文件, 646.0 KB, 1,257 行 (含压缩/打包 JS)
- **一句话总评**: 基于 PixiJS v8 的多场景复古商场动作游戏，玩法完整且 60 帧稳跑，惟引擎包体偏重。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mall-action-opus/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mall-action-opus/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 11 个文件（约 646.0 KB，1,257 行，含压缩打包 JS），基于 Vite + PixiJS v8 构建（含 WebGLRenderer、CanvasRenderer 与 WebGPURenderer 分片）。入口初始化 256x240 逻辑画布与最近邻缩放（scaleMode: 'nearest', roundPixels: true），通过场景堆栈（b.scenes）调度开屏、标题、主商场、俯视角店铺、地图、暂停、续关与结算场景，配合固定步长累加器 U1() 与过程生成像素图集 mg 及 Web Audio 合成器 u2()。
- **代码亮点**:
  - 渲染与状态管理成熟：全局应用自适应 CRT 滤镜（N1，支持 C 键切换并存至 mallAction.crt），通过 visibilitychange 重置步长累加器与按键释放（o.reset(), i.releaseAll()），有效防止切屏物理穿帮。
  - 玩法系统覆盖完整：包含屋顶滑索降落、多层电梯/扶梯穿梭、店铺搜寻与强光警报、续关倒计时（continues）、地图导览、Konami 秘籍与完整手柄映射。
- **缺陷与风险**:
  - 重度引擎冗余：为 256x240 像素游戏引入完整 PixiJS v8 运行时（甚至包含未启用的 WebGPURenderer 与 webworkerAll 分包），导致包体膨胀至 646 KB（约为同题材 Fable/Astra 版本的 5–6 倍），且触发静态扫描 hasEval=true 告警与 disposeCount=0。
  - 静态清单存在 1 处未使用的 assets/image.png 404 引用（运行时未触发报错），且缺乏移动端虚拟触控按键。

**2. 试玩评测**
- **运行与性能**: 本地实测状态 playable，768x720 窗口下稳跑 60 FPS，像素变化率 56.24%，Console Errors、Page Errors 与运行时 Local 404 均为 0。
- **画面与 HUD**: 01_initial.png 为 FLICKERSOFT PRESENTS 开屏，带有显著水平/斜向扫描线与暗角；02_active.png 呈现主角沿屋顶滑索入场，可见点阵星空、FOREVER 12、RADIOSHOCK、KGB TOYS、FOTO、SAM BADDY、SHARPER IMAGINE 与右侧扶梯及 2 楼巡逻特工，顶部 HUD（SCORE 000000 PKG 0/6、x3 生命与 R 指示器）直观，但 PixiJS CRT 滤镜在高亮店铺墙面上产生了较明显的斜纹摩尔纹。
- **玩法与手感**: 横版跳跃射击与俯视角房间搜寻切换流畅，电梯调度与地图目录（Shift/Tab）信息清晰；键鼠及手柄响应灵敏，但无屏幕触控控件且开屏动画略微延迟上手节奏。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 调整 CRT 滤镜参数（降低 lineContrast 或在 Resize 时确保扫描线周期与整数缩放倍率对齐），消除亮色店铺背景上的斜纹摩尔纹。
  - 移除构建配置中未使用的 WebGPURenderer / webworkerAll 模块与死链 assets/image.png，将首包体积裁剪 50% 以上。
  - 为 FLICKERSOFT 开屏增加按键快进跳过功能，并确保场景切换销毁临时 Container 时调用 destroy({children:true}) 防止显存泄漏。
- **P1 中期玩法深度与内容扩展**:
  - 新增移动端响应式虚拟按键布局，适配平板与手机浏览器。
  - 丰富特工敌人 AI 行为差异（如使用梯子追击、封锁电梯楼层）与更多商场可互动设施。
- **P2 长期架构与生态演进**:
  - 借助已有的 ?seed= 与 ?gallery=1 机制，打造随机楼层结构模式与官方图鉴展示页。
  - 增加速通分段计时器与无伤通关勋章系统，服务核心动作玩家。

---

<a id="game-escape-the-fable"></a>
### Escape the Fable (`escape-the-fable`)

- **分类**: puzzle, escape-room, first-person | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js (r187), WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 9 · 视听 8.5 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=43, 像素变化=97.88%, Console Errors=0, Local 404=0
- **静态规模**: 25 文件, 2385.5 KB, 85,192 行
- **一句话总评**: 工程与谜题生成俱佳的复古 3D 密室，附带求解校验与关卡工坊，堪称网页解谜标杆。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/escape-the-fable/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/escape-the-fable/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 25 个未混淆 ES Module 文件（总计 2,442,749 字节、85,192 行，含本地托管的 Three.js r187 `three.module.js` 与 `three.core.js`）。模块职责清晰：`main.js` 管理 `App` 生命周期、URL 哈希路由与背景巡游 `MenuScene`；`generator.js` 的 `generate()` / `build()` 采用“从出口逆向生长锁链树”的程序化生成算法，并借助 `manifest.js` 中的 `checkLevel()` 求解器验证房间 100% 可逃脱，同时叠加 `hidePhoto()` 找茬暗格与 `addAid()` 隐形墨水/放大镜机制；`world.js` 构建房间几何、光影、悬停高亮与动态开启动画；`player.js` 负责第一人称碰撞与视角；`editor.js` 提供完整关卡工坊。
- **代码亮点**:
  - 逆向因果链生成与实时可解性验证：`generator.js` 先生成出口锁具再递归将钥匙、撕裂纸条与密码线索藏入前置容器，并在 `build()` 与 `addAid()` 后多次调用 `checkLevel()` 校验，彻底避免死锁房。
  - 资源生命周期与防抖控制规范：`World.dispose()` 遍历释放几何体与材质（`disposeCount=13`），`main.js` 在 `setMode()` 切换时先销毁旧模式，`player.js` 对 `PointerLock` 瞬时跳变做了 `Math.abs(movement) > 250` 异常值过滤，并提供鼠标拖拽降级视角。
- **缺陷与风险**:
  - 缺少切屏自动暂停（`hasVisibilityPause=false`），玩家切换标签页后 `Game` 计时器仍会继续走表。
  - 渲染光照开销在软件 WebGL 下偏重：`world.js` 启用了 1024×1024 投射阴影的吊灯 `PointLight` 及最多 3 个额外道具点光源，本地无头试玩帧率为 43 FPS，移动端或核显设备帧率易进一步波动。
  - 触控交互仅停留在基础适配：`platform` 为桌面端，虽有 `hasTouchSupport=true` 标记，但标题页与第一人称移动仍高度依赖 `WASD` 与指针锁定，缺乏虚拟摇杆与移动端专属交互按键；另外存在 4 处 `innerHTML` 拼接（SVG/文本片段）及 `manifest` 静态扫描器误抓 `three.module.js` 内部路径导致的 20 条假性 404 记录。

**2. 试玩评测**
- **运行与性能**: 本地 1280×720 WebGL 单画布稳定运行，实测 43 FPS，像素非空白率 100%，点击“Play this room”进入房间后画面变化率达 97.88%，全程 0 个 Console Error、0 个 Page Error 与 0 个运行时本地 404 请求。
- **画面与 HUD**: 结合 `01_initial.png` 与 `02_active.png` 可见美术风格极其统一：标题界面的米白纸质卡片排版考究，右侧实时呈现衣帽架、木衣柜与带时钟表盘的旅行箱；进入“The Double Alibi (The Gumshoe's Office, 1947)”后，绿色条纹壁纸、木地板块纹理、旋转吊扇投影、桌面台灯、鹦鹉笼、保险箱与落地灯营造出浓郁的 1950 年代侦探室氛围。顶部 HUD（已开锁进度 `Locks opened 0/4`、计时、`Notebook (N)`、`Inventory (I)`、`Hint (H)`、`Menu`）与底部 `Pockets empty` 胶囊栏简洁克制、可读性极强。
- **玩法与手感**: 核心循环围绕“房间探索 -> 符号匹配线索 -> 笔记本推理/道具组合 -> 解锁保险箱与密码轮盘 -> 逃出大门”展开，符号映射（如星、月标识）显著降低了程序化密室的盲目感，渐进式 `Hint (H)` 与笔记本交互批注极大改善心流。指针锁定手感顺滑，但鼠标与键盘组合操作在触屏设备上门槛较高。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 `main.js` 监听 `visibilitychange` 事件，页面失焦时自动暂停游戏计时与音效，切回时平滑恢复 `last` 时间戳。
  - 在设置或菜单中增加画质开关（关闭额外点光源动态阴影或将阴影贴图降至 512×512），提升低配设备与无头环境的运行帧率至 60 FPS。
- **P1 中期玩法深度与内容扩展**:
  - 为平板与触屏浏览器补充浮层双指/虚拟摇杆及“点击准星交互”快捷按钮，补齐移动端可玩性。
  - 扩展主题道具库与组合谜题变体，并在结算面板增加每把锁的耗时拆解与推理路径回放。
- **P2 长期架构与生态演进**:
  - 依托已有的 `Editor` 关卡工坊与 `encodeShare()` URL/JSON 分享链路，建设社区密室种子广场与每日挑战排行榜。
  - 将内置 `innerHTML` 模板片段全部替换为安全的 DOM `createElement` 构造，并支持多语言本地化（含简体中文界面与谜题文本）。

---

<a id="game-santa-express"></a>
### Santa Express: Chimney Panic! (`santa-express`)

- **分类**: arcade, action, 3D飞行 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL 2, Web Audio API, Vite
- **四维评分**: 综合 **8/10**（玩法 7.5 · 视听 9 · 手感 8.5 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=91.23%, Console Errors=0, Local 404=0
- **静态规模**: 14 文件, 803.3 KB, 4,382 行 (含压缩/打包 JS)
- **一句话总评**: 月夜极光北欧雪村 3D 表现力出众，动态分辨率与资源回收机制成熟。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/santa-express/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/santa-express/02_active.png)

**1. 代码评审**
- **架构与实现**: 基于 Vite 构建的多文件生产包（14 个文件共 822.5KB，含拆分后的 three-core 与 three-renderer 模块及本地化 Barlow / Press Start 2P 字体）。采用双画布架构（背景天空 #sky 与 3D 场景 #world），内置 Low/Medium/High 三档画质设置，可根据帧耗时动态下调渲染分辨率（实测 1280×720 容器内自动渲染为 1152×648）。代码内含 52 处显式资源 dispose 调用，具备 visibilitychange 自动暂停与 Web Audio 程序化音效合成。
- **代码亮点**:
  - WebGL 工程素养优秀：包含 52 次几何体/材质释放（disposeCount=52）、DPR 上限钳位、三档画质调节与动态分辨率降档机制，兼顾流畅度与视觉上限。
  - 无障碍与多端适配完善：完整覆盖键盘（A/D/方向键/Space/Esc/P/M）、移动端虚拟按键（#touch-controls）、prefers-reduced-motion 自动跳过开场飞越，以及 aria-live 读屏播报。
- **缺陷与风险**:
  - 静态检测显示缺少固定时间步长（hasFixedTimestep=false）、标准 dt 钳位标志（hasDeltaClamp=false）及显式 window resize 监听标志（hasResizeHandler=false），高刷新率显示器下雪橇飞行与礼物下落物理速率可能随帧率波动。
  - 构建产物为混淆压缩包（isMinified=true），且实测 canvasCount 统计达 14 个（推测包含较多离屏程序化纹理画布），中低端移动设备需留意纹理显存占用。

**2. 试玩评测**
- **运行与性能**: 本地实测帧率稳定 61 FPS，主画布渲染 1152×648（100% 非空白），点击 START FLIGHT 后画面剧烈切换至 3D 飞行视角（pixelDiffPct 高达 91.23%），全程 0 Console Error、0 404。
- **画面与 HUD**: 01_initial.png 极具节日氛围：极光夜空、满月下驾着双驯鹿雪橇飞行的圣诞老人、灯火温暖的北欧雪景小镇与像素风「SANTA EXPRESS」主标题层次分明。02_active.png 进入追尾 3D 飞行视角，顶部紧凑仪表盘清晰展示 SCORE、COMBO ×1 与 0:59 倒计时，目标屋顶烟囱上方悬浮醒目的薄荷绿锁定环与「DROP!」气泡，雪橇拖尾星尘与雪地投影清晰，底部操作提示不遮挡核心视野。
- **玩法与手感**: 60 秒限时街机循环直觉易懂：左右转向对齐发光烟囱并在判定环变色瞬间按 Space 投递，连击最高叠至 ×5（每件 100×倍率），失误则重置连击。核心投递瞬间反馈爽快，但单局仅有单一赛道与单一礼物类型，中后期玩法变化偏少。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 为雪橇物理位移与礼物抛物线重力引入固定时间步长或严格 dt 钳位，并确保窗口 resize 时同步更新相机纵横比与渲染器尺寸。
  - 在连续失误或烟囱即将飞出视野时补充轻微的投掷轨迹预测光点，降低 3D 纵深透视带来的对齐误判。
- **P1 中期玩法深度与内容扩展**:
  - 增加赛道随机事件与变体：如顺风/逆风横风偏移、高分金色大烟囱、需要避让的云层/风筝障碍或短暂减速/磁吸道具。
  - 补充投递命中时的镜头微震、礼物滑入烟囱的烟花粒子及「差一点（Close!）」边缘判定容错奖励。
- **P2 长期架构与生态演进**:
  - 扩展「全球圣诞夜巡航」多主题关卡（如高山峡谷、海港灯塔镇）与每日同图种子排行榜（Daily Route Seed）。

---

<a id="game-mini-rpg"></a>
### Mini RPG (`mini-rpg`)

- **分类**: action, rpg | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Canvas 2D, Web Audio API, HTML5 Audio
- **四维评分**: 综合 **7.5/10**（玩法 8 · 视听 7.5 · 手感 7 · 代码 7.5）
- **实测遥测**: FPS=61, 像素变化=54.98%, Console Errors=1, Local 404=21
- **静态规模**: 21 文件, 58519.5 KB, 5,970 行
- **一句话总评**: 传统像素回合制内容扎实，意图预告与无尽塔出彩，但音频探测引发较多 404。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mini-rpg/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mini-rpg/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用非混淆、多文件传统脚本顺序加载架构，共 21 个文件、5970 行代码，总体积约 59.9MB（其中 Music 目录下 9 首 MP3 音频占约 59MB，如 ReefBoss1.mp3 达 11.7MB、TowerBoss1.mp3 达 8.1MB）。index.html 按序引入 data.js、sprites.js、maps.js、ui.js、audio.js、save.js、battle.js、tower.js、main.js 与 reef.js；渲染层以 320×240 为逻辑分辨率，在 main.js 的 draw() 中通过整数倍 SCALE 放大并关闭 imageSmoothingEnabled 保持像素锐利，配合 sprites.js 编程式绘制像素精灵与战区背景。逻辑层以 main.js 驱动探索与双端（键鼠）寻路交互，battle.js 实现前视回合制队列调度，audio.js 结合 HTML5 Audio 流式音乐淡入淡出与 Web Audio 方波/三角波/噪声即时合成音效。
- **代码亮点**:
  - js/battle.js 的 Battle.planIntent() 会在玩家下达指令前预先决策并标注怪物意图（如蓄力 Charging!、CATACLYSM > ALL、单体治疗、集结与 Prism Golem 每回合切换元素弱点），赋予传统勇者斗恶龙式回合制强策略博弈空间。
  - 内容与数值系统完整，data.js 与 tower.js、reef.js 构建了城镇、世界地图、迷宫、无尽之塔（包含楼层 TWISTS 规则与属性加成）以及多周目 NG+ 缩放体系，并支持 Ctrl+S 快捷存档与多槽位 localStorage 持久化。
  - 探索阶段在 main.js 中同时兼顾键盘连走、鼠标点击泛洪寻路（walkTo）及自定义 16×16 宝剑指针 SPRITES.sword 绘制，dt 做了 0.05s 上限钳位防止切屏时间步暴涨。
- **缺陷与风险**:
  - js/audio.js 的 Music.countTracks(place) 采用从 1 开始逐个实例化 Audio('Music/${place}${n}.mp3') 探测元数据直到触发 onerror 的机制来统计曲目数量，导致本地环境产生大量 Battle2.mp3、Dungeon2.mp3、World2.mp3 等 404 与 ERR_ABORTED 请求，加上缺少 MiniRPG.ico 触发了 Console Error。
  - 9 首背景音乐未做压缩或码率裁剪，整体资源高达 59.9MB；退出菜单调用 window.close() 触发浏览器脚本关闭窗口警告；autoFullScreen() 在首次按键或点击时强制申请全屏体验较突兀。
  - 缺少 visibilitychange 切后台暂停、devicePixelRatio 上限钳位及触控屏支持（hasTouchSupport 为 false），且未提供统一资源释放计数（disposeCount 为 0）。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩帧率稳定在 61 FPS，主画布分辨率 640×480，非空白像素占比 100%，交互前后像素变化率 diffPct 为 54.98%，无 Page Error；但受 MiniRPG.ico 缺失及 Music.countTracks 探测后续音轨影响，出现 1 条 404 Console Error、1 条 window.close 警告及 21 条本地资源 404/ERR_ABORTED 记录，运行状态为 playable_with_warnings。
- **画面与 HUD**: 结合 01_initial.png 与 02_active.png 可见，游戏采用纯正的复古像素美术风格：月夜紫红渐变晚霞、山峦剪影、高塔与地面草簇层次清晰，左侧三名英雄与右侧蓝龙对比鲜明。经典深蓝白边 RPG 菜单（CONTINUE/NEW GAME/LOAD GAME/OPTIONS/EXIT）与底部黑色说明条排版清晰、字号可读性良好；02_active.png 展现了画布随视口放大后的效果与屏幕中央悬停的宝剑指针，整体像素边缘无模糊。
- **玩法与手感**: 核心循环围绕城镇补给、大地图遇敌、看穿怪物意图的回合制战斗以及后期无尽塔/珊瑚深渊挑战展开，节奏偏向经典慢热型 JRPG。键鼠双操作（WASD/方向键、Z/Enter 确认、Tab 世界地图、左键寻路/右键菜单）逻辑自洽且响应迅速，但完全未适配手机端触控操作（无虚拟按键或触摸拖拽），更适合桌面浏览器游玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 重构 js/audio.js 中的 Music.countTracks，改用静态曲目清单或 JSON 配置直接映射各场景可用 MP3 数量，彻底消除运行期探测引发的大量 404 与 ERR_ABORTED；同时补齐 MiniRPG.ico 图标文件。
  - 补充 document.visibilitychange 监听器以在切后台时暂停音频淡出与计时器，并将 autoFullScreen() 改为默认关闭或仅通过菜单开关/F 键手动触发。
- **P1 中期玩法深度与内容扩展**:
  - 对 Music/ 下 9 首累计近 59MB 的 MP3 进行降码率/OGG 双格式压缩与按场景懒加载，显著缩短首次与切图带宽开销。
  - 为探索与战斗菜单加入移动端响应式触控虚拟十字键与大按钮交互，并增加战斗动画倍速切换（1x/2x/瞬间）以提升刷塔流畅度。
- **P2 长期架构与生态演进**:
  - 引入存档字符串导出/导入与版本迁移机制，方便玩家跨设备保留 NG+ 与无尽之塔进度。
  - 基于 data.js 与 maps.js 的纯数据表结构封装可视化地图/怪物/词缀编辑器，支持玩家自制关卡与规则挑战。

---

<a id="game-gabriels-sweet-town"></a>
### Gabriel's Sweet Town (`gabriels-sweet-town`)

- **分类**: explore, sandbox, kids | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: SVG, DOM, Web Audio API, PWA, ES Modules
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8 · 手感 8 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=96.33%, Console Errors=1, Local 404=0
- **静态规模**: 34 文件, 415.7 KB, 6,312 行
- **一句话总评**: 纯SVG+DOM模块化打造的儿童过家家离线沙盒，触屏交互温和流畅。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/gabriels-sweet-town/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/gabriels-sweet-town/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作由 34 个原生静态文件构成（415.7 KB，6,312 行未混淆 ES Modules），无任何第三方重型前端框架。核心引擎分为 main.js（标题/地图导航/背包/设置/PWA 安装）、scene.js（基于 SVG 与 CSS Transform 的横版娃娃屋物理引擎，含 GRAV = 2600 重力抛落、MAX_ITEMS = 90 上限、多点触控 pointers 映射及家具前后景与发光层分离）、avatar.js（多物种/发型/服饰/表情矢量捏人）、items.js（240 余件可交互道具）、store.js（localStorage 自动存取）、audio.js（8 小节和弦循环旋律调度器、拟声 SFX 与 SpeechSynthesis 语音朗读）以及 js/world/ 下 17 个独立可探索场景（Home、Sweets、Park、Market、Beach、School、Hospital、Bakery、Museum 等）。
- **代码亮点**:
  - 面向儿童与平板触屏的细节打磨极其用心：屏蔽双击缩放与长按菜单、支持安卓物理返回键 popstate 逐级退回、重置存档需长按 1.65 秒防止误触、移动端点击 Play 自动尝试全屏横屏。
  - 模块化组织清晰，17 个城镇场景拆分为独立 JS 文件并通过 kit.js 复用基础构件，方便后续零侵入扩展新地点；内置完整本地字体 fredoka.woff2 与纯矢量图标，渲染锐利且零外部 CDN 依赖。
  - 含 visibilitychange 与 blur 自动释放拖拽指针的保护机制（dropAllPointers），避免多点触控粘连。
- **缺陷与风险**:
  - js/main.js 第 286 行在页面加载后调用 navigator.serviceWorker.register('sw.js')，由于本地镜像未打包 sw.js 文件，导致控制台触发 1 条 404 脚本拉取错误（localRunStatus 为 playable_with_warnings）。
  - scene.js 等 UI 模块存在 26 处 innerHTML 模板拼接更新（虽通过 esc() 转义防注入），在家具频繁开关状态重绘或场景内接近 90 个动态道具同屏时，频繁重建 SVG DOM 节点容易在低端平板引发重排掉帧。
  - 缺乏内建的家长模式开关或多语言标签体系，低龄非英语母语儿童对少量文字提示（如 Settings/Tidy up）需要靠图标猜测。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩帧率 61 FPS，非 Canvas 纯 DOM/SVG 架构（2 个主 SVG 容器），非空白像素占比 100%，点击“▶ Play”进入公园场景后像素变化率 diffPct 达 96.33%；无 Page Error 与本地资源 404，但有 1 条 Console Error（获取 sw.js 返回 404）。
- **画面与 HUD**: 结合 01_initial.png 与 02_active.png 可见，整体美术色彩明快温馨、圆润有亲和力：01_initial.png 展示粉蓝渐变的糖果天空、飘浮甜点 emoji、白边粗体“Sweet Town”标志、大号绿色“▶ Play”按钮以及挥手微笑的矢量主角 Gabriel；02_active.png 进入了“Park 公园”场景，微笑太阳、秋千、滑梯、白色篱笆、蓝蝴蝶与足球篮球清晰锐利，四角布置超大圆角图标按钮（地图、整理复位、跨场景背包、角色召回托盘），文字极少、对比度极高，完美契合儿童视听习惯。
- **玩法与手感**: 无输赢压力、全自由“拖拽+点击互动”过家家体验：人物可以坐上秋千、滑下滑梯、戴上墨镜、拿取食物进食，家具可开合开关，任何物品放进右上角背包即可跨 17 个场景携带，还能随时打开捏人编辑器自由换装。桌面鼠标拖拽与平板多点触控响应灵敏，唯一缺憾是缺少引导性的小故事任务或 NPC 自动漫游反应，单人长时游玩全靠想象力驱动。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补齐标准离线缓存文件 sw.js（或在部署缺失时先用 HEAD 探测/构建注入开关），消除浏览器控制台 404 报错并兑现完整 PWA 离线安装体验。
  - 将 scene.js 中高频互动家具的 redraw(f) 从整段 innerHTML 替换优化为预设 SVG 子节点的属性/类切换，降低低端移动设备 DOM 重绘卡顿。
- **P1 中期玩法深度与内容扩展**:
  - 加入多语言切换（简体中文、西班牙语、日语等）以及更丰富的跨场景互动彩蛋（如在面包店烤好的甜点带到公园野餐触发 NPC 开心反应）。
  - 增加“基础情景小引导/拍照留念相册”功能，帮助年龄更小的儿童快速发现隐藏机关（如医院诊疗、博物馆展品互动）。
- **P2 长期架构与生态演进**:
  - 提供二维码/本地编码一键导出与分享自建角色造型和房间布置方案，方便家庭多台平板间互传角色。
  - 探索同屏双人分屏协作互动优化，提升家长陪伴亲子游玩的乐趣。

---

<a id="game-scrub-master"></a>
### 搓澡大师 (`scrub-master`)

- **分类**: puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7/10**（玩法 7.5 · 视听 6.5 · 手感 6.5 · 代码 7）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=10
- **静态规模**: 25 文件, 808.3 KB, 1,717 行
- **一句话总评**: 实时泥垢纹理与泥条物理极具创意，工程结构精干但本地因依赖404未渲染。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/scrub-master/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/scrub-master/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目25个文件（约827.6 KB、1,717行），由75行index.html、311行30.4 KB的game.js以及11条voice/v00–v10.mp3语音构成。在同系列作品中技术亮点最为突出：domeGeo()通过超椭圆参数（NP=3）生成带UV映射的穹顶形背部网格，配合48x66 Float32Array泥垢场（dirt）实时刷写THREE.DataTexture（dirtTex）叠加至背部皮肤上；累积搓掉的泥量按阈值生成多达260根胶囊体泥条InstancedMesh（noodleMesh）并沿曲面外法线滑落床沿，另有PMAX=2600的自研ShaderMaterial粒子系统渲染浴池热气、泡泡与水花。
- **代码亮点**:
  - 搓泥可视化与手感机制扎实：污垢按浓度呈现浅泥与深色“老泥”斑块（blob），搓动时精确沿椭圆形刷头半径逐格削减dirt值、实时计算93%清洁度达标线，并转化为具象飞溅的棕色泥条，解压感与真实感极强。
  - 障碍与爆发节奏张弛有度：红色痛点（sores）周边预留无泥安全区避免误判、触碰仅扣2秒并抖动惩罚；随机刷出的粉红香皂可触发6秒“泡泡时间”（放大刷头1.7倍、效率翻倍并喷洒发光泡沫粒子）。
- **缺陷与风险**:
  - 本地镜像因../vendor/three/路径404未能加载game.js；性能细节上，updateParticles()每帧全量标记2,600顶点3个GPU属性为needsUpdate=true，且搓动过程中paintDirt()每帧全遍历3,168个像素并重传DataTexture。
  - game.js第275行存在无效死表达式`n.x + cust.position.x * 0`（致顾客进退场时泥条不随身体平移），且与同系列一样缺少visibilitychange后台暂停。

**2. 试玩评测**
- **运行与性能**: 本地试玩统计FPS 62、nonBlankPct 100%，状态为playable_with_warnings，但实际canvasCount=0、pixelDiffPct=0%，共有10条/games/vendor/three/...的404网络错误与1条game.js动态加载Page Error，未能启动Three.js主循环。
- **画面与 HUD**: 实测01_initial.png与02_active.png仅展示蓝绿色澡堂背景色与左上角“‹ 游戏厅”按钮。依据index.html与game.js源码可知，正式界面配备时间条、带93%白线刻度（#cbar u）的清洁度进度条、顾客幽默称号及绿色条纹搓澡巾跟随手势。
- **玩法与手感**: 因本地脚本未执行无法在截图中体验，但从scrub()物理参数来看，基于路径长度L与连续搓动连击流（flow）计算除垢效率并避让痛点，加上逐位缩短限时（最低12秒）与加厚老泥的递进曲线，极适合移动端单指往复擦拭交互。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复importmap依赖路径以恢复本地运行，修正game.js:275泥条位置计算并加入仅在粒子/污垢脏标记触发时才上传GPU纹理与缓冲区。
  - 增加visibilitychange切后台暂停与UI静音开关，完善基础运行健壮性。
- **P1 中期玩法深度与内容扩展**:
  - 引入多阶段工具切换（粗搓巾去老泥、香皂起泡、花洒冲洗收尾）与不同顾客个性反应（怕痒扭动位移的痛点）。
  - 为顾客背部增加晒伤脱皮、拔罐印或纹身等视觉变体，增强持续游玩的视觉新鲜感。
- **P2 长期架构与生态演进**:
  - 拓展“东北澡堂经营”元玩法，允许用小费升级浴床、解锁红酒浴/牛奶浴特效并招揽稀有顾客。
  - 封装共用的WebGL渲染与粒子底层，支持导出顾客“前/后对比”战绩卡片。

---

<a id="game-earthfm"></a>
### EarthFM · Listening Game (`earthfm`)

- **分类**: puzzle, music, 数据可视化 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Next.js, React, Turbopack, Canvas 2D
- **四维评分**: 综合 **5.5/10**（玩法 5 · 视听 6.5 · 手感 5 · 代码 5.5）
- **实测遥测**: FPS=62, 像素变化=29.75%, Console Errors=0, Local 404=0
- **静态规模**: 47 文件, 3853.2 KB, 90 行 (含压缩/打包 JS)
- **一句话总评**: NASA 地球数据听觉化立意新颖，但本地镜像缺失 JS 分片与音频资源导致无法进入正戏。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/earthfm/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/earthfm/02_active.png)

**1. 代码评审**
- **架构与实现**: 基于 Next.js + React + Turbopack 构建的 Web 应用（镜像包共 47 个文件 3.95MB，其中 figma/map.png 占 2.37MB，另包含 20 张 1885–2023 年 NASA 地球热力/海平面/夜间灯光/山火观测照片）。JS 分片代码（isMinified=true）中可见其依赖外部 .wav/.ogg 音频文件及可选的 SpeechRecognition 语音指令接口（麦克风按钮），但本工程未包含 Web Audio 合成逻辑（hasAudioApi=false）。
- **代码亮点**:
  - 题材跨界具有公益科普价值：将 NASA 地球信息中心的夜间灯光（Lights On）、海平面上升（Rising Seas）、山火季（Fire Season）与北极变暖（Arctic Heat）四组观测数据转化为听音配对谜题。
  - 界面与无障碍结构规范：SSR HTML 保留了完整的语义化进度条（ol.ht4rga_progress）、aria-live 实时字幕播报（DzN5-W_caption）与键盘快捷键设计（1–4 答题、Space 重播）。
- **缺陷与风险**:
  - 静态镜像存在严重路径与资源断裂：manifest 显示 status="partial_assets"，5 个核心 Turbopack JS 分片返回 404（包括缺失 /_next/ 前缀的 static/immutable/chunks/*.js 与双重前缀路径 /_next/static/immutable/chunks/static/immutable/chunks/42-edrzopazl3.js），且实际游戏所需的 .wav/.ogg 数据声化音频文件未被镜像到本地。
  - 视口缩放适配存在硬伤：index.html 内写死 1440×900 固定容器尺寸（ht4rga_scaler，style="transform:scale(1);width:1440px;height:900px"），在常规 1280 宽屏或未水合状态下导致右上角「Score 0/4 · 0 pts」与左侧返回按钮被严重裁切。

**2. 试玩评测**
- **运行与性能**: 本地实测虽然运行状态记录为 playable（62 FPS，0 Console/Page Error），但受限于 5 个 Turbopack JS 分片在抓取阶段 404（partial_assets）导致 React 客户端水合未能完整激活：试玩触发 Start 按钮点击后画面仍停留在初始引导卡片（29.75% 的 pixelDiffPct 仅来自页面局部偏移与背景地图微移），未能真正进入四轮听音关卡。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均呈现世界卫星地图底图叠加米白色圆角问答卡片的杂志级极简美学，顶部 4 个胶囊形关卡进度标签清晰；但两张截图均可见 1440px 固定缩放容器超出屏幕边界——01_initial.png 右上角 Score 仅露出「S」，02_active.png 右上角也仅能勉强看到「Score」字样，构图在非 1440×900 视口下溢出明显。
- **玩法与手感**: 从引导文案、快捷键（1–4 选择、Space 重听）及语音交互提示来看，核心体验强调「先听参考数据集音色/节奏变化，再辨识神秘音频对应年份或数值」；但由于本地版本既无法通过 Start 跳转且缺少离线音频素材，完整试玩手感在本地环境下无法验证。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复 Next.js/Turbopack 静态导出或资源基路径问题（消除 /static/ 与 /_next/static/ 前缀错位），并将全部 .ogg/.wav 声化音频打包随静态资源一起分发。
  - 将 1440×900 写死尺寸的 .ht4rga_scaler 改为响应窗口尺寸的动态 CSS transform 缩放或流式 Flexbox 布局，解决不同分辨率下右上角分数栏被裁切的问题。
- **P1 中期玩法深度与内容扩展**:
  - 在音频播放阶段于界面中央加入实时频谱/波形可视化反馈，帮助没有佩戴高端耳机的用户通过视觉辅助分辨音高与节奏差异。
  - 在每一轮猜词揭晓答案时，利用已加载的 20 张 NASA 历史对比图制作滑动对比（Before/After Slider）与简短科普卡片。
- **P2 长期架构与生态演进**:
  - 接入可编程的 Web Audio API 实时数据声化引擎，直接读取开源气候 CSV/JSON 时序数据即时合成声音，摆脱对预渲染静态音频文件的强依赖，并支持更多地球观测主题。

---

<a id="game-rufus-crush"></a>
### Rufus Crush (`rufus-crush`)

- **分类**: puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: WebAssembly, WebGL2, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 7.5 · 手感 7.5 · 代码 7.5）
- **实测遥测**: FPS=61, 像素变化=21.2%, Console Errors=1, Local 404=0
- **静态规模**: 7 文件, 2548.2 KB, 1,957 行
- **一句话总评**: Rust/WASM驱动的千关离线三消，PWA完备但受限于404脚本及竖屏黑边。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rufus-crush/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rufus-crush/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目极为精炼，仅7个文件（约2,609 KB），核心为Rust基于macroquad/miniquad编译而成的2,431 KB单文件rufus-crush.wasm，搭配1,777行engine.js WebGL2/Audio运行时胶水层、93行rufus.js自定义插件桥及manifest.webmanifest PWA清单。rufus.js通过miniquad_add_plugin向WASM暴露localStorage读写（rufus_save/rufus_load，含隐私模式容错）、震动反馈（rufus_vibrate）、刘海屏安全区测量（#safe env(safe-area-inset-*)）以及劫持包装window.AudioContext实现visibilitychange切后台自动静音恢复。
- **代码亮点**:
  - 离线PWA与移动端工程细节扎实：单WASM包体积控制得当且零外部网络依赖，rufus.js专门处理了iOS/移动端Safari音频上下文挂起唤醒（pointerdown/touchend/keydown触发resume）、切屏静音以及WASM动态内存切片解码（.slice()规避TextDecoder在可增长Shared/WASM内存上的限制）。
  - 加载体验友好：index.html在WASM下载初始化期间提供CSS弹跳网球加载动画与错误兜底文案，并通过rufus_ready钩子平滑淡出卸载。
- **缺陷与风险**:
  - rufus.js第90行强制注册navigator.serviceWorker.register('sw.js')，但本地镜像缺失sw.js文件，导致控制台固定出现1条404报错（A bad HTTP response code (404) was received when fetching the script.）。
  - engine.js默认将high_dpi设为false（dpi_scale恒返回1.0），高分屏下画布清晰度受限，且全游戏UI均由Rust绘制于单张#glcanvas内（DOM文本与SVG为0），既不利于无障碍读屏也使自动化点击难以精准命中PLAY按钮。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩稳定运行于61 FPS，1280x720 WebGL2主画布渲染正常（nonBlankPct达99.99%），无Page Error且无游戏内素材404，仅因缺失sw.js触发1条Console Error。因界面无DOM按钮导致clickedStart为null，脚本居中点击触发了标题页宠物抚摸彩蛋，pixelDiffPct达21.2%。
- **画面与 HUD**: 01_initial.png展现精致的美式卡通2D美术风格：骨头造型“RUFUS CRUSH”标题牌、憨态可掬的黑色拉布拉多Rufus、草地栅栏与阳光射线层次清晰，绿色PLAY与蓝色NORMAL难度按钮对比度高。02_active.png可见居中点击后画面周围漂浮着网球、骨头与毛绒玩具，右下角实时统计“boops: 2”。但在1280x720横屏桌面下，两侧留出大面积纯绿空白边栏，缺乏背景装饰适配。
- **玩法与手感**: 结合官方档案与标题页元素可知，游戏提供Easy/Normal/Hard三档步数难度与1,036道以Rufus日常生活为线索的关卡（前36关手工绘制+后续28天共1,000关循环），支持滑动或双点交换消除，标题页“Tap Rufus. Go on.”交互彩蛋极具亲和力，整体非常适合手机竖屏离线消遣。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补齐sw.js离线缓存脚本或在注册前探测文件存在性，彻底消除404 Console Error；在engine.js中开启high_dpi支持并将DPR上限钳制在2，提升Retina屏渲染锐度。
  - 为1280x720等宽屏桌面端增加居中手机边框或延伸草地/公园全景背景，替代当前略显单调的纯绿两侧填充。
- **P1 中期玩法深度与内容扩展**:
  - 通过透明DOM语义层或键盘快捷键映射暴露PLAY/难度/选关入口，改善桌面端键盘体验与无障碍可读性。
  - 在前36关之外的1,000个程序化关卡中引入周期性主题机制轮换（如水坑障碍、飞盘特殊消除道具），缓解长线重复感。
- **P2 长期架构与生态演进**:
  - 在Rust层扩充Rufus互动养育小窝（消耗关卡通关星数解锁项圈、玩具与皮肤），放大IP情感羁绊。
  - 增加每日统一随机种子挑战关与本地/社交分享战绩卡片，提升留存与口碑传播。

---

<a id="game-the-long-climb"></a>
### The Long Climb (`the-long-climb`)

- **分类**: strategy, explore, 3D开放世界, 商业模拟 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **7.5/10**（玩法 8 · 视听 6.5 · 手感 7 · 代码 7.5）
- **实测遥测**: FPS=61, 像素变化=5.24%, Console Errors=0, Local 404=0
- **静态规模**: 8 文件, 124.1 KB, 1,669 行
- **一句话总评**: 以黄仁勋创立 NVIDIA 为蓝本的 3D 开放世界商战模拟，系统硬核但跨纪元镜像缺失。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-long-climb/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/the-long-climb/02_active.png)

**1. 代码评审**
- **架构与实现**: 8 个文件共 127,108 字节（1,669 行未压缩代码）：index.html 按 ?era=N 动态加载对应纪元脚本，当前本地含 js/era1/data.js（10 处硅谷地标与 6 位线索 NPC）、js/era1/sim.js（469 行核心经营与流片状态机，含 tickDay、burnWeek、runway、tapeout、pitch、bridge、manage 及 localStorage 永久死亡 wipe()）、js/world.js（309 行 Three.js 低多边形硅谷开放世界，半宽 B = 170，含交通车辆 cars、行人 peds、任务信标 beacon 与 Canvas 2D 小地图 minimap）、js/games.js（VC 限时问答 battle 与 Flow 风格芯片布线谜题 routing/generate）、js/ui.js、js/heart.js（Web Audio 音乐与员工同步）以及 js/main.js（双指捏合缩放、触摸虚拟摇杆 joyMove 与 rAF 主循环）。
- **代码亮点**:
  - 商业与工程权衡高度贴合芯片创业史实：NV1 阶段必须在二次曲面（2200 工作量）与三角形（1800 工作量）之间抉择，流片成功率由公式 Math.exp(-S.bugs / (nv ? 10 : 8)) 决定，且可花费重金前往 IKOS Systems 购买硬件仿真器把已知 Bug 显性化并使验证效率提升 3 倍。
  - 输入与屏幕适配考虑周全：main.js 通过 pointerId 独立追踪相机旋转、双指捏合缩放与左下角模拟摇杆（推至边缘自动切换奔跑），在移动端与桌面键鼠间切换自然，且 world.js 针对粗指针设备将 DPR 上限降至 1.5 以控制 GPU 负载。
- **缺陷与风险**:
  - 本地镜像完整度与资源引用存在明显缺口：index.html 允许切换 Era 1/2/3（?era=1..3），但本地仅镜像了 js/era1/ 目录（era2 与 era3 缺失），且 manifest 记录了根路径 /data.js 与 /sim.js 的 404 失败请求。
  - 内存与生命周期管理较粗放：staticAnalysis 显示 disposeCount 为 0，缺乏 document.visibilitychange 暂停保护（切屏期间 realtime 仍可能受状态影响），且依赖外部 cdnjs.cloudflare.com 加载 Three.js，离线或弱网环境下首屏会降级报错。

**2. 试玩评测**
- **运行与性能**: 本地实测以 61 FPS 流畅运行，无控制台错误、无页面异常且无本地 404（状态 playable）；主画布 1280×720 有效渲染率 99.67%，像素变化率 5.24%（背景 3D 车辆与行人持续运动，但自动化试玩脚本点击了 Era 1 卡片而非 New run 按钮，未能关闭开场弹窗）。
- **画面与 HUD**: 01_initial.png 与 02_active.png 均展示深色半透明居中卡片覆盖在低多边形 3D 硅谷街景之上，顶部清晰列出 Era 1（1993–1997 Thirty Days）、Era 2（1998–2008 The Bet）与 Era 3（2012–2026 The AI Era），红框醒目警示 Permadeath 永久删档机制，绿色高亮 New run 按钮与键位说明排版整齐；背景建筑（如黑绿条纹的 NVIDIA 办公楼）、松树与路面车辆轮廓分明，但几何体较为基础。
- **玩法与手感**: 核心玩法将开放世界跑图探索（寻访线索 NPC 与纸条）、限时融资话术博弈（battle）、芯片布线小游戏（routing）与研发/验证人力分配（manage）有机串联，压力感与历史代入感俱佳；缺点是跑图阶段移动距离较长且互动集中在弹窗菜单，中后期重复跑地点略显繁琐。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补齐 Era 2 与 Era 3 脚本或对未镜像的纪元入口增加禁用状态与提示，同时清理 index.html 中残留的根路径 404 脚本引用并内置本地 Three.js 备选。
  - 补充 visibilitychange 事件暂停与失焦自动冻结计时（确保切屏不误扣现金与天数），并显式优化开场焦点顺序以支持回车直接开启 New run。
- **P1 中期玩法深度与内容扩展**:
  - 为 3D 硅谷地图增加重要地标快速传送（如已访问建筑从地图/日志直接通勤）并丰富建筑内部或过场动画，减少后期在相同道路间往返跑图的枯燥感。
  - 在 HUD 增设实时现金流/周烧钱预警柱状图与 Bug 风险趋势提示，降低新玩家因误判 Runway 而突然永久破产的挫败感。
- **P2 长期架构与生态演进**:
  - 加入不同战略流派的二周目挑战模式（如「无 VC 纯天使流」「激进流片赌徒流」）与多结局档案墙，并提供中文化本地化词库以扩大中文玩家受众。
  - 开放可扩展的 JSON 创业剧本接口，让社区创作并体验其他硬科技/芯片创业史诗分支。

---

<a id="game-matchmaking-corner"></a>
### 相亲角速配 (`matchmaking-corner`)

- **分类**: puzzle, arcade, casual | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **5.5/10**（玩法 6.5 · 视听 6 · 手感 4.5 · 代码 6）
- **实测遥测**: FPS=42, 像素变化=0%, Console Errors=1, Local 404=2
- **静态规模**: 11 文件, 748.5 KB, 307 行
- **一句话总评**: 题材接地气且卡片逻辑清晰，但镜像 importmap 路径断链导致本地直接无法启动。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/matchmaking-corner/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/matchmaking-corner/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目包含 11 个文件（总计 766,505 字节、307 行可读代码）：`index.html`（89 行）负责竖屏卡片 DOM 结构与 importmap 定义；`game.js`（209 行，23.4 KB）整合 Three.js 公园相亲角 3D 背景、条件池生成器 `reqPool(lv)`、Canvas 2D 头像绘制 `drawFace()`、左右划卡状态机 `decide()` 与 Web Audio/MP3 语音播报 `say()`；另有 7 段 MP3 语音（`voice/v00.mp3`–`v06.mp3`）及镜像至 `__origin__/everyday-game/vendor/three/build/three.module.js` 的依赖文件。
- **代码亮点**:
  - 筛选题面生成有针对性：`nextCard()` 最多进行 400 次采样，刻意保证不合适候选人仅违背 1 条要求（`fails === 1`），且条件随委托人轮次从单条属性逐步升级到“有房或月薪 2 万以上”等复合逻辑。
  - 轻量化视听结合巧妙：用 3D 胶囊体与球体搭建会随语音摇晃的“大妈”和公园彩伞背景，配合 Canvas 2D 动态绘制秃顶/眼镜/叼烟/养猫等人物特征头像与合成音效，整体资源体量不足 800 KB。
- **缺陷与风险**:
  - 致命本地路径断裂：`index.html` 中 `<script type="importmap">` 仍指向 `../vendor/three/build/three.module.js`，在独立目录部署时解析为 `/games/vendor/three/build/three.module.js` 返回 404，导致 `import("./game.js")` 抛出模块加载错误，主游戏循环与开始页完全无法挂载。
  - 工程健壮性细节欠缺：`disposeCount=0` 且无 `visibilitychange` 暂停机制；存在 5 处 `innerHTML` 字符串拼接；生产代码末端暴露调试全局变量 `window.__match`。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩定性为 `playable_with_warnings`：由于 `/games/vendor/three/build/three.module.js` 404 与 `Failed to fetch dynamically imported module: .../game.js` 报错，游戏主逻辑未执行，`pixelDiffPct` 为 `0%`，检测到的 `primaryCanvas` 仅为隐藏卡片内默认尺寸 152×152（CSS 宽高 `0×0`）的 `#face` 画布，控制台与页面均存在报错。
- **画面与 HUD**: 实测 `01_initial.png` 与 `02_active.png` 完全一致，画面仅显示深酒红色径向渐变背景及左上角 `< 游戏厅` 返回按钮，无法呈现标题页与游戏内卡片。由源码 `index.html` 样式推断，原版采用竖屏居中的 `#stage`（最大宽 `H * 0.62`）、暖黄条件便签 `#want` 与红绿划卡盖章动画，若修复依赖路径后可读性尚可。
- **玩法与手感**: 受本地模块加载失败阻断，本次未能在实机环境下触发划卡与倒计时流程。从 `game.js` 逻辑审阅，玩法融合“记忆累积/多条件逻辑核对”与快节奏左右划卡（支持触摸拖拽、按钮点击与 `A/D`/方向键），单卡限时由 `6.2 - auntN * 0.32 + reqs.length * 0.7` 秒动态收紧，三次失误即结束，适合移动端碎片时间游玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复 `index.html` 的 importmap 路径为当前镜像相对路径（`./__origin__/everyday-game/vendor/three/build/three.module.js`）或打包内联 Three.js，彻底消除本地 404 与白屏阻断。
  - 移除 `index.html` 中无效的外跳返回链接依赖与 `game.js` 调试对象 `window.__match`，并增加模块加载失败的友好降级提示。
- **P1 中期玩法深度与内容扩展**:
  - 加入 `visibilitychange` 自动暂停倒计时，并将 `innerHTML` 渲染候选人属性与连击提示改为 `textContent` / DOM 节点复用。
  - 拓展更多相亲角趣味事件卡（如亲戚临时加码条件、伪造条件需要仔细对比头像细节的“照骗”候选人）以拉长中后期新鲜感。
- **P2 长期架构与生态演进**:
  - 支持用户自定义择偶条件清单生成挑战房，结合排行榜与微信/社交分享战绩卡片提升传播度。
  - 将语音片段扩充至支持 Web Speech / 更丰富的方言配音包，并加入无语音纯字幕静音模式。

---

<a id="game-kirimodoshi"></a>
### 切りもどし ― 鋏と春の小さな鉢 (Cutting Back) (`kirimodoshi`)

- **分类**: puzzle, casual | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=61, 像素变化=32.83%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 63.2 KB, 1,129 行
- **一句话总评**: 独具和纸墨韵的盆栽修剪解谜，顶端优势规则与零素材古筝合成音效精巧迷人。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/kirimodoshi/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/kirimodoshi/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目仅 5 个文件（总计 64,685 字节、1,129 行未混淆代码），结构极度精炼：`js/core.js`（`window.KIRI`，171 行）是零依赖的纯规则引擎，封装八向生长 `DX/DY`、斜枝防交叉 `diagKey()`/`crossKey()`、由高到低分配树势水分的 `budList()`/`plan()`、修剪后切口分叉出双芽的 `cut()` 与露珠增水计算 `vigor()`；`js/levels.js`（91 行）内置 11 关经过求解器校验 `par` 步数的关卡与 1 个“自由钵”沙盒；`js/audio.js`（92 行）合成古筝拨弦 `pluck()`、风铃 `bell()` 与反馈延迟混响；`js/game.js`（751 行）绘制程序化纤维和纸底纹、季节变化山峦与二次贝塞尔有机树干。
- **代码亮点**:
  - 解谜规则直觉又严谨：`core.js` 将真实园艺的“顶端优势”抽象为“水优先供给高位芽，次优先同高度左侧芽”的确定性优先级排序，配合 `plan()` 在画面上实时虚线预览哪些芽将生长、哪些会眠芽或被挡住。
  - 程序化美术与视觉动态细腻：启动时离线生成含 2600 条纤维的和纸 `paper` 画布，`drawTree()` 通过子树节点权重 `weights()` 动态计算枝干粗细平滑过渡，并带四季日轮色盘切换（`SEASON`/`SUNCOL`/`LEAFCOL`）。
- **缺陷与风险**:
  - 缺少触屏端专项优化（`hasTouchSupport=false`）：当前悬停剪刀图标、高亮预剪红枝及点选细枝均以鼠标指针交互为主，手机/平板触控容易误剪或缺少预览确认态。
  - 固定 1280×720 逻辑画布像素分辨率，在高分屏 Retina 显示器上未按 `devicePixelRatio` 重建高分位图（`cv.width=1280` 仅靠 CSS 缩放）；同时缺少 `visibilitychange` 后台音画暂停与非日语语言支持。

**2. 试玩评测**
- **运行与性能**: 本地 1280×720 Canvas 2D 运行稳定 61 FPS，像素非空白率 100%，进入关卡后像素变化率 32.83%，零 Console Error、零 Page Error 与零 404。
- **画面与 HUD**: 结合 `01_initial.png` 与 `02_active.png` 来看，美术构成极具美术馆质感：标题页右侧采用传统竖排明朝体“切りもどし”与朱红印章“盆”，木架上陈列 11 个标准钵与 1 个自由钵缩略进度，淡粉日轮与远山烘托出优雅的盆栽剪影；进入第一关“はじめの春”后，左区保留干净点阵网格、暖阳目标与红色剪刀光标，右区半透明和纸信息卡清晰展示春回数、名木目标（`3回まで`）、水滴余量（`(1つ あまり)`）、芽态图例与醒目的朱红“春を呼ぶ (Space)”按钮，底部深木桌面提示条阅读无压力。
- **玩法与手感**: “修剪枝条触发分叉 -> 预判水分分配与生长虚线 -> 呼唤春天生长 -> 让花开在阳光位置”形成极为禅意又烧脑的闭环；无限步数撤回 `Z` 与一键重开 `R` 消除了挫败感，而“名木”最少春回数的追求又提供了足够重玩深度。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 增加移动端触控两步确认交互（轻触枝条先显示待剪红线与虚拟剪刀，再次点击或按确认钮执行修剪）与热区放大，打通手机端可玩性。
  - 根据 `Math.min(devicePixelRatio, 2)` 缩放 Canvas 内部分辨率（同步缩放静态 `paper` 纹理），让高分屏下的明朝体文字与枝叶描边更加锐利。
- **P1 中期玩法深度与内容扩展**:
  - 补全英文与简体中文双语切换，尤其是将“水先给高芽”“斜枝不能交叉”等隐性约束以可视化动画提示呈现。
  - 在“自由钵”模式中增加花盆样式切换、花色选择与高清透明底/和纸明信片导出功能。
- **P2 长期架构与生态演进**:
  - 推出关卡代码分享与玩家自制盆栽挑战（支持放置石头 `#`、阳光 `*`、露珠 `o` 与目标春回数）。
  - 增加不同树种特性（如只长直枝的竹、下垂生长的柳枝）扩展后半程关卡机制变化。

---

<a id="game-maple-run"></a>
### MAPLE RUN (`maple-run`)

- **分类**: action, runner, 3D, WebGPU | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: PlayCanvas, WebGPU, WGSL, 3D Gaussian Splatting, glTF, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 9 · 手感 8 · 代码 8）
- **实测遥测**: FPS=61, 像素变化=94.06%, Console Errors=0, Local 404=0
- **静态规模**: 26 文件, 14402.0 KB, 18,140 行 (含压缩/打包 JS)
- **一句话总评**: WebGPU 与 3D 高斯泼溅骨骼驱动技术的先锋应用，秋日铁道跑酷视效惊艳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/maple-run/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/maple-run/02_active.png)

**1. 代码评审**
- **架构与实现**: 基于 PlayCanvas WebGPU 后端构建的 26 文件多资源包（总计 14.75 MB，主包 assets/index-BOMQwnVQ.js 已压缩约 1.86 MB）。最大技术亮点是自研 Worker 解码器（assets/binary-gsplat-worker-IIWrm3lB.js），支持解析多种压缩平面高斯泼溅角色格式（VFCHARB1、VSPLAT01、VIGGCHAR，含 fp16/q23 量化位置、球谐颜色及骨骼蒙皮权重），并与 15 个 .glb 动作片段（standing_idle、running、gen_sprint_1、roll 等）实时驱动蒙皮泼溅人物（Beat/Wukong/Muse/Conductor），铁道与红叶林场景则全部在启动时程序化生成，辅以 Web Audio API 合成音效。
- **代码亮点**:
  - 前沿图形技术落地：将 3D Gaussian Splatting 动态蒙皮角色与 WebGPU 计算/WGSL 着色管线带入浏览器跑酷游戏，兼具流畅帧率与独特写实人物质感。
  - 工程创新性强：支持通过“YOU”卡片调用 Viggle API 将玩家照片生成可游玩的高斯泼溅角色并本地持久化，且 index.html 内置基于 localStorage 选择英雄的智能 <link rel='preload'> 预加载。
- **缺陷与风险**:
  - 强依赖浏览器 WebGPU 支持（无 WebGL2 降级渲染器），在未开启或不支持 WebGPU 的移动端/旧版浏览器上无法游玩；此外静态分析未检测到 visibilitychange 自动暂停与显式 GPU 资源 dispose 释放计数。
  - index.html 依赖 fonts.googleapis.com 外部字体且脚本引用 Vercel Analytics（/_vercel/insights/script.js），在离线或网络受限环境下可能存在字体回退延迟。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 playable，在支持 WebGPU 的无头浏览器中稳定运行于 61 FPS，pixelDiffPct 达 94.06%，零 Console Error、零 Page Error、零本地 404，首屏到入局切换顺滑。
- **画面与 HUD**: 01_initial.png 呈现极具氛围感的黄昏秋叶车站：暖橙天光洒在三股铁轨与木质站台上，站长立于右侧站台，主角 Beat 站立在铁轨中央，左下角 4 张半透明角色卡片（BEAT/WUKONG/MUSE/YOU）与右下角朱红“出発 START”按钮构图平衡、日英双语排版雅致。02_active.png 进入漫天红黄枫叶隧道铁道跑酷，发光金叶、信号灯绿灯与紧追在镜头底部的站长层次分明，右上角超大衬线体里程数字“36”与倍率徽章醒目易读，底部按键提示条清晰不遮挡视线。
- **玩法与手感**: 核心为经典三线铁道无尽跑酷（换道、跳跃、翻滚、收集金叶、躲避列车与栅栏，同时被站长追逐），操控支持方向键/WASD 及移动端滑动点击；跑酷基础循环爽快直观，但在玩法机制差异化上仍偏传统地铁跑酷框架。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 添加 document.visibilitychange 自动暂停与 WebGPU device.lost 恢复提示，防止切屏后角色直接撞障失败。
  - 将 Google Fonts 字体子集本地化打包并确保外部统计脚本完全可选，消除纯离线环境下的网络请求依赖。
- **P1 中期玩法深度与内容扩展**:
  - 为 Beat、Wukong、Muse 三位内置角色设计差异化主动/被动技能（如筋斗云二段跳、滑板磁吸等），放大选角策略深度。
  - 扩充赛道机关与段落主题（如高架桥、隧道、平交道口动态列车与落叶阵风天气），丰富中后期跑酷节奏变化。
- **P2 长期架构与生态演进**:
  - 提供内置 WebGL2 传统网格角色回退模式或引导式云端录制视频导出，让非 WebGPU 设备用户也能体验并传播“YOU”自定义角色玩法。
  - 优化高斯泼溅资产的增量流式加载与缓存策略，进一步缩短首次唤醒“WAKING THE RUNNERS…”的等待时长。

---

<a id="game-fault-line-echoes-hkbbj1"></a>
### Fault Line Echoes (`fault-line-echoes-hkbbj1`)

- **分类**: action, explore, rpg | **托管方式**: self-hosted | **本地运行状态**: `needs_backend_or_media` | **技术栈**: Three.js, Rapier Physics, WebAssembly, glTF, WebGL, Canvas 2D, Web Audio API, WebRTC
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 8 · 手感 7.5 · 代码 7.5）
- **实测遥测**: FPS=27, 像素变化=96.15%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 7621.3 KB, 4,519 行 (含压缩/打包 JS)
- **一句话总评**: 集级联阴影与 Rapier 物理的 3D 开放冒险，实测 27 帧且联机依赖后端。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/fault-line-echoes-hkbbj1/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/fault-line-echoes-hkbbj1/02_active.png)

**1. 代码评审**
- **架构与实现**: 全作被打包为一个约 7.8MB（4519 行、已压缩混淆）的单文件 index.html，内嵌 Three.js、Rapier WASM 物理引擎、glTF 3D 资源、Web Audio 音频及 WebRTC P2P 联机模块。从代码摘要片段可见其内置大量自研 GLSL 着色器扩展：包括双级联太阳阴影（SUN_LIGHT_CASCADES 2 与 sampler2DShadow）、基于 breezeTime 与 groundOcclusion 的实例化草木随风摇曳/环境光遮蔽着色、程序化岩皮纹理与昼夜大气散射天空盒着色器，并显式包含 170 处 dispose 资源释放调用。
- **代码亮点**:
  - 技术栈深度在单文件网页游戏中罕见：融合 Rapier WASM 刚体物理与 Three.js 自定义级联阴影/程序化大气散射管线，搭建出包含主城白砥城与四大野外风貌区的无缝大世界。
  - 同时支持桌面键鼠指针锁定与移动端触控操作（虚拟摇杆+技能按键簇），具备完整的 localStorage 存档、静音控制与 170 处显式 GPU 资源回收（disposeCount 达 170）。
- **缺陷与风险**:
  - 静态指标显示缺少 dt 上限钳位（dtClamp 为 false）、未启用固定物理步长（fixedStep 为 false）且未实现切后台自动暂停（visibilityPause 为 false），同时缺失 pointerlockerror 容错回调。
  - 7.6MB 单文件内联体积导致首次解析与 WASM 初始化开销高，且级联阴影与大场景渲染在无头环境下实测帧率跌至 27 FPS，性能优化空间较大。
  - 联机房间服务依赖作者原托管后端信令服务（detectedBackendDeps 标记为 WebRTC / P2P，本地运行状态判定为 needs_backend_or_media），离线或本地镜像部署环境下无法体验多人联机合作。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器试玩主画布 1280×720，非空白像素占比 100%，点击「进入主城 · 白砥城」后像素变化率 diffPct 达 96.15%，全程 0 Console Error、0 Page Error 且无本地 404；但实测帧率仅 27 FPS（在双级联阴影与大场景负载下明显偏低），且因联机房间依赖外部信令服务，状态判定为 needs_backend_or_media。
- **画面与 HUD**: 01_initial.png 呈现出极具商业网游/RPG 格调的 3D 实景主界面：俯瞰雪白城墙、青绿穹顶宫殿与云雾群山，左上「断层回声 FAULT LINE ECHOES」、右上「世界志 / 行者 / 联机」导航、主 CTA 按钮及底部五大风貌区（白砥城、青雨林、白盐旱漠、古根丛林、断潮峡谷）实景预览卡精致度极高。02_active.png 进入主城广场第一人称视角（09:19 日间），低多边形 NPC 在石板广场巡游，顶部罗盘、左上时间地点、右下操作提示、左下状态栏（叶岚/机动近战、HP 100/100、回响 0%、饱食/水分）及底栏 Q 穿步/E 折返/C 余波掌/V 断线技能组结构清晰可读，唯第一人称双拳骨骼与手部造型略显朴素。
- **玩法与手感**: 单人部分涵盖白砥城剧情探索、野外四境委托与四套可切换战斗身手，结合生存饱食/水分指标与 4 技能连招具备扎实的可玩深度；端游级 UI 与手机横屏虚拟摇杆兼顾双端，但 27 FPS 的渲染压力及第一人称拳脚反馈仍制约了高速战斗流畅度。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在渲染设置中提供默认性能分级（如关闭或降至单级阴影贴图、动态调整视距与草木实例化密度），并将主循环补充 dt 钳位、固定 Rapier 物理步长与 visibilitychange 自动暂停，优先把帧率拉升至 60 FPS。
  - 补充 pointerlockerror 监听器，并在离线状态下点击「联机」按钮时给出清晰的本地单人模式提示。
- **P1 中期玩法深度与内容扩展**:
  - 升级第一人称武器与手臂动作模型，强化「穿步」「余波掌」等技能的打击顿帧、音效与粒子光效表现。
  - 在四大野外风貌区加入更多可交互地标、快速驿道传送指引与任务追踪罗盘标记。
- **P2 长期架构与生态演进**:
  - 将 7.6MB 单体包拆分为按区域流式异步加载的分包资源（动态懒加载 Rapier WASM 与各风貌区几何/贴图数据），大幅降低首屏加载时间与内存峰值。
  - 开源或支持可配置的轻量级 WebSocket/WebRTC 信令服务地址，使自托管部署也能完整开启多人联机合作委托。

---

<a id="game-mall-action-astra"></a>
### Mall Action (`mall-action-astra`)

- **分类**: action, shooter | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API, Gamepad API
- **四维评分**: 综合 **7/10**（玩法 8 · 视听 8 · 手感 6 · 代码 7）
- **实测遥测**: FPS=3, 像素变化=53.15%, Console Errors=0, Local 404=0
- **静态规模**: 10 文件, 104.6 KB, 3,868 行
- **一句话总评**: 像素美术与代码结构最清澈的《商场特工》实现，但无缓存逐像素 fillRect 渲染导致实测仅 3 FPS。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mall-action-astra/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/mall-action-astra/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 10 个未混淆纯原生 JS 文件（3,868 行，仅 104.6 KB），结构极其规整：data.js 定义楼层与店铺元数据、copy.js 管理文案、rules.js（1,362 行）实现基于 LCG 确定性伪随机数（Math.imul(1664525, s.seed) + 1013904223）的纯逻辑模拟、art.js 构建调色板与字符像素精灵、render.js 负责场景绘制、input.js 提供固定 60Hz 时钟与手柄轮询、audio.js 负责 8-bit 合成音效。
- **代码亮点**:
  - 纯逻辑与渲染解耦典范：rules.js 状态推进完全不依赖 DOM，配合确定性随机种子与 main.js 暴露的 globalThis.mall.step 调试接口，极易做自动化回归测试。
  - 零外部依赖下呈现了极高水准的像素美学：art.js 精灵配色明快，render.js 的 sky() 绘制带横向波纹切割的日落大圆与城市天际线，货架商品与楼层标识辨识度在三版中最佳。
- **缺陷与风险**:
  - 严重性能瓶颈（实测仅 3 FPS）：art.js 的 drawSprite（241–264 行）与 write（205 行）完全没有离屏 Canvas/ImageBitmap 缓存，每帧对每个精灵与每个字符的每一个非透明像素单独执行 ctx.fillRect 与颜色切换；同时 render.js 每帧重绘 83 颗星星、太阳切片与 26 栋建筑像素窗，main.js 的 draw() 还叠加了 CPU 逐段 drawImage CRT 弯曲循环、径向渐变遮罩与 39 个闪烁像素，直接拖垮软件光栅化性能。
  - 缺少 visibilitychange 自动暂停（hasVisibilityPause=false）与 DPR 适配处理，切屏回归时会连续补帧追赶。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩虽能运行且无 Console Errors / 404，像素变化率 53.15%，但受逐像素 fillRect 渲染与 CPU CRT 合成拖累，实测帧率暴跌至 3 FPS，属于严重卡顿。
- **画面与 HUD**: 01_initial.png 的 FLICKERSOFT PRESENTS 界面锐利干净；02_active.png 画面观感在三款同名作中最为通透：紫红渐变夜空配条纹落日极富 80 年代蒸汽波韵味，4F/3F/2F 楼层标识、带锁电梯门、盆栽、长椅与店铺招牌（FOREVER 12、KGB TOYS、SAM BADDY）像素边缘极度清晰，顶部 HUD（SCORE 000000 PKG 0/6 x3 LOOP 1 FLOOR R）无任何摩尔纹干扰。
- **玩法与手感**: 玩法规则扎实（含红蓝门区分、道具升级、多周目递增与目录地图），但在 3 FPS 的无头/核显软件渲染环境下角色移动与射击会出现严重掉帧滞后，必须先解决绘制合批问题。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 立刻重构 src/art.js：在初始化阶段将 sprites、字符字体与静态背景（sky 城市天际线）预烘培为离屏 Canvas 或 ImageBitmap，运行时改用单次 ctx.drawImage 绘制整个精灵，彻底消灭每帧数千次 fillRect 调用，将帧率拉回 60 FPS。
  - 优化 main.js 中的 CPU CRT 效果：或缓存曲面映射表、或提供“默认关闭/轻量扫描线”选项，并补充 document visibilitychange 自动暂停与 clock 重置。
- **P1 中期玩法深度与内容扩展**:
  - 基于已有的 ?gallery=1 图鉴与 ?seed= 机制，增加成就统计与时间挑战模式。
  - 补充移动端自适应触控按键面板，提升手机端可玩性。
- **P2 长期架构与生态演进**:
  - 保留其出色的无依赖确定性模拟内核（rules.js），引入服务端或本地回放录像（Replay）功能，与同系列多模型作品进行速通对比。

---

<a id="game-pon-to-mori-wa-tomoru"></a>
### ぽん、と森は灯る (Pon, the Forest Lights Up) (`pon-to-mori-wa-tomoru`)

- **分类**: puzzle, explore, physics | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 9 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=8.98%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 97.2 KB, 1,782 行
- **一句话总评**: 诗意十足的暗夜森林孢子弹射游戏，120Hz 物理引擎与五声音阶合成音景浑然一体。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pon-to-mori-wa-tomoru/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/pon-to-mori-wa-tomoru/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目由 5 个纯原生态 JS/HTML 文件构成（总计 99,538 字节、1,782 行）：`js/sim.js`（`PonSim`，292 行）为完全脱离 DOM、可在 Node 中独立测试的 120Hz（`DT = 1/120`）定步长模拟内核，内置 `256px` 空间哈希网格 `buildIndex()`；`js/world.js` 定义地形、苔藓区、溪流、铃铛与藤蔓大门；`js/audio.js`（`PonAudio`，243 行）以纯 Web Audio API 构建 D 大调五声音阶马林巴弹跳音、铃音及 2.4 秒卷积混响 `ConvolverNode`；`js/game.js`（994 行）负责离线地形烘焙 `paintTerrain()`、黑暗遮罩层合成 `dark` 画布、相机跟随与本地存档。
- **代码亮点**:
  - 物理与表现层彻底解耦：`PonSim.simulate()` 支持同款引擎驱动实时飞行与拖拽预测线（`previewLen() = 230 + 55 * ffCount()`），包含蘑菇尺寸分级回弹速度 `KICK`、防无限卡死冷却 `REKICK=24`、溪流漂浮 `FLOAT_V=230` 及空地自适应落点搜索 `freeSpot()`。
  - 零外部音频与贴图素材下的美术/听觉密度极高：`paintTerrain()` 启动时一次性生成 9000 片落叶、1500 颗卵石、草簇与年轮圆木墙壁缓存至离屏画布，保证运行期高帧率与浓郁手绘质感。
- **缺陷与风险**:
  - 缺少 `visibilitychange` 失焦暂停，游戏状态时间统计与后台环境音会持续运行；且触摸设备虽已支持指针事件（`hasTouchSupport=true`），但标题页底部仍写明“鼠标游玩（マウスで あそぶ）”，移动端缺少明确的双指缩放/单指平移提示。
  - 拖拽瞄准时 `refreshPreview()` 会同步执行完整 `simulate()` 轨迹推演（单发最高 `C.LIFE / DT = 840` 步），在极多蘑菇连续弹跳的复杂区域可能产生轻微拖拽微卡顿；另标题界面小蘑菇跳动图标与副标题文字存在轻微叠压。

**2. 试玩评测**
- **运行与性能**: 本地 1280×720 Canvas 2D 运行极其顺滑，实测 61 FPS，像素非空白率 100%，零 Console Error、零 Page Error 与零 404；自动化测试因未自动点击日文“はじめる”按钮，两张截图均停留在标题页，但背景荧光孢子与动画仍贡献了 8.98% 像素变化率。
- **画面与 HUD**: 结合 `01_initial.png` 与 `02_active.png` 观察，深紫夜色（`#0b0914`）与翠绿苔藓光斑、暖琥珀发光标题“ぽん、と森は灯る”及右侧藤蔓大门构成极具童话感的夜光森林氛围；需微调的细节是副标题“胞子を とばして、くらい森に あかりを”中的“を”字被弹跳的小蘑菇动画精灵部分遮挡。
- **玩法与手感**: “拉弓弹射孢子 -> 落地生长为新蘑菇发射台 -> 借助大蘑菇弹跳跨越溪流与荆棘 -> 唤醒铃铛开启大门”的机制兼具台球弹射爽感与探索解谜乐趣，收集萤火虫可逐步延长预测轨迹线的设计形成极佳正反馈；支持右键/`Z` 拔除错植蘑菇与飞行中 `Space` 快进，容错体贴。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 调整标题页小蘑菇动画坐标或上移标题排版，避免在 1280×720 分辨率下遮挡副标题文字。
  - 补充 `visibilitychange` 后台暂停并挂起 `AudioContext`，同时优化拖拽瞄准预览的节流或步数上限以保障移动端跟手度。
- **P1 中期玩法深度与内容扩展**:
  - 新增英文与简体中文多语言切换，并将教程提示图标化，降低非日语玩家的上手阅读成本。
  - 在菜单中加入迷你全图缩略预览或已点亮蘑菇脉络总览，方便玩家在大地图中定位未收集的萤火虫与铃铛。
- **P2 长期架构与生态演进**:
  - 开放自定义关卡种子或“最少发射次数”挑战模式，鼓励玩家围绕多重连弹路线速通通关。
  - 补充触屏双指缩放与单指区分“拖拽土地平移”与“拖拽蘑菇蓄力”的边缘视觉反馈环。

---

<a id="game-hitotsubu-teien"></a>
### ひとつぶ庭園 (One-Grain Garden) (`hitotsubu-teien`)

- **分类**: explore, puzzle, sandbox | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API, Cellular Automata
- **四维评分**: 综合 **8.5/10**（玩法 8 · 视听 8.5 · 手感 8 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=0.32%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 78.1 KB, 1,323 行
- **一句话总评**: 78KB纯原生落沙细胞自动机解谜诗篇，物理反应、声景与夜庭美学高度统一。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hitotsubu-teien/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hitotsubu-teien/02_active.png)

**1. 代码评审**
- **架构与实现**: 极度精炼的 5 文件纯原生架构（总计仅 78.1 KB，1,323 行未混淆源码）：index.html、js/sim.js（420 行物理内核）、js/stages.js（9 个关卡瓶与 1 个自由沙盒瓶及 14 条图鉴定义）、js/audio.js（80 行 Web Audio 纯合成引擎）与 js/main.js（482 行渲染、交互与存档）。Sim 类将 168x112 网格的沙、水、种子、藤蔓、火焰、蒸汽、火种、灰烬、荆棘、冰、花苞与灯笼紧凑编码在 Uint8Array/Int16Array/Uint32Array 中，通过固定 16.6ms（最多 3 子步）步进；具备岩层与青苔边缘预着色（computeRock）、水体双遍平流防堆积（water）、藤蔓朝花苞与灯笼趋光寻路生长（grow, ATTRACT_R2 = 400）等精巧规则。渲染层在离屏 168x112 cell32 与 light32 像素缓冲区上操作并倍增绘制至 1280x720 Canvas；音频层以五声音阶（PENT = [0, 2, 4, 7, 9]）和滤波循环白噪合成不同颗粒倾倒音与环境音。
- **代码亮点**:
  - 数据驱动与关注点分离极度优雅：Sim 引擎完全脱离 DOM 与 Canvas，内置确定性随机 mulberry32 与完整事件总线，甚至附带无头自动求解验证钩子 window.__t。
  - 78 KB 体量零外部图片音频依赖却做出丰富且符合直觉的物理化学耦合（如火种接触冰块时优先融冰暂不沸水、灰烬施肥催生富养荧光植物、蒸汽凝结降雨）。
  - 支持 localStorage 保存通关状态、14 种图鉴发现记录及每只瓶子完成瞬间的微型画布缩略图（cellCv.toDataURL()）。
- **缺陷与风险**:
  - 自动化试玩默认进入模式为 9 瓶木架选关界面（mode === 'shelf'），首关瓶子位于左侧 cxp = 190 处，未设置自动进入或中央大号“开始”按钮，导致无头点击脚本未进入瓶内游玩（01_initial 与 02_active 均停留在木架页）。
  - main.js 的 resize() 直接读取 window.devicePixelRatio || 1 而未做上限钳位（hasDprClamp: false），在 3x/4x 高分屏下主画布缓冲尺寸过大；同时缺少 visibilitychange 页面切出暂停。
  - 清档按钮（消去）调用浏览器原生同步 confirm() 对话框，割裂夜庭微光氛围；全作仅支持日语界面，且生产代码保留了调试对象 window.__t。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩帧率稳定 61 FPS，1280x720 单 Canvas，非空白像素占比 100%；由于自动化未点中偏左的 1 号玻璃瓶，01_initial.png 与 02_active.png 均处于木架主页（仅星光闪烁与框线脉动变化，pixelDiffPct 为 0.32%）；Console Error、Page Error 与 404 均为 0。
- **画面与 HUD**: 实测截图呈现出静谧温柔的深夜博物学美学：深靛蓝夜空右上角挂着圆润明月，双层木架上整齐陈列 9 只透明玻璃瓶，1 号瓶“はじめのひとしずく”呈高亮描边并可见瓶底青苔岩层，其余 8 只均以软木塞封口标注问号；左上角标题、诗意副标题及开花/发现计数器排版疏朗，右下角“発見ノート”、“音 ON”、“消去”圆角按钮清晰易读、对比度舒适。
- **玩法与手感**: 从关卡与仿真源码可见，其核心循环围绕“按住倾倒有限颗粒 → 利用沙筑坝/抬高水位、种藤引水、火种烧穿荆棘或融冰蒸腾 → 浇灌花苞绽放并点亮灯笼”展开，配合发现图鉴（DISCOVERIES）激发探索化学反应的惊喜感；支持触屏、鼠标与滚轮/1-4 快捷键切换颗粒、R 键重开与 H 键诗词提示，唯一门槛在于目前仅限日语文本。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在木架界面下方或中央增加明确的“つづきから / はじめる（开始/继续当前瓶）”大号入口按钮（或首次访问自动播放短暂开场并打开 1 号瓶），方便新玩家及自动化测试快速直达核心玩法。
  - 将清档 confirm() 弹窗替换为画布内一致风格的二次确认浮层，在 resize() 中限制 DPR <= 2 并补充 visibilitychange 暂停，同时移除或隔离生产环境 window.__t 调试接口。
- **P1 中期玩法深度与内容扩展**:
  - 增加简体中文与英文多语言包切换（含 9 关提示、诗句与 14 条発見ノート图鉴），打破日语阅读壁垒。
  - 为通关解锁的“自由之瓶（∞）”补充更多趣味可倾倒或自然要素（如月光露水、萤火虫光粒、不同季节花色），延长沙盒留存。
- **P2 长期架构与生态演进**:
  - 开发内置关卡编辑器与瓶装地形分享码（将 42x28 ASCII 地图与工具预算编码为短链或文本），打造玩家自制微观生态谜题社区。
  - 支持将已开花的夜之庭园导出为带动态粒子微光的壁纸屏保或 GIF 动图。

---

<a id="game-lisenok-game"></a>
### Лисёнок и огненный жёлудь (`lisenok-game`)

- **分类**: action, platformer, 2D | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: HTML5 Canvas 2D, Web Audio API, Vanilla JS
- **四维评分**: 综合 **8/10**（玩法 8 · 视听 7.5 · 手感 7.5 · 代码 8）
- **实测遥测**: FPS=62, 像素变化=99%, Console Errors=0, Local 404=0
- **静态规模**: 1 文件, 85.8 KB, 1,479 行
- **一句话总评**: 86KB 单文件零依赖还原经典平台跳跃手感，物理调校与芯片音乐完成度极高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lisenok-game/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/lisenok-game/02_active.png)

**1. 代码评审**
- **架构与实现**: 极简高效的单 HTML 文件工程（1,479 行，仅 85.8 KB，未混淆，零图片与第三方库依赖），采用清晰的四段式模块划分：第 1 部分为核心物理与固定步长循环（DT=1/60，最多每帧 5 次物理子步，含郊狼时间 coyote=0.1s、跳跃缓冲 buffer=0.12s 与松键截断重力 cut=2.6）；第 2 部分负责 4 个主题区域（ZONE_A~D）与隐藏树洞地下洞穴（CAVE）的世界交互、敌人状态机（甲虫/可踢龟壳蜗牛/刺猬/树桩食人花）与移动平台；第 3 部分全部通过 Canvas 2D 矢量绘图绘制分层视差山脉、程序化穿雨衣小狐狸与正片叠底黄昏光照/暗角；第 4 部分基于 Web Audio API 实现 18 种合成音效与带加速机制的 64 步芯片音乐序列器（updateMusic）。
- **代码亮点**:
  - 平台跳跃手感调校非常专业：包含跑动加速度、空中/地面差异化摩擦、急停扬尘（skid）、跳跃缓冲、郊狼时间、可变跳高以及踩怪连跳加分，并细心处理了大体积变身与低矮砖块碰撞检测（heroFits）。
  - 零外部资源即实现极佳的视听氛围：4 个区域随进度平滑过渡日照到黄昏色温，配合树叶/萤火虫/尘土粒子，且音乐在获得无敌星或剩余时间小于 50 秒时自动提速。
- **缺陷与风险**:
  - 画布逻辑分辨率固定为 1280×720（未根据 devicePixelRatio 缩放且未绑定 window.resize 自适应逻辑，仅靠坐标换算处理触控），在高 DPI 屏幕或窄屏竖屏设备上显示效果与清晰度有限。
  - 缺少 visibilitychange 切后台自动暂停与音乐时钟平滑挂起（仅在 blur 时清空按键状态）；此外代码中保留了尚未实装的演示机器人占位注释（?demo=1 / botInput）。

**2. 试玩评测**
- **运行与性能**: 本地实测状态为 playable，稳定 62 FPS，pixelDiffPct 达 99%，全程零 Console Error、零 Page Error、零本地 404，首屏点击或任意键即刻进入流畅游玩。
- **画面与 HUD**: 01_initial.png 呈现温馨明亮的童话森林主菜单：橙黄渐变俄文标题“ЛИСЁНОК и огненный жёлудь”搭配跃动火橡果徽章、呼吸待机的黄雨衣红雨靴小狐狸与底部清晰键位提示条。02_active.png 进入第一关晴朗草地：蓝天远山、树冠剪影、飘落绿叶、旋转金币、经典问号砖与紫色小甲虫构成极佳的视觉辨识度；顶部四枚半透明深蓝胶囊 HUD（生命×3、金币×00、6位分数 000000、倒计时 297）排版工整、对比度极高。
- **玩法与手感**: 典型马里奥式横版闯关循环（顶砖块、吃橡果变大、火焰花发射弹跳火球、踩蜗牛踢壳清怪、钻空心树桩进入奖励洞穴并最终拉旗结算），难度曲线平滑，中点检查点与 3 条命容错合理；桌面键盘操作干脆利落，移动端触发触摸后会自动绘制半透明虚拟按键。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 增加 devicePixelRatio 适配与响应式容器缩放，并加入 visibilitychange 自动暂停与 AudioContext 挂起恢复逻辑。
  - 补齐多语言支持（至少英文与中文文案切换），让非俄语玩家也能直观理解菜单、操作指引与胜利结算数据。
- **P1 中期玩法深度与内容扩展**:
  - 完成代码中预留的菜单自动演示 AI（botInput）以增强标题页动态表现，并增加第 2、第 3 关或挑战关（如雪地、夜间森林主题）。
  - 为火橡果/火焰形态增加专属地形谜题（如点燃冰块/藤蔓机关）与关底小 Boss 战，拓展机制深度。
- **P2 长期架构与生态演进**:
  - 构建基于现有字符网格地图格式（ZONE_A ASCII 字符串）的可视化关卡编辑器与分享码导入功能。
  - 加入速通计时模式、无伤徽章成就系统及本地最佳通关录像回放。

---

<a id="game-ganzi-wanxia-hangkongxin"></a>
### 柑仔的晚霞航空信 (`ganzi-wanxia-hangkongxin`)

- **分类**: action, puzzle | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Canvas 2D, Web Audio API
- **四维评分**: 综合 **5.5/10**（玩法 5.5 · 视听 4.5 · 手感 5.5 · 代码 7）
- **实测遥测**: FPS=61, 像素变化=2.93%, Console Errors=2, Local 404=5
- **静态规模**: 8 文件, 526.1 KB, 802 行
- **一句话总评**: 源码兼顾无障碍与触控，但硬编码路径导致本地镜像全图 404 无法开玩。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ganzi-wanxia-hangkongxin/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ganzi-wanxia-hangkongxin/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目由 8 个文件、802 行未混淆代码构成（含 index.html、style.css、game.js 及 5 张图片素材），核心逻辑集中于 665 行的 game.js IIFE 模块内。代码采用 960×640（3:2）逻辑分辨率并内置 DPR 上限钳位（Math.min(dpr, 2)）缩放、Web Audio API 振荡器音效合成、localStorage 最高分持久化，以及基于 ARIA live 区域的屏幕阅读器状态播报与 prefers-reduced-motion 动效减缓适配。
- **代码亮点**:
  - 游戏循环与核心机制代码编写规范：update(dt) 做了 0.05s dt 钳位，采用略小于贴图的宽容椭圆碰撞公式降低挫败感，设计了「收集 5 张邮票寄信、每 4 封回血或加分、0.55s 无敌翻滚冲散雷云得 30 倍连击分」的正向街机循环。
  - 多端适配与无障碍细节到位：同时支持键盘 WASD/方向键、Pointer Events 相对位移拖拽、第二指轻点或实体「翻滾」按钮触发冲刺，并在 window blur 与 visibilitychange 时自动清键暂停。
- **缺陷与风险**:
  - 存在致命的资源路径耦合缺陷：game.js 第 25 行 ASSETS 硬编码加载 '../../assets/player.png' 等跨两级目录的相对路径，在本地镜像环境（图片实际存放于 __origin__/ai-game-duel/assets/）下全部请求 /assets/*.png 返回 404；且 loadImages() 使用 Promise.all 一旦单张图加载失败即直接进入 state = 'error' 死锁界面，缺乏 Canvas 2D 矢量兜底绘制。
  - 音频系统仅有 beep 合成的 6 组基础音效（stamp、letter、hit、roll、puff、over），缺少背景音乐，且 letter/over 多音符序列采用 setTimeout 而非 AudioContext.currentTime 精准调度，暂停或帧率波动时易发生节奏偏移。
  - 未做固定物理步长处理，且在错误状态下无法跳过或进入降级可玩模式，导致试玩完全受阻。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩中主画布渲染尺寸为 1014×676，帧率维持在 61 FPS，非空白像素占比 100%，但像素变化率 diffPct 仅 2.93%；控制台捕获 404 Resource Error 及「圖片載入失敗： ../../assets/player.png」错误日志，5 张贴图全部本地 404，运行状态为 playable_with_warnings。
- **画面与 HUD**: 审阅 01_initial.png 与 02_active.png 可见，两张截图均完全停留在深紫色（#2a1838）错误兜底页，画面中央醒目显示白色繁体中文报错「圖片載入失敗，請確認 assets 資料夾後重新整理」，仅右上角「音效開」按钮与底部「方向鍵 / WASD 移動 空白鍵 翻滾...」提示框正常呈现（02_active.png 中画布周边多出黄色聚焦边框）。因核心美术素材全部 404，无法实际观测晚霞港町背景、小猫纸飞机与雷云的视觉表现。
- **玩法与手感**: 受图片加载阻塞影响，本地试玩无法真正进入标题页与飞行局内体验。从源码逻辑审阅来看，其移动加速插值（dt * 11）、倾斜角动画及触控拖曳 1.15x 放大系数设计合理，双端操控体验潜力良好，只要修复资源路径或加入程序化降级图形即可立即恢复可玩。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修复 game.js 中 ASSETS 的路径解析策略（改用相对当前页面同级 ./assets/ 目录或自动探测回退路径），并在 loadImages() 失败时不再阻塞主流程，而是回退至 Canvas 2D 矢量图形绘制纸飞机、邮票与雷云确保游戏必定可玩。
  - 同步检查 index.html 的 favicon 路径，消除独立部署与镜像打包时的 404 报错。
- **P1 中期玩法深度与内容扩展**:
  - 将 sfx.letter 与 sfx.over 中的 setTimeout 改造为基于 audioCtx.currentTime 的精确音符调度，并增加轻快的 Web Audio 合成黄昏港町循环 BGM。
  - 在现有钻洞躲避与翻滚吹散机制上增加阵风气流带、磁铁吸邮票道具与阶段性 Boss 暴风云波次。
- **P2 长期架构与生态演进**:
  - 引入「航空信图鉴」收集系统，每寄出一定数量信件解锁不同港町收件人明信片故事与纸飞机涂装。
  - 接入本地/云端每日相同种子挑战赛模式与战绩明信片图片导出分享功能。

---

<a id="game-bubble-wrap"></a>
### 捏泡泡纸 (`bubble-wrap`)

- **分类**: puzzle, arcade, casual | **托管方式**: author-hosted | **本地运行状态**: `playable_with_warnings` | **技术栈**: Three.js, WebGL, GLSL Shaders, Web Audio API
- **四维评分**: 综合 **5.5/10**（玩法 6.5 · 视听 6.5 · 手感 4.5 · 代码 6）
- **实测遥测**: FPS=62, 像素变化=0%, Console Errors=1, Local 404=10
- **静态规模**: 23 文件, 780.8 KB, 1,641 行
- **一句话总评**: 三维实例化泡泡与连环爆破手感设计扎实，但与同作者另一作品一样因 importmap 404 本地瘫痪。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/bubble-wrap/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/bubble-wrap/02_active.png)

**1. 代码评审**
- **架构与实现**: 包含 23 个文件（总计 799,526 字节、1,641 行代码）：`index.html`（74 行）声明竖屏 DOM HUD 与 Three.js importmap；`game.js`（236 行，25.3 KB）构建带 `EffectComposer` + `UnrealBloomPass` + `OutputPass` 后处理的 Three.js 场景，利用 `InstancedMesh`（上限 `NMAX=140`）渲染泡泡本体 `bubM` 与高光点 `glintM`，配合自定义 GLSL `Points` 粒子系统（`PMAX=2400` 循环缓冲区）与 Web Audio 压限器音轨；另含 9 条语音（`voice/v00.mp3`–`v08.mp3`）与镜像在 `__origin__/everyday-game/vendor/three/` 的 Three.js 及后处理依赖。
- **代码亮点**:
  - 划动防漏与打击感工程细节到位：`stroke(x0, z0, x1, z1)` 按步长 `0.3` 连续插值射线落点，确保快速滑屏不漏泡；`sfx.pop()` 用五声音阶随连击升高音高并叠加带通噪声清脆声，搭配动态压缩器 `DynamicsCompressorNode` 防止狂热连爆破音。
  - 可视化层次合理：以程序化木纹桌面和 `2048×2048` 软阴影衬托半透明塑料膜，用 `SHAPES` 数学隐式函数裁切整张、圆饼、菱形、甜甜圈、爱心与十字 6 种泡泡纸轮廓，破损后泡泡压扁变暗模拟皱皮质感。
- **缺陷与风险**:
  - 致命本地路径断裂：`index.html` 的 `<script type="importmap">` 使用 `../vendor/three/...`，在独立镜像路径 `/games/bubble-wrap/` 下逃逸为 `/games/vendor/three/...`，引发 8 条 404 请求（含 `three.module.js`、`EffectComposer.js`、`RenderPass.js`、`UnrealBloomPass.js`、`OutputPass.js`）与 `Failed to fetch dynamically imported module`，导致游戏完全未能启动。
  - 移动端性能与逻辑瑕疵：`2048×2048` 阴影贴图叠加全屏 Bloom 后处理对低端机负荷偏高且无画质降级开关；缺少 `visibilitychange` 后台暂停；外链简介宣称臭屁泡“ends your run”，而 `game.js` 第 146 行实际逻辑为扣除 3 秒时间与清零连击（`timeLeft -= 3; combo = 0`），文案与代码行为不一致。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩判为 `playable_with_warnings`：虽然无头页面外壳帧率显示 62 FPS，但 `canvasCount` 为 `0`，`pixelDiffPct` 为 `0%`，存在 8 个本地 404 错误与 1 个致命模块加载 Page Error，WebGL 场景与开始界面均未生成。
- **画面与 HUD**: 实测 `01_initial.png` 与 `02_active.png` 画面完全静止一致，仅显示深青蓝色渐变背景与左上角 `< 游戏厅` 按钮。从 `index.html` 与 `game.js` 源码验证，原设计采用顶部三格分数/张数/连捏牌、双进度条（剩余时间与狂热门槛 `FEVER_AT=40`）以及手指落点金环光标，配色与层次清晰。
- **玩法与手感**: 本次实机未能体验可玩状态。基于 `game.js` 代码分析，核心手感依赖“按住划屏 -> 连续捏爆清纸 -> 金泡续命、连环泡扩散波爆破、避开臭屁泡、满 40 连击进 6 秒狂热放大判定半径（`0.78 -> 1.35`）”，属于直觉极强的高巴胺解压街机玩法。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修正 `index.html` 的 importmap 路径指向本地镜像依赖目录（或采用单文件打包产物），解决 `/games/vendor/...` 404 导致本地完全无法渲染的阻断问题。
  - 统一“臭屁泡”机制与文案描述（决定是直接结束回合还是维持扣 3 秒惩罚），并添加 `visibilitychange` 自动暂停倒计时。
- **P1 中期玩法深度与内容扩展**:
  - 在移动端或低帧率时自动关闭 `UnrealBloomPass` 后处理并将 `sun.shadow.mapSize` 降至 1024×1024，平衡画质与发热量。
  - 增加全局静音开关按钮（不仅依赖代码层 `muted` 变量）及更明确的厚泡两下裂纹/凹陷视觉提示。
- **P2 长期架构与生态演进**:
  - 引入“无尽禅意解压模式”（无计时、自由切换造型与音色）与“双人同屏/限时排位赛”拓展长尾留存。
  - 开放多材质泡泡纸主题（如气泡膜、霓虹硅胶灭鼠先锋、机械轴按键）与连击自定义音效包。

---

<a id="game-hitsuji-ga-ippiki"></a>
### ひつじが いっぴき (One Sheep: Koro the Sheepdog's Day) (`hitsuji-ga-ippiki`)

- **分类**: puzzle, 牧羊模拟, 休闲解谜 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API, Vanilla JS
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=43.24%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 78.0 KB, 1,425 行
- **一句话总评**: 核心驱赶力学克制而精妙，手绘绘本画风与无外部素材合成音效完成度极高。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hitsuji-ga-ippiki/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/hitsuji-ga-ippiki/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用 5 个未混淆文件共 79,869 B（1,425 行）的清晰分层架构：纯逻辑核心 js/sim.js（16.5KB，支持 Node 脱离 DOM 运行与 mulberry 确定性随机）、9 关牧场配置 js/levels.js（5.3KB）、纯 Web Audio 程序化音频引擎 js/audio.js（5.2KB，基于五声音阶 PENTA 与 DynamicsCompressor 合成羊叫/犬吠/铃声/水花）、以及 Canvas 2D 渲染与交互控制层 js/game.js（50.2KB）。主循环采用固定 1/60s 物理步进累加器（单帧最多步进 5 次，dt 钳位至 0.1s），夜间关卡利用离屏 light 画布与 destination-out 径向渐变挖洞实现萤火虫手电照明。
- **代码亮点**:
  - 羊群 AI（step）同时融合 Boids 群体内聚/对齐/分离（sepx/sepy）与双态受惊模型：步行（WALK=150, R_WALK=125）使羊群聚拢推进，奔跑（DASH=370, R_DASH=205）则触发 PANIC_SHEEP 慌乱随机偏转四散；山羊（goat）与啃食三叶草（grassAt）的羊只无视步行，必须冲刺惊吓或绕道，机制简洁却派生出丰富关卡解法。
  - 工程解耦规范：js/sim.js 完全不依赖浏览器 DOM，且 js/game.js 暴露了 window.__hitsuji 调试与自动化验证接口，并利用 localStorage（hitsuji_ga_ippiki_v1）持久化关卡星级与最佳用时。
- **缺陷与风险**:
  - 缺少高分屏 DPR 缩放适配（hasDprClamp=false），cv 固定为 1280×720 分辨率再经 fit() CSS 缩放，在 Retina 屏幕上文字与矢量描边略显柔和；同时缺少 visibilitychange 切屏自动暂停（hasVisibilityPause=false），隐藏标签页可能导致关卡计时 S.clock 或累积状态偏差。
  - js/game.js 单文件达 814 行承担了全部 UI 绘制、粒子与场景切换，且移动端虽支持 touch 但缺少显式的触控奔跑按钮或双指冲刺引导（按住屏幕拖拽移动易与仅点击操作混淆）。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测帧率稳定 61 FPS，1280×720 Canvas 渲染占比 100%，pixelDiffPct 达 43.24%，全程 0 Console Error、0 Page Error、0 本地 404 与外部请求失败，运行极为稳健。
- **画面与 HUD**: 01_initial.png 展示清新温暖的牧场绘本风标题界面：四周树篱边框、左侧睡莲池塘波纹、右下三叶草丛、牧羊犬可罗脚下虚线感知圈及居中丸型「はじめる」按钮，构图舒朗。02_active.png 进入「牧場 1 / 9 あさ はじめの五ひき」，顶部横向分布关卡名、中央「おかえり 0 / 5」大号计数、右上三星评分阈值（★3つは 0:20 まで）与计时器，上方悬浮柔和奶白教学卡片，右侧木栅栏羊圈带「0/5」挂牌，信息层级与可读性极佳。
- **玩法与手感**: 从晨曦到夜晚的 9 座牧场节奏循序渐进：依次引入窄门、三叶草诱惑、泳池绕行、折线栅栏、倔强山羊、分群入圈及夜间照明。步行聚拢与奔跑惊散的手感反馈直观（配合虚线/橙色虚线感知圈、尘土粒子与声效），仅触控端长按冲刺的易用性仍有打磨空间。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 js/game.js 的 fit() 中引入 Math.min(2, devicePixelRatio) 动态高清画布缩放，并添加 document.visibilitychange 监听以在切屏时自动暂停计时与音频。
  - 为移动端/触控屏补充右下角显式的「はしる（冲刺）」虚拟按键或双击加速手势提示，解决单指拖拽与长按奔跑的状态耦合问题。
- **P1 中期玩法深度与内容扩展**:
  - 补充英文/简体中文多语言切换选项，降低非日语玩家阅读教学卡片与牧场名字的门槛。
  - 增加牧羊犬「吠叫（Bark）」主动技能（短冷却小范围精确驱赶），并加入三星过关后的「牧羊路线回放」或挑战模式（如限定冲刺次数）。
- **P2 长期架构与生态演进**:
  - 基于纯逻辑层 js/sim.js 与现有 JSON 关卡结构开放牧场关卡编辑器（支持自定义栅栏、池塘、三叶草与羊群配置）并导出分享码。

---

<a id="game-rawza-ring"></a>
### Rawza Ring (`rawza-ring`)

- **分类**: racing | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=88.22%, Console Errors=0, Local 404=0
- **静态规模**: 33 文件, 2417.8 KB, 3,816 行
- **一句话总评**: 基于真实 OSM 路网与自绘马赛克清真寺打造的黄金时刻街道赛标杆。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rawza-ring/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/rawza-ring/02_active.png)

**1. 代码评审**
- **架构与实现**: 项目共 33 个文件（约 2.42 MB、3816 行清晰未混淆 ES Module），以真实 OpenStreetMap 提取数据 data/map.json（490.4 KB，含 351 条街道与 8046 座建筑轮廓）构建马扎里沙里夫蓝色清真寺周边 2.77 km 环线。核心模块包括 collision.js（CELL=16 空间哈希网格 CSR 碰撞加速与 Surface 路面距离场）、vehicle.js（120 Hz 子步漂移与三点车身碰撞）、shrine.js（Canvas 程序化伊斯兰星纹马赛克与车削穹顶）、audio.js（DynamicsCompressor + WaveShaper 多谐波引擎、立体声与多普勒频移）以及后期接入的 billboards.js/live.js。
- **代码亮点**:
  - 空间数据结构与图形工艺俱佳：collision.js 的均匀空间哈希将 8046 栋建筑多边形查询降为常数级；shrine.js 通过 drawMosaic()、archPath() 与 domeGeo() 在代码中精雕细琢出极具地域辨识度的蓝色清真寺建筑群。
  - 全链路 Web Audio 声场设计突出：audio.js 不仅合成玩家车辆的多谐波引擎，还为 3 名 AI 对手配备了基于相对闭合速度的简易多普勒频移与左右声像定位，并叠加了胎噪、风噪与砂石路噪。
- **缺陷与风险**:
  - 本地存储与资源释放不完整：未使用 localStorage 保存个人最佳圈速（hasLocalStorage: false），且全局 disposeCount 仅 3；main.js 采用 Math.round(dt * 120) 动态拆分子步而非标准余数累加器。
  - 后加运营脚本存在外部与冗余依赖：live.js 依赖外网 Firebase RTDB 统计在线人数；billboards.js 在路边植入了 4 组频道推广视频与图片（media/bb_*.mp4/.jpg），静态扫描出现 8 个 js/media/* 404（运行时由根目录加载兜底）。

**2. 试玩评测**
- **运行与性能**: 本地试玩状态为 playable，1280×720 下以 61 FPS 流畅运行，Console/Page Error 与本地 404 均为 0，nonBlankPct 100%。点击「START RACE」后画面切换明显，pixelDiffPct 达 88.22%。
- **画面与 HUD**: 01_initial.png 以黄金时刻暖霞中的环绕航拍开局，中央半透明启动卡采用英语/波斯语双语排版，底部注明 351 条真实街道与 8046 个建筑轮廓及「1 player online now」实时状态；02_active.png 进入起跑倒计时「1」，左侧蓝色清真寺双宣礼塔与琉璃马赛克拱门极其醒目，顶部中央双语路名牌（Rawza Ring Boulevard / بلوار گرد روضه）及 18/18 检查点计数、右上角叠加真实街道网格的小地图与右下角机械指针式时速表兼具美感与高可读性。
- **玩法与手感**: 三圈 18 检查点街道赛节奏紧凑，Space 手刹可将后轮抓地力从 17.5 骤降至 5.5 实现爽快漂移过弯；main.js 加入了基于进度差的 AI 橡皮筋微调（bias/power）以保持缠斗张力，C 键多视角切换、R 键一键回溯检查点与横屏触控适配齐全。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 接入 localStorage 持久化玩家单圈与总赛时最佳纪录，并在结算页增加与自身最佳圈的差值对比。
  - 为 live.js 的 Firebase 请求和 billboards.js 的 MP4 视频加载增加更温和的离线降级与预加载节流，避免弱网环境下占用带宽。
- **P1 中期玩法深度与内容扩展**:
  - 将 120 Hz 子步拆分改为标准固定步长余数累加器，并增加日落/正午/夜赛多时段光照切换及车灯照明效果。
  - 在赛道关键直角弯前增设更明显的路边反光减速标识，减少高速误入旁街的概率。
- **P2 长期架构与生态演进**:
  - 将 OSM 地图解析管线抽象为通用城市赛道生成器，支持玩家导入或选择不同历史古城地标举办街头赛。
  - 基于已接入的 Firebase 基础设施扩展轻量异步鬼车数据上传与地区排行榜。

---

<a id="game-liquid-labyrinth"></a>
### Liquid Labyrinth (`liquid-labyrinth`)

- **分类**: puzzle, maze, 3d | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Three.js, WebGL, GLSL Shaders, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 8.5 · 视听 9 · 手感 9 · 代码 8.5）
- **实测遥测**: FPS=61, 像素变化=99.85%, Console Errors=0, Local 404=0
- **静态规模**: 6 文件, 633.3 KB, 4,497 行
- **一句话总评**: 晶莹剔透的双画布 3D 重力液体迷宫，自定义着色器与回放系统打磨极佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/liquid-labyrinth/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/liquid-labyrinth/02_active.png)

**1. 代码评审**
- **架构与实现**: Vite 构建包共 6 个文件（648,504 字节，其中主脚本 `assets/index-Sj6uXun5.js` 含 4,484 行未高度压缩源码）。采用双 WebGL 渲染器分层叠加架构：`#bg` 画布驱动动态低多边形三角背景与悬浮晶体（`Wl`），`#c` 主画布承载 3D 迷宫。核心类职责高度凝聚：`Ll()` 基于确定性哈希 PRNG（`jl`/`Ml`）在立方体、球体、菱形（`Il`）拓扑中生成迷宫并做 BFS 最短路径求解；`Yl` 用自定义 GLSL 着色器实现液滴形变与菲涅尔高光（同时提供体素点阵 `dot` 模式）；`ru` 渲染透明玻璃外壳与液体近距离高亮内墙（`wallMat`）；`uu`、`Kl`、`Zl`、`au` 分别管理轨迹、指引点、出口箭头与粒子；`Cl` 合成 Web Audio 音效；`Ld`/`Rd` 提供完整回放进度条。
- **代码亮点**:
  - 极致的视觉表现与性能均衡：液滴顶点着色器根据重力方向 `uG` 压缩铺平并在流动方向 `uDir` 拉伸，片元着色器基于屏幕导数 `dFdx`/`dFdy` 实时重构法线计算高光；内墙仅在靠近液滴处增强不透明度（`smoothstep(0.7, 2.4, distance)`），既保持透明迷宫通透感又避免视觉杂乱。
  - 工程完备性出色：迷宫重建时执行 53 处 `dispose()` 清理 GPU 资源；支持 URL 参数种子分享（`seed`、`size`、`shape`）、`localStorage` 按难度与尺寸分键记录最佳成绩，并内置可调速（0.5×–4×）的步数回放器。
- **缺陷与风险**:
  - 主循环 `$d` 虽有 `Math.min(.05, (e - Jd)/1e3)` 时间钳位（静态指标正则未识别压缩变量写法），但缺少 `visibilitychange` 失焦暂停逻辑，切走标签页后竞速计时器 `ed` 仍持续累加。
  - 声音开关隐藏在左侧 `DISPLAY` 抽屉内（`hasMuteToggle` 主 HUD 无一键静音），不方便桌面玩家快速静音；同时在 `11×11×11` 与 `13×13×13` 的 Normal 无指引模式下，旋转三维滚转轴（`Shift+Drag` 或 `Q/E`）的上手门槛对新手偏陡。

**2. 试玩评测**
- **运行与性能**: 本地双 WebGL 画布全屏 1280×720 流畅运行在 61 FPS，像素非空白率 100%，进入游玩后像素变化率高达 99.85%，零 Console Error、零 Page Error、零 404 资源失败。
- **画面与 HUD**: 结合 `01_initial.png` 与 `02_active.png` 来看，美术质感堪比独立精品：浅蓝几何渐变背景上浮现柔和线框多面体，初始配置弹窗采用干净的 `Outfit` 字体与醒目的亮黄色 `PLAY` 按钮；进入游戏后，顶部居中大字计时器 `00:01.63`、底部精炼信息栏（`0 MOVES / EASY · 5×5×5 · SEED 7GZ7NB`）与左侧极简折叠工具条（`CLOSE`、`RESTART`、`NEW`、`MAZES`、`DISPLAY`）层次分明，立体玻璃迷宫中的亮蓝液滴、洋红方向箭头与金黄出口方框对比度极佳。
- **玩法与手感**: “旋转空间而非操控角色”的逆向重力机制天然契合鼠标拖拽与触屏双指旋拧/捏合缩放。Easy 模式下液滴在路口自动停顿并提示黄色路径点，降低空间迷失感；Normal 模式去除停顿与指引后则变成颇具挑战的连续滑行竞速，点击与键盘 `R`/`N`/`M` 快捷键响应干脆。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 监听 `document.visibilitychange`，在页面切到后台或弹窗打开时暂停竞速计时器 `ed`，保证榜单与个人最佳时间公平性。
  - 在左侧工具栏或顶部边角增加一键静音图标，并在首次尝试滚转操作时提供短暂的 `Q/E` 或双指旋转引导浮层。
- **P1 中期玩法深度与内容扩展**:
  - 为高阶玩家新增“重力锁轴模式”或重力陀螺仪（`DeviceOrientation`）可选开关，提升移动端单手倾斜操控趣味。
  - 加入“最少步数挑战”与每日全球同一种子赛道，直接对标代码已计算出的 BFS 理论最短步数 `solutionMoves`。
- **P2 长期架构与生态演进**:
  - 引入多色液滴融合/分流机制或单向阀门机关，拓展纯立体迷宫的解谜维度的深度。
  - 搭建轻量化种子挑战分享墙与幽灵液滴（Ghost Replay）异步竞速对战。

---

<a id="game-ushiro-no-haniwa"></a>
### うしろのハニワ (The Haniwa Behind You) (`ushiro-no-haniwa`)

- **分类**: puzzle, dungeon-crawler, first-person | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Software Raycaster, Web Audio API
- **四维评分**: 综合 **9/10**（玩法 9 · 视听 8.5 · 手感 9 · 代码 9.5）
- **实测遥测**: FPS=61, 像素变化=69.58%, Console Errors=0, Local 404=0
- **静态规模**: 7 文件, 94.6 KB, 2,042 行
- **一句话总评**: 纯 CPU 软件光栅渲染与状态空间死局检测兼具，把“木头人”视线谜题做成了迷宫神作。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ushiro-no-haniwa/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/ushiro-no-haniwa/02_active.png)

**1. 代码评审**
- **架构与实现**: 7 个零外部依赖的纯原生 JS 文件（总计 96,844 字节、2,042 行）：`js/render.js`（`HB_RENDER`，143 行）手写 640×360 分辨率 `Uint32Array` 像素缓冲 DDA 光线投射引擎，同时完成地面/天花板扫描线透视、纹理墙壁、距离雾化（`shadeOf` 暖色提灯向幽蓝黑暗衰减）与 Z 缓冲透明精灵绘制；`js/rules.js`（`HB_RULES`，331 行）承载全部回合制规则，包含视线遮挡与墙镜反射判定 `visibleCells()` / `mirrorAhead()`、红埴轮（背对时 BFS 追击）与蓝埴轮（注视时后退）行为逻辑，以及增量式后台 BFS 状态空间死局分析器 `Analyzer`；`js/audio.js` 利用 `StereoPannerNode` 实现基于相对方位的立体声脚步定位；`js/game.js`（850 行）整合平滑视角插值、自动探索小地图与存档。
- **代码亮点**:
  - 极其扎实的计算机图形学与算法功底：在 Canvas 2D 内通过 32 位整型缓冲直写实现 61 FPS 软件 3D 渲染；更惊艳的是 `Analyzer` 会在后台分片步进（`step(ms)`，上限 20 万状态）求解当前层可达全状态图，一旦玩家走入无法通关的死局便立即由 `checkDead()` 提示按 `Z` 悔棋。
  - 规则正交且富有心理博弈：墙面镜子（`T_MIRROR`）可将正面视线反射至身后，既能冻结背后红埴轮也能驱赶蓝埴轮；立体声声像（`relOf()` 计算左右 `pan` 与远近 `near`）让玩家能凭背后“ゴト”声响判断埴轮逼近方位。
- **缺陷与风险**:
  - 高分屏适配与状态分析器边界：`hasDprClamp=false`，主画布固定 1280×720（软件渲染内缓冲 640×360 保证了 61 FPS 性能，但顶层 UI 文本与小地图在高分屏下未做 DPR 锐化）；当后期复杂楼层状态数超过 `Analyzer.cap = 200000` 时，`failed` 置为 `true` 并静默关闭死局检测而无提示。
  - 缺少 `visibilitychange` 暂停机制；另外剧情提示与教学字幕为纯日语（`caption`），尽管核心图标直观，但“镜面视线”“蓝红行为差异”在非日语环境中仍存在一定理解门槛。

**2. 试玩评测**
- **运行与性能**: 本地 1280×720 Canvas 2D 稳定满帧 61 FPS，像素非空白率 97.63%，进入第一层地牢后画面变化率 69.58%，全程零 Console Error、零 Page Error、零 404。
- **画面与 HUD**: 结合 `01_initial.png` 与 `02_active.png` 可见浓厚的复古地牢迷宫韵味：标题页在每一次眨眼节奏中让走廊尽头的埴轮逼近一步，悬疑感拉满；进入“地下 1 階 めざめの間”后，像素石砖走廊与红色纹饰在柔和暖色火光下质感十足。HUD 布局极为克制高效：左上角展示楼层/步数/目标步数与勾玉收集状态，正上方提供“西 北 東”罗盘，右上角实时更新战争迷雾小地图，左下角单独用图标提示当前是否在注视埴轮（`見ている：止まる`），右下角清晰列出按键指南，几乎不遮挡中心走廊视野。
- **玩法与手感**: “一转身敌人就跟进一格，看着就一动不动”的微恐机制完美融合了“将埴轮引导回对应 ○/△/□ 印记台座”的推箱子式空间解谜。移动/转向带 `0.17s`/`0.15s` 平滑缓动且支持无限撤回 `Z` 与一键重开 `R`，既有紧张喘息感又不至于因操作失误挫败。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 将渲染与 UI 解耦为双层画布或对 HUD 叠加层启用 `devicePixelRatio` 缩放，保持软件 3D 渲染 640×360 复古颗粒感的同时让文字、罗盘与小地图在 Retina 屏上绝对清晰。
  - 当 `Analyzer` 触发 20 万状态上限中止时，在 UI 角落给予轻微标识或仅针对关键门锁阶段做启发式回溯，避免玩家误以为仍处于死局保护下。
- **P1 中期玩法深度与内容扩展**:
  - 加入简体中文/英文多语言字幕包，并优化移动端触屏虚拟方向盘布局与双击等待手势（`Space` 对应按钮）。
  - 增加“盲听提示波形”辅助选项，在画面边缘以微弱方向波纹替代纯声像提示，方便静音或无立体声耳机玩家感知身后动静。
- **P2 长期架构与生态演进**:
  - 利用已有高度结构化的字符地图格式（`levels.js` 中的 ASCII 网格）推出玩家自制地下城编辑器与最优步数排行榜。
  - 新增第三类机关实体（如会吹灭提灯视野的阴风走廊或一次性旋转镜面开关），打造进阶扩展章节。

---

<a id="game-emberdeep-tomoshimori"></a>
### EMBERDEEP ― 燈守りの坑道 (Lampkeeper's Mine) (`emberdeep-tomoshimori`)

- **分类**: action, rpg | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8.5 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=62, 像素变化=61.72%, Console Errors=0, Local 404=0
- **静态规模**: 6 文件, 164.0 KB, 2,219 行
- **一句话总评**: 零外部素材的纯 Canvas 动作 RPG 佳作，确定性仿真与冷暖光影表现俱佳。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/emberdeep-tomoshimori/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/emberdeep-tomoshimori/02_active.png)

**1. 代码评审**
- **架构与实现**: 全项目仅由 6 个未混淆文件组成（index.html、js/data.js、js/sim.js、js/render.js、js/audio.js、js/main.js），总代码量 2219 行、168KB，完全不依赖任何外部图片或音频文件。架构采用高度解耦的事件驱动分层：js/sim.js（870 行）为纯确定性逻辑仿真层，零 DOM 依赖甚至可直接在 Node 环境运行自动化测试，通过 G.emit() 向外发送 swing、dmg、kill、clang、guardbreak、ignite、roomlit 等领域事件；js/render.js（530 行）与 js/audio.js（108 行）分别消费事件完成粒子/顿帧渲染与 Web Audio 实时合成（含 DynamicsCompressor 防爆音与音阶随威胁度动态变化的背景旋律）。
- **代码亮点**:
  - js/sim.js 实现了精细的类魂/动作 RPG 手感机制：攻击与翻滚输入缓冲（bufAtk、bufRoll）、武器连段窗口（combo/comboT）、命中顿帧（this.hs）、削韧与硬直（poise/stag）、持壳敌人正面弹刀（clang）与大槌破防（guardbreak），以及火盆全亮后永久清除房间怪物的探索奖励闭环。
  - js/render.js 通过 prep() 预计算全图房间归属 BFS 距离表 _near，并采用 1/4 分辨率离屏遮罩画布 LC 结合 destination-out 径向渐变完成 lightPass() 实时光照渲染，以极低开销呈现明暗边界柔和的火光氛围。
  - 存档系统采用位压缩十六进制编码（hex/unhex）序列化地图迷雾数组 seen 并写入 localStorage，且主画布支持 DPR 上限钳位（Math.min(dpr, 2)）与窗口自适应缩放。
- **缺陷与风险**:
  - 静态分析与源码核查显示缺少 document.visibilitychange 自动暂停处理（仅在 window blur 时清空按键状态），玩家切出标签页后如果仍处战斗环境可能造成节奏失控或音频时钟错位。
  - 仿真循环未采用固定物理步长（fixedStep 为 false），在极端掉帧时依赖 0.05s dt 钳位仍可能对高移速突进或弹幕碰撞精度产生轻微影响；粒子队列 R.P 每帧采用 splice(i, 1) 原地删除，大规模粒子爆发时存在额外数组搬移开销。
  - 未实现移动端触控操作支持（hasTouchSupport 为 false），手机浏览器无法直接操控移动、翻滚与朝向攻击。

**2. 试玩评测**
- **运行与性能**: 本地无头试玩帧率达到 62 FPS，画布规格 1280×720，非空白像素占比 100%，交互前后像素变化率 diffPct 为 61.72%，全程 0 Console Error、0 Console Warning、0 Page Error 且无任何 404 请求，运行状态为 playable。
- **画面与 HUD**: 观察 01_initial.png 可见标题画面极具暗黑奇幻氛围：中央悬吊微弱摇曳的提灯与向上飘散的暖色火星颗粒衬托出柔和发光的「EMBERDEEP ― 燈守りの坑道」主标题，底部日文按键提示排布均衡。进入 02_active.png 实战画面「上層 ― 廃坑道」后，暖橙火盆光晕照亮砖石地面与木箱，四周未探索区自然隐没在深紫黑黑暗中；左上角血条/绿瓶次数/等级经验/蓝矿晶、右上角探索小地图与左下角武器面板（見習いの剣 攻撃力 3）构图克制、字体对比度极佳。
- **玩法与手感**: 游戏构建了以「提灯推进—点燃火盆净化房间—收集矿晶强化刃甲—迎战潜伏暗影与吞火者」为核心的紧凑探索循环，约 15–30 分钟单局时长节奏明快。由于具备输入缓冲、辅助索敌偏移与明确弹刀/破防反馈，桌面端 WASD+键鼠操控流畅精准；但完全缺乏虚拟摇杆与触摸按钮，移动端暂不可玩，且全日语文本对非日语玩家存在一定门槛。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 在 js/main.js 中监听 visibilitychange 与页面失焦自动切换至暂停菜单（S.mode = 'menu'），并为 js/render.js 的 R.P 粒子池改用固定容量环形缓冲或尾元素交换删除，消除高频 splice 开销。
  - 将 js/sim.js 的更新改为固定时间步长累加器（如 1/60s 或 1/120s），保障不同刷新率显示器下的闪避无敌帧与碰撞稳定性。
- **P1 中期玩法深度与内容扩展**:
  - 引入双指/虚拟摇杆与快捷动作键触控 UI，适配平板与手机横屏游玩；同时抽离文本表以提供简体中文、繁体中文与英文多语言切换。
  - 在地图与矿道房间内增加更多机关交互（如可拉动矿车、燃油陷阱桶）与 Boss 阶段专属机制提示。
- **P2 长期架构与生态演进**:
  - 基于 js/sim.js 纯逻辑确定性的先天优势，开发每日随机种子深渊模式（Daily Seed）与无尽炉心竞速挑战，支持录制并回放纯输入流录像。
  - 新增武器模组/护符组合共鸣系统与高周目灾厄词缀，扩展长线重玩价值。

---

<a id="game-jester"></a>
### Jester (`jester`)

- **分类**: party, puzzle, 体感派对 | **托管方式**: author-hosted | **本地运行状态**: `needs_backend_or_media` | **技术栈**: MediaPipe, Three.js, Canvas 2D, Web Audio API, WebSocket
- **四维评分**: 综合 **7.5/10**（玩法 7.5 · 视听 8.5 · 手感 8 · 代码 7.5）
- **实测遥测**: FPS=61, 像素变化=72.4%, Console Errors=0, Local 404=0
- **静态规模**: 34 文件, 3213.2 KB, 5,791 行 (含压缩/打包 JS)
- **一句话总评**: 手工艺剪贴画美术极具感染力，融合姿态识别与剪辑合拍的派对点子出彩。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/jester/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/jester/02_active.png)

**1. 代码评审**
- **架构与实现**: 采用模块化 Vite 生产构建（34 个文件共 3.29MB，主逻辑拆分在 main-CkvLooVW.js、composite-huYNigHA.js、puppet3d-Cks2Zo2U.js、src-DLbgeNir.js 与 qrcode-DJw-22Yv.js 中，配套 bank/index.json 管理 9+ 短片曲库）。技术栈横跨 MediaPipe（FilesetResolver + PoseLandmarker 实时人体关键点识别）、Three.js 3D 木偶渲染、Canvas 2D 抠像合成回放、Web Audio API、WebSocket 多人房联机与二维码扫码入房。index.html 精心编写了 #die-cut、#die-cut-round、#die-cut-prop 等 SVG 滤镜模拟纸质贴纸白边阴影。
- **代码亮点**:
  - 极具匠心的视觉与交互工程：通过 SVG 形态学与高斯模糊滤镜实时为 UI 与道具生成统一的「牛皮纸手账白边贴纸」质感，并内建 version.json 轮询热更新提示条与本地轮次日志诊断面板。
  - 隐私与离线容错意识良好：明确在设置中说明仅记录骨架点位与得分而不上传玩家视频画面，同时将曲库元数据（bank/index.json）与远程依赖分层管理。
- **缺陷与风险**:
  - 运行高度依赖外部实时环境：必须拥有摄像头权限（getUserMedia）、可访问 cdn.jsdelivr.net 下载 MediaPipe WASM 模型，且多人联机与完整视频片段播放（clip.mp4/guides.json）依赖远端服务器，静态检查亦发现 4 个本地未镜像资源（face-track.json 等）返回 404。
  - 源码内出现 19 处 innerHTML 注入且缺少显式 dtClamp 与固定步长保护；在大厅界面中（02_active.png），曲库卡片底部的「Sent in by Anonymous」字样被横向滚动容器下沿轻微裁切。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测帧率 61 FPS，点击引导页「Got it」按钮成功过渡至大厅（pixelDiffPct 72.4%，0 Console/Page Error），但因缺乏物理摄像头与外部 MediaPipe/视频媒体服务，运行状态判定为 needs_backend_or_media，未能进入实际体感录制回合。
- **画面与 HUD**: 01_initial.png 展示 4 张拍立得风格的牛皮纸玩法引导卡片（选片、传电脑、模仿轮廓、群像回放揭晓），胶带贴纸与小丑帽徽章俏皮醒目。02_active.png 进入主大厅：顶部设置/声音/玩法按钮错落如手工纸片，支持 1–4 人切换、「Blind / Normal」盲跳或跟跳模式选择、「Surprise me」随机卡片及曲库缩略图挑选，整体识别度高，仅曲库卡片最底行作者署名略微被截断。
- **玩法与手感**: 玩法构想在同类 Web 派对游戏中独树一帜——尤其是 Blind 模式下每位玩家只看指定人物轮廓各自模仿，最后将所有人抠像合成回放进原短片揭晓笑果，天然适合线下聚会或远程扫码联机；实际体态识别精度与光照容错受限于摄像头与 MediaPipe 运行环境。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 修正大厅曲库横向滚动容器（.library）的底部 padding，避免卡片最后一行作者署名「Sent in by...」被遮挡裁切。
  - 为无摄像头或 MediaPipe CDN 加载失败的场景提供「离线演示模式 / 预设动作回放演示」，让用户与评测环境无需授权相机也能直观体验合拍合成流程。
- **P1 中期玩法深度与内容扩展**:
  - 自托管 MediaPipe WASM 与模型文件以摆脱对 cdn.jsdelivr.net 的强外部依赖，并针对室内暗光/半身入镜场景增加姿态校准引导框。
  - 逐步将 19 处 innerHTML 替换为安全的 DOM 构建或 textContent，降低潜在 XSS 风险（尤其是用户自定义上传短片标题展示）。
- **P2 长期架构与生态演进**:
  - 增加「GIF / 短视频一键导出分享」与基于 WebRTC P2P 的轻量免房主同步方案，降低多人线上派对的服务器运维成本。

---

<a id="game-reel-delve"></a>
### REEL DELVE ― まわる迷宮と三人の旅 (`reel-delve`)

- **分类**: puzzle, roguelite, 策略构筑 | **托管方式**: author-hosted | **本地运行状态**: `playable` | **技术栈**: Canvas 2D, Web Audio API, Vanilla JS
- **四维评分**: 综合 **8.5/10**（玩法 8.5 · 视听 8 · 手感 8.5 · 代码 9）
- **实测遥测**: FPS=61, 像素变化=71.75%, Console Errors=0, Local 404=0
- **静态规模**: 5 文件, 95.4 KB, 1,728 行
- **一句话总评**: 把老虎机转轴与三人地下城编队完美融合，纯逻辑推演架构极其扎实。
- **实测截图**: [01_initial.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/reel-delve/01_initial.png) · [02_active.png](file:///Users/paulrock/Antigravity/fable52game/playtest_screenshots/reel-delve/02_active.png)

**1. 代码评审**
- **架构与实现**: 5 个未混淆文件共 97,707 B（1,728 行）：纯规则模拟核心 js/rules.js（14.3KB，UMD 模块化导出 RD_RULES 供浏览器与 Node 共享，内置无副作用纯函数 resolve() 与种子伪随机数 rnd()）、纯矢量美术模块 js/art.js（15.7KB，手绘硬币/魔物/陷阱/宝箱/水晶与三职业 Q 版角色）、Web Audio 音效与步进 BGM（js/audio.js，7.0KB）及交互渲染控制器 js/game.js（57.7KB）。支援 DPR 钳位与窗口缩放。
- **代码亮点**:
  - 纯函数规则层设计堪称标杆：每次拖拽调整转轴或交换英雄站位，系统都能零副作用地调用 R.resolve(run, pos, order) 实时预演三条路线收益（金币、魔力、血量与最大连携），实现「下見（免费预演）→ 拉杆目押 → 魔力微调 → 自动踏破」的严密策略闭环。
  - 机制协同极富深度：5 条 9 格石制卷轴构成地牢，剑士克魔物、盗贼拆陷阱开宝箱、魔导士采水晶充能魔力；楼梯图标（u/d）还会在行进途中动态交换相邻英雄轨道，B4F/B8F/B12F 关卡大门强制要求 3/4/5 连击破关，营地（camp）可永久向转轴格子种植新图标或升级属性。
- **缺陷与风险**:
  - 触控适配缺失（hasTouchSupport=false）：交互重度依赖鼠标拖拽/滚轮拨轴与 W/S/1–5/Space 等键盘快捷键，手机端点击微调与目押停轴手感未做针对性大按钮优化。
  - 缺少切屏自动暂停（hasVisibilityPause=false）与固定物理步长；此外游戏内密集的日语规则说明（如魔力消耗、门扉惩罚与营地效果）对非日语玩家上手门槛较高。

**2. 试玩评测**
- **运行与性能**: 本地无头浏览器实测帧率 61 FPS，1280×720 画布正常渲染（nonBlankPct 99.47%），触发开始后画面由标题顺利进入 B1F 迷宫实局（pixelDiffPct 71.75%），全程 0 Console Error、0 404。
- **画面与 HUD**: 01_initial.png 为暗色调地牢神殿封面，金色衬线大标题与三位特征鲜明的小英雄立于石质转轴前，焦点明确。02_active.png 展示 B1F/12 完整战局：顶部清晰罗列楼层（B1F/12）、下一道封印门预告（次の門: B4F）、5 枚连携指示灯、红心生命与金币/魔力；左侧标注剑士/盗贼/魔導士职能与 ⇅ 换位按钮；中央 5×3 石轴用红绿蓝虚线贯通路径并在图标右上角实时浮现「+1」「2連」「体力-1」「魔力+1」预测角标；右侧实时汇总面板与金色「レバーを引く（拉杆）」主按钮，信息量虽大但分区井然有序。
- **玩法与手感**: 将传统拉霸机的「目押随机感」转化为「先免费预演布局、拉杆后消耗魔力补救、过关后牌组构筑式改造转轴」的 Roguelite 策略体验，策略深度与反馈爽感兼备；美中不足是前两层教学提示全文字化，首次接触需 1–2 分钟消化规则。

**3. 后续迭代方向**
- **P0 短期修复与手感打磨**:
  - 补全触控端适配（hasTouchSupport）：在每根卷轴上下增加显式的触控拨动箭头按钮及独立停轴热区，方便平板与手机游玩。
  - 加入 visibilitychange 切屏暂停处理（尤其在高速目押 spin 阶段切走标签页时自动暂停旋转），并加入简体中文/英语语言切换。
- **P1 中期玩法深度与内容扩展**:
  - 为首次游玩的 B1F 提供高光引导步骤（例如高亮演示「先用魔力交换盗贼与剑士位置规避 体力-1」），降低文本阅读负担。
  - 扩展更多遗物/饰品与特殊地形格（如双倍格、诅咒石板、Boss 特殊机制），丰富二周目构筑流派。
- **P2 长期架构与生态演进**:
  - 引入每日挑战种子（Daily Delve）与无尽深渊模式（B13F+），依托已有纯逻辑 js/rules.js 支持战绩回放与构筑分享。

---
