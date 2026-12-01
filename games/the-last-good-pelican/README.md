# The Last Good Pelican

A 60-second hand-drawn-look animated short, written entirely in code.

Every time a new AI model launches, a bell rings across a seaside town and a new pelican on a
bicycle is drawn into the world as its test. Almost all of them arrive wrong. This is one day in
the life of the one who came out right, and is tired of it. The stitched tag on his saddlebag
reads "fable 5.2".

**The whole film is [`pelican.html`](pelican.html).** Download it, open it in a desktop browser
and click the title card. It runs offline: no install, no server, no build step.

## Controls

| Key | Action |
| --- | --- |
| Click or Space | Play / pause |
| Left / Right | Step one frame (Shift: twelve) |
| F | Full screen |
| R | Restart |

Add `?t=23.5` to open paused on a moment, or `?frame=1410` to open on a frame (60 fps).

## Pure code

- Canvas 2D only. No WebGL, no 3D, no libraries.
- Nothing external: no CDNs, fonts, images, SVG files, audio files, video or network calls.
- No embedded binaries: no base64, no data URIs, no pasted path data. The lettering is a stroke
  alphabet defined in the source and drawn with the same pencil as everything else.
- All sound is synthesized live with the Web Audio API from oscillators, noise buffers filled in
  code, and envelopes.
- The film is a pure function of time: `PEL.render(ctx, t)` draws any moment exactly, in any
  order. No `Math.random`, no clock reads in anything that draws.

`tools/audit.sh` greps the built file for anything that would break those rules.

## How it draws

- **Line**: every stroke is a ribbon with pressure taper, wobble and overshoot, filled through a
  paper-tooth pattern so it reads as graphite. Strokes re-wobble 12 times a second.
- **Characters**: flat cel colour with one shadow tone, animated on twos (12 drawings a second)
  while the camera moves at 60 fps. Each drawing passes through a small displacement field of its
  own, so shapes are redrawn rather than reused.
- **Backgrounds**: painted once at load in layered gouache (washes, loaded brush strokes with
  bristle streaks, dry-brush, pooled edges, paper grain) onto multiplane layers.
- **Timing**: one table of cuts and story beats (`src/05-stage.js`) drives picture and sound, so a
  brake squeak cannot drift off the brake. Wheels roll at ground speed and the chain follows the
  cranks.

## Source

`pelican.html` is `src/*.js` concatenated in name order by `tools/build.mjs`.

| File | What |
| --- | --- |
| `src/00-core.js` | The kit: maths, seeded noise, pencil line, cel paint, gouache, lettering, grades |
| `src/05-stage.js` | Cut list, story timings, bicycle kinematics, wind |
| `src/06-staging.js` | Where everything stands, shot by shot |
| `src/10-rig.js` | The pelican, his hands, his bicycle |
| `src/18-paintkit.js` | Layers, multiplane drawing, sky, cloud and land painters |
| `src/20-bg-a.js`, `src/22-bg-b.js` | The painted sets |
| `src/30-act-hero.js`, `src/31-act-hero-b.js` | His performance |
| `src/32-act-misfits.js` | The ones who arrived wrong, and the newborn |
| `src/35-fx.js` | Wind, dust, water, the bell, the stopwatch, the finish pass |
| `src/40-shots.js` | Cameras, focus, layer order, end title |
| `src/50-sound.js` | The whole soundtrack |
| `src/90-player.js` | Page, title card, clock, seek |

`docs/CONTRACT.md` is the production contract: shot list, colour script, model sheet and the
interfaces between files.

## Build and review

```bash
node tools/build.mjs
```

```bash
node tools/shoot.mjs --strip 41.4:47.2:0.25 --cols 6 --tile 480 --out qa/touch.jpg
```

`build.mjs` needs only Node 18 or newer. `shoot.mjs` is the review camera: it runs the page in
headless Google Chrome (macOS default install path) and saves strips of consecutive frames, single
frames, render timings or an offline render of the soundtrack. `tools/sndcheck.py` measures a
rendered soundtrack (needs numpy and matplotlib).

## How it was made

Written in one Claude Code session from a one-page brief. A lead agent wrote the drawing kit, the
first rig, the staging and the contract; eight builder agents then each owned one file; after each
build round, critic agents who saw only captured frame strips and audio measurements scored it,
and the lowest scores were fixed first.

## License

[MIT](LICENSE).
