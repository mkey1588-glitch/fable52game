// Render the film to MP4: every frame is rendered exactly at t = i/fps in headless Chrome and piped to ffmpeg, muxed with dist/score.wav.
//   node tools/record.mjs [--fps 60] [--size 1920x1080] [--out dist/thousand-peaks.mp4] [--from 0] [--to 90] [--crf 17]
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const _pi = process.argv.indexOf('--proj');
const root = _pi >= 0 ? path.join(base, process.argv[_pi + 1]) : base;
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('fps', 60), [w, h] = opt('size', '1920x1080').split('x').map(Number), from = +opt('from', 0), to = +opt('to', 90), crf = opt('crf', '17');
const out = path.resolve(root, opt('out', 'dist/thousand-peaks.mp4')), wav = path.join(root, 'dist/score.wav'), hasWav = fs.existsSync(wav);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  ...(hasWav ? ['-ss', String(from), '-i', wav] : []), '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
  ...(hasWav ? ['-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio', `--window-size=${w},${h}`] });
const page = await browser.newPage(); await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.resolve(root, opt('html', 'dist/thousand-peaks.html'))).href + '?shot=1&scale=1', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction('window.K && K.ready === true', { timeout: 120000 });
const n0 = Math.round(from * fps), n1 = Math.round(to * fps), t0 = Date.now();
for (let i = n0; i < n1; i++) {
  await page.evaluate(t => { K.debug.renderAt(t); }, i / fps);
  const buf = await page.screenshot({ type: 'jpeg', quality: 96, optimizeForSpeed: true });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((i - n0) % 300 === 299) console.log(`frame ${i + 1 - n0}/${n1 - n0}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
const errs = await page.evaluate(() => K.errors.slice(0, 5)); if (errs.length) console.log('K.errors', errs);
await browser.close(); ff.stdin.end(); await new Promise(r => ff.on('close', r));
console.log('wrote', path.relative(root, out), ((Date.now() - t0) / 1000).toFixed(0) + 's');
