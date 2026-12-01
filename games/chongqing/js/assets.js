// 下载素材，报进度。全部同源、用 fetch 取，贴图走 createImageBitmap（线上的 CSP 不许 blob: 图片地址）。
import * as THREE from '../lib/three.module.js';
import { RGBELoader } from '../lib/addons/loaders/RGBELoader.js';
import { GLTFLoader } from '../lib/addons/loaders/GLTFLoader.js';

const LABEL = [['hero/', '楼的立面、车和路面的贴图'], ['tex/', '路面、墙面、地面的贴图'], ['sky/', '天空'], ['lm/', '烘好的光照'], ['veg/', '树'], ['snd/', '声音'], ['mdl/', '车和人的模型']];
/* 第八段：素材的地址。assets/index.json 里是每个文件的内容哈希（tools/build_index.py 写的），取的时候带上 ?v=哈希：
   服务器对带 v= 的回一年不变的缓存，内容一变哈希就变。js/props.js 取 assets2/ 也走这个。没有 index.json（本机临时改素材）就不带，照样能跑 */
let HASH = null;
export const assetUrl = p => { p = p.replace(/^\.\//, ''); const h = HASH && HASH[p]; return './' + p + (h ? '?v=' + h : ''); };
window.__assetUrl = assetUrl;
/* 下载一个文件，拿到全部字节。断在半路（连接被重置、内容没下全）、15 秒一个字节都没来（卡住），都算这一次失败，等一下从头再下，最多 tries 次。
   Gary 11/16 傍晚两次打开都是「没能加载出来」：原来只在 fetch 本身失败时重试，内容读到一半断了不重试，几十个文件里断一个整个游戏就起不来；卡住了也没有超时，会一直等。
   onBytes(n)：收到 n 个字节报一次，进度条跟着字节走；重下之前报 -1，前面算进去的要扣掉 */
export async function grab(url, opt = {}, onBytes = () => {}, tries = 6) {
  let last = null;
  for (let k = 0; k < tries; k++) {
    if (k) { onBytes(-1); await new Promise(r => setTimeout(r, Math.min(700 * 2 ** (k - 1), 6000))); }
    const ac = new AbortController(); let t = 0; const arm = () => { clearTimeout(t); t = setTimeout(() => ac.abort(), 15000); };
    try {
      arm(); const r = await fetch(url, { ...opt, signal: ac.signal });
      if (!r.ok) { clearTimeout(t); last = new Error(r.status + ' ' + url); if (r.status === 404) break; continue; }
      const rd = r.body.getReader(), parts = []; let n = 0;
      for (;;) { arm(); const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onBytes(value.length); }
      clearTimeout(t); const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer;
    } catch (e) { clearTimeout(t); last = e; }
  }
  throw last || new Error('下载失败 ' + url);
}
const mime = u => { u = u.split('?')[0]; return /\.png$/.test(u) ? 'image/png' : /\.webp$/.test(u) ? 'image/webp' : /\.jpe?g$/.test(u) ? 'image/jpeg' : /\.json$/.test(u) ? 'application/json' : 'application/octet-stream'; };
/* 和 fetch 回来的一样用（.json() .blob() .arrayBuffer()），只是字节已经全部下完、断了重下过。js/props.js 取 assets2/ 也走它 */
export const grabRes = async (url, opt, onBytes, tries) => new Response(new Blob([await grab(url, opt, onBytes, tries)], { type: mime(url) }));
window.__grabRes = grabRes;
/* 第九段（Gary 11/19 抖音、视频号推流后「很多人反馈加载很慢或者进不去」，批了「做，按这个来」）：国内玩家开屏那一份素材从腾讯云上海的对象存储取。
   lab 站在 Cloudflare 免费线路上，国内没有节点：11/19 Globalping 国内 8 个点，往返约 200 ms、丢包 10–60%，2 个点 15 秒没拿到第一个字节；
   同一批点连上海的存储 0.2 秒内回。存储里按内容哈希放（games/chongqing/v/<哈希>/<路径>，tools/cn_mirror.py 上传），地址和哈希一一对应，拿不到旧文件。
   只管开屏那一份（下面 one() 里的 first(f)）；后台补的高清和 assets2 照旧走 lab，省流量钱。哪个文件那边没有（404）就这个文件回 lab 取；
   连不上、被拦（CSP、跨域）就这一次和以后的都回 lab。国内 = 浏览器时区是大陆的；网址 cdn=0 关、cdn=1 强开（测试用）。window.__cn 记取了几个、回退几次 */
const CN_BASE = 'https://deepsea-dl-1255392331.cos.ap-shanghai.myqcloud.com/games/chongqing/v/';
let cnOn = (() => { const q = new URLSearchParams(location.search).get('cdn'); if (q === '0' || q === '1') return q === '1'; try { return /^Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Kashgar)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return false; } })();
const CN = window.__cn = { on: cnOn, got: 0, miss: 0, off: '' };
const grabFirst = async (url, onBytes) => {
  const m = cnOn && url.match(/^\.\/((?:assets|assets_min|assets_lo|assets_hyd1)\/[^?]+)\?v=([0-9a-f]{10})$/);
  if (m) {
    try { const r = await grabRes(CN_BASE + m[2] + '/' + m[1], { mode: 'cors', credentials: 'omit' }, onBytes, 2); CN.got++; return r; }
    catch (e) { onBytes(-1); if (/^404 /.test(e && e.message)) CN.miss++; else { cnOn = false; CN.off = String(e && e.message || e).slice(0, 80); } }
  }
  return grabRes(url, {}, onBytes);
};
export async function loadAssets(onProgress, want = () => true, low = false, opt = {}) {
  const nc = { cache: 'no-cache' }; HASH = await grabRes('./assets/index.json', nc).then(r => r.json()).then(j => (j && j.h) || {}).catch(() => ({}));
  const man = await (await grabRes('./assets/manifest.json', nc)).json();
  /* 开屏只下「进得去要的那一份」：大的贴图先下一张小的（assets_min/，tools/prep_min.py），模型、天空、小图照常。高清的进去以后在后台补（下面的 A.upgrade）。
     Gary 试玩：「这个加载巨慢」，原来 88.5 MB 全下完才看得到开始按钮；现在开屏这一份十几 MB。网址加 full=1 回到原来一次下完的样子 */
  const min = opt.full || new URLSearchParams(location.search).get('full') ? {} : await grabRes('./assets_min/manifest.json', nc).then(r => r.json()).catch(() => ({}));
  /* 低画质（手机）：assets_lo/ 里有一套缩小一半的贴图（tools/prep_lo.py），那里有的就从那里取，没有的（模型、小图）还是取原来的 */
  const lo = low ? await grabRes('./assets_lo/manifest.json', nc).then(r => r.json()).catch(() => ({})) : {}; for (const f in lo) if (f in man) man[f] = lo[f];
  const files = Object.keys(man).filter(want), HV2 = new URLSearchParams(location.search).get('hydv') === '1' ? /^(mdl\/hyd(data)?\.bin|lm\/hyd_(day|dusk|night)\.jpg)$/ : null,      /* 第八段·画面 round-v75：round-v78 起默认就是重建的那一版洪崖洞；hydv=1 时模型和光照图从 assets_hyd1/ 取，回到重建前那一版（这个目录不进清单，默认不下载，电脑和手机都取这一份原尺寸的） */
    full = f => HV2 && HV2.test(f) ? 'assets_hyd1/' + f : (f in lo ? 'assets_lo/' : 'assets/') + f, first = f => f in min && !(HV2 && HV2.test(f)) ? 'assets_min/' + f : full(f), total = files.reduce((s, f) => s + (f in min ? min[f] : man[f]), 0), texOf = {};
  const A = { tex: {}, sky: {}, lm: {}, veg: {}, snd: {}, mdl: {}, hero: {}, bytes: total, files: files.length, low, upgraded: 0, pending: files.filter(f => f in min).length, bytesLater: files.filter(f => f in min).reduce((s, f) => s + man[f], 0) };
  let done = 0, moving = 0, shown = 0, label = '';
  const tell = () => { const now = performance.now(); if (now - shown < 120) return; shown = now; const b = done + moving; onProgress(Math.min(b / total, 0.999), `正在下载：${label}（${(b / 1e6).toFixed(1)} / ${(total / 1e6).toFixed(1)} MB）`); };
  const one = async f => {
    label = (LABEL.find(l => f.startsWith(l[0])) || [0, '素材'])[1];
    shown = 0; tell();
    let got = 0; const res = await grabFirst(assetUrl(first(f)), d => { if (d < 0) { moving -= got; got = 0; } else { moving += d; got += d; } tell(); });
    moving -= got;
    const name = f.split('/').pop().replace(/\.\w+$/, '');
    /* .bin：模型、天空的 HDR、大一点的 json 都改成了这个扩展名（Cloudflare 默认不缓存 .glb、.hdr，每次回源到美国）。是什么看内容开头：glTF、#?RADIANCE、{ 或 [ */
    let bin = null, kind = ''; if (f.endsWith('.bin')) { bin = await res.arrayBuffer(); const b = new Uint8Array(bin, 0, Math.min(4, bin.byteLength)), h4 = String.fromCharCode(...b); kind = h4 === 'glTF' ? 'glb' : h4.startsWith('#?') ? 'hdr' : 'json'; }
    if (f.endsWith('.hdr') || kind === 'hdr') {
      const d = new RGBELoader().parse(bin || await res.arrayBuffer());
      const t = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type); t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = true;
      t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true; A.sky[name] = t;
    } else if (/\.(jpg|png|webp)$/.test(f)) {
      const bmp = await createImageBitmap(await res.blob(), { imageOrientation: 'flipY' });
      const t = new THREE.Texture(bmp); t.needsUpdate = true; texOf[f] = t;
      if (f.startsWith('tex/')) { const m = name.match(/^(.*)_([dna])$/); t.colorSpace = m[2] === 'd' ? THREE.SRGBColorSpace : THREE.NoColorSpace; (A.tex[m[1]] ||= {})[m[2]] = t; }
      else if (f.startsWith('hero/')) { t.colorSpace = name.endsWith('_r') || name.endsWith('_nh') ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; A.hero[name] = t; }
      else if (f.startsWith('sky/')) { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; A.sky[name] = t; }      // 黄昏、夜里的天：普通图片（只有地平线以上的半张）
      else if (f.startsWith('lm/')) { t.colorSpace = THREE.SRGBColorSpace; t.channel = 1; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; A.lm[name] = t; }
      else { t.colorSpace = THREE.SRGBColorSpace; A.veg[name] = t; }
    } else if (/\.(mp3|ogg|wav|m4a)$/.test(f)) A.snd[name] = await res.arrayBuffer();
    else if (f.endsWith('.glb') || kind === 'glb') A.mdl[name] = (await new GLTFLoader().parseAsync(bin || await res.arrayBuffer(), '')).scene;
    else if (f.endsWith('.json')) A[name] = await res.json();
    else if (kind === 'json') A[name] = JSON.parse(new TextDecoder().decode(bin));
    done += f in min ? min[f] : man[f];
  };
  const queue = files.slice(); await Promise.all(Array.from({ length: low ? 3 : 6 }, async () => { while (queue.length) await one(queue.shift()); }));
  onProgress(1, '正在搭城市…');
  /* 后台补高清：眼前先看到的先下（开场是黄昏的洪崖洞），一张一张换。换的是同一个贴图对象里的图，用它的材质不用动；图大了以后先 dispose 再传，不然尺寸对不上。
     order(f) 越小越先；busy() 返回 true 时先等一等（比如正在拍照定格）。全部换完 A.pending 归零 */
  A.upgrade = async ({ busy = () => false, onStep = () => {} } = {}) => {
    const rank = f => (/hyd/.test(f) ? 0 : 3) + (/dusk/.test(f) ? 0 : /night/.test(f) ? 4 : 2) + (f.startsWith('veg/') ? -1 : f.startsWith('lm/') ? 0 : f.startsWith('hero/') ? 1 : 2) + (/_nh\.|_r\.|_n\./.test(f) ? 3 : 0);
    const list = files.filter(f => f in min && texOf[f]).sort((a, b) => rank(a) - rank(b)); let qi = 0;
    const worker = async () => { while (qi < list.length) { const f = list[qi++]; let ok = false;
        for (let k = 0; k < 3 && !ok; k++) { try { const r = await grabRes(assetUrl(full(f)), {}, undefined, 3); const bmp = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY' }); while (busy()) await new Promise(r2 => setTimeout(r2, 300)); const t = texOf[f], old = t.image; t.dispose(); t.image = bmp; t.needsUpdate = true; if (old && old.close) setTimeout(() => old.close(), 2000); ok = true; } catch (e) { await new Promise(r2 => setTimeout(r2, 800 * (k + 1))); } }
        A.pending--; if (ok) A.upgraded++; onStep(f, ok); await new Promise(r2 => setTimeout(r2, 120)); } };
    await Promise.all(Array.from({ length: low ? 2 : 3 }, worker)); return A.upgraded;
  };
  return A;
}
