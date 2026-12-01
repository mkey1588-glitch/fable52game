// Bilingual localization (EN / 中文) for menus, HUD, combat hints, challenge modes, trial modifiers, bosses, and subtitles.
export const LANGS = ['en', 'zh'];

export const DICT = {
  en: {
    // Loading
    loadingAssets: 'Loading cathedral…',
    loadingShaders: 'Warming shaders…',
    loadingReady: 'Ready',

    // Title & Navigation
    begin: 'Begin',
    bossTrial: 'Boss Trial',
    options: 'Options',
    resume: 'Resume',
    restart: 'Start the fight again',
    toTitle: 'Return to the title',
    paused: 'Paused',
    back: 'Back',
    thanks: 'Thank you for playing.',
    langButton: 'Language: EN / 中文',
    langName: 'English',
    langNameAlt: '中文',

    // Chapters / Bosses
    chapter_choir_place: 'The Drowned Choir',
    chapter_briar_place: 'The Briar Cloister',
    boss_choir: 'Ondine, Cantor of the Drowned Choir',
    boss_briar: 'The Briar King',

    // Confirmations
    askRestart: 'Start the fight again?',
    askRestartYes: 'Start again',
    askTitle: 'Return to the title?',
    askTitleYes: 'Return to the title',
    askNote: 'This fight will be lost.',
    askNo: 'Keep fighting',

    // Devices & Legends
    keys: 'Keyboard and mouse',
    pad: 'Gamepad',
    or: 'or',
    touch: 'On the screen',
    choose: 'Choose',
    adjust: 'Adjust',
    select: 'Select',
    goBack: 'Back',
    controlsTitle: 'Controls',

    // Controls
    ctl_move: 'Move',
    ctl_look: 'Turn the camera',
    ctl_lock: 'Lock on, and off',
    ctl_attack: 'Light attack',
    ctl_heavy: 'Heavy attack; hold to charge',
    ctl_block: 'Block; hold (tap to parry)',
    ctl_roll: 'Roll; hold to sprint',
    ctl_jump: 'Jump',
    ctl_heal: 'Drink from a flask',
    ctl_pause: 'Pause',

    leg_move: 'Move',
    leg_look: 'Look',
    leg_attack: 'Attack',
    leg_block: 'Block / Parry',
    leg_roll: 'Roll',
    leg_jump: 'Jump',
    leg_lock: 'Lock on',
    leg_heal: 'Flask',

    touch_move: 'Move',
    touch_pause: 'Pause',
    touch_thumbs: 'Left thumb moves. Right thumb turns the camera.',
    touch_turn: 'Turn the screen on its side',
    touch_turnNote: 'Evensong is played in landscape.',
    touch_how_move: 'left thumb',
    touch_how_look: 'right thumb',
    touch_attack: 'Attack',
    touch_roll: 'Roll',
    touch_roll_note: 'hold to sprint',
    touch_block: 'Block',
    touch_block_note: 'tap to parry',
    touch_heavy: 'Heavy',
    touch_heavy_note: 'hold to charge',
    touch_jump: 'Jump',
    touch_heal: 'Flask',
    touch_lock: 'Lock on',

    // Options
    opt_music: 'Music',
    opt_sfx: 'Effects',
    opt_voice: 'Voice',
    opt_sensitivity: 'Camera sensitivity',
    opt_invertY: 'Invert camera up and down',
    opt_quality: 'Picture quality',
    opt_reducedMotion: 'Reduced motion',
    opt_challengeMode: 'Challenge mode',
    opt_lang: 'Language',
    opt_off: 'Off',
    opt_on: 'On',
    q_low: 'Low',
    q_medium: 'Medium',
    q_high: 'High',
    q_ultra: 'Ultra',

    // Challenge Modes
    mode_pilgrim: 'Pilgrim (Rescue)',
    mode_hardcore: 'Hardcore (Classic Death Reset)',
    mode_pilgrim_short: 'Pilgrim',
    mode_hardcore_short: 'Hardcore',

    // Skip & Prompts & Banners
    skipTouch: 'Hold to skip',
    skipHoldPrefix: 'Hold ',
    skipHoldSuffix: ' to skip',
    promptLock: '{lock} Lock on',
    bannerDeath: 'You Died',
    bannerHardcoreReset: 'Resetting Duel…',
    parryPop: 'Parry',
    parryPracticeHint: '2× Parry Window Active',

    // Boss Trial / Modifiers
    trialTitle: 'Boss Trial & Modifiers',
    trialSubtitle: 'Customize duel rules and launch directly into battle.',
    trialPreset: 'Trial preset',
    preset_standard: 'Standard Duel',
    preset_parry_practice: 'Parry Practice (2× Window)',
    preset_no_rescue: 'No-Rescue Duel',
    preset_accelerated: 'Accelerated Aggression',
    preset_ascetic: 'Ascetic Gauntlet',
    mod_doubleParry: 'Double Parry Window (0.44s)',
    mod_noRescue: 'No-Rescue Duel (Classic Reset)',
    mod_acceleratedAggression: 'Accelerated Aggression',
    trialBegin: 'Begin Trial',
    trialReset: 'Reset Modifiers',

    // Post-Battle Telemetry Debrief
    debriefTitle: 'Duel Debrief',
    debriefRank: 'Rank',
    debriefClearTime: 'Clear time',
    debriefHitsTaken: 'Hits taken',
    debriefParries: 'Parries landed',
    debriefRescues: 'Rescues used',
    debriefMode: 'Challenge',
    debriefModifiers: 'Modifiers',
    debriefBest: 'Personal best',
    debriefNewBest: 'New Best!',
    debriefNone: 'None',
    debriefAgain: 'Fight again',
    debriefTrial: 'Boss Trial',

    // Narrative Subtitles
    sub_cantor_intro: 'Put out your light, pilgrim. The choir is sleeping.',
    sub_cantor_phase: 'Then you will sing with them.',
    sub_cantor_end: 'Let them wake.',
    sub_voice_save: 'i need to save you too?',
    sub_voice_fries: 'what a waste of fries',
    sub_king_intro: 'Kings are buried here, pilgrim. Lie down among them.',
    sub_king_phase: 'Then bleed. The roses are thirsty.',
    sub_king_end: 'It lets go of me... at last.',
  },
  zh: {
    // Loading
    loadingAssets: '正在加载圣堂资源…',
    loadingShaders: '正在预热着色器…',
    loadingReady: '准备就绪',

    // Title & Navigation
    begin: '开始决斗',
    bossTrial: '首领试炼',
    options: '游戏设置',
    resume: '继续战斗',
    restart: '重新开始战斗',
    toTitle: '返回主菜单',
    paused: '已暂停',
    back: '返回',
    thanks: '感谢游玩《暮歌 Evensong》。',
    langButton: '语言 / Language: 中文',
    langName: 'English',
    langNameAlt: '中文',

    // Chapters / Bosses
    chapter_choir_place: '溺亡圣咏团',
    chapter_briar_place: '荆棘回廊',
    boss_choir: '奥丁娜 · 溺亡圣咏团领唱',
    boss_briar: '荆棘之王',

    // Confirmations
    askRestart: '确定重新开始战斗？',
    askRestartYes: '重新开始',
    askTitle: '确定返回主菜单？',
    askTitleYes: '返回主菜单',
    askNote: '当前战斗进度将会丢失。',
    askNo: '继续战斗',

    // Devices & Legends
    keys: '键鼠',
    pad: '手柄',
    or: '或',
    touch: '触屏',
    choose: '选择',
    adjust: '调整',
    select: '确认',
    goBack: '返回',
    controlsTitle: '操作指南',

    // Controls
    ctl_move: '移动',
    ctl_look: '转动视角',
    ctl_lock: '锁定 / 解除锁定',
    ctl_attack: '轻攻击',
    ctl_heavy: '重攻击（长按蓄力）',
    ctl_block: '举盾格挡（瞬防可弹反）',
    ctl_roll: '翻滚（长按冲刺）',
    ctl_jump: '跳跃',
    ctl_heal: '饮用圣瓶回复',
    ctl_pause: '暂停菜单',

    leg_move: '移动',
    leg_look: '视角',
    leg_attack: '攻击',
    leg_block: '格挡/弹反',
    leg_roll: '翻滚',
    leg_jump: '跳跃',
    leg_lock: '锁定',
    leg_heal: '圣瓶',

    touch_move: '移动',
    touch_pause: '暂停',
    touch_thumbs: '左拇指控制移动，右拇指滑动转动视角。',
    touch_turn: '请将屏幕横置',
    touch_turnNote: '《暮歌》需在横屏模式下体验。',
    touch_how_move: '左拇指',
    touch_how_look: '右拇指',
    touch_attack: '轻击',
    touch_roll: '翻滚',
    touch_roll_note: '长按冲刺',
    touch_block: '格挡',
    touch_block_note: '瞬按弹反',
    touch_heavy: '重击',
    touch_heavy_note: '长按蓄力',
    touch_jump: '跳跃',
    touch_heal: '圣瓶',
    touch_lock: '锁定',

    // Options
    opt_music: '音乐音量',
    opt_sfx: '音效音量',
    opt_voice: '人声音量',
    opt_sensitivity: '视角灵敏度',
    opt_invertY: '反转上下视角',
    opt_quality: '画面品质',
    opt_reducedMotion: '减弱动态效果',
    opt_challengeMode: '挑战模式',
    opt_lang: '界面与字幕语言',
    opt_off: '关',
    opt_on: '开',
    q_low: '低',
    q_medium: '中',
    q_high: '高',
    q_ultra: '极高',

    // Challenge Modes
    mode_pilgrim: '朝圣者（救援）',
    mode_hardcore: '硬核（经典死亡重置）',
    mode_pilgrim_short: '朝圣者',
    mode_hardcore_short: '硬核',

    // Skip & Prompts & Banners
    skipTouch: '长按跳过',
    skipHoldPrefix: '长按 ',
    skipHoldSuffix: ' 跳过',
    promptLock: '{lock} 锁定目标',
    bannerDeath: '你已陨落',
    bannerHardcoreReset: '正在重置决斗…',
    parryPop: '弹反成功',
    parryPracticeHint: '双倍弹反窗已开启',

    // Boss Trial / Modifiers
    trialTitle: '首领试炼与词缀',
    trialSubtitle: '自由组合试炼规则，跳过过场直面首领。',
    trialPreset: '试炼预设',
    preset_standard: '标准对决',
    preset_parry_practice: '弹反练习（双倍判定窗）',
    preset_no_rescue: '无救援死斗',
    preset_accelerated: '狂暴加速试炼',
    preset_ascetic: '苦行终极试炼',
    mod_doubleParry: '双倍弹反判定窗 (0.44秒)',
    mod_noRescue: '无救援死斗（经典死亡重置）',
    mod_acceleratedAggression: '首领狂暴加速（高频攻势）',
    trialBegin: '开启试炼',
    trialReset: '重置词缀',

    // Post-Battle Telemetry Debrief
    debriefTitle: '战后评定结算',
    debriefRank: '战绩评级',
    debriefClearTime: '通关用时',
    debriefHitsTaken: '受击次数',
    debriefParries: '成功弹反',
    debriefRescues: '救援次数',
    debriefMode: '挑战模式',
    debriefModifiers: '试炼词缀',
    debriefBest: '历史最佳',
    debriefNewBest: '刷新纪录！',
    debriefNone: '无',
    debriefAgain: '再战一次',
    debriefTrial: '首领试炼',

    // Narrative Subtitles
    sub_cantor_intro: '熄灭你的微光吧，朝圣者。圣咏团仍在沉睡。',
    sub_cantor_phase: '既如此，你便随他们一同咏唱吧。',
    sub_cantor_end: '让他们苏醒吧。',
    sub_voice_save: '连你也要我来救吗？',
    sub_voice_fries: '真是糟蹋了这盒薯条',
    sub_king_intro: '列王长眠于此，朝圣者。躺入他们之中吧。',
    sub_king_phase: '那就流血吧。玫瑰正饥渴难耐。',
    sub_king_end: '它终于……放开我了。',
  },
};

export function normalizeLang(lang) {
  return lang === 'zh' ? 'zh' : 'en';
}

export function t(lang, key) {
  const l = normalizeLang(lang);
  const table = DICT[l] || DICT.en;
  return table[key] !== undefined ? table[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
}

export function chapterPlace(lang, id, fallback) {
  const key = id === 'briar' ? 'chapter_briar_place' : id === 'choir' ? 'chapter_choir_place' : null;
  return key ? t(lang, key) : (fallback || id);
}

export function bossDisplayName(lang, chapterId, fallback) {
  if (chapterId === 'briar' || /briar king/i.test(fallback || '')) return t(lang, 'boss_briar');
  if (chapterId === 'choir' || /ondine|cantor/i.test(fallback || '')) return t(lang, 'boss_choir');
  return fallback || t(lang, 'boss_choir');
}

export function subtitleText(lang, voiceKey, fallback) {
  const key = 'sub_' + voiceKey;
  const table = DICT[normalizeLang(lang)] || DICT.en;
  return table[key] !== undefined ? table[key] : (fallback || '');
}
