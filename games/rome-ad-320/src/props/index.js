// Objects of daily life in Rome about AD 320, as pure geometry builders (workers, main thread and Node).
//
//   PROPS[name](g, opts) -> g     draws the object into the Geo `g` at the origin of the current frame, standing
//                                 on y = 0 with its front towards +z.
//     opts.lod      0 (seen from 20 m, at most 60 vertices) | 1 (default, about 3 m, at most 400) | 2 (in the hand)
//     opts.tint     sRGB hex of the main colour (clay, dye, paint) where it makes sense
//     opts.variant  a named form of the object (listed in the comment above each builder)
//     opts.fill     what a container holds: a name from FILLS, a colour, or true (its usual contents)
//     opts.lit      lamps, torches, braziers, altars: burning (a small GLOW flame; INFO.at.flame is where it sits)
//     opts.seed     integer; varies the accidents (lumps, order of pieces)
//   INFO[name] = { size: [w, h, d]  bounding size in metres (measured; see sizes.js),
//                  grip: [[x, y, z, dx, dy, dz], ...]  where hands take hold, and the axis the fingers close round
//                        (for a tool it points towards the working end),
//                  carry: 'hand' | 'two' | 'shoulder' | 'head' | 'back' | 'yoke' | 'pole' | 'cart',
//                  mass: kg (as carried, contents included), cat: category,
//                  parts: { key: { prop, at, pivot, axis, opts } }  moving parts: the part's builder (and extra
//                         opts), where its origin sits in the object, the point and axis it turns about,
//                  at: { flame, hang, seat, top, work, load, hitch, head, back, ... }  named points (optional):
//                        hang = where a hanging thing is hung, top = height things can be set down on,
//                        head / back = the point that sits on a wearer's head or an animal's spine }
//   stack(g, name, opts)          piles and rows of one prop, built once and copied (see stack.js)
//   part(g, name, key, opts)      one moving part with its pivot at the origin (for a mesh of its own)
//   assemble(g, name, opts)       all the parts of a composite in their rest places (what PROPS[name] draws)
//
// How things lie: vessels, furniture and vehicles stand as used (vehicles head towards +z). Hand tools, oars and
// swords lie along x with the working end at +x. Staves that are carried upright (spear, trident, torch, standard,
// fasces) stand on the butt. Things that hang (sausages, lantern, balance, bridle, garland) are drawn hanging with
// their lowest point at y = 0. Helmets stand on the rim, shields on the lower edge, both facing +z.
// Categories: vessels, containers, food, furniture, tools, transport, arms, worship, music, play, building.
import './v_amphora.js';
import './v_table.js';
import './v_cook.js';
import './v_bucket.js';
import './v_glass.js';
import './v_light.js';
import './c_basket.js';
import './c_sack.js';
import './c_box.js';
import './c_bundle.js';
import './f_bread.js';
import './f_meat.js';
import './f_veg.js';
import './u_seat.js';
import './u_table.js';
import './u_bed.js';
import './u_misc.js';
import './u_loom.js';
import './t_smith.js';
import './t_wood.js';
import './t_build.js';
import './t_carry.js';
import './t_trade.js';
import './t_write.js';
import './t_craft.js';
import './t_mill.js';
import './t_home.js';
import './r_wheel.js';
import './r_cart.js';
import './r_litter.js';
import './r_beast.js';
import './r_boat.js';
import './a_helmet.js';
import './a_guard.js';
import './a_blade.js';
import './a_arena.js';
import './w_altar.js';
import './w_festive.js';
import './w_office.js';
import './m_music.js';
import './m_organ.js';
import './m_play.js';
import './b_brick.js';
import './b_site.js';
import './b_crane.js';
import './x_alias.js';

export { PROPS, INFO, part, assemble } from './reg.js';
export { FILLS } from './fill.js';
export { stack, stackCount } from './stack.js';
