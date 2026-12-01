// Bilingual EN / 中文 localization module for Escape the Fable V2.
// Persists language preference safely in localStorage under 'escapefable.v2.lang'.

export const LANG_STORE = 'escapefable.v2.lang';
export const LANGS = ['en', 'zh'];

function safeReadLang() {
  try {
    if (typeof localStorage !== 'undefined') {
      const v = localStorage.getItem(LANG_STORE);
      if (v === 'en' || v === 'zh') return v;
    }
  } catch (e) { /* private mode or non-browser */ }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
      return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    }
  } catch (e) { /* ignore */ }
  return 'en';
}

let currentLang = safeReadLang();
const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  const next = lang === 'zh' ? 'zh' : 'en';
  if (next === currentLang) return currentLang;
  currentLang = next;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(LANG_STORE, next);
  } catch (e) { /* private mode */ }
  try {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    }
  } catch (e) { /* ignore */ }
  for (const fn of listeners) {
    try { fn(next); } catch (e) { /* ignore */ }
  }
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'en' ? 'zh' : 'en');
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const DICT = {
  en: {
    // App & Menu
    'app.title': 'Escape the Fable',
    'app.kicker': 'A mid-century escape room generator',
    'app.logo.pre': 'Escape ',
    'app.logo.mid': 'the',
    'app.logo.post': ' Fable',
    'app.lead': 'Keys, dials, word wheels and clever furniture. No screens, no batteries: every room is a little machine of logic, and every room is different.',
    'menu.surprise': 'Surprise me',
    'menu.setting': 'Setting',
    'menu.anySetting': 'Any setting',
    'menu.difficulty': 'Difficulty',
    'menu.diff.any': 'Any',
    'menu.diff.easy': 'Easy',
    'menu.diff.medium': 'Medium',
    'menu.diff.hard': 'Hard',
    'menu.roomNumber': 'Room number',
    'menu.randomPlaceholder': 'random',
    'menu.playRoom': 'Play this room',
    'menu.editor': 'Level workshop',
    'menu.load': 'Load a level file',
    'menu.soundOn': 'Sound: on',
    'menu.soundOff': 'Sound: off',
    'menu.langLabel': '中文 / EN',
    'menu.quality': 'Lighting',
    'menu.controls': 'First-person: WASD to walk, mouse to look, E or click to interact. Touch controls appear automatically on touchscreens.',
    'menu.badShare': 'That shared link could not be opened: {msg}',
    'menu.badLevel': 'This level has problems, so it opens in the workshop: {msg}',

    // Quality levels
    'quality.high': 'High (1024px)',
    'quality.balanced': 'Balanced (512px)',
    'quality.fast': 'Fast (60fps)',
    'quality.short.high': 'High',
    'quality.short.balanced': 'Balanced',
    'quality.short.fast': 'Fast',
    'quality.toast': 'Lighting quality: {label}',

    // Daily Challenge
    'daily.title': 'Daily Escape Room',
    'daily.play': 'Play Today’s Room',
    'daily.replay': 'Replay Today’s Room',
    'daily.streak': 'Streak: {n}d',
    'daily.best': 'Best: {time}',
    'daily.bestNone': 'Best: --:--',
    'daily.done': 'Cleared today ({time})',
    'daily.pending': 'Not cleared today',
    'daily.hudBadge': 'DAILY · {date}',
    'daily.newStreak': 'Daily Streak: {n} day(s)!',
    'daily.newBest': 'New Daily Personal Best!',

    // HUD
    'hud.locks': 'Locks opened {done}/{total}',
    'hud.notebook': 'Notebook (N)',
    'hud.inventory': 'Inventory (I)',
    'hud.hint': 'Hint (H)',
    'hud.menu': 'Menu',
    'hud.backWorkshop': 'Back to workshop',
    'hud.emptyPockets': 'Pockets empty',
    'hud.canJoin': 'Can be joined with the {name} (press I)',
    'hud.clickLookTitle': 'Click to look around',
    'hud.clickLookSub': 'WASD move · mouse look · E / click interact · N notebook · I inventory · H hint · Esc release mouse',
    'hud.pausedTitle': 'Game Paused',
    'hud.pausedSub': 'Tab hidden — timer and audio paused. Click to resume.',
    'hud.touchInteract': 'Interact',
    'hud.touchNotebook': 'Notes',
    'hud.touchInventory': 'Bag',
    'hud.touchHint': 'Hint',

    // Intro & Prompts & Interactions
    'intro.rule1': 'Look closely.',
    'intro.rule1b': 'Walk up to anything and press E or click to open, search or examine it.',
    'intro.rule2': 'Follow the symbols.',
    'intro.rule2b': 'Every lock carries a mark like ★ or ☽. A clue with the same mark belongs to that lock, and only that lock.',
    'intro.rule3': 'Nothing is a guess.',
    'intro.rule3b': 'Every code can be worked out from what is in the room. Your N notebook records each clue you find.',
    'intro.rule4': 'Stuck? H gives a gentle nudge first, and spells it out only if you keep asking.',
    'intro.begin': 'Begin',
    'prompt.parrot': 'Talk to the parrot',
    'prompt.inspectLock': 'Inspect the lock on the {name}',
    'prompt.open': 'Open the {name}',
    'prompt.search': 'Search the {name}',
    'prompt.examine': 'Examine the {name}',
    'prompt.look': 'Look at the {name}',
    'say.disturbedEmpty': 'The {name} has been moved, but nothing is hidden here.',
    'say.disturbedSearch': 'You search the {name}…',
    'say.openEmpty': 'The {name} is open and empty now.',
    'say.isEmpty': 'The {name} is empty.',
    'say.nothingElse': 'Nothing else here.',
    'say.nothingDust': '{verb}… nothing but dust.',
    'say.tooTiny': 'There is writing on the {name}, marked with a {sym}, but it is far too tiny to read. You need something to magnify it.',
    'say.needKey': 'Locked. The keyhole plate is stamped with a {sym}: you need the key with the same mark.',
    'say.needCrowbar': 'Nailed shut. You need something to pry it open.',
    'say.needScrewdriver': 'Four screws hold the grille. You need something to undo them.',
    'say.needJoin': 'You hold both broken halves, but they are no use apart. Join them in your inventory first (press I).',
    'say.keyTurned': 'The {sym} key turns with a clunk.',
    'say.toolUsed': 'The {name} does the job.',
    'say.joinReady': 'Two of the pieces in your pocket look as if they belong together. Press I.',
    'say.joined': 'The two halves click together: you now have the {name}.',
    'say.warmed': 'Brown writing creeps across the paper as it warms. The message is copied into your notebook (N).',
    'found.many': 'You found a few things',
    'found.one': 'You found something',
    'found.subBlank': 'It goes into your pocket (I). Why would anyone hide a blank sheet?',
    'found.subPhoto': 'The photograph is tucked into your notebook (N). Study it there.',
    'found.subLogic': 'Copied into your notebook (N), where you can work it out.',
    'found.subClue': 'Clues are copied into your notebook (N).',
    'found.subHalf': 'It goes into your pocket. It looks like half of something (I).',
    'found.subPocket': 'It goes into your pocket (I).',
    'found.take': 'Take it',
    'found.inside': 'Inside the {name}',
    'found.copied': 'Copied into your notebook (N).',
    'common.ok': 'OK',
    'common.close': 'Close',
    'common.thanks': 'Thanks',
    'common.keepPlaying': 'Keep playing',
    'common.leave': 'Leave',
    'quit.title': 'Leave this room?',
    'quit.sub': 'Your progress in this room will be lost.',

    // Blank sheet & Aids & Photo
    'blank.title': 'Blank sheet of paper',
    'blank.line': 'A sheet of paper with nothing on it. An odd thing to hide. It smells faintly of lemon.',
    'blank.verb': 'Warm it over a match',
    'blank.idle': 'There must be a way to make it give up its secret.',
    'matches.verb': 'Hold a match under the blank sheet',
    'matches.idle': 'Nothing to use it on yet.',
    'lens.idle': 'Used automatically when you examine tiny writing.',

    // Hints
    'hint.kicker': 'Hint · strength {lvl} of 3',
    'hint.more': 'Ask again for a stronger hint about the same step.',
    'hint.max': 'That is as plain as it gets.',
    'hint.done': 'You have done everything there is to do here.',
    'hint.combo1': 'Two things in your pockets belong together.',
    'hint.combo2': 'Open your inventory (I): something there is glowing.',
    'hint.combo3': 'In your inventory, use the {a} with the {b}.',

    // Win & Debrief (Split Timer & Hint Breakdown)
    'win.kicker': 'Escaped!',
    'win.stat.time': 'time',
    'win.stat.locks': 'locks opened',
    'win.stat.hints': 'hints used',
    'win.another': 'Another room',
    'win.copyShare': 'Copy share link',
    'win.copied': 'Link copied. Send it to a friend!',
    'debrief.splitsTitle': 'Per-Lock Split Timer',
    'debrief.lockCol': 'Lock',
    'debrief.splitCol': 'Split',
    'debrief.totalCol': 'Total',
    'debrief.hintsCol': 'Hints',
    'debrief.fastest': 'Fastest',
    'debrief.slowest': 'Slowest',
    'debrief.noLocks': 'No locks recorded.',
    'debrief.hintsTitle': 'Hint Breakdown',
    'debrief.noHints': 'Zero hints used — pure deduction!',
    'debrief.hint.lock': 'Lock & Clue Hints',
    'debrief.hint.combine': 'Inventory / Combine Hints',
    'debrief.hint.photo': 'Photograph Hints',
    'debrief.hint.discovery': 'Search & Observe Hints',
    'debrief.hint.merge': 'Merge Tray Hints',

    // Notebook & Tabs
    'nb.tab.clues': 'Clues',
    'nb.tab.items': 'Inventory',
    'nb.tab.locks': 'Locks',
    'nb.noClues': 'No clues yet. Search the furniture and examine anything unusual.',
    'nb.noItems': 'Your pockets are empty. Keys, tools and carved pieces you pick up appear here.',
    'nb.itemsIntro': 'Some finds only work together. When you hold two things that belong together, a glowing button lets you combine them.',
    'nb.noLocks': 'You have not inspected any locks yet. Walk up to one and press E.',
    'nb.cluesTitle': '{sym} clues',
    'nb.lockOpened': ' lock opened ✓',
    'nb.todo': ' something to work out',
    'nb.workedOut': ' worked out ✓',
    'nb.photoTitle': 'Old photograph',
    'nb.photoThen': 'The photograph (then)',
    'nb.photoNow': 'The room (now)',
    'nb.photoPrompt': 'Click what has changed, on either picture. Found {found} of {total}.',
    'nb.photoDone': 'Worked out: {names} disturbed since the photograph was taken. Worth a closer look in the room.',
    'nb.logicHelp': 'Every digit of the code is different. ● = right digit in the right place, ○ = right digit in the wrong place.',
    'nb.logicAnswer': 'My answer:',
    'nb.logicTest': 'Test it',
    'nb.logicInit': 'Set a guess and test it against the lines.',
    'nb.logicDistinct': 'Remember: every digit is different.',
    'nb.logicClash': 'Your guess clashes with the marked lines. If this were the code, they would have scored differently.',
    'nb.logicWorked': 'Worked out: {code} ✓',
    'nb.fits': '✓ fits',
    'nb.clashes': '✗ clashes',
    'nb.wordsHelp': 'Click a word to cross it out when a clue rules it out. {left} still standing.',
    'nb.tornWhole': 'Torn note, pieced together',
    'nb.tornHalves': 'Two halves of a torn note',
    'nb.tornJoin': 'Piece the halves together',
    'nb.halfWait': 'The other half is still out there somewhere.',
    'nb.shapeWait': 'Fits the merge tray carrying the same mark.',
    'nb.autoUse': 'Used automatically at the lock or obstacle it fits.',
    'nb.joinWith': 'Join with the {name}',
    'nb.lockOpenedTag': 'opened ✓',
    'nb.lockCluesCount': '{n} clue(s) in your notebook',
    'nb.lockNoClues': 'no clues yet',
    'nb.digitsCount': '{n} digits',

    // Lock UIs
    'lock.digits.title': 'Number padlock',
    'lock.digits.sub': 'Engraved with a {sym}. Clues carrying the same mark belong to this lock.',
    'lock.digits.msg': 'Set the wheels, then pull the shackle.',
    'lock.digits.btn': 'Pull the shackle',
    'lock.digits.wrong': 'The shackle holds firm. That is not the combination.',
    'lock.digits.keys': 'Type digits · arrow keys · Enter',

    'lock.dial.title': 'Safe dial',
    'lock.dial.sub': 'Marked with a {sym}. Three turns: right, left, right.',
    'lock.dial.msg': 'Turn right, then left, then right. Pull the handle to try.',
    'lock.dial.none': 'No turns yet',
    'lock.dial.rightTo': 'Right to {v}',
    'lock.dial.leftTo': 'Left to {v}',
    'lock.dial.leftBtn': '⟲ Left',
    'lock.dial.rightBtn': 'Right ⟳',
    'lock.dial.clear': 'Clear',
    'lock.dial.pull': 'Pull the handle',
    'lock.dial.cleared': 'You spin the dial to clear it. Start again.',
    'lock.dial.wrong': 'The handle will not move. The dial resets: enter all three turns again.',
    'lock.dial.keys': '← → turn (hold to spin) · Enter pull · Backspace clear',

    'lock.wheel.title': 'Word wheel',
    'lock.wheel.sub': 'Marked with a {sym}. Each letter tile can be used once.',
    'lock.wheel.msg': 'Pick letters to spell the password, then pull the lever.',
    'lock.wheel.jam': 'Wrong word. The mechanism has jammed for {s}s. Use the clues to rule words out.',
    'lock.wheel.undo': '⌫ Undo letter',
    'lock.wheel.pull': 'Pull the lever',
    'lock.wheel.keys': 'Click or type letters · Backspace · Enter',

    'lock.merge.title': 'Merge tray',
    'lock.merge.sub': 'Marked with a {sym}. Slide solids across the felt; identical solids fuse into the next one.',
    'lock.merge.locked': 'The tray is locked: {n} hollow(s) empty. Still to find: {list}.',
    'lock.merge.idle': 'Click a solid, then slide it with the arrows. Two identical solids fuse. Goal: a single {goal}.',
    'lock.merge.selected': '{tier} selected. Slide it with the arrow keys or buttons.',
    'lock.merge.solved': 'Click! The {goal} drops into place and the cabinet unlocks.',
    'lock.merge.stuck': 'No way to finish from here. Undo a few moves or reset the tray.',
    'lock.merge.hint': 'Hint: slide the highlighted {tier} {dir}. ({n} move(s) to go.)',
    'lock.merge.undo': 'Undo',
    'lock.merge.reset': 'Reset',
    'lock.merge.hintBtn': 'Hint',
    'lock.merge.keys': 'Click a solid · arrows / WASD slide · Tab next · Z undo · R reset',
    'dir.up': 'up',
    'dir.down': 'down',
    'dir.left': 'left',
    'dir.right': 'right',

    // Parrot UI
    'parrot.title': '{name} the parrot',
    'parrot.subSecret': 'A tag on the cage is stamped with a {sym}. This bird has been taught something.',
    'parrot.subChat': 'A talkative bird with bright, knowing eyes.',
    'parrot.sayHello': 'Say hello',
    'parrot.chat': 'Chat',
    'parrot.askSecret': 'Ask for its secret',
    'parrot.listen': '♪ Listen to the song',
    'parrot.keys': 'Bells: click or press 1 to 4 · L to listen',
    'parrot.greeting': 'Awk! Who goes there?',
    'parrot.statusDone': '{name} has already told you its secret.',
    'parrot.statusReady': 'The four bells in the cage are within reach.',
    'parrot.statusChat': '{name} seems happy just to chat.',
    'parrot.singing': '{name} sings {n} notes. Listen and watch the bells…',
    'parrot.yourTurn': 'Your turn: ring the bells in the same order.',
    'parrot.wrong': 'Not quite. Press Listen to hear the song again.',
    'parrot.longer': 'Right! The song gets one note longer.',
    'parrot.wantSing': '{name} wants you to ring back its song. Press Listen.',

    // Lock types
    'lockType.key': 'Key lock',
    'lockType.tool': 'Needs a tool',
    'lockType.digits': 'Number padlock',
    'lockType.dial': 'Safe dial',
    'lockType.wheel': 'Word wheel',
    'lockType.merge': 'Merge tray',

    // Workshop / Editor
    'ed.menu': '← Menu',
    'ed.roomName': 'Room name',
    'ed.setting': 'Setting',
    'ed.difficulty': 'Difficulty',
    'ed.width': 'Width m',
    'ed.depth': 'Depth m',
    'ed.generate': 'Generate',
    'ed.surprise': 'Surprise me',
    'ed.new': 'New',
    'ed.undo': 'Undo',
    'ed.import': 'Import JSON',
    'ed.export': 'Export JSON',
    'ed.copyLink': 'Copy share link',
    'ed.playtest': '▶ Playtest',
    'ed.tip': 'Click a piece on the left to add it · drag to move · R rotate · Del remove · Ctrl+Z undo',
  },
  zh: {
    // App & Menu
    'app.title': '逃离寓言之屋',
    'app.kicker': '复古中世纪现代派密室生成器',
    'app.logo.pre': '逃离',
    'app.logo.mid': '寓言',
    'app.logo.post': '之屋',
    'app.lead': '钥匙、密码盘、字母轮与机关家具。没有电子屏幕、无需电池：每一间房都是一台精密的逻辑机器，每一次游玩都独一无二。',
    'menu.surprise': '随机开始',
    'menu.setting': '场景主题',
    'menu.anySetting': '任意场景',
    'menu.difficulty': '难度',
    'menu.diff.any': '随机',
    'menu.diff.easy': '简单',
    'menu.diff.medium': '中等',
    'menu.diff.hard': '困难',
    'menu.roomNumber': '房间编号',
    'menu.randomPlaceholder': '随机',
    'menu.playRoom': '进入此房间',
    'menu.editor': '关卡工坊',
    'menu.load': '读取关卡文件',
    'menu.soundOn': '音效：开',
    'menu.soundOff': '音效：关',
    'menu.langLabel': 'EN / 中文',
    'menu.quality': '光影画质',
    'menu.controls': '第一人称：WASD 移动，鼠标环顾，E 或点击交互。触屏设备会自动启用虚拟摇杆与交互按钮。',
    'menu.badShare': '无法打开分享链接：{msg}',
    'menu.badLevel': '此关卡存在问题，已为你打开工坊进行修复：{msg}',

    // Quality levels
    'quality.high': '高画质 (1024px)',
    'quality.balanced': '均衡 (512px)',
    'quality.fast': '极速 (60fps)',
    'quality.short.high': '高',
    'quality.short.balanced': '均衡',
    'quality.short.fast': '极速',
    'quality.toast': '光影画质已切换：{label}',

    // Daily Challenge
    'daily.title': '每日密室挑战',
    'daily.play': '挑战今日密室',
    'daily.replay': '重玩今日密室',
    'daily.streak': '连胜：{n} 天',
    'daily.best': '最佳：{time}',
    'daily.bestNone': '最佳：--:--',
    'daily.done': '今日已通关 ({time})',
    'daily.pending': '今日尚未通关',
    'daily.hudBadge': '每日 · {date}',
    'daily.newStreak': '每日连胜：{n} 天！',
    'daily.newBest': '刷新每日最佳纪录！',

    // HUD
    'hud.locks': '已解开锁具 {done}/{total}',
    'hud.notebook': '笔记本 (N)',
    'hud.inventory': '随身物品 (I)',
    'hud.hint': '提示 (H)',
    'hud.menu': '主菜单',
    'hud.backWorkshop': '返回工坊',
    'hud.emptyPockets': '口袋空空',
    'hud.canJoin': '可与{name}组合（按 I 打开）',
    'hud.clickLookTitle': '点击画面环顾四周',
    'hud.clickLookSub': 'WASD 移动 · 鼠标视角 · E / 点击交互 · N 笔记本 · I 物品栏 · H 提示 · Esc 释放鼠标',
    'hud.pausedTitle': '游戏已暂停',
    'hud.pausedSub': '标签页已切换后台，计时与音效已自动暂停。点击画面继续。',
    'hud.touchInteract': '交互',
    'hud.touchNotebook': '笔记',
    'hud.touchInventory': '背包',
    'hud.touchHint': '提示',

    // Intro & Prompts & Interactions
    'intro.rule1': '仔细观察。',
    'intro.rule1b': '走近任何家具或摆件，按 E 或点击即可打开、翻找或查看。',
    'intro.rule2': '追随印记。',
    'intro.rule2b': '每把锁都刻有如 ★ 或 ☽ 的符号印记。带有相同印记的线索只对应这一把锁。',
    'intro.rule3': '绝不靠蒙。',
    'intro.rule3b': '所有密码都能从房间内的线索推导出来。按 N 打开笔记本随时查阅记录。',
    'intro.rule4': '卡关了？按 H 先获得温和提示，继续追问才会给出更明确的指引。',
    'intro.begin': '开始探索',
    'prompt.parrot': '与鹦鹉对话',
    'prompt.inspectLock': '检查{name}上的锁',
    'prompt.open': '打开{name}',
    'prompt.search': '搜查{name}',
    'prompt.examine': '查看{name}',
    'prompt.look': '观察{name}',
    'say.disturbedEmpty': '{name}似乎被挪动过，但里面什么也没有。',
    'say.disturbedSearch': '你仔细搜查了{name}……',
    'say.openEmpty': '{name}已经打开，里面空空如也。',
    'say.isEmpty': '{name}里面是空的。',
    'say.nothingElse': '这里没有别的东西了。',
    'say.nothingDust': '{verb}……只有灰尘。',
    'say.tooTiny': '{name}上有标记着{sym}的文字，但字迹实在太小了，需要放大工具才能看清。',
    'say.needKey': '已上锁。锁孔旁印着{sym}符号：你需要带有相同印记的钥匙。',
    'say.needCrowbar': '被钉死了。你需要撬棍之类的工具才能打开。',
    'say.needScrewdriver': '四颗螺丝牢牢固定着格栅。你需要螺丝刀才能卸下。',
    'say.needJoin': '你拿着断成两截的部件，但分开无法使用。请先在物品栏 (I) 中将它们组合起来。',
    'say.keyTurned': '{sym}钥匙咔哒一声转动了。',
    'say.toolUsed': '{name}派上了用场。',
    'say.joinReady': '口袋里有两样东西似乎可以拼在一起。按 I 打开物品栏。',
    'say.joined': '两半严丝合缝地扣在了一起：你获得了{name}。',
    'say.warmed': '纸张受热后浮现出棕色的字迹，内容已抄录进笔记本 (N)。',
    'found.many': '你找到了几样东西',
    'found.one': '你找到了东西',
    'found.subBlank': '已放入随身物品栏 (I)。为什么会有人藏起一张白纸？',
    'found.subPhoto': '老照片已夹进你的笔记本 (N)，去那里仔细对比吧。',
    'found.subLogic': '已抄录至笔记本 (N)，你可以在里面逐步推理。',
    'found.subClue': '线索已记录在笔记本 (N) 中。',
    'found.subHalf': '已放入物品栏。它看起来只是某件物品的一半 (I)。',
    'found.subPocket': '已收入随身物品栏 (I)。',
    'found.take': '收下',
    'found.inside': '在{name}里面',
    'found.copied': '已记录至笔记本 (N)。',
    'common.ok': '确定',
    'common.close': '关闭',
    'common.thanks': '知道了',
    'common.keepPlaying': '继续游戏',
    'common.leave': '离开',
    'quit.title': '要离开这间密室吗？',
    'quit.sub': '当前房间的探索进度将会丢失。',

    // Blank sheet & Aids & Photo
    'blank.title': '一张空白纸片',
    'blank.line': '一张看似空白的纸片，被人特意藏了起来，隐约闻得到一点柠檬味。',
    'blank.verb': '用火柴烘烤显字',
    'blank.idle': '一定有办法让它显出隐藏的秘密。',
    'matches.verb': '用火柴烘烤空白纸片',
    'matches.idle': '暂时还没有东西需要点亮。',
    'lens.idle': '查看微小字迹时会自动使用。',

    // Hints
    'hint.kicker': '提示 · 强度 {lvl} / 3',
    'hint.more': '再次按 H 可获得针对同一步骤的更进一步提示。',
    'hint.max': '这已经是最直接的提示了。',
    'hint.done': '这间密室里的事情你已经全部完成。',
    'hint.combo1': '你口袋里有两件物品可以组合在一起。',
    'hint.combo2': '打开物品栏 (I)：有物品正在发光提示可组合。',
    'hint.combo3': '在物品栏中，将{a}与{b}结合使用。',

    // Win & Debrief (Split Timer & Hint Breakdown)
    'win.kicker': '成功逃脱！',
    'win.stat.time': '总耗时',
    'win.stat.locks': '解开锁具',
    'win.stat.hints': '使用提示',
    'win.another': '再玩一局',
    'win.copyShare': '复制分享链接',
    'win.copied': '链接已复制，快发给朋友挑战吧！',
    'debrief.splitsTitle': '各锁分段计时明细',
    'debrief.lockCol': '锁具',
    'debrief.splitCol': '本段耗时',
    'debrief.totalCol': '累计耗时',
    'debrief.hintsCol': '提示',
    'debrief.fastest': '最快',
    'debrief.slowest': '最耗时',
    'debrief.noLocks': '暂无分段锁具记录。',
    'debrief.hintsTitle': '提示使用构成',
    'debrief.noHints': '零提示通关 — 纯粹的逻辑大师！',
    'debrief.hint.lock': '锁具与线索提示',
    'debrief.hint.combine': '物品组合提示',
    'debrief.hint.photo': '老照片找茬提示',
    'debrief.hint.discovery': '搜查与观察提示',
    'debrief.hint.merge': '合并托盘内部提示',

    // Notebook & Tabs
    'nb.tab.clues': '线索',
    'nb.tab.items': '物品栏',
    'nb.tab.locks': '锁具记录',
    'nb.noClues': '还没有发现线索。多搜查家具并检查异常物件。',
    'nb.noItems': '口袋空空如也。你拾取的钥匙、工具与木雕块都会放在这里。',
    'nb.itemsIntro': '部分物品需要组合才能生效。当你同时持有相配的两件物品时，会出现高亮按钮让你合并它们。',
    'nb.noLocks': '你还没有查看过任何锁具。走近带锁的家具按 E 检查。',
    'nb.cluesTitle': '{sym} 线索',
    'nb.lockOpened': ' 已解锁 ✓',
    'nb.todo': ' 待推理',
    'nb.workedOut': ' 已破解 ✓',
    'nb.photoTitle': '老照片对比',
    'nb.photoThen': '老照片（从前）',
    'nb.photoNow': '房间现状（现在）',
    'nb.photoPrompt': '在任意一张照片上点击发生变化的位置。已找出 {found} / {total} 处。',
    'nb.photoDone': '已查明：{names}自拍照后被移动过，值得去房间里仔细翻找！',
    'nb.logicHelp': '密码的每一位数字互不相同。● = 数字和位置都正确，○ = 数字正确但位置不对。',
    'nb.logicAnswer': '我的答案：',
    'nb.logicTest': '验证',
    'nb.logicInit': '调整数字后点击验证，对照线索检验。',
    'nb.logicDistinct': '提示：密码的每一位数字都互不相同。',
    'nb.logicClash': '你的猜测与标红的线索存在冲突。如果密码是它，线索的评分就不会是那样。',
    'nb.logicWorked': '已推导得出：{code} ✓',
    'nb.fits': '✓ 符合',
    'nb.clashes': '✗ 冲突',
    'nb.wordsHelp': '点击单词可划掉已被线索排除的词。当前剩余 {left} 个候选词。',
    'nb.tornWhole': '拼合后的完整纸条',
    'nb.tornHalves': '撕成两半的纸条',
    'nb.tornJoin': '拼合两半纸条',
    'nb.halfWait': '另一半还藏在房间某处。',
    'nb.shapeWait': '可放入带有相同印记的合并托盘。',
    'nb.autoUse': '走到对应的锁具或障碍物前会自动使用。',
    'nb.joinWith': '与{name}组合',
    'nb.lockOpenedTag': '已解锁 ✓',
    'nb.lockCluesCount': '笔记本中有 {n} 条相关线索',
    'nb.lockNoClues': '暂无线索',
    'nb.digitsCount': '{n} 位数字',

    // Lock UIs
    'lock.digits.title': '数字密码锁',
    'lock.digits.sub': '锁身刻有{sym}印记。带有相同印记的线索都指向这把锁。',
    'lock.digits.msg': '拨动数字轮后，拉动锁梁试试。',
    'lock.digits.btn': '拉动锁梁',
    'lock.digits.wrong': '锁梁纹丝不动，密码不对。',
    'lock.digits.keys': '直接键入数字 · 方向键切换 · Enter 开锁',

    'lock.dial.title': '保险箱转盘',
    'lock.dial.sub': '印有{sym}符号。需要三步旋转：右转、左转、右转。',
    'lock.dial.msg': '依次向右、向左、向右旋转刻度，然后拉动手柄。',
    'lock.dial.none': '尚未转动',
    'lock.dial.rightTo': '右转至 {v}',
    'lock.dial.leftTo': '左转至 {v}',
    'lock.dial.leftBtn': '⟲ 左转',
    'lock.dial.rightBtn': '右转 ⟳',
    'lock.dial.clear': '清零复位',
    'lock.dial.pull': '拉动手柄',
    'lock.dial.cleared': '你转动转盘清零了记录，请重新开始。',
    'lock.dial.wrong': '手柄卡住了，转盘已自动复位：请重新输入全部三组转向。',
    'lock.dial.keys': '← → 旋转（按住连转） · Enter 尝试 · Backspace 复位',

    'lock.wheel.title': '字母密码轮',
    'lock.wheel.sub': '印有{sym}符号。每个字母片只能使用一次。',
    'lock.wheel.msg': '依次选择字母拼出正确口令，然后拉下拉杆。',
    'lock.wheel.jam': '口令错误，机械已卡死 {s} 秒。请参考线索排除错误单词。',
    'lock.wheel.undo': '⌫ 退回字母',
    'lock.wheel.pull': '拉下拉杆',
    'lock.wheel.keys': '点击或键入字母 · Backspace 退格 · Enter 提交',

    'lock.merge.title': '几何合并托盘',
    'lock.merge.sub': '印有{sym}符号。在绒布上滑动多面体，相同的两个几何体会融合成下一阶形态。',
    'lock.merge.locked': '托盘尚未集齐：还空着 {n} 个凹槽。仍需寻找：{list}。',
    'lock.merge.idle': '点击选中一个几何体，用方向键滑动。相同几何体相撞融合，目标：合出单个{goal}。',
    'lock.merge.selected': '已选中{tier}。使用方向键或按钮滑动。',
    'lock.merge.solved': '咔嗒！{goal}落入底座，柜门解锁了。',
    'lock.merge.stuck': '当前局面无解。请撤销几步或重置托盘。',
    'lock.merge.hint': '提示：将高亮的{tier}向{dir}滑动。（还需 {n} 步）',
    'lock.merge.undo': '撤销',
    'lock.merge.reset': '重置',
    'lock.merge.hintBtn': '提示',
    'lock.merge.keys': '点击几何体 · 方向键/WASD 滑动 · Tab 切换 · Z 撤销 · R 重置',
    'dir.up': '上',
    'dir.down': '下',
    'dir.left': '左',
    'dir.right': '右',

    // Parrot UI
    'parrot.title': '鹦鹉 {name}',
    'parrot.subSecret': '鸟笼标签印着{sym}。这只鹦鹉被教会了一个秘密。',
    'parrot.subChat': '一只眼神机灵、爱唠叨的鹦鹉。',
    'parrot.sayHello': '打招呼',
    'parrot.chat': '闲聊',
    'parrot.askSecret': '打听秘密',
    'parrot.listen': '♪ 倾听旋律',
    'parrot.keys': '铜铃：点击或按数字键 1–4 · L 倾听旋律',
    'parrot.greeting': '嘎！来者何人？',
    'parrot.statusDone': '{name}已经把秘密告诉你了。',
    'parrot.statusReady': '笼子里的四只小铜铃触手可及。',
    'parrot.statusChat': '{name}似乎只是想和你聊聊天。',
    'parrot.singing': '{name}唱出了 {n} 个音符，请留心观察铜铃闪烁……',
    'parrot.yourTurn': '轮到你了：按相同顺序敲响铜铃。',
    'parrot.wrong': '不对哦，按“倾听旋律”再听一遍。',
    'parrot.longer': '答对了！下一轮旋律会多一个音符。',
    'parrot.wantSing': '{name}想让你先跟着唱一遍它的旋律，请按“倾听旋律”。',

    // Lock types
    'lockType.key': '钥匙锁',
    'lockType.tool': '需要工具',
    'lockType.digits': '数字密码锁',
    'lockType.dial': '保险箱转盘',
    'lockType.wheel': '字母密码轮',
    'lockType.merge': '几何合并托盘',

    // Workshop / Editor
    'ed.menu': '← 返回菜单',
    'ed.roomName': '房间名称',
    'ed.setting': '场景主题',
    'ed.difficulty': '难度',
    'ed.width': '宽度(m)',
    'ed.depth': '深度(m)',
    'ed.generate': '生成房间',
    'ed.surprise': '随机生成',
    'ed.new': '新建空白',
    'ed.undo': '撤销',
    'ed.import': '导入 JSON',
    'ed.export': '导出 JSON',
    'ed.copyLink': '复制分享链接',
    'ed.playtest': '▶ 试玩测试',
    'ed.tip': '点击左侧家具添加到地图 · 拖拽移动 · R 旋转 · Del 删除 · Ctrl+Z 撤销',
  },
};

export function t(key, vars = null) {
  const table = DICT[currentLang] || DICT.en;
  let str = table[key] !== undefined ? table[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
  if (vars) {
    for (const k in vars) {
      str = str.replaceAll(`{${k}}`, String(vars[k]));
    }
  }
  return str;
}

export const SYMBOL_ZH = {
  star: '星辰', moon: '新月', heart: '红心', diamond: '菱形',
  triangle: '三角', cross: '十字', ring: '圆环', hex: '六边形',
};

export const TIER_ZH = [null, '圆锥体', '三棱柱', '八面体', '十二面体', '二十面体', '球体'];
export const TOOL_ZH = { crowbar: '撬棍', screwdriver: '螺丝刀' };

export const THEME_ZH = {
  detective: {
    name: '私家侦探事务所',
    tagline: '雨滴敲打玻璃，一桩悬而未决的旧案。',
    intro: '你来到私家侦探的办公室寻求答案。门在身后咔哒一声反锁了，侦探却不见踪影。离开这里所需的一切，都藏在这间屋子里。',
    outro: '门锁应声弹开。你步入潮湿而霓虹闪烁的夜色中，案件就此告结。',
    parrotName: '马洛',
    parrotLines: ['嘎！谁也没看见！', '跟着钱走！跟着钱走！', '嘎！是管家干的！', '马洛想要饼干，还想要位律师。'],
  },
  study: {
    name: '教授的书房',
    tagline: '烟斗余香、泛黄纸页，与最后一道谜题。',
    intro: '老教授总说，最宝贵的课程往往深锁其中。今晚书房的门自己锁上了，他留下了一连串线索，想看看你平时有没有认真听讲。',
    outro: '书房大门敞开。在某个角落，老教授或许正欣慰地微笑着。',
    parrotName: '苏格拉底',
    parrotLines: ['嘎！请注明文献出处！', '我叫，故我在！', '嘎！又迟到了！又迟到了！', '苏格拉底只知道自己一无所知。嘎！'],
  },
  radio: {
    name: 'WFBL 广播电台',
    tagline: '午夜静默的电波。',
    intro: '“正在播出”指示灯在一小时前熄灭，夜班工程师也不知去向，把播音室大门反锁了。节目必须继续，但你得先想办法出去。',
    outro: '门栓滑开。走廊尽头的发射机再次发出低沉的嗡鸣。',
    parrotName: '马可尼',
    parrotLines: ['嘎！下面插播一条赞助商广告！', '试音！喂喂！一二三！', '嘎！信号中断！信号中断！', '敬请锁定本台！敬请锁定！'],
  },
  lab: {
    name: '第七原子能实验室',
    tagline: '仅限授权人员进入。',
    intro: '他们说是演习，但七号实验室的防爆门却把你封在了里面，内部通话也一片死寂。这里的科学家只信任严密的逻辑，请善用它。',
    outro: '气密锁嘶嘶打开。外面的日光从未如此令人欣喜。',
    parrotName: '盖革',
    parrotLines: ['嘎！咔嗒咔嗒咔嗒！', '别舔实验样本！嘎！', '嘎！记得戴上护目镜！', '半衰期！半衰期！'],
  },
  liner: {
    name: '寓言号邮轮 12 号舱',
    tagline: '驶离南安普顿的第三天。',
    intro: '你在引擎低沉的轰鸣声中醒来，发现客舱门怎么也推不开。也许是事务长开的玩笑？上一位乘客走得仓促，屋里留下了不少东西。',
    outro: '舱门推开，扑面而来的是咸湿的海风与大西洋宽广的晨光。',
    parrotName: '水手长',
    parrotLines: ['嘎！八里亚尔金币！', '全员上甲板！全员集合！', '嘎！有人落水啦！', '水手长想吃饼干，要干脆的那种。'],
  },
};

export const PROP_ZH = {
  door: { name: '逃生大门', desc: '唯一的出口。' },
  window: { name: '窗户', desc: '被油漆封死了，窗外的世界仍在运转。' },
  desk: { name: '书桌', desc: '一张结实的书桌，带有一个深抽屉。' },
  filing_cabinet: { name: '文件柜', desc: '铁皮文件柜。' },
  safe: { name: '保险箱', desc: '一台厚重的钢制保险箱。' },
  trunk: { name: '旅行箱', desc: '风尘仆仆的硬壳旅行箱。' },
  crate: { name: '钉死的木箱', desc: '被铁钉封死的木箱。' },
  wardrobe: { name: '衣柜', desc: '高大的木质衣柜。' },
  locker: { name: '储物柜', desc: '金属储物柜。' },
  curio: { name: '奇珍展示柜', desc: '底座上摆着机关解谜盒的陈列柜。' },
  wall_cabinet: { name: '壁柜', desc: '固定在墙上的小吊柜。' },
  vent: { name: '通风口格栅', desc: '由四颗螺丝固定的通风口铁网。' },
  lockbox: { name: '密码铁盒', desc: '一只小巧的金属钱箱。' },
  rug: { name: '地毯', hide: '掀开地毯看看', desc: '一块带有几何花纹的地毯。' },
  round_rug: { name: '圆形地毯', hide: '掀开圆地毯看看', desc: '图案鲜明的圆形地毯。' },
  painting: { name: '挂画', hide: '看看画框后面', desc: '一幅镶框油画。' },
  plant: { name: '盆栽绿植', hide: '翻找花盆泥土', desc: '一盆枝叶茂盛的绿植。' },
  armchair: { name: '单人沙发', hide: '摸摸坐垫底下', desc: '舒适的复古扶手椅。' },
  sofa: { name: '长沙发', hide: '翻找沙发缝隙', desc: '一张低矮的长沙发。' },
  bed: { name: '船舱卧铺', hide: '看看枕头底下', desc: '铺得整整齐齐的卧铺。' },
  coat_rack: { name: '衣帽架', hide: '搜查大衣口袋', desc: '上面挂着大衣与礼帽。' },
  waste_bin: { name: '废纸篓', hide: '翻翻废纸篓', desc: '装满揉皱废纸的纸篓。' },
  floor_globe: { name: '落地地球仪', hide: '打开地球仪', desc: '落地式地球仪，赤道处有一道接缝。' },
  gramophone: { name: '留声机', hide: '掀起唱片看看', desc: '配有黄铜喇叭口的留声机。' },
  blackboard: { name: '黑板', desc: '沾满粉笔灰的黑板。' },
  noticeboard: { name: '软木公告板', desc: '钉着便条的软木公告板。' },
  typewriter: { name: '打字机', desc: '卷筒里还夹着纸张的打字机。' },
  ledger: { name: '摊开的账簿', desc: '一本翻开平放的账簿。' },
  wall_clock: { name: '挂钟', desc: '墙上的挂钟，指针已经停了。' },
  grandfather_clock: { name: '落地大座钟', desc: '老式落地钟，钟摆静止不动。' },
  bookshelf: { name: '书架', desc: '摆满常翻书籍的书架。' },
  radio: { name: '台式收音机', desc: '电子管收音机，发出微弱电流声。' },
  radio_console: { name: '落地收音机柜', desc: '落地式调频控制台。' },
  parrot: { name: '鹦鹉', desc: '黄铜鸟笼里站着一只鹦鹉。' },
  side_table: { name: '边桌', desc: '一张小茶几。' },
  lab_bench: { name: '实验台', desc: '台面擦拭干净的实验长桌。' },
  chair: { name: '椅子', desc: '普通的木椅。' },
  stool: { name: '圆凳', desc: '三脚木凳。' },
  floor_lamp: { name: '落地灯', desc: '散发着温暖光晕的落地灯。' },
  mic_stand: { name: '立式麦克风', desc: '演播室麦克风，指示灯熄灭着。' },
  wall_art: { name: '现代版画', desc: '构图与色彩都十分前卫的现代画作。' },
  wall_relief: { name: '墙面浮雕', desc: '圆盘与线条组成的雕塑浮雕，品味不凡。' },
  calendar: { name: '挂历', desc: '墙上的日历。' },
  desk_lamp: { name: '台灯', desc: '经典银行家台灯。' },
  telephone: { name: '拨盘电话', desc: '老式转盘电话，已经没有忙音。' },
  desk_globe: { name: '桌面地球仪', desc: '小巧的地球仪摆件。' },
  microscope: { name: '显微镜', desc: '黄铜制实验显微镜。' },
  flasks: { name: '实验玻璃器皿', desc: '烧瓶与烧杯，还是别乱碰为好。' },
  microphone: { name: '桌面麦克风', desc: '铝带式麦克风。' },
};

export function locSymbolName(symId) {
  if (!symId) return '';
  if (currentLang === 'zh' && SYMBOL_ZH[symId]) return SYMBOL_ZH[symId];
  return symId[0].toUpperCase() + symId.slice(1);
}

export function locTierName(tier, fallback) {
  if (currentLang === 'zh' && TIER_ZH[tier]) return TIER_ZH[tier];
  return fallback || '';
}

export function locToolName(toolId, fallback) {
  if (currentLang === 'zh' && TOOL_ZH[toolId]) return TOOL_ZH[toolId];
  return fallback || toolId;
}

export function locPropName(type, fallback) {
  if (currentLang === 'zh' && PROP_ZH[type]) return PROP_ZH[type].name;
  return fallback;
}

export function locPropDesc(type, fallback) {
  if (currentLang === 'zh' && PROP_ZH[type] && PROP_ZH[type].desc) return PROP_ZH[type].desc;
  return fallback;
}

export function locPropHide(type, fallback) {
  if (currentLang === 'zh' && PROP_ZH[type] && PROP_ZH[type].hide) return PROP_ZH[type].hide;
  return fallback;
}

export function locTheme(themeObj) {
  if (!themeObj) return themeObj;
  if (currentLang !== 'zh') return themeObj;
  const zh = THEME_ZH[themeObj.id];
  if (!zh) return themeObj;
  return {
    ...themeObj,
    name: zh.name,
    tagline: zh.tagline,
    intro: zh.intro,
    outro: zh.outro,
    parrot: { name: zh.parrotName, lines: zh.parrotLines },
  };
}
