/* 06-staging.js : where everything stands, shot by shot, in film px (1920x1080 at camera rest:
   camera {x:960, y:540, z:1} shows world 0..1920 x 0..1080). Backgrounds, characters, effects and
   camera all read these marks so that a wingtip painted by one owner lands on a neck drawn by another.
   scale = film px per rig unit for a full-size pelican (the small one is drawn at scale * 0.62).
   light = unit vector pointing TOWARD the light in screen space. Director-owned. */
'use strict';
(function () {
  const { crom, lerp, clamp, key } = PEL;
  const ST = PEL.STAGE = {}, U = t => PEL.ride.units(t);
  PEL.cast = { hero: {}, mis: {} };                      // performances register here: cast.hero[shotId], cast.mis[shotId]
  const SMALL = ST.SMALL = 0.55;                         // the newborn's size relative to him

  /* s01  town and bell, pre-dawn wide. No characters. The bell hangs in the tower's open arch. */
  ST.s01 = { set: 'town', grade: 'dawn', horizon: 640, tower: { x: 1240, base: 800, top: 180 }, bell: { x: 1240, y: 318, r: 46 }, hisWindow: [468, 706], light: [.3, -.95] };

  /* s02  the eye. Rig scale 48: the eyeball is 280 px across. */
  ST.s02 = { set: 'eye', grade: 'dawn', scale: 48, head: [741, 612], light: [.75, -.66] };

  /* s03  the long breath out. He sits on the edge of his bed, profile, the window ahead of him (screen right). */
  ST.s03 = { set: 'room', grade: 'dawn', scale: 5.4, root: [820, 705], seatY: 880, window: [1420, 120, 380, 470], light: [.8, -.6] };

  /* s04  wheeling the bicycle out along the wall of pinned drawings. Camera tracks with him.
     Sheets: numbered pelican drawings, most crossed out. Internal ids run 47..62; the number lettered on the
     paper is the id minus 10 (no. 37 to no. 52). His own (id 62, lettered no. 52, like the tag "fable 5.2")
     is the only one not crossed out. */
  const sheets = []; for (let i = 0; i < 16; i++) { const n = 47 + i; sheets.push({ n, x: 470 + i * 196 + (PEL.h2(i, 4) - .5) * 40, y: 300 + (PEL.h2(i, 5) - .5) * 150 + (i % 2) * 150, w: 150 + PEL.h2(i, 6) * 26, h: 190 + PEL.h2(i, 7) * 30, tilt: (PEL.h2(i, 8) - .5) * .16, crossed: n !== 62 }); }
  ST.s04 = { set: 'wall', grade: 'dawn2', scale: 3.4, ground: 900, wallTop: 130, door: [150, 380], sheets, bikeX: t => 430 + (U(t) - U(6.4)) * 3.4, light: [.6, -.8] };

  /* s05  close on the wall: the sheet lettered no. 51 (crossed out) fills the middle; no. 50 to its left, his own
     no. 52 at the right edge. His wingtip comes in from lower left, rests on 51, lets go. */
  ST.s05 = { set: 'wallCU', grade: 'dawn2', hand: { scale: 12 }, sheet: [1000, 230, 480, 620], touch: [1170, 590], light: [.6, -.8] };

  /* s06  coast road, extreme wide. He crosses the middle distance, small. */
  const road6 = crom([[-160, 985], [160, 925], [480, 862], [800, 818], [1100, 790], [1380, 770], [1640, 742], [1900, 700], [2100, 668]], 10);
  function roadY6(x) { let i = 0; while (i < road6.length - 2 && road6[i + 1][0] < x) i++; const a = road6[i], b = road6[i + 1]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); }
  ST.s06 = {
    set: 'roadWide', grade: 'gold', road: road6, roadY: roadY6,
    half: x => lerp(46, 20, clamp(x / 1900, 0, 1)),                      // half width of the road in px
    scale: x => lerp(.72, .56, clamp(x / 1900, 0, 1)),
    bikeX: t => 430 + (U(t) - U(14.0)) * .64,
    horizon: 560, light: [.85, -.5], washing: [[610, 742]]               // poles of the washing line (x of each pole on the middle hills)
  };

  /* s07  low tracking shot beside the wheels. The camera travels with the bicycle; the world streams past.
     Tracking sets repeat: they must draw for any camera x. World x of the bicycle = units travelled * scale. */
  ST.s07 = { set: 'trackLow', grade: 'gold', scale: 16, ground: 905, bikeX: t => U(t) * 16, bikeScreenX: 900, light: [.85, -.5],
    circler: { d: .45, scale: 3.0, ground: 648, passT: 19.9 } };          // the one pedalling in circles: on a patch of flat ground beyond the road, at layer depth d; it crosses screen centre at passT

  /* s08  medium tracking on him, from the handlebars up; he sits in the left third so the right of frame is
     open. Both misfits are on the open plain behind the road (the set's layer at depth .45), so the world
     carries them right to left across frame: each is seen ahead of him (screen right), slides behind him,
     and comes out behind (screen left).
       circler: ahead 21.2-22.0, hidden behind him 22.0-22.8, behind him 22.8-23.4
       carrier (walking the same way at 1 m/s): ahead 23.4-24.4, hidden 24.5-25.5, behind him 25.5-26.0 */
  ST.s08 = { set: 'trackMed', grade: 'gold', scale: 8.4, ground: 1440, bikeX: t => U(t) * 8.4, bikeScreenX: 600, light: [.85, -.5],
    circler: { d: .45, scale: 2.0, ground: 765, passT: 22.3 }, carrier: { d: .45, scale: 2.1, ground: 790, passT: 24.8, walk: 1.0 } };   // passT = when it crosses screen centre. Sized and placed so their heads pass BELOW his bill: they are hidden only behind his body, never tangled with his head

  /* s09  the bell again. The camera starts on him coming in from screen left and travels right with a slow
     push, to end on the place far ahead on the road where pencil lines are drawing a new pelican: by the cut
     the newborn stands in the right third, big enough to watch it being drawn, with him small at the left
     edge, still coming. Colour begins to drain. World here is wider than a frame: x runs to about 2900. */
  ST.s09 = { set: 'fallWide', grade: ['gold', 'bleach'], scale: 1.3, ground: 800, bikeX: t => 250 + (U(t) - U(26.0)) * 1.3, newborn: [2420, 800], camEnd: 1900, light: [.85, -.5] };   // he is in frame at the cut (x 250) so his reaction to the first bell is seen

  /* s10  the sketch fails to resolve; it tries to ride, tips, falls (impact at T.fall). Medium on the small one. */
  ST.s10 = { set: 'fallMed', grade: 'bleach', scale: 7.0, ground: 930, newborn: [840, 930], fallTo: [1190, 930], light: [.5, -.86] };   // fallTo: where the body comes to rest (the bicycle rests beside it, nearer the start)

  /* s11  brake. Low and close on the front of his bicycle: front wheel, fork, caliper, and (the camera tilts up
     to hold it) the lever under his wingtip at the top of frame. */
  ST.s11 = { set: 'trackBrake', grade: 'bleach', scale: 13, ground: 930, bikeX: t => U(t) * 13, bikeScreenX: 572, light: [.5, -.86] };

  /* s12  his face: the decision. Close: the eye is 140 px across at rig scale 24; the camera pushes in. */
  ST.s12 = { set: 'face', grade: ['bleach', 'dusk'], scale: [24, 30], head: [700, 560], light: [.6, -.8] };

  /* s13  kickstand down; he gets off and kneels by the small one. Medium-wide, locked. */
  ST.s13 = { set: 'fallMed13', grade: 'dusk', scale: 5.0, ground: 960, bike: [470, 960], kneel: [1030, 960], newborn: [1410, 960], light: [.5, -.86] };   // closer: the choice must not happen tiny in the middle of a wide

  /* s14  THE TOUCH. A close two-shot, locked camera, so that both faces and the wing that joins them are in
     one frame. He kneels at screen left (as in s13 and s15): his head is in the upper left, bowed, bill pointing
     down the left side of frame, his eye looking down and right at the small one. His wing-arm comes from the
     lower left, crosses the middle of the frame and the wingtip rests on the small one's nape. The small one
     lies across the bottom right: body low at centre, neck arching up, head and eye at right.
       contact : where the wingtip rests (the nape, just behind the skull)
       flinch(ts): +1 = pulled away. It starts a beat AFTER contact (about 0.12 s): the touch lands, then it flinches.
       sink(ts)  : how far the neck gives under his hand, 0..1 (times about 2.4 of the small one's rig units, downward) */
  ST.s14 = {
    set: 'touch', grade: 'dusk', small: { scale: 9.5, root: [813, 814] }, hero: { scale: 11, head: [300, 240], headAngle: 1.2, shoulder: [150, 1010] }, hand: { scale: 11 }, contact: [1170, 634], light: [.5, -.86],
    sink: function (ts) { const T = PEL.T, t0 = PEL.CUTS[13], con = T.contact - t0, fl1 = T.flinch[1] - t0, l0 = T.lean[0] - t0, l1 = T.lean[1] - t0; return key(ts, [[0, 0], [con, 0], [con + .1, 1, 'out'], [con + .25, .72, 'io'], [fl1 + .1, .8, 'io'], [l0, .7], [l1, .3, 'io'], [6, .34]]); },
    flinch: function (ts) { const T = PEL.T, t0 = PEL.CUTS[13], con = T.contact - t0, fl1 = T.flinch[1] - t0, l0 = T.lean[0] - t0, l1 = T.lean[1] - t0; return key(ts, [[0, 0], [con + .12, 0], [con + .22, 1, 'snap'], [con + .4, .82], [fl1 + .25, .5, 'io'], [l0, .3], [l1, -.55, 'io'], [6, -.6]]); }
  };

  /* s15  the scarf. Two-shot: he kneels at left facing right, the small one sits up at right. He unwinds the
     red scarf and wraps it round the small one's neck (it wears it from T.scarfOn). */
  ST.s15 = { set: 'fallMed15', grade: ['dusk', 'rose'], scale: 5.5, ground: 1010, kneel: [740, 1010], newborn: [1190, 1010], scarfAt: [1232, 842], light: [.45, -.89] };   // scarfAt: where the scarf sits once wrapped (the base of the small one's neck)

  /* s16  his eye, wet. Extreme close-up (rig scale 40). The tear line wells, one long blink clears it. */
  ST.s16 = { set: 'eyeDusk', grade: 'rose', scale: 40, head: [800, 590], light: [.5, -.86] };

  /* s17  over his shoulder. He is seen from behind, large and soft at screen left; the handlebars cross the
     bottom of the frame; down the road the finish gate with its stopwatch and scoreboard. Focus racks from
     him to the gate; he looks; then the handlebars turn away from it (T.bars) and he leans out of frame left. */
  ST.s17 = { set: 'gate', grade: 'rose', back: { scale: 13, head: [520, 430] }, bars: { c: [620, 960], half: 330 }, gate: { x: 1290, y: 470, w: 250, h: 230 }, watch: { x: 1290, y: 318, r: 40 }, vanish: [1290, 560], light: [.3, -.95] };

  /* s18  long final wide, locked. The gate stands in the right foreground with its stopwatch big enough to
     read every tick; the road runs to it from lower left, empty. He rides off the road and away down the
     grass toward the sea (screen left, into depth, getting smaller), the broken ones wobbling behind.
     path(u): u 0..1 along his way; returns [x, y, scale]. End title is lettered in the sky at T.title. */
  const path18 = [[1040, 1000, 2.2], [870, 925, 1.82], [700, 850, 1.45], [545, 784, 1.13], [405, 728, .88], [290, 684, .7], [190, 652, .56]];   // starts near the lens so we can see who is who, then recedes
  ST.s18 = {
    set: 'final', grade: 'rose', horizon: 590, gate: { x0: 1420, x1: 1790, top: 150, ground: 960 }, watch: { x: 1605, y: 300, r: 104 }, board: [1560, 470, 260, 300], light: [-.3, -.95],
    // u < 0 is off screen, back along the road toward the lower right: followers wait there and enter one at a time
    path: function (u) { if (u < 0) { const k = -u * (path18.length - 1), a = path18[0], b = path18[1]; return [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k, a[2] + (a[2] - b[2]) * k]; } u = clamp(u, 0, 1) * (path18.length - 1); const i = Math.min(path18.length - 2, Math.floor(u)), f = u - i, a = path18[i], b = path18[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; },
    heroU: t => clamp((U(t) - U(54.8)) / 560 + .06, 0, 1),               // how far along the path he is; followers trail by .09, .17, .25 ...
    title: [300, 300],
    follow: [.07, .22, .36, .5, .64]                                    // how far behind him each follower rides (newborn, circler, carrier, knot-neck, legs-through)
  };
})();
