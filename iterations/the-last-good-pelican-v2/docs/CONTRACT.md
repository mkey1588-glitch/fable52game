# THE LAST GOOD PELICAN — production contract

A 60-second hand-drawn 2D animated short, written entirely in code. One file, `pelican.html`,
pure JavaScript + Canvas 2D + Web Audio. This document is the shared contract for the crew.
Read all of it, then read the source files named in section 6 before you write a line.

## 1. The film

Every time a new AI model launches, a bell rings across a seaside town and a new pelican on a
bicycle is drawn into the world as its test. Almost all arrive wrong: two beaks, a square wheel,
legs through the frame, a neck tied in a knot. They are gentle and confused and keep trying to ride.

Our pelican is the one who came out right. A stitched tag on his saddlebag reads "fable 5.2".
He is not proud of it. He is tired: of the bell, the stopwatch, the scoreboard at the end of the
road, and most of all of watching each newborn arrive broken and be laughed at. The feeling is
survivor's guilt, never smugness. Today a newborn falls right in front of him and he stops. He
cannot fix it. He gives it his scarf, turns away from the finish gate, and leads the broken ones
off the road toward the sea.

Tradition: hand-painted Japanese animated features. Gouache skies, soft pencil line, patient
pacing, small gestures that carry large feelings. Stillness is acting. We will be judged like a
studio, by blind critics who see only consecutive frames. "Good for code" is a fail.

Done means: a stranger watching once feels something for a tired bird on a bicycle.

## 2. Hard rules (breaking one fails the whole job)

- Everything is 2D Canvas. No WebGL, no 3D, no libraries, no CDNs, no fonts, no images, no SVG
  files, no audio files, no video, no `fetch`, no network of any kind.
- No embedded binaries: no base64, no `data:` URIs, no pasted path data from existing artwork.
  Every stroke is drawn by code written in this session. No copying existing characters.
- No image, video, music or voice generation models. No skills, plugins or MCP tools.
- Your only tools: reading and writing files in this project, and the project's own review camera
  (`node tools/build.mjs`, `node tools/shoot.mjs`, which run our page in a headless browser and
  save what it draws). No web access. Do not start other agents.
- All sound is synthesized live from oscillators, noise buffers and envelopes.
- The film is a pure function of time. `PEL.render(ctx, t)` must draw any moment exactly, in any
  order, any number of times. No `Math.random()`, no `Date`, no `performance.now()` inside
  anything that draws; no state carried from one frame to the next. Use the seeded noise in the
  kit (`PEL.h2`, `PEL.n1`, `PEL.rng(seed)`).
- Browser safety: it must run from `file://` in Chrome AND Safari. No `ctx.filter`, no
  `OffscreenCanvas`, no modules, no `ctx.fillText` (letters are drawn with `K.text`).
- The red scarf is the ONLY saturated red in the film. Nothing else may sit between hue 345°
  and 15° with saturation above 45% (roofs are ochre/umber/slate, the dusk is dusty rose).

## 3. Shot list (18 shots, 60.0 s; cuts are fixed in `src/05-stage.js`)

| id | time | framing | why this shot exists |
|----|------|---------|----------------------|
| s01 | 0.0–2.6 | WIDE, slow push. The seaside town before dawn, the bell tower over it. The bell swings and strikes twice (0.45, 1.55). One window is lit, far left: his. | Establish the world and the thing that rules it. Cold, big, impersonal. |
| s02 | 2.6–4.6 | EXTREME CLOSE-UP of one eye. Closed; the lid lifts, sinks, lifts again (from 3.0); the eye goes to the window. | The brief's first image. We meet him as an eye that does not want to open. |
| s03 | 4.6–6.4 | MEDIUM, profile, sitting on the edge of his bed, window ahead. One long breath out (4.9–6.2); chest feathers settle, shoulders drop. | "He does not want to go" told with one breath. First held pose of the film. |
| s04 | 6.4–10.6 | MEDIUM-WIDE tracking left to right. He wheels the bicycle out along a wall of pinned, numbered pelican drawings, most crossed out. Freewheel ticks slowly. | The wall is the history of the test. Tracking so the crossed-out sheets pile up. |
| s05 | 10.6–14.0 | CLOSE-UP on sheet no. 51 (crossed out). His wingtip comes in, brushes it (11.5), rests (12.2), lets go (13.1). His own no. 52, not crossed, at frame edge. | The first touch, on paper. Sets up the real touch. Cut out on the hand leaving. |
| s06 | 14.0–18.4 | EXTREME WIDE, held. Coast road at golden hour; he is tiny, crossing the middle distance. Clouds drift, washing moves, grass bends in a gust (16.2). | The landscape dwarfs him. Breath for the audience; the colour script turns warm. |
| s07 | 18.4–21.2 | LOW TRACKING beside the wheels. Spokes, valve, chain, pedals; he stops pedalling at 19.2 and the freewheel clicks; the stitched tag "fable 5.2" swings. Behind the wheels, on flat ground past the road, the one pedalling in circles. | Mechanics made beautiful, the name on the tag, and our first misfit seen past the machinery. |
| s08 | 21.2–26.0 | MEDIUM TRACKING on him (wheels below frame). The circling one slides past behind (21.3–23.3): his eyes go to it, away, back. Then he overtakes the one carrying its bike (23.5–25.8): eyes to it, away, back; he forgets to pedal. | The survivor's guilt, played only in the eyes. Cut on eye direction. |
| s09 | 26.0–29.2 | WIDE, slow push right. The bell (26.05, 27.15): his head lifts, he stops pedalling. Far ahead on the road rough pencil lines begin to draw a new pelican (26.3–29.0). Colour starts to drain. | The bell again; the birth seen whole, at a distance, as he sees it. |
| s10 | 29.2–32.0 | MEDIUM on the newborn. The pencil never resolves. It tries to ride: wobble (29.6), tips, falls (impact 31.2). Dust. Score absent. | Its one hope, and the fall. Bleached: the most exposed frame of the film. |
| s11 | 32.0–33.8 | LOW CLOSE-UP on the front of his bicycle. Wingtip squeezes the lever (32.15), caliper bites, squeak, the bike pitches forward, wheel stops (33.35), dust lifts. | The decision starts in the hand before the face. Sound-led cut. |
| s12 | 33.8–38.0 | CLOSE-UP on his face, slow push-in, HELD. Eyes on the fallen one; a dart down the road toward the gate; lids lower; a breath; at 36.6 the neck draws tall. | The decision not to ride past. The longest stillness in the film. |
| s13 | 38.0–41.4 | MEDIUM-WIDE, locked. Kickstand down (clack 38.5), he steps off, walks two steps, kneels (39.5–41.0) by the small one. | Getting down to its level, shown plainly, with weight. |
| s14 | 41.4–47.2 | EXTREME CLOSE-UP, LOCKED. THE TOUCH. His wingtip comes in (hover 42.2), hesitates and draws back (42.9–43.7), rests on the bent neck (contact 44.0). It flinches (44.0–44.5); he does not take the hand away; it leans in (45.1–46.6). Near silence; one held note at contact. | The heart of the film. Anticipation, hesitation, contact, pressure, release. |
| s15 | 47.2–49.4 | MEDIUM two-shot. He unwinds the red scarf (47.3–48.0) and wraps it round the small one (48.0–49.3). | The only thing he can do. The one saturated colour changes owner. |
| s16 | 49.4–50.6 | EXTREME CLOSE-UP of his eye. A tear line wells along the lower lid (49.4–50.15); one long blink (50.2–50.4) clears it. Never a drop. | The cost. Bookend to s02: the same eye, open now. |
| s17 | 50.6–54.8 | OVER THE SHOULDER. He is seen from behind, large at left; focus racks from him to the finish gate, its ticking stopwatch and scoreboard down the road (50.8–52.6). Then the handlebars turn away from it (53.2–54.3) and he leans out of frame. | What he is expected to ride toward, and the refusal, in one frame. |
| s18 | 54.8–60.0 | LONG FINAL WIDE, locked, held. The gate and its stopwatch in the right foreground; the road to it is empty. He rides slowly off into the grass toward the sea, the broken ones wobbling behind, the small one in the scarf. They get small. End title is lettered in the sky (57.0–59.4). The stopwatch ticks on. | Release. The score opens. The last sound and the last moving thing is the stopwatch nobody is watching. |

Editing grammar: straight cuts only. Cut on movement and on eye direction. Hold the wides.
Screen direction is left to right (toward the gate) for the whole film until s18, when he leaves
to the left, into depth.

## 4. Colour script

One light per shot; characters are graded by it (`K.setGrade`, done for you by the shot runner).

| shots | grade | palette | notes |
|-------|-------|---------|-------|
| s01–s03 | `dawn` | indigo, slate blue, a thin pale band on the horizon, one warm window | cold; his white reads blue-grey |
| s04–s05 | `dawn2` | blue-grey wall, first warm edge of light on paper | warming |
| s06–s08 | `gold` | gold and apricot sky, teal sea, straw and olive grass, long mauve shadows | the warmest stretch |
| s09–s11 | `gold`→`bleach` | colour drains to bone, straw, pale grey; high key | the fall is the bleached moment |
| s12–s14 | `bleach`→`dusk` | warmth creeps back: peach, dusty pink, soft green | colour returns with the decision |
| s15–s18 | `dusk`→`rose` | deep rose and violet sky, plum sea catching the sky, dark warm grass | the end |

The scarf (`#d9261c`) is the only saturated red, in every shot it appears in.

## 5. Model sheet

**Him ("fable 5.2").** White-cream pelican in profile. Egg body tilted chest-up, long S-curve
neck (the neck is his posture: deep S and sunk head when tired, straight and tall when he
decides), small skull, long apricot bill with a pouch and a hooked nail, bare dusty-pink skin
round an amber eye, three brow feathers (worry = front end lifts), three crest feathers that
trail every head move, feather "trousers", ochre legs, webbed feet. Wings are arms and the four
primaries are fingers: broad, round-tipped, soft, never claws. Red scarf with two tails.
About 100 rig units tall standing; drawn with `PEL.rig`.

**The eye** (the film depends on it): upper and lower lids, amber iris with a darker rim, pupil
that changes size, a main highlight that moves with the look and a small second one, the lid's
shadow across the top of the ball. Tired = upper lid at about half, lower lid slightly raised.
Blinks are uneven (never two the same length). The eye darts BEFORE the head turns. The tear is a
line of light along the lower lid (`eye.wet`), never a drop.

**The bicycle.** Dusty-teal roadster. Wheel radius 22 units. Spokes and a valve so rotation
reads, fenders, chain and chainring, cranks and pedals, kickstand, front brake caliper and lever,
leather saddle, rear rack with a canvas saddlebag and the stitched tag "fable 5.2".
Mechanics must be true: `PEL.ride.wheel(t)` rolls without slipping, `PEL.ride.crank(t)` turns at
1/2.1 of the wheel only while he pedals (`PEL.T.pedalOn`), chain dashes travel with the crank,
the bike pitches nose-down under braking, leans into the turn at the end.

**The misfits.** Same species, each wrong in one specific way and each with one specific hope
that shows in how it moves. Never jokes.
- *The circler*: two beaks. Its front wheel is set to one side so it can only ride in circles.
  Hope: every time it comes round to face the road ahead, it leans toward it.
- *The carrier*: its bicycle has a square wheel, so it carries the bike on its back and walks.
  Hope: it keeps walking toward the gate anyway, and it looks after the bike.
- *Knot-neck* and *legs-through-the-frame*: seen in the final procession (and, small, wherever
  the misfit owner wants them in the wides).
- *The newborn* (0.62 of his size, bigger head and eye for its body): rough pencil that fails to
  resolve (searching double lines, blue construction lines still showing, paint that misses its
  lines), a neck with a kink, a bicycle with an oval wheel. Hope: it tries to ride at once.

**Line.** Variable-width pencil with pressure taper, slight overshoot where strokes meet, a
gentle boil between drawings. No perfect circles, no ruler lines, no vector cleanliness.
**Paint.** Flat cel colour plus ONE shadow tone on characters. Backgrounds in layered gouache:
washes, loaded strokes with bristle streaks, dry-brush, pigment pooling at edges, paper grain.

## 6. Architecture

Sources are plain scripts in `src/`, loaded in name order, sharing one global `PEL`.
`node tools/build.mjs` assembles them into the single `pelican.html`.

| file | owner | what |
|------|-------|------|
| `00-core.js` | director | the kit `PEL.K` (pencil `line`, `rough`, cel `cel`, `cels`, gouache `brush` `wash` `dab` `softBlob`, `grain`, `soft`, hand lettering `text`, grades), maths, seeded noise, matrices `PEL.M` |
| `05-stage.js` | director | cut list `PEL.CUTS`/`PEL.SHOTS`, story timings `PEL.T`, bicycle kinematics `PEL.ride`, wind `PEL.gust(t, x)` |
| `06-staging.js` | director | `PEL.STAGE[shotId]`: scale, ground line, positions, light, set name and grade for every shot |
| `10-rig.js` | hero A | `PEL.rig`: pose, pelican, head, wing, hand, bike, rider; parts in `PEL.rig.P` |
| `18-paintkit.js` | director | `PEL.bg`: layers, multiplane draw, sky/cloud/land painters, grain |
| `20-bg-a.js` | backgrounds A | painted sets for s01–s08 |
| `22-bg-b.js` | backgrounds B | painted sets for s09–s18 |
| `30-act-hero.js` | hero A | his performance in s02–s08 |
| `31-act-hero-b.js` | hero B | his performance in s09–s18 |
| `32-act-misfits.js` | misfits | the misfits and the newborn, all shots |
| `35-fx.js` | effects | everything that moves but is not a character; the finish pass |
| `40-shots.js` | camera | cameras, focus, layer order, end title |
| `50-sound.js` | sound | the whole soundtrack |
| `90-player.js` | director | page, title card, clock, seek |

**Only edit the files you own.** If you need something from a file you do not own, say so in
your final report; do not edit it. Never rewrite another owner's work.

### Time

`PEL.render(ctx, t)` builds a frame record `f` and hands it to every hook:

- `f.t`, `f.ts` — true film time and seconds into the shot. Use for the CAMERA, for travel along
  the road and for wheel rotation (these move on ones, 60 fps, or the character judders against
  the tracking camera).
- `f.tq`, `f.tsq` — the same on twos (12 drawings a second). Use for EVERY pose value, every
  drawing. `K.boilN` (the drawing index) is already set from it: strokes re-wobble on twos.
- `f.sh` (shot record: `id`, `t0`, `t1`), `f.u` (0..1 through the shot), `f.cam` (camera).

Animate with keys, not sine waves: `PEL.key(t, [[time, value, ease], ...])` where ease is how
you arrive at that key: `io` (default) `in` `out` `in3` `out3` `io3` `back` (overshoot and
settle) `antic` (dips back first) `snap` `hold` (stays on the previous value until that time).
Use held poses, anticipation before every move, overlap and follow-through after it (crest,
tail, scarf, coverts, pouch, the tag), arcs, slow in and out.

### Space

Film space is 1920×1080. A camera is `{ x, y, z }` (centre and zoom; rest = `{960, 540, 1}`).
`PEL.camM(cam, d)` is the matrix for a layer at depth `d` (1 = character plane). Characters get
`cm = PEL.camM(cam, 1)` and build their own view on top: `M.mul(cm, M.trs(M.id(), x, y, rot, scale))`.
Line weight is set by the rig from the view scale, so lines stay pencil-weight in every framing.

### Hooks (all optional; the runner calls whatever exists)

```js
PEL.cast.hero[shotId](ctx, f, cm)            // draw him (and his bicycle) for that shot
PEL.cast.mis[shotId](ctx, f, cm, pass)       // misfits; pass 'back' = behind him, 'front' = in front
PEL.bg.painters[setName] = () => ({ layers }) // paint a set once; a shot's set is PEL.STAGE[id].set
PEL.fx.shot(ctx, shotId, f, cam, pass)       // pass 'back' (behind cels), 'mid' (over cels), 'front' (over everything)
PEL.fx.finish(ctx, f)                        // last thing drawn every frame (paper grain, flicker)
PEL.fx.init()                                // optional, may be async: prepaint what you need
PEL.cam[shotId](f) -> { x, y, z }            // camera for the shot
PEL.shot[shotId](ctx, f)                     // optional: take over the whole composition of a shot
PEL.sound.create(ac, dest) -> { schedule(t0, t1, offset), stop() }
```

Cast hooks are called inside `K.cels(...)`: draw on the `ctx` you are given; the cel sheet is
laid over the background for you.

### Sound contract

`create(ac, dest)` builds the graph once on any `BaseAudioContext` (it is also rendered offline
for review). `schedule(t0, t1, offset)` must schedule every sound whose film time falls in
`[t0, t1)` at audio time `filmTime + offset`, and set automation for continuous beds over that
window. It is called repeatedly with consecutive windows (about 0.5–0.9 s each) and, after a
seek, from an arbitrary `t0`. `stop()` silences everything now. Read every timing from `PEL.T`,
`PEL.CUTS`, `PEL.ride` and `PEL.gust`: never retype a number.

## 7. What "hand-drawn" means here (and what fails it)

- Characters: every shape has a pencil outline made of strokes (`K.line` through the rig's
  `S`/`O`), paint is `K.cel` with one shadow tone. Never a bare `fill()` as the finished look.
- Never: perfect circles or ellipses, ruler-straight lines, even-width strokes, gradients or
  blur as a finish on characters, symmetric shapes, cloned figures, linear moves, sine-wave
  "idles" as acting, anything sliding at constant speed.
- Backgrounds: built from many strokes and washes with visible brush edges. A soft gradient
  with noise on it is not a painting. Radial/soft blobs are underpainting only; finish with
  strokes. Leave slivers of the layer beneath showing.
- The world is alive: grass bends in gusts (`PEL.gust`), washing moves, clouds drift, dust lifts
  from tyres, light flickers through leaves, water reflects the sky.
- Judge MOTION. A beautiful still that pops, slides or morphs between frames fails. Look at
  strips of consecutive drawings (every 1/12 s) around every move you animate.

## 8. Working method

Build into your own folder so nobody trips over anybody:

```
node tools/build.mjs --out qa/<you>/pelican.html
node tools/shoot.mjs --file qa/<you>/pelican.html --strip 41.4:47.2:0.25 --cols 6 --tile 480 --out qa/<you>/touch.jpg
node tools/shoot.mjs --file qa/<you>/pelican.html --strip 43.8:44.6:0.0833 --cols 5 --tile 640 --out qa/<you>/contact.jpg
node tools/shoot.mjs --file qa/<you>/pelican.html --frame 16 --out qa/<you>/f16.jpg          # full frame
node tools/shoot.mjs --file qa/<you>/pelican.html --frame 3.9 --crop 560,240,1000,562 --tile 1500 --out qa/<you>/crop.jpg
node tools/shoot.mjs --file qa/<you>/pelican.html --perf 14:18                               # ms per frame
node tools/shoot.mjs --file qa/<you>/pelican.html --wav qa/<you>/film.wav                    # offline audio render
```

Then open the JPEG with your file-reading tool and LOOK at it. The build prints the name of any
source file with a syntax error and leaves it out; page errors are printed by the review camera.
Keep captures small (tile 480–640, JPEG) and delete ones you no longer need.

- First make every shot you own exist from first frame to last. Then polish in order of story
  importance. An unfinished shot is worse than a plain one.
- Budget: a frame must render in under 9 ms at 1080p (`--perf`), all owners together. Paint
  static things once (in `init` or a set painter), not per frame.
- Other owners are working at the same time. Parts of other files will be missing or change
  under you; code against the hooks and the staging marks, and guard against missing pieces.
- Do not touch `pelican.html` in the project root, `docs/`, `tools/` or files you do not own.

## 9. Your final report

Plain text, short: what you built (shot by shot), what you looked at to check it, what is weak
or unfinished and why, anything you need changed in a file you do not own, and a one-line
statement that your file breaks none of the hard rules in section 2.
