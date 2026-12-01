const CATEGORIES = [
  { id: "all", label: "All Works", labelZh: "全部在线作品" },
  { id: "new", label: "New", labelZh: "最新" },
  { id: "shooter", label: "Shooter", labelZh: "射击" },
  { id: "action", label: "Action & Adventure", labelZh: "动作冒险" },
  { id: "racing", label: "Racing & Flying", labelZh: "竞速飞行" },
  { id: "strategy", label: "Strategy & Sim", labelZh: "策略模拟" },
  { id: "puzzle", label: "Puzzle & Casual", labelZh: "益智休闲" },
  { id: "explore", label: "Explore & Sandbox", labelZh: "探索沙盒" },
  { id: "world3d", label: "3D Worlds", labelZh: "3D场景与漫游" },
  { id: "tools", label: "Web & Tools", labelZh: "创意工具网页" },
  { id: "animation", label: "Animation", labelZh: "程序化短片" },
  { id: "video_demos", label: "Video Demos (X)", labelZh: "X 视频演示" },
];

let state = {
  catalog: null,
  videoDemos: null,
  lang: localStorage.getItem("fable52_lang") || (location.pathname === "/zh" ? "zh" : "en"),
  category: "all",
  sourceFilter: "all",
  mobileOnly: false,
  promptOnly: false,
  localPlayableOnly: false,
  search: "",
  sort: "xlikes",
  featuredIdx: 0,
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSourceKind(g) {
  const s = g.sources || ["aiarcade"];
  if (s.includes("aiarcade") && s.includes("fablelist")) return "both";
  if (s.includes("fablelist")) return "fablelist";
  return "aiarcade";
}

function formatPlays(n) {
  if (!n && n !== 0) return "0";
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function formatSize(kb) {
  if (!kb) return "—";
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

function formatBuild(mins) {
  if (!mins) return "—";
  if (mins >= 60) return `${Math.round(mins / 60)}h`;
  return `${mins}m`;
}

function getGameTitle(g) {
  return state.lang === "zh" && g.titleZh ? g.titleZh : g.title;
}

function getGameTagline(g) {
  return state.lang === "zh" && g.taglineZh ? g.taglineZh : g.tagline;
}

function getStatusBadge(g) {
  const pt = g.playtest?.runtimeStatus;
  if (pt === "playable") return { cls: "ok", text: state.lang === "zh" ? "本地可玩" : "Local OK" };
  if (pt === "playable_with_warnings") return { cls: "warn", text: state.lang === "zh" ? "可运行(含告警)" : "OK w/ warn" };
  if (pt === "needs_backend_or_media") return { cls: "warn", text: state.lang === "zh" ? "需联机/外设" : "Backend/Cam" };
  if (pt === "partial_assets") return { cls: "warn", text: state.lang === "zh" ? "资源残缺" : "Partial" };
  if (pt === "source_only_unbuilt" || g.download?.status === "source_only_unbuilt") {
    return { cls: "warn", text: state.lang === "zh" ? "仅源码/待构建" : "Source Only" };
  }
  if (pt === "blocked_antibot" || g.download?.status === "blocked_antibot" || pt === "broken" || g.download?.status === "unreachable") {
    return { cls: "err", text: pt === "blocked_antibot" || g.download?.status === "blocked_antibot" ? (state.lang === "zh" ? "外部受阻" : "Gated") : (state.lang === "zh" ? "不可用" : "Broken") };
  }
  if (g.download?.status?.startsWith("downloaded")) return { cls: "ok", text: "Mirrored" };
  return { cls: "pending", text: "Pending" };
}

function renderFeatured() {
  const games = state.catalog.games;
  const featuredSlugs = state.catalog.featuredSlugs || [];
  const featuredGames = featuredSlugs.map((s) => games.find((g) => g.slug === s)).filter(Boolean);
  if (!featuredGames.length) return;

  const current = featuredGames[state.featuredIdx % featuredGames.length];
  const vid = document.getElementById("featured-video");
  const img = document.getElementById("featured-img");

  if (current.videoUrl) {
    img.classList.add("hidden");
    vid.classList.remove("hidden");
    if (vid.getAttribute("data-src") !== current.videoUrl) {
      vid.src = current.videoUrl;
      vid.poster = current.thumbnailUrl;
      vid.setAttribute("data-src", current.videoUrl);
      vid.play().catch(() => {});
    }
  } else {
    vid.classList.add("hidden");
    img.classList.remove("hidden");
    img.src = current.thumbnailUrl;
  }

  document.getElementById("featured-title").textContent = getGameTitle(current);
  document.getElementById("featured-tagline").textContent = getGameTagline(current);
  document.getElementById("featured-model").textContent = current.modelVersion || "Claude Fable 5.2";
  const playLink = document.getElementById("featured-play-link");
  playLink.href = `/play/${current.slug}`;
  playLink.textContent = state.lang === "zh" ? `试玩 ${getGameTitle(current)}` : `Play ${getGameTitle(current)} now`;

  const dotsEl = document.getElementById("featured-dots");
  dotsEl.innerHTML = "";
  featuredGames.forEach((fg, idx) => {
    const btn = document.createElement("button");
    btn.className = `featured-dot ${idx === state.featuredIdx ? "active" : ""}`;
    btn.title = `Show ${fg.title}`;
    btn.onclick = () => {
      state.featuredIdx = idx;
      renderFeatured();
    };
    dotsEl.appendChild(btn);
  });
}

function renderTabs() {
  const games = state.catalog.games;
  const container = document.getElementById("category-tabs");
  container.innerHTML = "";
  for (const cat of CATEGORIES) {
    let count;
    if (cat.id === "all") count = games.length;
    else if (cat.id === "new") count = games.filter((g) => g.isNew).length;
    else if (cat.id === "video_demos") count = state.catalog.videoDemosCount || 0;
    else count = games.filter((g) => (g.genres || []).includes(cat.id)).length;

    const btn = document.createElement("button");
    btn.className = `tab-btn ${state.category === cat.id ? "active" : ""}`;
    btn.innerHTML = `<span>${state.lang === "zh" ? cat.labelZh : cat.label}</span><span class="tab-count">${count}</span>`;
    btn.onclick = async () => {
      state.category = cat.id;
      if (cat.id === "video_demos" && !state.videoDemos) {
        const res = await fetch("/api/video-demos");
        state.videoDemos = await res.json();
      }
      renderTabs();
      renderGrid();
    };
    container.appendChild(btn);
  }
}

function getFilteredGames() {
  let list = [...state.catalog.games];
  if (state.category === "new") {
    list = list.filter((g) => g.isNew);
  } else if (state.category !== "all" && state.category !== "video_demos") {
    list = list.filter((g) => (g.genres || []).includes(state.category));
  }
  if (state.sourceFilter !== "all") {
    list = list.filter((g) => getSourceKind(g) === state.sourceFilter);
  }
  if (state.mobileOnly) {
    list = list.filter((g) => g.platform === "mobile");
  }
  if (state.promptOnly) {
    list = list.filter((g) => g.hasPrompt);
  }
  if (state.localPlayableOnly) {
    list = list.filter((g) =>
      ["playable", "playable_with_warnings"].includes(g.playtest?.runtimeStatus)
    );
  }
  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter((g) => {
      const hay = [
        g.title,
        g.titleZh,
        g.slug,
        g.tagline,
        g.taglineZh,
        g.authorName,
        g.creatorHandle,
        ...(g.techTags || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  if (state.sort === "newest") {
    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  } else if (state.sort === "score") {
    list.sort((a, b) => (b.reviewSummary?.scores?.overall || 0) - (a.reviewSummary?.scores?.overall || 0));
  } else if (state.sort === "xlikes") {
    list.sort((a, b) => (b.xLikes || b.playCount || 0) - (a.xLikes || a.playCount || 0));
  } else {
    list.sort((a, b) => (b.playCount || 0) - (a.playCount || 0));
  }
  return list;
}

function renderVideoDemosGrid() {
  const items = [...(state.videoDemos?.items || [])];
  const q = state.search.trim().toLowerCase();
  const filtered = q
    ? items.filter((v) => `${v.title} ${v.titleZh} ${v.description} ${v.descriptionZh} ${v.creatorHandle} ${v.theme}`.toLowerCase().includes(q))
    : items;
  filtered.sort((a, b) => (b.xLikes || 0) - (a.xLikes || 0));

  document.getElementById("filtered-count").textContent =
    state.lang === "zh" ? `显示 ${filtered.length} / ${items.length} 条 X 视频演示（仅展示视频，无可交互链接）` : `${filtered.length} / ${items.length} X video demos`;

  document.getElementById("games-grid").innerHTML = filtered
    .map(
      (v) => `
      <a class="game-card" href="${esc(v.tweetUrl || v.fablelistUrl)}" target="_blank" rel="noopener noreferrer">
        <div class="card-thumb">
          <img src="${esc(v.thumbnailUrl)}" alt="${esc(v.title)}" loading="lazy">
          <span class="badge-tl">Video Demo</span>
          <span class="badge-tr">♥ ${formatPlays(v.xLikes)}</span>
          <span class="badge-bl">${esc(v.theme)}</span>
          ${v.isNew ? `<span class="badge-br">New</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <h3 class="card-title">${esc(state.lang === "zh" && v.titleZh ? v.titleZh : v.title)}</h3>
          </div>
          <p class="card-desc">${esc(state.lang === "zh" && v.descriptionZh ? v.descriptionZh : v.description)}</p>
          <div class="card-meta">
            <span>${esc(v.creatorHandle || "")} · ${esc(v.addedDate || "")}</span>
            <span class="status-dot">Watch on X ↗</span>
          </div>
        </div>
      </a>`
    )
    .join("");
}

function renderGrid() {
  if (state.category === "video_demos") {
    return renderVideoDemosGrid();
  }
  const list = getFilteredGames();
  const total = state.catalog.totalGames;
  document.getElementById("filtered-count").textContent =
    state.lang === "zh" ? `显示 ${list.length} / ${total} 款在线作品` : `${list.length} / ${total} live works`;

  const grid = document.getElementById("games-grid");
  grid.innerHTML = list
    .map((g) => {
      const sb = getStatusBadge(g);
      const score = g.reviewSummary?.scores?.overall;
      const sizeText = g.fileSizeKb
        ? formatSize(g.fileSizeKb)
        : g.download?.totalBytes
          ? formatSize(Math.round(g.download.totalBytes / 1024))
          : "—";
      const tags = (g.techTags || []).slice(0, 4);
      const srcKind = getSourceKind(g);
      const srcBadge = srcKind === "both" ? "Dual" : srcKind === "fablelist" ? "FableList" : g.hostingType === "self-hosted" ? "Self-Hosted" : "Mirrored";
      const metricText = g.xLikes != null ? `♥ ${formatPlays(g.xLikes)} X` : `${formatPlays((g.playCount || 0) + (g.localPlays || 0))} plays`;

      return `
      <a class="game-card" href="/play/${esc(g.slug)}">
        <div class="card-thumb">
          <img src="${esc(g.thumbnailUrl)}" alt="${esc(getGameTitle(g))}" loading="lazy">
          ${
            g.hasIteratedBuild
              ? `<span class="badge-tl" style="background:rgba(16,185,129,0.9);color:#02160f;">⚡ ${esc(g.iteratedVersion || "V2")}${g.hasPrompt ? " · Prompt" : ""}</span>`
              : g.hasPrompt
                ? `<span class="badge-tl">Prompt</span>`
                : ""
          }
          <span class="badge-tr">${srcBadge}</span>
          <span class="badge-bl ${g.platform === "mobile" ? "" : "desktop"}">${
            g.platform === "mobile" ? "Mobile" : "Desktop"
          }</span>
          ${g.isNew ? `<span class="badge-br">New</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <h3 class="card-title">${esc(getGameTitle(g))}</h3>
            ${score ? `<span class="score-pill">${Number(score).toFixed(1)}/10</span>` : ""}
          </div>
          <p class="card-desc">${esc(getGameTagline(g))}</p>
          <div class="card-meta">
            <span>${sizeText}${g.buildTimeMinutes ? ` · ${formatBuild(g.buildTimeMinutes)}` : ""} · ${metricText}</span>
            <span class="status-dot"><i class="dot ${sb.cls}"></i>${sb.text}</span>
          </div>
          <div class="tag-row">
            ${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          </div>
        </div>
      </a>`;
    })
    .join("");
}

function renderFaq() {
  const items = state.lang === "zh" && state.catalog.faqZh?.length ? state.catalog.faqZh : state.catalog.faqEn || [];
  const list = document.getElementById("faq-list");
  list.innerHTML = items
    .map(
      (it, idx) => `
    <details class="faq-item" ${idx < 2 ? "open" : ""}>
      <summary>
        <span>${it.question}</span>
        <span class="mono" style="color:var(--color-amber)">+</span>
      </summary>
      <p>${it.answer}</p>
    </details>`
    )
    .join("");
}

function renderStatsAndLang() {
  const c = state.catalog;
  const playable = c.games.filter((g) => ["playable", "playable_with_warnings"].includes(g.playtest?.runtimeStatus)).length;
  const reviewed = c.games.filter((g) => Boolean(g.reviewSummary)).length;
  const mirrored = c.games.filter((g) => g.download?.status?.startsWith("downloaded") || g.download?.status === "partial_assets").length;

  document.getElementById("hero-stats").innerHTML = `
    <span>Live Works: <strong>${c.totalGames}</strong></span>
    <span>Local Playable: <strong>${playable}</strong>/${c.totalGames}</span>
    <span>Mirrored: <strong>${mirrored}</strong>/${c.totalGames}</span>
    <span>Video Demos: <strong>${c.videoDemosCount || 0}</strong></span>
    <span>Reviewed: <strong>${reviewed}</strong>/${c.totalGames}</span>
  `;

  const isZh = state.lang === "zh";
  document.getElementById("lang-toggle").textContent = isZh ? "EN" : "中文";
  document.getElementById("nav-reviews").textContent = isZh ? `评测总览 (${c.totalGames})` : `Reviews (${c.totalGames})`;
  document.getElementById("hero-title").innerHTML = isZh
    ? `<span class="text-glow">Fable 5.2</span> 全域案例集 — 双站融合镜像与深度评测`
    : `<span class="text-glow">Fable 5.2</span> Showcase — Unified Local Replica &amp; Audit`;
  document.getElementById("hero-sub").textContent = isZh
    ? `完整收录 aiarcade.games 与 fablelist.000ooo.ooo 全部 ${c.totalGames} 款可互动作品（含游戏、3D 场景、创意工具与短片）及 ${c.videoDemosCount || 0} 条 X 视频演示，附本地实测与迭代规划。`
    : `Unified local mirror of ${c.totalGames} live interactive works (games, 3D worlds, web tools, animations) plus ${c.videoDemosCount || 0} X video demos from aiarcade.games & fablelist.000ooo.ooo.`;
  document.getElementById("hero-browse-btn").textContent = isZh ? `浏览全部 ${c.totalGames} 款在线作品` : `Browse ${c.totalGames} live works`;
  document.getElementById("hero-reviews-btn").textContent = isZh ? `${c.totalGames} 款作品评测与迭代总览 →` : `${c.totalGames} Reviews & Roadmap →`;
  document.getElementById("all-games-heading").textContent = isZh ? "全部作品集" : "All live works";
  document.getElementById("lbl-mobile").textContent = isZh ? "支持手机端" : "Plays on phones";
  document.getElementById("lbl-prompt").textContent = isZh ? "含参考 Prompt" : "Has Prompt";
  document.getElementById("lbl-local-ok").textContent = isZh ? "仅显示本地可运行" : "Local playable only";
  document.getElementById("faq-heading").textContent = isZh ? "常见问题" : "Frequently asked questions";
}

async function init() {
  const res = await fetch("/api/catalog");
  state.catalog = await res.json();

  renderStatsAndLang();
  renderFeatured();
  renderTabs();
  renderGrid();
  renderFaq();

  document.getElementById("source-select").onchange = (e) => {
    state.sourceFilter = e.target.value;
    renderGrid();
  };

  document.getElementById("chk-mobile").onchange = (e) => {
    state.mobileOnly = e.target.checked;
    renderGrid();
  };
  document.getElementById("chk-prompt").onchange = (e) => {
    state.promptOnly = e.target.checked;
    renderGrid();
  };
  document.getElementById("chk-local-ok").onchange = (e) => {
    state.localPlayableOnly = e.target.checked;
    renderGrid();
  };
  document.getElementById("search-input").oninput = (e) => {
    state.search = e.target.value;
    renderGrid();
  };
  document.getElementById("sort-select").onchange = (e) => {
    state.sort = e.target.value;
    renderGrid();
  };
  document.getElementById("lang-toggle").onclick = () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    localStorage.setItem("fable52_lang", state.lang);
    renderStatsAndLang();
    renderFeatured();
    renderTabs();
    renderGrid();
    renderFaq();
  };
}

init().catch((err) => {
  console.error("Failed to initialize arcade:", err);
});
