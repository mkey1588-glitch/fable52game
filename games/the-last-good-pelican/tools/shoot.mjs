#!/usr/bin/env node
// Review camera: runs pelican.html in headless Chrome and saves what it draws.
//   node tools/shoot.mjs --strip 2.6:4.6:0.1 --cols 5 --tile 480 --out qa/eye.jpg
//   node tools/shoot.mjs --times 14,15,16 --out qa/x.jpg
//   node tools/shoot.mjs --frame 23.5 --out qa/f.jpg            (one full frame, 1920 wide)
//   node tools/shoot.mjs --strip 41.4:47.2:0.0833 --crop 400,200,1100,620 --out qa/touch.jpg
//   node tools/shoot.mjs --wav qa/film.wav [--dur 60] [--sr 44100]
//   node tools/shoot.mjs --perf 14:18            (ms per rendered frame)
//   node tools/shoot.mjs --eval "PEL.shots.length"
// Options: --file pelican.html  --q 0.88  --nolabel  --slots 3
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const argv = process.argv.slice(2);
const has = k => argv.includes('--' + k);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const file = path.resolve(ROOT, opt('file', 'pelican.html'));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TMP = process.env.TMPDIR || '/tmp';
const prof = path.join(TMP, 'lgp-chrome-' + process.pid);
const LOCKS = path.join(ROOT, 'tools', 'locks');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- capture slots: at most N Chromes from this project at once ----
const NSLOT = +opt('slots', 3);
let slotFile = null;
function alive(pid) { try { process.kill(pid, 0); return true; } catch { return false; } }
async function takeSlot() {
  fs.mkdirSync(LOCKS, { recursive: true });
  const t0 = Date.now();
  for (;;) {
    for (let i = 0; i < NSLOT; i++) {
      const f = path.join(LOCKS, 'slot' + i + '.lock');
      try {
        if (fs.existsSync(f)) { const pid = +fs.readFileSync(f, 'utf8'); if (pid && alive(pid)) continue; fs.unlinkSync(f); }
        fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); slotFile = f; return;
      } catch { /* raced */ }
    }
    if (Date.now() - t0 > 600000) throw new Error('no capture slot after 10 min');
    await sleep(700 + Math.random() * 600);
  }
}

let chrome = null, ws = null;
function cleanup() {
  try { if (ws) ws.close(); } catch {}
  try { if (chrome) chrome.kill('SIGKILL'); } catch {}
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  try { if (slotFile) fs.unlinkSync(slotFile); } catch {}
}
process.on('exit', cleanup);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { cleanup(); process.exit(130); });
const cap = setTimeout(() => { console.error('shoot: 8 min cap hit'); cleanup(); process.exit(2); }, 480000);

let seq = 0; const pend = new Map();
function send(method, params = {}) {
  return new Promise((res, rej) => { const id = ++seq; pend.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
}
async function ev(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('page threw: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}

function timesFromArgs() {
  if (has('times')) return opt('times').split(',').map(Number);
  if (has('strip')) { const [a, b, s] = opt('strip').split(':').map(Number); const o = []; for (let i = 0; a + i * s < b - 1e-9; i++) o.push(+(a + i * s).toFixed(4)); return o; }
  return null;
}

async function main() {
  if (!fs.existsSync(file)) throw new Error('missing ' + file + ' (run node tools/build.mjs)');
  await takeSlot();
  chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check',
    '--mute-audio', '--hide-scrollbars', '--disable-extensions', '--disable-background-networking', '--window-size=1920,1080',
    '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let errlog = ''; chrome.stderr.on('data', d => { errlog += d; });
  let port = 0;
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100);
    try { port = +fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
    if (chrome.exitCode !== null) throw new Error('chrome exited: ' + errlog.slice(-400));
  }
  if (!port) throw new Error('chrome gave no devtools port: ' + errlog.slice(-400));
  const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const page = list.find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws failed')); });
  const pageErrors = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); return; }
    if (d.method === 'Runtime.exceptionThrown') pageErrors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) pageErrors.push('console.' + d.params.type + ': ' + d.params.args.map(a => a.value ?? a.description).join(' '));
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'file://' + file + '?t=0' + (opt('query', '') ? '&' + opt('query') : '') });
  const t0 = Date.now();
  for (;;) {
    await sleep(120);
    const ok = await ev('!!(window.__film && window.__film.ready)').catch(() => false);
    if (ok) break;
    if (pageErrors.length && Date.now() - t0 > 1500) throw new Error('page error before ready:\n' + pageErrors.join('\n'));
    if (Date.now() - t0 > 90000) throw new Error('page never became ready\n' + pageErrors.join('\n'));
  }
  const loadMs = Date.now() - t0;

  const q = +opt('q', 0.88);
  const crop = opt('crop', '0,0,1920,1080').split(',').map(Number);

  if (has('frame')) {
    const t = +opt('frame'); const tw = +opt('tile', crop[2]);
    const url = await ev(`(()=>{const F=__film;F.render(${t});const cv=F.canvas,k=cv.width/1920;const c=${JSON.stringify(crop)};
      const S=document.createElement('canvas');S.width=${tw};S.height=Math.round(${tw}*c[3]/c[2]);
      S.getContext('2d').drawImage(cv,c[0]*k,c[1]*k,c[2]*k,c[3]*k,0,0,S.width,S.height);return S.toDataURL('image/jpeg',${q});})()`);
    const out = path.resolve(ROOT, opt('out', 'qa/frame.jpg'));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('frame t=' + t + ' -> ' + path.relative(ROOT, out));
  }

  const times = timesFromArgs();
  if (times) {
    const tw = +opt('tile', 480); const cols = +opt('cols', Math.min(times.length, 6)); const label = !has('nolabel');
    const url = await ev(`(()=>{const F=__film,times=${JSON.stringify(times)},cols=${cols},tw=${tw},c=${JSON.stringify(crop)};
      const th=Math.round(tw*c[3]/c[2]),rows=Math.ceil(times.length/cols),pad=4,lab=${label ? 20 : 0};
      const S=document.createElement('canvas');S.width=cols*(tw+pad)+pad;S.height=rows*(th+lab+pad)+pad;
      const g=S.getContext('2d');g.fillStyle='#141414';g.fillRect(0,0,S.width,S.height);g.font='14px Menlo,monospace';g.imageSmoothingQuality='high';
      const cv=F.canvas,k=cv.width/1920;
      for(let i=0;i<times.length;i++){F.render(times[i]);const x=pad+(i%cols)*(tw+pad),y=pad+Math.floor(i/cols)*(th+lab+pad);
        g.drawImage(cv,c[0]*k,c[1]*k,c[2]*k,c[3]*k,x,y+lab,tw,th);
        if(lab){g.fillStyle='#d8d8d8';g.fillText(times[i].toFixed(3)+' s',x+3,y+15);}}
      return S.toDataURL('image/jpeg',${q});})()`);
    const out = path.resolve(ROOT, opt('out', 'qa/sheet.jpg'));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('sheet ' + times.length + ' frames (' + times[0] + '..' + times[times.length - 1] + ') -> ' + path.relative(ROOT, out));
  }

  if (has('perf')) {
    const [a, b] = opt('perf').split(':').map(Number);
    const r = await ev(`(()=>{const F=__film;const ms=[];for(let t=${a};t<${b};t+=1/60){const s=performance.now();F.render(t);F.canvas.getContext('2d').getImageData(0,0,1,1);ms.push(performance.now()-s);}
      ms.sort((x,y)=>x-y);return {frames:ms.length,avg:+(ms.reduce((x,y)=>x+y,0)/ms.length).toFixed(2),p95:+ms[Math.floor(ms.length*.95)].toFixed(2),max:+ms[ms.length-1].toFixed(2)};})()`);
    console.log('perf ' + a + '..' + b + ' s: ' + JSON.stringify(r) + '  (budget 16.7 ms)');
  }

  if (has('wav')) {
    const dur = +opt('dur', 60), sr = +opt('sr', 44100), a0 = +opt('a0', 0);
    const info = await ev(`(async()=>{const dur=${dur},sr=${sr},a0=${a0};
      const oac=new OfflineAudioContext(2,Math.ceil(dur*sr),sr);
      const snd=PEL.sound.create(oac,oac.destination);
      const step=0.5;
      for(let k=1;k*step<dur;k++){const at=k*step;oac.suspend(at-0.06).then(()=>{try{snd.schedule(a0+at,a0+Math.min(dur,at+step),-a0);}catch(e){console.error('schedule '+e.message);}oac.resume();});}
      snd.schedule(a0,a0+step,-a0);
      const buf=await oac.startRendering();
      const L=buf.getChannelData(0),R=buf.getChannelData(1),n=L.length;
      const out=new Uint8Array(44+n*4),dv=new DataView(out.buffer);
      const W=(o,s)=>{for(let i=0;i<s.length;i++)out[o+i]=s.charCodeAt(i);};
      W(0,'RIFF');dv.setUint32(4,36+n*4,true);W(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);
      dv.setUint32(24,sr,true);dv.setUint32(28,sr*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);W(36,'data');dv.setUint32(40,n*4,true);
      let peak=0;for(let i=0;i<n;i++){const l=L[i],r=R[i];peak=Math.max(peak,Math.abs(l),Math.abs(r));
        dv.setInt16(44+i*4,Math.max(-1,Math.min(1,l))*32767,true);dv.setInt16(46+i*4,Math.max(-1,Math.min(1,r))*32767,true);}
      let s='';const CH=0x8000;for(let i=0;i<out.length;i+=CH)s+=String.fromCharCode.apply(null,out.subarray(i,i+CH));
      window.__wav=btoa(s);return {len:window.__wav.length,peak:peak};})()`);
    let b64 = ''; const CH = 3000000;
    for (let i = 0; i < info.len; i += CH) b64 += await ev(`window.__wav.slice(${i},${i + CH})`);
    const out = path.resolve(ROOT, opt('wav'));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(b64, 'base64'));
    console.log('wav ' + dur + ' s @' + sr + ' -> ' + path.relative(ROOT, out) + '  raw peak ' + info.peak.toFixed(3) + (info.peak > 1 ? '  (CLIPS)' : ''));
  }

  if (has('eval')) console.log(JSON.stringify(await ev(`(async()=>{return (${opt('eval')});})()`)));

  if (pageErrors.length) console.error('PAGE ERRORS:\n' + [...new Set(pageErrors)].slice(0, 12).join('\n'));
  console.log('load ' + loadMs + ' ms');
}

main().then(() => { clearTimeout(cap); cleanup(); process.exit(0); }).catch(e => { console.error('shoot failed: ' + e.message); cleanup(); process.exit(1); });
