// The Six Finger Punch boot: what every project opens on, and its preloader. A disc spins in space while the page
// loads. When it has, the disc fades out and a big Play button takes its place. Pressing it is what lets the
// browser make sound, so that comes first: the sound is woken, and only then does the button shoot off into the
// distance, the fist come back the other way and punch the screen, and the logo land: three seconds or so, then
// it fades into the page. A second press skips it.
//
// It used to be the disc that asked to be touched. People didn't know they were meant to.
//
// It stands alone: this file and boot.mp3 beside it, plus the sfp.svg and wordmark.svg every project has. It
// starts itself the moment this file runs, so the page gives it a script tag of its own ahead of main.js:
//   <script type="module" src="/boot.js"></script>
// and it's up before the rest of the page's code has even arrived. While the page loads, the disc is turned by
// CSS alone, so it keeps turning however busy the page is; drawn frame by frame it stuttered. Nothing is drawn to
// its canvas until the page has called ready().
//
// A project wires it at the top of main.js:
//   const booted = boot({ sound: () => ({ ctx, node }) });
//   booted.then(() => { /* show the title, start the music, set the page running */ });
// The page loads, draws a frame, calls ready() and then holds still until that promise settles.
// `sound` is called inside each press, so it's where the project wakes its own sound; it gives the audio context
// and the node to play the boot's sound into (after the project's volume), or nothing, and the boot makes do
// with a context of its own. While the boot is up the page gets no clicks or keys.
//
// ?noboot skips it, and so does ?record. boot({ skip: true }) does too, for a project's own test links: the
// shell's plain preloader takes over. The sound is built by projects/brand/build/boot.mjs, cut to the times below.

const TAU = Math.PI * 2;
const YELLOW = '#fffc00';

// The sequence, in seconds after the touch.
const AWAY = 0.5;       // the disc is gone
const BACK = 0.55;      // the fist sets off from where it went
const HIT = 0.87;       // and lands
const WORDS = 1.17;     // the name slams in under it
const END = 2.75;       // it starts to fade into the page
const FADE = 0.45;

const BEAT = 0.8;                               // the disc's pulse while it waits
const MARK = 2002 / 1934, WORD = 1932 / 758;    // the shapes of sfp.svg and wordmark.svg
const LOUD = 0.8;                               // the sound, against the project's own at 1

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = k => k * k * (3 - 2 * k);
// The throb, through one beat (0 to 1): up quickly, down slowly, and no snap at either end. Anything that
// jumps from one frame to the next reads as a stutter.
const throb = k => (k < 0.2 ? smooth(k / 0.2) : Math.pow(smooth(1 - (k - 0.2) / 0.8), 2));

// Over the page, its bar and its info window. The disc and the button are ordinary elements moved by CSS, which
// the browser keeps moving while the page's own code is busy.
const CSS = `
#boot { position: fixed; inset: 0; z-index: 11; cursor: default; touch-action: none; overflow: hidden; user-select: none; -webkit-user-select: none;
    background: radial-gradient(circle at 50% 50%, #3a3a42, #232328 55%, #151518); transition: opacity ${FADE}s; }
#boot.wait, #boot.arm { cursor: pointer; }
#boot.out { opacity: 0; pointer-events: none; }
#boot canvas.screen { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
#boot .disc { position: absolute; left: 50%; top: 50%; width: 52vmin; height: 52vmin; margin: -26vmin 0 0 -26vmin;
    animation: boot-bob 3.7s ease-in-out infinite alternate; transition: opacity 0.35s; }
#boot:not(.load) .disc { opacity: 0; }
#boot .disc .glow { position: absolute; inset: -80%; background: radial-gradient(circle, rgba(255,252,0,0.2), rgba(255,252,0,0) 62%);
    animation: boot-in 0.4s 0.2s both, boot-glow ${BEAT}s ease-out infinite; }
#boot .disc .tilt { position: absolute; inset: 0; transform: rotate(-11deg) scaleY(0.5); animation: boot-in 0.4s 0.2s both; }
#boot .disc .edge { position: absolute; inset: 7% 0 -7% 0; border-radius: 50%; background: #5a5d66; }
#boot .disc canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
#boot .disc .ring { animation: boot-spin 1.85s linear infinite; }
#boot .play { position: absolute; left: 50%; top: 50%; width: 34vmin; height: 34vmin; margin: -17vmin 0 0 -17vmin; padding: 0; border: 0;
    background: none; cursor: pointer; opacity: 0; transform: scale(0.5); pointer-events: none; outline: none;
    -webkit-tap-highlight-color: transparent; transition: opacity 0.3s, transform 0.4s cubic-bezier(0.2, 1.7, 0.4, 1); }
#boot.wait .play, #boot.arm .play { opacity: 1; transform: scale(1); pointer-events: auto; }
#boot.arm .play { transform: scale(0.9); transition: transform 0.08s; }
#boot.go .play, #boot.out .play { opacity: 0; transition: none; }
#boot .play svg { display: block; width: 100%; height: 100%; overflow: visible; }
#boot.wait .play svg { animation: boot-beat ${BEAT}s ease-out infinite; }
@keyframes boot-in { from { opacity: 0; } }
@keyframes boot-spin { to { transform: rotate(360deg); } }
@keyframes boot-bob { from { transform: translateY(-1.2vmin); } to { transform: translateY(1.2vmin); } }
@keyframes boot-glow { 0% { opacity: 0.45; } 20% { opacity: 1; } 100% { opacity: 0.45; } }
@keyframes boot-beat { 0% { transform: scale(1); } 20% { transform: scale(1.07); } 100% { transform: scale(1); } }`;

// The Play button: Punch Yellow, a black edge and a black triangle. The same picture is drawn on the canvas when
// it flies off.
const PLAY = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45.5" fill="#fffc00" stroke="#000" stroke-width="6"/><path d="M39 27.5 L77 50 L39 72.5 Z" fill="#000" stroke="#000" stroke-width="4" stroke-linejoin="round"/></svg>';

// An SVG as a picture `width` pixels across. Ours have no size of their own, and without one some browsers
// won't draw them to a canvas, so it's given one first.
async function art(file, width) {
    const text = await (await fetch(new URL(file, import.meta.url))).text();
    const box = text.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/);
    const url = URL.createObjectURL(new Blob([text.replace('<svg ', `<svg width="${box[1]}" height="${box[2]}" `)], { type: 'image/svg+xml' }));
    const img = new Image();
    await new Promise((yes, no) => { img.onload = yes; img.onerror = no; img.src = url; });
    const c = document.createElement('canvas');
    c.width = width;
    c.height = Math.round(width * box[2] / box[1]);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    return c;
}

// The same picture in black and white, as a manga panel would have it: the yellow goes white, the black stays.
function inked(src) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    const img = x.getImageData(0, 0, c.width, c.height), p = img.data;
    for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = p[i] > 110 ? 255 : 0;
    x.putImageData(img, 0, 0);
    return c;
}

// The same picture in one flat colour, for the red and cyan ghosts.
function flat(src, colour) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = colour;
    x.fillRect(0, 0, c.width, c.height);
    return c;
}

function start() {
    // The project's own way of waking its sound, handed over by boot().
    let sound = null;

    const style = document.createElement('style');
    style.textContent = CSS;
    const el = document.createElement('div');
    el.id = 'boot';
    el.className = 'load';
    el.innerHTML = `<canvas class="screen"></canvas><div class="disc"><div class="glow"></div><div class="tilt"><div class="edge"></div><canvas class="face"></canvas><canvas class="ring"></canvas></div></div><button class="play" aria-label="Play">${PLAY}</button>`;
    document.head.append(style);
    document.body.append(el);
    const canvas = el.firstChild;
    canvas.style.visibility = 'hidden';
    const ctx = canvas.getContext('2d', { alpha: false });
    // This is the preloader now: the shell's own stays out of sight, and is only watched for the page being ready.
    const plain = document.getElementById('loader');
    if (plain) plain.style.visibility = 'hidden';

    let done;
    const finished = new Promise(yes => (done = yes));

    // 'load' while the page does, 'wait' for the press, 'arm' while the sound wakes, 'go' through the punch, 'out'
    // as it fades, 'gone'.
    let state = 'load', t = 0, t0 = 0, armed = 0, end = END, last = performance.now(), raf = 0;

    // ------------------------------------------------------------ the pictures

    const pics = {};
    art('sfp.svg', 1024).then(c => { pics.mark = c; pics.markRed = flat(c, '#ff2850'); pics.markCyan = flat(c, '#22e4ff'); pics.markInk = inked(c); }).catch(err => console.warn('No mark:', err.message));
    art('wordmark.svg', 1280).then(c => { pics.word = c; pics.wordRed = flat(c, '#ff2850'); pics.wordCyan = flat(c, '#22e4ff'); }).catch(err => console.warn('No wordmark:', err.message));

    // ------------------------------------------------------------ the sound

    let audio = null, own = null, buffer = null, playing = null;
    fetch(new URL('boot.mp3', import.meta.url))
        .then(res => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(res.status))))
        // Decoded without a live context, so it's ready before the touch.
        .then(data => new Promise((yes, no) => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100).decodeAudioData(data, yes, no)))
        .then(b => (buffer = b))
        .catch(err => console.warn('No boot sound:', err.message));

    // An iPhone older than iOS 17 mutes web audio with its silent switch, and has no way to be asked not to. Sound
    // from an <audio> element isn't muted, and while one is playing nor is anything else: so a silent one plays.
    let hush = null;
    function unmute() {
        if (hush || navigator.audioSession) return;
        const ua = navigator.userAgent || '';
        if (!(/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))) return;
        try {
            // A quarter of a second of nothing, as a WAV.
            const n = 2000, wav = new Uint8Array(44 + n), v = new DataView(wav.buffer);
            'RIFF'.split('').forEach((c, i) => (wav[i] = c.charCodeAt(0)));
            v.setUint32(4, 36 + n, true);
            'WAVEfmt '.split('').forEach((c, i) => (wav[8 + i] = c.charCodeAt(0)));
            v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
            v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
            'data'.split('').forEach((c, i) => (wav[36 + i] = c.charCodeAt(0)));
            v.setUint32(40, n, true);
            wav.fill(128, 44);
            hush = new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' })));
            hush.loop = true;
            hush.setAttribute('playsinline', '');
            hush.setAttribute('x-webkit-airplay', 'deny');
            hush.play().catch(() => {});
            document.addEventListener('visibilitychange', () => (document.hidden ? hush.pause() : hush.play().catch(() => {})));
        } catch {}
    }

    // Inside a press: wake the project's sound, or make our own, and get it running. This is the press's first
    // job, on everything. An iPhone only counts the end of a touch, so it's tried in every event of the press,
    // and nothing here waits.
    function wake() {
        unmute();
        let a = null;
        try { a = sound?.(); } catch (err) { console.warn(err); }
        if (a?.then) { a.then(v => { if (v?.ctx && !playing) audio = v; }).catch(() => {}); a = null; }
        if (a?.ctx) audio = a;
        if (!audio) {
            try {
                if (navigator.audioSession) navigator.audioSession.type = 'playback';
                own = new (window.AudioContext || window.webkitAudioContext)();
                audio = { ctx: own, node: null };
            } catch {}
        }
        const c = audio?.ctx;
        if (!c || c.state === 'running') return;
        c.resume().catch(() => {});
        const s = c.createBufferSource();
        s.buffer = c.createBuffer(1, 1, c.sampleRate);
        s.connect(c.destination);
        s.start();
    }

    // Starts the sound as soon as it can, from wherever the picture has got to, so the punch lands on the punch.
    function play() {
        if (playing || !buffer || audio?.ctx.state !== 'running') return;
        const at = (performance.now() - t0) / 1000;
        if (at > buffer.duration - 0.3) { playing = {}; return; }
        const c = audio.ctx, src = c.createBufferSource(), g = c.createGain();
        src.buffer = buffer;
        g.gain.value = audio.node ? LOUD : 0.3;
        src.connect(g).connect(audio.node ?? c.destination);
        src.start(0, at);
        playing = { src, g };
    }

    // ------------------------------------------------------------ touches

    const EVENTS = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'dblclick', 'keydown', 'keyup'];
    function touch(e) {
        if (e.type.startsWith('key')) {
            // Browser shortcuts and the like go through.
            if (e.metaKey || e.ctrlKey || e.altKey || !(e.key.length === 1 || /^(Enter|Arrow)/.test(e.key))) return;
            e.preventDefault();
        }
        e.stopImmediatePropagation();
        const down = e.type === 'pointerdown' || (e.type === 'keydown' && !e.repeat);
        const counts = e.type === 'pointerup' || e.type === 'touchend' || e.type === 'click' || (e.type === 'keydown' && !e.repeat) || (e.type === 'pointerdown' && e.pointerType === 'mouse');
        if (counts) {
            wake();
            // The press is in: the button dips, and the punch waits a moment for the sound to be awake.
            if (state === 'wait') {
                state = 'arm';
                el.className = 'arm';
                armed = performance.now();
                return;
            }
        }
        // A second touch skips the rest.
        if (down && state === 'go' && performance.now() - t0 > 400 && end === END) {
            end = (performance.now() - t0) / 1000;
            try { playing?.g?.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.05); } catch {}
        }
    }

    // ------------------------------------------------------------ the screen

    // W by H pixels, k of them to a CSS pixel, u the shorter side. The logo ends up centred, the mark over the
    // name as in the lockup; (vx, vy) is the middle of the mark, where the disc vanishes and the fist comes from.
    let W = 1, H = 1, k = 1, u = 1, vx = 0, vy = 0, lay = {};
    function fit() {
        const cw = el.clientWidth || innerWidth, ch = el.clientHeight || innerHeight;
        k = Math.min(devicePixelRatio || 1, 2);
        k *= Math.min(1, Math.sqrt(2.4e6 / (cw * ch * k * k)));
        W = canvas.width = Math.max(1, Math.round(cw * k));
        H = canvas.height = Math.max(1, Math.round(ch * k));
        u = Math.min(W, H);
        const L = Math.min(W * 0.7, H * 0.5);
        const mw = L * 0.73, mh = mw / MARK, ww = L * 0.985, wh = ww / WORD, gap = L * 0.06;
        const top = (H - (mh + gap + wh)) / 2;
        vx = W / 2;
        vy = top + mh / 2;
        lay = { mw, mh, ww, wh, wy: top + mh + gap + wh / 2, top, bottom: top + mh + gap + wh };
    }
    fit();
    addEventListener('resize', fit);

    function out() {
        if (state !== 'go') return;
        state = 'out';
        for (const type of EVENTS) removeEventListener(type, touch, true);
        el.classList.add('out');
        done();
        setTimeout(() => {
            state = 'gone';
            cancelAnimationFrame(raf);
            removeEventListener('resize', fit);
            el.remove();
            style.remove();
            // Our own context, if we had to make one, once the sound's had time to finish.
            if (own) setTimeout(() => own.close().catch(() => {}), 2000);
        }, FADE * 1000 + 60);
    }

    // Not wanted after all: away it goes, and the shell's plain preloader is back in charge.
    function cancel() {
        if (state === 'gone') return;
        state = 'gone';
        for (const type of EVENTS) removeEventListener(type, touch, true);
        cancelAnimationFrame(raf);
        removeEventListener('resize', fit);
        el.remove();
        style.remove();
        if (plain) plain.style.visibility = '';
    }

    // ------------------------------------------------------------ stars

    // Where everything rushes from and to: the middle of the screen while it waits, the mark's middle after.
    let fx = 0, fy = 0;

    const TINTS = ['#ffffff', '#ffffff', '#d8e4ff', '#fff9b0'];
    const stars = Array.from({ length: 260 }, (_, i) => ({ x: rand(-1, 1), y: rand(-1, 1), z: Math.random(), c: TINTS[i % 4] }));
    function drawStars(dt, speed, alpha) {
        const f = Math.max(W, H) * 0.42;
        ctx.lineCap = 'round';
        for (const s of stars) {
            s.z -= speed * dt;
            const x1 = fx + s.x / s.z * f, y1 = fy + s.y / s.z * f;
            if (s.z < 0.02 || x1 < -40 || x1 > W + 40 || y1 < -40 || y1 > H + 40) {
                s.x = rand(-1, 1); s.y = rand(-1, 1); s.z = rand(0.7, 1);
                continue;
            }
            const tail = s.z + Math.max(speed * 0.05, 0.003);
            const near = 1 - s.z;
            ctx.globalAlpha = alpha * (0.12 + 0.88 * near);
            ctx.strokeStyle = s.c;
            ctx.lineWidth = (0.7 + near * 2.4) * k;
            ctx.beginPath();
            ctx.moveTo(fx + s.x / tail * f, fy + s.y / tail * f);
            ctx.lineTo(x1, y1);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    // A four-pointed twinkle.
    function glint(x, y, size, a) {
        if (a <= 0.01 || size < 1) return;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, a);
        ctx.translate(x, y);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.4);
        g.addColorStop(0, 'rgba(255,255,235,1)');
        g.addColorStop(0.25, 'rgba(255,252,80,0.5)');
        g.addColorStop(1, 'rgba(255,252,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 2; i++) {
            ctx.beginPath();
            ctx.moveTo(-size, 0); ctx.lineTo(0, -size * 0.035); ctx.lineTo(size, 0); ctx.lineTo(0, size * 0.035);
            ctx.fill();
            ctx.rotate(Math.PI / 2);
        }
        ctx.restore();
    }

    // ------------------------------------------------------------ arrows

    // Chevrons flying into the screen along six lanes, at the disc.
    const CHEVRON = [[-0.5, -0.75], [0.5, 0], [-0.5, 0.75], [-0.95, 0.75], [0.05, 0], [-0.95, -0.75]];
    function drawArrows(clock, R, alpha, pulse) {
        if (alpha <= 0.01) return;
        const far = Math.hypot(W, H) * 0.5;
        ctx.lineJoin = 'miter';
        for (let lane = 0; lane < 6; lane++) {
            const a = lane * TAU / 6 + TAU / 12;
            for (let j = 0; j < 4; j++) {
                const p = ((clock / (BEAT * 2) + j / 4) % 1 + 1) % 1;
                // Going away from you at a steady speed, so on the screen it slows and shrinks as it nears the disc.
                const near = Math.max(far * 0.7, R * 3.3), z = mix(1, near / (R * 1.45), p);
                const r = near / z;
                const size = R * 0.5 / Math.pow(z, 0.8);
                const lit = smooth(clamp(p / 0.1)) * smooth(clamp((1 - p) / 0.25)) * (0.7 + 0.3 * pulse);
                ctx.save();
                ctx.translate(fx + Math.cos(a) * r, fy + Math.sin(a) * r);
                ctx.rotate(a + Math.PI);
                ctx.scale(size, size);
                ctx.beginPath();
                CHEVRON.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                ctx.closePath();
                ctx.globalAlpha = alpha * lit;
                ctx.fillStyle = YELLOW;
                ctx.fill();
                ctx.lineWidth = 0.09;
                ctx.strokeStyle = '#000';
                ctx.stroke();
                ctx.restore();
            }
        }
        ctx.globalAlpha = 1;
    }

    // ------------------------------------------------------------ the disc and the button

    // The disc is two pictures, drawn once: its face, with the rainbow where the light is, and over that the
    // hazard ring round the middle, which CSS turns. Laid tilted by CSS too.
    const DISC = 1024, DR = 488;
    const RAINBOW = [[0, 'rgba(255,255,255,0)'], [0.035, 'rgba(255,40,140,0.7)'], [0.07, 'rgba(255,170,30,0.85)'], [0.1, 'rgba(255,255,120,0.95)'],
        [0.125, 'rgba(255,255,255,1)'], [0.15, 'rgba(110,255,150,0.9)'], [0.19, 'rgba(40,190,255,0.85)'], [0.24, 'rgba(120,90,255,0.6)'], [0.31, 'rgba(255,255,255,0)']];
    {
        const R = DR, light = -0.9;
        const face = el.querySelector('.face'), turns = el.querySelector('.ring');
        face.width = face.height = turns.width = turns.height = DISC;
        let d = face.getContext('2d');
        const ring = (r0, r1) => { d.beginPath(); d.arc(0, 0, r1, 0, TAU); d.arc(0, 0, r0, 0, TAU, true); };
        d.translate(DISC / 2, DISC / 2);
        // Silver.
        const base = d.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
        base.addColorStop(0, '#8d929c'); base.addColorStop(0.45, '#d4d8e0'); base.addColorStop(0.8, '#a9aeb9'); base.addColorStop(1, '#e6e9ee');
        d.fillStyle = base;
        ring(R * 0.07, R);
        d.fill();
        // The rainbow: two wedges opposite each other, and a fainter pair across them.
        if (d.createConicGradient) {
            for (const [turn, width, a] of [[light, 1, 1], [light * -0.6 + 1.9, 0.6, 0.5]]) {
                const g = d.createConicGradient(turn, 0, 0);
                for (const half of [0, 0.5]) for (const [at, c] of RAINBOW) g.addColorStop(half + at * width, c);
                g.addColorStop(1, 'rgba(255,255,255,0)');
                d.globalAlpha = a;
                d.fillStyle = g;
                ring(R * 0.41, R * 0.985);
                d.fill();
            }
            d.globalAlpha = 1;
        }
        // The grooves, barely.
        d.lineWidth = 2.4;
        for (let r = 0.46; r < 0.97; r += 0.045) {
            d.strokeStyle = `rgba(${r * 100 % 2 < 1 ? '255,255,255' : '0,0,0'},0.07)`;
            d.beginPath(); d.arc(0, 0, R * r, 0, TAU); d.stroke();
        }
        // The clear middle, and the rim.
        d.fillStyle = 'rgba(205,212,224,0.4)';
        ring(R * 0.07, R * 0.17);
        d.fill();
        d.lineWidth = 4;
        d.strokeStyle = 'rgba(255,255,255,0.55)';
        for (const r of [0.07, 0.12]) { d.beginPath(); d.arc(0, 0, R * r, 0, TAU); d.stroke(); }
        d.strokeStyle = 'rgba(255,255,255,0.8)';
        d.lineWidth = 5;
        d.beginPath(); d.arc(0, 0, R - 3, 0, TAU); d.stroke();

        // The hazard ring.
        d = turns.getContext('2d');
        d.translate(DISC / 2, DISC / 2);
        d.fillStyle = '#000';
        ring(R * 0.17, R * 0.41);
        d.fill();
        d.fillStyle = YELLOW;
        const n = 9, w = TAU / n / 2, lean = 0.42, r0 = R * 0.195, r1 = R * 0.385;
        for (let i = 0; i < n; i++) {
            const a = i * TAU / n;
            d.beginPath();
            d.arc(0, 0, r1, a, a + w);
            d.arc(0, 0, r0, a + w - lean, a - lean, true);
            d.closePath();
            d.fill();
        }
        d.lineWidth = 4;
        d.strokeStyle = 'rgba(255,255,255,0.55)';
        d.beginPath(); d.arc(0, 0, R * 0.17, 0, TAU); d.stroke();
        d.strokeStyle = 'rgba(0,0,0,0.5)';
        d.beginPath(); d.arc(0, 0, R * 0.41, 0, TAU); d.stroke();
    }

    // The button as a picture, for when it leaves: the same as the one on the page.
    const BUTTON = 512;
    const button = document.createElement('canvas');
    button.width = button.height = BUTTON;
    {
        const b = button.getContext('2d'), q = BUTTON / 100;
        b.scale(q, q);
        b.fillStyle = YELLOW;
        b.strokeStyle = '#000';
        b.lineWidth = 6;
        b.beginPath(); b.arc(50, 50, 45.5, 0, TAU); b.fill(); b.stroke();
        b.fillStyle = '#000';
        b.lineWidth = 4;
        b.lineJoin = 'round';
        b.beginPath(); b.moveTo(39, 27.5); b.lineTo(77, 50); b.lineTo(39, 72.5); b.closePath(); b.fill(); b.stroke();
    }
    // In the picture: middle (x, y), radius R, tipping over as it goes.
    function placePlay(x, y, R, squash, roll) {
        if (R < 0.6) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(roll);
        ctx.scale(1, squash);
        const s = R * 100 / 48.5;
        ctx.drawImage(button, -s / 2, -s / 2, s, s);
        ctx.restore();
    }

    const trail = [];

    // ------------------------------------------------------------ the punch

    // Bits of the screen, thrown out from the middle: long and pointed like the ones in the mark. Most hang in
    // the air round the logo; a few big ones come right past you.
    const shards = Array.from({ length: 46 }, (_, i) => {
        const big = i < 8;
        const kite = Math.random() < 0.5;
        const len = rand(1.2, 2.1), wide = rand(0.3, 0.55);
        return {
            big, a: rand(0, TAU), far: big ? rand(1.3, 2.4) : rand(0.36, 1.05), size: big ? rand(0.06, 0.13) : rand(0.014, 0.045),
            lean: rand(-0.6, 0.6), turn: rand(-2.5, 2.5), tum: rand(0, TAU), tw: rand(3, 10), rate: rand(4.5, 8),
            pts: kite ? [[len, 0], [0, wide], [-len * 0.45, 0], [0, -wide]] : [[len, rand(-0.15, 0.15)], [-len * 0.4, wide], [-len * 0.3, -wide]]
        };
    });
    function drawShards(x, big) {
        ctx.lineJoin = 'miter';
        ctx.strokeStyle = '#000';
        for (const s of shards) {
            if (s.big !== big) continue;
            const ease = 1 - Math.exp(-x * s.rate);
            const dist = u * s.far * (ease + x * 0.04);
            const size = u * s.size * (big ? 1 + x * 2.2 : 1);
            const flip = Math.cos(s.tum + s.tw * (ease * 0.7 + x * 0.12));
            ctx.save();
            ctx.translate(vx + Math.cos(s.a) * dist, vy + Math.sin(s.a) * dist);
            ctx.rotate(s.a + s.lean + s.turn * (ease * 0.5 + x * 0.05));
            ctx.scale(size, size * (Math.abs(flip) * 0.85 + 0.15));
            ctx.beginPath();
            s.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
            ctx.closePath();
            ctx.fillStyle = flip >= 0 ? YELLOW : '#b9b600';
            ctx.fill();
            ctx.lineWidth = Math.max(0.1, 1.6 * k / size);
            ctx.stroke();
            ctx.restore();
        }
    }

    // Focus lines, as in a manga panel: wedges pointing in at the middle from all round.
    const lines = Array.from({ length: 34 }, (_, i) => ({ a: (i + rand(-0.35, 0.35)) / 34 * TAU, w: rand(0.012, 0.05), r: rand(0.26, 0.5) }));
    function drawLines(colour, alpha, grow, turn = 0) {
        if (alpha <= 0.005) return;
        const far = Math.hypot(W, H);
        ctx.save();
        ctx.translate(vx, vy);
        ctx.rotate(turn);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = colour;
        ctx.beginPath();
        for (const l of lines) {
            const r = u * l.r * grow;
            ctx.moveTo(Math.cos(l.a) * r, Math.sin(l.a) * r);
            ctx.lineTo(Math.cos(l.a - l.w) * far, Math.sin(l.a - l.w) * far);
            ctx.lineTo(Math.cos(l.a + l.w) * far, Math.sin(l.a + l.w) * far);
        }
        ctx.fill();
        ctx.restore();
    }

    // A picture centred on (x, y), w wide, with red and cyan ghosts `split` pixels either side of it.
    function stamp(name, x, y, w, h, { turn = 0, alpha = 1, split = 0 } = {}) {
        const pic = pics[name];
        if (!pic || alpha <= 0) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(turn);
        if (split > 0.5) {
            ctx.globalAlpha = alpha * 0.85;
            ctx.drawImage(pics[`${name}Red`], -w / 2 - split, -h / 2, w, h);
            ctx.drawImage(pics[`${name}Cyan`], -w / 2 + split, -h / 2, w, h);
        }
        ctx.globalAlpha = alpha;
        ctx.drawImage(pic, -w / 2, -h / 2, w, h);
        ctx.restore();
    }

    // A glint running across the finished logo: a band of light, cut to the logo's own shape.
    const shine = document.createElement('canvas');
    const sh = shine.getContext('2d');
    function drawShine(p) {
        if (p <= 0 || p >= 1 || !pics.mark || !pics.word) return;
        const q = 512 / lay.ww, hh = lay.bottom - lay.top;
        if (shine.width !== 512 || shine.height !== Math.ceil(hh * q)) { shine.width = 512; shine.height = Math.ceil(hh * q); }
        sh.globalCompositeOperation = 'source-over';
        sh.clearRect(0, 0, shine.width, shine.height);
        sh.drawImage(pics.mark, (lay.ww - lay.mw) / 2 * q, 0, lay.mw * q, lay.mh * q);
        sh.drawImage(pics.word, 0, (hh - lay.wh) * q, lay.ww * q, lay.wh * q);
        sh.globalCompositeOperation = 'source-in';
        const at = mix(-0.5, 1.5, p) * shine.width;
        const g = sh.createLinearGradient(at - 90, 30, at + 90, -30);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        sh.fillStyle = g;
        sh.fillRect(0, 0, shine.width, shine.height);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(shine, vx - lay.ww / 2, lay.top, lay.ww, hh);
        ctx.restore();
    }

    // ------------------------------------------------------------ each frame

    function space(dt, tau) {
        const going = tau >= 0;
        const pulse = throb((t / BEAT) % 1);
        drawStars(dt, going ? mix(0.3, 7, smooth(clamp(tau / 0.25))) : 0.3, 1);

        // The button waits on the page itself, over this. Pressed, it's here instead: off, in a corkscrew, tipping
        // over, down to nothing.
        const R0 = u * 0.17;
        let R = R0, x = fx, y = fy, squash = 1, roll = 0, gone = false;
        if (going) {
            const e = clamp(tau / AWAY);
            // A lurch toward you, then away.
            const z = tau < 0.1 ? 1 - 0.16 * Math.sin(tau / 0.1 * Math.PI / 2) : 0.84 + Math.pow((tau - 0.1) / (AWAY - 0.1), 2.6) * 90;
            const out = u * 0.32 * Math.sin(Math.PI * Math.pow(e, 0.8)), turn = -2.2 + e * 5.4;
            R = R0 / z;
            x = fx + Math.cos(turn) * out;
            y = fy + Math.sin(turn) * out * 0.62;
            squash = 1 - 0.5 * smooth(clamp(e / 0.5));
            roll = -0.2 * smooth(clamp(e / 0.5)) + e * 9;
            gone = e >= 1;
        }

        drawArrows(going ? t + tau * tau * 28 : t, u * 0.24, going ? 1 - tau / 0.22 : smooth(clamp(t / 0.6)), pulse);

        if (!gone) {
            // A glow behind it, and rings going out from it on the beat.
            if (!going) {
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                const g = ctx.createRadialGradient(x, y, R * 0.3, x, y, R * 3.4);
                g.addColorStop(0, `rgba(255,252,0,${0.1 + 0.16 * pulse})`);
                g.addColorStop(1, 'rgba(255,252,0,0)');
                ctx.fillStyle = g;
                ctx.fillRect(x - R * 3.4, y - R * 3.4, R * 6.8, R * 6.8);
                ctx.strokeStyle = YELLOW;
                for (const off of [0, 0.5]) {
                    const p = (t / BEAT + off) % 1;
                    ctx.globalAlpha = (1 - p) * (1 - p) * 0.7 * smooth(clamp(p / 0.12));
                    ctx.lineWidth = (1 + 4 * (1 - p)) * k;
                    ctx.beginPath();
                    ctx.arc(x, y, R * (1.08 + 1.9 * p), 0, TAU);
                    ctx.stroke();
                }
                ctx.restore();
            } else {
                placePlay(x, y, R, squash, roll);
                trail.push({ x, y, R });
            }
        } else trail.shift();
        if (trail.length > 16) trail.shift();
        if (trail.length > 16) trail.shift();

        // The streak it leaves.
        if (trail.length > 1) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            for (let i = 1; i < trail.length; i++) {
                const a = trail[i - 1], b = trail[i];
                ctx.globalAlpha = Math.pow(i / trail.length, 1.5) * 0.7;
                ctx.strokeStyle = i > trail.length - 4 ? '#fffff0' : YELLOW;
                ctx.lineWidth = Math.max(1.5 * k, b.R * 0.75);
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
            ctx.restore();
        }

        if (!going) return;
        // A twinkle where it went.
        const g = Math.exp(-Math.pow((tau - AWAY) / 0.07, 2));
        glint(fx, fy, u * 0.34 * g, g);

        // And out of it, the fist: far off, then all at once.
        if (tau >= BACK) {
            const e = clamp((tau - BACK) / (HIT - BACK));
            const s = 0.006 * Math.pow(2.6 / 0.006, Math.pow(e, 1.5));
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const glow = ctx.createRadialGradient(vx, vy, 0, vx, vy, u * (0.1 + s * 0.6));
            glow.addColorStop(0, `rgba(255,252,0,${0.5 * e})`);
            glow.addColorStop(1, 'rgba(255,252,0,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, W, H);
            ctx.restore();
            stamp('mark', vx, vy, lay.mw * s, lay.mh * s, { turn: -0.7 * Math.pow(1 - e, 2), split: u * 0.012 * e * s });
        }
    }

    function burst(x, tau) {
        // The mark's size: far too big as it lands, then it settles.
        const s = (1 + 1.6 * Math.exp(-14 * x) * Math.cos(15 * x)) * (1 + 0.02 * x);
        const xw = tau - WORDS;

        // For a few frames, a manga impact panel: white, black lines, the fist in black and white.
        if (x >= 0.035 && x < 0.1) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(-W, -H, W * 3, H * 3);
            drawLines('#000', 1, 1.5);
            stamp('markInk', vx, vy, lay.mw * s, lay.mh * s);
            return;
        }

        // Then Punch Yellow behind black lines, until the name lands and knocks it back to the dark, with the
        // lines left faint in yellow.
        if (xw < 0) {
            ctx.fillStyle = YELLOW;
            ctx.fillRect(-W, -H, W * 3, H * 3);
            drawLines('#000', 1, 1.5 + x * 0.6, x * 0.1);
        } else drawLines(YELLOW, 0.06 + 0.22 * Math.exp(-xw / 0.5), 1.5 + x * 0.6, x * 0.1);

        // The shock, going out.
        const ringR = u * (0.2 + 1.7 * (1 - Math.exp(-x / 0.2)));
        ctx.save();
        ctx.globalAlpha = Math.exp(-x / 0.22);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = u * 0.05 * Math.exp(-x / 0.18) + 2 * k;
        ctx.beginPath(); ctx.arc(vx, vy, ringR, 0, TAU); ctx.stroke();
        ctx.restore();

        drawShards(x, false);

        stamp('mark', vx, vy, lay.mw * s, lay.mh * s, { split: u * 0.05 * Math.exp(-x / 0.13) });
        if (xw >= 0) {
            const sw = 1 + 2.4 * Math.exp(-xw * 26);
            stamp('word', vx, lay.wy, lay.ww * sw, lay.wh * sw, { alpha: clamp(xw / 0.04), split: u * 0.035 * Math.exp(-xw / 0.1) });
        }
        drawShine((tau - 1.55) / 0.5);
        drawShards(x, true);

        // The flash itself, and a smaller one for the name.
        const flash = Math.max(Math.exp(-x / 0.045), xw >= 0 ? 0.9 * Math.exp(-xw / 0.06) : 0);
        if (flash > 0.01) {
            ctx.globalAlpha = Math.min(1, flash);
            ctx.fillStyle = '#fff';
            ctx.fillRect(-W, -H, W * 3, H * 3);
            ctx.globalAlpha = 1;
        }
    }

    function frame() {
        if (state === 'gone') return;
        raf = requestAnimationFrame(frame);
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        t += dt;
        // Pressed: off it goes as soon as the sound's awake, or after a third of a second if it won't wake.
        if (state === 'arm' && (audio?.ctx?.state === 'running' || now - armed > 350)) {
            state = 'go';
            el.className = 'go';
            t0 = now;
        }
        const tau = state === 'go' || state === 'out' ? (now - t0) / 1000 : -1;
        if (state === 'go') {
            play();
            if (tau >= end) out();
        }

        const going = tau >= 0, x = tau - HIT;
        const slide = going ? smooth(clamp(tau / 0.35)) : 0;
        fx = mix(W / 2, vx, slide);
        fy = mix(H / 2, vy, slide);

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        const bg = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.hypot(W, H) * 0.6);
        bg.addColorStop(0, '#3a3a42'); bg.addColorStop(0.55, '#232328'); bg.addColorStop(1, '#151518');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // The jolt of the punch, and a smaller one as the name lands.
        const jolt = (x >= 0 ? u * 0.03 * Math.exp(-x / 0.16) : 0) + (tau >= WORDS ? u * 0.02 * Math.exp(-(tau - WORDS) / 0.09) : 0);
        if (jolt > 0.3) ctx.translate(rand(-1, 1) * jolt, rand(-1, 1) * jolt);

        if (x < 0) space(dt, tau);
        else burst(x, tau);
        canvas.style.visibility = '';
    }

    // Until the page has loaded and called ready(), only the disc turns, and no press counts. Then the disc goes,
    // the button comes, and the canvas starts.
    function begin() {
        if (state !== 'load') return;
        if (!(document.getElementById('loader')?.classList.contains('done') ?? true)) return void requestAnimationFrame(begin);
        state = 'wait';
        el.className = 'wait';
        t = 0;
        last = performance.now();
        for (const type of EVENTS) addEventListener(type, touch, true);
        raf = requestAnimationFrame(frame);
        setTimeout(() => el.querySelector('.disc')?.remove(), 500);
    }
    requestAnimationFrame(begin);

    return { finished, cancel, set sound(fn) { sound = fn; } };
}

// It starts as this file runs, unless the address says not to.
const query = new URLSearchParams(location.search);
let running = query.has('noboot') || query.has('record') ? null : start();

// The project's side of it: how to wake its sound, and a promise that settles as the boot fades into the page.
export function boot({ sound = null, skip = false } = {}) {
    if (!running) return Promise.resolve();
    if (skip) {
        running.cancel();
        running = null;
        return Promise.resolve();
    }
    running.sound = sound;
    return running.finished;
}
