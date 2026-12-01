'use strict';
// Trilingual Pack: 简体中文 (zh) / 日本語 (ja) / English (en)
const I18N = (() => {
  const langs = ['zh', 'ja', 'en'];
  const labels = { zh: '中文', ja: '日本語', en: 'EN' };
  const docLang = { zh: 'zh-CN', ja: 'ja', en: 'en' };

  const DICT = {
    zh: {
      appTitle: '一粒庭园',
      appSub: '倾注微尘粒砂，在玻璃瓶中点亮静谧夜庭',
      colophon: '一粒庭园 · One-Grain Garden',
      bloomedCount: '已开花瓶 {n} / 9',
      discCount: '生态发现 {n} / {total}',
      startFirst: '▶ 开始旅程 · 1 {name}',
      continueStage: '▶ 继续庭园 · {n} {name}',
      openFree: '▶ 进入自由之瓶 (∞)',
      workshopBtn: '瓶景工坊',
      journalBtn: '发现笔记',
      journalShort: '发现笔记  (N)',
      soundOn: '音效 开',
      soundOff: '音效 关',
      resetBtn: '清档',
      shelfHint: '点击玻璃瓶开始游玩  ·  Enter 快速继续  ·  M 切换音效',
      lockedName: '···',

      a11y: {
        start: '开始或继续当前庭园',
        workshop: '打开玻璃瓶谜题工坊',
        journal: '打开发现笔记图鉴',
        sound: '切换音效开关',
        reset: '清除所有本地存档',
        freeBottle: '打开自由之瓶沙盒',
      },

      resetTitle: '清除所有本地记录？',
      resetBodyFull: '将清空 9 瓶通关进度、瓶景缩略图、发现笔记及自制关卡槽位，恢复至最初的夜庭状态。',
      cancel: '取消',
      confirmReset: '确认清档',

      endingTitle: '九只玻璃瓶中，花与灯火皆已点亮',
      endingL1: '砂、水、种、火种。仅仅四粒微尘，',
      endingL2: '便构筑出了这整片静谧的夜间微庭。',
      endingDiscSome: '发现笔记 {n} / {total} — 尚有未知反应待你探索',
      endingDiscAll: '发现笔记 {n} / {total} — 已集齐全部夜庭反应',
      endingFreeNote: '不妨前往「自由之瓶 (∞)」切换月相，或用「瓶景工坊」创作分享瓶景。',
      close: '关闭',

      tools: {
        sand: '微砂',
        water: '清泉',
        seed: '花种',
        ember: '火种',
        dew: '月露',
        firefly: '萤火',
        petal: '彩瓣',
      },
      seasons: {
        auto: '四季',
        spring: '春樱',
        summer: '夏绣球',
        autumn: '秋枫',
        winter: '冬雪椿',
      },
      moonLabel: '月相',
      moonPhases: {
        new: '新月',
        half: '弦月',
        full: '满月',
      },
      plenty: '充沛',
      empty: '已空',
      leftPct: '余 {pct}%',
      awakenHeader: '等待苏醒',
      freeHeader: '无拘沙盒瓶',
      customHeader: '工坊自制瓶',
      hintBtn: '诗意提示  (H)',
      retryBtn: '重新开始  (R)',
      cardBtn: '纪念卡  (C)',
      backEditorBtn: '← 返回工坊',
      backShelfBtn: '← 返回木架',
      editInWorkshopBtn: '✎ 工坊编辑',
      outOfGrains: '颗粒已用尽，可按 R 重开尝试别的思路。',
      firstGuide: '在瓶口上方按住鼠标或手指 → 倾注颗粒',
      toastPrefix: '✦ 发现',
      noticeTag: '✦ 提示',
      fullBloom: '繁花盛放',
      nextBottleBtn: '前往下一瓶 →',
      stayMomentBtn: '再赏片刻',
      returnShelfBtn: '返回木架',
      cardQuickBtn: '保存纪念卡',
      enterContinue: '按 Enter 可直接继续',
      verifiedBadge: '✓ 已验证可解',
      unverifiedHint: '未通关验证（试玩通关后自动盖章）',

      coreTab: '基本图鉴 ({n}/14)',
      sandboxTab: '自由夜庭 ({n}/3)',
      journalTitle: '发现笔记',
      unknownName: '？？？',

      cardModalTitle: '夜庭纪念卡片',
      cardPoemOn: '诗句落款：开',
      cardPoemOff: '诗句落款：关',
      cardRes1080: '1920 × 1080',
      cardRes1440: '2560 × 1440',
      cardDownload: '保存高分辨率 PNG',
      cardSavedToast: '纪念卡已保存',
      cardStats: '✿ {blooms} 绽放  ·  ✦ {flies} 萤光',

      editorTitle: '玻璃瓶谜题工坊',
      editorSub: '绘制 42×28 微观地形，试玩通关盖章并生成分享码',
      brushes: {
        '#': '岩层',
        'x': '荆棘',
        'I': '寒冰',
        '~': '清泉',
        's': '微砂',
        'B': '花苞',
        'L': '灯笼',
        erase: '橡皮',
      },
      brushSize: '笔刷',
      gridOn: '网格 开',
      gridOff: '网格 关',
      undoBtn: '撤销',
      redoBtn: '重做',
      budgetsLabel: '颗粒配额 (点击增减)',
      sandboxToolsOn: '附带月露/萤火/彩瓣：开',
      sandboxToolsOff: '附带月露/萤火/彩瓣：关',
      presetLabel: '预设模板',
      presets: {
        basin: '空谷幽瓶',
        cliffs: '双崖流水',
        iceCave: '冰窟灯影',
      },
      testPlayBtn: '▶ 试玩此瓶',
      saveSlotBtn: '保存本地',
      shareCodeBtn: '分享码 / 导入',
      clearGridBtn: '清空地形',
      savedSlotsLabel: '本地自制瓶',
      noSlotsText: '尚无保存（点击「保存本地」存入槽位）',
      defaultCustomTitle: '我的夜庭瓶',
      defaultAsciiTitle: 'ASCII 夜庭瓶',
      defaultCustomPoem: '一瓶之内，自有星光与花期。',
      savedToast: '已保存至工坊槽位',
      loadedToast: '已载入瓶景',
      goalLimitToast: '目标数量已达上限 (12)',
      verifiedToast: '已盖章 · 通关验证通过',

      codeModalTitle: '玻璃瓶分享码 · 导入与导出',
      codeNameLabel: '瓶名',
      codePoemLabel: '诗句 / 副标题',
      codeTextLabel: 'HTG2 分享码（或 42×28 ASCII 地形）',
      codeCopyBtn: '复制分享码',
      copyLinkBtn: '复制直开链接',
      codeImportBtn: '导入此分享码',
      codeCloseBtn: '关闭',
      codeCopied: '已复制分享码到剪贴板！',
      linkCopied: '已复制 #code 直开链接！',
      codeCopyFailed: '自动复制失败，请手动全选文本框复制。',
      codeImported: '分享码导入成功！',
      codeInvalid: '分享码或 ASCII 地形无效，请检查内容。',

      stages: [
        {
          name: '初滴',
          poem: '花苞静静沉睡，正等待第一滴清泉。',
          hint: '在玻璃瓶上方按住鼠标或触屏即可倾注颗粒。试着注水直到浸润两朵花苞。',
        },
        {
          name: '砂堤',
          poem: '水总是顺着地势，流向更低处。',
          hint: '注水前先在斜坡中段堆起微砂堤坝，便能蓄起水潭，让水位漫过花苞。',
        },
        {
          name: '抬升',
          poem: '清泉有限，但微砂取之不竭。',
          hint: '微砂沉入水底后会将水面抬高。往深潭中不断撒砂，就能把水送到高处。',
        },
        {
          name: '萌芽',
          poem: '花种偏爱湿润的崖畔泥沙。',
          hint: '将花种播撒在崖壁下方并浇水，生长出的青藤会沿着光亮将水引向花苞。',
        },
        {
          name: '余烬',
          poem: '干燥的荆棘，一遇火星便会燃起。',
          hint: '把火种落在荆棘盖顶即可烧穿通路，同时别忘了点燃灯笼，再注水润泽花苞。',
        },
        {
          name: '引火藤',
          poem: '高处的灯笼，等待着够不着的火光。',
          hint: '青藤既能输水也能传火！先让花苞开花、藤蔓攀上灯笼后，再从藤根点起火种。',
        },
        {
          name: '升腾之雾',
          poem: '炽热的火星落入水中，会化作何物？',
          hint: '从石孔注水并投入火种，蒸腾的热气会如倒流之水沿斜顶汇聚至上方石窟。',
        },
        {
          name: '融冰',
          poem: '水瓶空空如也，然而水源就在眼前。',
          hint: '用火种融化寒冰化作清泉；若融水会漏进深坑，请先用微砂填平坑洞并引藤汲水。',
        },
        {
          name: '夜之庭',
          poem: '以全部四粒微尘，点亮整座夜庭。',
          hint: '左侧高崖「藤引水→藤传火」，右侧先烧穿荆棘塞再注水投火种，令蒸汽直上花窟。',
        },
        {
          name: '自由之瓶',
          poem: '此瓶无须解谜，唯愿月露与萤火相伴。',
          hint: '自由沙盒：7 种要素无限供应！可切换新月/弦月/满月，用月露催开银光花藤、播撒四季彩瓣，并放飞萤火虫啜饮花蜜光尘。',
        },
      ],
      discoveries: {
        pool: { name: '绽放', formula: '清泉 → 花苞', desc: '花苞汲满清水后便会舒展花瓣。', q: '花苞 ＋ ？' },
        sink: { name: '沉砂抬水', formula: '微砂 ＋ 清泉', desc: '微砂沉入水底，顺势将水面向上托举。', q: '微砂 ＋ ？' },
        sprout: { name: '萌芽成藤', formula: '花种 ＋ 清泉', desc: '落在坚实地面并沾水的花种会抽出攀援青藤。', q: '花种 ＋ ？' },
        wick: { name: '青藤引水', formula: '青藤 → 花苞', desc: '青藤会顺着叶脉把水分输送到远处的花苞。', q: '青藤 → ？' },
        blossom: { name: '藤梢花', formula: '青藤 ＋ 余水', desc: '抵达尽头仍有多余水分的青藤会在梢头开花。', q: '青藤 ＋ ？' },
        burn: { name: '燃烬荆棘', formula: '火种 ＋ 草木', desc: '干燥的荆棘与青藤皆可被火种一路引燃。', q: '火种 ＋ ？' },
        ash: { name: '草木灰', formula: '燃烧之后', desc: '藤蔓与荆棘燃尽后，会留下细腻的灰烬。', q: '？ 之后' },
        lit: { name: '灯火长明', formula: '火光 → 灯笼', desc: '玻璃灯笼接触火焰或余烬即会点亮暖光。', q: '灯笼 ＋ ？' },
        fuse: { name: '引火传灯', formula: '青藤 ＋ 火 → 灯笼', desc: '火焰可沿着蔓延的青藤爬上遥不可及的高台。', q: '？ ＋ 火 → 灯笼' },
        steam: { name: '清雾升腾', formula: '火种 ＋ 清泉', desc: '灼热火种坠入水中会激起向上飘浮的白雾。', q: '火种 ＋ ？' },
        rain: { name: '凝露成雨', formula: '蒸汽 → 清泉', desc: '无处可去的蒸汽聚积后会重新凝结滴落。', q: '蒸汽 → ？' },
        steambloom: { name: '雾润花开', formula: '蒸汽 → 花苞', desc: '蒸汽亦是向上飘落的水，同样能唤醒花苞。', q: '？ → 花苞' },
        melt: { name: '春融雪水', formula: '火光 ＋ 寒冰', desc: '寒冰遇火化水，融水亦会缓缓融化相邻冰块。', q: '火光 ＋ ？' },
        rich: { name: '灰肥沃土', formula: '灰烬 ＋ 花种', desc: '埋在灰烬旁萌发的青藤格外繁茂，需水更省。', q: '？ ＋ 花种' },
        dew_bloom: { name: '月露琼枝', formula: '月露 ＋ 花苞 / 藤', desc: '月光露水能数倍加速开花并泛起清辉，满月下凝露更盛。', q: '月露 ＋ ？' },
        firefly_orbit: { name: '流萤绕花', formula: '萤火 ＋ 盛放花朵', desc: '流萤被花朵、月露与花蜜光尘吸引，停驻花旁化作移动微光。', q: '萤火 ＋ ？' },
        petal_season: { name: '四季彩瓣', formula: '彩瓣种 ＋ 水 / 月露', desc: '四季花种逢润萌发，绽放出春樱、夏蓝、秋枫与冬椿。', q: '彩瓣种 ＋ ？' },
      },
    },

    ja: {
      appTitle: 'ひとつぶ庭園',
      appSub: '粒をそそいで、びんの中に夜の庭をひらく',
      colophon: 'ひとつぶ庭園 · One-Grain Garden',
      bloomedCount: '咲いたびん {n} / 9',
      discCount: '発見 {n} / {total}',
      startFirst: '▶ はじめる · 1 {name}',
      continueStage: '▶ つづきから · {n} {name}',
      openFree: '▶ じゆうのびんへ (∞)',
      workshopBtn: 'びん工房',
      journalBtn: '発見ノート',
      journalShort: '発見ノート  (N)',
      soundOn: '音 ON',
      soundOff: '音 OFF',
      resetBtn: '消去',
      shelfHint: 'クリック／タップでびんを選ぶ  ・  Enter つづき  ・  M 音切替',
      lockedName: '・・・',

      a11y: {
        start: '庭を始める・続ける',
        workshop: 'ガラスびんパズル工房を開く',
        journal: '発見ノートを開く',
        sound: '音声のオン・オフを切り替える',
        reset: '保存された記録を消去する',
        freeBottle: 'じゆうのびんを開く',
      },

      resetTitle: 'すべての記録を消しますか？',
      resetBodyFull: '9つのびんのクリア状況、サムネイル、発見ノート、自作びんの保存記録を消去して最初に戻します。',
      cancel: 'もどる',
      confirmReset: '消去する',

      endingTitle: '九つのびんに、花と灯がともりました',
      endingL1: '砂、水、種、火種。たった四つの粒が',
      endingL2: 'この小さな夜の庭を、ぜんぶつくりました。',
      endingDiscSome: '発見ノート {n} / {total} — まだ知らない反応があります',
      endingDiscAll: '発見ノート {n} / {total} — すべて見つけました',
      endingFreeNote: '「じゆうのびん (∞)」で月齢を切り替えたり、「びん工房」で自作の庭を作れます。',
      close: 'とじる',

      tools: {
        sand: 'すな',
        water: 'みず',
        seed: 'たね',
        ember: 'ひだね',
        dew: 'げつろ',
        firefly: 'ほたる',
        petal: 'はなびら',
      },
      seasons: {
        auto: '四季',
        spring: '春桜',
        summer: '夏紫陽花',
        autumn: '秋楓',
        winter: '冬雪椿',
      },
      moonLabel: '月齢',
      moonPhases: {
        new: '新月',
        half: '弦月',
        full: '満月',
      },
      plenty: 'たっぷり',
      empty: 'からっぽ',
      leftPct: 'のこり {pct}%',
      awakenHeader: 'めざめを待つもの',
      freeHeader: '目標のないびん',
      customHeader: '工房のびん',
      hintBtn: 'ヒント  (H)',
      retryBtn: 'やりなおす  (R)',
      cardBtn: '記念カード  (C)',
      backEditorBtn: '← 工房へもどる',
      backShelfBtn: '← 棚へもどる',
      editInWorkshopBtn: '✎ 工房で編集',
      outOfGrains: '粒がなくなったら、やりなおして別の手を。',
      firstGuide: 'びんの上で押しっぱなし → 粒をそそぐ',
      toastPrefix: '✦ 発見',
      noticeTag: '✦ お知らせ',
      fullBloom: 'まんかい',
      nextBottleBtn: 'つぎのびんへ →',
      stayMomentBtn: 'もうすこし眺める',
      returnShelfBtn: '棚へもどる',
      cardQuickBtn: '記念カード保存',
      enterContinue: 'Enter でも進めます',
      verifiedBadge: '✓ クリア検証済',
      unverifiedHint: '未検証（テストプレイで開花クリアすると刻印）',

      coreTab: '基本ノート ({n}/14)',
      sandboxTab: '自由の庭 ({n}/3)',
      journalTitle: '発見ノート',
      unknownName: '？？？',

      cardModalTitle: '夜の庭・記念カード',
      cardPoemOn: '詩句を添える：ON',
      cardPoemOff: '詩句を添える：OFF',
      cardRes1080: '1920 × 1080',
      cardRes1440: '2560 × 1440',
      cardDownload: '高解像度 PNG を保存',
      cardSavedToast: '記念カードを保存しました',
      cardStats: '✿ {blooms} 開花  ·  ✦ {flies} ほたる',

      editorTitle: 'ガラスびんパズル工房',
      editorSub: '42×28 の地図を描いて試遊検証・コード共有',
      brushes: {
        '#': '岩',
        'x': 'いばら',
        'I': '氷',
        '~': '水',
        's': '砂',
        'B': 'つぼみ',
        'L': '灯り',
        erase: '消す',
      },
      brushSize: '太さ',
      gridOn: '格子 ON',
      gridOff: '格子 OFF',
      undoBtn: '戻す',
      redoBtn: 'やり直す',
      budgetsLabel: '粒の配分（クリックで増減）',
      sandboxToolsOn: '月露・ほたる・花びら：ON',
      sandboxToolsOff: '月露・ほたる・花びら：OFF',
      presetLabel: 'ひな形',
      presets: {
        basin: 'しずかな窪み',
        cliffs: 'ふたつの崖',
        iceCave: '氷のほこら',
      },
      testPlayBtn: '▶ テストプレイ',
      saveSlotBtn: '保存する',
      shareCodeBtn: '共有コード',
      clearGridBtn: 'ぜんぶ消す',
      savedSlotsLabel: '保存したびん',
      noSlotsText: '保存されたびんはまだありません',
      defaultCustomTitle: 'わたしのびん',
      defaultAsciiTitle: 'ASCII のびん',
      defaultCustomPoem: 'ちいさなガラスに、夜の花がひらく。',
      savedToast: '工房スロットに保存しました',
      loadedToast: 'びんを読み込みました',
      goalLimitToast: '目標は最大12個までです',
      verifiedToast: '✓ クリア検証印を獲得',

      codeModalTitle: '共有コードの書き出し・読み込み',
      codeNameLabel: 'びんの名前',
      codePoemLabel: '詩句／サブタイトル',
      codeTextLabel: 'HTG2 共有コード（または 42×28 ASCII テキスト）',
      codeCopyBtn: 'コードをコピー',
      copyLinkBtn: 'URLリンクをコピー',
      codeImportBtn: 'コードを読み込む',
      codeCloseBtn: 'とじる',
      codeCopied: 'クリップボードにコピーしました！',
      linkCopied: '#code 共有リンクをコピーしました！',
      codeCopyFailed: 'コピーに失敗しました。手動で選択してコピーしてください。',
      codeImported: 'びんを読み込みました！',
      codeInvalid: '共有コードまたは ASCII 地図の形式が正しくありません。',

      stages: [
        {
          name: 'はじめのひとしずく',
          poem: 'つぼみは、水を待っている。',
          hint: 'びんの上でボタンを押しているあいだ、粒が注がれます。つぼみに水がふれるまで注いでみて。',
        },
        {
          name: 'すなのせき',
          poem: '水は、低いほうへ逃げていく。',
          hint: '水を注ぐ前に、坂の途中へ砂を山にしておくと、水をせき止められます。つぼみの高さまで水をためて。',
        },
        {
          name: 'かさあげ',
          poem: '水が足りない。でも、砂はいくらでもある。',
          hint: '砂は水にしずんで、そのぶん水面を押し上げます。くぼみに砂を足していくと…。',
        },
        {
          name: 'めばえ',
          poem: '種は、ぬれた地面が好き。',
          hint: '崖のすぐそばに種をまいて、水をやってみて。伸びたつるは、近くのつぼみへ水を運びます。',
        },
        {
          name: 'ひだね',
          poem: 'かわいた茨は、よく燃える。',
          hint: '茨のふたに火種を落とすと燃えひろがります。ランタンにも火を。ふたが開いたら水を。',
        },
        {
          name: 'みちびき火',
          poem: 'ランタンは、届かない火を待っている。',
          hint: 'つるは水だけでなく火も運びます。つぼみが咲いて、つるがランタンに届いてから根もとに火種を。',
        },
        {
          name: 'ゆげ',
          poem: '熱いものが水に落ちると、どうなる？',
          hint: '穴から水を注ぎ、そこへ火種を落として。湯気は「上へ落ちる水」。天井をつたって、くぼみにたまります。',
        },
        {
          name: 'こおり',
          poem: '水のびんは空っぽ。でも、水はそこにある。',
          hint: '氷は火でとけて水になります。とけた水が穴に落ちてしまうなら、砂で穴をうめて崖の根もとまで導いて。',
        },
        {
          name: 'よるの庭',
          poem: 'ぜんぶの粒で、ぜんぶに灯を。',
          hint: '左の崖は「つるで水→つるで火」の順。右は、茨の栓を焼いてから水、そして火種で湯気を。',
        },
        {
          name: 'じゆうのびん',
          poem: '目的はありません。好きなだけ注いで。',
          hint: '7つの粒と月齢の切り替えで自由に遊べます。月露で花を輝かせ、四季の花種をまき、花蜜に集うほたるを眺めてみて。',
        },
      ],
      discoveries: {
        pool: { name: 'ひらく', formula: '水 → つぼみ', desc: 'つぼみは水にふれるとふくらみ、花ひらく。', q: 'つぼみ ＋ ？' },
        sink: { name: 'しずむ砂', formula: '砂 ＋ 水', desc: '砂は水にしずみ、水面を押し上げる。', q: '砂 ＋ ？' },
        sprout: { name: 'めばえ', formula: '種 ＋ 水', desc: '地面でぬれた種は、つるになって上へ伸びる。', q: '種 ＋ ？' },
        wick: { name: 'すいあげ', formula: 'つる → つぼみ', desc: 'つるは吸った水を、先へ先へと運ぶ。', q: 'つる → ？' },
        blossom: { name: 'つるの花', formula: 'つる ＋ あまった水', desc: '伸びる先をなくしたつるは、先に花をつける。', q: 'つる ＋ ？' },
        burn: { name: 'もえる', formula: '火種 ＋ 草木', desc: '茨もつるも、火がつけば端から端まで燃える。', q: '火種 ＋ ？' },
        ash: { name: 'はい', formula: '燃えたあと', desc: '燃えたあとには灰がのこる。', q: '？ のあと' },
        lit: { name: 'ともしび', formula: '火 → ランタン', desc: 'ランタンは火にふれると灯る。', q: 'ランタン ＋ ？' },
        fuse: { name: 'みちびき火', formula: 'つる ＋ 火 → ランタン', desc: '火はつるをつたって、届かない場所へのぼる。', q: '？ ＋ 火 → ランタン' },
        steam: { name: 'ゆげ', formula: '火種 ＋ 水', desc: '火種が水にふれると、湯気になって立ちのぼる。', q: '火種 ＋ ？' },
        rain: { name: 'しずく', formula: 'ゆげ → 水', desc: '行き場をなくした湯気は、しずくにもどる。', q: 'ゆげ → ？' },
        steambloom: { name: 'ゆげの花', formula: 'ゆげ → つぼみ', desc: '湯気も水。上へ落ちる水。', q: '？ → つぼみ' },
        melt: { name: 'ゆきどけ', formula: '火 ＋ 氷', desc: '氷は火でとけて水になり、とけ水がまわりの氷もとかす。', q: '火 ＋ ？' },
        rich: { name: 'こやし', formula: '灰 ＋ 種', desc: '灰の上で芽ぶいたつるは、少しの水でぐんぐん伸びる。', q: '？ ＋ 種' },
        dew_bloom: { name: 'つきつゆ', formula: '月露 ＋ つぼみ／つる', desc: '月露はつぼみを急いで咲かせ、花とつるに月の光を宿す。満月ほど凝露が濃くなる。', q: '月露 ＋ ？' },
        firefly_orbit: { name: 'ほたる舞う', formula: 'ほたる ＋ 咲いた花', desc: 'ほたるは咲いた花・月露・花蜜の光塵に集い、灯りとなって舞いめぐる。', q: 'ほたる ＋ ？' },
        petal_season: { name: '四季の花', formula: 'はなびら種 ＋ 水／月露', desc: '四季の花種が水を得て伸び、春・夏・秋・冬の色で咲く。', q: 'はなびら種 ＋ ？' },
      },
    },

    en: {
      appTitle: 'One-Grain Garden',
      appSub: 'Pour tiny grains to awaken a quiet night garden inside glass',
      colophon: 'One-Grain Garden · ひとつぶ庭園',
      bloomedCount: 'Bloomed {n} / 9',
      discCount: 'Journal {n} / {total}',
      startFirst: '▶ Begin · 1 {name}',
      continueStage: '▶ Continue · {n} {name}',
      openFree: '▶ Free Bottle (∞)',
      workshopBtn: 'Workshop',
      journalBtn: 'Journal',
      journalShort: 'Journal  (N)',
      soundOn: 'Sound ON',
      soundOff: 'Sound OFF',
      resetBtn: 'Reset',
      shelfHint: 'Click a bottle to play  ·  Enter to continue  ·  M mute',
      lockedName: '···',

      a11y: {
        start: 'Begin or continue current garden',
        workshop: 'Open Bottle Puzzle Workshop',
        journal: 'Open Field Journal',
        sound: 'Toggle audio mute',
        reset: 'Clear all saved progress',
        freeBottle: 'Open Free Bottle sandbox',
      },

      resetTitle: 'Clear all saved progress?',
      resetBodyFull: 'This resets all 9 bottle completions, garden thumbnails, discoveries, and saved workshop bottles.',
      cancel: 'Cancel',
      confirmReset: 'Clear All',

      endingTitle: 'All nine bottles are glowing with blooms and light',
      endingL1: 'Sand, water, seed, and ember—just four tiny grains',
      endingL2: 'wove this entire miniature night garden into life.',
      endingDiscSome: 'Journal {n} / {total} — more hidden reactions await',
      endingDiscAll: 'Journal {n} / {total} — every garden reaction discovered',
      endingFreeNote: 'Explore Moon Phases in the Free Bottle (∞) or craft shareable jars in the Workshop.',
      close: 'Close',

      tools: {
        sand: 'Sand',
        water: 'Water',
        seed: 'Seed',
        ember: 'Ember',
        dew: 'Moon Dew',
        firefly: 'Firefly',
        petal: 'Petal Seed',
      },
      seasons: {
        auto: 'All',
        spring: 'Spring',
        summer: 'Summer',
        autumn: 'Autumn',
        winter: 'Winter',
      },
      moonLabel: 'Moon',
      moonPhases: {
        new: 'New Moon',
        half: 'Half Moon',
        full: 'Full Moon',
      },
      plenty: 'Plenty',
      empty: 'Empty',
      leftPct: '{pct}% left',
      awakenHeader: 'Awaiting Bloom',
      freeHeader: 'Open Sandbox',
      customHeader: 'Workshop Bottle',
      hintBtn: 'Poem Hint  (H)',
      retryBtn: 'Restart  (R)',
      cardBtn: 'Save Card  (C)',
      backEditorBtn: '← Workshop',
      backShelfBtn: '← Shelf',
      editInWorkshopBtn: '✎ Edit in Workshop',
      outOfGrains: 'Out of grains—press R to restart and try another path.',
      firstGuide: 'Hold above the bottle neck to pour grains',
      toastPrefix: '✦ Discovery',
      noticeTag: '✦ Notice',
      fullBloom: 'Full Bloom',
      nextBottleBtn: 'Next Bottle →',
      stayMomentBtn: 'Stay a Moment',
      returnShelfBtn: 'Back to Shelf',
      cardQuickBtn: 'Save Card',
      enterContinue: 'Press Enter to continue',
      verifiedBadge: '✓ Verified',
      unverifiedHint: 'Unverified (win Playtest to earn seal)',

      coreTab: 'Core Ecology ({n}/14)',
      sandboxTab: 'Free Sandbox ({n}/3)',
      journalTitle: 'Field Journal',
      unknownName: '???',

      cardModalTitle: 'Night Garden Memorial Card',
      cardPoemOn: 'Poem Caption: ON',
      cardPoemOff: 'Poem Caption: OFF',
      cardRes1080: '1920 × 1080',
      cardRes1440: '2560 × 1440',
      cardDownload: 'Download PNG Wallpaper',
      cardSavedToast: 'Memorial card exported',
      cardStats: '✿ {blooms} blooms  ·  ✦ {flies} fireflies',

      editorTitle: 'Bottle Puzzle Workshop',
      editorSub: 'Paint a 42×28 terrain, playtest to verify, and share codes',
      brushes: {
        '#': 'Rock',
        'x': 'Bramble',
        'I': 'Ice',
        '~': 'Water',
        's': 'Sand',
        'B': 'Bud',
        'L': 'Lantern',
        erase: 'Erase',
      },
      brushSize: 'Size',
      gridOn: 'Grid ON',
      gridOff: 'Grid OFF',
      undoBtn: 'Undo',
      redoBtn: 'Redo',
      budgetsLabel: 'Grain Budgets (click to adjust)',
      sandboxToolsOn: '+Dew / Firefly / Petal: ON',
      sandboxToolsOff: '+Dew / Firefly / Petal: OFF',
      presetLabel: 'Presets',
      presets: {
        basin: 'Quiet Basin',
        cliffs: 'Twin Cliffs',
        iceCave: 'Ice Sanctuary',
      },
      testPlayBtn: '▶ Test Play',
      saveSlotBtn: 'Save Local',
      shareCodeBtn: 'Share / Import',
      clearGridBtn: 'Clear Map',
      savedSlotsLabel: 'Saved Customs',
      noSlotsText: 'No custom bottles saved yet',
      defaultCustomTitle: 'My Glass Garden',
      defaultAsciiTitle: 'ASCII Glass Garden',
      defaultCustomPoem: 'Inside one quiet jar, petals await the moon.',
      savedToast: 'Saved to workshop slot',
      loadedToast: 'Loaded bottle map',
      goalLimitToast: 'Goal limit reached (12 max)',
      verifiedToast: '✓ Puzzle Verified!',

      codeModalTitle: 'Bottle Share Code · Export & Import',
      codeNameLabel: 'Bottle Name',
      codePoemLabel: 'Poetic Subtitle',
      codeTextLabel: 'HTG2 Share Code (or raw 42×28 ASCII map)',
      codeCopyBtn: 'Copy Share Code',
      copyLinkBtn: 'Copy #code Link',
      codeImportBtn: 'Import Share Code',
      codeCloseBtn: 'Close',
      codeCopied: 'Share code copied to clipboard!',
      linkCopied: '#code direct link copied!',
      codeCopyFailed: 'Copy failed—please select the text box and copy manually.',
      codeImported: 'Custom bottle imported!',
      codeInvalid: 'Invalid share code or ASCII map format.',

      stages: [
        {
          name: 'First Drop',
          poem: 'The buds are quietly waiting for water.',
          hint: 'Hold above the bottle opening to pour grains. Let water reach both buds until they bloom.',
        },
        {
          name: 'Sand Weir',
          poem: 'Water always escapes toward lower ground.',
          hint: 'Pour sand partway down the slope first to dam the flow, then pool water up to the bud.',
        },
        {
          name: 'Water Lift',
          poem: 'Water is scarce, yet sand is endless.',
          hint: 'Sand sinks through water and pushes the surface higher. Pour sand into the basin to raise the pool.',
        },
        {
          name: 'First Sprout',
          poem: 'Seeds love damp earth beside the cliff.',
          hint: 'Sprinkle seeds near the cliff wall and add water—vines climb up and carry moisture to the bud.',
        },
        {
          name: 'Spark',
          poem: 'Dry brambles catch fire at a single touch.',
          hint: 'Drop an ember onto the bramble lid to burn a path open, light the lantern, then pour water.',
        },
        {
          name: 'Guiding Wick',
          poem: 'The high lantern waits for a distant flame.',
          hint: 'Vines carry fire as well as water! Let the bud bloom and vines reach the lantern, then ignite the root.',
        },
        {
          name: 'Rising Steam',
          poem: 'What rises when glowing embers meet water?',
          hint: 'Pour water down the chimney and drop embers inside. Steam falls upward along the sloped ceiling.',
        },
        {
          name: 'Thaw',
          poem: 'Your water flask is empty, yet water rests in ice.',
          hint: 'Melt ice with embers. If meltwater drains into the pit, fill the pit with sand and guide a vine.',
        },
        {
          name: 'Night Garden',
          poem: 'With every grain, bring bloom and light to all.',
          hint: 'Left cliff: vine water first, then fire. Right chamber: burn the bramble plug, add water, then steam.',
        },
        {
          name: 'Free Bottle',
          poem: 'No puzzle here—pour freely beneath the moonlight.',
          hint: 'All 7 elements are unlimited! Cycle Moon Phases, bathe buds in Moon Dew, sow Seasonal Petals, and watch Fireflies sip nectar motes.',
        },
      ],
      discoveries: {
        pool: { name: 'First Bloom', formula: 'Water → Bud', desc: 'Buds swell with water and open into luminous blossoms.', q: 'Bud + ?' },
        sink: { name: 'Displacement', formula: 'Sand + Water', desc: 'Sand sinks beneath water, lifting the water level.', q: 'Sand + ?' },
        sprout: { name: 'Sprout', formula: 'Seed + Water', desc: 'A damp seed resting on solid ground grows a climbing vine.', q: 'Seed + ?' },
        wick: { name: 'Capillary', formula: 'Vine → Bud', desc: 'Vines wick absorbed moisture up to thirsty buds.', q: 'Vine → ?' },
        blossom: { name: 'Vine Flower', formula: 'Vine + Excess Water', desc: 'A vine with surplus water crowns its tip with a flower.', q: 'Vine + ?' },
        burn: { name: 'Wildfire', formula: 'Ember + Foliage', desc: 'Fire races across dry brambles and vines from end to end.', q: 'Ember + ?' },
        ash: { name: 'Fine Ash', formula: 'After Fire', desc: 'Charred foliage crumbles softly into nutrient-rich ash.', q: 'After ?' },
        lit: { name: 'Lantern Glow', formula: 'Flame → Lantern', desc: 'Glass lanterns kindle warmly when touched by flame or ember.', q: 'Lantern + ?' },
        fuse: { name: 'Living Fuse', formula: 'Vine + Fire → Lantern', desc: 'Flames climb along vines to reach distant hanging lanterns.', q: '? + Fire → Lantern' },
        steam: { name: 'Mist Rise', formula: 'Ember + Water', desc: 'Hot embers flash water into buoyant clouds of steam.', q: 'Ember + ?' },
        rain: { name: 'Condense', formula: 'Steam → Water', desc: 'Trapped steam cools and condenses back into falling droplets.', q: 'Steam → ?' },
        steambloom: { name: 'Cloud Bloom', formula: 'Steam → Bud', desc: 'Steam is simply water that falls upward into high buds.', q: '? → Bud' },
        melt: { name: 'Spring Thaw', formula: 'Fire + Ice', desc: 'Heat melts ice into water, which slowly thaws nearby frost.', q: 'Fire + ?' },
        rich: { name: 'Fertile Ash', formula: 'Ash + Seed', desc: 'Seeds rooted in ash grow lush golden-green vines with less water.', q: '? + Seed' },
        dew_bloom: { name: 'Moonlit Elixir', formula: 'Dew + Bud / Vine', desc: 'Moon Dew accelerates blooms threefold and glows brighter under Full Moon.', q: 'Moon Dew + ?' },
        firefly_orbit: { name: 'Firefly Waltz', formula: 'Firefly + Blossom', desc: 'Fireflies gather around flowers, dew, and nectar dust as living lanterns.', q: 'Firefly + ?' },
        petal_season: { name: 'Seasonal Flora', formula: 'Petal Seed + Water', desc: 'Petal seeds bloom into Spring, Summer, Autumn, or Winter blossoms.', q: 'Petal Seed + ?' },
      },
    },
  };

  let cur = 'ja';

  function detect(savedLang) {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q && langs.includes(q)) return q;
    } catch (e) { }
    if (savedLang && langs.includes(savedLang)) return savedLang;
    const nav = ((navigator.language || 'en') + '').toLowerCase();
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('ja')) return 'ja';
    return 'en';
  }

  function setLang(lang) {
    if (!langs.includes(lang)) return cur;
    cur = lang;
    try {
      if (typeof document !== 'undefined') {
        document.documentElement.lang = docLang[cur] || 'en';
        document.title = DICT[cur].appTitle;
      }
    } catch (e) { }
    return cur;
  }

  function format(str, params) {
    if (!params || typeof str !== 'string') return str;
    return str.replace(/\{(\w+)\}/g, (_, k) => (k in params ? String(params[k]) : `{${k}}`));
  }

  function t(key, params) {
    const d = DICT[cur] || DICT.en;
    const parts = key.split('.');
    let v = d;
    for (const p of parts) {
      if (v && typeof v === 'object' && p in v) v = v[p];
      else { v = undefined; break; }
    }
    if (v === undefined) {
      v = DICT.en;
      for (const p of parts) {
        if (v && typeof v === 'object' && p in v) v = v[p];
        else { v = key; break; }
      }
    }
    return typeof v === 'string' ? format(v, params) : v;
  }

  function stage(idx) {
    const arr = (DICT[cur] || DICT.en).stages;
    return arr[idx] || DICT.en.stages[idx];
  }

  function disc(id) {
    const map = (DICT[cur] || DICT.en).discoveries;
    return map[id] || DICT.en.discoveries[id];
  }

  function wrapLines(ctx, str, maxW) {
    const lines = [];
    const paras = String(str || '').split('\n');
    const tokenRe = /[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef][，。！？、；：）》」』.,!?;:)\]]*|[^\s\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]+\s*|\s+/g;
    for (const para of paras) {
      if (!para) { lines.push(''); continue; }
      const tokens = para.match(tokenRe) || [para];
      let line = '';
      for (const tok of tokens) {
        if (!line && /^\s+$/.test(tok)) continue;
        const candidate = line + tok;
        if (ctx.measureText(candidate.trimEnd()).width > maxW && line) {
          lines.push(line.trimEnd());
          line = tok.replace(/^\s+/, '');
        } else {
          line = candidate;
        }
      }
      if (line.trimEnd()) lines.push(line.trimEnd());
    }
    return lines;
  }

  function fitText(ctx, str, maxW) {
    const s = String(str || '');
    if (ctx.measureText(s).width <= maxW) return s;
    let lo = 0, hi = s.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (ctx.measureText(s.slice(0, mid) + '…').width <= maxW) lo = mid;
      else hi = mid - 1;
    }
    return s.slice(0, Math.max(1, lo)) + '…';
  }

  return {
    langs,
    labels,
    DICT,
    get lang() { return cur; },
    detect,
    setLang,
    t,
    stage,
    disc,
    wrapLines,
    fitText,
  };
})();
