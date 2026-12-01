let catalog = null;

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getSourceKind(g) {
  const s = g.sources || ["aiarcade"];
  if (s.includes("aiarcade") && s.includes("fablelist")) return "both";
  if (s.includes("fablelist")) return "fablelist";
  return "aiarcade";
}

function renderSummary(games) {
  const total = games.length;
  const reviewed = games.filter((g) => g.reviewSummary);
  const playable = games.filter((g) => ["playable", "playable_with_warnings"].includes(g.playtest?.runtimeStatus)).length;
  const srcCounts = catalog.sourceCounts || {};
  const avgOverall = reviewed.length
    ? (reviewed.reduce((s, g) => s + (g.reviewSummary.scores?.overall || 0), 0) / reviewed.length).toFixed(2)
    : "—";

  const heading = document.getElementById("reviews-heading");
  if (heading) heading.textContent = `全库 ${total} 款作品代码评审与试玩总览`;
  const navLink = document.getElementById("nav-reviews-link");
  if (navLink) navLink.textContent = `评测总览 (${total})`;

  document.getElementById("summary-cards").innerHTML = `
    <div class="score-box"><div class="mono" style="font-size:0.75rem;color:var(--color-mute)">在线作品总数</div><div class="score-val">${total}</div></div>
    <div class="score-box"><div class="mono" style="font-size:0.75rem;color:var(--color-mute)">本地可运行 (实测)</div><div class="score-val">${playable}</div></div>
    <div class="score-box"><div class="mono" style="font-size:0.75rem;color:var(--color-mute)">原库 / 双站 / 新增</div><div class="score-val">${srcCounts.aiarcadeOnly ?? 107} / ${srcCounts.both ?? 5} / ${srcCounts.fablelistIncremental ?? (total - 112)}</div></div>
    <div class="score-box"><div class="mono" style="font-size:0.75rem;color:var(--color-mute)">已完成深度评审</div><div class="score-val">${reviewed.length}</div></div>
    <div class="score-box"><div class="mono" style="font-size:0.75rem;color:var(--color-mute)">全库平均综合分</div><div class="score-val">${avgOverall}</div></div>
  `;
}

function renderTable() {
  const cat = document.getElementById("filter-cat").value;
  const src = document.getElementById("filter-source").value;
  const st = document.getElementById("filter-status").value;
  const q = document.getElementById("filter-q").value.trim().toLowerCase();
  const sortBy = document.getElementById("sort-by").value;

  let list = [...catalog.games];
  if (cat !== "all") list = list.filter((g) => (g.genres || []).includes(cat));
  if (src !== "all") list = list.filter((g) => getSourceKind(g) === src);
  if (st !== "all") {
    list = list.filter((g) => (g.playtest?.runtimeStatus || g.download?.status) === st);
  }
  if (q) {
    list = list.filter((g) => {
      const hay = [
        g.title,
        g.titleZh,
        g.slug,
        g.authorName,
        g.creatorHandle,
        ...(g.techTags || []),
        ...(g.reviewSummary?.techStack || []),
        g.reviewSummary?.oneLineVerdict,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  list.sort((a, b) => {
    if (sortBy === "plays") return (b.playCount || 0) - (a.playCount || 0);
    if (sortBy === "xlikes") return (b.xLikes || b.playCount || 0) - (a.xLikes || a.playCount || 0);
    const sa = a.reviewSummary?.scores?.[sortBy] || 0;
    const sb = b.reviewSummary?.scores?.[sortBy] || 0;
    return sb - sa || (b.xLikes || b.playCount || 0) - (a.xLikes || a.playCount || 0);
  });

  const tbody = document.getElementById("reviews-tbody");
  tbody.innerHTML = list
    .map((g, i) => {
      const sc = g.reviewSummary?.scores;
      const status = g.playtest?.runtimeStatus || g.download?.status || "pending";
      const stack = (g.reviewSummary?.techStack || g.staticSummary?.engines || g.techTags || []).slice(0, 4);
      const srcTag = getSourceKind(g);
      return `
      <tr>
        <td class="mono" style="color:var(--color-mute);">${i + 1}</td>
        <td>
          <a href="/play/${esc(g.slug)}#review" style="font-weight:700;color:var(--color-amber);">${esc(g.title)}</a>
          <div class="mono" style="font-size:0.72rem;color:var(--color-mute);">${esc(g.slug)} · ${esc(srcTag)}${g.xLikes != null ? ` · ♥ ${g.xLikes.toLocaleString()}` : ""}</div>
        </td>
        <td>
          <span class="tag">${esc((g.genres || []).join(", ") || g.hostingType)}</span>
          <div class="mono" style="font-size:0.74rem;margin-top:0.25rem;">${esc(status)} ${g.playtest?.fps ? `(${g.playtest.fps} fps)` : ""}</div>
        </td>
        <td>${stack.map((t) => `<span class="tag" style="display:inline-block;margin:2px;">${esc(t)}</span>`).join("")}</td>
        <td class="mono" style="white-space:nowrap;">
          ${
            sc
              ? `<strong style="color:var(--color-amber)">${sc.overall}</strong> / ${sc.gameplay} / ${sc.visualsAudio} / ${sc.polishFeel} / ${sc.codeQuality}`
              : `<span style="color:var(--color-mute)">待评测</span>`
          }
        </td>
        <td>
          <div>${esc(g.reviewSummary?.oneLineVerdict || g.tagline)}</div>
        </td>
      </tr>`;
    })
    .join("");
}

async function init() {
  const res = await fetch("/api/catalog");
  catalog = await res.json();
  renderSummary(catalog.games);
  renderTable();

  ["filter-cat", "filter-source", "filter-status", "sort-by"].forEach((id) => {
    document.getElementById(id).onchange = renderTable;
  });
  document.getElementById("filter-q").oninput = renderTable;
}

init().catch((err) => {
  console.error("Failed loading reviews:", err);
});
