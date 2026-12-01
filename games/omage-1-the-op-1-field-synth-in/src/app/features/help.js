// Help key.
//   hold help            quick help for the screen that shows: the four encoders, T1-T4 and a few tips
//   help + another key   what that key does (the key itself is not triggered)
//   shift + help         the built-in guide: chapters on T1-T4, pages on the blue encoder or the arrows
// A view can describe itself with a `help` property (or function returning) {title, enc[4], shift[4], keys[4], tips[]};
// module screens are described from their parameter definitions.
import { DEFS, ORDER } from '../../shared/defs/index.js';
import { paramForEnc } from '../../shared/defs/util.js';
import { CHEAT_SHEET } from '../../ui/input.js';
import { mixerState } from '../modes/mixer.js';

const INST_KEYS = ['SOUND ENGINE', 'ENVELOPE', 'EFFECT', 'LFO'];
const MIXER_KEYS = ['MIXER', 'EQ', 'MASTER EFFECT', 'MASTER OUT'];
const MOD_TITLE = { engine: 'ENGINE', env: 'ENVELOPE', fx: 'EFFECT', lfo: 'LFO' };

const TAPE = {
  title: 'TAPE',
  enc: ['SCRUB THE TAPE', 'LOOP END', 'TAPE SPEED', 'RECORD LEVEL'],
  shift: ['SLIDE THE TAKE', 'LOOP START', 'FINE SPEED', 'RECORD PAN'],
  keys: ['TRACK 1', 'TRACK 2', 'TRACK 3', 'TRACK 4'],
  tips: ['TAP REC, THEN PLAY A KEY TO RECORD - STOP ENDS IT - LIFT, DROP, SCISSORS EDIT', '1 2 LOOP POINTS - 3 LOOP - 4 5 6 TAPE TRICKS - 7 8 MEMO'],
};
const MIXER = [
  {
    title: 'MIXER',
    enc: ['TRACK 1 LEVEL', 'TRACK 2 LEVEL', 'TRACK 3 LEVEL', 'TRACK 4 LEVEL'],
    shift: ['TRACK 1 PAN', 'TRACK 2 PAN', 'TRACK 3 PAN', 'TRACK 4 PAN'],
    keys: MIXER_KEYS,
    tips: ['TAP AN ENCODER OR SHIFT + T1-T4 TO MUTE A TRACK', '7 8 MEMO OF THE FOUR VALUES - SHIFT + MIXER: SOUND PATH'],
  },
  {
    title: 'EQ',
    enc: ['LOW', 'MID', 'HIGH', 'AMOUNT'],
    keys: MIXER_KEYS,
    tips: ['TAP AN ENCODER TO SWITCH ITS BAND ON AND OFF', '7 8 MEMO OF THE FOUR VALUES'],
  },
  null,   // master effect: described from its definition
  {
    title: 'MASTER OUT',
    enc: ['LEFT LEVEL', 'RIGHT LEVEL', 'DRIVE', 'RELEASE'],
    shift: ['STEREO LINK', 'STEREO LINK', '', ''],
    keys: MIXER_KEYS,
    tips: ['DRIVE PUSHES THE MIX INTO THE LIMITER', '7 8 MEMO OF THE FOUR VALUES'],
  },
];
const TEMPO = {
  title: 'TEMPO',
  enc: ['TEMPO IN BPM', 'SYNC MODE', 'TAPE SPEED', 'METRONOME LEVEL'],
  shift: ['0.1 BPM STEPS', '1/16 SYNC', 'FINE SPEED', ''],
  keys: ['', '', '', ''],
  tips: ['TAP THE TEMPO KEY IN TIME TO SET THE TEMPO', 'ARROWS NUDGE WHILE HELD - TAP ORANGE: CLICK SOUND'],
};
const PRESETS = {
  title: 'PRESETS',
  enc: ['FOLDER', 'PRESET (PLAYS AS YOU SCROLL)', '', ''],
  keys: ['SHIFT: NEW FOLDER', 'RENAME', '', 'DELETE'],
  tips: ['TAP AN ENCODER OR THE SAME SOUND KEY TO LOAD', 'LIFT AND DROP MOVE A PRESET TO A FOLDER'],
};
const TAPES = {
  title: 'TAPES',
  enc: ['MACHINE - TAP: RENAME', 'TAPE - TAP: LOAD', 'TAP: NEW TAPE', 'TAP TWICE: ERASE'],
  keys: ['', '', '', ''],
  tips: ['EIGHT TAPES, EACH KEEPS ITS OWN MACHINE AND PLACE', 'SHIFT + TAPE CLOSES THE LIST'],
};
const BROWSER = {
  title: 'LIST',
  enc: ['SCROLL - TAP: CHOOSE', '', '', ''],
  keys: ['', '', '', ''],
  tips: ['THE KEY THAT OPENED THE LIST ALSO CONFIRMS'],
};
const GENERIC = {
  title: 'HELP',
  enc: ['', '', '', ''],
  keys: ['', '', '', ''],
  tips: ['SYNTH DRUM TAPE MIXER CHOOSE A MODE', 'SHIFT + HELP OPENS THE GUIDE'],
};

// help + key
const TOPICS = {
  synth: ['SYNTH', 'SYNTHESIZER MODE: THE KEYS PLAY THE SYNTH.', 'T1 ENGINE - T2 ENVELOPE - T3 EFFECT - T4 LFO', '1-8 SELECT A SOUND', 'SHIFT + SYNTH: BACK TO THE SAVED SOUND'],
  drum: ['DRUM', 'DRUM MODE: EVERY KEY IS ITS OWN SOUND.', 'T1 ENGINE - T2 ENVELOPE - T3 EFFECT - T4 LFO', '1-8 SELECT A KIT', 'SHIFT + DRUM: BACK TO THE SAVED KIT'],
  tape: ['TAPE', 'FOUR TRACK TAPE, SIX MINUTES.', 'T1-T4 CHOOSE THE TRACK', 'TAPE + ARROWS: UNDO / REDO', 'SHIFT + TAPE: THE EIGHT TAPES'],
  mixer: ['MIXER', 'T1 LEVELS AND PAN - T2 EQ', 'T3 MASTER EFFECT - T4 MASTER OUT', 'SHIFT + MIXER: SOUND PATH'],
  t1: ['T1', 'FIRST PAGE OF THE MODE: ENGINE, TRACK 1, MIXER.', 'SHIFT + T1 CHOOSES THE ENGINE.'],
  t2: ['T2', 'SECOND PAGE: ENVELOPE, TRACK 2, EQ.'],
  t3: ['T3', 'THIRD PAGE: EFFECT, TRACK 3, MASTER EFFECT.', 'PRESS AGAIN TO SWITCH THE EFFECT ON AND OFF.', 'SHIFT + T3 CHOOSES THE EFFECT.'],
  t4: ['T4', 'FOURTH PAGE: LFO, TRACK 4, MASTER OUT.', 'PRESS AGAIN TO SWITCH THE LFO ON AND OFF.', 'SHIFT + T4 CHOOSES THE LFO.'],
  seq: ['SEQUENCER', 'SHOWS THE SEQUENCER OF THE INSTRUMENT.', 'PRESS AGAIN TO SWITCH IT ON AND OFF.', 'SHIFT + SEQ CHOOSES ANOTHER ONE.'],
  mic: ['INPUT', 'SWITCHES THE INPUT ON AND OFF, OR GETS A SAMPLER', 'READY TO RECORD.', 'SHIFT + MIC: SOURCE, GAIN AND THRESHOLD.'],
  com: ['COM', 'OUTPUT AND MIXDOWN.', 'SHIFT + COM: MIDI, SYSTEM SETTINGS, STORAGE.'],
  tempo: ['TEMPO', 'TEMPO, SYNC, TAPE SPEED AND METRONOME.', 'TAP THE KEY IN TIME TO SET THE TEMPO.'],
  lift: ['LIFT', 'TAPE: PICKS UP THE TAKE UNDER THE HEAD.', 'SHIFT + LIFT TAKES ALL FOUR TRACKS.', 'IN LISTS IT PICKS UP THE HIGHLIGHTED ITEM.'],
  drop: ['DROP', 'TAPE: PUTS THE LIFTED TAKE DOWN AT THE HEAD.', 'SHIFT + DROP MIXES IT WITH WHAT IS THERE.', 'SYNTH / DRUM: SHIFT + DROP RANDOMIZES THE SOUND.'],
  split: ['SCISSORS', 'TAPE: CUTS THE TAKE AT THE HEAD.', 'SHIFT + SCISSORS JOINS IT WITH THE NEXT ONE.'],
  rec: ['RECORD', 'TAP IT, OR HOLD IT, THEN PLAY A KEY OR PRESS PLAY:', 'RECORDS UNTIL STOP. WHILE THE TAPE PLAYS: HOLD TO PUNCH IN.', 'SHIFT + REC ARMS: PLAY THEN COUNTS IN ONE BAR.'],
  play: ['PLAY', 'STARTS THE TAPE.', 'SHIFT + PLAY PLAYS BACKWARDS.'],
  stop: ['STOP', 'STOPS THE TAPE AND EVERY NOTE.', 'SHIFT + STOP CHANGES THE TAPE GRID.'],
  left: ['ARROW LEFT', 'SYNTH: OCTAVE DOWN.', 'TAPE: REWIND WHILE HELD, SHIFT: ONE GRID LINE BACK.', 'TEMPO: SLOWER WHILE HELD.'],
  right: ['ARROW RIGHT', 'SYNTH: OCTAVE UP.', 'TAPE: WIND WHILE HELD, SHIFT: ONE GRID LINE ON.', 'TEMPO: FASTER WHILE HELD.'],
};
const SOUND_KEY = ['SOUND KEYS 1-8', 'SYNTH / DRUM: SELECT A SOUND. HOLD TWO SECONDS TO', 'SAVE A SNAPSHOT. SHIFT + KEY: PRESET BROWSER.', 'TAPE: 1 2 LOOP POINTS, 3 LOOP, 4 5 6 TRICKS, 7 8 MEMO.', 'MIXER: 7 8 MEMO.'];

const SEQ_TEXT = {
  arpeggio: 'HELD NOTES, ONE AFTER THE OTHER',
  endless: 'STEP IN A LINE, THEN PLAY IT FROM ANY KEY',
  finger: 'A PATTERN UNDER EVERY KEY',
  hold: 'KEEPS YOUR NOTES RINGING',
  pattern: 'SIXTEEN STEP GRID',
  sketch: 'DRAW THE MELODY',
  tombola: 'NOTES BOUNCE AROUND A DRUM',
};

/** Chapters of the guide. A line is [left, right] or a plain string. */
function chapters() {
  const seq = ORDER.seq.map((id) => [DEFS.seq[id].name, SEQ_TEXT[id] || '']);
  const caps = (groups) => groups.map((gr) => gr.join(' ')).join('  ').toUpperCase().replace('⌫', 'BKSP');
  const keys = CHEAT_SHEET.map(([groups, text]) => [caps(groups), text === 'this panel' ? 'the key map panel of the page' : text]);
  return [
    { tab: 'BASICS', pages: [
      { title: 'QUICK START', lines: [
        ['SYNTH  DRUM', 'PICK AN INSTRUMENT AND PLAY THE KEYS'],
        ['1 - 8', 'EIGHT SOUNDS FOR EACH INSTRUMENT'],
        ['T1 - T4', 'ENGINE, ENVELOPE, EFFECT, LFO'],
        ['ENCODERS', 'FOUR COLOURS, FOUR VALUES ON THE SCREEN'],
        ['TAPE', 'FOUR TRACK RECORDER, SIX MINUTES LONG'],
        ['MIXER', 'LEVELS, EQ, MASTER EFFECT, OUTPUT'],
        ['HOLD HELP', 'HELP FOR THE SCREEN YOU SEE'],
        ['HELP + KEY', 'WHAT THAT KEY DOES'],
      ] },
      { title: 'SOUNDS', lines: [
        ['1 - 8', 'SELECT A SOUND'],
        ['HOLD 1 - 8', 'TWO SECONDS: SAVE A SNAPSHOT'],
        ['SHIFT + 1 - 8', 'PRESET BROWSER'],
        ['SHIFT + T1', 'CHOOSE THE ENGINE'],
        ['SHIFT + T3  T4', 'CHOOSE THE EFFECT / THE LFO'],
        ['T3  T4 AGAIN', 'EFFECT / LFO ON AND OFF'],
        ['SHIFT + DROP', 'RANDOMIZE THE SOUND'],
        ['SHIFT + SYNTH', 'BACK TO THE SAVED SOUND (ALSO DRUM)'],
        ['← →', 'SYNTH: OCTAVE DOWN / UP'],
      ] },
      { title: 'SHIFT', lines: [
        ['SHIFT', 'HOLD IT, OR TAP IT TO LATCH FOR ONE KEY'],
        ['+ ENCODER', 'SECOND VALUE, OR FINE STEPS'],
        ['+ SEQ', 'CHOOSE A SEQUENCER'],
        ['+ TAPE', 'THE EIGHT TAPES AND FOUR MACHINES'],
        ['+ MIXER', 'SOUND PATH OVERVIEW'],
        ['+ MIC', 'INPUT SETTINGS'],
        ['+ COM', 'MIDI, SYSTEM SETTINGS, STORAGE'],
        ['+ HELP', 'THIS GUIDE'],
      ] },
    ] },
    { tab: 'TAPE', pages: [
      { title: 'RECORDING', lines: [
        ['T1 - T4', 'CHOOSE THE TRACK'],
        ['REC, THEN PLAY', 'TAP OR HOLD REC: RECORDS UNTIL STOP'],
        ['REC + A KEY', 'THE TAPE STARTS WITH YOUR FIRST NOTE'],
        ['SHIFT + REC', 'ARM: PLAY THEN COUNTS IN ONE BAR'],
        ['STOP', 'STOPS THE TAPE AND EVERY NOTE'],
        ['← →', 'WIND WHILE HELD'],
        ['SHIFT + ← →', 'JUMP TO THE NEXT GRID LINE'],
        ['ORANGE', 'RECORD LEVEL (SHIFT: PAN)'],
      ] },
      { title: 'EDITING', lines: [
        ['LIFT', 'PICK UP THE TAKE UNDER THE HEAD'],
        ['DROP', 'PUT IT DOWN AT THE HEAD'],
        ['SCISSORS', 'CUT THE TAKE AT THE HEAD'],
        ['SHIFT + LIFT', 'LIFT ALL FOUR TRACKS'],
        ['SHIFT + DROP', 'DROP AND MIX WITH WHAT IS THERE'],
        ['SHIFT + SCISSORS', 'JOIN TWO TAKES'],
        ['TAPE + ← →', 'UNDO / REDO'],
        ['BLUE', 'SCRUB (SHIFT: SLIDE THE TAKE)'],
      ] },
      { title: 'LOOPS AND TRICKS', lines: [
        ['1  2', 'LOOP START / END AT THE HEAD'],
        ['3', 'LOOP ON AND OFF'],
        ['OCHRE', 'LOOP END (SHIFT: LOOP START)'],
        ['4  5  6', 'HOLD: TAPE STOP, REVERSE, CHOP'],
        ['7  8', 'MEMO OF SPEED AND LOOP (SHIFT STORES)'],
        ['GRAY', 'TAPE SPEED IN SEMITONES (SHIFT: FINE)'],
        ['SHIFT + PLAY', 'PLAY BACKWARDS'],
        ['SHIFT + STOP', 'GRID: BAR, 1/2, 1/4, 1/8'],
      ] },
    ] },
    { tab: 'PLAY', pages: [
      { title: 'SEQUENCERS', lines: [
        ['SEQ', 'SHOW THE SEQUENCER, AGAIN: ON / OFF'],
        ['SHIFT + SEQ', 'CHOOSE ONE OF THESE:'],
        ...seq,
      ] },
      { title: 'TEMPO', lines: [
        ['TEMPO', 'TEMPO SCREEN, TAP AGAIN IN TIME TO SET IT'],
        ['BLUE', 'BPM (SHIFT: 0.1 STEPS)'],
        ['OCHRE', 'SYNC: FREE, BEAT MATCH, MIDI, PULSE'],
        ['GRAY', 'TAPE SPEED'],
        ['ORANGE', 'METRONOME LEVEL, TAP: CLICK SOUND'],
        ['← →', 'NUDGE THE TEMPO WHILE HELD'],
      ] },
      { title: 'SAMPLING', lines: [
        ['SHIFT + MIC', 'INPUT: SOURCE, GAIN, THRESHOLD'],
        ['MIC', 'INPUT ON / OFF, OR READY TO SAMPLE'],
        ['SAMPLER', 'SYNTH ENGINE THAT PLAYS A RECORDING'],
        ['DRUM SAMPLER', 'ONE RECORDING CUT UP OVER THE KEYS'],
        ['TO SAMPLE', 'PRESS MIC, THEN HOLD A KEY WHILE THE'],
        ['', 'SOUND PLAYS. LET GO TO FINISH.'],
        ['FILES', 'DROP AN AUDIO FILE ON THE PAGE TO LOAD IT'],
        ['COM', 'OUTPUT: RECORD A MIXDOWN OF THE TAPE'],
      ] },
      { title: 'MIDI AND MOTION', lines: [
        ['SHIFT + COM', 'CONNECTIONS AND SETTINGS'],
        ['T1 SYS', 'VELOCITY, DETUNE, BRIGHTNESS, MIDI, MONITOR'],
        ['T2 CTRL', 'KEYS AND ENCODERS SEND MIDI'],
        ['T3 LIST', 'CONNECTED DEVICES AND THEIR FILTERS'],
        ['T4 DISK', 'STORAGE, BACKUP, RESTORE, RESET'],
        ['MIDI IN', 'NOTES PLAY THE ACTIVE SOUND, CC 80 IS TEMPO'],
        ['MOTION', 'TILT MOVES THE ELEMENT LFO AND THE TOMBOLA'],
      ] },
    ] },
    { tab: 'KEYS', pages: [
      { title: 'COMPUTER KEYBOARD 1', lines: keys.slice(0, 6) },
      { title: 'COMPUTER KEYBOARD 2', lines: keys.slice(6) },
    ] },
  ];
}

function fit(g, str, x, y, size, maxW, color, align = 'left') {
  const w = g.textWidth(str, size);
  g.text(str, x, y, { size: w > maxW ? (size * maxW) / w : size, color, align });
}

export function install(app) {
  let held = false, topic = null, guide = null, lit = false;
  const eaten = new Set();

  function fromDef(def, title, keys, tips) {
    const enc = [], shift = [];
    let any = false;
    for (let i = 0; i < 4; i++) {
      const p = paramForEnc(def, i, false), q = paramForEnc(def, i, true);
      enc.push(p ? String(p.label || p.id) : '');
      shift.push(q ? String(q.label || q.id) : p ? 'FINE STEPS' : '');
      if (q) any = true;
    }
    return { title, enc, shift: any ? shift : null, keys, tips };
  }

  /** What the screen that shows right now does. */
  function describe() {
    const v = app.view(), st = app.state, mode = st.mode;
    if (v.help) return typeof v.help === 'function' ? v.help() : v.help;
    if (v.tempo) return TEMPO;
    if (v.presets) return PRESETS;
    if (v.tapeBrowser) return TAPES;
    if (v.seq && st.seq[v.inst] && DEFS.seq[st.seq[v.inst].type]) {
      const def = DEFS.seq[st.seq[v.inst].type];
      return fromDef(def, def.name + ' SEQUENCER', ['', '', '', ''], ['SEQ KEY: ON AND OFF - SHIFT + SEQ: CHOOSE ANOTHER', 'PLAY THE KEYS TO FEED IT']);
    }
    if (v.list) return BROWSER;
    if (v.inst && v.mod) {
      const p = app.patch(v.inst), kind = v.mod === 'engine' ? (v.inst === 'drum' ? 'drum' : 'engine') : v.mod;
      const def = v.mod === 'env' ? DEFS.env[v.inst] : DEFS[kind][p[v.mod].type];
      if (def) {
        const name = v.mod === 'env' ? v.inst.toUpperCase() + ' ENVELOPE' : `${def.name} ${MOD_TITLE[v.mod]}`;
        const tips = v.mod === 'engine' ? ['SHIFT + T1: CHOOSE THE ENGINE - 1-8: SOUNDS', 'SHIFT + 1-8: PRESETS' + (v.inst === 'synth' ? ' - ARROWS: OCTAVE' : '')]
          : v.mod === 'env' ? ['SHAPES THE LEVEL OF EVERY NOTE', 'HOLD SHIFT FOR THE SECOND ROW OF VALUES']
            : [`PRESS T${v.mod === 'fx' ? 3 : 4} AGAIN TO SWITCH IT ON AND OFF`, `SHIFT + T${v.mod === 'fx' ? 3 : 4}: CHOOSE ANOTHER ONE`];
        return fromDef(def, name, INST_KEYS, tips);
      }
    }
    if (mode === 'tape' && !app.overlay) return TAPE;
    if (mode === 'mixer' && !app.overlay) {
      const page = Math.max(0, Math.min(3, st.page.mixer | 0));
      if (MIXER[page]) return MIXER[page];
      const def = DEFS.fx[mixerState(app).fx.type];
      if (def) return fromDef(def, def.name + ' MASTER EFFECT', MIXER_KEYS, ['PRESS T3 AGAIN TO SWITCH IT ON AND OFF', 'SHIFT + T3: CHOOSE ANOTHER ONE']);
    }
    return GENERIC;
  }

  function panel(g) {
    const P = g.pal;
    g.rect(0, 0, 320, 160, '#000', { fill: true });
    g.rect(3.5, 3.5, 313, 153, P.dark, { r: 6 });
  }

  function drawQuick(g) {
    const P = g.pal, sh = app.shift;
    let d;
    try { d = describe(); } catch (e) { d = GENERIC; }
    panel(g);
    g.text('HELP', 13, 14.5, { size: 6, color: P.slate });
    fit(g, d.title || '', 40, 14.5, 7, 150, P.white);
    g.text('SHIFT + HELP: GUIDE', 307, 14.5, { size: 4.6, color: P.slate, align: 'right' });
    g.line(10, 24.5, 310, 24.5, P.dark);
    const hasShift = !!(d.shift && d.shift.some(Boolean));
    for (let i = 0; i < 4; i++) {
      const y = 35.5 + i * 13.6, a = (d.enc && d.enc[i]) || '', b = (hasShift && d.shift[i]) || '';
      g.circle(17, y, 3.8, a || b ? g.enc(i) : P.dark, { fill: true });
      if (a) fit(g, a, 27, y, 6.5, hasShift ? 126 : 280, sh && hasShift ? g.enc(i, 'encDim') : g.enc(i, 'encBright'));
      else if (!b) g.text('-', 27, y, { size: 6.5, color: P.dark });
      if (b) {
        g.text('SHIFT', 162, y, { size: 4.6, color: sh ? P.white : P.slate });
        fit(g, b, 186, y, 6.5, 120, sh ? g.enc(i, 'encBright') : g.enc(i));
      }
    }
    g.line(10, 85.5, 310, 85.5, P.dark);
    const keys = d.keys || [];
    for (let i = 0; i < 4; i++) {
      const x = 13 + i * 75, k = keys[i] || '';
      g.pill(x + 9, 97.5, 18, 'T' + (i + 1), k ? P.white : P.dark, { active: !!k, h: 9 });
      if (k) fit(g, k, x, 109.5, 5.4, 70, P.white);
    }
    const tips = d.tips || [];
    for (let i = 0; i < tips.length && i < 2; i++) fit(g, tips[i], 13, 127.5 + i * 12, 5.4, 294, P.slate);
  }

  function drawTopic(g) {
    const P = g.pal, lines = TOPICS[topic] || (/^s[1-8]$/.test(topic) ? SOUND_KEY : ['SHIFT', 'HOLD IT FOR THE SECOND FUNCTION OF A KEY OR ENCODER.', 'TAP IT TO LATCH IT FOR THE NEXT KEY.']);
    panel(g);
    g.text('HELP', 13, 14.5, { size: 6, color: P.slate });
    g.text(lines[0], 40, 14.5, { size: 7, color: P.white });
    g.line(10, 24.5, 310, 24.5, P.dark);
    for (let i = 1; i < lines.length; i++) fit(g, lines[i], 13, 26 + i * 15, 6.2, 294, i === 1 ? P.white : g.enc(1, 'encBright'));
    g.text('PRESS ANOTHER KEY WHILE HELP IS HELD', 13, 142, { size: 5, color: P.slate });
  }

  // ── the guide ──
  function openGuide() {
    const ch = chapters(), flat = [];
    ch.forEach((c, ci) => c.pages.forEach((p) => flat.push({ ...p, ci })));
    let page = 0;
    const turn = (d) => { page = Math.max(0, Math.min(flat.length - 1, page + d)); };
    guide = {
      guide: true,
      draw(g) {
        const P = g.pal, p = flat[page], n = p.lines.length, pitch = n > 8 ? 11.3 : 12.4;
        g.text(p.title, 12, 13.5, { size: 8, color: P.white });
        const inCh = ch[p.ci].pages.length, first = flat.findIndex((x) => x.ci === p.ci);
        g.text(`${page - first + 1} / ${inCh}`, 308, 13.5, { size: 5.5, color: P.slate, align: 'right' });
        g.line(12, 22.5, 308, 22.5, P.dark);
        for (let i = 0; i < n; i++) {
          const ln = p.lines[i], y = 32 + i * pitch;
          if (typeof ln === 'string') fit(g, ln, 12, y, 6, 296, P.white);
          else { fit(g, ln[0], 12, y, 6, 86, g.enc(1, 'encBright')); fit(g, ln[1], 104, y, 6, 204, P.white); }
        }
        for (let i = 0; i < 4; i++) g.pill(40 + i * 80, 147.5, 62, ch[i].tab, g.enc(0, i === p.ci ? 'encBright' : 'enc'), { active: i === p.ci, h: 11 });
        // page dots of the chapter
        for (let k = 0; k < inCh; k++) g.circle(160 - (inCh - 1) * 4 + k * 8, 134.5, 1.5, k === page - first ? g.enc(0, 'encBright') : P.dark, { fill: true });
      },
      enc(i, ticks) { if (i === 0) turn(ticks); },
      key(id, down) {
        const m = /^t([1-4])$/.exec(id);
        if (m) { if (down) page = flat.findIndex((x) => x.ci === +m[1] - 1); return true; }
        if (id === 'left' || id === 'right') { if (down) turn(id === 'left' ? -1 : 1); return true; }
        return false;
      },
      get page() { return page; },
      get pages() { return flat.length; },
    };
    app.openOverlay(guide);
  }
  const guideOpen = () => !!guide && app.overlay === guide;

  // The help key works on every screen, so it is taken before the overlays and modes see the keys.
  const handleKey = app.handleKey;
  app.handleKey = function (id, down) {
    if (id === 'help') {
      if (!down) { held = false; topic = null; return; }
      if (guideOpen()) app.closeOverlay();
      else if (app.shift) openGuide();
      else { held = true; topic = null; }
      return;
    }
    if (held && down) { topic = id; eaten.add(id); return; }
    if (!down && eaten.delete(id)) return;
    return handleKey.call(app, id, down);
  };

  app.drawHooks.push((g) => {
    const on = held || guideOpen();
    if (on !== lit) { lit = on; app.lights.setLit('help', 'lit', on); }
    if (!held) return;
    if (topic) drawTopic(g); else drawQuick(g);
  });

  app.help = {
    describe,
    openGuide,
    get held() { return held; },
    get guide() { return guideOpen() ? guide : null; },
  };
}
