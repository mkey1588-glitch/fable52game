// Faceplate geometry on a 17 x 6 grid of square cells (col / row are 1-based, like the hardware drawing).
// Shared by the faceplate builder and the input layer. All sizes are in cell units.
import { KEY_IS_BLACK, NUM_KEYS } from '../shared/constants.js';

export const COLS = 17;
export const ROWS = 6;

/** Body around the key bed: bezel on three sides, a blank strip on the right, a switch tab on the end face. */
export const BODY = { bezel: 0.27, strip: 1.08, tab: 0.18 };
/** Outer size of the whole instrument. */
export const DEVICE = { w: BODY.bezel + COLS + BODY.strip + BODY.tab, h: BODY.bezel * 2 + ROWS };

/** Function keys: id -> [col, row]. */
export const KEY_CELLS = {
  help: [3, 2], tempo: [4, 2], mic: [17, 1], com: [17, 2],
  synth: [1, 3], drum: [2, 3], tape: [3, 3], mixer: [4, 3],
  t1: [5, 3], t2: [6, 3], t3: [7, 3], t4: [8, 3],
  s1: [9, 3], s2: [10, 3], s3: [11, 3], s4: [12, 3], s5: [13, 3], s6: [14, 3], s7: [15, 3], s8: [16, 3],
  seq: [17, 3],
  lift: [1, 4], drop: [2, 4], split: [3, 4],
  rec: [1, 5], play: [2, 5], stop: [3, 5],
  left: [1, 6], right: [2, 6], shift: [3, 6],
};

/** Large parts: [col, row, colSpan, rowSpan]. */
export const BLOCKS = {
  speaker: [1, 1, 2, 2],
  volume: [3, 1, 2, 1],
  display: [5, 1, 4, 2],
  enc0: [9, 1, 2, 2], enc1: [11, 1, 2, 2], enc2: [13, 1, 2, 2], enc3: [15, 1, 2, 2],
};

/** Speaker grille: holes per row, rear to front, on a square pitch. */
export const SPEAKER_ROWS = [7, 11, 11, 13, 13, 13, 13, 13, 13, 13, 11, 11, 7];
export const SPEAKER_PITCH = 0.1295;

/** Level meter windows on the right strip, bottom to top; the last one is the long window at the top. */
export const METER_SLOTS = 17;

/** First column of the musical keyboard and its width in white keys. */
export const KEYBED = { col: 4, whites: 14 };

/**
 * Musical keys. White keys occupy columns 4..17 on rows 5-6; black keys are discs on row 4 centred on the
 * boundary between two white keys. Returns [{index, black, x}] where x is the key centre in cell units
 * measured from the left edge of column 1 (white: col - 0.5, black: boundary).
 */
export function musicalKeys() {
  const keys = [];
  let white = 0;
  for (let i = 0; i < NUM_KEYS; i++) {
    if (KEY_IS_BLACK[i]) keys.push({ index: i, black: true, x: 3 + white });
    else { keys.push({ index: i, black: false, x: 3 + white + 0.5 }); white++; }
  }
  return keys;
}

/**
 * Plates of the black-key row, one per black key: [{index, from, to, at}] in white-key units from the left
 * end of the keyboard. Neighbouring keys of a group share the space between them; the outer plates of a
 * group reach to the next white-key boundary without a black key.
 */
export function blackPlates() {
  const blacks = musicalKeys().filter((k) => k.black).map((k) => ({ index: k.index, at: k.x - 3 }));
  return blacks.map((b, i) => {
    const prev = blacks[i - 1], next = blacks[i + 1];
    return {
      index: b.index, at: b.at,
      from: prev && prev.at === b.at - 1 ? b.at - 0.5 : b.at - 1,
      to: next && next.at === b.at + 1 ? b.at + 0.5 : b.at + 1,
    };
  });
}
