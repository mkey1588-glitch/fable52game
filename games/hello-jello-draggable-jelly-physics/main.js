import { holdable, flash, ready, track } from './shell.js';
import { boot } from './boot.js';
import { recorder } from './record.js';
import { Body, FACE } from './js/body.js';
import { Sim } from './js/sim.js';
import { Surface } from './js/surface.js';
import { createRenderer } from './js/render.js';
import { createEyes } from './js/eyes.js';
import { createTools } from './js/tools.js';
import { nextFrame } from './js/gl.js';
import { recipe, random, plain } from './js/world.js';

// Hello Jello. A jelly under a lamp. Drag across it to cut it; tap it to prod it. Once it's been cut there's a
// gun, a mallet and a weight in the bar as well.

const $ = id => document.getElementById(id);
const canvas = $('view');
const query = new URLSearchParams(location.search);

const STEP = 1 / 60;
const STRIDE = 5;           // the knife cuts every this many pixels it moves
const SHOVE = 0.55;         // how hard the two sides of a cut part
const PEEL = 3.0;           // how fast a piece cut right off falls away from the cut, at its top
const DROP = 1.5;           // how far a new jelly falls on to the floor
const NAME = 'Hello Jello', SITE = 'jello.sixfingerpunch.com';
const NOD = 16;             // seconds of being left alone before it starts to nod off
const BUSY = 9;             // if the physics takes longer than this many ms a frame, it takes smaller pains

async function start() {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no WebGL2');

    const body = new Body(), sim = new Sim(body), surface = new Surface(body), eyes = createEyes(body);
    let renderer = null;

    let dpr = 1;
    function fit() {
        dpr = Math.min(devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (w === canvas.width && h === canvas.height) return;
        canvas.width = w;
        canvas.height = h;
        renderer.resize(w, h);
    }

    // ------------------------------------------------------------ sound

    let sound = null;
    try {
        const { Sound } = await import('./js/audio.js');
        sound = new Sound({ muted: query.has('mute') });
        const unlock = () => sound.unlock();
        for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, unlock, { capture: true });
        sound.load();
        const mute = $('mute'), vol = $('volume').querySelector('input');
        const show = () => {
            mute.querySelector('use').setAttribute('href', sound.muted ? '#i-mute' : '#i-sound');
            mute.classList.toggle('on', sound.muted);
        };
        show();
        try { const v = localStorage.getItem('jello-volume'); if (v !== null) sound.volume = +v; } catch {}
        vol.value = sound.volume;
        vol.addEventListener('input', () => {
            sound.volume = +vol.value;
            if (sound.muted && +vol.value > 0) { sound.muted = false; show(); }
            try { localStorage.setItem('jello-volume', vol.value); } catch {}
        });
        vol.addEventListener('change', () => vol.blur());
        holdable(mute, $('volume'), () => { sound.muted = !sound.muted; show(); });
    } catch (e) {
        console.warn('No sound:', e.message);
        $('mute').hidden = true;
    }

    // The disc, the touch and the punch, over everything while the rest loads behind it.
    const booted = boot({ sound: sound ? () => { sound.unlock(); return { ctx: sound.ctx, node: sound.master }; } : undefined });

    renderer = await createRenderer(gl, canvas);
    canvas.width = canvas.height = 0;
    fit();
    addEventListener('resize', fit);

    // ------------------------------------------------------------ the jelly

    let cuts = 0, counted = false, pieces = 1;
    let landings = 0;                               // how many new jellies have come down
    let hello = 0, song = 0, fright = 0;            // when it next giggles, when it next sings, and how long since it last whimpered
    let idle = 0, asleep = false, breath = 0;      // seconds since anyone did anything; and whether it's nodded off

    // What's on the floor is made up from a number: a different jelly each time, or two. ?seed=7 asks for a
    // particular one, and ?plain for the first there ever was.
    let seed = query.has('seed') ? +query.get('seed') || 1 : (Math.random() * 1e9) | 0;

    function fresh() {
        const list = query.has('plain') ? plain() : recipe(random(seed));
        body.build(list);
        for (let i = 0; i < body.nV; i++) { body.x[i * 3 + 1] += DROP; body.p[i * 3 + 1] += DROP; }
        eyes.place(list);
        sim.substeps = 8;
        cuts = 0;
        pieces = list.length;
        tools.reset();
        knife = null;
        trail.length = 0;
        idle = 0;
        asleep = false;
        hello = 0;
        song = 30;      // set when it lands
        sound?.hush();
    }

    // ------------------------------------------------------------ the knife

    let knife = null;                   // { id, x, y, far } while a finger or the button is down
    const trail = [];                   // [x, y, life] behind it
    const pointer = { x: 0, y: 0, on: false };
    const hit = {}, ray = [0, 0, 0];
    let biting = 0;                     // seconds since the knife last cut anything

    const where = e => {
        const r = canvas.getBoundingClientRect();
        return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr];
    };

    function move(x, y) {
        const d = Math.hypot(x - knife.x, y - knife.y);
        if (d < STRIDE * dpr) return;
        const n = body.slice(renderer.cam, knife.x, knife.y, x, y, SHOVE, hit);
        knife.far += d;
        knife.x = x; knife.y = y;
        trail.push([x, y, 1]);
        if (trail.length > 40) trail.shift();
        if (!n) return;
        cuts += n;
        // The first bite of a stroke gets a squeak.
        if (!knife.bit) { knife.bit = true; sound?.squeak(hit.at[0] / 3); }
        biting = 0;
        eyes.wince(0.12);
        sound?.slice(Math.min(1, d / (60 * dpr)), hit.at[0] / 3);
        begun();
        if (!counted) { counted = true; track('Jello cut'); }
    }

    // ------------------------------------------------------------ the other things in the drawer

    // They're kept out of sight until the first cut: a knife and a gun in the bar would rather give the game
    // away. ?tools has them out from the start.
    let tool = 'knife';
    const TOOLS = ['knife', 'gun', 'mallet', 'weight'];
    function begun() {
        $('hint').classList.remove('on');
        for (const name of TOOLS) $(name).hidden = false;
    }
    for (const name of TOOLS) {
        $(name).addEventListener('click', () => {
            tool = name;
            for (const other of TOOLS) $(other).classList.toggle('on', other === name);
            track(`Jello ${name}`);
        });
    }

    const tools = createTools({
        body, sim, eyes, view: () => renderer.cam,
        on(what, o) {
            const pan = o.at ? o.at[0] / 3 : 0;
            if (what === 'bang') {
                sound?.gun(pan);
                renderer.jolt(0.25);
                if (!o.at) return;
                // A hole is a cut like any other, except that nothing's sent flying.
                pieces = body.sizes.filter(v => v > 0.0015).length;
                cuts++;
                eyes.wince(0.3);
                sound?.squeak(pan, 0.5);
            } else if (what === 'whack') {
                // On jelly it's a smash: the jelly's cracked, and settle() sends the pieces apart.
                if (o.soft) sound?.smash(pan); else sound?.mallet(pan);
                renderer.jolt(0.9);
                cuts += o.cut;
                if (o.soft) { eyes.wince(0.5); sound?.squeak(pan, 0.6); }
            } else if (what === 'thud') {
                sound?.weight(pan);
                renderer.jolt(2);
                if (o.gone) cuts++;
                if (o.soft) { eyes.wince(0.9); sound?.squeak(pan); }
            }
        }
    });

    // A tap with one of them in hand.
    function use(x, y) {
        if (tool === 'gun') tools.shoot(x, y); else if (tool === 'mallet') tools.whack(x, y); else tools.plonk(x, y);
        begun();
        sound?.hush();
        song = Math.max(song, 3 + Math.random() * 2);
    }

    // A piece has just come right off. It falls away from the cut, top first, so a slice flops over instead of
    // standing where it was. The smaller the piece the more it goes.
    function peel() {
        const { tv, nb, fs, x, v, w, comp, alive, vt } = body, n = body.pieces, mine = body.surfaces;
        const away = new Float64Array(n * 3), low = new Float64Array(n).fill(Infinity), high = new Float64Array(n).fill(-Infinity);
        for (let t = 0; t < body.nT; t++) {
            if (!alive[t]) continue;
            for (let f = 0; f < 4; f++) {
                if (nb[4 * t + f] >= 0 || fs[4 * t + f] >> 1 !== mine) continue;
                const a = tv[4 * t + FACE[f][0]] * 3, b = tv[4 * t + FACE[f][1]] * 3, c = tv[4 * t + FACE[f][2]] * 3;
                const ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2];
                const wx = x[c] - x[a], wy = x[c + 1] - x[a + 1], wz = x[c + 2] - x[a + 2];
                // The face looks at the other piece: away is the other way.
                const k = comp[t] * 3;
                away[k] -= uy * wz - uz * wy; away[k + 1] -= uz * wx - ux * wz; away[k + 2] -= ux * wy - uy * wx;
            }
        }
        const mid = new Float64Array(n * 3), count = new Float64Array(n);
        for (let i = 0; i < body.nV; i++) {
            if (w[i] === 0) continue;
            const c = comp[vt[i][0]], y = x[i * 3 + 1];
            if (y < low[c]) low[c] = y;
            if (y > high[c]) high[c] = y;
            mid[c * 3] += x[i * 3]; mid[c * 3 + 2] += x[i * 3 + 2];
            count[c]++;
        }
        let big = 0;
        for (let c = 1; c < n; c++) if (body.sizes[c] > body.sizes[big]) big = c;
        for (let c = 0; c < n; c++) {
            const k = c * 3, l = Math.hypot(away[k], away[k + 1], away[k + 2]);
            if (l < 1e-6) { away[k] = away[k + 1] = away[k + 2] = 0; continue; }
            away[k] /= l; away[k + 1] = away[k + 1] / l * 0.6; away[k + 2] /= l;
            // And outwards from the middle of the main lump, so a wedge cut out of the top hops off it rather
            // than straight up and back into its hole.
            if (c === big || !count[c]) continue;
            const ox = mid[k] / count[c] - mid[big * 3] / count[big], oz = mid[k + 2] / count[c] - mid[big * 3 + 2] / count[big], ol = Math.hypot(ox, oz);
            if (ol > 1e-6) { away[k] += ox / ol * 0.7; away[k + 2] += oz / ol * 0.7; }
        }
        for (let i = 0; i < body.nV; i++) {
            if (w[i] === 0) continue;
            const c = comp[vt[i][0]], k = c * 3;
            if (away[k] === 0 && away[k + 1] === 0 && away[k + 2] === 0) continue;
            const speed = PEEL * Math.min(1, 0.45 / body.sizes[c]) * (0.25 + (x[i * 3 + 1] - low[c]) / Math.max(0.2, high[c] - low[c]));
            v[i * 3] += away[k] * speed; v[i * 3 + 1] += away[k + 1] * speed; v[i * 3 + 2] += away[k + 2] * speed;
        }
    }

    // Every piece with an eye in it swells upwards a little, top most: a breath when it's asleep, a jump when
    // it's woken.
    function swell(speed) {
        const lively = new Set();
        for (const e of eyes.list) if (!e.loose) lively.add(body.comp[e.anchor.tet]);
        for (const c of lively) {
            if (sim.retired[c]) continue;
            sim.awake[c] = 1;
            sim.calm[c] = sim.tired[c] = 0;
            for (let i = 0; i < body.nV; i++) {
                if (body.w[i] === 0 || sim.vcomp[i] !== c) continue;
                body.v[i * 3 + 1] += speed * body.x[i * 3 + 1];
            }
        }
    }

    // Somebody's about. If it was asleep, it wakes with a start.
    function stir() {
        if (asleep) {
            asleep = false;
            swell(1.6);
            eyes.jump();
            sound?.squeak(0);
        }
        idle = 0;
    }

    // The knife's out and hovering: it trembles.
    function shiver(t, dt) {
        const push = 60 * Math.sin(t * 70) * dt, lively = new Set();
        for (const e of eyes.list) if (!e.loose) lively.add(body.comp[e.anchor.tet]);
        for (const c of lively) {
            if (sim.retired[c]) continue;
            sim.awake[c] = 1;
            sim.calm[c] = sim.tired[c] = 0;
            for (let i = 0; i < body.nV; i++) {
                if (body.w[i] === 0 || sim.vcomp[i] !== c) continue;
                body.v[i * 3] += push * body.x[i * 3 + 1];
            }
        }
    }

    // A tap: a prod at the nearest bit of jelly under the finger.
    function prod(x, y) {
        const cam = renderer.cam;
        cam.ray(x, y, ray);
        let best = -1, near = Infinity;
        for (const i of sim.surf) {
            const k = i * 3, px = body.x[k] - cam.eye[0], py = body.x[k + 1] - cam.eye[1], pz = body.x[k + 2] - cam.eye[2];
            const along = px * ray[0] + py * ray[1] + pz * ray[2];
            const off = Math.hypot(px - ray[0] * along, py - ray[1] * along, pz - ray[2] * along);
            if (off < 0.16 && along < near) { near = along; best = i; }
        }
        if (best < 0) return;
        const at = [body.x[best * 3], body.x[best * 3 + 1], body.x[best * 3 + 2]];
        sim.poke(at, ray, 0.75, 7);
        eyes.wince(0.1);
        sound?.prod(at[0] / 3);
    }

    canvas.addEventListener('pointerdown', e => {
        stir();
        if (e.button || knife) return;
        const [x, y] = where(e);
        if (tool !== 'knife') {
            pointer.x = x; pointer.y = y; pointer.on = e.pointerType === 'mouse';
            use(x, y);
            return;
        }
        canvas.setPointerCapture(e.pointerId);
        knife = { id: e.pointerId, x, y, far: 0 };
        // The knife's out: a whimper, now and then.
        sound?.hush();
        song = Math.max(song, 3 + Math.random() * 2);
        if (fright > 3 && Math.random() < 0.6) { fright = 0; sound?.whimper(0); }
        pointer.x = x; pointer.y = y; pointer.on = true;
        trail.length = 0;
        trail.push([x, y, 1]);
        body.begin();
    });
    canvas.addEventListener('pointermove', e => {
        stir();
        const [x, y] = where(e);
        pointer.x = x; pointer.y = y; pointer.on = true;
        if (!knife || e.pointerId !== knife.id) return;
        for (const c of e.getCoalescedEvents?.() ?? [e]) move(...where(c));
        move(x, y);
    });
    const lift = e => {
        if (!knife || e.pointerId !== knife.id) return;
        if (knife.far < 8 * dpr) prod(knife.x, knife.y);
        body.end();
        knife = null;
        if (e.pointerType !== 'mouse') pointer.on = false;
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);
    canvas.addEventListener('pointerleave', e => { if (!knife && e.pointerType === 'mouse') pointer.on = false; });

    $('again').addEventListener('click', () => { seed = (Math.random() * 1e9) | 0; fresh(); sound?.drop(); });

    // The camera stays tight on the jelly, which stays in the middle.
    // For bits that have fallen further out it backs off a little, not far enough to take them all in. It holds
    // still while the knife's in.
    function watch(dt) {
        if (knife || tools.busy) return;
        // The jelly is every piece that's a fair share of all there is. Going by the biggest piece alone, the
        // picture slid sideways every time a cut changed which piece that was.
        let big = 0, all = 0;
        for (let c = 0; c < body.pieces; c++) {
            all += body.sizes[c];
            if (body.sizes[c] > body.sizes[big]) big = c;
        }
        const least = Math.min(all * 0.08, body.sizes[big] * 0.4);
        let x0 = Infinity, x1 = -Infinity, top = 0, far0 = Infinity, far1 = -Infinity;
        for (let i = 0; i < body.nV; i++) {
            if (body.w[i] === 0) continue;
            const x = body.x[i * 3], y = body.x[i * 3 + 1];
            if (x < far0) far0 = x;
            if (x > far1) far1 = x;
            if (body.sizes[body.comp[body.vt[i][0]]] < least) continue;
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y > top) top = y;
        }
        if (x0 <= x1) renderer.follow(x0, x1, top, dt, Math.min(0.5, Math.max(0, far1 - x1, x0 - far0) * 0.3));
    }

    // The mesh has changed: weigh it again, and if a piece has come right off, send it on its way.
    function settle() {
        if (!body.dirty) return;
        body.dirty = false;
        body.changed();
        const now = body.sizes.filter(v => v > 0.0015).length;
        if (now > pieces) { peel(); if (hit.at) eyes.look(hit.at.slice(), 1.3); }
        pieces = now;
    }

    // ------------------------------------------------------------ a picture of what's left

    // The scene as it stands, drawn again at a link preview's size, with the Six Finger Punch frame and the
    // name over it as bin/og puts them.
    const border = new Image();
    border.src = 'og-frame.png';

    async function picture() {
        const w = 1200, h = 630, card = document.createElement('canvas'), was = [canvas.width, canvas.height];
        card.width = w; card.height = h;
        // Drawn at twice the size and straight back again, all in one go, so the page never shows it.
        canvas.width = w * 2; canvas.height = h * 2;
        renderer.resize(w * 2, h * 2);
        surface.fill();
        renderer.draw({ surface, eyes: eyes.list, trail: [], time, bits: tools.bits, props: tools.props });
        const ctx = card.getContext('2d');
        ctx.drawImage(canvas, 0, 0, w, h);
        canvas.width = was[0]; canvas.height = was[1];
        renderer.resize(was[0], was[1]);
        renderer.draw({ surface, eyes: eyes.list, trail, time, bits: tools.bits, props: tools.props });

        await Promise.all([
            border.complete ? null : new Promise((yes, no) => { border.onload = yes; border.onerror = no; }),
            document.fonts.load('700 60px "Chakra Petch"'),
            document.fonts.load('500 30px "Chakra Petch"')
        ]);
        ctx.drawImage(border, 0, 0, w, h);
        // The name top-left, as on the link preview, and where to find it bottom-left.
        const write = (text, font, x, y, top) => {
            ctx.font = font;
            const m = ctx.measureText(text), px = x + m.actualBoundingBoxLeft, py = top ? y + m.actualBoundingBoxAscent : y - m.actualBoundingBoxDescent;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.filter = 'blur(5px)';
            ctx.fillText(text, px, py + 4);
            ctx.filter = 'none';
            ctx.fillStyle = '#f1f1f3';
            ctx.fillText(text, px, py);
        };
        write(NAME, '700 60px "Chakra Petch"', 44, 34, true);
        write(SITE, '500 30px "Chakra Petch"', 46, h - 40, false);
        return card;
    }

    // On a phone it goes to the share sheet. On a desktop it's copied, ready to paste, or saved if it can't be.
    let sharing = false;
    $('share').addEventListener('click', async () => {
        if (sharing) return;
        sharing = true;
        const button = $('share');
        button.classList.add('busy');
        try {
            const card = await picture();
            const jpeg = await new Promise(r => card.toBlob(r, 'image/jpeg', 0.9));
            const file = new File([jpeg], 'jello.jpg', { type: 'image/jpeg' });
            if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
                await navigator.share({ files: [file], title: NAME, url: `https://${SITE}` }).catch(() => {});
            } else {
                let copied = false;
                try {
                    const png = await new Promise(r => card.toBlob(r, 'image/png'));
                    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
                    copied = true;
                } catch {}
                if (!copied) {
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(jpeg);
                    a.download = 'jello.jpg';
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                }
            }
            flash(button, 'done');
            track('Jello share');
        } catch (e) {
            console.warn(e);
            flash(button, 'failed');
        }
        button.classList.remove('busy');
        sharing = false;
    });

    // ------------------------------------------------------------ every frame

    const rec = recorder(canvas, { sound: async () => { sound?.unlock(); return sound ? { ctx: sound.ctx, node: sound.out } : null; } });
    const target = [0, 0, 0];
    let last = 0, owed = 0, time = 0, load = 0, heavy = 0;
    let paused = false;         // for tests: nothing moves but what run() moves

    function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000 || STEP);
        last = now;
        if (paused) return;
        time += dt;
        biting += dt;
        fit();

        settle();
        tools.update(dt);
        settle();       // the mallet and the weight cut as they land
        owed = Math.min(owed + dt, STEP * 2);
        const t0 = performance.now();
        let steps = 0;
        while (owed >= STEP * 0.999) {
            sim.step(STEP);
            owed -= STEP;
            steps++;
            // A new jelly, down: it's pleased with itself, most times.
            if (sim.landed > 0 && sound?.land(sim.landed)) {
                // The first jelly there ever is sings the moment it's down: people are off within seconds.
                // Later ones sing half the time, and otherwise mostly giggle.
                if (++landings === 1 || Math.random() < 0.5) { sound.whistle(); song = 6 + Math.random() * 4; }
                else { hello = Math.random() < 0.75 ? 0.75 : 0; song = 4 + Math.random() * 3; }
            }
        }
        // A jelly in a lot of pieces is a lot of work: take fewer pains over each step rather than slow down.
        if (steps) {
            load += ((performance.now() - t0) / steps - load) * 0.1;
            heavy = load > BUSY ? heavy + 1 : 0;
            if (heavy > 20 && sim.substeps > 4) { sim.substeps--; heavy = 0; }
        }
        sound?.wobble(sim, body, dt);

        watch(dt);

        // The eyes look at a point on the way to wherever the pointer is.
        const cam = renderer.cam;
        let look = null;
        if (pointer.on) {
            cam.ray(pointer.x, pointer.y, ray);
            const d = Math.hypot(cam.eye[0], cam.eye[1] - 0.6, cam.eye[2]) - 1.6;
            target[0] = cam.eye[0] + ray[0] * d; target[1] = cam.eye[1] + ray[1] * d; target[2] = cam.eye[2] + ray[2] * d;
            look = target;
        }
        // Its own noises: a giggle on landing, a whimper and a shiver while the knife's out but not yet in, and
        // a little whistled song as it lands and then every few seconds for as long as the knife's away and
        // it's awake.
        fright += dt;
        if (hello > 0 && (hello -= dt) <= 0) sound?.giggle(0);
        if (knife && biting > 0.3) shiver(time, dt);
        if (!knife && !asleep && (song -= dt) <= 0) { song = 6 + Math.random() * 4; sound?.whistle(); }

        // Left alone, it nods off, and then breathes slow and deep.
        idle += dt;
        const sleepy = Math.min(1, Math.max(0, (idle - NOD) / 4));
        if (sleepy >= 1 && !asleep) { asleep = true; breath = 1.5; }
        if (asleep) {
            breath -= dt;
            if (breath < 0) { breath = 3.4; swell(0.22); sound?.snore(); }
        }
        eyes.update(dt, { target: look, pressed: !!knife || tools.busy, cutting: !!knife && biting < 0.25, sleepy, surf: sim.surf });
        // An eye that's been cut right out pops, and the jelly it came from has something to say about it.
        for (const ev of eyes.events) {
            if (ev.what === 'pop') { sound?.pop(ev.at[0] / 3); sound?.squeak(ev.at[0] / 3); track('Jello eye'); } else sound?.tock(ev.hard, ev.at[0] / 3);
        }
        eyes.events.length = 0;

        for (let i = trail.length - 1; i >= 0; i--) {
            trail[i][2] -= dt * (knife ? 3.2 : 5);
            if (trail[i][2] <= 0) trail.splice(i, 1);
        }
        surface.fill();
        renderer.draw({ surface, eyes: eyes.list, trail, time, bits: tools.bits, props: tools.props });
    }

    if (query.has('tools')) begun();
    fresh();
    // One frame up before the preloader lifts, then nothing moves until the boot hands over.
    surface.fill();
    eyes.update(0, { target: null, pressed: false, cutting: false });
    renderer.draw({ surface, eyes: eyes.list, trail, time: 0 });

    await nextFrame();
    ready();
    await booted;
    // The invitation, which is not quite the whole truth. A finger touches; a mouse clicks.
    $('hint').innerHTML = `${matchMedia('(pointer: coarse)').matches ? 'Touch' : 'Click'} and drag to <b>tickle</b> the jelly`;
    $('hint').classList.add('on');
    fresh();
    sound?.drop();
    last = performance.now();
    requestAnimationFrame(frame);

    // For poking at from the console and from tests.
    // run(seconds) moves everything on without waiting for frames, for a tab that isn't being drawn.
    const run = seconds => { for (let i = 0; i < seconds * 60; i++) { settle(); tools.update(STEP); settle(); sim.step(STEP); watch(STEP); time += STEP; } };
    window.jello = { body, sim, surface, eyes, renderer, tools, fresh, run, picture, get tool() { return tool; }, get paused() { return paused; }, set paused(v) { paused = v; }, set tool(v) { $(v).click(); }, get seed() { return seed; }, set seed(v) { seed = v; }, get sound() { return sound; }, get idle() { return idle; }, set idle(v) { idle = v; }, get cuts() { return cuts; }, get load() { return load; } };
}

start().catch(e => {
    console.error(e);
    $('sorry').hidden = false;
    ready();
});
