// Turning research notes into text a visitor can read.
//
// The exported data is written by and for the people building the model: summaries carry
// modelling instructions ("Render in fresh white stone"), internal feature ids
// ("bouleuterion_xystus") and working labels ("... (model choice)"). Until the data has
// visitor-facing fields of its own, these helpers strip or rewrite the parts that are not
// meant for the public. They only remove or re-word; they never add claims.

const STOP_WORDS = /^(?:and|or|but|of|the|to|in|at|on|by|for|from|with|into|onto|over|under|until|after|before|between|through|towards?|against|about|a|an|as|its|his|her|their|who|which|that|than|when|where|while|is|are|was|were|be|he|she|they|it|one|two|three|four|five|six|seven|eight|nine|ten|&|-|–|—)$/i;

// Ordinary words the research notes write in capitals for the modellers' attention. Only these
// are lower-cased: an unknown word in capitals may be an acronym (LMT, IAA) and is left alone.
const SHOUTED = new Set(['NOT', 'NEW', 'NO', 'ALL', 'ONLY', 'NEVER', 'ALWAYS', 'ALTERNATIVE', 'CONJECTURAL', 'UNWALLED', 'DEFAULT', 'OPTIONAL',
  'VESSELS', 'SYNOPTIC', 'JOHANNINE', 'CHRONOLOGY', 'BEFORE', 'AFTER', 'WITHOUT', 'OUTSIDE', 'INSIDE', 'OPEN', 'OLD', 'MUST',
  'DID', 'EXIST', 'COMPLETE', 'UNDER', 'CONSTRUCTION', 'DEBATED', 'LATER',
  // headings and stresses in the debate notes
  'AND', 'OR', 'OF', 'THE', 'MODEL', 'AGAINST', 'GARDEN', 'IDENTIFICATION', 'REJECT', 'REJECTED', 'RIVAL', 'ADOPTED', 'LENGTH', 'COLUMNS',
  'FEET', 'ROOF', 'LOCATION', 'FOLLOWED', 'DIMENSIONS', 'TRADITIONAL', 'ASSUMPTION', 'SURFACE', 'LONG', 'MINIMAL', 'NORTH', 'SOUTH', 'EAST',
  'WEST', 'WHICH', 'TOWER', 'BENCH', 'KOKH', 'ROUND', 'SQUARE', 'STONE', 'AUTHENTICITY', 'SITE', 'EXTENT', 'DEPTH', 'DATE', 'DATING', 'FORM']);
const PROPER = { HIPPICUS: 'Hippicus', PHASAEL: 'Phasael', MARIAMME: 'Mariamme' };

function calm(text) {
  return text.replace(/\b[A-Z]{2,}\b/g, (w, offset, whole) => {
    if (PROPER[w]) return PROPER[w];
    if (!SHOUTED.has(w)) return w;
    const opensSentence = /(?:^|[.!?]["')]*\s+)$/.test(whole.slice(0, offset));      // "DEFAULT. On both..." -> "Default. On both..."
    return opensSentence ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase();
  });
}

function capitalise(s) {
  return s.replace(/^(\W*)([a-z])/, (m, lead, c) => lead + c.toUpperCase());
}

/** Cuts at a word boundary, never leaving a dangling "and", "of", "the" and so on. */
export function cutAtWord(text, max) {
  const s = String(text).trim();
  if (s.length <= max) return { text: s, cut: false };
  const words = s.slice(0, max + 1).split(/\s+/);
  words.pop();                                        // the word the limit fell in
  while (words.length > 1 && STOP_WORDS.test(words[words.length - 1])) words.pop();
  let out = words.join(' ').replace(/[\s,;:(\-–—'"]+$/, '');
  // do not stop inside an opened quotation or bracket
  const open = Math.max(out.lastIndexOf('('), out.lastIndexOf(' \''));
  if (open > 8 && !/[)']/.test(out.slice(open + 2))) out = out.slice(0, open).replace(/[\s,;:(\-–—]+$/, '');
  const kept = out.split(/\s+/);
  while (kept.length > 1 && STOP_WORDS.test(kept[kept.length - 1])) kept.pop();
  return { text: kept.join(' '), cut: true };
}

// Notes the modellers left on a label: these are about the build, not about the place.
const LABEL_NOTES = [
  /\s*\((?:model (?:choice|position|line)[^)]*|primary model location|adopted position[^)]*|default (?:place|scene|route)[^)]*|[^)]*\bdefault scene|[^)]*,\s*toggle|[^)]*\bfor contrast only|CONJECTURAL[^)]*|conjectural[^)]*|position conjectural[^)]*|representative[^)]*|rejected|approximate|placeholder|[xy] = [^)]*)\)/gi,
  /\s*[-–—]\s*did not exist\b.*$/i,
  /\s*[-–—;]\s*reference line only\s*$/i,
  /\s*[-–—]\s*(?:(?:location|gate of entry|site|position)\s+)?adopted by the model\b.*$/i,
  /\s*[-–—]\s*(?:conjectural(?: footprint| position)?|approximate|not built by default|overlay only|positions(?: on the model line)?|model line)\s*$/i,
  /\s*[-–—]\s*recommended site:\s*/i,
  /\s*[-–—]\s*modelled as\b.*$/i,
  /,?\s*full L-shape\s*$/i,
  /\s+thalweg\b/i,
];

/** A place name as a visitor should read it: the label without the modellers' working notes. */
export function cleanLabel(label) {
  let s = String(label || '').trim();
  for (const re of LABEL_NOTES) s = s.replace(re, (m) => (/recommended site/i.test(m) ? ', ' : ''));
  s = calm(s).replace(/\s{2,}/g, ' ').replace(/\s+([,;:])/g, '$1').replace(/[\s,;:\-–—]+$/, '');
  return s || String(label || '');
}

/** A name short enough for a label in the view: qualifications and parentheses removed. */
export function shortLabel(label, max = 34) {
  let s = cleanLabel(label);
  if (s.length <= max) return s;
  // (with the brackets gone, a working note that stood before them is at the end and goes too)
  s = cleanLabel(s.replace(/\s*\([^)]*\)/g, '').replace(/\s*\([^)]*$/, '').replace(/\s{2,}/g, ' ').trim());
  if (s.length > max) {
    const colon = s.match(/^(.{4,36}?):\s+/);
    if (colon && !/^(route|alternative|probable|path|road)/i.test(colon[1])) s = colon[1];
    else s = s.split(/\s+[-–—]\s+|;\s+|\s+=\s+|\s+\/\s+|\s+incl\.\s+/)[0].trim();
  }
  if (s.length > max + 4) {
    const comma = s.lastIndexOf(',', max);
    const whole = s;
    s = comma > 12 ? s.slice(0, comma) : cutAtWord(s, max).text;
    // "Eastern Gate at the site | of the Golden Gate": a phrase left without its ending goes too
    if (/^\s+of\b/.test(whole.slice(s.length))) s = s.replace(/\s+(?:at|on|in|by|to|from|near)\s+the\s+\w+$/, '') || s;
    // a quotation that was cut after its last word gets its closing mark back; a name cut in
    // the middle of a phrase ("... of John Hyrcanus the high") says that there was more
    if (/^'/.test(s) && (s.match(/'/g) || []).length % 2 === 1 && whole.charAt(s.length) === '\'') s += '\'';
    else if (comma <= 12 && /^\s+[a-z]/.test(whole.slice(s.length)) && !/^\s+(?:and|or|of|at|on|in|by|to|from|near|with|for)\b/.test(whole.slice(s.length))) s += '…';
  }
  return s || String(label);
}

/**
 * A name for an optional line (an alternative wall, a route): what tells it from its
 * neighbours is kept, where shortLabel() would keep only "Second Wall".
 */
export function lineLabel(label, max = 44) {
  const s = cleanLabel(String(label || '').replace(/\s*\([^)]*\)/g, '')).replace(/\s{2,}/g, ' ').trim() || cleanLabel(label);
  if (s.length <= max) return s;
  const colon = s.indexOf(': ');
  if (colon >= 12 && colon <= max) return s.slice(0, colon);
  const dash = s.search(/\s[-–—]\s/);
  if (dash >= 16 && dash <= max) return s.slice(0, dash);
  const m = s.match(/^(.{12,}?)\s+(?:via|along|from|to the|feeding|between)\s/);
  if (m && m[1].length <= max) return m[1];
  return cutAtWord(s, max).text;
}

/** Text written for visitors (a listed place's summary): shown as it stands, only tidied. */
export function curatedText(raw) {
  return String(raw || '').replace(/\s+/g, ' ').trim();
}

// Words after which a full stop does not end a sentence ("c. 30 CE", "m. Middot", "Ant. 20").
const ABBREVIATION = /(?:^|[\s(\-])(?:c|ca|cf|m|b|t|y|St|vs|no|fig|esp|incl|approx|Ant|War|Matt|ed|eds|vol|pp|p|ff|alt|e\.g|i\.e)$/i;

/** Splits into sentences, keeping the separators so that joining the parts restores the text. */
function sentences(text) {
  const out = [];
  let start = 0;
  const re = /[.!?]+["')\]]*\s+/g;
  let m;
  while ((m = re.exec(text))) {
    if (!/[A-Z'"‘“(]/.test(text.charAt(re.lastIndex))) continue;
    if (ABBREVIATION.test(text.slice(start, m.index))) continue;
    out.push(text.slice(start, re.lastIndex));
    start = re.lastIndex;
  }
  if (start < text.length) out.push(text.slice(start));
  return out;
}

// A clause that tells the modeller what to do rather than telling the visitor what was there.
const INSTRUCTION = new RegExp(`^\\W*(?:${[
  'show(?:n as)?\\b', 'render\\b', 'omit\\b', 'leave (?:out|it)\\b', 'avoid\\b', 'do not\\b', 'don\'?t\\b', 'keep (?:as|it|the)\\b',
  'make (?:it|them|the)\\b', 'use\\b(?! of)', 'if (?:shown|labelled|modelled|built),', 'marker only\\b', 'not modelled\\b', 'mark as\\b',
  'label (?:it|as|only)\\b', 'attach the label\\b', 'model\\b(?! for\\b| of\\b)', 'build\\b', 'place (?:a|the|them|figures)\\b', 'add\\b',
  'draw\\b', 'see chronology notes', 'optional (?:viewer effect|layer|ornament)', 'unverified\\b', 'not the site\\b',
].join('|')})`, 'i');
const INSTRUCTION_TAIL = /(?:\s+[-–—]|:)\s+(?:use|show|render|omit|model|avoid|see chronology notes)\b.*$/i;
const INSTRUCTION_ANYWHERE = /\b(?:only as optional ornament|optional layer, default off)\b/i;

// Opening words that can be re-worded or dropped while keeping what follows.
const REWORD = [
  [/^(\W*)model (as|on|only as)\b/i, (m, lead, how) => `${lead}Modelled ${how.toLowerCase()}`],
  [/^(\W*)(?:if shown|marker only|use|see [a-z]+(?:_[a-z0-9]+)+):\s*/i, '$1'],
];

// References to the builders' own decision log ("D10") and to who owns which marker.
const WORKING_NOTES = [
  [/\s*\((?:decision\s+)?D\d{1,2}\)/g, ''],
  [/,\s*(?:decision\s+)?D\d{1,2}\b/g, ''],
  [/\b(?:decision\s+)?D\d{1,2}\b[;:,]?\s*/g, ''],
  [/\s*\([^()]*\b(?:owned by|route feature)\b[^()]*\)/gi, ''],
];

// A sentence about the project's own workshop: its research files and their copies of a
// place, the people who checked and merged them, where a marker was put, and the coordinates
// they worked in. None of it is about the place.
const WORKSHOP = new RegExp([
  "\\bresearch(?:er)?(?:'s)? (?:files?|footprint)\\b", '\\bquoted by the researcher\\b',
  '\\b(?:passion|appearance|urban|terrain|temple|water(?: environs)?) (?:copy|files?|spec)\\b', '\\bcopy (?:is|was) dropped\\b',
  '\\bverifier\\b', '\\bverification (?:lens(?:es)?|could not)\\b', '\\bIntegrator\\b', '\\bDecision (?:D\\d{1,2}\\s+)?(?:keeps|adopts|follows|places|puts)\\b',
  '\\bno geometry\\b', '\\bthe marker follows\\b', '\\bnot built by default\\b', '\\bis attached here\\b', '\\bdims\\.[a-z]',
  '\\bdata/(?:spec|verify|research)\\b', '^\\W*Conjecture \\([a-z]\\)\\W*$',
  // a point given in the project's own metres: "(34, 377)", "y = -445"
  // (two years in brackets are not a point: both numbers are short, or one is negative)
  '\\(\\s*-?\\d{2,3}\\s*,\\s*-?\\d{2,3}\\s*\\)', '\\(\\s*-\\d{2,4}\\s*,\\s*-?\\d{2,4}\\s*\\)', '\\(\\s*-?\\d{2,4}\\s*,\\s*-\\d{2,4}\\s*\\)',
  '\\b[xy]\\s*=\\s*-?\\d{2,4}\\b',
].join('|'), 'i');
// ... except where the coordinates are only an aside in brackets: then the aside goes
const COORDINATE_ASIDE = /\s*\(\s*x\s*=\s*-?\d+(?:\.\d+)?\s*,\s*y\s*=\s*-?\d+(?:\.\d+)?\s*\)/gi;

// A few phrasings in the research notes take sides more firmly than the evidence does.
const SOFTEN = [
  [/\bstarting from the wrong praetorium\b/gi, 'starting from the Antonia, the less likely site of the praetorium'],
  [/\(probably wrong\)/gi, '(less likely)'],
  [/\bGolgotha was therefore outside the walls\b/g, 'On that line Golgotha lay outside the walls'],
  [/\bshould look\b/gi, 'looked'],
  [/\bthis feature\b/gi, 'this place'],
];

/**
 * Research prose made fit for a visitor: instructions to the modellers are dropped, internal
 * ids are replaced by the names of the places they stand for, shouting is lower-cased, and
 * a summary the exporter cut off mid-sentence ends at its last complete sentence.
 * `nameOf(id, full)` returns a place name for a feature id (its full name if `full`), or nothing.
 */
export function visitorText(raw, nameOf = () => null) {
  let text = String(raw || '').replace(/\s+/g, ' ').replace(COORDINATE_ASIDE, '').trim();
  if (!text) return '';
  const truncated = /(?:\.{3}|…)$/.test(text);
  if (truncated) text = text.replace(/[\s,;:]*(?:\.{3}|…)$/, '');

  const kept = [];
  const parts = sentences(text);
  parts.forEach((sentence, index) => {
    const body = sentence.trim();
    if (WORKSHOP.test(body)) return;
    const end = (body.match(/[.!?]+["')\]]*$/) || [''])[0];
    const clauses = body.slice(0, body.length - end.length).split(/;\s+/).map((clause) => {
      let c = clause;
      for (const [re, to] of REWORD) c = c.replace(re, to);
      if (INSTRUCTION.test(c) || INSTRUCTION_ANYWHERE.test(c)) return '';
      return c.replace(INSTRUCTION_TAIL, '');
    }).filter((c) => c.trim());
    if (!clauses.length) return;
    if (truncated && index === parts.length - 1) {
      // A summary the exporter cut off: its unfinished last sentence goes if others remain;
      // otherwise the unfinished last clause goes, and an ellipsis says there was more.
      if (kept.length) return;
      if (clauses.length > 1) clauses.pop();
      else clauses[0] = cutAtWord(`${clauses[0]} x`, clauses[0].length).text;
      kept.push(`${capitalise(clauses.join('; ')).replace(/[\s,;:\-–—]+$/, '')}…`);
      return;
    }
    kept.push(capitalise(clauses.join('; ')) + (end || '.'));
  });
  text = kept.join(' ');

  text = text.replace(/\s*\(feature ([a-z0-9_]+)\)/gi, (m, id) => (nameOf(id, true) ? ` (${nameOf(id, true)})` : ''));
  text = text.replace(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g, (id) => nameOf(id) || id.replace(/_/g, ' '));
  for (const [re, to] of WORKING_NOTES) text = text.replace(re, to);
  for (const [re, to] of SOFTEN) text = text.replace(re, to);
  return calm(text).replace(/\s{2,}/g, ' ').replace(/\s+([,;.])/g, '$1').trim();
}

const INTERNAL_SOURCE = /\bdata\/(?:spec|verify|research)\b|\bverification (?:lens(?:es)?|notes?)\b|\bverifier\b|^Project verification\b|^(?:Geometry|Levels|Ground levels):\s*(?:data\/|project\b)/i;

/**
 * Sources for display. Bare links become the name of the site they point to (and stay
 * clickable); placeholders such as "general" are dropped.
 */
export function sourceList(sources) {
  const list = Array.isArray(sources) ? sources : (typeof sources === 'string' && sources.trim() ? [sources] : []);
  const out = [];
  const seen = new Set();
  for (const item of list) {
    let s = String(item || '').trim();
    if (!s || /^(general|various|n\/a|none|tbd)\.?$/i.test(s) || /overpass api|project xy|project coordinates/i.test(s)) continue;
    // notes on how a line was found are not part of the citation
    s = s.replace(/\s*\((?:web )?search summary(?: only)?\)/gi, '').replace(/[;,]\s*(?:web )?search summary(?: only)?(?=\)|$)/gi, '').trim();
    // where a monument stands today, as mapped: said plainly
    if (/^OpenStreetMap\b[^.]*\bpresent-day (?:monument|building|church|site)\b/i.test(s)) s = 'Position of the present-day monument: OpenStreetMap';
    else if (/^(?:OSM|OpenStreetMap)\b/i.test(s)) s = 'Positions of present-day landmarks: OpenStreetMap';
    // The project's own bookkeeping is not a source: its data files, and the checks that were
    // run on them. A real source that is cited through them keeps its own name.
    s = s.replace(/,?\s+(?:as (?:reduced|fixed|corrected|placed) by|positions as fixed by|via)\s+(?:the\s+)?[^()]*?(?:verification lens(?:es)?|verifier|data\/\S+)[^()]*(?:\([^()]*\))?\s*$/i, '').trim();
    if (!s || INTERNAL_SOURCE.test(s)) continue;
    // (a web address written without its scheme is a web address all the same; and where a
    // monument stands on a map is not a source for what stood there)
    s = s.replace(/^(?:[a-z0-9-]+\.)+[a-z]{2,}\/\S*/i, (m) => `https://${m}`);
    if (/^Wikipedia coordinates\b/i.test(s)) continue;
    const url = s.match(/https?:\/\/[^\s)]+/);
    if (!url) {
      // (a note left in brackets with nothing to cite: "(Szanton)", "(coords ...)")
      if (/^\([^()]*\)$/.test(s) || seen.has(s)) continue;
      seen.add(s);
      out.push({ text: s, href: null });
      continue;
    }
    let host = '';
    try { host = new URL(url[0]).hostname.replace(/^www\./, ''); } catch { /* not a usable link */ }
    const words = s.replace(/\(?https?:\/\/[^\s)]+\)?/g, '').replace(/\s*,\s*;/g, ';').replace(/\s{2,}/g, ' ').replace(/^(?:and|see|cf\.?)\s+/i, '').replace(/^[\s:;,]+|[\s:;,]+$/g, '').trim();
    // A bare web address, or one with only a note in brackets beside it, names no author and no
    // work: it is a bookmark, not a source, and is left out. (A note in brackets is never
    // offered as the text of a link.)
    if (!words || /^(?:\([^()]*\)[\s;,]*)+$/.test(words) || /^[/?#]/.test(words)) continue;
    if (seen.has(words)) continue;
    seen.add(words);
    out.push({ text: words, href: host ? url[0] : null, host });
  }
  return out;
}
