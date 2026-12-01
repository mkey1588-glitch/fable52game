// What a jelly is: its flavour, its shape, and where everything stands.

// ------------------------------------------------------------ flavours

// Each is the colour of the light that's left after going through one unit of it.
const SOAK = 5.26;      // every flavour soaks up this much in all, so the same thickness reads as the same depth
export const FLAVOURS = [
    ['strawberry', 0.77, 0.067, 0.1],
    ['lime', 0.42, 0.86, 0.09],
    ['orange', 0.97, 0.46, 0.035],
    ['lemon', 0.97, 0.88, 0.1],
    ['blackcurrant', 0.5, 0.09, 0.62],
    ['blue raspberry', 0.07, 0.5, 0.92]
].map(([name, r, g, b]) => {
    let soak = [-Math.log(r), -Math.log(g), -Math.log(b)];
    const k = SOAK / (soak[0] + soak[1] + soak[2]);
    soak = soak.map(v => v * k);
    // The colour it glows, and the colour of the lids over its eyes.
    let tint = soak.map(v => Math.exp(-1.2 * v));
    const top = Math.max(...tint);
    tint = tint.map(v => v / top);
    return { name, soak, tint, skin: tint.map(v => Math.max(0.035, v * 0.62)) };
});
export const SOAKED = SOAK;

// ------------------------------------------------------------ shapes

// A jelly is the top half of a cube, pulled part of the way towards the top half of a ball (`round`), its
// footprint pulled part of the way towards a circle (`disc`), narrowed towards the top (`taper`) and perhaps
// fluted down its sides like an old mould. The pulls are the same smooth squeeze everywhere, so the block
// can't fold over itself at the corners.
export function shaper(j) {
    const { hx, hz, high, round, disc, taper, flute, lobes, x: cx } = j;
    return (u, v, w, out) => {
        const x = u * 2 - 1, y = v, z = w * 2 - 1, xx = x * x, yy = y * y, zz = z * z;
        const sx = x * Math.sqrt(1 - yy / 2 - zz / 2 + yy * zz / 3);
        const sy = y * Math.sqrt(1 - zz / 2 - xx / 2 + zz * xx / 3);
        const sz = z * Math.sqrt(1 - xx / 2 - yy / 2 + xx * yy / 3);
        const dx = x * Math.sqrt(1 - zz / 2), dz = z * Math.sqrt(1 - xx / 2), rest = disc * (1 - round);
        let px = x + (sx - x) * round + (dx - x) * rest, pz = z + (sz - z) * round + (dz - z) * rest;
        const py = y + (sy - y) * round;
        let wide = 1 - taper * v;
        // The ridges are on the outside only: they die away towards the middle and towards the top.
        if (flute) wide *= 1 + flute * Math.cos(lobes * Math.atan2(pz, px)) * Math.min(1, px * px + pz * pz) * (1 - 0.5 * v);
        out[0] = px * hx * wide + cx;
        out[1] = py * high;
        out[2] = pz * hz * wide;
        return out;
    };
}

// How many cubes each way: about the same size of cube whatever the jelly's size. All even, so that no corner
// of the block ends up as the tip of a nearly flat tetrahedron.
const cubes = j => ({
    nx: Math.max(6, 2 * Math.round(j.hx / 0.186)),
    ny: Math.max(4, 2 * Math.round(j.high / 0.315)),
    nz: Math.max(6, 2 * Math.round(j.hz / 0.176))
});

// The first one ever made, and what you get with ?plain.
export const LOAF = { kind: 'loaf', hx: 1.32, hz: 0.9, high: 1.26, round: 0.62, disc: 0, taper: 0.07, flute: 0, lobes: 0 };

// A jelly at random, within reason: one of a few kinds, each with its own leeway.
function one(rnd) {
    const r = (a, b) => a + rnd() * (b - a), p = rnd();
    if (p < 0.28) return { kind: 'loaf', hx: r(1.1, 1.4), hz: r(0.75, 0.95), high: r(1.0, 1.35), round: r(0.5, 0.7), disc: r(0, 0.2), taper: r(0.04, 0.12), flute: 0, lobes: 0 };
    if (p < 0.46) { const hx = r(1.0, 1.2); return { kind: 'dome', hx, hz: hx * r(0.86, 1), high: r(1.0, 1.25), round: r(0.8, 0.9), disc: 0, taper: 0, flute: 0, lobes: 0 }; }
    if (p < 0.72) {
        const hx = r(0.95, 1.15), fluted = rnd() < 0.55;
        return { kind: 'pudding', hx, hz: hx * r(0.92, 1), high: r(1.0, 1.4), round: r(0.3, 0.5), disc: 0.86, taper: r(0.1, 0.24), flute: fluted ? r(0.03, 0.045) : 0, lobes: fluted ? (rnd() < 0.5 ? 6 : 8) : 0 };
    }
    if (p < 0.88) { const hx = r(0.74, 0.9); return { kind: 'tower', hx, hz: hx * r(0.9, 1), high: r(1.45, 1.7), round: r(0.4, 0.6), disc: r(0.3, 0.86), taper: r(0.05, 0.15), flute: 0, lobes: 0 }; }
    return { kind: 'slab', hx: r(1.2, 1.45), hz: r(0.7, 0.85), high: r(0.85, 1.05), round: r(0.3, 0.42), disc: 0, taper: r(0.02, 0.08), flute: 0, lobes: 0 };
}

// What's on the floor this time: one jelly, or now and then two smaller ones side by side, each its own
// flavour, each with a pair of eyes to suit its size. rnd() gives numbers from 0 to 1.
export function recipe(rnd, plain = false) {
    const two = !plain && rnd() < 0.33, list = [];
    const first = plain ? 0 : Math.floor(rnd() * FLAVOURS.length);
    for (let n = 0; n < (two ? 2 : 1); n++) {
        const j = plain ? { ...LOAF } : one(rnd);
        if (two) { j.hx *= 0.76; j.hz *= 0.76; j.high *= 0.76; }
        j.flavour = plain ? 0 : (first + n * (1 + Math.floor(rnd() * (FLAVOURS.length - 1)))) % FLAVOURS.length;
        j.x = 0;
        list.push(j);
    }
    if (two) {
        const gap = 0.16;
        list[0].x = -(list[0].hx + gap / 2);
        list[1].x = list[1].hx + gap / 2;
        // Centre the pair.
        const mid = (list[1].hx - list[0].hx) / 2;
        list[0].x -= mid; list[1].x -= mid;
    }
    for (const j of list) {
        Object.assign(j, cubes(j));
        j.at = shaper(j);
        // Eyes: smaller on a smaller jelly, far enough apart not to touch, two-thirds of the way up.
        const size = 0.2 * Math.max(0.6, Math.min(1.05, Math.pow(j.hx / 1.32, 0.8)));
        j.eyes = { size, gap: Math.max(0.15, (1.25 * size) / (2 * j.hx * 0.92)), up: j.kind === 'tower' ? 0.74 : j.kind === 'slab' ? 0.62 : 0.68 };
    }
    return list;
}

// The plain strawberry loaf, for tests and for ?plain.
export const plain = () => recipe(null, true);

// A run of numbers from 0 to 1 that's the same every time for the same seed.
export function random(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// The lamp hangs behind the jelly and to one side, so its light comes through the jelly towards you.
export const LIGHT = { at: [-3.0, 7.0, -2.4], to: [0.15, 0.3, 0.5], inner: 0.22, outer: 0.37 };
// A dim glow from in front, as off a far wall, so the eyes aren't lost in the jelly's own shadow.
export const FILL = { from: [0.45, 0.5, 0.74], colour: [0.5, 0.55, 0.68] };
