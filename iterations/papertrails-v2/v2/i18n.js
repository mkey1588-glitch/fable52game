export const SUPPORTED_LANGS = ['en', 'zh'];
export const DEFAULT_LANG = 'en';

export const I18N = {
  en: {
    brandTitle: 'Papertrails',
    brandSub: 'Origami Companion',
    hint: 'WASD / click to walk  ·  Shift run  ·  Ctrl slow  ·  Tab map  ·  N night  ·  M music  ·  V view',

    // Dock buttons
    btnMap: 'Map',
    btnDay: 'Day',
    btnNight: 'Night',
    btnMusic: 'Music',
    btnSound: 'Sound',
    btnMuted: 'Muted',
    btnView: 'View',
    btnJournal: 'Journal',
    btnPostcard: 'Postcard',
    btnQuality: 'FX',
    btnCursor: 'Cursor',
    btnLang: '中文',
    btnPause: 'Pause',
    btnResume: 'Resume',

    // Tooltips
    tipMap: 'Open or close hand-drawn atlas map (Tab / E)',
    tipDayNight: 'Switch Day / Night lighting (N)',
    tipMusic: 'Toggle generative piano score (M)',
    tipMute: 'Mute or unmute all audio',
    tipView: 'Cycle camera framing (V)',
    tipJournal: 'Open Origami Biome Field Journal & Guide (J)',
    tipPostcard: 'Export Folded Pop-Up Postcard PNG (P)',
    tipQuality: 'Switch Graphics Quality / Auto 60 FPS',
    tipCursor: 'Toggle Origami / System / Hidden cursor',
    tipLang: 'Switch language (EN / 中文)',
    tipStampToggle: 'Toggle cardstock border & postal stamp on PNG export',

    // Camera presets
    cam_journey: 'Journey',
    cam_close: 'Close',
    cam_wide: 'Wide',
    cam_low: 'Low',
    cam_postcard: 'Postcard',

    // Quality modes
    qual_auto: 'Auto 60',
    qual_high: 'High',
    qual_med: 'Med',
    qual_low: 'Low',

    // Cursor modes
    cur_origami: 'Origami',
    cur_system: 'Pointer',
    cur_hidden: 'Hidden',

    // Journal Modal
    journalTitle: 'Origami Field Journal',
    journalSubtitle: 'Biomes, pop-up landmarks, and folding milestones',
    tabBiomes: 'Biomes',
    tabLandmarks: 'Landmarks',
    tabMilestones: 'Milestones',
    tabControls: 'Guide',
    progressLabel: 'Discovery',
    visitedBadge: 'Visited',
    unvisitedBadge: 'Uncharted',
    discoveredBadge: 'Spotted',
    undiscoveredBadge: 'Unseen',
    unlockedBadge: 'Unlocked',
    lockedBadge: 'Locked',
    closeLabel: 'Close',
    stampOption: 'Cardstock Stamp Border',
    exportPostcardNow: 'Save Postcard PNG',
    postcardSaved: 'Pop-Up Postcard saved!',
    postcardFailed: 'Could not capture canvas yet.',
    pausedBanner: 'Paused in background · Click or return to resume',
    statsCells: 'Tiles',
    statsLanterns: 'Lanterns',
    statsScraps: 'Keepsakes',
    statsFps: 'FPS',

    // Toast prefixes
    toastBiome: 'New Biome Entered',
    toastLandmark: 'Landmark Spotted',
    toastMilestone: 'Milestone Unlocked',

    // Guide / Controls tab
    guideIntro: 'Wander an endless Wave-Function-Collapse pop-up paper world. Everything folds upward around your footsteps and settles back into the page behind you.',
    guideControlsTitle: 'Controls & Shortcuts',
    guideItems: [
      'Click / Tap / Drag anywhere on the page to walk toward a trail.',
      'WASD or Arrow keys steer directly; Shift runs, Ctrl toggles slow stroll.',
      'Tab or E opens the hand-painted parchment Atlas Map (drag to pan, scroll to zoom).',
      'N switches between Sunlit Day and Lantern Night; M toggles piano music.',
      'V cycles 5 camera presets including Postcard framing.',
      'J opens this Field Journal; P exports a folded Pop-Up Postcard PNG.'
    ],
    guideKeepsakesTitle: 'Keepsakes & Lanterns',
    guideKeepsakesBody: 'Each biome hides pressed paper keepsakes along meadows and paths, while glowing paper stars appear under night skies. Walk past roadside lanterns to kindle them in warm amber.',

    // Biomes
    biome_heartland_name: 'Heartland',
    biome_heartland_mood: 'Warm sunlit meadows & timber villages',
    biome_heartland_flora: 'Rolling hills, windmills, stone bridges, falling autumn leaves',
    biome_heartland_scrap: 'Pressed Leaf',
    biome_desert_name: 'Sunbaked Desert',
    biome_desert_mood: 'Ochre dunes & ancient canyon ruins',
    biome_desert_flora: 'Sweeping sand folds, saguaro cacti, desert camps, oasis pools',
    biome_desert_scrap: 'Fossil Shell',
    biome_snow_name: 'Frostpeak Snow',
    biome_snow_mood: 'Crisp winter drifts & cozy timber cabins',
    biome_snow_flora: 'Snowy pines, frozen ponds, warm lantern hamlets, drifting flakes',
    biome_snow_scrap: 'Paper Snowflake',
    biome_blossom_name: 'Blossom Vale',
    biome_blossom_mood: 'Sakura orchards & tranquil gazebos',
    biome_blossom_flora: 'Cherry petals, manicured gardens, riverside paths, fireflies at dusk',
    biome_blossom_scrap: 'Pressed Blossom',
    biome_pinewood_name: 'Pinewood Hollow',
    biome_pinewood_mood: 'Misty evergreen woods & forest watchtowers',
    biome_pinewood_flora: 'Tall pines, mushroom glades, gentle rain, glowing fireflies',
    biome_pinewood_scrap: 'Owl Feather',

    // Landmarks
    lm_windmill: 'Paper Windmill',
    lm_church: 'Country Chapel',
    lm_manor: 'Hilltop Manor',
    lm_market_square: 'Market Square',
    lm_barn_farm: 'Timber Barn',
    lm_village: 'Hamlet Row',
    lm_village_green: 'Village Green',
    lm_bridge: 'Arched Bridge',
    lm_pond: 'Reed Pond',
    lm_lantern_post: 'Wayside Lantern',
    lm_desert_ruin: 'Sandstone Ruin',
    lm_desert_oasis: 'Palm Oasis',
    lm_desert_market: 'Bazaar Tent',
    lm_desert_camp: 'Nomad Camp',
    lm_snow_cabin: 'Snow Cabin',
    lm_snow_hamlet: 'Winter Hamlet',
    lm_frozen_pond: 'Frozen Pond',
    lm_blossom_gazebo: 'Blossom Gazebo',
    lm_blossom_orchard: 'Sakura Orchard',
    lm_watchtower: 'Forest Watchtower',
    lm_mushroom_glade: 'Mushroom Glade',
    lm_fallen_log: 'Mossy Fallen Log',

    // Milestones
    ms_first_step_title: 'First Fold',
    ms_first_step_desc: 'Take your first steps across the open pop-up book.',
    ms_nightfall_title: 'Lanterns at Dusk',
    ms_nightfall_desc: 'Experience the world folded under twilight & nightfall.',
    ms_daybreak_title: 'Morning Crease',
    ms_daybreak_desc: 'Greet the sunlit paper morning after exploring.',
    ms_all_biomes_title: 'Five-Biome Cartographer',
    ms_all_biomes_desc: 'Set foot in Heartland, Desert, Snow, Blossom, and Pinewood.',
    ms_first_scrap_title: 'Pressed Keepsake',
    ms_first_scrap_desc: 'Collect your first folded paper keepsake.',
    ms_first_lantern_title: 'Keeper of Sparks',
    ms_first_lantern_desc: 'Kindle a wayside paper lantern.',
    ms_landmark_spotter_title: 'Pop-Up Architect',
    ms_landmark_spotter_desc: 'Spot 5 distinct pop-up landmarks along your journey.',
    ms_cartographer_25_title: 'Atlas Wanderer',
    ms_cartographer_25_desc: 'Unfold and chart 25 tiles across the endless book.',
    ms_postcard_maker_title: 'Paper Postcard',
    ms_postcard_maker_desc: 'Export a folded pop-up postcard PNG.'
  },
  zh: {
    brandTitle: 'Papertrails 纸境漫游',
    brandSub: '折纸漫游手账',
    hint: 'WASD / 点击行走  ·  Shift 奔跑  ·  Ctrl 慢步  ·  Tab 地图  ·  N 昼夜  ·  M 音乐  ·  V 视角',

    // Dock buttons
    btnMap: '地图',
    btnDay: '白昼',
    btnNight: '夜色',
    btnMusic: '音乐',
    btnSound: '音效',
    btnMuted: '静音',
    btnView: '视角',
    btnJournal: '图鉴',
    btnPostcard: '明信片',
    btnQuality: '画质',
    btnCursor: '指针',
    btnLang: 'EN',
    btnPause: '暂停',
    btnResume: '继续',

    // Tooltips
    tipMap: '打开或关闭手绘羊皮纸地图 (Tab / E)',
    tipDayNight: '切换白昼与夜晚光影 (N)',
    tipMusic: '开启或暂停生成式钢琴配乐 (M)',
    tipMute: '静音或恢复全部声音',
    tipView: '切换机位视角预设 (V)',
    tipJournal: '打开折纸生态图鉴与探索手账 (J)',
    tipPostcard: '一键导出立体明信片 PNG (P)',
    tipQuality: '切换画质档位 / 自适应 60 FPS',
    tipCursor: '切换折纸指针 / 系统指针 / 隐藏指针',
    tipLang: '切换界面语言 (EN / 中文)',
    tipStampToggle: '导出 PNG 时附带立体书纸边与邮戳',

    // Camera presets
    cam_journey: '漫游',
    cam_close: '近景',
    cam_wide: '广角',
    cam_low: '低俯',
    cam_postcard: '明信片',

    // Quality modes
    qual_auto: '智能 60',
    qual_high: '高画质',
    qual_med: '均衡',
    qual_low: '流畅',

    // Cursor modes
    cur_origami: '折纸',
    cur_system: '标准',
    cur_hidden: '沉浸',

    // Journal Modal
    journalTitle: '折纸生态图鉴与手账',
    journalSubtitle: '五大生物群系、立体地标与漫游里程碑',
    tabBiomes: '群系图鉴',
    tabLandmarks: '立体地标',
    tabMilestones: '探索里程碑',
    tabControls: '操作指南',
    progressLabel: '探索完成度',
    visitedBadge: '已踏足',
    unvisitedBadge: '未涉足',
    discoveredBadge: '已发现',
    undiscoveredBadge: '未发现',
    unlockedBadge: '已达成',
    lockedBadge: '未解锁',
    closeLabel: '关闭',
    stampOption: '附带纸边邮戳框',
    exportPostcardNow: '保存明信片 PNG',
    postcardSaved: '立体明信片已导出！',
    postcardFailed: '当前暂无法截取画面。',
    pausedBanner: '后台已自动休眠省电 · 切回页面或点击继续',
    statsCells: '已展开格',
    statsLanterns: '灯笼',
    statsScraps: '纸粹',
    statsFps: '帧率',

    // Toast prefixes
    toastBiome: '踏入新群系',
    toastLandmark: '发现立体地标',
    toastMilestone: '达成新里程碑',

    // Guide / Controls tab
    guideIntro: '漫步于波函数坍缩生成的无尽立体纸书世界。纸页在你的脚步前方缓缓立起，在身后轻轻合拢归位。',
    guideControlsTitle: '操作与快捷键',
    guideItems: [
      '在书页任意位置点击或长按拖拽，旅人便会自动寻路前往。',
      'WASD 或方向键可直接行走；按住 Shift 奔跑，Ctrl 切换漫步。',
      '按 Tab 或 E 打开手绘羊皮纸地图（支持拖拽平移与滚轮缩放）。',
      '按 N 切换阳光白昼与灯火夜色；按 M 开关钢琴配乐。',
      '按 V 轮换 5 种镜头预设（含专属“明信片”构图）。',
      '按 J 打开生态图鉴；按 P 一键导出立体书明信片 PNG。'
    ],
    guideKeepsakesTitle: '纸粹收集与点灯',
    guideKeepsakesBody: '每个群系的小径与草地旁都藏有压花纸粹，夜幕降临时还会出现发光纸星；经过路旁灯笼时会自动点亮暖黄微光。',

    // Biomes
    biome_heartland_name: '暖阳原野',
    biome_heartland_mood: '阳光牧场与木屋村落',
    biome_heartland_flora: '起伏丘陵、风车、石拱桥与飘落秋叶',
    biome_heartland_scrap: '压制树叶',
    biome_desert_name: '炽沙荒漠',
    biome_desert_mood: '赭石沙丘与远古沙石遗迹',
    biome_desert_flora: '褶皱沙浪、仙人掌、游牧营地与棕榈绿洲',
    biome_desert_scrap: '化石贝壳',
    biome_snow_name: '霜雪群峰',
    biome_snow_mood: '清冽雪原与暖灯木屋',
    biome_snow_flora: '积雪松林、冰封池塘、雪夜村落与漫天飞雪',
    biome_snow_scrap: '剪纸雪花',
    biome_blossom_name: '落樱芳谷',
    biome_blossom_mood: '绯樱果园与溪畔凉亭',
    biome_blossom_flora: '飘零花瓣、花木庭院、溪流小径与黄昏萤火',
    biome_blossom_scrap: '压制樱花',
    biome_pinewood_name: '幽林松涧',
    biome_pinewood_mood: '薄雾深林与林间瞭望塔',
    biome_pinewood_flora: '高耸苍松、蘑菇林间空地、细雨薄雾与萤火虫',
    biome_pinewood_scrap: '猫头鹰羽',

    // Landmarks
    lm_windmill: '纸艺风车',
    lm_church: '乡村礼拜堂',
    lm_manor: '山丘庄园',
    lm_market_square: '集市广场',
    lm_barn_farm: '木结构谷仓',
    lm_village: '村舍长街',
    lm_village_green: '村心草坪',
    lm_bridge: '溪流拱桥',
    lm_pond: '芦苇池塘',
    lm_lantern_post: '路旁灯柱',
    lm_desert_ruin: '砂岩古迹',
    lm_desert_oasis: '沙漠绿洲',
    lm_desert_market: '沙海集市',
    lm_desert_camp: '游牧帐篷',
    lm_snow_cabin: '雪地木屋',
    lm_snow_hamlet: '雪原小村',
    lm_frozen_pond: '冰封雪池',
    lm_blossom_gazebo: '落樱凉亭',
    lm_blossom_orchard: '樱花林园',
    lm_watchtower: '林间瞭望塔',
    lm_mushroom_glade: '蘑菇林间空地',
    lm_fallen_log: '苔藓枯木',

    // Milestones
    ms_first_step_title: '初折纸页',
    ms_first_step_desc: '在立体书世界中迈出你的第一步。',
    ms_nightfall_title: '暮色点灯',
    ms_nightfall_desc: '在灯火通明的夜晚漫步纸境。',
    ms_daybreak_title: '晨光折痕',
    ms_daybreak_desc: '于昼夜交替间迎接纸页上的朝阳。',
    ms_all_biomes_title: '五境绘卷师',
    ms_all_biomes_desc: '足迹遍及原野、荒漠、霜雪、落樱与松涧五大群系。',
    ms_first_scrap_title: '初拾纸粹',
    ms_first_scrap_desc: '收集到第一枚立体书压花纸粹。',
    ms_first_lantern_title: '点灯人',
    ms_first_lantern_desc: '点亮第一盏路旁纸灯笼。',
    ms_landmark_spotter_title: '立体地标巡礼',
    ms_landmark_spotter_desc: '在旅途中发现 5 种不同的立体地标。',
    ms_cartographer_25_title: '漫游手账',
    ms_cartographer_25_desc: '在无尽立体书中展开并记录 25 个方格。',
    ms_postcard_maker_title: '折纸明信片',
    ms_postcard_maker_desc: '导出一张专属立体书明信片 PNG。'
  }
};

export function normalizeLang(lang) {
  return SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
}

export function t(lang, key) {
  const safeLang = normalizeLang(lang);
  return I18N[safeLang][key] ?? I18N.en[key] ?? key;
}
