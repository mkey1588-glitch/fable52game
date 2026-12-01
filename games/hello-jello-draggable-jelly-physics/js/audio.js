// The sound: recordings made with bin/sfx (source/audio). The knife going through, a squeak when it first bites,
// plops as pieces land, a soft wet wobble that's only there while the jelly's moving, and a snore when it's
// been left alone long enough to nod off.

const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[(Math.random() * list.length) | 0];

const FILES = ['slice', 'plop', 'squeak', 'wobble', 'drop', 'snore', 'pop', 'giggle', 'whistle', 'whistle-2', 'whistle-3', 'scared', 'gun', 'gun-2', 'mallet', 'smash', 'weight'];
// Its songs: little whistled tunes, each a stretch of one of three recordings. Which recording, where the tune
// starts and how long it lasts.
const SONGS = [
    ['whistle', 0.3, 3.5], ['whistle', 4.15, 3.95], ['whistle', 10.85, 2.35], ['whistle', 13.53, 2.25],
    ['whistle-2', 0, 3.6], ['whistle-2', 4.1, 3.05], ['whistle-2', 13.51, 1.45], ['whistle-2', 15.5, 2.45],
    ['whistle-3', 0, 2.5], ['whistle-3', 6.88, 1.95], ['whistle-3', 10.83, 1.82], ['whistle-3', 14.11, 2.2]
];
const WOBBLE = 0.5;         // how loud the wobble gets, against the rest at 1

// Every separate sound in a recording of several: where each starts and how long it runs, so each can be played
// on its own. One starts where the loudness jumps to `rise` times what it's been lately. (From Spider.)
function cuts(buffer, { floor = 0.08, rise = 3, gap = 0.12, most = 0.3 } = {}) {
    const data = buffer.getChannelData(0), rate = buffer.sampleRate, hop = Math.round(rate * 0.004);
    const level = [];
    let top = 0;
    for (let i = 0; i < data.length; i += hop) {
        let sum = 0;
        for (let j = i; j < Math.min(i + hop, data.length); j++) sum += data[j] * data[j];
        level.push(Math.sqrt(sum / hop));
        top = Math.max(top, level.at(-1));
    }
    const found = [];
    let last = -Infinity, lately = 0;
    level.forEach((l, i) => {
        const t = (i * hop) / rate;
        if (l > top * floor && l > lately * rise && t - last > gap) {
            found.push(Math.max(0, t - 0.008));
            last = t;
        }
        lately += (l - lately) * 0.08;
    });
    return found.map((t, i) => [t, Math.min(most, (found[i + 1] ?? buffer.duration) - t)]);
}

export class Sound {
    constructor({ muted = false } = {}) {
        // An iPhone's silent switch mutes web audio unless it's playback, as video is.
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
        const AC = window.AudioContext || window.webkitAudioContext;
        const c = (this.ctx = new AC());
        this.master = c.createGain();
        // A safety limiter only: set lower, a compressor adds loudness of its own.
        const limit = c.createDynamicsCompressor();
        limit.threshold.value = -2;
        limit.knee.value = 2;
        limit.ratio.value = 12;
        limit.attack.value = 0.002;
        limit.release.value = 0.2;
        this.master.connect(limit).connect(c.destination);
        this.out = limit;       // the last before the speakers, for recording

        this.buffers = {};
        this.slices = {};
        this._volume = 0.5;     // it starts quiet
        this._muted = muted;
        this.last = {};
        this.moving = 0;
        this.fell = false;
        this.level();
    }

    get now() { return this.ctx.currentTime; }
    get volume() { return this._volume; }
    set volume(v) { this._volume = v; this.level(); }
    get muted() { return this._muted; }
    set muted(m) { this._muted = m; this.level(); }

    level() {
        // The slider is squared: ears hear loudness in ratios, and the bottom half of a straight one did nothing.
        this.master.gain.setTargetAtTime(this._muted ? 0 : this._volume * this._volume * 1.6, this.now, 0.05);
    }

    load() {
        const get = async name => {
            try {
                const res = await fetch(`media/audio/${name}.mp3`);
                if (!res.ok) throw new Error(`${name}: ${res.status}`);
                this.buffers[name] = await this.ctx.decodeAudioData(await res.arrayBuffer());
            } catch (err) { console.error(err); }
        };
        this.loading ??= Promise.all(FILES.map(get)).then(() => {
            const b = this.buffers;
            if (b.slice) this.slices.slice = cuts(b.slice, { floor: 0.12, gap: 0.14, most: 0.3 });
            if (b.plop) this.slices.plop = cuts(b.plop, { floor: 0.12, gap: 0.3, most: 0.5 });
            if (b.squeak) this.slices.squeak = cuts(b.squeak, { floor: 0.15, gap: 0.6, most: 0.8 });
            if (b.pop) this.slices.pop = cuts(b.pop, { floor: 0.15, gap: 0.3, most: 0.45 });
            if (b.smash) this.slices.smash = cuts(b.smash, { floor: 0.15, gap: 0.6, most: 1.2 });
            if (b.mallet) this.slices.mallet = cuts(b.mallet, { floor: 0.15, gap: 0.6, most: 0.9 });
            // The creature's own noises, picked out of each recording by ear's stand-in, ffmpeg: where each starts
            // and how long it lasts.
            if (b.giggle) this.slices.giggle = [[0, 1.55], [3.75, 1.1], [6.52, 0.9], [9.53, 1.08]];
            if (b.scared) this.slices.scared = [[0, 1.6], [1.87, 0.63], [2.72, 2], [4.8, 2.2], [7.2, 2]];
            // Four breaths, each an in and an out: where each starts and how long it lasts.
            if (b.snore) this.slices.snore = [[0, 1.8], [2.9, 2.4], [6.08, 2.5], [9.9, 2.9]];
        });
        return this.loading;
    }

    // Called inside every click, tap or key until it's playing: browsers only let sound start there, and an iPhone
    // only at the end of a touch or the click after. Never waited on.
    unlock() {
        if (this.ctx.state === 'running') return;
        this.ctx.resume().catch(() => {});
        const src = this.ctx.createBufferSource();
        src.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        src.connect(this.ctx.destination);
        src.start();
    }

    play(name, { gain = 1, pan = 0, rate = 1, offset = 0, length, loop = false } = {}) {
        const buf = this.buffers[name];
        if (!buf || this.ctx.state !== 'running') return null;
        const c = this.ctx, src = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner();
        src.buffer = buf;
        src.playbackRate.value = rate;
        src.loop = loop;
        p.pan.value = Math.max(-1, Math.min(1, pan));
        g.gain.value = gain;
        src.connect(g).connect(p).connect(this.master);
        if (length) {
            // A short fade at the end, so a sound cut out of the middle of a recording doesn't click.
            g.gain.setValueAtTime(gain, this.now + Math.max(0, length / rate - 0.03));
            g.gain.linearRampToValueAtTime(0, this.now + length / rate);
            src.start(0, offset, length);
        } else src.start(0, offset);
        return { src, gain: g };
    }

    // One of the separate sounds in a recording, never the same one twice running, and not more often than `every`.
    one(name, every, o) {
        const list = this.slices[name];
        if (!list?.length || this.now - (this.last[name] ?? -9) < every) return;
        let s = pick(list);
        if (list.length > 1) while (s === this.last[name + 's']) s = pick(list);
        this.last[name] = this.now;
        this.last[name + 's'] = s;
        return this.play(name, { ...o, offset: s[0], length: s[1], rate: (o.rate ?? 1) * rand(0.92, 1.08) });
    }

    // The knife going through: how fast, and where across the room.
    slice(speed, pan) {
        this.one('slice', 0.1, { gain: 0.35 + 0.5 * speed, pan });
    }

    // The first bite of a stroke, or a prod: it squeaks. Not every time.
    squeak(pan, chance = 1) {
        if (Math.random() < chance) this.one('squeak', 1.1, { gain: 0.5, pan, rate: rand(1.05, 1.3) });
    }

    prod(pan) {
        this.one('plop', 0.1, { gain: 0.4, pan, rate: 1.3 });
        this.squeak(pan, 0.5);
    }

    // Pleased with itself, having landed.
    giggle(pan) {
        this.voice = this.one('giggle', 1.5, { gain: 0.5, pan }) ?? this.voice;
    }

    // Nothing doing: a little tune.
    whistle() {
        if (this.now - (this.last.song ?? -9) < 4.5) return;
        // A different song from last time.
        let n = (Math.random() * SONGS.length) | 0;
        if (n === this.last.sang) n = (n + 1) % SONGS.length;
        const [name, offset, length] = SONGS[n], sound = this.play(name, { gain: 0.4, offset, length, rate: rand(0.97, 1.04) });
        if (!sound) return;
        this.last.song = this.now;
        this.last.sang = n;
        this.voice = sound;
    }

    // The knife's out.
    whimper(pan) {
        this.voice = this.one('scared', 3, { gain: 0.45, pan }) ?? this.voice;
    }

    // Whatever it was saying, it stops.
    hush() {
        if (!this.voice) return;
        const { src, gain } = this.voice;
        gain.gain.cancelScheduledValues(this.now);
        gain.gain.setTargetAtTime(0, this.now, 0.04);
        try { src.stop(this.now + 0.25); } catch {}
        this.voice = null;
    }

    // An eye comes out.
    // The other things done to it: a shot, a mallet coming down, a weight landing.
    // Two recordings of one real shot each: a crack, and one with more boom.
    gun(pan) { this.play(pick(['gun', 'gun-2']), { gain: 0.75, pan, rate: rand(0.94, 1.06) }); }
    // The mallet on the bare floor, and the mallet on jelly.
    mallet(pan) { this.one('mallet', 0.08, { gain: 0.8, pan }); }
    smash(pan) { this.one('smash', 0.08, { gain: 0.85, pan }); }
    weight(pan) { this.play('weight', { gain: 0.95, pan }); }

    pop(pan) {
        this.one('pop', 0.2, { gain: 0.7, pan });
    }

    // And bounces.
    tock(hard, pan) {
        this.one('plop', 0.12, { gain: Math.min(0.45, hard * 0.07), pan, rate: 1.6 });
    }

    // Asleep: one soft breath.
    snore() {
        this.one('snore', 2, { gain: 0.25 });
    }

    // A new jelly's on its way down.
    drop() { this.fell = true; }

    // Something hit the floor, this hard.
    land(hard) {
        if (this.fell) {
            this.fell = false;
            this.play('drop', { gain: 0.8 });
            this.last.plop = this.now + 0.4;
            return true;
        }
        this.one('plop', 0.25, { gain: Math.min(0.8, hard * 45), rate: rand(0.8, 1.1) });
    }

    // The wobble follows how fast the jelly's moving, and is silent when it's still.
    wobble(sim, body, dt) {
        // How much of the jelly is moving, not how fast its fastest corner is: a crumb twitching in a corner
        // kept the wobble going for ever.
        const want = Math.min(1, Math.max(0, sim.stir - 0.12) * 1.6);
        this.moving += (want - this.moving) * Math.min(1, (want > this.moving ? 12 : 3) * dt);
        if (!this.bed && this.buffers.wobble && this.ctx.state === 'running') this.bed = this.play('wobble', { gain: 0, loop: true });
        if (this.bed) {
            this.bed.gain.gain.setTargetAtTime(this.moving * WOBBLE, this.now, 0.05);
            this.bed.src.playbackRate.setTargetAtTime(0.9 + 0.3 * this.moving, this.now, 0.1);
        }
    }
}
