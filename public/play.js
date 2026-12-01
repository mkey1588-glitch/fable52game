const slug = decodeURIComponent(location.pathname.replace(/^\/play\//, "").replace(/\/+$/, ""));

let data = null;
let loadedSourcePath = null;

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function setActiveTab(tabId) {
  document.querySelectorAll(".play-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  ["play", "made", "source", "review"].forEach((t) => {
    document.getElementById(`tab-${t}`).classList.toggle("hidden", t !== tabId);
  });
  if (tabId === "source" && !loadedSourcePath) {
    loadSourceFiles();
  }
}

async function loadSourceFiles() {
  const select = document.getElementById("source-file-select");
  const pre = document.getElementById("source-code-pre");
  const meta = document.getElementById("source-file-meta");

  const res = await fetch(`/api/source/${encodeURIComponent(slug)}`);
  const json = await res.json();
  const files = json.files || [];
  if (!files.length) {
    select.innerHTML = "<option>No local files</option>";
    pre.textContent = "// No local files were mirrored for this game (external URL may have been unreachable or blocked).";
    return;
  }

  select.innerHTML = files
    .map((f) => `<option value="${esc(f.path)}">${esc(f.path)} (${(f.bytes / 1024).toFixed(1)} KB)</option>`)
    .join("");

  const loadFile = async (relPath) => {
    loadedSourcePath = relPath;
    pre.textContent = "Loading...";
    const r = await fetch(`/api/source/${encodeURIComponent(slug)}/file?path=${encodeURIComponent(relPath)}`);
    const txt = await r.text();
    const lines = txt.split("\n").length;
    meta.textContent = `${lines.toLocaleString()} lines`;
    // Truncate extremely large minified viewer render to keep browser snappy
    if (txt.length > 400000) {
      pre.textContent =
        txt.slice(0, 400000) +
        `\n\n/* ... truncated preview at 400 KB (total ${(txt.length / 1024).toFixed(0)} KB). Click "Download Selected" for complete file. */`;
    } else {
      pre.textContent = txt;
    }
    const dl = document.getElementById("btn-download-raw");
    dl.href = `/games/${encodeURIComponent(slug)}/${relPath}`;
    dl.download = relPath.split("/").pop();
  };

  select.onchange = () => loadFile(select.value);
  await loadFile(files[0].path);
}

function renderReviewTab() {
  const container = document.getElementById("review-container");
  const { game, manifest, playtest, staticAnalysis, review } = data;

  const shots = playtest?.screenshots || [];
  const shotsHtml = shots.length
    ? `<div class="screenshots-grid">
        ${shots
          .map(
            (s, i) => `
          <div class="shot-card">
            <img src="/playtest_screenshots/${encodeURIComponent(slug)}/${esc(s)}" alt="${esc(slug)} screenshot ${i + 1}">
            <div class="shot-cap">${esc(s)} ${i === 0 ? "(初始加载画面)" : "(键鼠交互试玩后)"}</div>
          </div>`
          )
          .join("")}
      </div>`
    : `<p class="mono" style="color:var(--color-mute);">暂无本地试玩截图。</p>`;

  const ptHtml = playtest
    ? `<div style="margin-top:1.25rem;">
        <h3 style="margin:0 0 0.5rem;">自动化无头浏览器试玩遥测</h3>
        <div class="meta-pills">
          <span class="pill-amber">状态: ${esc(playtest.runtimeStatus)}</span>
          <span class="pill-mute">FPS: ${playtest.fps ?? "—"}</span>
          <span class="pill-mute">像素变化: ${playtest.pixelDiffPct != null ? playtest.pixelDiffPct.toFixed(1) + "%" : "—"}</span>
          <span class="pill-mute">Console Error: ${playtest.consoleErrors?.length || 0}</span>
          <span class="pill-mute">Page Error: ${playtest.pageErrors?.length || 0}</span>
          <span class="pill-mute">Local 404: ${playtest.local404s?.length || 0}</span>
        </div>
        ${shotsHtml}
      </div>`
    : "";

  const saHtml = staticAnalysis
    ? `<div style="margin-top:1.25rem;">
        <h3 style="margin:0 0 0.5rem;">静态代码特征提取</h3>
        <div class="meta-pills">
          ${(staticAnalysis.engines || []).map((e) => `<span class="pill-amber">${esc(e)}</span>`).join("")}
          <span class="pill-mute">文件数: ${manifest?.fileCount || 0}</span>
          <span class="pill-mute">总行数: ${(staticAnalysis.totalLines || 0).toLocaleString()}</span>
          <span class="pill-mute">Web Audio: ${staticAnalysis.hasAudioApi ? "Yes" : "No"}</span>
          <span class="pill-mute">触控适配: ${staticAnalysis.hasTouchSupport ? "Yes" : "No"}</span>
          <span class="pill-mute">deltaTime 钳制: ${staticAnalysis.hasDeltaClamp ? "Yes" : "No"}</span>
          <span class="pill-mute">dispose 清理: ${staticAnalysis.disposeCount || 0}</span>
        </div>
      </div>`
    : "";

  if (!review) {
    container.innerHTML = `
      <h2 style="margin-top:0;">代码评审与试玩报告</h2>
      <p style="color:var(--color-mute);">完整人工/AI 深度代码评审与迭代建议正在生成或尚未编译。</p>
      ${ptHtml}
      ${saHtml}
    `;
    return;
  }

  const sc = review.scores || {};
  const scoreItems = [
    ["综合评分 Overall", sc.overall],
    ["核心玩法 Gameplay", sc.gameplay],
    ["视听表现 Visuals & Audio", sc.visualsAudio],
    ["手感打磨 Polish & Feel", sc.polishFeel],
    ["代码质量 Code Quality", sc.codeQuality],
  ];

  container.innerHTML = `
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
      <h2 style="margin:0;">深度代码评审、试玩评测与迭代建议</h2>
      <span class="pill-amber">技术栈: ${(review.techStack || []).map(esc).join(" · ")}</span>
    </div>
    <p style="margin:0.65rem 0 0;font-size:1.02rem;color:var(--color-ink);">${esc(review.oneLineVerdict)}</p>

    <div class="score-grid">
      ${scoreItems
        .map(
          ([label, val]) => `
        <div class="score-box">
          <div class="mono" style="font-size:0.72rem;color:var(--color-mute);">${label}</div>
          <div class="score-val">${val ?? "—"} <span style="font-size:0.85rem;color:var(--color-mute)">/ 10</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, (Number(val) || 0) * 10)}%"></div></div>
        </div>`
        )
        .join("")}
    </div>

    <div class="prose-block">
      <h3>1. 架构剖析与代码评审</h3>
      <p>${esc(review.codeReview?.architecture)}</p>
      <p><strong>代码亮点：</strong></p>
      <ul>${(review.codeReview?.strengths || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <p><strong>缺陷与工程风险：</strong></p>
      <ul>${(review.codeReview?.issues || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>

      <h3>2. 试玩评测与实测体验</h3>
      <p><strong>运行与性能：</strong>${esc(review.playtest?.runtimeSummary)}</p>
      <p><strong>画面与 HUD：</strong>${esc(review.playtest?.visualAndHud)}</p>
      <p><strong>玩法循环与手感：</strong>${esc(review.playtest?.gameplayAndFeel)}</p>

      <h3>3. 后续迭代方向（P0 / P1 / P2）</h3>
      <p><strong>P0 短期修复与手感打磨：</strong></p>
      <ul>${(review.iterationRoadmap?.shortTermP0 || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <p><strong>P1 中期玩法深度与内容扩展：</strong></p>
      <ul>${(review.iterationRoadmap?.midTermP1 || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <p><strong>P2 长期架构升级与演进方向：</strong></p>
      <ul>${(review.iterationRoadmap?.longTermP2 || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    </div>
    ${ptHtml}
    ${saHtml}
  `;
}

let activeBuildUrl = `/games/${encodeURIComponent(slug)}/`;

function launchGame(customUrl) {
  const iframe = document.getElementById("game-iframe");
  const overlay = document.getElementById("launch-overlay");
  overlay.classList.add("hidden");
  iframe.classList.remove("hidden");
  if (typeof customUrl === "string" && customUrl) {
    activeBuildUrl = customUrl;
  } else {
    activeBuildUrl = `/games/${encodeURIComponent(slug)}/`;
  }
  iframe.src = activeBuildUrl;
  fetch(`/api/play/${encodeURIComponent(slug)}`, { method: "POST" }).catch(() => {});
}

async function init() {
  const res = await fetch(`/api/game/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    document.getElementById("loading").textContent = `Game not found: ${slug}`;
    return;
  }
  data = await res.json();
  const { game, manifest, nextGameSlug } = data;

  document.title = `${game.title} — fable52.games Local Mirror`;
  document.getElementById("g-model").textContent = game.modelVersion || "Claude Fable 5.2";
  document.getElementById("g-title").textContent = game.titleZh && game.title !== game.titleZh ? `${game.title} / ${game.titleZh}` : game.title;
  document.getElementById("g-tagline").textContent = game.tagline || "";

  const pills = [];
  if (game.hasIteratedBuild) pills.push(`<span class="pill-amber" style="background:rgba(16,185,129,0.2);border-color:rgba(16,185,129,0.5);color:#6ee7b7;">⚡ Iterated ${esc(game.iteratedVersion || "V2")}</span>`);
  if (game.xLikes != null) pills.push(`<span class="pill-amber">♥ ${game.xLikes.toLocaleString()} X Likes</span>`);
  if (game.sources?.length) pills.push(`<span class="pill-mute">${esc(game.sources.join(" + "))}</span>`);
  if (game.fablelistSection) pills.push(`<span class="pill-mute">${esc(game.fablelistSection)}</span>`);
  if (game.buildTimeMinutes) pills.push(`<span class="pill-amber">${game.buildTimeMinutes >= 60 ? Math.round(game.buildTimeMinutes / 60) + "h" : game.buildTimeMinutes + "m"} build</span>`);
  if (manifest?.totalBytes) pills.push(`<span class="pill-amber">${(manifest.totalBytes / 1024).toFixed(0)} KB local (${manifest.fileCount} files)</span>`);
  if (game.apiCost) pills.push(`<span class="pill-amber">${esc(game.apiCost)} API cost</span>`);
  pills.push(`<span class="pill-mute">${(game.playCount || 0) + (game.localPlays || 0)} plays</span>`);
  if (game.license) pills.push(`<span class="pill-mute">${esc(game.license)}</span>`);
  if (game.sourceRepoUrl) pills.push(`<a class="pill-mute" href="${esc(game.sourceRepoUrl)}" target="_blank" rel="noopener noreferrer">Source Repo ↗</a>`);
  if (game.tweetUrl) pills.push(`<a class="pill-mute" href="${esc(game.tweetUrl)}" target="_blank" rel="noopener noreferrer">Post on X ↗</a>`);
  for (const tag of game.techTags || []) pills.push(`<span class="pill-mute">${esc(tag)}</span>`);
  document.getElementById("g-meta").innerHTML = pills.join("");

  // Launch overlay
  const overlay = document.getElementById("launch-overlay");
  overlay.style.backgroundImage = `url(${game.thumbnailUrl})`;
  document.getElementById("overlay-title").textContent = game.title;
  document.getElementById("overlay-controls").textContent = game.controlsGuide || game.tagline || "";
  const isAvailable = manifest && manifest.entryFile;
  const launchBtn = document.getElementById("btn-launch");
  if (!isAvailable) {
    launchBtn.textContent = "Local Mirror Unavailable (External Site Unreachable / Blocked)";
    launchBtn.disabled = true;
    launchBtn.style.opacity = "0.55";
  }
  document.getElementById("overlay-note").textContent =
    manifest?.notes || "Runs locally from mirrored files in an isolated iframe.";

  // Action bar
  document.getElementById("btn-launch").onclick = () => launchGame(`/games/${encodeURIComponent(slug)}/`);
  if (game.hasIteratedBuild && game.iteratedUrl) {
    const vLabel = game.iteratedVersion || "V2";
    const launchV2 = document.getElementById("btn-launch-v2");
    const playV2 = document.getElementById("btn-play-v2");
    const standaloneV2 = document.getElementById("btn-standalone-v2");
    if (launchV2) {
      launchV2.textContent = `Launch Iterated ${vLabel} ⚡`;
      launchV2.classList.remove("hidden");
      launchV2.onclick = () => launchGame(game.iteratedUrl);
    }
    if (playV2) {
      playV2.textContent = `Play Iterated ${vLabel} ⚡`;
      playV2.classList.remove("hidden");
      playV2.onclick = () => launchGame(game.iteratedUrl);
    }
    if (standaloneV2) {
      standaloneV2.textContent = `Open ${vLabel} Standalone`;
      standaloneV2.href = game.iteratedUrl;
      standaloneV2.classList.remove("hidden");
    }
  }
  document.getElementById("btn-restart").onclick = () => {
    const iframe = document.getElementById("game-iframe");
    if (iframe.classList.contains("hidden")) launchGame(game.hasIteratedBuild && game.iteratedUrl ? game.iteratedUrl : `/games/${encodeURIComponent(slug)}/`);
    else iframe.src = `${activeBuildUrl}?t=${Date.now()}`;
  };
  document.getElementById("btn-fullscreen").onclick = () => {
    const frame = document.getElementById("viewport-frame");
    frame.requestFullscreen?.();
  };
  document.getElementById("btn-download-html").href = `/api/sandbox/${encodeURIComponent(slug)}?download=1`;
  document.getElementById("btn-standalone").href = `/games/${encodeURIComponent(slug)}/`;
  if (game.externalUrl) {
    const orig = document.getElementById("btn-open-original");
    orig.classList.remove("hidden");
    orig.href = game.externalUrl;
  }
  document.getElementById("like-count").textContent = String((game.likes || 0) + (game.localLikes || 0));
  document.getElementById("btn-like").onclick = async () => {
    const r = await fetch(`/api/like/${encodeURIComponent(slug)}`, { method: "POST" });
    const j = await r.json();
    document.getElementById("like-count").textContent = String((game.likes || 0) + (j.localLikes || 0));
  };
  document.getElementById("btn-next-game").href = `/play/${encodeURIComponent(nextGameSlug || game.nextSlug || slug)}`;
  document.getElementById("author-credit").innerHTML = game.authorName
    ? `Created by ${game.authorUrl ? `<a href="${esc(game.authorUrl)}" target="_blank" style="color:var(--color-amber)">${esc(game.authorName)}</a>` : esc(game.authorName)}`
    : "";

  // About & Guide
  document.getElementById("about-section").innerHTML = game.aboutHtml
    ? `<h3>About ${esc(game.title)}</h3>${game.aboutHtml}`
    : `<h3>About ${esc(game.title)}</h3><p>${esc(game.tagline)}</p>`;
  if (game.guideHtml) {
    const gs = document.getElementById("guide-section");
    gs.classList.remove("hidden");
    gs.innerHTML = `<h3>Guide &amp; Controls</h3>${game.guideHtml}`;
  }

  // How It's Made tab
  document.getElementById("prompt-header").textContent = `prompt.md · ${game.modelVersion || "Claude Fable 5.2"}`;
  document.getElementById("prompt-body").textContent =
    game.promptText || "The original author did not publish the prompt for this game on aiarcade.games.";
  document.getElementById("btn-copy-prompt").onclick = () => {
    if (game.promptText) navigator.clipboard?.writeText(game.promptText);
  };
  document.getElementById("faq-section").innerHTML = (game.faqItems || []).length
    ? `<h3>FAQ</h3>` + game.faqItems.map((f) => `<p><strong>${esc(f.question)}</strong><br>${esc(f.answer)}</p>`).join("")
    : `<p class="mono" style="color:var(--color-mute);">No FAQ entries recorded.</p>`;

  renderReviewTab();

  document.querySelectorAll(".play-tab").forEach((btn) => {
    btn.onclick = () => setActiveTab(btn.dataset.tab);
  });

  if (location.hash === "#review") setActiveTab("review");
  else if (location.hash === "#source") setActiveTab("source");

  document.getElementById("loading").classList.add("hidden");
  document.getElementById("content").classList.remove("hidden");
}

init().catch((err) => {
  document.getElementById("loading").textContent = `Error loading game: ${err.message}`;
});
