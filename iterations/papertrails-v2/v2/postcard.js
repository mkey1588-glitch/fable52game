import { t, normalizeLang } from './i18n.js';

export function buildPostcardMetadata({
  biome = 'heartland',
  night = false,
  cells = 0,
  lanterns = 0,
  seed = 7,
  lang = 'en',
  withStamp = true,
  now = new Date()
} = {}) {
  const safeLang = normalizeLang(lang);
  const biomeKey = `biome_${biome}_name`;
  const biomeLabel = t(safeLang, biomeKey) || biome;
  const timeLabel = night ? t(safeLang, 'btnNight') : t(safeLang, 'btnDay');
  const title = safeLang === 'zh' ? 'PAPERTRAILS · 纸境漫游' : 'PAPERTRAILS';
  const safeCells = Number.isFinite(cells) ? Math.max(0, Math.floor(cells)) : 0;
  const safeLanterns = Number.isFinite(lanterns) ? Math.max(0, Math.floor(lanterns)) : 0;
  const safeSeed = Number.isFinite(seed) ? Math.floor(seed) : 7;
  const dateStr = now instanceof Date && !Number.isNaN(now.getTime())
    ? now.toISOString().slice(0, 10)
    : '2026-01-01';

  const statsLine = safeLang === 'zh'
    ? `${biomeLabel} · ${timeLabel} · 探索 ${safeCells} 格 · 灯笼 ${safeLanterns} · 书卷 #${safeSeed}`
    : `${biomeLabel} · ${timeLabel} · ${safeCells} tiles · ${safeLanterns} lanterns · Seed #${safeSeed}`;

  const filename = `papertrails-postcard-${biome}-${safeSeed}.png`;
  return {
    title,
    biomeLabel,
    timeLabel,
    statsLine,
    dateStr,
    stampTitle: safeLang === 'zh' ? '纸境邮戳' : 'POP-UP POST',
    withStamp: !!withStamp,
    filename
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load captured canvas image'));
    img.src = src;
  });
}

function drawPostalStamp(ctx, cx, cy, radius, meta) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);
  ctx.strokeStyle = 'rgba(90, 58, 40, 0.72)';
  ctx.fillStyle = 'rgba(90, 58, 40, 0.76)';

  ctx.lineWidth = Math.max(1.5, radius * 0.055);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = Math.max(1, radius * 0.028);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.8, 0, Math.PI * 2);
  ctx.stroke();

  // Four-point origami compass star in center
  const starR = radius * 0.34;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? starR : starR * 0.32;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.font = `600 ${Math.max(8, Math.round(radius * 0.22))}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(meta.stampTitle, 0, -radius * 0.56);
  ctx.fillText(meta.dateStr, 0, radius * 0.56);

  // Wavy cancellation lines extending left
  ctx.lineWidth = Math.max(1, radius * 0.032);
  for (let row = -1; row <= 1; row++) {
    const yOff = row * radius * 0.28;
    ctx.beginPath();
    for (let step = 0; step <= 18; step++) {
      const lx = -radius * 1.15 - step * (radius * 0.085);
      const ly = yOff + Math.sin(step * 0.9) * (radius * 0.075);
      if (step === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export async function renderPostcardToDataUrl(rawDataUrl, meta) {
  if (!meta || !meta.withStamp) {
    return rawDataUrl;
  }
  const img = await loadImage(rawDataUrl);
  const w = Math.max(320, img.naturalWidth || img.width || 1280);
  const h = Math.max(240, img.naturalHeight || img.height || 720);

  const pad = Math.round(Math.min(w, h) * 0.042);
  const footerH = Math.round(Math.max(76, h * 0.135));
  const outW = w + pad * 2;
  const outH = h + pad * 2 + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');

  // Warm cardstock backing
  ctx.fillStyle = '#fbf6ea';
  ctx.fillRect(0, 0, outW, outH);

  // Subtle paper vignette / tone gradient
  const grad = ctx.createLinearGradient(0, 0, outW, outH);
  grad.addColorStop(0, 'rgba(239, 224, 194, 0.25)');
  grad.addColorStop(1, 'rgba(216, 194, 154, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, outW, outH);

  // Outer deckled/ink border
  ctx.strokeStyle = 'rgba(90, 58, 40, 0.32)';
  ctx.lineWidth = Math.max(1.5, pad * 0.06);
  ctx.strokeRect(pad * 0.42, pad * 0.42, outW - pad * 0.84, outH - pad * 0.84);

  // Artwork window
  ctx.drawImage(img, pad, pad, w, h);

  // Inner ink rule around artwork
  ctx.strokeStyle = 'rgba(90, 58, 40, 0.55)';
  ctx.lineWidth = Math.max(1.5, pad * 0.05);
  ctx.strokeRect(pad, pad, w, h);

  // Center fold crease subtle dashed line
  ctx.save();
  ctx.strokeStyle = 'rgba(90, 58, 40, 0.16)';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(outW / 2, pad * 0.42);
  ctx.lineTo(outW / 2, pad);
  ctx.moveTo(outW / 2, pad + h);
  ctx.lineTo(outW / 2, outH - pad * 0.42);
  ctx.stroke();
  ctx.restore();

  // Footer caption
  const textX = pad * 1.15;
  const titleY = pad + h + footerH * 0.4;
  const subY = pad + h + footerH * 0.72;
  const titleSize = Math.max(16, Math.round(footerH * 0.28));
  const subSize = Math.max(11, Math.round(footerH * 0.17));

  ctx.fillStyle = '#3d2417';
  ctx.font = `600 ${titleSize}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(meta.title, textX, titleY);

  ctx.fillStyle = 'rgba(61, 36, 23, 0.78)';
  ctx.font = `italic ${subSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText(meta.statsLine, textX, subY);

  // Postal stamp on the right
  const stampR = Math.min(footerH * 0.36, pad * 1.15);
  drawPostalStamp(ctx, outW - pad - stampR * 1.15, pad + h + footerH * 0.5, stampR, meta);

  return canvas.toDataURL('image/png');
}

export function triggerPngDownload(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}
