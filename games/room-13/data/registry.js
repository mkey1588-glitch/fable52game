/* 平台名（只在这里改；书架大标题/副标题、document.title 由 app.js 从这里读。index.html 的 <title>/meta 是静态兜底，改名时要同步）。
   书名、关卡顺序、音乐表、立绘表、说话人、变量表都在 data/books.js（一本书一段登记）。
   注意：书名/关卡标题（如 The Light in Room 13）不是平台名。 */
window.GAME_META = { nameEn: "Room 13", nameZh: "13 号教室", subtitle: "用悬疑故事学英语" };
/* 平台主题曲：书架页、书页（书自己没配 day 时）一打开就放的氛围曲；进关后按关卡自己的 [MUSIC] 走，回书架再切回来（淡入淡出）。
   tracks 里的文件路径可换，曲名 theme 是固定约定；theme = 想放哪首（曲名）；不想要就把 theme 删掉。现用 Kevin MacLeod "Meditation Impromptu 02"（CC BY 4.0，钢琴，安静）。
   某本书想在剧本里用平台主题曲，就在它的 music.tracks 里也登记 theme（同一个文件路径，播放器按「曲名+路径」认是同一首，不会重来）。 */
window.GAME_META.music = { tracks: { theme: "assets/song/music/meditation-impromptu-02.mp3" }, theme: "theme", volume: 0.25, fadeMs: 800 };
