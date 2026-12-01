/* 书架登记：一本书一段。加一本书 = 在 data/<目录>/ 放 chXX.js（+ voice.js）+ 在这里登记一段，不改任何程序。
   字段（* 必填）：
   id*          只能小写字母/数字/下划线，≤24 位（进存档键、统计事件、素材目录名）
   dir          数据目录 data/<dir>/，默认等于 id（自测用的 _demo 书靠它指到 data/_demo/）
   nameEn* nameZh*   书名（改名只改这里）
   blurb*       书架上的一句简介
   tagline      书页上的钩子句（没有就用 blurb）
   tags         标签，如 ["原创"]、["改编自真实案件"]
   difficulty   难度说明（书架卡片和书页都显示）
   cover        封面图路径（有图再写，如 "assets/song/cover.jpg"；没写或加载失败就用 theme 画一张纯 CSS 封面）
   theme        {from, to, accent, motif}：CSS 封面和书页的底色；motif = moon / plane
   ready        已做好能玩的关（必须是 chapters 的前缀；没写 = chapters 全部）。chapters 里 ready 之外的关在书页显示「制作中」（不可点、不加载），过完最后一个 ready 关的结算页说「第 N 关制作中」
   status*      open（能进）| soon（书架上显示「敬请期待」，不可进；占位书，没有数据文件也能过校验）
   chapters*    关卡顺序，如 ["ch01","ch02"]；对应 data/<dir>/chXX.js
   ongoing      true = 连载中：书页末尾多一格「敬请期待」，最后一关过关页显示「故事未完」（comingText 是那句话）
   passRatio    过关线（答对比例），默认 0.5（5 题对 3、10 题对 5）
   vars         本书变量表 {名字: 初值}；数字用 0，字符串用 ""。剧本里 (名字 +1) / (名字 = 值) / {if 名字>=2} / [IF 名字 == 值] 只能用这里登记过的变量
   speakers*    说话人 {代号: {name 显示名, side 立绘位置 left|right（没有就不出立绘）, bg/fg 名牌颜色, kind: player|narration|paper|radio, tagged: 行首可带 (Captain) 这类标签}}
   sprites      立绘 {说话人: {表情: 图片路径}}；图片文件不存在时静默不显示
   voice        false = 这本书没有配音（不去加载 voice.js，也不校验配音）；默认 true
   music        {tracks: {曲名: 文件}, volume, fadeMs}；曲名 off 是保留字；文件不存在时静默 */
window.GAME_BOOKS = [
  {
    id: "song",
    nameEn: "The Unfinished Song", nameZh: "没写完的歌",
    blurb: "13 号教室锁了十二年，灯却每周五 9:17 准时亮起。",
    tagline: "一间锁了十二年的教室里，有一盏每周五 9:17 准时亮起的灯。",
    tags: ["原创"],
    difficulty: "校园口语，短句为主，适合初级到中级",
    cover: "assets/song/cover.jpg",
    theme: { from: "#0b1a3a", to: "#3a2f56", accent: "#e8b84f", motif: "moon" },
    status: "open",
    chapters: ["ch01", "ch02"],
    ongoing: true,
    comingText: "周二弹琴的人是谁，下一关见。",
    passRatio: 0.5,
    vars: { trust: 0 },
    speakers: {
      NARRATION: { name: "", kind: "narration" },
      SAM: { name: "Sam", kind: "player", bg: "#7ed6c4", fg: "#08302a" },
      THEO: { name: "Theo", side: "left", bg: "#f2b84b", fg: "#241a05" },
      CRANE: { name: "Mr. Crane", side: "right", bg: "#9bbbe0", fg: "#10223c" }
    },
    sprites: {
      THEO: { calm: "assets/song/sprites/theo_calm.png", scared: "assets/song/sprites/theo_scared.png", excited: "assets/song/sprites/theo_excited.png" },
      CRANE: { afraid: "assets/song/sprites/crane_afraid.png", sad: "assets/song/sprites/crane_sad.png" }
    },
    music: {
      tracks: { day: "assets/song/music/easy-lemon.mp3", night: "assets/song/music/dark-walk.mp3", memory: "assets/song/music/meditation-impromptu-02.mp3" },
      volume: 0.25, fadeMs: 800
    }
  },
  {
    id: "seat18e",
    nameEn: "The Man in Seat 18E", nameZh: "18E 座的男人",
    blurb: "一架客机在空中被劫。你是当晚被叫回办公室的新人探员。",
    tagline: "从第一通电话开始，一路跟到最后一道线索，再由你来下结论。",
    tags: ["改编自真实案件"],
    difficulty: "口供、无线电、报纸、报告，文体更杂，带当年的俚语，适合中级以上",
    cover: "assets/seat18e/cover.jpg",
    theme: { from: "#2a1f14", to: "#46586a", accent: "#d9a441", motif: "plane" },
    status: "open",
    chapters: ["ch01", "ch02", "ch03", "ch04", "ch05", "ch06", "ch07", "ch08"],
    ready: ["ch01"],
    ongoing: false,
    comingText: "四个降落伞，一个人。后面的故事还在做。",
    passRatio: 0.5,
    vars: { respect: 0, kate_open: 0, verdict: "", score: 0 },
    speakers: {
      NARRATION: { name: "", kind: "narration" },
      SAM: { name: "Sam", kind: "player", bg: "#7ed6c4", fg: "#08302a" },
      PAPER: { name: "", kind: "paper" },
      RADIO: { name: "Radio", kind: "radio", tagged: true },
      WALT: { name: "Walt", side: "left", bg: "#d9a441", fg: "#241a05" },
      NORA: { name: "Nora", side: "right", bg: "#e8a1a1", fg: "#3a1212" },
      KATE: { name: "Kate", side: "right", bg: "#c8b6e8", fg: "#241a3a" },
      COOPER: { name: "Cooper", bg: "#9aa6b2", fg: "#10151a" },
      COWBOY: { name: "Cowboy", side: "right", bg: "#c9a37a", fg: "#2a1a0a" },
      LUND: { name: "Lund", side: "right", bg: "#a9c7a0", fg: "#14240f" },
      LENNY: { name: "Lenny", bg: "#e0c07a", fg: "#2a1f08" },
      GUS: { name: "Gus", side: "right", bg: "#9bbbe0", fg: "#10223c" },
      DEPUTY: { name: "Deputy Hank", side: "right", bg: "#b8c4a0", fg: "#1c240f" },
      TOLLIVER: { name: "Tolliver", side: "right", bg: "#b0a8b8", fg: "#1a1620" },
      BOBBY: { name: "Bobby", side: "right", bg: "#f2c27a", fg: "#2a1a05" }
    },
    sprites: {
      WALT: { calm: "assets/seat18e/sprites/walt_calm.png", worried: "assets/seat18e/sprites/walt_worried.png", smile: "assets/seat18e/sprites/walt_smile.png" },
      LUND: { calm: "assets/seat18e/sprites/lund_calm.png", worried: "assets/seat18e/sprites/lund_worried.png", smile: "assets/seat18e/sprites/lund_smile.png" },   /* smile = 干笑 */
      COWBOY: { angry: "assets/seat18e/sprites/cowboy_angry.png", sheepish: "assets/seat18e/sprites/cowboy_sheepish.png", friendly: "assets/seat18e/sprites/cowboy_friendly.png" }
    },
    music: {
      /* tension_low = Kevin MacLeod "Lightless Dawn"（CC BY 4.0，临时曲）；tension_high = 与 tension_low 同一个文件（22 轮老板定：第 2 关紧张段也继续放 Lightless Dawn；books 里 sameAs 声明同一首，引擎并成一个，到标记不断音不重来）；day/night/memory 还没配，剧本里用到时再登记（没登记的曲名 = 静默） */
      tracks: { tension_low: "assets/seat18e/music/tension_low.mp3", tension_high: "assets/seat18e/music/tension_low.mp3", theme: "assets/song/music/meditation-impromptu-02.mp3" },   /* theme = 平台主题曲（同 data/registry.js），第 1 关开场的厨房戏沿用它，不断音 */
      sameAs: { tension_high: "tension_low" },   /* 22 轮：tension_high 与 tension_low 是同一首，引擎里并成一个（见 js/audio.js setMusic），到标记不断音 */
      volume: 0.25, fadeMs: 800
    }
  },
  {
    id: "soon",
    nameEn: "Coming Soon", nameZh: "下一个故事",
    blurb: "新的案子正在路上。",
    cover: "assets/soon/cover.jpg",
    theme: { from: "#0b1a22", to: "#2a1f14", accent: "#d9a441", motif: "moon" },
    status: "soon",
    chapters: ["ch01"],
    speakers: { NARRATION: { name: "", kind: "narration" }, SAM: { name: "Sam", kind: "player", bg: "#7ed6c4", fg: "#08302a" } }
  }
];
