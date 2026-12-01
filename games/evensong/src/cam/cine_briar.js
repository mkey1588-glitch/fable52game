// The Briar Cloister's cutscenes: the same engine as the first fight's (src/cam/cine.js: the timeline, the camera rig,
// the stage), other pieces (src/cine/briar.js: the opening, the bloom, the ending, the picture behind the title). The
// rescue is the game's, not a fight's: it is the same one.
import { Cine as Base, ASSETS as BASE_ASSETS } from './cine.js';
import { buildRescue } from '../cine/rescue.js';
import { buildOpening, buildBloom, buildEnding, BriarTitle } from '../cine/briar.js';

// (his score's cue times: the cutscenes are cut to them)
export const ASSETS = Object.assign({}, BASE_ASSETS, { 'cine.music.briar': { url: 'assets/audio/music_briar/music.json', type: 'json', optional: true } });

export class Cine extends Base {
  constructor(ctx) {
    super(ctx, {
      build: { intro: buildOpening, phase2: buildBloom, ending: buildEnding, rescue: buildRescue },
      section: { intro: 'intro', phase2: 'turn', ending: 'ending' },      // the sections of his score each is cut to (the same names as the first fight's: src/audio/audio.js plays his in his chapter)
      Title: BriarTitle,
    });
  }
}
