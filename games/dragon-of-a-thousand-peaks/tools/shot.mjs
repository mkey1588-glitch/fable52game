// Capture exact film frames with headless Chrome (GPU).
//   node tools/shot.mjs --t 12                       one frame  -> shots/t012.00.jpg
//   node tools/shot.mjs --t 5,12,30,44 --sheet       contact sheet of several frames -> shots/sheet.jpg
//   node tools/shot.mjs --t 0:90:6 --sheet           range start:end:step
// Options:
//   --html dist/thousand-peaks.html   page to load (build it first)
//   --out  shots/name        output file (single / sheet) or directory prefix (several frames)
//   --size 1280x720          frame size        --cols 4   sheet columns     --tile 640  sheet tile width
//   --cam  x,y,z,tx,ty,tz,fov   free camera (overrides the film camera)
//   --only sky,terrain       init/update only these modules     --nopost   raw render without post
//   --bench                  print average ms/frame at each time
// Prints page console errors and K.errors. Exit code 1 if the page failed to boot.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const _pi = process.argv.indexOf('--proj');
const root = _pi >= 0 ? path.join(base, process.argv[_pi + 1]) : base;   // --proj dir -> work inside ./dir
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes('--' + k);
const html = path.resolve(root, opt('html', 'dist/thousand-peaks.html'));
const [w, h] = opt('size', '1280x720').split('x').map(Number);
let times = [];
for (const part of String(opt('t', '10')).split(',')) { if (part.includes(':')) { const [a, b, s] = part.split(':').map(Number); for (let t = a; t <= b + 1e-6; t += s || 1) times.push(+t.toFixed(3)); } else times.push(+part); }
const sheet = has('sheet'), cols = +opt('cols', Math.min(4, times.length)), tile = +opt('tile', 640);
const out = path.resolve(root, opt('out', sheet ? 'shots/sheet.jpg' : (times.length > 1 ? 'shots/' : `shots/t${times[0].toFixed(2).padStart(6, '0')}.jpg`)));

const params = new URLSearchParams({ shot: '1', scale: '1', quiet: '1' });
if (opt('cam')) params.set('cam', opt('cam'));
if (opt('only')) params.set('only', opt('only'));
if (has('nopost')) params.set('nopost', '1');
for (const k of ['msaa', 'shadow']) if (opt(k)) params.set(k, opt(k));

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', `--window-size=${w},${h}`] });
let code = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  const logs = [];
  page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warning' || t === 'warn') logs.push(`[${t}] ${m.text()}`.slice(0, 1200)); });
  page.on('pageerror', e => logs.push('[pageerror] ' + String(e.stack || e).slice(0, 1200)));
  await page.goto(pathToFileURL(html).href + '?' + params.toString(), { waitUntil: 'load', timeout: 120000 });
  const ok = await page.waitForFunction('window.K && window.K.ready === true', { timeout: 120000 }).then(() => true, () => false);
  if (!ok) { console.log('PAGE DID NOT BOOT'); code = 1; }
  else {
    const info = await page.evaluate(() => { const gl = K.renderer.getContext(); const e = gl.getExtension('WEBGL_debug_renderer_info'); return { gpu: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?', init: K.debug.ms, mods: K.mods.map(m => m.name + (m.ok ? '' : '(FAILED)')).join(' ') }; });
    console.log('gpu:', info.gpu); console.log('modules:', info.mods); console.log('init ms:', JSON.stringify(info.init));
    const shotsB64 = [];
    fs.mkdirSync(sheet || times.length === 1 ? path.dirname(out) : out, { recursive: true });
    for (const t of times) {
      await page.evaluate(t => { K.debug.renderAt(t); K.debug.renderAt(t); }, t);
      if (has('bench')) console.log(`t=${t}  ${(await page.evaluate(t => K.debug.bench(t, 60), t)).toFixed(1)} ms/frame`);
      if (has('bench')) await page.evaluate(t => { K.debug.renderAt(t); }, t);   // the benchmark advances time: restore the requested frame
      const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
      if (sheet) shotsB64.push({ t, b: Buffer.from(buf).toString('base64') });
      else { const f = times.length === 1 ? out : path.join(out, `t${t.toFixed(2).padStart(6, '0')}.jpg`); fs.writeFileSync(f, buf); console.log('wrote', path.relative(root, f)); }
    }
    if (sheet) {
      const rows = Math.ceil(times.length / cols), th = Math.round(tile * h / w);
      const p2 = await browser.newPage(); await p2.setViewport({ width: cols * tile, height: rows * th, deviceScaleFactor: 1 });
      await p2.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(${cols},${tile}px)">` + shotsB64.map(s => `<div style="position:relative;width:${tile}px;height:${th}px"><img src="data:image/jpeg;base64,${s.b}" style="width:100%;height:100%"><span style="position:absolute;left:6px;top:4px;font:bold 13px monospace;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000">t=${s.t}</span></div>`).join('') + '</body>');
      fs.writeFileSync(out, await p2.screenshot({ type: 'jpeg', quality: 88 })); console.log('wrote', path.relative(root, out));
    }
    const errs = await page.evaluate(() => K.errors);
    if (errs.length) { console.log('--- K.errors ---'); errs.slice(0, 12).forEach(e => console.log(e)); }
  }
  if (logs.length) { console.log('--- console ---'); [...new Set(logs)].slice(0, 25).forEach(l => console.log(l)); }
} finally { await browser.close(); }
process.exit(code);
