import { clockAt, coatLabel, format2, t, traitLabel } from './i18n.js';
import { COATS, DAY } from './state.js';

let dialogEl = null;
let onFocusResident = null;
let getPortraits = null;
let getState = null;
let selectedLineageId = null;
let showAllGens = false;

function $(id) {
  return document.getElementById(id);
}

function escapeText(str) {
  return String(str).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

function resolveOriginText(entry, byId, kind) {
  const src = kind === 'coat' ? entry.genes?.coatSource : entry.genes?.traitSource;
  if (!entry.parentIds || !entry.parentIds.length || src === 'founder') {
    return t('pedigree.founder');
  }
  const pA = byId.get(entry.parentIds[0]);
  const pB = entry.parentIds[1] != null ? byId.get(entry.parentIds[1]) : null;
  const nameA = pA?.name || entry.parent || '?';
  const nameB = pB?.name || entry.otherParent || nameA;

  if (kind === 'coat') {
    if (src === 'mutation') return t('pedigree.srcMutation');
    if (src === 'recessive' || src === 'recessiveA') return t('pedigree.srcRecessive', { name: nameA });
    if (src === 'recessiveB') return t('pedigree.srcRecessive', { name: nameB });
    if (src === 'parentB') return t('pedigree.srcParentB', { name: nameB });
    return t('pedigree.srcParentA', { name: nameA });
  }
  if (src === 'spontaneous') return t('pedigree.srcSpontaneous');
  if (src === 'parentB') return t('pedigree.srcParentB', { name: nameB });
  return t('pedigree.srcParentA', { name: nameA });
}

function computeRelations(lineage, targetId) {
  const byId = new Map(lineage.map((e) => [e.id, e]));
  const childrenMap = new Map();
  for (const e of lineage) {
    for (const pid of e.parentIds || []) {
      if (!childrenMap.has(pid)) childrenMap.set(pid, []);
      childrenMap.get(pid).push(e.id);
    }
  }
  const related = new Set();
  if (targetId != null && byId.has(targetId)) {
    related.add(targetId);
    const up = [targetId];
    while (up.length) {
      const cur = byId.get(up.pop());
      for (const pid of cur?.parentIds || []) {
        if (!related.has(pid) && byId.has(pid)) {
          related.add(pid);
          up.push(pid);
        }
      }
    }
    const down = [targetId];
    while (down.length) {
      const curId = down.pop();
      for (const cid of childrenMap.get(curId) || []) {
        if (!related.has(cid)) {
          related.add(cid);
          down.push(cid);
        }
      }
    }
  }
  return { byId, childrenMap, related };
}

function drawPedigreeEdges(lineage, related) {
  const svg = $('pedigreeSvg');
  const canvas = $('pedigreeCanvas');
  if (!svg || !canvas || !dialogEl?.open) return;

  const width = Math.max(canvas.scrollWidth, canvas.clientWidth);
  const height = Math.max(canvas.scrollHeight, canvas.clientHeight);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

  const cRect = canvas.getBoundingClientRect();
  const paths = [];

  for (const child of lineage) {
    if (!child.parentIds || !child.parentIds.length) continue;
    const childEl = canvas.querySelector(`[data-lineage-id="${child.id}"]`);
    if (!childEl) continue;
    const cr = childEl.getBoundingClientRect();
    const x2 = cr.left - cRect.left + cr.width / 2;
    const y2 = cr.top - cRect.top;

    child.parentIds.forEach((pid, idx) => {
      const parentEl = canvas.querySelector(`[data-lineage-id="${pid}"]`);
      if (!parentEl) return;
      const pr = parentEl.getBoundingClientRect();
      const x1 = pr.left - cRect.left + pr.width / 2;
      const y1 = pr.top - cRect.top + pr.height;
      const ym = (y1 + y2) / 2;

      const cSrc = child.genes?.coatSource || '';
      const tSrc = child.genes?.traitSource || '';
      const inheritedFromThisParent =
        (idx === 0 && (cSrc === 'parentA' || cSrc === 'recessive' || cSrc === 'recessiveA' || tSrc === 'parentA')) ||
        (idx === 1 && (cSrc === 'parentB' || cSrc === 'recessiveB' || tSrc === 'parentB'));

      let cls = 'pedigree-edge';
      if (inheritedFromThisParent) cls += ' inherited';
      if (selectedLineageId != null) {
        if (related.has(pid) && related.has(child.id)) cls += ' active';
        else cls += ' dimmed';
      }

      paths.push(
        `<path class="${cls}" d="M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${ym.toFixed(1)}, ${x2.toFixed(1)} ${ym.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}" />`
      );
    });
  }
  svg.innerHTML = paths.join('');
}

function renderInspector(state, byId, childrenMap) {
  const box = $('pedigreeInspector');
  if (!box) return;
  const entry = selectedLineageId != null ? byId.get(selectedLineageId) : null;
  if (!entry) {
    box.innerHTML = `<span style="color:var(--dim)">${escapeText(t('pedigree.selectHint'))}</span>`;
    return;
  }

  const alleles = entry.genes?.coatAlleles || [entry.coat, entry.coat];
  const children = childrenMap.get(entry.id) || [];
  const pNames = (entry.parentIds || [])
    .map((pid) => byId.get(pid)?.name)
    .filter(Boolean);

  box.innerHTML = `
    <div class="pinsp-meta">
      <strong>${escapeText(entry.name)}</strong>
      <span>${escapeText(t('pedigree.genLabel', { n: format2(entry.gen) }))}</span>
      <span>${
        pNames.length
          ? escapeText(t('pedigree.parents', { a: pNames[0], b: pNames[1] || pNames[0] }))
          : escapeText(t('pedigree.founder'))
      }</span>
      <span>${escapeText(
        t('pedigree.alleles', {
          a: coatLabel(alleles[0]),
          b: coatLabel(alleles[1])
        })
      )}</span>
      <span>${escapeText(t('pedigree.childrenCount', { n: children.length }))}</span>
    </div>
    ${
      entry.alive && state.residents.some((r) => r.id === entry.id)
        ? `<button class="pedigree-btn" id="pedigreeFocusBtn">${escapeText(t('pedigree.focus'))}</button>`
        : ''
    }
  `;

  const focusBtn = $('pedigreeFocusBtn');
  if (focusBtn) {
    focusBtn.onclick = () => {
      dialogEl.close();
      if (onFocusResident) onFocusResident(entry.id);
    };
  }
}

export function renderPedigreeModal() {
  if (!dialogEl) return;
  const state = getState();
  const portraits = getPortraits();
  const lineage = state.lineage || [];

  const titleEl = $('pedigreeTitle');
  if (titleEl) titleEl.textContent = t('pedigree.title');

  const legend = $('pedigreeLegend');
  const byGen = new Map();
  for (const e of lineage) {
    const g = e.gen || 1;
    if (!byGen.has(g)) byGen.set(g, []);
    byGen.get(g).push(e);
  }
  const allGens = [...byGen.keys()].sort((a, b) => a - b);
  const canFold = lineage.length > 80 || allGens.length > 5;
  const visibleGens = canFold && !showAllGens ? allGens.slice(-4) : allGens;
  const foldedCount = allGens.length - visibleGens.length;

  if (legend) {
    legend.innerHTML = `
      <span class="legend-item"><i class="legend-dot" style="background:var(--lime)"></i>${escapeText(t('pedigree.legendAlive'))}</span>
      <span class="legend-item"><i class="legend-dot" style="background:var(--coral)"></i>${escapeText(t('pedigree.legendMemorial'))}</span>
      <span class="legend-item"><i class="legend-dot" style="background:var(--aqua)"></i>${escapeText(t('pedigree.legendInherit'))}</span>
      <span class="legend-item"><i class="legend-dot" style="border:1px dashed #fff7;background:transparent"></i>${escapeText(t('pedigree.legendCarrier'))}</span>
      ${
        canFold
          ? `<button class="pedigree-btn" id="pedigreeFoldBtn" type="button" style="margin-left:auto">${escapeText(
              showAllGens ? t('pedigree.foldRecent') : t('pedigree.foldAll', { n: allGens.length })
            )}</button>`
          : ''
      }
    `;
    const foldBtn = $('pedigreeFoldBtn');
    if (foldBtn) {
      foldBtn.onclick = () => {
        showAllGens = !showAllGens;
        renderPedigreeModal();
      };
    }
  }

  const { byId, childrenMap, related } = computeRelations(lineage, selectedLineageId);

  const rowsEl = $('pedigreeRows');
  if (!rowsEl) return;

  const foldBanner =
    foldedCount > 0
      ? `<div class="pedigree-fold-note">${escapeText(
          t('pedigree.foldedNote', { n: foldedCount, total: lineage.length })
        )}</div>`
      : '';

  rowsEl.innerHTML =
    foldBanner +
    visibleGens
      .map((gen) => {
        const list = byGen.get(gen).slice().sort((a, b) => a.id - b.id);
        const cards = list
          .map((e) => {
            const coat = COATS[e.coat] || COATS[0];
            const alleles = e.genes?.coatAlleles || [e.coat, e.coat];
            const carrierCoat = COATS[alleles[1]] || coat;
            const endT = e.alive ? state.t : e.diedAt ?? state.t;
            const ageDays = Math.max(0, Math.floor((endT - e.born) / DAY));
            const lifeDays = Math.round(e.life || 25);

            let cls = 'pedigree-node';
            if (!e.alive) cls += ' deceased';
            if (selectedLineageId === e.id) cls += ' selected';
            else if (selectedLineageId != null) cls += related.has(e.id) ? ' related' : ' dimmed';

            const coatOrigin = resolveOriginText(e, byId, 'coat');
            const traitOrigin = resolveOriginText(e, byId, 'trait');

            return `
              <button class="${cls}" data-lineage-id="${e.id}" type="button">
                <div class="pnode-top">
                  <img class="pnode-face" alt="" src="${portraits[e.coat] || ''}" />
                  <div class="pnode-title">
                    <div class="pnode-name-row">
                      <span class="pnode-name">${escapeText(e.name)}</span>
                      <span class="pnode-status ${e.alive ? 'alive' : 'memorial'}">
                        ${escapeText(t(e.alive ? 'pedigree.alive' : 'pedigree.memorial'))}
                      </span>
                    </div>
                    <div class="pnode-sub">${escapeText(t('pedigree.ageLife', { age: ageDays, life: lifeDays }))}</div>
                  </div>
                </div>
                <div class="pnode-genes">
                  <span class="gene-pill">
                    <i class="gene-swatch" style="background:${coat.fur}"></i>
                    ${escapeText(coatLabel(e.coat))}
                    <i class="gene-carrier" style="background:${carrierCoat.fur}" title="${escapeText(coatLabel(alleles[1]))}"></i>
                  </span>
                  <span class="gene-pill">${escapeText(traitLabel(e.trait))}</span>
                </div>
                <div class="pnode-origin">
                  ${escapeText(t('pedigree.coatFrom', { src: coatOrigin }))}<br/>
                  ${escapeText(t('pedigree.traitFrom', { src: traitOrigin }))}
                </div>
              </button>
            `;
          })
          .join('');

        return `
          <div class="pedigree-gen-row">
            <div class="pedigree-gen-tag">${escapeText(t('pedigree.genLabel', { n: format2(gen) }))}</div>
            <div class="pedigree-nodes">${cards}</div>
          </div>
        `;
      })
      .join('');

  renderInspector(state, byId, childrenMap);

  drawPedigreeEdges(lineage, related);
  requestAnimationFrame(() => drawPedigreeEdges(lineage, related));
}

export async function exportPedigreePng() {
  const state = getState();
  const portraits = getPortraits();
  const lineage = state.lineage || [];
  if (!lineage.length) return false;

  const byGen = new Map();
  for (const e of lineage) {
    const g = e.gen || 1;
    if (!byGen.has(g)) byGen.set(g, []);
    byGen.get(g).push(e);
  }
  const gens = [...byGen.keys()].sort((a, b) => a - b);
  const maxCols = Math.max(1, ...gens.map((g) => byGen.get(g).length));

  const cardW = 200;
  const cardH = 104;
  const gapX = 18;
  const gapY = 46;
  const padX = 36;
  const padTop = 86;
  const padBottom = 34;

  const width = Math.max(760, padX * 2 + 80 + maxCols * cardW + Math.max(0, maxCols - 1) * gapX);
  const height = padTop + gens.length * cardH + Math.max(0, gens.length - 1) * gapY + padBottom;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#18211f');
  grad.addColorStop(1, '#111516');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const c = clockAt(state.t);
  ctx.fillStyle = '#b5ec91';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(t('pedigree.title'), padX, 38);
  ctx.fillStyle = '#98a3a5';
  ctx.font = '12px monospace';
  ctx.fillText(
    `BURROW V3 · DAY ${format2(c.day)} · GEN ${format2(state.generation)} · ${lineage.length} RECORDS`,
    padX,
    60
  );

  // Load portrait images
  const imgCache = new Map();
  await Promise.all(
    COATS.map(
      (_, idx) =>
        new Promise((resolve) => {
          if (!portraits[idx]) {
            resolve();
            return;
          }
          const img = new Image();
          img.onload = () => {
            imgCache.set(idx, img);
            resolve();
          };
          img.onerror = resolve;
          img.src = portraits[idx];
        })
    )
  );

  // Layout coordinates
  const coords = new Map();
  gens.forEach((gen, rIdx) => {
    const list = byGen.get(gen).slice().sort((a, b) => a.id - b.id);
    const y = padTop + rIdx * (cardH + gapY);
    ctx.fillStyle = '#1d2624';
    ctx.strokeStyle = '#384642';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(padX, y + 14, 62, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b5ec91';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(t('pedigree.genLabel', { n: format2(gen) }), padX + 8, y + 30);

    list.forEach((e, cIdx) => {
      const x = padX + 80 + cIdx * (cardW + gapX);
      coords.set(e.id, { x, y, w: cardW, h: cardH });
    });
  });

  // Draw Bezier connections
  for (const child of lineage) {
    const cr = coords.get(child.id);
    if (!cr || !child.parentIds) continue;
    const x2 = cr.x + cr.w / 2;
    const y2 = cr.y;
    for (const pid of child.parentIds) {
      const pr = coords.get(pid);
      if (!pr) continue;
      const x1 = pr.x + pr.w / 2;
      const y1 = pr.y + pr.h;
      const ym = (y1 + y2) / 2;
      ctx.strokeStyle = '#73b8b0';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x1, ym, x2, ym, x2, y2);
      ctx.stroke();
    }
  }

  // Draw cards
  for (const e of lineage) {
    const r = coords.get(e.id);
    if (!r) continue;
    const coat = COATS[e.coat] || COATS[0];
    ctx.fillStyle = '#1d2324';
    ctx.strokeStyle = e.alive ? '#4e6c56' : '#5e4b49';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.stroke();

    const pImg = imgCache.get(e.coat);
    if (pImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(r.x + 10, r.y + 10, 34, 34, 7);
      ctx.clip();
      ctx.drawImage(pImg, r.x + 10, r.y + 10, 34, 34);
      ctx.restore();
    }

    ctx.fillStyle = '#f2f5ed';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(e.name, r.x + 52, r.y + 25);

    ctx.fillStyle = e.alive ? '#b5ec91' : '#dfa48e';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(t(e.alive ? 'pedigree.alive' : 'pedigree.memorial'), r.x + r.w - 44, r.y + 24);

    ctx.fillStyle = '#98a3a5';
    ctx.font = '10px monospace';
    const endT = e.alive ? state.t : e.diedAt ?? state.t;
    const ageDays = Math.max(0, Math.floor((endT - e.born) / DAY));
    ctx.fillText(t('pedigree.ageLife', { age: ageDays, life: Math.round(e.life || 25) }), r.x + 52, r.y + 41);

    ctx.fillStyle = coat.fur;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + 66, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d4ddda';
    ctx.font = '11px sans-serif';
    ctx.fillText(`${coatLabel(e.coat)} · ${traitLabel(e.trait)}`, r.x + 28, r.y + 70);

    ctx.fillStyle = '#98a3a5';
    ctx.font = '10px sans-serif';
    ctx.fillText(e.parent ? `${e.parent}${e.otherParent ? ' × ' + e.otherParent : ''}` : t('pedigree.founder'), r.x + 12, r.y + 90);
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hamster-pedigree-day${format2(c.day)}.png`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function resetPedigreeSelection() {
  selectedLineageId = null;
  showAllGens = false;
}

export function getSelectedLineageId() {
  return selectedLineageId;
}

export function openPedigreeModal(highlightId = null) {
  if (!dialogEl) return;
  const state = getState();
  const lineage = state.lineage || [];
  if (highlightId != null && lineage.some((e) => e.id === highlightId)) {
    selectedLineageId = highlightId;
  } else if (selectedLineageId == null || !lineage.some((e) => e.id === selectedLineageId)) {
    selectedLineageId = null;
    if (lineage.length) {
      const gen2 = lineage.find((e) => e.gen >= 2);
      selectedLineageId = (gen2 || lineage[0]).id;
    }
  }
  if (!dialogEl.open) dialogEl.showModal();
  renderPedigreeModal();
}

export function refreshPedigreeIfOpen() {
  if (dialogEl?.open) renderPedigreeModal();
}

export function initPedigreeModal(opts) {
  dialogEl = opts.dialogEl;
  onFocusResident = opts.onFocusResident;
  getPortraits = opts.getPortraits;
  getState = opts.getState;

  $('closePedigree')?.addEventListener('click', () => dialogEl.close());
  dialogEl.addEventListener('click', (e) => {
    if (e.target === dialogEl) dialogEl.close();
  });
  $('pedigreeRows')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lineage-id]');
    if (!btn) return;
    const id = Number(btn.dataset.lineageId);
    selectedLineageId = selectedLineageId === id ? null : id;
    renderPedigreeModal();
  });

  window.addEventListener('resize', () => {
    if (dialogEl?.open) {
      const state = getState();
      const { related } = computeRelations(state.lineage || [], selectedLineageId);
      drawPedigreeEdges(state.lineage || [], related);
    }
  });
}
