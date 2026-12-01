'use strict';
// High-resolution Night Garden Memorial Card PNG exporter
const MemorialCard = (() => {
  const FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","PingFang SC","Microsoft YaHei","BIZ UDPGothic","Yu Gothic UI","Meiryo",sans-serif';
  let sharedBlurCv = null;
  let sharedBlurCtx = null;

  function getBlurBuf() {
    if (!sharedBlurCv) {
      sharedBlurCv = document.createElement('canvas');
      sharedBlurCv.width = W * 2;
      sharedBlurCv.height = H * 2;
      sharedBlurCtx = sharedBlurCv.getContext('2d');
    }
    return { bc: sharedBlurCv, bctx: sharedBlurCtx };
  }

  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  function jarPath(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h - r); c.arcTo(x, y + h, x + r, y + h, r);
    c.lineTo(x + w - r, y + h); c.arcTo(x + w, y + h, x + w, y + h - r, r); c.lineTo(x + w, y);
  }

  function glow(c, x, y, r, col, al) {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${al})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = gr;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }

  function drawMoon(c, moonX, moonY, moonR, phase) {
    const haloAlpha = phase === 2 ? 0.34 : (phase === 1 ? 0.24 : 0.14);
    const haloScale = phase === 2 ? 5.2 : (phase === 1 ? 4.2 : 3.2);
    const mg = c.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * haloScale);
    mg.addColorStop(0, `rgba(210,224,255,${haloAlpha})`);
    mg.addColorStop(1, 'rgba(210,224,255,0)');
    c.fillStyle = mg;
    c.fillRect(moonX - moonR * haloScale, moonY - moonR * haloScale, moonR * haloScale * 2, moonR * haloScale * 2);

    if (phase === 0) {
      // New / thin crescent moon
      c.save();
      c.beginPath(); c.arc(moonX, moonY, moonR, 0, 6.283); c.clip();
      c.fillStyle = 'rgba(40,50,90,0.45)';
      c.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
      c.fillStyle = '#dce7ff';
      c.beginPath(); c.arc(moonX, moonY, moonR, 0, 6.283); c.fill();
      c.fillStyle = '#0d1332';
      c.beginPath(); c.arc(moonX - moonR * 0.38, moonY - moonR * 0.12, moonR * 0.92, 0, 6.283); c.fill();
      c.restore();
    } else if (phase === 1) {
      // Half moon
      c.save();
      c.beginPath(); c.arc(moonX, moonY, moonR, 0, 6.283); c.clip();
      c.fillStyle = 'rgba(30,40,78,0.55)';
      c.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
      c.fillStyle = '#e8f0ff';
      c.fillRect(moonX, moonY - moonR, moonR, moonR * 2);
      c.restore();
    } else {
      c.fillStyle = '#f0f4ff';
      c.beginPath(); c.arc(moonX, moonY, moonR, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(180,196,238,0.45)';
      c.beginPath();
      c.arc(moonX - moonR * 0.28, moonY - moonR * 0.18, moonR * 0.18, 0, 6.283);
      c.arc(moonX + moonR * 0.24, moonY + moonR * 0.28, moonR * 0.24, 0, 6.283);
      c.fill();
    }
  }

  function render({ sim, cellCv, lightCv, stageName, stagePoem, withPoem = true, width = 1920, height = 1080, frame = 0, targetCanvas = null }) {
    const cv = targetCanvas || document.createElement('canvas');
    cv.width = width;
    cv.height = height;
    const c = cv.getContext('2d');
    const sc = height / 720;
    const moonPhase = sim && typeof sim.moonPhase === 'number' ? sim.moonPhase : 2;

    // Night sky background
    const bg = c.createLinearGradient(0, 0, 0, height);
    if (moonPhase === 0) {
      bg.addColorStop(0, '#06091e'); bg.addColorStop(0.58, '#0e1330'); bg.addColorStop(1, '#16132f');
    } else if (moonPhase === 1) {
      bg.addColorStop(0, '#090d28'); bg.addColorStop(0.58, '#13183a'); bg.addColorStop(1, '#1a1736');
    } else {
      bg.addColorStop(0, '#0a0f2c'); bg.addColorStop(0.58, '#151b3f'); bg.addColorStop(1, '#1d1a3a');
    }
    c.fillStyle = bg;
    c.fillRect(0, 0, width, height);

    // Deterministic stars
    const rnd = mulberry32(42);
    for (let i = 0; i < 140; i++) {
      const sx = rnd() * width, sy = rnd() * (height * 0.68), sr = (0.5 + rnd() * 1.6) * sc, ph = rnd() * 6.28;
      c.globalAlpha = 0.28 + 0.35 * Math.sin(frame * 0.015 + ph);
      c.fillStyle = '#e4ecff';
      c.beginPath(); c.arc(sx, sy, sr, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1;

    // Moon positioned strictly clear of both withPoem and no-poem jar silhouettes
    const moonX = width * (withPoem ? 0.86 : 0.90);
    const moonY = height * (withPoem ? 0.16 : 0.14);
    const moonR = (withPoem ? 34 : 30) * sc;
    drawMoon(c, moonX, moonY, moonR, moonPhase);

    // Wooden shelf
    const shelfY = height - 46 * sc;
    const wgr = c.createLinearGradient(0, shelfY, 0, height);
    wgr.addColorStop(0, '#7a563d'); wgr.addColorStop(0.16, '#5e4130'); wgr.addColorStop(1, '#32211a');
    c.fillStyle = wgr;
    c.fillRect(0, shelfY, width, height - shelfY);
    c.fillStyle = 'rgba(255,220,180,0.18)';
    c.fillRect(0, shelfY, width, Math.max(2, 2 * sc));

    // Jar geometry (58% width when centered without poem -> right lip ends cleanly around 0.79W)
    const jw = withPoem ? width * 0.56 : width * 0.58;
    const jh = jw * (H / W);
    const jx = withPoem ? width * 0.08 : (width - jw) * 0.5;
    const jy = shelfY - jh - 14 * sc;
    const cs = jw / W;

    // Jar shadow
    c.fillStyle = 'rgba(0,0,0,0.38)';
    c.beginPath(); c.ellipse(jx + jw / 2, shelfY + 6 * sc, jw * 0.53, 10 * sc, 0, 0, 6.283); c.fill();

    // Jar glass interior fill
    jarPath(c, jx, jy, jw, jh, 45 * (cs / 5));
    c.closePath();
    const jg = c.createLinearGradient(0, jy, 0, jy + jh);
    jg.addColorStop(0, 'rgba(34,48,98,0.58)');
    jg.addColorStop(1, 'rgba(12,18,44,0.84)');
    c.fillStyle = jg; c.fill();

    // Cells + reused blurred lightmap
    c.imageSmoothingEnabled = false;
    c.drawImage(cellCv, jx, jy, jw, jh);
    c.imageSmoothingEnabled = true;

    const { bc, bctx } = getBlurBuf();
    bctx.clearRect(0, 0, bc.width, bc.height);
    bctx.save();
    bctx.filter = 'blur(3px)';
    bctx.drawImage(lightCv, 0, 0, bc.width, bc.height);
    bctx.restore();

    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.85;
    c.drawImage(bc, jx, jy, jw, jh);
    c.restore();

    const sx = (gx) => jx + (gx + 0.5) * cs;
    const sy = (gy) => jy + (gy + 0.5) * cs;

    // Buds
    let bloomCount = 0;
    for (const b of sim.buds) {
      if (b.done) bloomCount++;
      const x = sx(b.x), y = sy(b.y);
      const ang = { up: 0, down: Math.PI, right: Math.PI / 2, left: -Math.PI / 2 }[b.dir];
      const f = Math.min(1, b.water / b.need);
      c.save();
      c.translate(x, y);
      c.rotate(ang);
      c.scale(1.3 * (cs / 5), 1.3 * (cs / 5));
      c.strokeStyle = '#3c8a58'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 15); c.lineTo(0, 4); c.stroke();
      c.fillStyle = '#4c9c62';
      c.beginPath(); c.ellipse(-7, 11, 7, 3, -0.5, 0, 6.283); c.ellipse(7, 11, 7, 3, 0.5, 0, 6.283); c.fill();
      if (!b.done) {
        const w = 8 + f * 4, h = 13 + f * 3;
        c.fillStyle = `rgb(${104 + f * 130 | 0},${190 + f * 30 | 0},${128 + f * 70 | 0})`;
        c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(w * 1.2, -h * 0.3, w, 8, 0, 9); c.bezierCurveTo(-w, 8, -w * 1.2, -h * 0.3, 0, -h); c.fill();
        c.fillStyle = '#ffb8d6'; c.beginPath(); c.ellipse(0, -h + 3, 2.6, 3.6, 0, 0, 6.283); c.fill();
      } else {
        for (let i = 0; i < 6; i++) {
          c.save(); c.rotate(i * Math.PI / 3 + 0.2); c.translate(0, -9);
          c.fillStyle = b.moonlit ? (i & 1 ? '#e2f4ff' : '#ffb8de') : (i & 1 ? '#ffc4dd' : '#ffa8cc');
          c.beginPath(); c.ellipse(0, 0, 6, 11, 0, 0, 6.283); c.fill();
          c.restore();
        }
        c.fillStyle = b.moonlit ? '#e8fbff' : '#fff2b0';
        c.beginPath(); c.arc(0, 0, 5, 0, 6.283); c.fill();
      }
      c.restore();
      if (b.done) {
        glow(c, x, y, 76 * (cs / 5), b.moonlit ? '160,235,255' : '255,190,220', 0.38);
      }
    }

    // Count seasonal blossom tips too
    for (let p = 0; p < W * H; p++) {
      if ((sim.g[p] === PETAL && (sim.a[p] & 4)) || (sim.g[p] === PLANT && (sim.a[p] & 4))) bloomCount++;
    }

    // Lanterns
    for (const l of sim.lanterns) {
      const x = sx(l.x), y = sy(l.y) - 2 * (cs / 5), k = cs / 5;
      c.strokeStyle = '#2c2840'; c.lineWidth = 2.5 * k;
      c.beginPath();
      if (l.hang) { c.moveTo(x, y - 16 * k); c.lineTo(x, y - 11 * k); }
      else { c.moveTo(x - 6 * k, y + 12 * k); c.lineTo(x + 6 * k, y + 12 * k); }
      c.stroke();
      rr(c, x - 8 * k, y - 11 * k, 16 * k, 22 * k, 5 * k);
      c.fillStyle = l.lit ? '#ffdc8c' : '#57507a'; c.fill();
      c.fillStyle = '#2c2840';
      c.fillRect(x - 6 * k, y - 13 * k, 12 * k, 3 * k);
      c.fillRect(x - 6 * k, y + 10 * k, 12 * k, 3 * k);
      if (l.lit) glow(c, x, y, 88 * k, '255,180,90', 0.5);
    }

    // Nectar light dust motes
    if (sim.nectar && sim.nectar.length) {
      for (const m of sim.nectar) {
        const mx = sx(m.x), my = sy(m.y);
        const pulse = 0.5 + 0.4 * Math.sin(m.phase);
        const col = m.tone === 4 ? '170,245,255' : '255,224,155';
        glow(c, mx, my, 9 * (cs / 5), col, 0.3 * pulse);
        c.fillStyle = `rgba(255,246,205,${(0.75 * pulse).toFixed(3)})`;
        c.beginPath(); c.arc(mx, my, 1.35 * (cs / 5), 0, 6.283); c.fill();
      }
    }

    // Live fireflies
    for (const f of sim.fireflies) {
      const fx = sx(f.x), fy = sy(f.y);
      const col = f.boost > 0 ? '155,245,255' : '235,255,145';
      const pulse = 0.65 + 0.35 * Math.sin(f.phase);
      glow(c, fx, fy, 18 * (cs / 5) * pulse, col, 0.52);
      c.fillStyle = `rgba(255,255,220,${pulse.toFixed(3)})`;
      c.beginPath(); c.arc(fx, fy, 2.2 * (cs / 5), 0, 6.283); c.fill();
    }

    // Ambient sparkles inside the garden
    const spRnd = mulberry32(991 + (sim.tick & 63));
    for (let i = 0; i < 18; i++) {
      const px = jx + 25 * sc + spRnd() * (jw - 50 * sc);
      const py = jy + 30 * sc + spRnd() * (jh - 60 * sc);
      glow(c, px, py, 10 * sc, i % 3 === 0 ? '160,235,255' : '255,225,160', 0.22);
    }

    // Glass jar walls & highlights
    const k = cs / 5;
    c.lineCap = 'round'; c.lineJoin = 'round';
    jarPath(c, jx - 4 * k, jy - 14 * k, jw + 8 * k, jh + 18 * k, 50 * k);
    c.strokeStyle = 'rgba(170,215,255,0.52)'; c.lineWidth = 7 * k; c.stroke();
    jarPath(c, jx - 4 * k, jy - 14 * k, jw + 8 * k, jh + 18 * k, 50 * k);
    c.strokeStyle = 'rgba(235,248,255,0.58)'; c.lineWidth = 1.6 * k; c.stroke();
    c.strokeStyle = 'rgba(200,230,255,0.75)'; c.lineWidth = 9 * k;
    c.beginPath();
    c.moveTo(jx - 16 * k, jy - 16 * k); c.lineTo(jx - 2 * k, jy - 16 * k);
    c.moveTo(jx + jw + 2 * k, jy - 16 * k); c.lineTo(jx + jw + 16 * k, jy - 16 * k);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 10 * k;
    c.beginPath(); c.moveTo(jx + 22 * k, jy + 40 * k); c.lineTo(jx + 22 * k, jy + jh - 120 * k); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 4 * k;
    c.beginPath(); c.moveTo(jx + jw - 18 * k, jy + 90 * k); c.lineTo(jx + jw - 18 * k, jy + 260 * k); c.stroke();

    // Right-hand poem & colophon layout
    if (withPoem) {
      const colX = width * 0.70;
      const maxW = width * 0.24;
      const midY = height * 0.48;

      rr(c, colX - 24 * sc, midY - 175 * sc, maxW + 48 * sc, 350 * sc, 22 * sc);
      c.fillStyle = 'rgba(14,18,46,0.42)';
      c.fill();
      c.strokeStyle = 'rgba(210,224,255,0.16)';
      c.lineWidth = 1.2 * sc;
      c.stroke();

      // Blossom seal
      c.save();
      c.translate(colX + 12 * sc, midY - 124 * sc);
      c.fillStyle = '#ffb8d6';
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.ellipse(Math.cos(i * 1.257) * 6 * sc, Math.sin(i * 1.257) * 6 * sc, 5 * sc, 5 * sc, 0, 0, 6.283);
        c.fill();
      }
      c.fillStyle = '#fff2b0';
      c.beginPath(); c.arc(0, 0, 3.6 * sc, 0, 6.283); c.fill();
      c.restore();

      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.font = `700 ${Math.round(28 * sc)}px ${FONT}`;
      c.fillStyle = '#f6f2ff';
      const titleLines = I18N.wrapLines(c, stageName || '', maxW - 12 * sc);
      let ty = midY - 76 * sc;
      const shownTitles = titleLines.slice(0, 2);
      if (titleLines.length > 2) shownTitles[1] = I18N.fitText(c, shownTitles[1], maxW - 18 * sc);
      for (const line of shownTitles) {
        c.fillText(line, colX, ty);
        ty += 34 * sc;
      }

      // Gold hairline rule
      c.fillStyle = 'rgba(255,217,138,0.55)';
      c.fillRect(colX, ty - 6 * sc, 64 * sc, Math.max(1.5, 2 * sc));
      ty += 22 * sc;

      // Dynamic poem budget so long verses NEVER collide with stats footer
      const statsY = midY + 116 * sc;
      const colophonY = midY + 146 * sc;
      const lineH = 26 * sc;
      const maxPoemLines = Math.max(1, Math.floor((statsY - 22 * sc - ty) / lineH));

      c.font = `500 ${Math.round(17 * sc)}px ${FONT}`;
      c.fillStyle = '#cfd8ff';
      const poemLines = I18N.wrapLines(c, stagePoem || '', maxW);
      const shownPoems = poemLines.slice(0, maxPoemLines);
      if (poemLines.length > maxPoemLines) {
        const lastIdx = maxPoemLines - 1;
        shownPoems[lastIdx] = I18N.fitText(c, shownPoems[lastIdx].replace(/[….]$/, '') + '…', maxW);
      }
      for (const line of shownPoems) {
        c.fillText(line, colX, ty);
        ty += lineH;
      }

      // Garden stats
      c.font = `600 ${Math.round(13 * sc)}px ${FONT}`;
      c.fillStyle = '#ffcf9a';
      c.fillText(I18N.t('cardStats', { blooms: bloomCount, flies: sim.fireflies.length }), colX, statsY);

      // Colophon
      c.font = `600 ${Math.round(12 * sc)}px ${FONT}`;
      c.fillStyle = 'rgba(170,185,235,0.72)';
      c.fillText(I18N.t('colophon'), colX, colophonY);
    } else {
      // Quiet colophon centered cleanly on the wooden shelf right side — zero collision with jar corner
      c.textAlign = 'right';
      c.textBaseline = 'middle';
      c.font = `600 ${Math.round(13 * sc)}px ${FONT}`;
      c.fillStyle = 'rgba(240,224,200,0.62)';
      c.fillText(I18N.t('colophon'), width - 28 * sc, shelfY + 23 * sc);
    }

    return cv;
  }

  function download(opts) {
    const cv = render(opts);
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `one-grain-garden-${ts}.png`;
    const wOut = cv.width, hOut = cv.height;
    const release = () => { if (!opts.targetCanvas) { cv.width = 0; cv.height = 0; } };
    return new Promise((resolve) => {
      const trigger = (href, bytes, cleanup) => {
        const a = document.createElement('a');
        a.href = href;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        release();
        if (cleanup) setTimeout(cleanup, 1500);
        resolve({ width: wOut, height: hOut, bytes, filename });
      };
      if (cv.toBlob) {
        cv.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            trigger(url, blob.size, () => URL.revokeObjectURL(url));
          } else {
            const dataUrl = cv.toDataURL('image/png');
            trigger(dataUrl, dataUrl.length, null);
          }
        }, 'image/png');
      } else {
        const dataUrl = cv.toDataURL('image/png');
        trigger(dataUrl, dataUrl.length, null);
      }
    });
  }

  return { render, download };
})();
