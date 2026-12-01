import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();

const CATEGORY_ORDER = [
  { id: "shooter", label: "Shooter (射击)" },
  { id: "action", label: "Action & Adventure (动作冒险)" },
  { id: "racing", label: "Racing & Flying (竞速飞行)" },
  { id: "strategy", label: "Strategy & Sim (策略模拟)" },
  { id: "puzzle", label: "Puzzle & Casual (益智休闲)" },
  { id: "explore", label: "Explore & Sandbox (探索沙盒)" },
  { id: "world3d", label: "3D Worlds & Scenes (3D场景与漫游)" },
  { id: "tools", label: "Web Pages & Tools (创意工具网页)" },
  { id: "animation", label: "Animation & Film (程序化动画短片)" },
];

function mdEsc(s) {
  return String(s ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function getSourceKind(g) {
  const s = g.sources || ["aiarcade"];
  if (s.includes("aiarcade") && s.includes("fablelist")) return "both";
  if (s.includes("fablelist")) return "fablelist";
  return "aiarcade";
}

function authorKey(g) {
  return String(g.creatorHandle || g.authorName || g.slug)
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9\u4e00-\u9fa5]/g, "");
}

function primaryCategory(g) {
  if (g.track === "world3d") return "world3d";
  if (g.track === "tool_web") return "tools";
  if (g.track === "animation") return "animation";
  return (g.genres || ["action"])[0];
}

function computeCandidateMetrics(g, m, p, s, r, v3Set) {
  const sc = r.scores;
  const modScore = s.isMinified ? 4.2 : s.totalLines >= 350 ? 9.4 : 8.2;
  const xLikes = Number(g.xLikes || 0);
  const xSignal = xLikes > 0 ? Math.min(10, 4.5 + Math.log10(xLikes + 1) * 1.35) : sc.overall;
  const errCount = (p.consoleErrors?.length || 0) + (p.pageErrors?.length || 0);
  const l404Count = p.local404s?.length || 0;
  const warnPenalty = errCount > 0 ? 0.65 : l404Count > 0 ? 0.3 : 0;

  // Iteration headroom: great foundation + clear next-tier feature potential
  const headroomBoost =
    !s.hasFixedTimestep && g.track === "game" ? 0.15 : 0 +
    (!s.hasTouchSupport && g.track === "game" ? 0.1 : 0);

  const composite =
    0.3 * sc.gameplay +
    0.2 * sc.visualsAudio +
    0.15 * sc.polishFeel +
    0.2 * ((sc.codeQuality + modScore) / 2) +
    0.15 * Math.max(xSignal, sc.overall) +
    headroomBoost -
    warnPenalty;

  return {
    slug: g.slug,
    title: g.title,
    titleZh: g.titleZh || g.title,
    sourceKind: getSourceKind(g),
    round1Iterated: v3Set.has(g.slug),
    track: g.track || "game",
    primaryCat: primaryCategory(g),
    genres: g.genres || [],
    author: g.creatorHandle || g.authorName || "—",
    authorKey: authorKey(g),
    xLikes,
    playCount: g.playCount || 0,
    externalUrl: g.externalUrl || null,
    sourceRepoUrl: g.sourceRepoUrl || null,
    fablelistUrl: g.fablelistUrl || null,
    runtimeStatus: p.runtimeStatus,
    fps: p.fps || 0,
    pixelDiffPct: p.pixelDiffPct ?? 0,
    errCount,
    l404Count,
    fileCount: s.fileCount || 0,
    totalBytes: s.totalBytes || 0,
    totalLines: s.totalLines || 0,
    isMinified: Boolean(s.isMinified),
    engines: s.engines || [],
    hasAudioApi: Boolean(s.hasAudioApi),
    hasTouchSupport: Boolean(s.hasTouchSupport),
    hasFixedTimestep: Boolean(s.hasFixedTimestep),
    hasDprClamp: Boolean(s.hasDprClamp),
    hasVisibilityPause: Boolean(s.hasVisibilityPause),
    scores: sc,
    composite: Number(composite.toFixed(3)),
    oneLineVerdict: r.oneLineVerdict,
    codeReview: r.codeReview,
    playtest: r.playtest,
    iterationRoadmap: r.iterationRoadmap,
    screenshots: p.screenshots || [],
  };
}

function selectDiverseTop20(pool, excludeRound1 = false) {
  const filtered = pool.filter((c) => {
    if (excludeRound1 && c.round1Iterated) return false;
    if (c.isMinified) return false; // Exclude opaque minified bundles from modifiable Top 20
    if (c.errCount > 0 || c.l404Count > 0) return false; // Strictly clean local runs
    return true;
  });

  const sorted = [...filtered].sort((a, b) => b.composite - a.composite || b.xLikes - a.xLikes);

  // Target balanced diversity across all 9 tracks/categories
  const minQuotas = {
    shooter: 2,
    action: 3,
    racing: 2,
    strategy: 2,
    puzzle: 2,
    explore: 2,
    world3d: 2,
    tools: 2,
    animation: 1,
  };
  const maxQuotas = {
    shooter: 3,
    action: 4,
    racing: 3,
    strategy: 3,
    puzzle: 3,
    explore: 3,
    world3d: 3,
    tools: 3,
    animation: 2,
  };

  const selected = [];
  const usedSlugs = new Set();
  const catCounts = {};
  const authorCounts = {};

  function canTake(cand, ignoreMin = false) {
    if (usedSlugs.has(cand.slug)) return false;
    const cat = cand.primaryCat;
    if ((catCounts[cat] || 0) >= (maxQuotas[cat] || 3)) return false;
    if ((authorCounts[cand.authorKey] || 0) >= 2) return false;
    // Cap Round-1 V3 repeats at most 3 in unified Top 20 so fresh additions shine
    if (!excludeRound1 && cand.round1Iterated && selected.filter((x) => x.round1Iterated).length >= 3) return false;
    return true;
  }

  function addCand(cand) {
    selected.push(cand);
    usedSlugs.add(cand.slug);
    catCounts[cand.primaryCat] = (catCounts[cand.primaryCat] || 0) + 1;
    authorCounts[cand.authorKey] = (authorCounts[cand.authorKey] || 0) + 1;
  }

  // Pass 1: satisfy minimum diversity quotas per category
  for (const [cat, minQ] of Object.entries(minQuotas)) {
    for (const c of sorted) {
      if ((catCounts[cat] || 0) >= minQ) break;
      if (c.primaryCat === cat && canTake(c)) addCand(c);
    }
  }

  // Pass 2: fill remaining slots up to 20 by highest composite iteration score within maxQuotas
  for (const c of sorted) {
    if (selected.length >= 20) break;
    if (canTake(c, true)) addCand(c);
  }

  selected.sort((a, b) => b.composite - a.composite || b.xLikes - a.xLikes);
  return { selected, unusedSorted: sorted.filter((c) => !usedSlugs.has(c.slug)) };
}

async function main() {
  const catalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  const v1Cat = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.v1-112.backup.json"), "utf8"));
  const mergeRep = JSON.parse(await fsp.readFile(path.join(ROOT, "data/fablelist-merge-report.json"), "utf8"));
  const manifest = JSON.parse(await fsp.readFile(path.join(ROOT, "data/download-manifest.json"), "utf8"));
  const pt = JSON.parse(await fsp.readFile(path.join(ROOT, "data/playtest-results.json"), "utf8"));
  const sa = JSON.parse(await fsp.readFile(path.join(ROOT, "data/static-analysis.json"), "utf8"));
  const rev = JSON.parse(await fsp.readFile(path.join(ROOT, "data/reviews.json"), "utf8"));
  const vdemos = JSON.parse(await fsp.readFile(path.join(ROOT, "data/video-demos.json"), "utf8"));

  const mMap = new Map(manifest.entries.map((e) => [e.slug, e]));
  const ptMap = new Map(pt.results.map((p) => [p.slug, p]));
  const saMap = new Map(sa.entries.map((a) => [a.slug, a]));
  const rMap = new Map(rev.reviews.map((r) => [r.slug, r]));
  const iterDir = path.join(ROOT, "iterations");
  const v3Set = new Set(
    fs.existsSync(iterDir)
      ? fs.readdirSync(iterDir).filter((d) => d.endsWith("-v2")).map((d) => d.replace(/-v2$/, ""))
      : []
  );

  const candidates = [];
  for (const g of catalog.games) {
    const m = mMap.get(g.slug), p = ptMap.get(g.slug), s = saMap.get(g.slug), r = rMap.get(g.slug);
    if (!m || !p || !s || !r) continue;
    const okRun = ["playable", "playable_with_warnings"].includes(p.runtimeStatus) && !p.isBlank;
    if (!okRun || s.fileCount === 0) continue;
    candidates.push(computeCandidateMetrics(g, m, p, s, r, v3Set));
  }

  const { selected: top20 } = selectDiverseTop20(candidates, false);
  const { selected: freshTop20, unusedSorted: freshUnused } = selectDiverseTop20(candidates, true);
  const top20Slugs = new Set(top20.map((x) => x.slug));
  const freshBench = [...freshTop20.filter((x) => !top20Slugs.has(x.slug)), ...freshUnused.filter((x) => !top20Slugs.has(x.slug))].slice(0, 10);

  // Compute site comparison stats
  const siteStats = {};
  for (const kind of ["aiarcade", "both", "fablelist"]) {
    const sub = catalog.games.filter((g) => getSourceKind(g) === kind);
    const subPt = sub.map((g) => ptMap.get(g.slug));
    const runnable = subPt.filter((p) => ["playable", "playable_with_warnings"].includes(p?.runtimeStatus) && !p?.isBlank);
    const cleanPlayable = subPt.filter((p) => p?.runtimeStatus === "playable");
    const blocked = subPt.filter((p) => p?.runtimeStatus === "blocked_antibot");
    const unbuilt = subPt.filter((p) => p?.runtimeStatus === "source_only_unbuilt");
    const revs = sub.map((g) => rMap.get(g.slug)).filter(Boolean);
    const runRevs = runnable.map((p) => rMap.get(p.slug)).filter(Boolean);
    const readable = sub.filter((g) => (saMap.get(g.slug)?.fileCount || 0) > 0 && !saMap.get(g.slug)?.isMinified);

    const avg = (arr, fn) => (arr.length ? (arr.reduce((a, b) => a + fn(b), 0) / arr.length).toFixed(2) : "—");
    siteStats[kind] = {
      total: sub.length,
      runnable: runnable.length,
      cleanPlayable: cleanPlayable.length,
      blocked: blocked.length,
      unbuilt: unbuilt.length,
      readableCode: readable.length,
      avgOverallAll: avg(revs, (x) => x.scores.overall),
      avgOverallRunnable: avg(runRevs, (x) => x.scores.overall),
      avgGameplayRunnable: avg(runRevs, (x) => x.scores.gameplay),
      avgCodeRunnable: avg(runRevs, (x) => x.scores.codeQuality),
    };
  }

  // Category matrix across all 9 categories
  const catMatrix = CATEGORY_ORDER.map((cat) => {
    const sub = catalog.games.filter((g) => (g.genres || []).includes(cat.id));
    const v1Sub = v1Cat.games.filter((g) => (g.genres || []).includes(cat.id));
    const subPt = sub.map((g) => ptMap.get(g.slug));
    const runnable = subPt.filter((p) => ["playable", "playable_with_warnings"].includes(p?.runtimeStatus) && !p?.isBlank);
    const runRevs = runnable.map((p) => rMap.get(p.slug)).filter(Boolean);
    const revs = sub.map((g) => rMap.get(g.slug)).filter(Boolean);
    const topItem = [...runnable]
      .map((p) => ({ slug: p.slug, r: rMap.get(p.slug), g: catalog.games.find((x) => x.slug === p.slug) }))
      .sort((a, b) => (b.r?.scores?.overall || 0) - (a.r?.scores?.overall || 0) || (b.g?.xLikes || 0) - (a.g?.xLikes || 0))[0];

    const avg = (arr, fn) => (arr.length ? (arr.reduce((a, b) => a + fn(b), 0) / arr.length).toFixed(2) : "—");
    return {
      id: cat.id,
      label: cat.label,
      v1Count: v1Sub.length,
      unifiedCount: sub.length,
      netNewCount: sub.length - v1Sub.length,
      runnableCount: runnable.length,
      avgOverallRunnable: avg(runRevs, (x) => x.scores.overall),
      avgCodeRunnable: avg(runRevs, (x) => x.scores.codeQuality),
      avgOverallAll: avg(revs, (x) => x.scores.overall),
      standout: topItem ? `${topItem.g.title} (${topItem.r.scores.overall}/10)` : "—",
    };
  });

  // Top 12 un-released Video Demos worth cloning
  const topVideoDemos = [...vdemos.items]
    .filter((v) => !v.linkedLiveSlug)
    .sort((a, b) => (b.xLikes || 0) - (a.xLikes || 0))
    .slice(0, 12);

  // Save top20 JSON
  const outJson = {
    generatedAt: new Date().toISOString(),
    unifiedCatalogCount: catalog.totalGames,
    videoDemosCount: vdemos.total,
    eligibleCleanCandidates: candidates.filter((c) => !c.isMinified && c.errCount === 0 && c.l404Count === 0).length,
    siteStats,
    catMatrix,
    top20: top20.map((x, idx) => ({ rank: idx + 1, ...x })),
    freshRunnerUpBench: freshBench,
    topVideoDemos,
  };
  await fsp.writeFile(path.join(ROOT, "data/top20-selection.json"), JSON.stringify(outJson, null, 2));

  // Build Markdown report
  const md = [];
  md.push("# Fable 5.2 全域案例集扩展对比与 Top 20 迭代重选报告");
  md.push("");
  md.push(
    `> 生成时间：${outJson.generatedAt} | 数据底座：**${catalog.totalGames} 款可互动在线作品 + ${vdemos.total} 条 X 视频演示 = ${catalog.totalGames + vdemos.total} 条全景索引** | 源文件归档：` +
      `[catalog.json](file://${path.join(ROOT, "data/catalog.json")}) · [ALL_GAMES_REVIEW.md](file://${path.join(ROOT, "reviews/ALL_GAMES_REVIEW.md")})`
  );
  md.push("");
  md.push("## 一、双站融合与全景横向对比（aiarcade.games vs fablelist.000ooo.ooo）");
  md.push("");
  md.push("### 1. 收录重合度与增量规模");
  md.push("");
  md.push("| 数据集维度 | 原库 (`aiarcade.games`) | 增量库 (`fablelist.000ooo.ooo`) | 融合后全集 |");
  md.push("|---|---:|---:|---:|");
  md.push(`| **可互动在线作品** | ${mergeRep.aiarcadeOriginalCount} | ${mergeRep.fablelistLiveTotal}（重合 **5**，净增 **${mergeRep.netNewLiveAdded}**） | **${catalog.totalGames}** |`);
  md.push(`| ↳ 游戏类 (\`Games\`) | 112（含少数沙盒/漫游） | 126（重合 4，净增 ${mergeRep.netNewBySection.games}） | **234** |`);
  md.push(`| ↳ 3D 场景与漫游 (\`3D Worlds\`) | — | 57（重合 1 \`papertrails\`，净增 ${mergeRep.netNewBySection.world3d}） | **56** |`);
  md.push(`| ↳ 创意工具与交互网页 (\`Web & Tools\`) | — | 61（净增 ${mergeRep.netNewBySection.tools}） | **61** |`);
  md.push(`| ↳ 程序化动画与短片 (\`Animation\`) | — | 21（净增 ${mergeRep.netNewBySection.animation}） | **21** |`);
  md.push(`| **纯视频演示 (\`Video Demos\`)** | 0 | 160（仅 X 视频，无可交互链接） | **${vdemos.total}** |`);
  md.push(`| **总计追踪案例** | **112** | **425** | **${catalog.totalGames + vdemos.total}** |`);
  md.push("");
  md.push(`> **双站重合的 5 款核心跨站作品**：\`saltline-fable-5-2-fps\`（♥15,089）、\`papertrails\`（♥2,424）、\`wusuo-shanmen\` / 雾锁山门（♥1,193）、\`sublevel-07-fps-repro\`（♥158）、\`maple-run\`（♥14）。两站生态高度互补：` +
    `\`aiarcade.games\` 深耕**开源独立游戏与华语/日语开发者社区**（96/112 带 GitHub 源码仓库，偏重玩法系统深度），而 \`fablelist.000ooo.ooo\` 聚合 **X (Twitter) 英文技术/创意病毒式传播矩阵**（涵盖心脏模拟、DSP 合成器、WebGPU 星球、Kuwahara 手绘短片及海量 3D 物理实验室）。`);
  md.push("");
  md.push("### 2. 工程开放性、本地可运行率与质量对比");
  md.push("");
  md.push("| 来源分组 | 作品数 | 本地可运行 (`playable`+警告) | 纯净无错 (`playable`) | 源码非混淆可直接二开 | 外部反爬/登录门控 | 仅源码待构建 | 全集均分 / 可运行均分 |");
  md.push("|---|---:|---:|---:|---:|---:|---:|---:|");
  for (const [k, label] of [
    ["aiarcade", "原库独有 (`aiarcade`)"],
    ["both", "双站重合 (`both`)"],
    ["fablelist", "FableList 净增 (`fablelist`)"],
  ]) {
    const st = siteStats[k];
    md.push(
      `| ${label} | ${st.total} | ${st.runnable} (${((st.runnable / st.total) * 100).toFixed(1)}%) | ${st.cleanPlayable} | ${st.readableCode} | ${st.blocked} | ${st.unbuilt} | ${st.avgOverallAll} / **${st.avgOverallRunnable}** |`
    );
  }
  md.push("");
  md.push("**核心对比洞察：**");
  md.push("1. **托管开放度决定“可迭代寿命”**：FableList 新增 260 款在线作品中，有 **31 款指向 `claude.ai/artifact/...`**（受 Cloudflare 与登录壳限制，离线无法镜像运行），另有 **10+ 款托管于 SaaS 平台**（`patch.gg`、`spawn.co`、`usecrayon.ai` 等），离开原站动态服务后缺少运行时模块导致仅得 2.5–4.0 分。相反，**单文件 HTML 或开源 GitHub Pages 作品**（如 `one-heartbeat`、`lanternfall`、`uno-com-escada`、`go-for-launch`、`cinderwatch`）零外链即可 60+ FPS 满血运行，工程价值遥遥领先。");
  md.push("2. **X 点赞热度 vs 工程代码质量的“背离现象”**：社区传播最爆款（如 `starry-nightrider` ♥17,957、`oil-paint` ♥8,017、`crosstown` ♥7,510）往往胜在**首帧美术吸睛或网红平台宣发**；而一批低点赞却用纯原生 WebGL2/WebGPU 手搓的冷门作品（如 `one-heartbeat` ♥153、`go-for-launch` ♥5、`infall` ♥4、`pine-hollow` ♥30）在源码可读性、物理/生理准确性与无错运行上反而达到 9.0–9.5 级天花板。");
  md.push("3. **多赛道破圈拓展迭代空间**：新增 `3D Worlds`（56）、`Web & Tools`（61）与 `Animation`（21）三大非传统游戏赛道后，Fable 5.2 的优势边界从“小游戏”扩展到**医疗/物理教学仿真、WebAudio DSP 音乐工作站与程序化动画短片**。");
  md.push("");
  md.push("### 3. 统一 9 大分类矩阵对比（372 款在线作品）");
  md.push("");
  md.push("| 分类赛道 | V1 原库数 | 统一后总数 (净增) | 本地可运行数 | 可运行均分 (总/代码) | 代表性高分标杆 |");
  md.push("|---|---:|---:|---:|---:|---|");
  for (const c of catMatrix) {
    md.push(
      `| ${c.label} | ${c.v1Count} | **${c.unifiedCount}** (+${c.netNewCount}) | ${c.runnableCount} | **${c.avgOverallRunnable}** / ${c.avgCodeRunnable} | ${mdEsc(c.standout)} |`
    );
  }
  md.push("");
  md.push("### 4. 160 条纯视频演示 (`Video Demos`) 生态速览与最值得立项复刻的概念");
  md.push("");
  md.push(
    `- **主题分布**：${Object.entries(vdemos.byTheme)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `\`${k}\`: ${v}`)
      .join(" · ")}（完整数据见 [data/video-demos.json](file://${path.join(ROOT, "data/video-demos.json")})）。`
  );
  md.push("");
  md.push("| # | 概念名称 | 主题 | 创作者 | X 点赞 | 一句话创意亮点 |");
  md.push("|---:|---|---|---|---:|---|");
  topVideoDemos.forEach((v, i) => {
    md.push(
      `| ${i + 1} | ${mdEsc(v.titleZh || v.title)} | \`${v.theme}\` | ${mdEsc(v.creatorHandle)} | ♥ ${v.xLikes.toLocaleString()} | ${mdEsc(v.descriptionZh || v.description)} |`
    );
  });
  md.push("");
  md.push("---");
  md.push("");
  md.push("## 二、新一轮重选：全库最值得迭代的 Top 20 作品");
  md.push("");
  md.push("### 筛选纪律与评分模型");
  const head = candidates.filter((c) => !c.isMinified && c.errCount === 0 && c.l404Count === 0).length;
  md.push(`1. **硬性准入闸门**：必须本地**零 Console/Page Error、零本地 404** 流畅可运行（\`runtimeStatus === "playable"\`），**非空屏**，且本地镜像包含**可读可二开的源码**（\`!isMinified\`，排除 SaaS 壳与无法安全反编译的压缩产物）。符合全项硬条件的干净候选池共 **${head}** 款。`);
  md.push("2. **复合迭代价值公式**：`0.30 × 玩法/功能钩子 + 0.20 × 视听起点 + 0.15 × 手感/打磨 + 0.20 × (代码质量+可改造度)/2 + 0.15 × max(社区热力信号, 综合分)`。");
  md.push("3. **9 赛道多样性与新老均衡**：覆盖射击、动作冒险、竞速飞行、策略模拟、益智解谜、探索沙盒、3D 场景、创意工具与程序化动画全部 9 大分类，同作者最多入选 2 款、首轮 V3 已打磨作品至多保留 3 款作为跨代参照（文末另附 **10 款 100% 全新未迭代替补席**，方便直接开启 20 个零重复的新迭代会话）。");
  md.push("");
  md.push("### Top 20 全景汇总表");
  md.push("");
  md.push("| # | 作品 | 分类 | 来源 / 首轮状态 | X 点赞 | 四维评分 (总: 玩/视/手/码) | 规模 / FPS | 复合分 | 核心入选一句话 |");
  md.push("|---:|---|---|---|---:|---|---|---:|---|");
  top20.forEach((item, idx) => {
    const srcLabel =
      item.sourceKind === "fablelist"
        ? "**FableList 新增**"
        : item.sourceKind === "both"
          ? "**双站重合**"
          : "原库精选";
    const r1 = item.round1Iterated ? " · *(V3已改)*" : "";
    const sc = item.scores;
    const sizeKb = (item.totalBytes / 1024).toFixed(0);
    md.push(
      `| ${idx + 1} | [${mdEsc(item.title)}](#top20-${item.slug}) | \`${item.primaryCat}\` | ${srcLabel}${r1} | ${item.xLikes ? `♥ ${item.xLikes.toLocaleString()}` : "—"} | **${sc.overall}** (${sc.gameplay}/${sc.visualsAudio}/${sc.polishFeel}/${sc.codeQuality}) | ${item.totalLines.toLocaleString()}L / ${sizeKb}KB · ${item.fps}fps | **${item.composite.toFixed(2)}** | ${mdEsc(item.oneLineVerdict)} |`
    );
  });
  md.push("");
  md.push("## 三、Top 20 逐款源码诊断与 V2 迭代路线图");
  md.push("");

  top20.forEach((item, idx) => {
    const sc = item.scores;
    const srcPath = path.join(ROOT, "games", item.slug);
    const shotLinks = item.screenshots
      .map((s) => `[${s}](file://${path.join(ROOT, "playtest_screenshots", item.slug, s)})`)
      .join(" · ");
    const badges = [];
    if (item.sourceKind === "fablelist") badges.push("本次 FableList 新增");
    else if (item.sourceKind === "both") badges.push("双站重合");
    else badges.push("原库精选");
    if (item.round1Iterated) badges.push("首轮已完成 V3（`iterations/" + item.slug + "-v2`）");

    md.push(`<a id="top20-${item.slug}"></a>`);
    md.push(`### #${idx + 1} ${item.title}${item.titleZh && item.titleZh !== item.title ? ` / ${item.titleZh}` : ""} (\`${item.slug}\`)`);
    md.push("");
    md.push(
      `- **赛道与来源**：\`${item.primaryCat}\`（标签：${item.genres.join(", ")}） | **来源**：${badges.join(" · ")} | **作者**：${item.author}${item.xLikes ? ` · **X 点赞**：♥ ${item.xLikes.toLocaleString()}` : ""}`
    );
    md.push(
      `- **本地工程与实测**：[源码目录](file://${srcPath})（${item.fileCount} 文件 / ${item.totalLines.toLocaleString()} 行 / ${(item.totalBytes / 1024).toFixed(1)} KB） | **技术栈**：${item.engines.join(", ") || "Vanilla"} | **Chrome 实测**：${item.fps} FPS，像素变化 ${item.pixelDiffPct}%，0 报错/0 404`
    );
    md.push(
      `- **评审得分**：综合 **${sc.overall}/10**（玩法/体验 ${sc.gameplay} · 视听 ${sc.visualsAudio} · 手感 ${sc.polishFeel} · 代码 ${sc.codeQuality}） | **复合迭代分**：**${item.composite.toFixed(2)}**`
    );
    if (shotLinks) md.push(`- **实测截图**：${shotLinks}`);
    md.push(`- **总评**：${item.oneLineVerdict}`);
    md.push(`- **架构优势**：${item.codeReview.architecture}`);
    md.push(`- **当前痛点**：${(item.codeReview.issues || []).join("；")}`);
    md.push(`- **后续迭代方向**：`);
    md.push(`  - **P0（稳定性与体验闭环）**：${(item.iterationRoadmap.shortTermP0 || []).join("；")}`);
    md.push(`  - **P1（核心内容与机制扩张）**：${(item.iterationRoadmap.midTermP1 || []).join("；")}`);
    md.push(`  - **P2（架构/产品级跃升）**：${(item.iterationRoadmap.longTermP2 || []).join("；")}`);
    md.push("");
  });

  md.push("---");
  md.push("");
  md.push("## 四、10 款 100% 全新未迭代高潜力替补席（排除首轮 V3 已改动项目）");
  md.push("");
  md.push("若希望第二批启动的 20 个迭代会话**完全避开首轮已完成 V3 改造的 10 款作品**，可用以下替补高分项目替换 Top 20 中的已迭代条目：");
  md.push("");
  md.push("| # | 作品 (`slug`) | 分类 | 来源 | X 点赞 | 综合分 | 规模 / FPS | 一句话推荐理由 |");
  md.push("|---:|---|---|---|---:|---:|---|---|");
  freshBench.forEach((b, i) => {
    md.push(
      `| ${i + 1} | **${mdEsc(b.title)}** (\`${b.slug}\`) | \`${b.primaryCat}\` | ${b.sourceKind} | ${b.xLikes ? `♥ ${b.xLikes.toLocaleString()}` : "—"} | **${b.scores.overall}** | ${b.totalLines.toLocaleString()}L · ${b.fps}fps | ${mdEsc(b.oneLineVerdict)} |`
    );
  });

  await fsp.writeFile(path.join(ROOT, "reviews/FABLELIST_COMPARISON_AND_TOP20.md"), md.join("\n"));
  console.log("Compiled data/top20-selection.json and reviews/FABLELIST_COMPARISON_AND_TOP20.md");
  console.log("Top 20 summary:");
  top20.forEach((t, i) => {
    console.log(`  ${String(i + 1).padStart(2)}. [${t.primaryCat.padEnd(9)}] ${t.slug} (${t.sourceKind}${t.round1Iterated ? ",V3" : ""}) sc=${t.scores.overall} comp=${t.composite} x=${t.xLikes}`);
  });
}

main().catch((err) => {
  console.error("FATAL in 14_select_top20_and_report:", err);
  process.exit(1);
});
