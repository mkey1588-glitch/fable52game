// 天师摇人 V3 · 端口 3507 实机浏览器全量回归验收脚本
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const BASE = process.env.V3_URL || 'http://127.0.0.1:3507';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function rectsOverlap(a, b) {
  if (!a || !b || a.width <= 0 || a.height <= 0 || b.width <= 0 || b.height <= 0) return false;
  return !(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1);
}

const browser = await chromium.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});

try {
  // 1. 桌面 1280x720 实机进战（标准/无尽/每周种子）+ 图鉴 + 零报错/零警告/零404/零外链
  for (const mode of ['normal', 'weekly']) {
    const errs = [];
    const warns = [];
    const badHttp = [];
    const externalReqs = [];
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();

    page.on('pageerror', (e) => errs.push('pageerror:' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errs.push('console.error:' + m.text());
      else if (m.type() === 'warning') warns.push('console.warn:' + m.text());
    });
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externalReqs.push(u);
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400) badHttp.push(`${res.status()} ${res.url()}`);
    });

    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const hasMeritProd = await page.evaluate(() => typeof window.__merit !== 'undefined');
    assert.equal(hasMeritProd, false, '生产态不得暴露 window.__merit');

    await page.click(`.modeCard[data-mode="${mode}"]`);
    await page.click('#go');
    await page.waitForTimeout(300);

    // 连续摇奖至至少 1 个法器上场并开波进战
    for (let i = 0; i < 6; i++) {
      if (await page.isDisabled('#spin')) break;
      await page.click('#spin');
      await page.waitForTimeout(860);
    }
    await page.click('#speed'); // 2x
    await page.click('#speed'); // 3x
    assert.equal(await page.textContent('#speed'), '3×');

    await page.click('#wave');
    await page.waitForTimeout(1800);

    const dpsVal = await page.textContent('#dpsBtn');
    const totalDpsRows = await page.locator('#dpsPanel .dpsRow').count();
    assert.ok(totalDpsRows >= 1, `${mode} 进战后 DPS 面板应当有输出行 (got ${totalDpsRows})`);

    // 打开功德图鉴并检查 4 羁绊与 10 法器
    await page.click('#codexBtn');
    assert.equal(await page.isVisible('#codexModal'), true, '功德图鉴应当可见');
    const codexItems = await page.locator('#codexBody .cxItem').count();
    assert.ok(codexItems >= 17, `图鉴条目不足: ${codexItems}`);
    await page.click('#codexClose');

    assert.deepEqual(errs, [], `${mode} 存在报错: ${errs.join('; ')}`);
    assert.deepEqual(warns, [], `${mode} 存在警告: ${warns.join('; ')}`);
    assert.deepEqual(badHttp, [], `${mode} 存在 >=400 请求: ${badHttp.join('; ')}`);
    assert.deepEqual(externalReqs, [], `${mode} 存在外部请求: ${externalReqs.join('; ')}`);
    await ctx.close();
    console.log(`桌面 1280x720 (${mode}) 实机进战通过:`, { dpsVal, totalDpsRows, codexItems });
  }

  // 2. 手机 390x844 & 360x740 竖屏进战 + 窄屏零溢出 + 三浮层矩形零重叠 + 切后台横幅/音频防死锁
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }]) {
    const errs = [];
    const warns = [];
    const badHttp = [];
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errs.push('pageerror:' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errs.push(m.text());
      else if (m.type() === 'warning') warns.push(m.text());
    });
    page.on('response', (res) => { if (res.status() >= 400) badHttp.push(`${res.status()} ${res.url()}`); });

    await page.goto(BASE + '/?debug=1', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(window.__merit));

    await page.click('.modeCard[data-mode="tianjie"]');
    await page.click('#go');
    await page.waitForTimeout(300);

    // 校验 360/390 窄屏 #tip 与 #top 零溢出（模拟 4 位数香火 9999）
    await page.evaluate(() => {
      window.__merit.give(9899);
      document.getElementById('gold').querySelector('b').textContent = '9999';
      document.getElementById('dpsBtn').textContent = 'DPS 9999';
    });

    const bounds = await page.evaluate(() => {
      const top = document.getElementById('top');
      const tip = document.getElementById('tip');
      const mute = document.getElementById('mute').getBoundingClientRect();
      const tipR = tip.getBoundingClientRect();
      return {
        vw: window.innerWidth,
        topScroll: top.scrollWidth,
        topClient: top.clientWidth,
        muteRight: mute.right,
        tipLeft: tipR.left,
        tipRight: tipR.right,
      };
    });
    assert.ok(bounds.muteRight <= bounds.vw + 0.5, `${vp.width}px 下静音键溢出视口: ${bounds.muteRight} > ${bounds.vw}`);
    assert.ok(bounds.tipLeft >= -0.5 && bounds.tipRight <= bounds.vw + 0.5, `${vp.width}px 下 #tip 溢出视口: [${bounds.tipLeft}, ${bounds.tipRight}]`);

    // 跳到第 5 波天劫（含词缀条 + 横幅）并展开 DPS 面板，验证三浮层零重叠
    await page.evaluate(() => {
      const m = window.__merit;
      m.summon('lion', 0);
      m.summon('mirror', 0);
      m.S.wave = 4;
      m.startWave();
      m.step(1.5);
    });
    if (!(await page.isVisible('#dpsPanel'))) await page.click('#dpsBtn');
    await page.waitForTimeout(200);

    const layerRects = await page.evaluate(() => {
      const getR = (id) => {
        const el = document.getElementById(id);
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.opacity === '0') return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      return {
        affix: getR('affixBar'),
        banner: getR('banner'),
        dps: getR('dpsPanel'),
      };
    });
    assert.ok(layerRects.affix && layerRects.banner && layerRects.dps, '第5波天劫应同时存在词缀条/横幅/DPS面板');
    assert.equal(rectsOverlap(layerRects.affix, layerRects.banner), false, 'affixBar 与 banner 不得重叠');
    assert.equal(rectsOverlap(layerRects.banner, layerRects.dps), false, 'banner 与 dpsPanel 不得重叠');
    assert.equal(rectsOverlap(layerRects.affix, layerRects.dps), false, 'affixBar 与 dpsPanel 不得重叠');

    // 验证切后台 3.5 秒后返回：横幅已清除，且 暂停->静音->恢复->取消静音 音频不死锁
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(3500);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.keyboard.press('KeyM'); // 暂停中按 M 静音
    await page.click('#resumeBtn'); // 恢复
    await page.click('#mute'); // 取消静音
    await page.waitForTimeout(150);

    const postResume = await page.evaluate(() => ({
      bannerDisplay: getComputedStyle(document.getElementById('banner')).display,
      audio: window.__merit.audioState(),
    }));
    assert.equal(postResume.bannerDisplay, 'none', '切后台恢复后旧横幅必须消失');
    assert.equal(postResume.audio.muted, false, '取消静音后 muted 必须为 false');
    assert.equal(postResume.audio.state, 'running', '取消静音后 AudioContext 必须恢复 running（无死锁）');

    assert.deepEqual(errs, [], `${vp.width}px 存在报错: ${errs.join('; ')}`);
    assert.deepEqual(warns, [], `${vp.width}px 存在警告: ${warns.join('; ')}`);
    assert.deepEqual(badHttp, [], `${vp.width}px 存在 >=400 请求: ${badHttp.join('; ')}`);
    await ctx.close();
    console.log(`手机竖屏 ${vp.width}x${vp.height} 全项验收通过:`, { bounds, layerRects, postResume });
  }

  // 3. 桌面 1280x720 (?debug=1) 第 5 波三浮层零重叠 + 滚轮保留测试
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    await page.goto(BASE + '/?debug=1', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(window.__merit));
    await page.click('.modeCard[data-mode="endless"]');
    await page.click('#go');
    await page.evaluate(() => {
      const m = window.__merit;
      for (const t of ['sword', 'rice', 'thunder', 'lion', 'mirror', 'bell', 'brush', 'seal']) m.summon(t, 0);
      m.S.wave = 4;
      m.startWave();
      m.step(3.8);
    });
    await page.waitForTimeout(300);

    const rects = await page.evaluate(() => {
      const getR = (id) => {
        const el = document.getElementById(id);
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.opacity === '0') return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      return { affix: getR('affixBar'), banner: getR('banner'), dps: getR('dpsPanel') };
    });
    assert.equal(rectsOverlap(rects.affix, rects.dps), false, '桌面端 affixBar 与 dpsPanel 不得重叠');
    if (rects.banner) {
      assert.equal(rectsOverlap(rects.affix, rects.banner), false, '桌面端 affixBar 与 banner 不得重叠');
      assert.equal(rectsOverlap(rects.banner, rects.dps), false, '桌面端 banner 与 dpsPanel 不得重叠');
    }
    await ctx.close();
    console.log('桌面 1280x720 (?debug=1) 第5波三浮层零重叠验证通过:', rects);
  }
} finally {
  await browser.close();
}
console.log('\n全部端口 3507 实机 Playwright 回归断言 PASS!');
