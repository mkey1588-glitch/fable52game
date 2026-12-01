/* 查词与分句逻辑：浏览器与 tools/validate.js 共用同一份，保证「校验通过 = 游戏里真能查到」。 */
(function (root) {
  var TOKEN_RE = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;

  function norm(w) { return w.replace(/’/g, "'").toLowerCase(); }

  /* 一段英文里的所有词：[{text, word(规范化), start, end, occ}]，occ = 这个词在本段里第几次出现（从 1 数） */
  function tokens(text) {
    var out = [], cnt = {}, m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(text))) {
      var w = norm(m[0]);
      cnt[w] = (cnt[w] || 0) + 1;
      out.push({ text: m[0], word: w, start: m.index, end: m.index + m[0].length, occ: cnt[w] });
    }
    return out;
  }
  function words(text) { return tokens(text).map(function (t) { return t.text; }); }

  /* 偏移量 offset 落在哪个词上（落在词尾也算）；没有返回 null */
  function tokenAt(text, offset) {
    var ts = tokens(text);
    for (var i = 0; i < ts.length; i++) if (offset >= ts[i].start && offset <= ts[i].end) return ts[i];
    return null;
  }

  /* ctxGloss：这一句里的专属释义。键 "词#n" 精确到本句第 n 次出现，键 "词" 对本句所有出现生效，前者优先。
     返回 {kind, lemma, entry:[pos, ipa, zh]} 或 {kind:"name"} 或 null */
  function resolve(chapter, ctxGloss, token, occ) {
    var w = norm(token);
    var dict = chapter.dict || {}, forms = chapter.forms || {};
    if (ctxGloss) {
      if (occ && ctxGloss[w + "#" + occ]) return { kind: "gloss", lemma: w, entry: ctxGloss[w + "#" + occ] };
      if (ctxGloss[w]) return { kind: "gloss", lemma: w, entry: ctxGloss[w] };
    }
    if (dict[w]) return { kind: "dict", lemma: w, entry: dict[w] };
    if (forms[w] && dict[forms[w]]) return { kind: "form", lemma: forms[w], form: w, entry: dict[forms[w]] };
    var base = w.replace(/'s$/, "");
    if (base !== w) {
      if (dict[base]) return { kind: "dict", lemma: base, entry: dict[base] };
      if (forms[base] && dict[forms[base]]) return { kind: "form", lemma: forms[base], form: base, entry: dict[forms[base]] };
    }
    var names = (chapter.names || []).map(norm);
    if (names.indexOf(base) >= 0) return { kind: "name", lemma: base, note: (chapter.nameNotes || {})[base] || "" };
    return null;
  }

  /* 一行（或一个选项）的分句：返回 [{en, zh, note, start, end}]，start/end 是该句在整行 en 里的字符区间 */
  function sentenceSpans(en, sents) {
    var out = [], pos = 0;
    (sents || []).forEach(function (s) {
      var i = en.indexOf(s.en, pos);
      if (i < 0) i = pos;
      out.push({ en: s.en, zh: s.zh, note: s.note || "", start: i, end: i + s.en.length });
      pos = i + s.en.length;
    });
    return out;
  }

  /* 测验题：gloss（整题共用）+ glossQ（只给题干）+ glossOpts[k]（只给第 k 个选项）；k = -1 是题干。后者覆盖前者 */
  function quizGloss(q, k) {
    var out = {}, add = function (g) { if (g) for (var key in g) if (Object.prototype.hasOwnProperty.call(g, key)) out[key] = g[key]; };
    add(q.gloss); if (k < 0) add(q.glossQ); else add(q.glossOpts && q.glossOpts[k]);
    return out;
  }
  /* ---------- 单词发音：念哪个 ----------
     speakInfo(点的词, 释义条目 | null) -> {key, text}
       - 释义是「短语：解释」写法（冒号前面全是英文，且包含点的这个词，如 leans in：凑近 / Sea-Tac：… / p.m.：…）→ 念整个短语；
       - 否则念玩家点到的这个词形本身（leans 就念 leans，缩写 let's/hasn't 原样）。
       key = 小写规范化（清单里的键）；text = 给语音合成的原文（保留短语原来的大小写）。
     wordFile(清单, 点的词, 释义条目) -> 文件路径 | null：先找「同形异音」变体键（"read@/red/"：释义里含 /red/ 就用它），再找基本键。没有文件 = null（界面不显示喇叭） */
  var PHRASE_RE = /^([A-Za-z][A-Za-z'’ .\-…,]*?)\s*[?？]?\s*[：:]/;
  function speakInfo(word, entry) {
    var w = norm(word), zh = entry && entry[2] != null ? String(entry[2]) : "";
    var m = PHRASE_RE.exec(zh);
    if (m) {
      var ph = m[1].replace(/\s+/g, " ").replace(/[\s…,]+$/, "").trim();
      if (ph && tokens(ph).some(function (t) { return t.word === w; })) return { key: norm(ph), text: ph };
    }
    return { key: w, text: w };
  }
  var _idxFor = null, _idx = null;
  function variantIndex(words) {
    if (_idxFor === words) return _idx;
    var idx = Object.create(null);      // 词表里有 constructor/__proto__ 这类键也不能抛错
    Object.keys(words).forEach(function (k) {
      var i = k.indexOf("@"); if (i < 0) return;
      (idx[k.slice(0, i)] = idx[k.slice(0, i)] || []).push([k.slice(i + 1), words[k]]);
    });
    _idxFor = words; _idx = idx;
    return idx;
  }
  function wordFile(words, word, entry) {
    if (!words || typeof words !== "object") return null;
    var key = speakInfo(word, entry).key, vs = variantIndex(words)[key], zh = entry && entry[2] != null ? String(entry[2]) : "";
    if (vs) for (var i = 0; i < vs.length; i++) if (zh.indexOf(vs[i][0]) >= 0) return vs[i][1];
    return Object.prototype.hasOwnProperty.call(words, key) ? words[key] : null;
  }
  root.GameLookup = { speakInfo: speakInfo, wordFile: wordFile, quizGloss: quizGloss, tokens: tokens, words: words, tokenAt: tokenAt, resolve: resolve, norm: norm, sentenceSpans: sentenceSpans };
  if (typeof module !== "undefined") module.exports = root.GameLookup;
})(typeof window !== "undefined" ? window : globalThis);
