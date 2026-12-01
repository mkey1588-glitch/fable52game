// Bilingual EN / 中文 localization dictionary and safe DOM rich-text helpers.

const STORAGE_KEY = 'boomas.v2.lang';

export const I18N = {
  en: {
    pageTitle: 'Boo-mas — be the Christmas spirit. Literally.',
    loading: 'waking the ghost…',
    bootErrorTitle: "Boo-mas couldn't start (it needs WebGL 2).",
    retryLoad: "Boo-mas couldn't load all of its files.",
    tryAgain: 'Try again',
    taglineLead: 'Be the Christmas spirit.',
    taglineBold: 'Literally.',
    startHaunting: 'Start haunting',
    startDaily: 'Play Daily Challenge',
    modeClassic: 'Classic',
    modeDaily: 'Daily Seed',
    dailyLabel: 'Daily {date}',
    dailyBestBadge: 'Daily best: {score}',
    customizeBtn: 'Skins & Lights',
    recordsBtn: 'Records',
    langToggle: '中文',
    langName: 'EN',
    qualityLabel: 'Graphics',
    qualityAuto: 'Auto',
    qualityHigh: 'High',
    qualityMed: 'Med',
    qualityLow: 'Low',
    qualityBadge: '{mode} ({tier})',
    howtoFloat: '<b>Float</b> — Boo follows your mouse. <kbd>WASD</kbd> / arrows / touch work too.',
    howtoLoop: '<b>Loop</b> — circle anything with your fairy lights to switch it on. Bigger loops, bigger combos.',
    howtoBoo: '<b>Boo!</b> — <kbd>Space</kbd> or click flips the Humbugs. Then loop them to gift-wrap them.',
    creditsPrefix: 'three.js r{rev} · procedural WebGL & WebAudio · seed ',
    yourBestInline: 'your best {score}',
    hudSpirit: 'Christmas spirit',
    hudToLight: 'to light',
    hudMetersOfString: 'm of string',
    hudClockTitle: 'Midnight is coming',
    hudLightsTitle: 'How much string you have. Presents add more.',
    hudGlobeAria: 'Map of the whole planet. Pale dots are still dark.',
    hudBooAria: 'Boo! (Space)',
    hudBooKey: 'space',
    hudWreathAria: 'Use your wreath (E)',
    hudMuteTitle: 'Mute (M)',
    hudPauseTitle: 'Pause (Esc)',
    ampmPM: 'PM',
    ampmAM: 'AM',
    buffStar: 'Long string',
    buffWreath: 'Perfect circle',
    buffCane: 'Sugar rush',
    streakText: 'Jolly streak ×{mul}',
    pauseTitle: 'Paused',
    pauseSub: 'The Humbugs are waiting patiently.',
    pauseSubSmall: '(They are not.)',
    pauseResume: 'Back to haunting',
    pauseRestart: 'Restart night',
    pauseTitleBtn: 'Title screen',
    pauseKeys: '<kbd>Esc</kbd> pause · <kbd>E</kbd> use wreath · <kbd>M</kbd> mute · <kbd>G</kbd> big globe · <kbd>H</kbd> hide HUD',
    pauseInfoFmt: 'Night {n} · {biome} · {weather} · {prog}',
    pauseInfoDailyFmt: 'Daily {date} · Night {n} · {biome} · {weather} · {prog}',
    progText: '{len} m of lights',
    progSpeed: ' · +{pct}% speed',
    nightBanner: 'Night {n}',
    nightBanner1Sub: '{planet} · 9 PM · light it all before midnight',
    nightBannerNSub: '{planet} · {biome} · {weather}',
    dailyBanner: 'Daily · Night {n}',
    briefWeather: '<b>{weather}</b>: {note}.',
    briefCarry: 'You start with <b>{len} m</b> of lights.',
    briefCarrySpeed: 'You start with <b>{len} m</b> of lights and <b>+{pct}%</b> speed.',
    hintFirstLoop: 'Draw a <b>loop</b> around the trees with your fairy lights to switch them on!',
    hintAfterLoop: 'Lovely! Bigger loops score more. Light the <b>whole planet</b> before midnight.',
    hintFlip: 'Belly up! Now <b>loop</b> the Humbug to gift-wrap it.',
    hintLiveCatch: 'A <b>live catch</b>! Looping a Humbug that is still on its feet doubles the whole loop — and bonuses <b>stack</b>.',
    hintSnowman: 'That snowman is alive now. It throws <b>snowballs</b> at Humbugs for you.',
    hintWrap: 'Gift-wrapped! Every present makes your <b>string of lights longer</b>.',
    hintBugTouch: 'A <b>Humbug</b> — they chew the lights out! <b>Tap</b> to BOO it onto its back.',
    hintBugKey: 'A <b>Humbug</b> — they chew the lights out! <kbd>Space</kbd> to BOO it onto its back.',
    hintSnip: 'Humbugs <b>chew through your string</b>. BOO them first — or risk it: a <b>live catch</b> is worth double.',
    hintHatLost: 'No hat, no Christmas magic! <b>Go and grab it.</b>',
    hintHatStolenTouch: 'That Humbug has <b>your hat</b>! Chase it and BOO it to make it drop.',
    hintHatStolenKey: 'That Humbug has <b>your hat</b>! Chase it and BOO it <kbd>Space</kbd> to make it drop.',
    hintHatDropped: 'Dropped it! <b>Grab your hat.</b>',
    hintPickupStar: 'A <b>shooting star</b> landed! Grab it: your string gets <b>much</b> longer for a few seconds.',
    hintPickupWreath: 'A <b>wreath</b>! Grab it and keep it for a good spot: it paints the <b>biggest circle</b> your string can close.',
    hintPickupCane: 'A <b>candy cane</b>! Grab it for a <b>sugar rush</b>.',
    hintWreathHeldTouch: "You have a <b>wreath</b>. Tap it where there's plenty to light: its number is what the ring would catch.",
    hintWreathHeldKey: "You have a <b>wreath</b>. Press <kbd>E</kbd> where there's plenty to light: its number is what the ring would catch.",
    hintHurry: 'Half past eleven — <b>hurry!</b>',
    hintGlobeTouch: 'Your <b>globe</b> shows the whole planet: the pale dots still need lighting. Tap it to make it bigger.',
    hintGlobeKey: 'Your <b>globe</b> shows the whole planet: the pale dots still need lighting. <kbd>G</kbd> makes it bigger.',
    popGreatReady: 'The Great Tree is ready…',
    popGreatGlows: 'The Great Tree glows!',
    popBoo: 'BOO!',
    popAlreadyLit: 'Already twinkling!',
    popNothing: 'Nothing in there…',
    popLiveCatch: 'Live catch!',
    popBah: 'Bah!',
    popNom: 'nom nom…',
    popLightsOut: 'Lights out. Bah!',
    popSnip: 'Snip!',
    popMyHat: 'My hat!',
    popMine: 'Mine!',
    popPhew: 'Phew!',
    popMoreLights: '+{gain}m of lights!',
    popStarPower: 'Star power!<small>your string is HUGE — go big!</small>',
    popWreathHeld: 'A wreath!<small>keep it for a good spot</small>',
    popWreathNeedHat: 'Not without my hat!',
    popWreathEmpty: 'Nothing to ring here…',
    popWreathActive: 'Wreath!<small>follow the ring for a perfect circle</small>',
    popSugarRush: 'Sugar rush!<small>zoom zoom zoom</small>',
    popPerfectCircle: 'Perfect circle!',
    word1: 'Twinkle!',
    word2: 'Jolly!',
    word3: 'Festive!',
    word4: 'Merry!',
    word5: 'Dazzling!',
    word6: 'Sleigh!',
    word7: 'Tinsel-tastic!',
    word8: 'Yule rule!',
    word9: 'HO HO HOLY NIGHT!',
    bonusStreak: 'Jolly streak',
    bonusLiveOne: 'Live catch',
    bonusLiveMany: '{n} live catches',
    bonusPack2: 'Humbug pair',
    bonusPack3: 'Humbug trio',
    bonusPackMany: 'Humbug swarm',
    bonusCircle: 'Perfect circle',
    finaleWinTitle: 'Christmas is saved!',
    finaleWinSub: 'Every last light is on.',
    finaleLoseTitle: 'Midnight!',
    finaleLoseSub: 'Christmas arrived at {pct}% sparkle.',
    resTitle0: 'Total humbug',
    resSub0: 'Only {pct}% of {planet} was lit at midnight. The Humbugs are insufferable.',
    resTitle1: 'A bit bah',
    resSub1: '{pct}% sparkle. Christmas happened, technically.',
    resTitle2: 'So nearly merry',
    resSub2: '{pct}% of the lights were on. One more loop would have done it!',
    resTitle3: 'Merry Boo-mas!',
    resSub3: 'You lit every last bulb in {planet}. You <i>are</i> the Christmas spirit.',
    resSpirit: 'Christmas spirit',
    resLoops: 'Loops closed',
    resBiggest: 'Biggest loop',
    resWrapped: 'Humbugs gift-wrapped',
    resLive: 'Live catches',
    resTime: 'Time to spare',
    resScore: 'Score',
    resNextNight: 'Night {n} →',
    resRetry: 'Haunt it again',
    resShare: 'Copy result',
    resCopied: 'Copied!',
    resCopyPrompt: 'Copy your result:',
    resNewBest: '<b>New best!</b>',
    resBestVal: 'Best: <b>{score}</b>',
    resKeepBoth: 'Night {n} starts with <b>+{len} m</b> of lights and <b>+{speed}%</b> speed',
    resKeepLen: 'Night {n} starts with <b>+{len} m</b> of lights',
    resKeepSpeed: 'Night {n} starts with <b>+{speed}%</b> speed',
    resKeepNone: 'Earn a star to carry lights and speed into the next night',
    resUnlocked: 'Unlocked: <b>{items}</b>',
    shareLine: '👻🎄 Boo-mas · {mode}night {night} on "{seed}"\n{pct}% Christmas spirit {stars} · {score} pts · {wrapped} Humbugs gift-wrapped',
    shareDailyPrefix: 'Daily {date} · ',
    customTitle: 'Ghost & Lights',
    customSub: 'Choose Boo’s look and your fairy-light palette.',
    customSkins: 'Ghost Companion Skins',
    customPalettes: 'Festive Garland Palettes',
    customDone: 'Done',
    lockedPrefix: 'Locked: ',
    recordsTitle: 'Daily & Best Nights',
    recordsSub: 'Saved locally in this browser.',
    recordsBestScore: 'All-time best',
    recordsDailyBest: 'Today ({date})',
    recordsFastest: 'Fastest clear',
    recordsBestNight: 'Highest night',
    recordsHistoryHead: 'Recent & Top Nights',
    recordsEmpty: 'No nights recorded yet. Go light up the snow globe!',
    recordsClose: 'Close',
    recordsModeDaily: 'Daily',
    recordsModeClassic: 'Classic',
    recordsClearTime: '{sec}s clear',
    qualityDroppedToast: 'Switched graphics to <b>{tier}</b> to keep frame rate smooth.',
    biome_pines: 'Pine Hollow',
    biome_lakes: 'the Frozen Lakes',
    biome_peaks: 'Icicle Peaks',
    biome_sugar: 'Sugarplum Fields',
    biome_dark: 'the Long Dark',
    weather_flurries: 'Light flurries',
    weather_clear: 'Clear skies',
    weather_snow: 'Heavy snow',
    weather_blizzard: 'Blizzard',
    weather_fog: 'Freezing fog',
    weatherNote_flurries: '',
    weatherNote_clear: 'more falls out of them: power-ups come quicker',
    weatherNote_snow: 'the Humbugs wade through it slowly',
    weatherNote_blizzard: 'the gusts will push you about',
    weatherNote_fog: "you can't see far: trust the globe",
  },
  zh: {
    pageTitle: '幽灵圣诞夜 (Boo-mas) — 化身真正的圣诞精神',
    loading: '正在唤醒小幽灵…',
    bootErrorTitle: '无法启动 Boo-mas（需要 WebGL 2 支持）。',
    retryLoad: '游戏文件加载失败。',
    tryAgain: '重试',
    taglineLead: '化身圣诞精神，',
    taglineBold: '字面意义上的。',
    startHaunting: '开始出动',
    startDaily: '每日种子挑战',
    modeClassic: '经典模式',
    modeDaily: '每日挑战',
    dailyLabel: '每日 {date}',
    dailyBestBadge: '今日最高：{score}',
    customizeBtn: '外观与灯串',
    recordsBtn: '战绩榜',
    langToggle: 'EN',
    langName: '中文',
    qualityLabel: '画质',
    qualityAuto: '自动',
    qualityHigh: '高',
    qualityMed: '中',
    qualityLow: '低',
    qualityBadge: '{mode} ({tier})',
    howtoFloat: '<b>飘行</b> — 小幽灵会跟随鼠标移动，也支持 <kbd>WASD</kbd> / 方向键 / 触屏。',
    howtoLoop: '<b>绕圈</b> — 用圣诞彩灯把景物围成闭合光环即可点亮。光环越大，连击越高。',
    howtoBoo: '<b>吓一跳!</b> — 按 <kbd>Space</kbd> 或点击吓翻扫兴怪，再绕圈把它们打包成礼物。',
    creditsPrefix: 'three.js r{rev} · 纯代码实时生成画面与音效 · 星球种子 ',
    yourBestInline: '最高分 {score}',
    hudSpirit: '圣诞氛围',
    hudToLight: '待点亮',
    hudMetersOfString: '米灯串',
    hudClockTitle: '午夜钟声即将敲响',
    hudLightsTitle: '当前可用灯串长度，拾取礼物可加长。',
    hudGlobeAria: '整颗星球的雪景球地图：浅色光点尚未点亮。',
    hudBooAria: '吓一跳! (空格)',
    hudBooKey: '空格',
    hudWreathAria: '放置花环 (E)',
    hudMuteTitle: '静音 (M)',
    hudPauseTitle: '暂停 (Esc)',
    ampmPM: '晚上',
    ampmAM: '凌晨',
    buffStar: '超长灯串',
    buffWreath: '完美圆环',
    buffCane: '糖果疾驰',
    streakText: '欢乐连击 ×{mul}',
    pauseTitle: '已暂停',
    pauseSub: '扫兴怪们正乖乖等着呢。',
    pauseSubSmall: '（才怪。）',
    pauseResume: '继续行动',
    pauseRestart: '重开本夜',
    pauseTitleBtn: '返回标题',
    pauseKeys: '<kbd>Esc</kbd> 暂停 · <kbd>E</kbd> 放花环 · <kbd>M</kbd> 静音 · <kbd>G</kbd> 放大雪球 · <kbd>H</kbd> 隐藏界面',
    pauseInfoFmt: '第 {n} 夜 · {biome} · {weather} · {prog}',
    pauseInfoDailyFmt: '每日挑战 {date} · 第 {n} 夜 · {biome} · {weather} · {prog}',
    progText: '{len} 米灯串',
    progSpeed: ' · +{pct}% 移速',
    nightBanner: '第 {n} 夜',
    nightBanner1Sub: '{planet} · 晚 9 点 · 午夜前点亮整颗星球',
    nightBannerNSub: '{planet} · {biome} · {weather}',
    dailyBanner: '每日挑战 · 第 {n} 夜',
    briefWeather: '<b>{weather}</b>：{note}。',
    briefCarry: '本夜初始拥有 <b>{len} 米</b>彩灯。',
    briefCarrySpeed: '本夜初始拥有 <b>{len} 米</b>彩灯与 <b>+{pct}%</b> 移速。',
    hintFirstLoop: '用你的彩灯在树林周围绕出闭合<b>光环</b>即可点亮它们！',
    hintAfterLoop: '漂亮！一次围住越多，得分倍增越高。在午夜前点亮<b>整颗星球</b>吧！',
    hintFlip: '翻肚皮啦！快用彩灯<b>绕圈</b>把扫兴怪打包成礼物！',
    hintLiveCatch: '<b>活捉加倍！</b>直接绕圈围住未倒地的扫兴怪可让整圈得分翻倍——且多重奖励<b>叠加</b>！',
    hintSnowman: '雪人活过来了！它会帮你朝扫兴怪扔<b>雪球</b>。',
    hintWrap: '打包成功！每个礼物都会让你的<b>彩灯串更长</b>。',
    hintBugTouch: '发现<b>扫兴怪</b>——它会啃灭灯光！<b>轻触屏幕</b>吓翻它！',
    hintBugKey: '发现<b>扫兴怪</b>——它会啃灭灯光！按 <kbd>Space</kbd> 吓翻它！',
    hintSnip: '扫兴怪会<b>咬断你的灯串</b>！先吓翻它——或者冒险直接<b>活捉</b>拿双倍分！',
    hintHatLost: '帽子掉了，圣诞魔法也失灵了！<b>快去捡回来！</b>',
    hintHatStolenTouch: '那只扫兴怪抢走了<b>你的帽子</b>！追上去用 BOO 吓唬它让帽子掉落。',
    hintHatStolenKey: '那只扫兴怪抢走了<b>你的帽子</b>！追上去按 <kbd>Space</kbd> 吓唬它让帽子掉落。',
    hintHatDropped: '帽子掉了！<b>快捡起来！</b>',
    hintPickupStar: '<b>流星</b>落地了！拾取后你的灯串会在几秒内变得<b>超长</b>。',
    hintPickupWreath: '捡到<b>圣诞花环</b>！留到灯多怪多的好位置使用，它会画出你能闭合的<b>最大圆环</b>。',
    hintPickupCane: '<b>拐杖糖</b>！吃下它开启<b>糖果疾驰</b>！',
    hintWreathHeldTouch: '你携带了<b>花环</b>。在待点亮目标多的地方点击花环按钮，徽章数字就是当前能圈住的数量。',
    hintWreathHeldKey: '你携带了<b>花环</b>。在待点亮目标多的地方按 <kbd>E</kbd>，徽章数字就是当前能圈住的数量。',
    hintHurry: '已经十一点半了——<b>抓紧时间！</b>',
    hintGlobeTouch: '左上角的<b>雪景球</b>能看到整颗星球：浅色圆点是还没点亮的地方，点击可放大。',
    hintGlobeKey: '左上角的<b>雪景球</b>能看到整颗星球：浅色圆点是还没点亮的地方，按 <kbd>G</kbd> 可放大。',
    popGreatReady: '圣诞圣树蓄势待发…',
    popGreatGlows: '圣诞圣树亮起新光环！',
    popBoo: '哇呜!',
    popAlreadyLit: '已经亮啦！',
    popNothing: '里面空空的…',
    popLiveCatch: '活捉翻倍!',
    popBah: '呸!',
    popNom: '咔嚓咔嚓…',
    popLightsOut: '灯灭啦！哼！',
    popSnip: '咬断!',
    popMyHat: '我的帽子!',
    popMine: '归我啦!',
    popPhew: '好险!',
    popMoreLights: '+{gain}米灯串!',
    popStarPower: '星辰之力!<small>灯串超长——放手去圈!</small>',
    popWreathHeld: '获得花环!<small>留着去好位置施放</small>',
    popWreathNeedHat: '没有帽子施展不了!',
    popWreathEmpty: '这里圈不到东西…',
    popWreathActive: '花环展开!<small>沿着光环飞出完美圆圈</small>',
    popSugarRush: '糖果疾驰!<small>冲冲冲!</small>',
    popPerfectCircle: '完美圆环!',
    word1: '闪亮!',
    word2: '欢乐!',
    word3: '喜庆!',
    word4: '圣诞快乐!',
    word5: '璀璨夺目!',
    word6: '雪橇起飞!',
    word7: '星光满天!',
    word8: '冬夜奇迹!',
    word9: '圣诞大圆满!',
    bonusStreak: '欢乐连击',
    bonusLiveOne: '活捉',
    bonusLiveMany: '{n} 次活捉',
    bonusPack2: '双怪同圈',
    bonusPack3: '三怪齐收',
    bonusPackMany: '群怪一网打尽',
    bonusCircle: '完美圆环',
    finaleWinTitle: '圣诞节被拯救了！',
    finaleWinSub: '最后一盏灯也点亮了。',
    finaleLoseTitle: '午夜已至！',
    finaleLoseSub: '圣诞钟声敲响时点亮了 {pct}% 的灯光。',
    resTitle0: '彻底扫兴',
    resSub0: '午夜时 {planet} 仅点亮了 {pct}%。扫兴怪们得意极了。',
    resTitle1: '差点意思',
    resSub1: '点亮了 {pct}%。严格来说，圣诞节勉强算开始了。',
    resTitle2: '功亏一篑',
    resSub2: '已经点亮 {pct}%！再多画一个圈就大功告成了！',
    resTitle3: '幽灵圣诞大圆满！',
    resSub3: '你点亮了 {planet} 的每一盏灯。你<i>就是</i>圣诞精神本尊！',
    resSpirit: '圣诞氛围',
    resLoops: '闭合光环数',
    resBiggest: '最大单圈',
    resWrapped: '打包扫兴怪',
    resLive: '活捉次数',
    resTime: '剩余时间',
    resScore: '总分',
    resNextNight: '第 {n} 夜 →',
    resRetry: '再闯一次',
    resShare: '复制战绩',
    resCopied: '已复制！',
    resCopyPrompt: '复制你的战绩：',
    resNewBest: '<b>新纪录！</b>',
    resBestVal: '最高分：<b>{score}</b>',
    resKeepBoth: '第 {n} 夜开局将携带 <b>+{len} 米</b>灯串与 <b>+{speed}%</b> 移速',
    resKeepLen: '第 {n} 夜开局将携带 <b>+{len} 米</b>灯串',
    resKeepSpeed: '第 {n} 夜开局将携带 <b>+{speed}%</b> 移速',
    resKeepNone: '获得至少 1 颗星即可把灯串与速度继承到下一夜',
    resUnlocked: '新解锁：<b>{items}</b>',
    shareLine: '👻🎄 幽灵圣诞夜 (Boo-mas) · {mode}第 {night} 夜 "{seed}"\n{pct}% 圣诞氛围 {stars} · {score} 分 · 打包 {wrapped} 只扫兴怪',
    shareDailyPrefix: '每日挑战 {date} · ',
    customTitle: '幽灵外观与彩灯',
    customSub: '选择小幽灵的皮肤和圣诞彩灯配色。',
    customSkins: '小幽灵伴侣皮肤',
    customPalettes: '节日彩灯配色方案',
    customDone: '完成',
    lockedPrefix: '未解锁：',
    recordsTitle: '每日挑战与战绩榜',
    recordsSub: '本地离线保存，无需联网。',
    recordsBestScore: '历史最高分',
    recordsDailyBest: '今日 ({date})',
    recordsFastest: '最快通关',
    recordsBestNight: '最高夜数',
    recordsHistoryHead: '近期与最佳记录',
    recordsEmpty: '暂无记录，快去点亮整颗雪球星球吧！',
    recordsClose: '关闭',
    recordsModeDaily: '每日',
    recordsModeClassic: '经典',
    recordsClearTime: '{sec}秒通关',
    qualityDroppedToast: '已自动调整画质为 <b>{tier}</b> 以保持流畅帧率。',
    biome_pines: '松林幽谷',
    biome_lakes: '冰封之湖',
    biome_peaks: '冰柱群峰',
    biome_sugar: '蜜糖原野',
    biome_dark: '漫漫长夜',
    weather_flurries: '微雪纷飞',
    weather_clear: '晴朗夜空',
    weather_snow: '鹅毛大雪',
    weather_blizzard: '狂风暴雪',
    weather_fog: '冻雾弥漫',
    weatherNote_flurries: '',
    weatherNote_clear: '天降礼物与增益更频繁',
    weatherNote_snow: '积雪很深，扫兴怪行动变慢',
    weatherNote_blizzard: '阵风会把你吹偏方向',
    weatherNote_fog: '能见度很低：多看雪景球地图',
  },
};

let currentLang = 'en';
try {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved === 'zh' || saved === 'en') currentLang = saved;
} catch (_) {
  currentLang = 'en';
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'zh' ? 'zh' : 'en';
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, currentLang);
  } catch (_) {
    /* ignore */
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('pageTitle');
  }
  return currentLang;
}

export function t(key, params = null, lang = currentLang) {
  const dict = I18N[lang] || I18N.en;
  let str = dict[key];
  if (str === undefined) str = I18N.en[key] !== undefined ? I18N.en[key] : key;
  if (params) {
    for (const k of Object.keys(params)) {
      str = str.replaceAll(`{${k}}`, String(params[k]));
    }
  }
  return str;
}

export function biomeName(key, lang = currentLang) {
  return t('biome_' + key, null, lang);
}

export function weatherName(key, lang = currentLang) {
  return t('weather_' + key, null, lang);
}

export function weatherNote(key, lang = currentLang) {
  return t('weatherNote_' + key, null, lang);
}

export function fmtNum(n) {
  return Math.round(n).toLocaleString('en-US');
}

/**
 * Safely render simple inline markup (`<b>`, `<i>`, `<kbd>`, `<small>`) into `el`
 * using only `createElement` / `createTextNode`, completely avoiding `innerHTML`.
 */
export function setRichText(el, input) {
  if (!el) return;
  const text = String(input ?? '');
  const nodes = [];
  const stack = [{ tag: null, children: nodes }];
  const re = /<(\/?)(b|i|kbd|small)>/gi;
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      stack[stack.length - 1].children.push(document.createTextNode(text.slice(last, m.index)));
    }
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (!closing) {
      const node = document.createElement(tag);
      stack[stack.length - 1].children.push(node);
      stack.push({ tag, node, children: null });
    } else if (stack.length > 1 && stack[stack.length - 1].tag === tag) {
      stack.pop();
    }
    last = re.lastIndex;
    if (stack[stack.length - 1].node) {
      const top = stack[stack.length - 1];
      if (!top.children) {
        top.children = {
          push: (child) => top.node.appendChild(child),
        };
      }
    }
  }
  if (last < text.length) {
    stack[stack.length - 1].children.push(document.createTextNode(text.slice(last)));
  }
  el.replaceChildren(...nodes);
}
