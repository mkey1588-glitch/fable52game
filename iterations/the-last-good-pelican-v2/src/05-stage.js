/* 05-stage.js : the film's one clock. Cut list, story timings, bicycle kinematics, wind.
   Picture AND sound read these same numbers, so a brake squeak can never drift off the brake.
   Director-owned: builders read it, they do not edit it. */
'use strict';
(function () {
  const { clamp, lerp, smooth } = PEL;

  // 18 shots. Every cut sits on the 60 fps grid and on the 12-drawings grid.
  PEL.CUTS = [0, 2.6, 4.6, 6.4, 10.6, 14.0, 18.4, 21.2, 26.0, 29.2, 32.0, 33.8, 38.0, 41.4, 47.2, 49.4, 50.6, 54.8, 60];
  PEL.SHOTS = [
    { id: 's01', name: 'town and bell, pre-dawn wide' },
    { id: 's02', name: 'eye opens, extreme close-up' },
    { id: 's03', name: 'the long breath out, medium' },
    { id: 's04', name: 'wheeling the bicycle past the wall of drawings, tracking' },
    { id: 's05', name: 'wingtip on a drawing, close-up' },
    { id: 's06', name: 'coast road, golden hour, extreme wide' },
    { id: 's07', name: 'low tracking shot beside the wheels' },
    { id: 's08', name: 'riding, medium tracking: eyes to them, away, back' },
    { id: 's09', name: 'the bell; a new pelican is sketched into being, wide' },
    { id: 's10', name: 'the sketch fails to resolve and falls, medium' },
    { id: 's11', name: 'brake, low close-up' },
    { id: 's12', name: 'his face: the decision, close-up push-in' },
    { id: 's13', name: 'kickstand, he kneels, medium-wide' },
    { id: 's14', name: 'THE TOUCH, extreme close-up, locked camera' },
    { id: 's15', name: 'the scarf, two-shot' },
    { id: 's16', name: 'his eye, wet; he blinks it away, extreme close-up' },
    { id: 's17', name: 'over the shoulder: the finish gate and its stopwatch; he turns the handlebars' },
    { id: 's18', name: 'long final wide: into the grass toward the sea; the stopwatch ticks on' }
  ];
  PEL.SHOTS.forEach((s, i) => { s.i = i; s.t0 = PEL.CUTS[i]; s.t1 = PEL.CUTS[i + 1]; });
  PEL.shotAt = function (t) { t = clamp(t, 0, PEL.DUR - 1e-6); let i = 0; while (i < 17 && t >= PEL.CUTS[i + 1]) i++; return PEL.SHOTS[i]; };

  // story timings in film seconds
  PEL.T = {
    bell: [0.45, 1.55, 26.05, 27.15],       // each strike of the launch bell
    eyeOpen: [3.0, 3.75],                   // lid starts to lift .. as open as a tired eye gets
    breath: [4.9, 6.2],                     // the long breath out
    brush: [11.5, 12.2, 13.1],              // wingtip reaches the drawing, rests, lets go
    pedalOn: [[14.0, 19.2], [20.6, 22.0], [22.25, 22.85], [23.4, 24.45], [24.7, 25.25], [25.6, 26.0], [53.7, 60]],   // otherwise he coasts (freewheel clicks)
    sketch: [27.2, 28.9],                   // the new pelican is drawn into being (the camera has it in frame from about 27.2)
    wobble: 29.6, fall: 31.2,               // it tips; it hits the ground
    brake: [32.15, 33.35],                  // lever squeezed .. stopped
    decide: 36.6,                           // he draws himself tall
    kick: 38.5,                             // kickstand clack
    kneel: [39.5, 41.0],
    hover: 42.2, hesitate: [42.9, 43.7], contact: 44.0, flinch: [44.0, 44.5], lean: [45.1, 46.6],
    scarfOff: [47.3, 48.0], wrap: [48.0, 49.0], scarfOn: 49.0,   // he unwinds it; wraps it round the small one; from scarfOn the small one wears it
    wet: [49.4, 50.15], blink: [50.2, 50.4],                    // the tear line wells; one long blink clears it
    gateLook: [50.8, 52.6], bars: [53.2, 54.3],                 // he looks at the gate; he turns the handlebars away from it
    tick0: 50.6, tickHz: 2,                                     // stopwatch ticks from here to the end (first tick AT tick0)
    title: [56.6, 58.7]                     // end title writes on
  };

  /* ---- bicycle kinematics: one truth for wheels, pedals, chain, clicks and tyre noise ----
     1 rig unit = 1.5 cm. Wheel radius 22 units = 0.33 m. */
  const UNIT = 0.015, WR = 0.33, GEAR = 2.1;
  function speed(t) {                       // metres per second along his path
    if (t < 6.4) return 0;
    if (t < 10.6) return 0.95 * smooth(6.4, 7.0, t) * (1 - smooth(10.0, 10.6, t));     // walking the bike out
    if (t < 14.0) return 0;
    if (t < 26.0) return 4.2 - 0.7 * (smooth(21.9, 22.5, t) - smooth(23.2, 23.8, t)) - 0.6 * (smooth(24.4, 24.9, t) - smooth(25.5, 26.0, t));
    if (t < 32.15) return lerp(4.2, 2.9, smooth(26.0, 32.15, t));                       // the bell: he stops pedalling
    if (t < 33.35) { const u = (t - 32.15) / 1.2; return 2.9 * Math.pow(1 - u, 1.7); }  // brake
    if (t < 53.6) return 0;
    if (t < 54.8) return 1.4 * smooth(53.6, 54.8, t);
    return lerp(1.4, 1.75, smooth(54.8, 58, t));
  }
  function pedalling(t) { for (const p of PEL.T.pedalOn) if (t >= p[0] && t < p[1]) return Math.min(smooth(p[0], p[0] + .25, t), 1 - smooth(p[1] - .25, p[1], t)); return 0; }
  const DT = 1 / 240, N = Math.ceil(PEL.DUR / DT) + 2, dist = new Float32Array(N), crank = new Float32Array(N);
  for (let i = 1; i < N; i++) { const t = (i - .5) * DT, v = speed(t); dist[i] = dist[i - 1] + v * DT; crank[i] = crank[i - 1] + pedalling(t) * v / WR / GEAR * DT; }
  function tab(a, t) { const x = clamp(t, 0, PEL.DUR) / DT, i = Math.floor(x); return a[i] + (a[i + 1] - a[i]) * (x - i); }
  PEL.ride = {
    UNIT, WR, GEAR,
    speed,                                         // m/s
    pedalling,                                     // 0 coasting .. 1 driving
    dist: t => tab(dist, t),                       // metres travelled since the start of the film
    units: t => tab(dist, t) / UNIT,               // same in rig units (multiply by the shot's scale for px)
    wheel: t => tab(dist, t) / WR,                 // wheel angle, radians (rolls without slipping)
    crank: t => tab(crank, t) + 0.6,               // crank angle, radians (chain ratio 2.1 : 1)
    surface: t => t < 14 ? 'yard' : t < 54.2 ? 'gravel' : 'grass',
    braking: t => t >= PEL.T.brake[0] && t < PEL.T.brake[1] ? Math.sin(Math.PI * Math.pow((t - PEL.T.brake[0]) / 1.2, .6)) : 0
  };

  /* ---- wind: grass, laundry, scarf, feathers and the gust in the soundtrack all read this ---- */
  PEL.gust = function (t, x) {
    x = x || 0;
    let g = 0.34 + 0.26 * Math.sin(t * 0.83 + x * 0.0021) + 0.17 * Math.sin(t * 2.17 + 1.7 + x * 0.0047) + 0.1 * Math.sin(t * 4.9 + x * 0.011);
    g += 0.42 * Math.exp(-Math.pow((t - 16.2 - x * 0.0006) / 0.9, 2)) + 0.35 * Math.exp(-Math.pow((t - 24.9) / 0.8, 2)) + 0.5 * Math.exp(-Math.pow((t - 56.6 - x * 0.0005) / 1.3, 2));
    const hush = 1 - 0.8 * (smooth(33.6, 35, t) - smooth(47.0, 49.5, t));     // the air holds its breath from the decision to the touch
    const dawn = lerp(0.45, 1, smooth(6, 14, t));
    return clamp(g * hush * dawn, 0, 1);
  };
})();
