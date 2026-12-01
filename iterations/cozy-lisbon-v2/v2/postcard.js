/**
 * 1-Click Lisbon Postcard PNG Exporter.
 * Composes a WebGL canvas snapshot with an optional vintage Portuguese stamp frame.
 */

export function computePostcardLayout(srcWidth, srcHeight, frameStyle = 'vintage') {
  const sw = Number.isFinite(srcWidth) && srcWidth > 0 ? Math.round(srcWidth) : 1280;
  const sh = Number.isFinite(srcHeight) && srcHeight > 0 ? Math.round(srcHeight) : 720;

  if (frameStyle === 'none') {
    return {
      outW: sw,
      outH: sh,
      imgX: 0,
      imgY: 0,
      imgW: sw,
      imgH: sh,
      footerH: 0,
      pad: 0
    };
  }

  if (frameStyle === 'minimal') {
    const pad = Math.max(16, Math.round(Math.min(sw, sh) * 0.03));
    const footerH = Math.max(38, Math.round(sh * 0.075));
    return {
      outW: sw + pad * 2,
      outH: sh + pad * 2 + footerH,
      imgX: pad,
      imgY: pad,
      imgW: sw,
      imgH: sh,
      footerH,
      pad
    };
  }

  // 'vintage': classic airmail stripe + warm ivory paper + stamp footer
  const pad = Math.max(26, Math.round(Math.min(sw, sh) * 0.045));
  const footerH = Math.max(66, Math.round(sh * 0.12));
  return {
    outW: sw + pad * 2,
    outH: sh + pad * 2 + footerH,
    imgX: pad,
    imgY: pad,
    imgW: sw,
    imgH: sh,
    footerH,
    pad
  };
}

export function formatPostcardFilename(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `cozy-lisbon-postcard-${y}${m}${d}-${hh}${mm}${ss}.png`;
}

/**
 * Draw the source WebGL canvas onto a 2D postcard canvas with optional frame.
 */
export function composePostcardCanvas(sourceCanvas, options = {}) {
  const {
    frameStyle = 'vintage',
    title = 'Cozy Lisbon',
    subtitle = 'COZY AIRLINES · LISBOA',
    caption = '',
    altitudeMeters = null
  } = options;

  const layout = computePostcardLayout(sourceCanvas.width, sourceCanvas.height, frameStyle);
  const out = document.createElement('canvas');
  out.width = layout.outW;
  out.height = layout.outH;
  const ctx = out.getContext('2d');

  if (frameStyle === 'none') {
    ctx.drawImage(sourceCanvas, 0, 0, layout.outW, layout.outH);
    return out;
  }

  // Warm ivory paper background
  ctx.fillStyle = '#fbfaf5';
  ctx.fillRect(0, 0, layout.outW, layout.outH);

  if (frameStyle === 'vintage') {
    // Subtle airmail diagonal border stripes (cobalt & terracotta red)
    ctx.save();
    const stripeW = Math.max(8, Math.round(layout.pad * 0.34));
    ctx.beginPath();
    ctx.rect(0, 0, layout.outW, layout.outH);
    ctx.rect(stripeW, stripeW, layout.outW - stripeW * 2, layout.outH - stripeW * 2);
    ctx.clip('evenodd');

    const step = 28;
    for (let x = -layout.outH; x < layout.outW + layout.outH; x += step * 2) {
      ctx.fillStyle = '#e0492f';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + step, 0);
      ctx.lineTo(x + step - layout.outH, layout.outH);
      ctx.lineTo(x - layout.outH, layout.outH);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1f4fbf';
      ctx.beginPath();
      ctx.moveTo(x + step, 0);
      ctx.lineTo(x + step * 2, 0);
      ctx.lineTo(x + step * 2 - layout.outH, layout.outH);
      ctx.lineTo(x + step - layout.outH, layout.outH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Outer & inner ink border
    ctx.strokeStyle = '#17131f';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, layout.outW - 4, layout.outH - 4);
  }

  // Draw the WebGL snapshot
  ctx.drawImage(sourceCanvas, layout.imgX, layout.imgY, layout.imgW, layout.imgH);

  // Crisp ink border around photo
  ctx.strokeStyle = '#17131f';
  ctx.lineWidth = frameStyle === 'vintage' ? 3 : 2;
  ctx.strokeRect(layout.imgX, layout.imgY, layout.imgW, layout.imgH);

  // Caption & postmark stamp in the footer
  const textY = layout.imgY + layout.imgH + Math.round(layout.footerH * 0.56);
  ctx.fillStyle = '#17131f';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const headingSize = Math.max(16, Math.round(layout.footerH * 0.34));
  ctx.font = `700 ${headingSize}px Caprasimo, Georgia, serif`;
  const heading = caption ? `${title} — ${caption}` : title;
  ctx.fillText(heading, layout.imgX + 4, textY - (frameStyle === 'vintage' ? 8 : 0));

  if (frameStyle === 'vintage') {
    const subSize = Math.max(11, Math.round(layout.footerH * 0.21));
    ctx.font = `600 ${subSize}px "Shantell Sans Variable", system-ui, sans-serif`;
    ctx.fillStyle = '#474056';
    const dateStr = new Date().toISOString().slice(0, 10);
    const altPart = Number.isFinite(altitudeMeters) ? ` · ${Math.round(altitudeMeters)}m AGL` : '';
    ctx.fillText(`${subtitle} · ${dateStr}${altPart}`, layout.imgX + 4, textY + Math.round(headingSize * 0.85));

    // Circular Portuguese cobalt postmark stamp on bottom right
    const stampR = Math.max(22, Math.round(layout.footerH * 0.42));
    const sx = layout.imgX + layout.imgW - stampR - 10;
    const sy = layout.imgY + layout.imgH + Math.round(layout.footerH * 0.52);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#1f4fbf';
    ctx.fillStyle = '#1f4fbf';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, stampR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, stampR * 0.78, 0, Math.PI * 2);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.max(8, Math.round(stampR * 0.32))}px Caprasimo, Georgia, serif`;
    ctx.fillText('LISBOA', 0, -stampR * 0.16);
    ctx.font = `700 ${Math.max(7, Math.round(stampR * 0.24))}px system-ui, sans-serif`;
    ctx.fillText('AIRMAIL', 0, stampR * 0.28);
    ctx.restore();
  } else {
    // Minimal right-aligned date stamp
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1f4fbf';
    ctx.font = `700 ${Math.max(11, Math.round(layout.footerH * 0.34))}px system-ui, sans-serif`;
    ctx.fillText(`LISBOA · ${new Date().toISOString().slice(0, 10)}`, layout.imgX + layout.imgW - 4, textY);
  }

  return out;
}

export function triggerPngDownload(canvas, filename = formatPostcardFilename()) {
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  return dataUrl;
}
