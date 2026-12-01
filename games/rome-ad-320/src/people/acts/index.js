// Acts: what people do with their bodies. Each act drives a Gait (src/people/gait.js) every frame; nothing is keyframed.
//
//   import { ACTS, play } from './people/acts/index.js';
//   const c = play(g, 'hammer', { seed: 0.3 });        // g: a Gait. opts.seed (0..1) gives the figure its own tempo and habits
//   each frame, before g.step() / g.write():   c.update(dt, ctx);      -> true once the act has ended and eased out
//   c.stop([seconds])    ease out and end (loops run until stopped; one-shots end themselves); a stopped act may be left alone;   c.done
//   c.cue                a one-shot signal on the frame it happens ('strike', 'pour', 'set-down', 'chink', 'clap', 'splash' ...) or null
//   c.grips              where held things are this frame - read it AFTER g.write(): { L, R, <name>... }, each { pos, x, y, z } (world).
//                        L / R are the hands: pos = palm centre, x across the palm, y back along the forearm, z towards the thumb
//                        (a tool held in the fist lies along z). Named frames are the act's own (jar, tray, sword, shield, oar ...):
//                        x to the bearer's left, y up the thing, z forward, unless the act says otherwise. c.state.has: holding it now.
//   c.speed, c.yaw, c.moveYaw   what the act asks of the caller's g.step(dt, speed, yaw, moveYaw) (NaN = no wish): pace of a way of
//                        going or a load, facing an opponent, footwork.
//
// ctx = { t, hand, target, other, prop, ground }   all optional
//   t        the scene's clock: partners in a paired act must be given the same t (their cycles are locked to it)
//   hand     [x,y,z] where the work is (a spot's hand point: counter top, anvil face, basin rim, the foot of a ladder ...)
//   target   [x,y,z] what is looked at, pointed at, thrown to, appealed to
//   other    the partner's or opponent's Gait      prop  { ball: [x,y,z] ... }      ground(x, z) for things set on the ground
//
// ACTS[name] = { layer, loop, in, out, pair, dist | pairAt, walk, make(opts) -> state, update(g, state, dt, ctx) -> done, grips }
//   layer  'full'   the whole body, standing (or seated, kneeling): the caller steps the gait with speed 0 unless c.speed says otherwise
//          'upper'  arms, head and trunk only: runs while walking or standing, and over a 'full' or 'gait' act (carry + greet)
//          'gait'   a way of walking: shapes the whole walking body; keep stepping the gait at c.speed
//   pair   the act the partner plays; dist / pairAt [left, forward, yaw]: where the partner stands, in this figure's frame
//   Several acts may run on one Gait; they are laid over one another in the order gait, full, upper. Acts blend in and out
//   (in / out seconds, opts.in / opts.out override); while any runs, the driver owns the Gait fields it sets and gives them
//   back as they were. Seated acts: the feet stay where the figure stood, the seat is 0.36 m behind them (opts.seat: its height).
//   Writing an act: see core.js (the want-record W and its setters), body.js (points on the figure's own body), play.js.
//
// ---- the acts (121) ----  * one-shot   + needs a partner (ctx.other)   [u] upper   [g] gait   others full
// Work at a spot (ctx.hand):
//   knead      both hands drive the dough away, the trunk behind them; folded back every fourth push
//   hammer     three blows and a tap: lifted over the shoulder, thrown down, knees giving; tongs in the left hand
//   pour       a jug lifted with both hands, tipped, held while it runs, righted, set down
//   sweep      the broom drawn across the ground at the right side and carried out again
//   weigh      a steelyard hung from the raised left hand; goods in the pan, the weight slid, the wait for it to settle
//   grind      a hand mill walked round by its peg; the left hand feeds the eye           mill-beam [g] pushing a mill beam round
//   tread      a fuller in his vat: alternate stamping, a jump now and then, hands on the side walls
//   saw        the push stroke cuts, the left hand bears on the board         write   stylus on a wax tablet, line by line, a pause to think
//   cut        chopping along a piece on the block, then clearing it aside     stir    a long spoon walked round a pot, a look in
//   weave      upright loom: weft through the shed, two beats, the heddle rod  scrub   cloth rubbed on a board, dipped, wrung
//   carve      chisel and mallet, three taps, the dust blown off               count   coins drawn one by one to the pile, one inspected
//   shave +    a barber: one hand steadies the head, short strokes, the razor wiped (partner: sit)
//   stitch     seated: needle in, the thread drawn out to arm's length         turn    a potter seated at the wheel: spin it, draw up the clay
//   winch      both hands on a crank, the back and legs bringing it over
//   serve + buy  over a counter: goods taken up, handed across, three coins told into the palm, dropped in the box
//   dig        spade set, driven in under the foot, levered, the earth thrown   stack   lift from the ground with the legs, turn, set on the pile
//   haul       a rope hand over hand, leaning against it                        row     seated at an oar: catch, drive, release, recover
//   pole       punting: set the pole, lean on it, draw it up, swing it forward  drive   reins in both fists, give and take, a flick, a turn
//   fish       a rod held out, a twitch, a strike and a new cast
// Carrying [u], on a walk (grips: jar, basket, sack, yoke + bucketL/R, tray, child, bundle, poleEnd, cart, rope, stick, lantern):
//   carry-shoulder  carry-head  carry-back  carry-yoke  carry-tray  carry-child  carry-arm
//   carry-pole +    one end of a shoulder pole (opts.litter: handles in both hands); the bearers fall into step
//   push-cart [g]   lead (an animal on a rope: ctx.other or ctx.hand)   stick (set down with the opposite foot)   lantern
// Dealing with others [u]:
//   greet *    the raised open right hand        wave *   the whole arm, to someone far      beckon *  palm up, the fingers scooping
//   point *    eyes first, then the arm (opts.hold)   shrug *   bow *   the head, a hand to the breast
//   clasp * +  right hands meet and shake        embrace * + (full)     give * + receive *   a thing changes hands between them
//   haggle +   offer, refusal, counter-offer     pay + palm   coins told one by one into an open hand
//   talk +     opts.temper: 'calm' | 'lively' | 'emphatic' | 'sly'; speaks and listens by turns with a partner
//   laugh *    argue + (full)  one jabs the points home, the other throws up the hands; then the other way
//   plead      open hands held out, then clasped   watch    eyes, head, shoulders follow ctx.target; c.yaw asks the feet to turn
// Crowds:  clap [u]   cheer (opts.kind 0 fist | 1 arms shaking | 2 jumping | 3 clapping overhead)   arms-up [u]   wave-cloth [u]
//   jeer [u]   tiptoe   shade-eyes [u]   recoil * (gasp)   pray [u] (the orans; opts.bowed)
// Idle life:  shift (weight from leg to leg)   scratch * [u]   adjust * [u] (belt or cloak)   fold-arms [u]   hands-hips [u]
//   lean-wall   lean-counter   squat-rest   sit (opts.way 0 upright | 1 forward | 2 back on the hands | 3 low, arms round the knees)
//   eat [u]   drink [u] (a cup)   drink-hand (from the hand at a spout)   fill-jar   wash (hands and face)   doze   yawn * [u]
// Children:  skip [g]   dodge * [g]   throw * + catch *   hoop [u]   knucklebones   tug + tugged (a child hanging on an adult's hand)
// Ways of going [g]:  stroll   hurry   march (in step: ctx.t or ctx.other)   shuffle   limp (opts.left)   dignity   creep   run
//   climb, descend (steps; opts.tread, opts.steep)   ladder (full; ctx.hand = its foot; opts.height, opts.lean, opts.down; state.h)
// Arena and watch (grips: sword, shield, net, trident, rodR, shaft):
//   guard   advance   retreat   circle (opts.dir)   feint *   thrust *   slash *   parry * (opts.late)   block * (opts.late, opts.high)
//   net-cast *   trident *   stagger * (opts.dir)   kneel-down   yield (opts.stand)   triumph   referee   at-ease   attention
export { ACTS, play, define } from './play.js';
import './work_a.js';
import './work_b.js';
import './work_c.js';
import './work_d.js';
import './work_e.js';
import './carry_a.js';
import './carry_b.js';
import './social_a.js';
import './social_b.js';
import './crowd.js';
import './child.js';
import './going.js';
import './going_b.js';
import './idle_a.js';
import './idle_b.js';
import './arena_a.js';
import './arena_b.js';
