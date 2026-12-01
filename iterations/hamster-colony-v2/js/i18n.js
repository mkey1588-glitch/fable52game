const LANG_KEY = 'burrow.sunflower.lang';

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {}
  return 'zh';
})();

export const DICT = {
  zh: {
    'doc.title.habitat': 'Burrow · 向日葵生态箱',
    'doc.title.journal': 'Burrow · 观察日志',
    'nav.habitat': '生态箱',
    'nav.journal': '观察日志',
    'kicker.habitat': 'HABITAT 03 / 观测站',
    'kicker.journal': 'HABITAT 03 / 向日葵之家',
    'title.habitat': '向日葵生态箱',
    'title.journal': '殖民地观察日志',
    'sim.online': '模拟运行中',
    'sim.paused': '已暂停',
    'live.online': 'LIVE',
    'live.paused': 'PAUSED',
    'cam.enclosure': '生态箱视角',
    'cam.director': '导演镜头',
    'cam.directorCam': '导演自动运镜',
    'cam.follow': '追踪视角',
    'cam.reset': '重置视角',
    'cam.foot': '拖拽旋转视角 · 滚轮缩放',
    'cam.footDirector': '导演运镜中 · 拖拽接管控制',
    'cam.dropHintSeed': '点击垫料空地投放葵花籽（按 Esc 退出）',
    'cam.dropHintBerry': '点击垫料空地投放新鲜草莓（按 Esc 退出）',
    'canvas.aria': '交互式 3D 仓鼠生态箱。拖拽旋转视角，滚轮缩放，或点击仓鼠追踪。',
    'aria.brand': 'Burrow 生态箱',
    'aria.langToggle': '切换语言 / Switch Language',
    'aria.snapshot': '导出或导入存档快照',
    'aria.audio': '切换环境音效',
    'aria.help': '操作指南',
    'aria.expand': '切换全屏剧场 (F)',
    'aria.pause': '暂停或继续模拟 (Space)',
    'aria.director': '切换导演自动运镜 (D)',
    'aria.back': '返回居民名录',
    'aria.close': '关闭弹窗',
    'aria.almanac': '打开毛色图鉴',
    'loading.init': '正在初始化生态箱观测镜头...',
    'loading.noWebgl': '需要启用 WebGL 硬件加速以渲染 3D 生态箱。',
    'loading.noThree': '无法加载 Three.js 模块，请检查网络或刷新重试。',
    'care.label': '互动',
    'care.seed': '葵花籽',
    'care.berry': '草莓',
    'care.clean': '清理',
    'care.wheel': '跑轮',
    'care.theme': '主题',
    'care.tunnel': '管道',
    'care.tunnelOn': '开',
    'care.tunnelOff': '收',
    'panel.residents': '居民名录',
    'panel.profile': '居民档案',
    'panel.supplies': '补给与环境',
    'supplies.refill': '一键补给',
    'supplies.food': '粮食',
    'supplies.water': '饮水',
    'supplies.bedding': '垫料',
    'stats.pop': '当前数量',
    'stats.births': '累计新生',
    'stats.deaths': '安详离世',
    'stats.gen': '最高代数',
    'activity.title': '最新动态',
    'activity.viewlog': '查看日志',
    'journal.title': '观测记录',
    'filter.all': '全部',
    'filter.life': '生命周期',
    'filter.supplies': '补给',
    'filter.care': '互动照料',
    'journal.empty': '暂无该分类的观测事件。',
    'footer.save': '本地自动存档 (V3)',
    'footer.saveError': '自动存档暂不可用',
    'footer.tag': 'BURROW V3 · 治愈系仓鼠生态模拟',
    'pedigree.btn': '谱系',
    'pedigree.title': '仓鼠家族谱系树与基因遗传',
    'pedigree.legendAlive': '在世居民',
    'pedigree.legendMemorial': '纪念档案',
    'pedigree.legendInherit': '毛色 / 特质继承连线',
    'pedigree.legendCarrier': '小圆点：隐性携带毛色基因',
    'pedigree.genLabel': '第 {n} 代',
    'pedigree.alive': '在世',
    'pedigree.memorial': '已故',
    'pedigree.founder': '初代始祖',
    'pedigree.parents': '双亲：{a} × {b}',
    'pedigree.coatFrom': '毛色遗传：{src}',
    'pedigree.traitFrom': '性格遗传：{src}',
    'pedigree.srcParentA': '随{name}',
    'pedigree.srcParentB': '随{name}',
    'pedigree.srcRecessive': '隔代/隐性显像（随{name}）',
    'pedigree.srcMutation': '自然新毛色显化',
    'pedigree.srcSpontaneous': '自主性格养成',
    'pedigree.selectHint': '点击上方任意仓鼠节点，查看其双亲、子代与毛色/性格基因传承。',
    'pedigree.focus': '在生态箱中追踪',
    'pedigree.childrenCount': '子代数量：{n}',
    'pedigree.alleles': '毛色基因型：{a} / {b}',
    'pedigree.ageLife': '{age} 天 / 寿元 {life} 天',
    'pedigree.foldAll': '展开全部 {n} 代',
    'pedigree.foldRecent': '仅看近 4 代',
    'pedigree.foldedNote': '已折叠早先 {n} 代（共 {total} 条档案）以保持流畅渲染',
    'pedigree.exportPng': '导出 PNG 海报',
    'pedigree.pngSaved': '家族谱系高清海报已导出！',
    'almanac.btn': '图鉴',
    'almanac.title': '毛色与罕见表型图鉴',
    'almanac.progress': '已点亮表型：{n} / {total}',
    'almanac.unlocked': '已收录',
    'almanac.locked': '未发现',
    'almanac.rare': '稀有突变',
    'almanac.standard': '基础毛色',
    'almanac.firstFound': '第 {day} 天 · 首次由 {name} 显化',
    'almanac.count': '累计诞育 {n} 只',
    'almanac.lockedHint': '通过多代繁育或推荐筑巢互动有几率显化此表型。',
    'pair.title': '推荐筑巢互动',
    'pair.btn': '推荐配对',
    'pair.selectPartner': '选择搭档...',
    'pair.active': '已安排暖巢期待：{a} × {b}',
    'pair.toast': '已为 {a} 与 {b} 布置软垫暖巢，下一胎大概率见证新生命！',
    'briefing.title': '离开期间生态简报',
    'briefing.away': '离线生态共推进了 {mins} 分钟模拟时光',
    'briefing.births': '新诞生宝宝',
    'briefing.deaths': '安详离世',
    'briefing.supplies': '消耗粮 / 水',
    'briefing.wheelChamp': '跑轮健将：{name}（{sec}s）',
    'briefing.newCoats': '解锁新毛色：{coats}',
    'briefing.photo': '拍照留念',
    'briefing.close': '回到生态箱',
    'briefing.photoSaved': '已保存生态箱高清纪念照！',
    'snap.title': '殖民地 JSON 快照导出与导入',
    'snap.desc': '导出的 JSON 包含当前全部仓鼠、家族谱系树、毛色图鉴与主题配置，可用于备份或迁移（兼容 V1/V2 存档自动升级）。',
    'snap.download': '导出 JSON 文件',
    'snap.copy': '复制快照',
    'snap.upload': '从文件导入',
    'snap.apply': '应用文本导入',
    'snap.reset': '重置生态箱',
    'snap.resetConfirm': '确认重置？再次点击',
    'snap.copied': '已复制 JSON 快照到剪贴板。',
    'snap.copyFail': '剪贴板权限受限，请全选文本框手动复制。',
    'snap.downloaded': '已导出快照文件 {file}。',
    'snap.imported': '已成功导入殖民地快照（共 {n} 只仓鼠，第 {gen} 代）！',
    'snap.resetDone': '生态箱已重置为初始向日葵家族。',
    'snap.errEmpty': '请输入或选择有效的 JSON 快照内容。',
    'snap.errJson': 'JSON 格式解析失败，请检查括号与逗号。',
    'snap.errSchema': '快照结构校验失败：缺少有效的居民或状态字段。',
    'help.title': '操作指南',
    'help.rows': [
      ['追踪观察仓鼠', '点击仓鼠'],
      ['环绕旋转视角', '鼠标拖拽'],
      ['缩放观察视距', '滚轮 / 双指捏合'],
      ['投放零食', '点击工具栏或地面'],
      ['暂停 / 继续', 'Space'],
      ['切换模拟倍速', '1 / 2 / 3 / 4'],
      ['切换导演自动运镜', 'D'],
      ['切换全屏剧场', 'F'],
      ['退出当前模式 / 追踪', 'Esc']
    ],
    'help.note': '看护员会在粮水耗尽后自动补充。你也可以随时投喂葵花籽与草莓、清理垫料、更换跑轮与生态箱主题，并在“谱系”与“图鉴”中探索多代遗传与稀有突变。',
    'need.food': '饱食度',
    'need.water': '水分',
    'need.energy': '精力',
    'need.social': '社交',
    'need.joy': '愉悦度',
    'detail.gen': '代数',
    'detail.coat': '毛色',
    'detail.family': '亲缘',
    'detail.founder': '初代始祖',
    'detail.age': '{stage} · {days} 天',
    'detail.viewPedigree': '在家族谱系中查看',
    'stage.pup': '幼崽',
    'stage.juvenile': '少年鼠',
    'stage.adult': '成年鼠',
    'stage.elder': '长老鼠',
    'coat.golden': '金丝熊',
    'coat.silver': '银狐灰',
    'coat.cream': '奶油白',
    'coat.cinnamon': '肉桂棕',
    'coat.sable': '紫貂黑',
    'coat.copper': '琥珀铜',
    'coat.dove': '鸽灰银',
    'coat.sandy': '麦芽沙',
    'coat.calico': '双色花斑',
    'coat.goldvelvet': '金绒琉璃',
    'trait.Curious': '好奇探索',
    'trait.Sociable': '社交达鼠',
    'trait.Athletic': '运动健将',
    'trait.Easygoing': '随和佛系',
    'trait.Sleepy': '嗜睡软萌',
    'trait.Playful': '贪玩调皮',
    'wheel.sage': '鼠尾草绿',
    'wheel.coral': '蜜桃珊瑚',
    'wheel.amber': '暖阳琥珀',
    'wheel.sky': '晴空蔚蓝',
    'habitat.sunflower': '向日葵暖木箱',
    'habitat.sakura': '樱花青苔箱',
    'habitat.winter': '冬日暖绒箱',
    'habitatShort.sunflower': '向日葵',
    'habitatShort.sakura': '樱花',
    'habitatShort.winter': '冬日',
    'period.night': '夜幕',
    'period.sunrise': '晨曦',
    'period.sunset': '暮色',
    'period.daylight': '昼间',
    'day.format': '第 {d} 天',
    'day.short': 'D{d} · {t}',
    'action.wait': '排队饮水中',
    'action.wander': '漫步探索中',
    'action.eat': '享用谷物',
    'action.drink': '饮用清水',
    'action.wheel': '奔跑滚轮中',
    'action.sleep': '木屋酣睡中',
    'action.social': '贴贴社交中',
    'action.slide': '滑梯玩耍中',
    'action.groom': '理毛发呆中',
    'action.treat': '大口享用零食',
    'action.tunnel': '钻透明管道中',
    'enroute.wait': '前往饮水队列',
    'enroute.eat': '前往食盆',
    'enroute.drink': '前往水瓶',
    'enroute.wheel': '奔向跑轮',
    'enroute.sleep': '回巢休息',
    'enroute.social': '去找伙伴贴贴',
    'enroute.slide': '爬向滑梯',
    'enroute.wander': '四处溜达',
    'enroute.groom': '准备理毛',
    'enroute.treat': '飞奔抢食中！',
    'enroute.tunnel': '钻向透明管道',
    'enroute.greeting': '等待伙伴汇合',
    'toast.suppliesFull': '粮食和饮水目前都是满的。',
    'toast.suppliesRefilled': '已补充新鲜谷物与饮水！',
    'toast.seedDropped': '已投放香脆葵花籽，小仓鼠闻香赶来了！',
    'toast.berryDropped': '已投放酸甜草莓，小仓鼠开心极了！',
    'toast.beddingCleaned': '木屑垫料已清理焕新，全员愉悦度提升！',
    'toast.beddingAlreadyClean': '垫料已经十分洁净蓬松，暂无需清理。',
    'toast.wheelChanged': '跑轮已切换为「{theme}」配色。',
    'toast.themeChanged': '生态箱已切换为「{theme}」主题！',
    'toast.tunnelOn': '已放置透明爬行管道玩具！',
    'toast.tunnelOff': '已收起透明爬行管道。',
    'toast.audioUnavailable': '当前浏览器不支持音频播放。',
    'toast.almanacUnlock': '图鉴解锁新毛色：{coat}（{name}）！',
    'event.founders': '向日葵生态箱迎来首批两代仓鼠家族，开启新的栖居篇章。',
    'event.neighbor': '邻近伙伴',
    'event.wheel': '{name} 爬上跑轮畅快奔跑了一圈。',
    'event.slide': '{name} 兴致勃勃地滑下了木滑梯。',
    'event.social': '{name} 和 {partner} 凑在一起暖心贴贴。',
    'event.sleep': '{name} 钻进木屋软垫里安稳入睡。',
    'event.tunnel': '{name} 好奇地钻进了透明爬行管道探险。',
    'event.treatSeed': '{name} 抢先找到了一颗香喷喷的葵花籽！',
    'event.treatBerry': '{name} 抱住一颗水润草莓啃得津津有味！',
    'event.birth': '{parentA} 与 {parentB} 迎来了第 {gen} 代宝宝 {name}。',
    'event.almanacUnlock': '毛色图鉴新解锁：「{coat}」首次在 {name} 身上显化！',
    'event.pairGuided': '你为 {nameA} 与 {nameB} 推荐了软垫暖巢互动。',
    'event.death': '{name} 在 {age} 天大时于软窝中安详离世。',
    'event.foodEmpty': '食盆见底了，看护员正在赶来补粮。',
    'event.waterEmpty': '水瓶喝光了，看护员正在准备添水。',
    'event.foodCaretaker': '看护员为食盆添满了新鲜谷物。',
    'event.waterCaretaker': '看护员重新灌满了清凉饮水。',
    'event.playerRefill': '你亲手补满了食盆谷物和饮水瓶。',
    'event.playerSeed': '你向生态箱投放了香脆葵花籽。',
    'event.playerBerry': '你向生态箱投放了新鲜草莓零食。',
    'event.playerClean': '你彻底清理了垫料，换上了松软洁净的新木屑。',
    'event.playerWheel': '你将跑轮切换为「{theme}」配色。',
    'event.playerTheme': '你将生态箱切换为「{theme}」主题。',
    'event.playerTunnelOn': '你在生态箱中央放置了透明爬行管道玩具。',
    'event.playerTunnelOff': '你收起了透明爬行管道玩具。',
    'event.migrated': '已成功导入殖民地快照数据。'
  },
  en: {
    'doc.title.habitat': 'Burrow · Sunflower Hollow V3',
    'doc.title.journal': 'Burrow · Colony Journal',
    'nav.habitat': 'Habitat',
    'nav.journal': 'Journal',
    'kicker.habitat': 'HABITAT 03 / OBSERVATORY',
    'kicker.journal': 'HABITAT 03 / SUNFLOWER HOLLOW',
    'title.habitat': 'Sunflower Hollow',
    'title.journal': 'Colony Journal',
    'sim.online': 'Simulation online',
    'sim.paused': 'Simulation paused',
    'live.online': 'LIVE',
    'live.paused': 'PAUSED',
    'cam.enclosure': 'ENCLOSURE CAM',
    'cam.director': 'Director',
    'cam.directorCam': 'DIRECTOR CAM',
    'cam.follow': 'FOLLOW CAM',
    'cam.reset': 'Reset view',
    'cam.foot': 'Drag to orbit · Scroll to zoom',
    'cam.footDirector': 'Director mode · Drag to take control',
    'cam.dropHintSeed': 'Click bedding to drop sunflower seeds (Esc to exit)',
    'cam.dropHintBerry': 'Click bedding to drop fresh strawberries (Esc to exit)',
    'canvas.aria': 'Interactive 3D hamster habitat. Drag to orbit, scroll to zoom, or select a hamster.',
    'aria.brand': 'Burrow habitat',
    'aria.langToggle': 'Switch Language / 切换语言',
    'aria.snapshot': 'Export or import colony snapshot',
    'aria.audio': 'Toggle habitat sounds',
    'aria.help': 'Habitat controls',
    'aria.expand': 'Expand habitat (F)',
    'aria.pause': 'Pause or resume simulation (Space)',
    'aria.director': 'Toggle automatic camera direction (D)',
    'aria.back': 'Return to residents',
    'aria.close': 'Close dialog',
    'aria.almanac': 'Open coat almanac',
    'loading.init': 'Opening enclosure camera...',
    'loading.noWebgl': 'The enclosure needs WebGL. Enable hardware acceleration and reload.',
    'loading.noThree': 'Could not load Three.js ES module. Please reload.',
    'care.label': 'Care',
    'care.seed': 'Seed',
    'care.berry': 'Berry',
    'care.clean': 'Clean',
    'care.wheel': 'Wheel',
    'care.theme': 'Theme',
    'care.tunnel': 'Tunnel',
    'care.tunnelOn': 'On',
    'care.tunnelOff': 'Off',
    'panel.residents': 'Residents',
    'panel.profile': 'Resident profile',
    'panel.supplies': 'Supplies & Care',
    'supplies.refill': 'Refill',
    'supplies.food': 'Food',
    'supplies.water': 'Water',
    'supplies.bedding': 'Bedding',
    'stats.pop': 'Population',
    'stats.births': 'Births',
    'stats.deaths': 'Deaths',
    'stats.gen': 'Generation',
    'activity.title': 'Activity',
    'activity.viewlog': 'View journal',
    'journal.title': 'Field notes',
    'filter.all': 'All events',
    'filter.life': 'Life cycle',
    'filter.supplies': 'Supplies',
    'filter.care': 'Care & Toys',
    'journal.empty': 'No events in this category yet.',
    'footer.save': 'Local autosave (V3)',
    'footer.saveError': 'Autosave unavailable',
    'footer.tag': 'BURROW V3 · COLONY SIMULATOR',
    'pedigree.btn': 'Tree',
    'pedigree.title': 'Family Pedigree & Coat/Trait Genetics',
    'pedigree.legendAlive': 'Living resident',
    'pedigree.legendMemorial': 'Past generation',
    'pedigree.legendInherit': 'Inherited coat / trait line',
    'pedigree.legendCarrier': 'Small dot: recessive carrier allele',
    'pedigree.genLabel': 'GEN {n}',
    'pedigree.alive': 'Alive',
    'pedigree.memorial': 'Past',
    'pedigree.founder': 'Founder',
    'pedigree.parents': 'Parents: {a} × {b}',
    'pedigree.coatFrom': 'Coat: {src}',
    'pedigree.traitFrom': 'Trait: {src}',
    'pedigree.srcParentA': 'from {name}',
    'pedigree.srcParentB': 'from {name}',
    'pedigree.srcRecessive': 'recessive ({name})',
    'pedigree.srcMutation': 'spontaneous coat',
    'pedigree.srcSpontaneous': 'unique trait',
    'pedigree.selectHint': 'Click any hamster node above to trace ancestors, offspring, and inherited genetics.',
    'pedigree.focus': 'Follow in Habitat',
    'pedigree.childrenCount': 'Offspring: {n}',
    'pedigree.alleles': 'Coat alleles: {a} / {b}',
    'pedigree.ageLife': '{age}d / life {life}d',
    'pedigree.foldAll': 'Show All {n} Gens',
    'pedigree.foldRecent': 'Recent 4 Gens',
    'pedigree.foldedNote': 'Folded {n} earlier generations ({total} total records) for smooth rendering',
    'pedigree.exportPng': 'Export PNG',
    'pedigree.pngSaved': 'High-res Pedigree PNG poster exported!',
    'almanac.btn': 'Coats',
    'almanac.title': 'Coat & Rare Phenotype Almanac',
    'almanac.progress': 'Discovered: {n} / {total}',
    'almanac.unlocked': 'Unlocked',
    'almanac.locked': 'Undiscovered',
    'almanac.rare': 'Rare Mutation',
    'almanac.standard': 'Standard',
    'almanac.firstFound': 'Day {day} · First seen on {name}',
    'almanac.count': 'Bred {n} total',
    'almanac.lockedHint': 'Breed across generations or use guided nest pairing to discover.',
    'pair.title': 'Guided Nest Pairing',
    'pair.btn': 'Pair Nest',
    'pair.selectPartner': 'Choose partner...',
    'pair.active': 'Cozy nest boosted: {a} × {b}',
    'pair.toast': 'Prepared a cozy nest for {a} & {b} — higher chance of new pups soon!',
    'briefing.title': 'While You Were Away',
    'briefing.away': 'Colony simulated {mins} min of cozy burrow life',
    'briefing.births': 'New Pups',
    'briefing.deaths': 'Peaceful Passings',
    'briefing.supplies': 'Food / Water Used',
    'briefing.wheelChamp': 'Wheel Star: {name} ({sec}s)',
    'briefing.newCoats': 'New Coats Unlocked: {coats}',
    'briefing.photo': 'Save Photo',
    'briefing.close': 'Return to Habitat',
    'briefing.photoSaved': 'Saved high-res habitat snapshot!',
    'snap.title': 'Colony JSON Snapshot Export & Import',
    'snap.desc': 'Export a portable JSON snapshot of residents, pedigree tree, coat almanac, and themes. Supports V3/V2 snapshots and migrates V1 saves.',
    'snap.download': 'Export JSON File',
    'snap.copy': 'Copy JSON',
    'snap.upload': 'Import File',
    'snap.apply': 'Apply JSON',
    'snap.reset': 'Reset Colony',
    'snap.resetConfirm': 'Confirm reset?',
    'snap.copied': 'Colony JSON snapshot copied to clipboard.',
    'snap.copyFail': 'Clipboard blocked; please copy the highlighted JSON manually.',
    'snap.downloaded': 'Downloaded snapshot {file}.',
    'snap.imported': 'Imported colony snapshot ({n} residents, Gen {gen})!',
    'snap.resetDone': 'Colony reset to the starting Sunflower Hollow family.',
    'snap.errEmpty': 'Please paste or select a valid JSON snapshot.',
    'snap.errJson': 'Invalid JSON syntax. Please check braces and quotes.',
    'snap.errSchema': 'Snapshot validation failed: missing valid residents or state fields.',
    'help.title': 'Habitat controls',
    'help.rows': [
      ['Follow a resident', 'Click hamster'],
      ['Orbit the enclosure', 'Drag'],
      ['Zoom the camera', 'Scroll / pinch'],
      ['Drop treats', 'Toolbar or floor click'],
      ['Pause or resume', 'Space'],
      ['Change speed', '1 / 2 / 3 / 4'],
      ['Toggle director camera', 'D'],
      ['Expand the habitat', 'F'],
      ['Exit mode / follow view', 'Esc']
    ],
    'help.note': 'The caretaker refills empty food and water automatically. Drop seeds or berries, refresh bedding, switch wheel & habitat themes, and track genetics in the Family Tree & Coat Almanac.',
    'need.food': 'Fullness',
    'need.water': 'Hydration',
    'need.energy': 'Energy',
    'need.social': 'Social',
    'need.joy': 'Happiness',
    'detail.gen': 'Generation',
    'detail.coat': 'Coat',
    'detail.family': 'Family',
    'detail.founder': 'Founder',
    'detail.age': '{stage} · {days} days',
    'detail.viewPedigree': 'View in Family Tree',
    'stage.pup': 'Pup',
    'stage.juvenile': 'Juvenile',
    'stage.adult': 'Adult',
    'stage.elder': 'Elder',
    'coat.golden': 'Golden',
    'coat.silver': 'Silver',
    'coat.cream': 'Cream',
    'coat.cinnamon': 'Cinnamon',
    'coat.sable': 'Sable',
    'coat.copper': 'Copper',
    'coat.dove': 'Dove',
    'coat.sandy': 'Sandy',
    'coat.calico': 'Calico Patch',
    'coat.goldvelvet': 'Gold Velvet',
    'trait.Curious': 'Curious',
    'trait.Sociable': 'Sociable',
    'trait.Athletic': 'Athletic',
    'trait.Easygoing': 'Easygoing',
    'trait.Sleepy': 'Sleepy',
    'trait.Playful': 'Playful',
    'wheel.sage': 'Sage',
    'wheel.coral': 'Coral',
    'wheel.amber': 'Amber',
    'wheel.sky': 'Sky',
    'habitat.sunflower': 'Sunflower Wood',
    'habitat.sakura': 'Sakura Moss',
    'habitat.winter': 'Winter Fleece',
    'habitatShort.sunflower': 'Sun',
    'habitatShort.sakura': 'Sakura',
    'habitatShort.winter': 'Winter',
    'period.night': 'Nighttime',
    'period.sunrise': 'Sunrise',
    'period.sunset': 'Sunset',
    'period.daylight': 'Daylight',
    'day.format': 'Day {d}',
    'day.short': 'D{d} · {t}',
    'action.wait': 'At the water queue',
    'action.wander': 'Exploring',
    'action.eat': 'Eating',
    'action.drink': 'Drinking',
    'action.wheel': 'Wheel running',
    'action.sleep': 'Sleeping',
    'action.social': 'Socializing',
    'action.slide': 'Sliding',
    'action.groom': 'Grooming',
    'action.treat': 'Enjoying treat',
    'action.tunnel': 'Crawling tunnel',
    'enroute.wait': 'Joining water queue',
    'enroute.eat': 'Finding a snack',
    'enroute.drink': 'Getting water',
    'enroute.wheel': 'Off to the wheel',
    'enroute.sleep': 'Nesting',
    'enroute.social': 'Saying hello',
    'enroute.slide': 'Heading to slide',
    'enroute.wander': 'Exploring',
    'enroute.groom': 'Grooming',
    'enroute.treat': 'Dashing for treat!',
    'enroute.tunnel': 'Heading to tunnel',
    'enroute.greeting': 'Greeting a friend',
    'toast.suppliesFull': 'Both supplies are full.',
    'toast.suppliesRefilled': 'Food and water replenished!',
    'toast.seedDropped': 'Dropped sunflower seeds — a hamster is dashing over!',
    'toast.berryDropped': 'Dropped a juicy strawberry — instant joy boost!',
    'toast.beddingCleaned': 'Bedding refreshed! Everyone feels happier.',
    'toast.beddingAlreadyClean': 'Bedding is already clean and fluffy.',
    'toast.wheelChanged': 'Wheel palette changed to {theme}.',
    'toast.themeChanged': 'Habitat theme switched to {theme}!',
    'toast.tunnelOn': 'Transparent crawl tunnel placed in enclosure!',
    'toast.tunnelOff': 'Crawl tunnel stored away.',
    'toast.audioUnavailable': 'Audio is unavailable in this browser.',
    'toast.almanacUnlock': 'New coat unlocked in Almanac: {coat} ({name})!',
    'event.founders': 'Two generations of founders settled into Sunflower Hollow.',
    'event.neighbor': 'a neighbor',
    'event.wheel': '{name} claimed a lively turn on the wheel.',
    'event.slide': '{name} climbed up for a slide.',
    'event.social': '{name} shared a cozy moment with {partner}.',
    'event.sleep': '{name} curled up in the nest.',
    'event.tunnel': '{name} explored the transparent crawl tunnel.',
    'event.treatSeed': '{name} munched happily on a sunflower seed treat!',
    'event.treatBerry': '{name} savored a sweet strawberry treat!',
    'event.birth': '{parentA} & {parentB} welcomed {name}, a Gen {gen} pup.',
    'event.almanacUnlock': 'Almanac unlocked: {coat} appeared for the first time on {name}!',
    'event.pairGuided': 'You arranged a cozy nest pairing for {nameA} & {nameB}.',
    'event.death': '{name} passed peacefully at {age} days old.',
    'event.foodEmpty': 'The food bowl is empty. A refill is on its way.',
    'event.waterEmpty': 'The water bottle is empty. A refill is on its way.',
    'event.foodCaretaker': 'The caretaker filled the bowl with fresh seeds.',
    'event.waterCaretaker': 'The caretaker refilled the water bottle.',
    'event.playerRefill': 'You refilled the seed bowl and water bottle.',
    'event.playerSeed': 'You scattered sunflower seeds in the enclosure.',
    'event.playerBerry': 'You placed a fresh strawberry treat.',
    'event.playerClean': 'You refreshed the wood-shaving bedding.',
    'event.playerWheel': 'You swapped the running wheel theme to {theme}.',
    'event.playerTheme': 'You switched the habitat theme to {theme}.',
    'event.playerTunnelOn': 'You placed the transparent crawl tunnel toy.',
    'event.playerTunnelOff': 'You stored away the crawl tunnel toy.',
    'event.migrated': 'Colony snapshot imported and ready.'
  }
};

export const COAT_KEYS = [
  'golden', 'silver', 'cream', 'cinnamon', 'sable', 'copper', 'dove', 'sandy', 'calico', 'goldvelvet'
];

export const format2 = (v) => String(v).padStart(2, '0');

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (lang !== 'zh' && lang !== 'en') return currentLang;
  currentLang = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  return currentLang;
}

export function t(key, vars) {
  const table = DICT[currentLang] || DICT.zh;
  let str = table[key] ?? DICT.en[key] ?? key;
  if (vars && typeof str === 'string') {
    for (const [k, val] of Object.entries(vars)) {
      str = str.replaceAll('{' + k + '}', String(val));
    }
  }
  return str;
}

export function coatLabel(idx) {
  const k = COAT_KEYS[idx] || 'golden';
  return t('coat.' + k);
}

export function traitLabel(traitKey) {
  return t('trait.' + traitKey);
}

export function stageLabel(stageKey) {
  return t('stage.' + stageKey);
}

export function wheelThemeLabel(themeId) {
  return t('wheel.' + themeId);
}

export function habitatThemeLabel(themeId, short = false) {
  return t((short ? 'habitatShort.' : 'habitat.') + (themeId || 'sunflower'));
}

export function actionLabel(actionKey, phase) {
  if (phase === 'waiting') return t('enroute.greeting');
  if (phase === 'travel') return t('enroute.' + actionKey);
  return t('action.' + actionKey);
}

export function clockAt(simTime, DAY = 140) {
  const days = simTime / DAY + 9.2 / 24;
  const minutes = Math.floor((days % 1) * 1440);
  return {
    day: Math.floor(days) + 1,
    hour: minutes / 60,
    time: format2(Math.floor(minutes / 60)) + ':' + format2(minutes % 60)
  };
}

export function dayText(simTime, DAY = 140) {
  const c = clockAt(simTime, DAY);
  return t('day.short', { d: format2(c.day), t: c.time });
}

export function formatEvent(entry) {
  if (!entry) return '';
  if (entry.key) {
    const p = { ...(entry.params || {}) };
    if (p.themeId) p.theme = wheelThemeLabel(p.themeId);
    if (p.habitatThemeId) p.theme = habitatThemeLabel(p.habitatThemeId, false);
    if (p.coatIdx != null) p.coat = coatLabel(p.coatIdx);
    if (p.partner === '') p.partner = t('event.neighbor');
    return t(entry.key, p);
  }
  return entry.text || '';
}

export function applyStaticTranslations() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });

  const langLabel = document.getElementById('langLabel');
  if (langLabel) langLabel.textContent = currentLang === 'zh' ? 'EN' : '中文';

  const helpBody = document.getElementById('helpBody');
  if (helpBody) {
    const rows = DICT[currentLang]['help.rows'] || [];
    helpBody.innerHTML =
      rows.map(([label, key]) => `<div class="helprow">${label}<kbd>${key}</kbd></div>`).join('') +
      `<p>${t('help.note')}</p>`;
  }

  const snapDesc = document.getElementById('snapshotDesc');
  if (snapDesc) snapDesc.textContent = t('snap.desc');
  const snapTitle = document.getElementById('snapshotTitle');
  if (snapTitle) snapTitle.textContent = t('snap.title');
  const pedTitle = document.getElementById('pedigreeTitle');
  if (pedTitle) pedTitle.textContent = t('pedigree.title');
  const almanacTitle = document.getElementById('almanacTitle');
  if (almanacTitle) almanacTitle.textContent = t('almanac.title');
  const briefTitle = document.getElementById('briefingTitle');
  if (briefTitle) briefTitle.textContent = t('briefing.title');
}
