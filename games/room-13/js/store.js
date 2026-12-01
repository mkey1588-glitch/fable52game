/* 存档：localStorage，读写都包 try/catch；写不进去时退回内存。
   读到的内容一律过一遍结构校验：合法 JSON 但字段缺失/类型不对时按默认值处理，不抛错。

   键：
   - room13.save.v2        新存档：{v:2, settings:{audio,voice,musicVol}, books:{<书id>: 进度}}
   - hollowcreek.save.v1   旧存档（线上已有真实玩家）。v2 键不存在（或损坏）时迁移成 books.song + settings，写出 v2；旧键永远不删（万一回滚）。
   - room13.v1snap         迁移/上次合并时 v1 的「整份快照」（第 14 轮 S-1），room13.v1base 是它的指纹。之后每次加载若 v1 变了（旧页面还在写它），只把「相对快照新增」的 passed/unlocked/vars/choices 向前合并进 v2（按字段补缺：v2 已有的字段不覆盖；设置不动），再把快照更新成当前 v1。
       resetBook / clearChapterFrom（清档/重玩）时把快照刷成当前 v1：此刻 v1 里的东西全部视为「已处理」，清掉的进度不会被旧页面里没变的旧内容复活。旧页面对「已有记录的关」的后续改动会被忽略（设计选择：只补缺，不覆盖）。
   - room13.save.v2.bad    v2 键损坏（解析失败）时把坏串另存在这里（第 14 轮 S-3：最多 3 份轮转：.bad 最新、.bad.2、.bad.3 最旧；同一份坏串不重复存）；另存失败就不删 v2。
   - room13.migrated.v1    「v1 已迁移过」标记（不随 v2 丢）：v2 缺失/损坏而标记在时，不再整份重新迁移（否则「清档前的进度」会复活），只按 room13.v1base 指纹做向前合并。
   - room13.vocab.v2       生词表（全平台一张）：条目有 chapter/book/addedAt；room13.vocab.tomb.v2 是墓碑（删除/清空要真删）。从 hollowcreek.vocab.v1 一次性迁移（旧条目补 addedAt = 迁移时刻），之后用 room13.vocab.v1base 指纹做向前合并（旧页面新加的词并进来）；旧键永不删。
   单本书进度：{unlocked, passed:{关id:true}, vars:{关id:{变量:值}}, picks:{关id:[选择记录]}, choices:{关id:{选择id:选项序号}}, lastChapter, started, checkpoint}
   checkpoint = null 或 {chapter, pos, scene, picks}：关内存档（pos = 展平后的脚本里 [SAVE] 节点的位置，picks = 到那一刻为止的选择记录；续玩时从关首重放脚本重建状态） */
(function () {
  var KEY = "room13.save.v2", KEY1 = "hollowcreek.save.v1";
  var LEGACY_BOOK = "song";          // 旧存档、旧生词条目属于哪本书
  var BOOK_RE = /^[a-z0-9_]{1,24}$/;
  var DANGER = { "__proto__": 1, "constructor": 1, "prototype": 1, "hasownproperty": 1, "tostring": 1, "valueof": 1 };      // 和服务端一致：这些名字不许当键用
  function safeKey(k) { return !DANGER[String(k).toLowerCase()]; }
  function bookOk(id) { return BOOK_RE.test(id) && safeKey(id); }
  var mem = null;
  function isObj(o) { return o !== null && typeof o === "object" && !Array.isArray(o); }
  function cleanMap(m, ok) {
    var out = {};
    if (!isObj(m)) return out;
    Object.keys(m).forEach(function (k) { if (safeKey(k) && ok(m[k])) out[k] = m[k]; });
    return out;
  }
  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function isPick(p) { return Array.isArray(p) && p.length === 2 && typeof p[0] === "string" && (Number.isInteger(p[1]) || (Array.isArray(p[1]) && p[1].every(Number.isInteger))); }

  /* ---------- 单本书进度 ---------- */
  function blankBook() { return { epoch: "", resetAt: {}, clr: {}, unlocked: 1, passed: {}, vars: {}, picks: {}, choices: {}, lastChapter: null, started: false, checkpoint: null }; }
  function saneBook(o) {
    var b = blankBook();
    if (!isObj(o)) return b;
    if (Number.isInteger(o.unlocked) && o.unlocked >= 1) b.unlocked = o.unlocked;
    b.passed = cleanMap(o.passed, function (v) { return v === true; });
    b.vars = cleanMap(o.vars, isObj);
    Object.keys(b.vars).forEach(function (k) { b.vars[k] = cleanMap(b.vars[k], function (v) { return isNum(v) || typeof v === "string"; }); });
    b.picks = cleanMap(o.picks, Array.isArray);
    Object.keys(b.picks).forEach(function (k) { b.picks[k] = b.picks[k].filter(isPick); });
    b.choices = cleanMap(o.choices, isObj);
    Object.keys(b.choices).forEach(function (k) { b.choices[k] = cleanMap(b.choices[k], Number.isInteger); });
    b.lastChapter = Number.isInteger(o.lastChapter) && o.lastChapter >= 0 ? o.lastChapter : null;
    b.started = o.started === true;
    b.epoch = typeof o.epoch === "string" && o.epoch.length <= 40 ? o.epoch : "";
    b.resetAt = cleanMap(o.resetAt, function (v) { return typeof v === "string" && v.length <= 40; });
    b.clr = cleanMap(o.clr, function (v) { return v === true; });
    var c = o.checkpoint;
    if (isObj(c) && typeof c.chapter === "string" && Number.isInteger(c.pos) && c.pos >= 0 && typeof c.scene === "string" && Array.isArray(c.picks)) {
      b.checkpoint = { chapter: c.chapter, pos: c.pos, scene: c.scene, picks: c.picks.filter(isPick) };
    }
    return b;
  }

  /* ---------- 设置（全局：声音/语音/音量） ---------- */
  function saneSettings(o) {
    var s = { audio: true, voice: true, musicVol: null };
    if (!isObj(o)) return s;
    s.audio = o.audio !== false;       // 「声音」总开关，默认开
    s.voice = o.voice !== false;       // 「语音」朗读开关，默认开；独立于「声音」总开关
    s.musicVol = (isNum(o.musicVol) && o.musicVol >= 0 && o.musicVol <= 1) ? o.musicVol : null;   // 背景音乐音量 0~1；null＝沿用书的默认
    return s;
  }
  function blank() { return { v: 2, settings: saneSettings(null), books: {} }; }
  function sane(o) {
    var b = blank();
    if (!isObj(o)) return b;
    b.settings = saneSettings(o.settings);
    if (isObj(o.books)) Object.keys(o.books).forEach(function (id) { if (bookOk(id)) b.books[id] = saneBook(o.books[id]); });
    return b;
  }

  function saneStrict(o) { if (!isObj(o)) throw new Error("not object"); return sane(o); }      // M4：书进度 v2 合法 JSON 但不是对象 = 坏串

  /* ---------- 旧存档（v1）-> 新存档。线上版（main）写出的 v1 长这样：
     {unlocked, passed, trust:{关:数}, choices, audio, voice, musicVol, lastChapter, started} ---------- */
  function fromV1(o) {
    var out = blank();
    if (!isObj(o)) return out;
    out.settings = saneSettings(o);
    var bk = blankBook();
    if (Number.isInteger(o.unlocked) && o.unlocked >= 1) bk.unlocked = o.unlocked;
    bk.passed = cleanMap(o.passed, function (v) { return v === true; });
    var trust = cleanMap(o.trust, isNum);
    Object.keys(trust).forEach(function (ch) { bk.vars[ch] = { trust: trust[ch] }; });
    bk.choices = cleanMap(o.choices, isObj);
    Object.keys(bk.choices).forEach(function (k) { bk.choices[k] = cleanMap(bk.choices[k], Number.isInteger); });
    bk.lastChapter = Number.isInteger(o.lastChapter) && o.lastChapter >= 0 ? o.lastChapter : null;
    bk.started = o.started === true;
    out.books[LEGACY_BOOK] = bk;
    return out;
  }

  /* ---------- 读写：多标签页安全 ----------
     mem  = 本页内存里的存档（app 直接改它）
     base = 上次从磁盘读到/写出去时的样子（用来知道「本页改了什么」）
     save() 不再整份覆盖：先重读磁盘，把「本页相对 base 改动的部分」并进磁盘的版本再写。
       设置：逐字段（audio/voice/musicVol），只写本页改过的；
       书：本页没改过的书不碰（别的标签页写的原样保留）；改过的书按字段合并——unlocked 取大、passed 取并集（不倒退），
           vars/picks/choices 按「关」合并（本页改了的那一关用本页的，本页删掉的删掉，其余保留磁盘的），lastChapter/started/checkpoint 本页改了就用本页的。
       resetBook（清除本书进度）= 生成新的 epoch（见下面 mergeBook 的说明），不靠「整本替换」标志。
     另外监听 storage 事件：别的标签页写了就合并进本页内存。 */
  var base = null, readFailed = false, saveFailed = false, onSaveError = null;
  var SNAP = "room13.v1snap", KEYBASE = "room13.v1base", MIGRATED = "room13.migrated.v1";          // 迁移时旧档（v1）的内容指纹；以后旧页面又往 v1 里写了东西，就能发现并向前合并
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function fp(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return String(h) + ":" + str.length; }
  function readRaw(key) { try { return { ok: true, v: window.localStorage.getItem(key) }; } catch (e) { return { ok: false, v: null }; } }
  function writeRaw(key, val) { try { window.localStorage.setItem(key, val); return true; } catch (e) { return false; } }

  /* 重置戳：清档（epoch）和重玩/清关（resetAt[关]）时生成一个全局唯一的串（时间戳 + 随机），不用计数器（两个标签页各 +1 会撞）。
     合并只比「相等不相等」，不比大小：
       本页 epoch 变了（我清档）→ 本页整本为准；磁盘 epoch 和本页基线不同（别的标签页清档）→ 本页这本书的旧数据全部作废、采用磁盘的；
       epoch 相同时，逐关比 resetAt：本页重玩了这关 → 本页该关记录为准；磁盘上这关被别的标签页重玩过 → 本页该关的 vars/picks/choices/passed 旧值作废；
       unlocked 取大、passed 并集只在 epoch 相同时做，passed 并集不受重玩/清关影响（第 18 轮：已通过标记不动）。
     resetAt 每关只留最新一个戳，天然有界。 */
  function stamp() { return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10); }
  function mergeBook(mine, was, disk) {
    var wasEpoch = was ? (was.epoch || "") : "";
    if ((mine.epoch || "") !== wasEpoch) return clone(mine);
    if ((disk.epoch || "") !== wasEpoch) return clone(disk);
    var out = clone(disk), wasR = (was && was.resetAt) || {}, mineR = mine.resetAt || {}, diskR = disk.resetAt || {}, mineReset = {}, stale = {};
    Object.keys(mineR).concat(Object.keys(diskR)).forEach(function (c) {
      if ((mineR[c] || "") !== (wasR[c] || "")) mineReset[c] = 1;
      else if ((diskR[c] || "") !== (wasR[c] || "")) stale[c] = 1;
    });
    Object.keys(mineReset).forEach(function (c) { out.resetAt[c] = mineR[c]; });
    out.clr = {}; Object.keys(disk.clr || {}).forEach(function (k) { out.clr[k] = true; }); Object.keys(mine.clr || {}).forEach(function (k) { out.clr[k] = true; });      // 「清过的关」标记只增不减（并集），随 epoch 一起换
    out.unlocked = Math.max(mine.unlocked, disk.unlocked);
    out.passed = {}; Object.keys(disk.passed).forEach(function (k) { out.passed[k] = true; });
    Object.keys(mine.passed).forEach(function (k) { out.passed[k] = true; });      // 第 18 轮 SEV-1：passed 并集不受 stale 影响（清关/重玩本来就「已通过标记不动」；丢掉会出现 unlocked 已升而该关没通过），stale 只作用于 vars/picks/choices
    ["vars", "picks", "choices"].forEach(function (f) {
      var wasF = was ? was[f] : {};
      Object.keys(mine[f]).forEach(function (ch) {
        if (stale[ch]) return;
        if (mineReset[ch] || !was || !same(mine[f][ch], wasF[ch])) out[f][ch] = clone(mine[f][ch]);
      });
      Object.keys(wasF).forEach(function (ch) { if (!stale[ch] && !(ch in mine[f])) delete out[f][ch]; });
      Object.keys(mineReset).forEach(function (ch) { if (!(ch in mine[f])) delete out[f][ch]; });      // ST-5：本页重玩过的关，本页没有的记录，磁盘上有（基线里没有）也要删
    });
    ["lastChapter", "started", "checkpoint"].forEach(function (f) { if (!was || !same(mine[f], was[f])) out[f] = clone(mine[f]); });
    if (mine.checkpoint && stale[mine.checkpoint.chapter] && !same(mine.checkpoint, was && was.checkpoint)) out.checkpoint = clone(disk.checkpoint);
    if (was && mine.started === true) out.started = true;
    return out;
  }
  var onBookReset = null, resetSeen = [];
  function mergeAll(mine, was, disk) {
    var out = clone(disk);
    ["audio", "voice", "musicVol"].forEach(function (f) { if (!was || mine.settings[f] !== was.settings[f]) out.settings[f] = mine.settings[f]; });
    Object.keys(mine.books).forEach(function (id) {
      var wasB = was && was.books[id];
      if (wasB && disk.books[id] && (mine.books[id].epoch || "") === (wasB.epoch || "") && (disk.books[id].epoch || "") !== (wasB.epoch || "")) resetSeen.push(id);      // 别的标签页清了这本书（ST-1：要通知 app）
      if (wasB && same(mine.books[id], wasB)) return;                       // 本页没动过这本书：磁盘上的原样保留
      out.books[id] = !disk.books[id] ? clone(mine.books[id]) : mergeBook(mine.books[id], wasB, disk.books[id]);
    });
    return out;
  }
  /* 把合并结果「原地」写回 mem：app 里到处握着 progress()/settings() 返回的对象引用，换掉整个 mem 会让这些引用悬空、之后的改动丢失 */
  function setIn(target, src) { Object.keys(target).forEach(function (k) { delete target[k]; }); Object.keys(src).forEach(function (k) { target[k] = clone(src[k]); }); }
  function adopt(merged) {
    setIn(mem.settings, merged.settings);
    Object.keys(merged.books).forEach(function (id) { if (mem.books[id]) setIn(mem.books[id], merged.books[id]); else mem.books[id] = clone(merged.books[id]); });
  }
  function notifyReset() { var ids = resetSeen; resetSeen = []; if (ids.length && typeof onBookReset === "function") ids.forEach(function (id) { try { onBookReset(id); } catch (e) {} }); }
  /* 坏串另存（S-3 / M-2）：最多 3 份轮转（base、base.2、base.3；最新的在 base），同一份坏串已经存过就不重复（免得 save 前重读反复轮转把旧的挤掉）。
     -> true = 坏串已安全留存（可以放心删原键）；false = 存不下，调用方不许删原键。 */
  function keepBad(raw, bkey) {
    bkey = bkey || KEY + ".bad";
    try {
      var ls = window.localStorage, slots = [bkey, bkey + ".2", bkey + ".3"], i;
      for (i = 0; i < 3; i++) if (ls.getItem(slots[i]) === raw) return true;
      var s3 = ls.getItem(slots[2]), s2 = ls.getItem(slots[1]), s1 = ls.getItem(slots[0]);
      if (s2 !== null) ls.setItem(slots[2], s2);
      if (s1 !== null) ls.setItem(slots[1], s1);
      ls.setItem(slots[0], raw);
      return ls.getItem(slots[0]) === raw;
    } catch (e) { return false; }
  }
  function readDisk() {        // -> sane 存档 | null（读不了）| {missing:true}
    var r = readRaw(KEY);
    if (!r.ok) return null;
    if (r.v === null) return { missing: true };
    try { return saneStrict(JSON.parse(r.v)); } catch (e) { keepBad(r.v); return null; }      // 解析失败 = 当成「读不了」：不写（免得以空盘为底把本页没改过的书弄没），坏串另存
  }
  /* 旧页面（还在写 v1）：v1 相对迁移时的基线变了，就把 song 的进度向前合并进 v2（passed/unlocked 并集；选择记录按关补缺、不覆盖 v2 已有的；设置不动）。不删 v1。 */
  function forwardMergeV1() { try { return forwardMergeV1b(); } catch (e) { return null; } }
  /* -> {f: 新指纹, raw: 新快照}（调用方在 save 成功后再记下）| null（没有要合并的）。出任何错都当「没有要合并的」，绝不让存档读取抛错。
     只并「相对快照新增」的东西（S-1）：v1 的变化 = 当前 v1 与快照 v1 之差；快照没变的部分（包括清档前的旧进度）一律不并。 */
  function forwardMergeV1b() {
    var r1 = readRaw(KEY1);
    if (!r1.ok || !r1.v) return null;
    var f = fp(r1.v), rb = readRaw(KEYBASE), rs = readRaw(SNAP);
    if (!rb.ok || !rs.ok) return null;
    if (rs.v === null) {                                              // 没有快照（v2 是更早的版本写的）：现在的 v1 就当快照，不合并
      if (rb.v === null || rb.v !== f) { writeRaw(KEYBASE, f); }
      writeRaw(SNAP, r1.v); return null;
    }
    if (rs.v === r1.v) { if (rb.v !== f) writeRaw(KEYBASE, f); return null; }
    var parsed, snapP; try { parsed = JSON.parse(r1.v); } catch (e) { return null; }       // 坏的 v1：不当快照（旧页面可能下次写好），也不合并
    if (!isObj(parsed)) return null;
    try { snapP = JSON.parse(rs.v); } catch (e) { snapP = null; }
    if (!isObj(snapP)) { writeRaw(SNAP, r1.v); writeRaw(KEYBASE, f); return null; }       // L1：快照本身坏了（不是对象）：用当前 v1 重置快照和指纹，不合并，别永久冻结
    var old = fromV1(parsed).books[LEGACY_BOOK], was = fromV1(snapP).books[LEGACY_BOOK], cur = mem.books[LEGACY_BOOK] || (mem.books[LEGACY_BOOK] = blankBook());
    /* 第 18 轮（修 S1/S2）：「清过的关」= 清档/重玩（resetBook/clearChapterFrom）时显式记在 cur.clr 里的关，不再靠「快照有、v2 没有」推断。
       ①相对快照新增的 passed 逐个并入（不再整段不并）；②unlocked 只升到 cur.passed 从第 1 关起的连续链 +1 为止（杜绝第 2 关解锁而第 1 关没通过）；③清过的关的 vars/choices 不回填（passed 照并：清档后旧页新通过的关保留，但 unlocked 仍受链限制）。 */
    function cleared(ch) { return !!(cur.clr && cur.clr[ch]); }
    function chainUnlock(p) { var n = 1; for (var i = 1; i <= 99; i++) { var id = "ch" + (i < 10 ? "0" : "") + i; if (p[id]) n = i + 1; else break; } return n; }
    Object.keys(old.passed).forEach(function (k) { if (!was.passed[k]) cur.passed[k] = true; });
    if (old.unlocked > was.unlocked) cur.unlocked = Math.max(cur.unlocked, Math.min(old.unlocked, chainUnlock(cur.passed)));
    ["vars", "choices"].forEach(function (f2) {       // 按字段补缺：只看相对快照新增/变了的字段；v2 已有的字段不覆盖，没有的补上
      Object.keys(old[f2]).forEach(function (ch) {
        if (cleared(ch)) return;
        Object.keys(old[f2][ch]).forEach(function (k) {
          if (was[f2][ch] && same(was[f2][ch][k], old[f2][ch][k])) return;
          var dst = cur[f2][ch] || (cur[f2][ch] = {}); if (!(k in dst)) dst[k] = clone(old[f2][ch][k]);
        });
      });
    });
    if (cur.lastChapter === null && old.lastChapter !== null && old.lastChapter !== was.lastChapter) cur.lastChapter = old.lastChapter;
    if (old.started && !was.started) cur.started = true;
    return { f: f, raw: r1.v };
  }
  function v1Keys() { var out = {}; try { var r = readRaw(KEY1); if (r.ok && r.v) { var o = JSON.parse(r.v); if (isObj(o)) { var b = fromV1(o).books[LEGACY_BOOK]; [b.passed, b.vars, b.choices].forEach(function (m) { Object.keys(m).forEach(function (k) { out[k] = true; }); }); } } } catch (e) {} return out; }      // 此刻 v1 里有内容的关（清档/清关时记成「清过的关」）
  function recordV1(nf) { if (!nf) return; writeRaw(SNAP, nf.raw); writeRaw(KEYBASE, nf.f); }
  function refreshSnap() { try { var r1 = readRaw(KEY1); if (r1.ok && r1.v) { writeRaw(SNAP, r1.v); writeRaw(KEYBASE, fp(r1.v)); } } catch (e) {} }      // 清档/重玩之后：v1 里此刻的内容全部视为已处理
  function load() {
    if (mem) return mem;
    var r2 = readRaw(KEY);
    if (!r2.ok) { readFailed = true; mem = blank(); base = clone(mem); return mem; }          // 读不了：用内存空档，绝不迁移、绝不写（免得拿旧档盖掉看不见的新档）
    if (r2.v) {
      var parsed = null, okParse = true;
      try { parsed = saneStrict(JSON.parse(r2.v)); } catch (e) { okParse = false; }
      if (okParse) { mem = parsed; base = clone(mem); var nf = forwardMergeV1(); if (nf && save()) recordV1(nf); return mem; }
      /* v2 坏了：坏串另存（轮转），再把 v2 键清掉，当成「没有 v2」继续走；坏串存不下就不删 v2、本页只读（不迁移不写） */
      var kept = keepBad(r2.v);
      if (kept) { try { window.localStorage.removeItem(KEY); } catch (e) { kept = false; } }
      if (!kept) { readFailed = true; mem = blank(); base = clone(mem); return mem; }
      r2.v = null;
    }
    var r1 = readRaw(KEY1), mk = readRaw(MIGRATED);
    if (r1.ok && r1.v && mk.ok && mk.v === null) {            // 第一次迁移
      try { mem = fromV1(JSON.parse(r1.v)); } catch (e) { mem = blank(); }
      base = blank();                                         // 磁盘上还没有 v2：基线是空档，save 会把整份写出去
      if (save()) { writeRaw(SNAP, r1.v); writeRaw(KEYBASE, fp(r1.v)); writeRaw(MIGRATED, "1"); }      // 写成功后才记指纹和「已迁移」标记（ST-9）
      return mem;
    }
    mem = blank(); base = clone(mem);
    if (r1.ok && r1.v && mk.ok && mk.v !== null) { var nf2 = forwardMergeV1(); if (nf2 && save()) recordV1(nf2); }     // ST-2：已迁移过、v2 却没了：不整份重迁（会让清档前的进度复活），只在 v1 又变了的时候向前合并
    return mem;
  }
  function save() {
    load();
    if (readFailed) { fail(); return false; }
    var disk = readDisk();
    if (disk === null) { fail(); return false; }
    var merged = disk.missing ? clone(mem) : mergeAll(mem, base, disk);
    if (!writeRaw(KEY, JSON.stringify(merged))) { fail(); return false; }
    adopt(merged); base = clone(merged); saveFailed = false;
    notifyReset();
    return true;
  }
  function fail() { saveFailed = true; if (typeof onSaveError === "function") { try { onSaveError(); } catch (e) {} } }
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", function (e) {
      if (e.key !== KEY || !mem) return;
      var disk; try { disk = e.newValue === null ? null : saneStrict(JSON.parse(e.newValue)); } catch (err) { disk = null; }
      if (!disk) return;
      var m = mergeAll(mem, base, disk); adopt(m); base = clone(disk); notifyReset();
    });
  }

  /* ---------- 生词表：独立的 localStorage 键，全平台一张（测验没过、「清除本书存档」都不碰它） ----------
     键 room13.vocab.v2（条目：word/form/pos/ipa/zh/sent/sentZh/chapter/at/book/addedAt）+ 墓碑 room13.vocab.tomb.v2：{tombs:{"词|释义": 删除时刻}, clearedAt}。
     - 从旧键 hollowcreek.vocab.v1 一次性迁移（旧键永不删；没有 addedAt 的旧条目补 addedAt = 迁移时刻，别当 0：否则一次清空就全丢）；
       之后每次加载用指纹（room13.vocab.v1base）发现旧页面又往旧键里加了词，就把「不在 v2 里、没被墓碑盖住、at 晚于 clearedAt」的词并进来。
     - 删除/清空靠墓碑真删：保存时磁盘条目与本页条目取并集，addedAt <= 墓碑时刻或 <= clearedAt 的视为已删；同一个词删后重新加入（addedAt 更晚）能加回来。
     - 时间用单调逻辑：新的 addedAt/墓碑时刻 = max(Date.now(), 已见过的最大时间戳 + 1)，时钟回拨/两页同一毫秒也不会乱序。
     - tombs 只留最近 500 条（上限）：后果是很久以前删掉的词，如果有个一直没刷新的旧页面还持有它，超过 500 条后它可能在那个页面保存时复活；clearedAt 不受上限影响。
     - 写入失败走和书进度一样的 onSaveError 提示；别的标签页增删后，本页收到 storage 事件、合并并通知 app 刷新（onChange）。 */
  var VKEY = "room13.vocab.v2", VKEY1 = "hollowcreek.vocab.v1", TKEY = "room13.vocab.tomb.v2", VBASE = "room13.vocab.v1base";
  var vmem = null, vtombs = {}, vclearedAt = 0, vlast = 0, vOnChange = null;
  var VFIELDS = ["word", "form", "pos", "ipa", "zh", "sent", "sentZh", "chapter"];
  function vkey(it) { return it.word + "|" + it.zh; }          // 同一个词（原形）+ 同一释义 = 同一条（跨书也算同一条，来源记第一次加入的那本）
  function vtick() { vlast = Math.max(Date.now(), vlast + 1); return vlast; }
  function vsee(arr, T) { arr.forEach(function (x) { if (x.addedAt > vlast) vlast = x.addedAt; }); if (T) { if (T.clearedAt > vlast) vlast = T.clearedAt; Object.keys(T.tombs).forEach(function (k) { if (T.tombs[k] > vlast) vlast = T.tombs[k]; }); } }
  function vsane(arr) {
    var out = [];
    if (!Array.isArray(arr)) return out;
    arr.forEach(function (it) {
      if (!isObj(it)) return;
      var ok = VFIELDS.every(function (k) { return typeof it[k] === "string"; }) && it.word && it.zh;
      if (ok && typeof it.at === "number" && isFinite(it.at)) {
        if (!(typeof it.book === "string" && bookOk(it.book))) it.book = LEGACY_BOOK;     // 旧条目没有 book：归到 song
        if (!(typeof it.addedAt === "number" && isFinite(it.addedAt) && it.addedAt >= 0)) delete it.addedAt;
        out.push(it);
      }
    });
    return out;
  }
  function vparse(raw) { try { if (!raw) return []; var j = JSON.parse(raw); return Array.isArray(j) ? vsane(j) : null; } catch (e) { return null; } }      // M4：合法 JSON 但不是数组也算坏串
  function vdisk() { var r = readRaw(VKEY); return r.ok ? vparse(r.v) : null; }
  function tdisk() {
    var r = readRaw(TKEY), o = null; try { o = r.ok && r.v ? JSON.parse(r.v) : null; } catch (e) { o = null; }
    if (!isObj(o)) return { tombs: {}, clearedAt: 0 };
    return { tombs: cleanMap(o.tombs, isNum), clearedAt: isNum(o.clearedAt) ? o.clearedAt : 0 };
  }
  function vgoneAt(it, T) { var at = it.addedAt || 0, k = vkey(it); return (T.clearedAt > 0 && at <= T.clearedAt) || (T.tombs[k] !== undefined && at <= T.tombs[k]); }
  var vReadFailed = false;            // 生词表 v2 坏了又没法另存坏串：本页只读，不许拿空表覆盖
  function vtomb(x, T) { var k = vkey(x); return T.tombs[k] !== undefined && x.at <= T.tombs[k] || (T.clearedAt > 0 && x.at <= T.clearedAt); }      // M-1：只有「加入时刻 <= 墓碑时刻」的才算已删；更晚的是删后重新收藏
  function vwrite(list, T) {
    var ok1 = writeRaw(TKEY, JSON.stringify(T)), ok2 = writeRaw(VKEY, JSON.stringify(list));
    return ok1 && ok2;
  }
  function vload() {
    if (vmem) return vmem;
    var rv = readRaw(VKEY);
    if (!rv.ok) { vmem = []; vReadFailed = true; return vmem; }                    // 读不了：当空表（也不写）
    if (rv.v) {
      var pv = vparse(rv.v);
      if (pv === null) {                                         // M-2：v2 坏了：坏串先另存，再清掉 v2 和指纹，当成「没有 v2」让旧键重新迁移；坏串存不下就只读
        var kept = keepBad(rv.v, VKEY + ".bad");
        if (kept) { try { window.localStorage.removeItem(VKEY); window.localStorage.removeItem(VBASE); } catch (e) { kept = false; } }
        if (!kept) { vmem = []; vReadFailed = true; return vmem; }
        rv = { ok: true, v: null };
      } else {
        vmem = pv; vsee(vmem, tdisk());
        // 旧页面还在写旧键：指纹变了就向前合并（只并「v2 里没有、没被墓碑盖住（加入时刻晚于墓碑的算删后重收藏）、清空之后加入的」词）
        var r1 = readRaw(VKEY1), rb = readRaw(VBASE);
        if (r1.ok && r1.v && rb.ok) {
          var f = fp(r1.v);
          if (rb.v === null) writeRaw(VBASE, f);
          else if (rb.v !== f) {
            var T = tdisk(), have = {}, added = 0, now = vtick();
            vmem.forEach(function (x) { have[vkey(x)] = 1; });
            (vparse(r1.v) || []).forEach(function (x) { var k = vkey(x); if (!have[k] && !vtomb(x, T)) { x.addedAt = now; vmem.push(x); have[k] = 1; added++; } });
            if (added && vwrite(vmem, T)) writeRaw(VBASE, f); else if (!added) writeRaw(VBASE, f);
          }
        }
        return vmem;
      }
    }
    var o1 = readRaw(VKEY1);                                    // 没有 v2：从旧键一次性迁移（墓碑盖住的不迁：v2 损坏后重迁时，已删的词不复活）
    var Tm = tdisk();
    vmem = (o1.ok && o1.v) ? (vparse(o1.v) || []).filter(function (x) { return !vtomb(x, Tm); }) : [];
    if (vmem.length) { var t0 = vtick(); vmem.forEach(function (x) { if (x.addedAt === undefined) x.addedAt = t0; }); if (vwrite(vmem, Tm)) writeRaw(VBASE, fp(o1.v)); }
    else if (o1.ok && o1.v) writeRaw(VBASE, fp(o1.v));
    return vmem;
  }
  function vsave() {
    var mine = vload(), disk = vdisk(), T = tdisk();
    if (vReadFailed) { fail(); return false; }
    if (disk === null) {                                        // v2 在会话中途被写坏：坏串另存成功才继续（以本页内存为准重写），存不下就不写
      var rr = readRaw(VKEY);
      if (!rr.ok || (rr.v && !keepBad(rr.v, VKEY + ".bad"))) { fail(); return false; }
    }
    vsee(disk || [], T);
    Object.keys(vtombs).forEach(function (k) { T.tombs[k] = Math.max(T.tombs[k] || 0, vtombs[k]); });
    T.clearedAt = Math.max(T.clearedAt, vclearedAt);
    var ks = Object.keys(T.tombs); if (ks.length > 500) { ks.sort(function (a, b) { return T.tombs[b] - T.tombs[a]; }); var keep = {}; ks.slice(0, 500).forEach(function (k) { keep[k] = T.tombs[k]; }); T.tombs = keep; }
    if (disk) {
      var have = {}, merged = [];
      disk.concat(mine).forEach(function (x) { var k = vkey(x); if (!have[k] && !vgoneAt(x, T)) { have[k] = 1; merged.push(x); } });
      vmem = merged;
    }
    if (!vwrite(vmem, T)) { fail(); return false; }
    vtombs = {}; vclearedAt = 0; return true;
  }
  function vsync(disk, T) {      // 把磁盘上的生词表合并进本页内存（storage 事件和 sync() 共用）
    vsee(disk, T);
    var have = {}, merged = [];
    disk.forEach(function (x) { have[vkey(x)] = 1; merged.push(x); });
    vmem.forEach(function (x) { var k = vkey(x); if (!have[k] && !vgoneAt(x, T) && vtombs[k] === undefined) { have[k] = 1; merged.push(x); } });
    vmem = merged.filter(function (x) { return !vgoneAt(x, T); });
  }
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", function (e) {        // 别的标签页增删了生词：合并进本页并通知 app 刷新
      if ((e.key !== VKEY && e.key !== TKEY) || !vmem) return;
      var disk = vdisk(), T = tdisk(); if (!disk) return;
      vsync(disk, T);
      if (typeof vOnChange === "function") { try { vOnChange(); } catch (err) {} }
    });
  }
  var vocab = {
    list: function () { return vload().slice(); },              // 加入顺序（旧→新）；页面里倒序显示
    count: function () { return vload().length; },
    has: function (it) { var k = vkey(it); return vload().some(function (x) { return vkey(x) === k; }); },
    /* add：返回 true = 确实写进磁盘了；false = 已经有了，或写失败（失败时回滚内存、触发 onSaveError，UI 不许显示「已加入」）。
       先 vsee(磁盘, 墓碑) 再取时间：别的页（时钟回拨/更快）留下的更大的墓碑时刻，本页新词的 addedAt 必须压过它。 */
    add: function (it) {
      if (vocab.has(it)) return false;
      vload(); vsee(vdisk() || [], tdisk());
      it.addedAt = vtick(); vmem.push(it);
      var ok = vsave(), k = vkey(it), d = vdisk();
      var onDisk = d ? d.filter(function (x) { return vkey(x) === k; }) : [];
      if (ok && onDisk.length && onDisk[0].addedAt === it.addedAt) return true;
      vmem = vmem.filter(function (x) { return x !== it; });
      if (ok && !onDisk.length) fail();          // 写「成功」了但磁盘上没有这条（被墓碑盖住/被截断）：当失败处理；磁盘上已有同一个词（别的页刚加的）不算失败，只是没加
      return false;
    },
    remove: function (it) {
      var k = vkey(it), a = vload(), n = a.length;
      vsee(vdisk() || [], tdisk());
      vmem = a.filter(function (x) { return vkey(x) !== k; }); vtombs[k] = vtick(); vsave(); return vmem.length !== n;
    },
    clear: function () { vload(); vsee(vdisk() || [], tdisk()); vclearedAt = vtick(); vmem = []; vsave(); },
    sync: function () { if (vmem) { var T = tdisk(), d = vdisk(); if (d) vsync(d, T); } },      // L3：打开浮层/点按钮那一刻同步一次磁盘（has() 每个词都调，不在里面读盘）
    onChange: function (fn) { vOnChange = fn; },
    key: vkey
  };

  window.GameStore = {
    vocab: vocab,
    KEY: KEY, KEY1: KEY1, LEGACY_BOOK: LEGACY_BOOK,
    all: load,
    save: save,
    saveFailed: function () { return saveFailed; },
    readOnly: function () { load(); return readFailed; },      // M5：存档读取出错的只读态（本页不写）
    onBookReset: function (fn) { onBookReset = fn; },
    onSaveError: function (fn) { onSaveError = fn; },
    KEYBASE: KEYBASE,
    sane: sane,
    fromV1: fromV1,
    settings: function () { return load().settings; },
    /* 某本书的进度（没有就建一份默认的放进内存；改完要调 save()） */
    book: function (id) { var s = load(); if (!s.books[id]) s.books[id] = blankBook(); return s.books[id]; },
    /* 只读：没有这本书的进度就返回一份默认的，但不放进存档（书架渲染用，不制造空条目） */
    peek: function (id) { var s = load(); return s.books[id] || blankBook(); },
    resetBook: function (id) { var nb = blankBook(); nb.epoch = stamp(); if (id === LEGACY_BOOK) nb.clr = v1Keys(); load().books[id] = nb; if (save() && id === LEGACY_BOOK) refreshSnap(); },
    /* 重玩第 idx 关（从关首开始）：这一关和之后各关留下的变量/选择作废，关内存档作废。已通过标记不动。 */
    clearChapterFrom: function (id, order, idx) {
      if (id === LEGACY_BOOK) { load(); if (!readFailed) forwardMergeV1(); }      // 第 16 轮：存档读取出错的只读态不合并（forwardMergeV1b 里用到 mem）。M1：清关之前先把旧页未合并的增量并进内存，否则 save 后 refreshSnap 会把它们当成「已处理」吞掉（快照在 save 成功后才刷）
      var b = window.GameStore.book(id);
      var cleared = [];
      for (var i = idx; i < order.length; i++) { delete b.vars[order[i]]; delete b.picks[order[i]]; delete b.choices[order[i]]; cleared.push(order[i]); }
      b.checkpoint = null;
      cleared.forEach(function (c) { (b.resetAt = b.resetAt || {})[c] = stamp(); });
      if (id === LEGACY_BOOK) { var k1 = v1Keys(); b.clr = b.clr || {}; cleared.forEach(function (c) { if (k1[c]) b.clr[c] = true; }); }
      if (save() && id === LEGACY_BOOK) refreshSnap();
    }
  };
})();
