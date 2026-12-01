// うしろのハニワ V2 ― 多言語辞書（简体中文 / 日本語 / English）
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HB_I18N = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = ['zh', 'ja', 'en'];
  var current = 'ja';

  var FONTS = {
    zh: {
      sans: '"PingFang SC","Microsoft YaHei","Noto Sans SC","Hiragino Sans GB",sans-serif',
      serif: '"Songti SC","Noto Serif SC","STSong","SimSun",serif'
    },
    ja: {
      sans: '"Yu Gothic UI","Hiragino Sans","Noto Sans JP","Meiryo",sans-serif',
      serif: '"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP","MS PMincho",serif'
    },
    en: {
      sans: '"Inter","Segoe UI","Helvetica Neue",Arial,sans-serif',
      serif: '"Georgia","Times New Roman","Noto Serif",serif'
    }
  };

  var DIRS = {
    zh: ['北', '东', '南', '西'],
    ja: ['北', '東', '南', '西'],
    en: ['N', 'E', 'S', 'W']
  };

  var STR = {
    zh: {
      langName: '简体中文',
      langPill: '中文',
      docTitle: '背后的埴轮',
      titleMain: '背后的埴轮',
      titleSub: '只要你一直看着，它就不会移动。',
      titleCont: '继续探索（地下 {n} 层）',
      titleContEx: '继续挑战（进阶 {n}）',
      titleNew: '从头开始',
      titleSelect: '选择楼层・战绩',
      titleWorkshop: '关卡工坊・自制迷宫',
      titleRules: '机关图鉴・规则说明',
      titleFoot: '↑↓ 选择　Enter 确认　／　N 静音　V 声波纹　I 规则说明',

      floorNum: '地下 {n} 层',
      exNum: '进阶 {n}',
      customFloor: '自定义关卡',
      endingTitle: '安眠之室',
      endingSub: '大家都在安详地沉睡着',
      windBadge: '阴风：视距 2 格',
      stepsLabel: '步数 {n}',
      parLabel: '基准 {n}',
      deadBanner: '已走入死局　Z：撤回一步　R：重开本层',
      capPaused: '死局检测已暂停（状态数达上限）',
      capExplain: '本层状态数已超过 200,000 上限，后台死局检测已自动停用；仍可按 Z 撤回或按 R 重开。',
      anScanning: '分析死局中…',
      anReady: '死局检测运行中',
      thud: '咚',

      hwUnknown: '尚未发现',
      hwSettled: '已安眠',
      hwAsleep: '沉睡中',
      hwRedWatch: '注视：静止',
      hwRedMove: '未注视：逼近',
      hwBlueWatch: '注视：后退',
      hwBlueMove: '未注视：静止',

      actFwd: '前进',
      actBack: '后退',
      actTurnL: '左转',
      actTurnR: '右转',
      actWait: '等待',
      actUndo: '撤回',
      actRestart: '重开',
      keyGuide: 'R 重开　M 地图　H 重播字幕　N 声音　V 声波纹　Esc 菜单',
      bigMapHint: '迷宫全图（M 或点击关闭）　浅色格为当前视野范围',
      backToEditor: '返回工坊',

      tipLang: '切换语言',
      tipRipplesOn: '听觉波纹：开',
      tipRipplesOff: '听觉波纹：关',
      tipSoundOn: '声音：开',
      tipSoundOff: '声音：静音',
      tipRules: '规则图鉴',
      tipPause: '暂停菜单',

      pauseTitle: '稍作歇息',
      pauseResume: '继续探索',
      pauseRestart: '重开本层',
      pauseRules: '机关与规则图鉴',
      pauseRipples: '听觉视觉化波纹：{state}',
      pauseLang: '语言切换：{lang}',
      pauseEditor: '返回关卡工坊',
      pauseTitleBtn: '返回标题画面',
      on: '开启',
      off: '关闭',
      ripplesOnMsg: '听觉视觉化波纹已开启：背后或侧方有埴轮移动时，屏幕边缘将泛起方向波纹。',
      ripplesOffMsg: '听觉视觉化波纹已关闭。',

      caughtTitle: '被抓住了！',
      caughtDesc: '只要没被看到，红埴轮就会朝你逼近一步。',
      caughtKeys: 'Z：撤回一步　　R：重开本层',

      clearHeadline: '大家都睡着了。',
      clearGemOk: '已带回勾玉',
      clearGemNo: '未找到勾玉',
      clearWithGem: '（含勾玉）',
      clearNewBest: '新纪录',
      clearNext: 'Enter：前往下一层　　R：再挑战一次',
      clearLast: 'Enter：走向深处　　R：再挑战一次',
      clearExDone: 'Enter：返回选关　　R：再挑战一次',
      clearCustom: 'Enter：返回关卡工坊　　R：再玩一次',
      clearReplay: '观看通关回放 (P)',
      replayBanner: '步数回放 {cur}/{tot}　　Space：暂停/继续　Esc：退出回放',
      replayDone: '回放结束',

      challengeTitle: '挑战自定义迷宫',
      challengeSub: '来自朋友分享的地下迷宫挑战',
      challengeAuthorPar: '作者最优步数：{n} 步',
      challengeNoPar: '尚未标定最优步数',
      challengeSize: '尺寸 {w}×{h}',
      challengeStart: '接受挑战',
      challengeEdit: '在工坊中打开',
      challengeBack: '返回标题',
      ariaCanvasRegion: '游戏界面控件',

      selectTitle: '选择楼层',
      selectSubtitle: '★ {stars} / {starsAll}　　勾玉 {gems} / {gemsAll}',
      selectBest: '最佳 {b} 步（基准 {p}{pg}）',
      selectBestGem: '／含玉 {pg}',
      selectNotYet: '未通关',
      selectExTag: '进阶挑战',
      selectMainSec: '主线古坟（B1F – B9F）',
      selectExSec: '进阶挑战塔（EX-1 – EX-5）',
      selectFooter: '方向键选择　Enter 开始　E 打开工坊　Esc 返回标题',
      selectAllDone: '★ 按步数评定；若带回勾玉，则按含勾玉的基准步数计算。',
      selectBack: '返回标题',
      selectWorkshop: '关卡工坊',

      resultTitle: '步入晨光之中',
      resultSub: '古坟深处，所有埴轮都已经安稳地沉睡了。',
      resultGemsCount: '勾玉 {g} / {all}',
      resultAll: '所有 ★ 与勾玉皆已集齐，堪称最完美的守墓人。',
      resultGems: '勾玉已经全部找齐，接下来试着用更少的步数通关吧。',
      resultMore: '古坟之中，仍留有尚未寻得的勾玉与 ★。',
      resultBack: 'Enter：前往楼层选择与战绩',

      rulesTitle: '古坟机关与规则图鉴',
      rulesClose: 'Esc / 点击关闭',
      ruleRedTitle: '红埴轮（○ △ □）— 背对时追击',
      ruleRedDesc: '进入视野后苏醒。只要你看着它（含镜面反射）就会定在原地；一旦移开视线，它会沿最短路径向你逼近一格。',
      ruleBlueTitle: '蓝埴轮（○ △ □）— 注视时后退',
      ruleBlueDesc: '十分怕生。平时一动不动；当你注视它（含从镜中注视）时，它会顺着你的视线方向后退一格。',
      ruleMirrorTitle: '青铜墙镜（M）— 反射视线至身后',
      ruleMirrorDesc: '正面望向铜镜时，视线会反射到你正后方的走廊：既能定住背后的红埴轮，也能驱动身后的蓝埴轮！',
      rulePedTitle: '印记台座与石门（1-3 / A-C）',
      rulePedDesc: '将红/蓝埴轮引导至相同印记（○ △ □）的台座上即可使其安眠并打开对应石门；全部安眠后出口阶梯开启。',
      rulePivotTitle: '一次性旋转镜开关（K + m/n）',
      rulePivotDesc: '踩上金色地盘开关 K 一次，全层所有旋转铜镜会永久翻转 180°：背面的铜镜（m）翻转为明镜，亮起的旋转镜（n）则闭合。',
      ruleWindTitle: '阴风走廊（W 格）— 视距缩短至 2 格',
      ruleWindDesc: '踩上冷青色阴风石板时提灯明灭，正面直视距离缩短为 2 格；但正对墙镜时仍可反射远方的背后走廊。',
      rulesRippleNote: '无障碍提示：开启「听觉波纹」（V）后，即使静音也能通过屏幕边缘波纹感知前/左/右/后的声响方位。',

      capBumpH: '无论怎么推，红埴轮都纹丝不动。',
      capPush: '蓝埴轮被注视时，会顺着你的视线方向后退一步。',
      capWake: '……视线交汇了。沉睡的红埴轮睁开了眼睛。',
      capSettle: '站上相同印记的台座后，埴轮安稳地睡着了，再也不会移动。',
      capExitOpen: '远处传来沉重石门开启的轰鸣。前往出口吧。',
      capGem: '拾起了翡翠勾玉。',
      capGoto: '咚。……没看的那一边传来了脚步声。',
      capFreeze: '比刚才更近了。只要一直看着，它就不会动。',
      capMirror: '铜镜。向内望去，背后的走廊映照其中——隔着镜子也算「注视」。',
      capPed: '地面有刻着印记的台座，埴轮腹部也有相同的印记。',
      capDead: '……这样下去似乎无法到达出口了。按 Z 可一步步撤回。',
      capPivot: '喀哒——地底传来机关转动的回响，旋转铜镜已永久翻转。',
      capPivotHint: '地面嵌着金色机关盘（K），踩上去似乎能让旋转镜翻转一次。',
      capWind: '阵阵阴风吹来……提灯火光摇曳，正面视野仅剩 2 格；铜镜仍能照见远处。',

      edTitle: '地下城关卡工坊',
      edSubtitle: 'Web Worker 异步验算 · 最优步数回放 · #code= 链接挑战',
      edClose: '返回游戏',
      edName: '关卡名称',
      edDefaultName: '自制迷宫',
      edWidth: '宽',
      edHeight: '高',
      edDir: '初始朝向',
      edPreset: '预设模板',
      edPresetStarter: '教学模板：红蓝与镜',
      edPresetPivot: '机关模板：旋转铜镜',
      edPresetWind: '机制模板：阴风走廊',
      edPresetBlank: '空白墓室',
      edPresetOfficial: '官方楼层：{name}',
      edCatStruct: '地形与起点',
      edCatMirror: '铜镜与机关',
      edCatRed: '红埴轮（背对追击）',
      edCatBlue: '蓝埴轮（注视后退）',
      edCatPedDoor: '台座与石门',
      edTools: {
        '#': '石壁 #',
        '.': '石板 .',
        'S': '起点 S',
        'X': '出口 X',
        '*': '勾玉 *',
        'M': '固定镜 M',
        'm': '暗旋转镜 m',
        'n': '明旋转镜 n',
        'K': '一次性开关 K',
        'W': '阴风走廊 W',
        'a': '红 ○ (a)',
        'b': '红 △ (b)',
        'c': '红 □ (c)',
        'p': '蓝 ○ (p)',
        'q': '蓝 △ (q)',
        'r': '蓝 □ (r)',
        '1': '台座 ○ (1)',
        '2': '台座 △ (2)',
        '3': '台座 □ (3)',
        'A': '石门 ○ (A)',
        'B': '石门 △ (B)',
        'C': '石门 □ (C)'
      },
      edVerify: '校验可解性 (Worker)',
      edVerifying: '后台 Worker 检索中…（{n} 状态）',
      edPlay: '立即试玩',
      edWatchOptimal: '最优步数演示',
      edAsciiToggle: 'ASCII 文本地图',
      edAsciiApply: '应用文本',
      edCodeTitle: '短分享码与挑战链接',
      edCodeGen: '生成分享码',
      edCodeImp: '导入分享码',
      edCopyLink: '复制挑战链接',
      edLinkCopied: '带 #code= 挑战链接已复制！',
      edCodePh: '粘贴 H2-... 分享码后点击导入',
      edTip: '左键/触屏拖拽绘制，右键擦除。S/X/* 自动保持唯一；验算后可播放最优解演示。',
      edSolvable: '可通关！最短 {steps} 步{gem}（已遍历 {states} 个状态）',
      edGemShort: ' ／ 含勾玉 {g} 步',
      edUnsolvable: '不可解：未找到通往出口的路线（已遍历 {states} 个状态）',
      edCapHit: '达到 200,000 状态上限，验证中止',
      edCapWin: '（在达上限前已发现 {steps} 步解法）',
      edCodeCopied: '分享码已生成并复制！',
      edCodeReady: '分享码已生成（可全选复制）',
      edCodeImported: '分享码导入成功！请点击校验或试玩。',
      edErrNoSX: '地图必须包含 1 个起点 S 和 1 个出口 X。',
      edErrDupSX: '地图中起点 S 与出口 X 各自只能有 1 个。',
      edErrRowLen: '第 {d} 行长度与其他行不一致。',
      edErrUnknownSym: '包含未知地图符号「{d}」。',
      edErrEmpty: '地图不能为空。',
      edErrParse: '地图格式有误：{msg}',
      edErrCode: '分享码无效或已损坏。'
    },

    ja: {
      langName: '日本語',
      langPill: '日本語',
      docTitle: 'うしろのハニワ',
      titleMain: 'うしろのハニワ',
      titleSub: '見ているあいだは、うごかない。',
      titleCont: 'つづきから（地下 {n} 階）',
      titleContEx: 'つづきから（拡張 {n}）',
      titleNew: 'はじめから',
      titleSelect: '階をえらぶ・記録',
      titleWorkshop: 'ダンジョン工房（自作）',
      titleRules: '仕掛け図鑑・ルール',
      titleFoot: '↑↓ でえらぶ　Enter で決定　／　N 消音　V 波紋　I ルール説明',

      floorNum: '地下 {n} 階',
      exNum: '拡張 {n}',
      customFloor: '自作フロア',
      endingTitle: 'おやすみの間',
      endingSub: 'みんな、よく眠っている',
      windBadge: '陰風：視界 2 マス',
      stepsLabel: '歩数 {n}',
      parLabel: 'めやす {n}',
      deadBanner: '行きづまり　Z：戻す　R：やりなおし',
      capPaused: '行きづまり判定 停止中（状態数上限）',
      capExplain: '状態数が上限 200,000 に達したため、行きづまり自動判定を停止しています（Zで戻す・Rでやりなおし可）。',
      anScanning: '探索解析中…',
      anReady: '行きづまり判定 有効',
      thud: 'ゴト',

      hwUnknown: 'まだ見ていない',
      hwSettled: 'おやすみ',
      hwAsleep: 'ねむっている',
      hwRedWatch: '見ている：止まる',
      hwRedMove: '見ていない：来る',
      hwBlueWatch: '見ている：うごく',
      hwBlueMove: '見ていない：じっと',

      actFwd: '前へ',
      actBack: 'うしろ',
      actTurnL: '左を向く',
      actTurnR: '右を向く',
      actWait: '待つ',
      actUndo: '戻す',
      actRestart: 'やりなおし',
      keyGuide: 'R やりなおし　M 地図　H ことば　N 音　V 波紋　Esc メニュー',
      bigMapHint: '地図（M またはクリックで閉じる）　明るいマスが いま見えている範囲',
      backToEditor: '工房へもどる',

      tipLang: '言語切替',
      tipRipplesOn: '聴覚波紋：入',
      tipRipplesOff: '聴覚波紋：切',
      tipSoundOn: '音：入',
      tipSoundOff: '音：消音',
      tipRules: 'ルール説明',
      tipPause: 'メニュー',

      pauseTitle: 'ひとやすみ',
      pauseResume: 'つづける',
      pauseRestart: 'この階をやりなおす',
      pauseRules: '仕掛け図鑑・ルール',
      pauseRipples: '聴覚の視覚波紋：{state}',
      pauseLang: 'ことば切替：{lang}',
      pauseEditor: 'ダンジョン工房へもどる',
      pauseTitleBtn: 'タイトルへもどる',
      on: '入',
      off: '切',
      ripplesOnMsg: '聴覚の視覚波紋をオンにしました。うしろでハニワが動くと画面端に波紋が広がります。',
      ripplesOffMsg: '聴覚の視覚波紋をオフにしました。',

      caughtTitle: 'つかまった！',
      caughtDesc: '見ていないあいだに、一歩ずつ寄ってくる。',
      caughtKeys: 'Z：一手もどす　　R：この階をやりなおす',

      clearHeadline: 'みんな、おやすみ。',
      clearGemOk: 'まが玉を 持ち帰った',
      clearGemNo: 'まが玉は 見つけていない',
      clearWithGem: '（まが玉あり）',
      clearNewBest: '自己最少',
      clearNext: 'Enter：つぎの階へ　　R：もう一度',
      clearLast: 'Enter：奥へ進む　　R：もう一度',
      clearExDone: 'Enter：階えらびへ　　R：もう一度',
      clearCustom: 'Enter：工房へもどる　　R：もう一度',
      clearReplay: 'クリア再生 (P)',
      replayBanner: '再現再生 {cur}/{tot}　　Space：一時停止　Esc：終了',
      replayDone: '再生おわり',

      challengeTitle: '自作フロアに挑戦',
      challengeSub: '共有リンクから届いた古墳の謎',
      challengeAuthorPar: '作者の最短：{n} 歩',
      challengeNoPar: '最短歩数：未設定',
      challengeSize: '広さ {w}×{h}',
      challengeStart: '挑戦する',
      challengeEdit: '工房で開く',
      challengeBack: 'タイトルへ',
      ariaCanvasRegion: 'ゲーム操作パネル',

      selectTitle: '階をえらぶ',
      selectSubtitle: '★ {stars} / {starsAll}　　まが玉 {gems} / {gemsAll}',
      selectBest: '最少 {b} 歩（めやす {p}{pg}）',
      selectBestGem: '／玉あり {pg}',
      selectNotYet: 'まだ',
      selectExTag: '上級・拡張',
      selectMainSec: '本編（地下 1 〜 9 階）',
      selectExSec: '拡張挑戦（EX-1 〜 EX-5）',
      selectFooter: '←→↑↓ でえらぶ　Enter であそぶ　E 工房　Esc タイトル',
      selectAllDone: '★は少ない歩数で。まが玉を取った回は「玉あり」のめやすで数える。',
      selectBack: 'タイトルへ',
      selectWorkshop: 'ダンジョン工房',

      resultTitle: '朝の光のなかへ',
      resultSub: '古墳の奥では、ハニワたちが みんな眠っている。',
      resultGemsCount: 'まが玉 {g} / {all}',
      resultAll: 'すべての★とまが玉がそろった。これ以上ない、見事なおもり役。',
      resultGems: 'まが玉がぜんぶそろった。あとは、もっと少ない歩数で。',
      resultMore: '取りのこしたまが玉と★が、まだ古墳に残っている。',
      resultBack: 'Enter：記録と階えらびへ',

      rulesTitle: '古墳の仕掛け図鑑・ルール',
      rulesClose: 'Esc / クリックで閉じる',
      ruleRedTitle: '赤ハニワ（○ △ □）― 背を向けると追う',
      ruleRedDesc: '視界に入ると目を覚ます。見ているあいだ（鏡ごし含む）は動かず、目を離すと最短の道で一歩ずつ追ってくる。',
      ruleBlueTitle: '青ハニワ（○ △ □）― 見つめると下がる',
      ruleBlueDesc: 'はずかしがりや。目を離しているときは動かず、見ているあいだ（鏡ごし含む）だけ視線の向きへ一マスあとずさる。',
      ruleMirrorTitle: '銅の壁鏡（M）― 真うしろを映す',
      ruleMirrorDesc: '正面の銅鏡をのぞきこむと、真うしろの通路が映る。鏡ごしでも「見ている」ことになり、後ろの赤を止め青を動かせる。',
      rulePedTitle: '印の台座と石戸（1-3 / A-C）',
      rulePedDesc: '同じ印（○ △ □）の台座へハニワを導くと眠りにつき、対応する石戸が開く。全員が眠ると出口への階段が開く。',
      rulePivotTitle: '一度きりの回転鏡スイッチ（K + m/n）',
      rulePivotDesc: '床の金盤 K を一度踏むと、階のすべての回転鏡が 180° 反転し固定される。裏向き（m）は鏡に、表向き（n）は壁へ切り替わる。',
      ruleWindTitle: '陰風の床（W マス）― 視界が 2 マスに縮む',
      ruleWindDesc: '冷たい陰風の床に立つと提灯が揺らぎ、正面の視界が 2 マスに制限される。ただし銅鏡への映り込みは遠くまで届く。',
      rulesRippleNote: 'バリアフリー設定：「聴覚波紋」（V）をオンにすると、無音でも画面の四辺に方向波紋が浮かびます。',

      capBumpH: 'ハニワは押してもびくともしない。',
      capPush: '青いハニワは、見つめると 見ている向きへ あとずさる。',
      capWake: '……目が あった。ハニワが 目をさました。',
      capSettle: 'おなじ印の台座にのると、ハニワは眠る。もう動かない。',
      capExitOpen: 'どこかで 重い石の戸がひらく音がした。出口へ。',
      capGem: 'まが玉を ひろった。',
      capGoto: 'ゴト。……見ていないほうで、音がした。',
      capFreeze: 'さっきより近い。見ているあいだは、動かないらしい。',
      capMirror: '銅の鏡。のぞきこむと、真うしろの通路が映る。鏡ごしでも「見ている」ことになる。',
      capPed: '床に 印のついた台座がある。ハニワの腹にも 印がある。',
      capDead: '……このままでは、出口へ行けそうにない。Z で一手ずつ戻せる。',
      capPivot: 'ゴゴゴ……床の仕掛けが回り、回転鏡が一度だけ反転した。',
      capPivotHint: '床の金盤（K）を踏むと、回転鏡の表と裏が一度だけ入れ替わる。',
      capWind: '冷たい陰風が吹き抜ける……正面の視界が2マスに縮んだが、鏡は遠くを映す。',

      edTitle: 'ダンジョン工房',
      edSubtitle: 'Web Worker 解析 · 最短手順デモ再生 · #code= 挑戦リンク',
      edClose: 'ゲームにもどる',
      edName: '階の名前',
      edDefaultName: '自作の古墳',
      edWidth: '幅',
      edHeight: '高さ',
      edDir: '最初の向き',
      edPreset: 'テンプレート',
      edPresetStarter: '基本：赤・青・銅鏡',
      edPresetPivot: '仕掛け：回転鏡スイッチ',
      edPresetWind: '新仕掛け：陰風の回廊',
      edPresetBlank: '空白の部屋',
      edPresetOfficial: '収録階：{name}',
      edCatStruct: '地形と開始・出口',
      edCatMirror: '鏡・回転仕掛け',
      edCatRed: '赤ハニワ（追尾）',
      edCatBlue: '青ハニワ（後退）',
      edCatPedDoor: '台座と石戸',
      edTools: {
        '#': '壁 #',
        '.': '床 .',
        'S': '開始 S',
        'X': '出口 X',
        '*': 'まが玉 *',
        'M': '銅鏡 M',
        'm': '裏回転鏡 m',
        'n': '表回転鏡 n',
        'K': '反転スイッチ K',
        'W': '陰風の床 W',
        'a': '赤 ○ (a)',
        'b': '赤 △ (b)',
        'c': '赤 □ (c)',
        'p': '青 ○ (p)',
        'q': '青 △ (q)',
        'r': '青 □ (r)',
        '1': '台座 ○ (1)',
        '2': '台座 △ (2)',
        '3': '台座 □ (3)',
        'A': '石戸 ○ (A)',
        'B': '石戸 △ (B)',
        'C': '石戸 □ (C)'
      },
      edVerify: '可解性を検証 (Worker)',
      edVerifying: 'Worker で探索中…（{n} 状態）',
      edPlay: 'テストプレイ',
      edWatchOptimal: '最短手順を再生',
      edAsciiToggle: 'ASCII テキスト表示',
      edAsciiApply: 'テキスト反映',
      edCodeTitle: '共有コード・挑戦リンク',
      edCodeGen: 'コード生成',
      edCodeImp: 'コード読込',
      edCopyLink: '挑戦リンクをコピー',
      edLinkCopied: '#code= 挑戦リンクをコピーしました！',
      edCodePh: 'H2-... コードを貼り付けて読込',
      edTip: 'ドラッグで連続配置、右クリックで消去。検証後は最短手順をデモ再生できます。',
      edSolvable: 'クリア可能！最短 {steps} 歩{gem}（{states} 状態を探索）',
      edGemShort: ' ／ まが玉あり {g} 歩',
      edUnsolvable: 'クリア不可：出口へ到達する手順がありません（{states} 状態を探索）',
      edCapHit: '状態数上限 200,000 に到達したため検証を打ち切りました',
      edCapWin: '（打ち切り前に {steps} 歩の解法を発見）',
      edCodeCopied: '共有コードを生成してコピーしました！',
      edCodeReady: '共有コードを生成しました',
      edCodeImported: '共有コードを読み込みました。検証または試遊できます。',
      edErrNoSX: '開始地点 S と出口 X が1つずつ必要です。',
      edErrDupSX: '開始地点 S と出口 X はそれぞれ1つだけにしてください。',
      edErrRowLen: '{d} 行目の長さがそろっていません。',
      edErrUnknownSym: '不明な記号「{d}」が含まれています。',
      edErrEmpty: 'マップが空です。',
      edErrParse: 'マップ形式エラー：{msg}',
      edErrCode: '無効な共有コードです。'
    },

    en: {
      langName: 'English',
      langPill: 'EN',
      docTitle: 'The Haniwa Behind You',
      titleMain: 'The Haniwa Behind You',
      titleSub: 'As long as you are watching, it cannot move.',
      titleCont: 'Continue (B{n}F)',
      titleContEx: 'Continue (EX-{n})',
      titleNew: 'New Descent',
      titleSelect: 'Select Floor & Records',
      titleWorkshop: 'Dungeon Workshop',
      titleRules: 'Rules & Field Guide',
      titleFoot: '↑↓ Select  Enter Confirm  /  N Mute  V Ripples  I Field Guide',

      floorNum: 'B{n}F',
      exNum: 'EX-{n}',
      customFloor: 'Custom Floor',
      endingTitle: 'Chamber of Slumber',
      endingSub: 'Everyone is sleeping peacefully',
      windBadge: 'Cold Draft: Sight 2',
      stepsLabel: 'Steps {n}',
      parLabel: 'Par {n}',
      deadBanner: 'Deadlock  Z: Undo  R: Restart',
      capPaused: 'Deadlock check paused (state cap)',
      capExplain: 'State space exceeded 200,000 states; background deadlock detection is paused (Z still undoes, R restarts).',
      anScanning: 'Checking states…',
      anReady: 'Deadlock guard active',
      thud: 'THUD',

      hwUnknown: 'Unseen yet',
      hwSettled: 'Asleep',
      hwAsleep: 'Dormant',
      hwRedWatch: 'Seen: Frozen',
      hwRedMove: 'Unseen: Stalks',
      hwBlueWatch: 'Seen: Retreats',
      hwBlueMove: 'Unseen: Still',

      actFwd: 'Fwd',
      actBack: 'Back',
      actTurnL: 'Turn L',
      actTurnR: 'Turn R',
      actWait: 'Wait',
      actUndo: 'Undo',
      actRestart: 'Reset',
      keyGuide: 'R Reset  M Map  H Caption  N Audio  V Ripples  Esc Menu',
      bigMapHint: 'Tomb Map (M or click to close)  Bright tiles are currently visible',
      backToEditor: 'Workshop',

      tipLang: 'Switch Language',
      tipRipplesOn: 'Visual Ripples: ON',
      tipRipplesOff: 'Visual Ripples: OFF',
      tipSoundOn: 'Audio: ON',
      tipSoundOff: 'Audio: Muted',
      tipRules: 'Rules Guide',
      tipPause: 'Pause Menu',

      pauseTitle: 'Take a Breath',
      pauseResume: 'Resume',
      pauseRestart: 'Restart Floor',
      pauseRules: 'Rules & Field Guide',
      pauseRipples: 'Visual Sound Ripples: {state}',
      pauseLang: 'Language: {lang}',
      pauseEditor: 'Back to Workshop',
      pauseTitleBtn: 'Return to Title',
      on: 'ON',
      off: 'OFF',
      ripplesOnMsg: 'Visual sound ripples enabled: edge waves pulse when a Haniwa moves behind or beside you.',
      ripplesOffMsg: 'Visual sound ripples disabled.',

      caughtTitle: 'Caught!',
      caughtDesc: 'While unseen, Red Haniwa creep one tile closer each turn.',
      caughtKeys: 'Z: Undo one step    R: Restart floor',

      clearHeadline: 'All fast asleep.',
      clearGemOk: 'Magatama recovered',
      clearGemNo: 'Magatama left behind',
      clearWithGem: ' (with Gem)',
      clearNewBest: 'New Best!',
      clearNext: 'Enter: Next Floor    R: Replay',
      clearLast: 'Enter: Deeper Still    R: Replay',
      clearExDone: 'Enter: Floor Select    R: Replay',
      clearCustom: 'Enter: Back to Workshop    R: Replay',
      clearReplay: 'Watch Replay (P)',
      replayBanner: 'Replay {cur}/{tot}    Space: Pause/Resume  Esc: Exit',
      replayDone: 'Replay finished',

      challengeTitle: 'Custom Tomb Challenge',
      challengeSub: 'A shared dungeon challenge awaits',
      challengeAuthorPar: 'Author Best: {n} steps',
      challengeNoPar: 'Author Best: Unrated',
      challengeSize: 'Size {w}×{h}',
      challengeStart: 'Accept Challenge',
      challengeEdit: 'Open in Workshop',
      challengeBack: 'Return to Title',
      ariaCanvasRegion: 'Game Controls',

      selectTitle: 'Select Floor',
      selectSubtitle: '★ {stars} / {starsAll}    Magatama {gems} / {gemsAll}',
      selectBest: 'Best {b} (Par {p}{pg})',
      selectBestGem: ' / Gem {pg}',
      selectNotYet: 'Not cleared',
      selectExTag: 'EX Challenge',
      selectMainSec: 'Main Tomb (B1F – B9F)',
      selectExSec: 'Challenge Tower (EX-1 – EX-5)',
      selectFooter: 'Arrows Select  Enter Play  E Workshop  Esc Title',
      selectAllDone: '★ rates step count. Taking the Magatama uses the Gem Par.',
      selectBack: 'Title',
      selectWorkshop: 'Workshop',

      resultTitle: 'Into the Morning Light',
      resultSub: 'Deep within the tomb, every Haniwa slumbers peacefully.',
      resultGemsCount: 'Magatama {g} / {all}',
      resultAll: 'Every ★ and Magatama collected—a peerless tomb keeper.',
      resultGems: 'All Magatama recovered. Try shaving off a few more steps.',
      resultMore: 'Some ★ and Magatama still rest unseen inside the tomb.',
      resultBack: 'Enter: Floor Select & Records',

      rulesTitle: 'Tomb Mechanics & Field Guide',
      rulesClose: 'Esc / Click to close',
      ruleRedTitle: 'Red Haniwa (○ △ □) — Stalks When Unseen',
      ruleRedDesc: 'Wakes upon entering sight. Freezes completely while watched (including via mirrors), and advances 1 tile via shortest path whenever unseen.',
      ruleBlueTitle: 'Blue Haniwa (○ △ □) — Shy, Retreats on Sight',
      ruleBlueDesc: 'Remains still while unseen. When watched (directly or via mirror), it slides 1 tile backward along your line of sight.',
      ruleMirrorTitle: 'Bronze Wall Mirrors (M) — Gaze Behind You',
      ruleMirrorDesc: 'Looking straight at a mirror reflects your line of sight behind you—freezing Red Haniwa and pushing Blue Haniwa at your back.',
      rulePedTitle: 'Sigil Pedestals & Stone Doors (1-3 / A-C)',
      rulePedDesc: 'Guide each Haniwa onto the pedestal matching its belly sigil (○ △ □) to lull it to sleep and open matching doors. Sleep all to unlock the exit.',
      rulePivotTitle: 'One-Shot Pivot Switch (K + m/n)',
      rulePivotDesc: 'Stepping on the bronze plate K once permanently rotates every swivel mirror 180°: veiled mirrors (m) open into mirrors; active ones (n) close.',
      ruleWindTitle: 'Cold Draft Corridor (W Tiles) — Sight Cut to 2',
      ruleWindDesc: 'Standing on chill cyan draft vents flickers your lantern, shortening direct sight to 2 tiles—yet wall mirrors still reflect far behind you.',
      rulesRippleNote: 'Accessibility: Toggle Visual Ripples (V) to see soft directional wave arcs on all screen edges even when muted.',

      capBumpH: 'No matter how hard you push, the Red Haniwa won’t budge.',
      capPush: 'When watched, Blue Haniwa slide 1 tile along your gaze.',
      capWake: '…Your eyes meet. The Red Haniwa awakens.',
      capSettle: 'On its matching sigil pedestal, the Haniwa slumbers—never to move again.',
      capExitOpen: 'Somewhere, a heavy stone gate rumbles open. Head for the exit.',
      capGem: 'Picked up the jade Magatama.',
      capGoto: 'Thud. …Something shifted where you weren’t looking.',
      capFreeze: 'Closer than before. While you watch it, it holds still.',
      capMirror: 'A bronze mirror. Looking in reveals the corridor behind you—and counts as watching!',
      capPed: 'A carved sigil pedestal on the floor. The Haniwa bear matching marks.',
      capDead: '…No path to the exit remains from here. Press Z to undo.',
      capPivot: 'Grind—the bronze axle turns once! Swivel mirrors have permanently flipped.',
      capPivotHint: 'A bronze pivot plate (K) rests on the floor—stepping on it flips swivel mirrors once.',
      capWind: 'An icy draft rushes past… Direct sight shrinks to 2 tiles, though mirrors still see far.',

      edTitle: 'Dungeon Level Workshop',
      edSubtitle: 'Web Worker Verifier · Optimal Demo Replay · #code= Challenge Links',
      edClose: 'Back to Game',
      edName: 'Floor Name',
      edDefaultName: 'Custom Tomb',
      edWidth: 'Width',
      edHeight: 'Height',
      edDir: 'Start Facing',
      edPreset: 'Template',
      edPresetStarter: 'Starter: Red, Blue & Mirror',
      edPresetPivot: 'Mechanism: Pivot Mirror',
      edPresetWind: 'Mechanism: Cold Draft',
      edPresetBlank: 'Empty Chamber',
      edPresetOfficial: 'Floor: {name}',
      edCatStruct: 'Structure',
      edCatMirror: 'Mirrors & Pivot',
      edCatRed: 'Red Haniwa (Stalker)',
      edCatBlue: 'Blue Haniwa (Shy)',
      edCatPedDoor: 'Pedestals & Doors',
      edTools: {
        '#': 'Wall #',
        '.': 'Floor .',
        'S': 'Start S',
        'X': 'Exit X',
        '*': 'Gem *',
        'M': 'Mirror M',
        'm': 'Veiled Pivot m',
        'n': 'Active Pivot n',
        'K': 'Pivot Plate K',
        'W': 'Cold Draft W',
        'a': 'Red ○ (a)',
        'b': 'Red △ (b)',
        'c': 'Red □ (c)',
        'p': 'Blue ○ (p)',
        'q': 'Blue △ (q)',
        'r': 'Blue □ (r)',
        '1': 'Pedestal ○ (1)',
        '2': 'Pedestal △ (2)',
        '3': 'Pedestal □ (3)',
        'A': 'Door ○ (A)',
        'B': 'Door △ (B)',
        'C': 'Door □ (C)'
      },
      edVerify: 'Verify Solvability (Worker)',
      edVerifying: 'Verifying in Worker… ({n} states)',
      edPlay: 'Playtest Floor',
      edWatchOptimal: 'Watch Optimal Demo',
      edAsciiToggle: 'ASCII Map',
      edAsciiApply: 'Apply ASCII',
      edCodeTitle: 'Share Code & Challenge Link',
      edCodeGen: 'Generate Code',
      edCodeImp: 'Import Code',
      edCopyLink: 'Copy Challenge Link',
      edLinkCopied: '#code= challenge link copied!',
      edCodePh: 'Paste H2-... share code here',
      edTip: 'Drag to paint; right-click erases. S/X/* stay unique; verify to unlock optimal demo replay.',
      edSolvable: 'Solvable! Optimal {steps} steps{gem} ({states} states checked)',
      edGemShort: ' / Gem {g} steps',
      edUnsolvable: 'Unsolvable: no winning path to exit ({states} states checked)',
      edCapHit: 'Stopped at 200,000-state Analyzer cap',
      edCapWin: ' (found {steps}-step win before cap)',
      edCodeCopied: 'Share code generated and copied!',
      edCodeReady: 'Share code generated (ready to copy)',
      edCodeImported: 'Share code imported! Ready to verify or playtest.',
      edErrNoSX: 'Map must include exactly one Start (S) and one Exit (X).',
      edErrDupSX: 'Map can only contain one Start (S) and one Exit (X).',
      edErrRowLen: 'Row {d} length does not match other rows.',
      edErrUnknownSym: 'Unknown map symbol "{d}".',
      edErrEmpty: 'Map cannot be empty.',
      edErrParse: 'Map error: {msg}',
      edErrCode: 'Invalid or corrupted share code.'
    }
  };

  var FLOORS = {
    f1: {
      zh: { name: '苏醒之间', hint: '走廊尽头有一尊埴轮。W/↑ 前进，A/D 或 ←/→ 转身。' },
      ja: { name: 'めざめの間', hint: '通路の奥に、ハニワがひとつ。W で前へ、A・D で向きを変える。' },
      en: { name: 'Hall of Awakening', hint: 'A Haniwa waits down the corridor. W/↑ to step forward, A/D or ←/→ to turn.' }
    },
    f2: {
      zh: { name: '退步', hint: '它就在眼前。按 S/↓ 可面朝前方原地退后一步。' },
      ja: { name: 'あとずさり', hint: 'すぐそこに いる。S で、前を向いたまま うしろへ下がれる。' },
      en: { name: 'Step Back', hint: 'Right in front of you. Press S/↓ to back up without turning your eyes away.' }
    },
    f3: {
      zh: { name: '绕行之路', hint: '看不见它时，红埴轮会沿着最短路径向你走来。' },
      ja: { name: 'まわり道', hint: 'ハニワは、いちばん近い道を通って寄ってくる。' },
      en: { name: 'The Detour', hint: 'When unseen, a Red Haniwa takes the shortest route toward you.' }
    },
    f4: {
      zh: { name: '害羞鬼', hint: '蓝埴轮登场——它非常怕生，只要被你注视就会顺着视线退后一格。' },
      ja: { name: 'てれやさん', hint: '青いハニワがいる。こちらは、はずかしがりやらしい。' },
      en: { name: 'Shy One', hint: 'A Blue Haniwa. Unlike the Red ones, it retreats along your gaze whenever watched.' }
    },
    f5: {
      zh: { name: '双人队列', hint: '左右各有一尊。台座只会让腹部刻有相同印记（○ △ □）的埴轮安眠。' },
      ja: { name: 'ふたりの列', hint: '左右にひとりずつ。台座は、おなじ印のハニワしか眠らせない。' },
      en: { name: 'Two in Line', hint: 'One on each side. Pedestals only lull Haniwa with matching sigils (○ △ □).' }
    },
    f6: {
      zh: { name: '推与引', hint: '红会追近，蓝会退开。被挡住的道路谁都过不去。' },
      ja: { name: 'おして ひいて', hint: '赤は寄ってくる。青はさがる。ふさがれた道は、通れない。' },
      en: { name: 'Push and Pull', hint: 'Red chases when unseen; Blue steps back when watched. Blocked paths stop both.' }
    },
    f7: {
      zh: { name: '铜镜之间', hint: '走廊尽头悬着古铜镜——望向镜面即可看到身后并定住或推动背后的埴轮。' },
      ja: { name: 'かがみの間', hint: '突きあたりに、銅の鏡がかかっている。' },
      en: { name: 'Hall of the Mirror', hint: 'A bronze mirror hangs ahead—looking into it watches the corridor behind you.' }
    },
    f8: {
      zh: { name: '夹击', hint: '前后都有埴轮。善用墙镜稳住背后那一尊。' },
      ja: { name: 'はさみうち', hint: '前にも、うしろにも、いる。' },
      en: { name: 'Pincer', hint: 'One ahead, one behind. Use the wall mirror to keep the rear one in check.' }
    },
    f9: {
      zh: { name: '最深之间', hint: '终极之间。把此前学到的一切技巧都用上吧。' },
      ja: { name: 'いちばん奥の間', hint: 'いちばん奥の間。ここまでに覚えたことを、ぜんぶ。' },
      en: { name: 'Innermost Sanctum', hint: 'The deepest chamber. Combine everything you have learned so far.' }
    },
    ex1: {
      zh: { name: '回转铜镜', hint: '踩上金色地盘开关（K），背向的旋转铜镜（m）会永久翻转开启一次。' },
      ja: { name: 'めぐる鏡', hint: '床の金盤を踏むと、裏返しの銅鏡が一度だけ反転する。' },
      en: { name: 'The Turning Mirror', hint: 'Step onto the bronze pivot plate (K) once to flip the veiled mirror (m) into place.' }
    },
    ex2: {
      zh: { name: '正反双镜', hint: '正面开启的镜（n）与背面的镜（m）。机关只能触发一次，切记先后顺序！' },
      ja: { name: 'うらおもて', hint: '表の鏡と裏の鏡。仕掛けは一度きり——使う順番を見極めて。' },
      en: { name: 'Two-Faced Mirrors', hint: 'One swivel mirror starts open (n), one shut (m). The switch triggers once—mind the order!' }
    },
    ex3: {
      zh: { name: '转镜玄室', hint: '先借开启的转镜调动蓝埴轮打开石门，再翻转机关迎战红埴轮夹击。' },
      ja: { name: '回り鏡の玄室', hint: '表裏の回転鏡、石戸、そして挟みうち。すべての知恵で奥へ。' },
      en: { name: 'Sanctum of Swivels', hint: 'Use the open swivel before flipping the plate, then master the Red pincer beyond the gate.' }
    },
    ex4: {
      zh: { name: '阴风回廊', hint: '踏上冷青色阴风石板（W），提灯摇曳使正面视距缩短为 2 格——借此悄然穿过蓝埴轮之间。' },
      ja: { name: '陰風の回廊', hint: '冷たい陰風の床（W）では提灯が揺れ、正面の視界が2マスに縮む。青ハニワを驚かせずに通り抜けよう。' },
      en: { name: 'Corridor of Drafts', hint: 'Cold Draft vents (W) shorten direct sight to 2 tiles—slip quietly between shy Blue Haniwa without startling them.' }
    },
    ex5: {
      zh: { name: '幽风与回镜', hint: '即使身处阴风之中，铜镜依然能远距离映出背后！结合旋转镜开启深处通道。' },
      ja: { name: '幽風と回り鏡', hint: '陰風の中でも銅鏡は遠くの背後を映す。回転鏡スイッチと合わせて道を開け。' },
      en: { name: 'Drafts & Swivels', hint: 'Mirrors still reflect far behind you even inside a Cold Draft—pair them with the pivot switch.' }
    },
    end: {
      zh: { name: '安眠之室', hint: '大家都睡着了。轻步走向晨光出口，别吵醒它们。' },
      ja: { name: 'おやすみの間', hint: 'みんな、眠っている。起こさないように、朝の光のほうへ。' },
      en: { name: 'Chamber of Slumber', hint: 'All are at rest. Walk gently toward the morning light.' }
    }
  };

  function detectDefaultLang() {
    try {
      var nav = (typeof navigator !== 'undefined' && (navigator.language || (navigator.languages && navigator.languages[0]))) || '';
      nav = String(nav).toLowerCase();
      if (nav.indexOf('zh') === 0) return 'zh';
      if (nav.indexOf('en') === 0) return 'en';
      if (nav.indexOf('ja') === 0) return 'ja';
    } catch (e) { /* ignore */ }
    return 'zh';
  }

  function setLang(l) {
    if (LANGS.indexOf(l) >= 0) current = l;
    return current;
  }
  function getLang() { return current; }
  function cycleLang() {
    var idx = (LANGS.indexOf(current) + 1) % LANGS.length;
    current = LANGS[idx];
    return current;
  }

  function format(str, vars) {
    if (!vars || typeof str !== 'string') return str;
    return str.replace(/\{([a-zA-Z0-9_]+)\}/g, function (_, k) {
      return vars[k] !== undefined ? String(vars[k]) : '{' + k + '}';
    });
  }

  function t(key, vars) {
    var dict = STR[current] || STR.ja;
    var val = dict[key];
    if (val === undefined) val = STR.ja[key];
    if (val === undefined) return key;
    return format(val, vars);
  }

  function toolName(sym) {
    var dict = STR[current] || STR.ja;
    return (dict.edTools && dict.edTools[sym]) || sym;
  }

  function floorName(def) {
    if (!def) return '';
    var f = FLOORS[def.id];
    if (f && f[current]) return f[current].name;
    return def.name || t('customFloor');
  }

  function floorHint(def) {
    if (!def) return '';
    var f = FLOORS[def.id];
    if (f && f[current]) return f[current].hint;
    return def.hint || '';
  }

  function fonts() { return FONTS[current] || FONTS.ja; }
  function dirNames() { return DIRS[current] || DIRS.ja; }

  current = detectDefaultLang();

  return {
    LANGS: LANGS,
    STR: STR,
    FLOORS: FLOORS,
    getLang: getLang,
    setLang: setLang,
    cycleLang: cycleLang,
    detectDefaultLang: detectDefaultLang,
    t: t,
    toolName: toolName,
    floorName: floorName,
    floorHint: floorHint,
    fonts: fonts,
    dirNames: dirNames
  };
});
