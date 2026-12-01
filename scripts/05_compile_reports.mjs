import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();

const CATEGORY_FILES = [
  { id: "shooter", file: "shooter.md", label: "Shooter (射击)" },
  { id: "action", file: "action-adventure.md", label: "Action & Adventure (动作冒险)" },
  { id: "racing", file: "racing-flying.md", label: "Racing & Flying (竞速飞行)" },
  { id: "strategy", file: "strategy-sim.md", label: "Strategy & Sim (策略模拟)" },
  { id: "puzzle", file: "puzzle-casual.md", label: "Puzzle & Casual (益智休闲)" },
  { id: "explore", file: "explore-sandbox.md", label: "Explore & Sandbox (探索沙盒)" },
  { id: "world3d", file: "world3d.md", label: "3D Worlds & Scenes (3D场景与漫游)" },
  { id: "tools", file: "tools.md", label: "Web Pages & Tools (创意工具与交互网页)" },
  { id: "animation", file: "animation.md", label: "Animation & Film (程序化动画与短片)" },
];

function validateReview(rv, expectedSlug) {
  const errs = [];
  if (!rv || typeof rv !== "object") return ["Not an object"];
  if (rv.slug !== expectedSlug) errs.push(`slug mismatch: ${rv.slug} !== ${expectedSlug}`);
  if (!rv.title || typeof rv.title !== "string") errs.push("missing title");
  if (!Array.isArray(rv.techStack) || rv.techStack.length === 0) errs.push("missing techStack");
  if (!rv.oneLineVerdict || typeof rv.oneLineVerdict !== "string" || /TODO|待补充|placeholder/i.test(rv.oneLineVerdict)) {
    errs.push("invalid oneLineVerdict");
  }
  const sc = rv.scores || {};
  for (const k of ["gameplay", "visualsAudio", "polishFeel", "codeQuality", "overall"]) {
    const v = Number(sc[k]);
    if (!Number.isFinite(v) || v < 1 || v > 10) errs.push(`invalid score ${k}=${sc[k]}`);
  }
  if (!rv.codeReview?.architecture || !Array.isArray(rv.codeReview?.strengths) || !rv.codeReview.strengths.length || !Array.isArray(rv.codeReview?.issues) || !rv.codeReview.issues.length) {
    errs.push("incomplete codeReview");
  }
  if (!rv.playtest?.runtimeSummary || !rv.playtest?.visualAndHud || !rv.playtest?.gameplayAndFeel) {
    errs.push("incomplete playtest");
  }
  const rm = rv.iterationRoadmap || {};
  if (!Array.isArray(rm.shortTermP0) || !rm.shortTermP0.length || !Array.isArray(rm.midTermP1) || !rm.midTermP1.length || !Array.isArray(rm.longTermP2) || !rm.longTermP2.length) {
    errs.push("incomplete iterationRoadmap");
  }
  return errs;
}

function mdEsc(s) {
  return String(s ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function renderGameSection(rv, catGame, pt, sa) {
  const sc = rv.scores;
  const shots = pt?.screenshots || [];
  const lines = [];
  lines.push(`<a id="game-${rv.slug}"></a>`);
  lines.push(`### ${rv.title} (\`${rv.slug}\`)`);
  lines.push("");
  lines.push(
    `- **分类**: ${(rv.categories || catGame?.genres || []).join(", ")} | **托管方式**: ${rv.hostingType} | **本地运行状态**: \`${rv.localRunStatus}\` | **技术栈**: ${rv.techStack.join(", ")}`
  );
  lines.push(
    `- **四维评分**: 综合 **${sc.overall}/10**（玩法 ${sc.gameplay} · 视听 ${sc.visualsAudio} · 手感 ${sc.polishFeel} · 代码 ${sc.codeQuality}）`
  );
  if (pt) {
    lines.push(
      `- **实测遥测**: FPS=${pt.fps ?? "—"}, 像素变化=${pt.pixelDiffPct ?? "—"}%, Console Errors=${pt.consoleErrors?.length || 0}, Local 404=${pt.local404s?.length || 0}`
    );
  }
  if (sa) {
    lines.push(
      `- **静态规模**: ${sa.fileCount} 文件, ${(sa.totalBytes / 1024).toFixed(1)} KB, ${sa.totalLines.toLocaleString()} 行${sa.isMinified ? " (含压缩/打包 JS)" : ""}`
    );
  }
  lines.push(`- **一句话总评**: ${rv.oneLineVerdict}`);
  if (shots.length) {
    lines.push(
      `- **实测截图**: ${shots
        .map((s) => `[${s}](file://${path.join(ROOT, "playtest_screenshots", rv.slug, s)})`)
        .join(" · ")}`
    );
  }
  lines.push("");
  lines.push(`**1. 代码评审**`);
  lines.push(`- **架构与实现**: ${rv.codeReview.architecture}`);
  lines.push(`- **代码亮点**:`);
  for (const s of rv.codeReview.strengths) lines.push(`  - ${s}`);
  lines.push(`- **缺陷与风险**:`);
  for (const s of rv.codeReview.issues) lines.push(`  - ${s}`);
  lines.push("");
  lines.push(`**2. 试玩评测**`);
  lines.push(`- **运行与性能**: ${rv.playtest.runtimeSummary}`);
  lines.push(`- **画面与 HUD**: ${rv.playtest.visualAndHud}`);
  lines.push(`- **玩法与手感**: ${rv.playtest.gameplayAndFeel}`);
  lines.push("");
  lines.push(`**3. 后续迭代方向**`);
  lines.push(`- **P0 短期修复与手感打磨**:`);
  for (const s of rv.iterationRoadmap.shortTermP0) lines.push(`  - ${s}`);
  lines.push(`- **P1 中期玩法深度与内容扩展**:`);
  for (const s of rv.iterationRoadmap.midTermP1) lines.push(`  - ${s}`);
  lines.push(`- **P2 长期架构与生态演进**:`);
  for (const s of rv.iterationRoadmap.longTermP2) lines.push(`  - ${s}`);
  lines.push("");
  lines.push("---");
  lines.push("");
  return lines.join("\n");
}

async function main() {
  const catalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.json"), "utf8"));
  const manifest = JSON.parse(await fsp.readFile(path.join(ROOT, "data/download-manifest.json"), "utf8"));
  const playtests = JSON.parse(await fsp.readFile(path.join(ROOT, "data/playtest-results.json"), "utf8"));
  const analysis = JSON.parse(await fsp.readFile(path.join(ROOT, "data/static-analysis.json"), "utf8"));

  const catMap = new Map(catalog.games.map((g) => [g.slug, g]));
  const ptMap = new Map(playtests.results.map((p) => [p.slug, p]));
  const saMap = new Map(analysis.entries.map((a) => [a.slug, a]));

  const perGameDir = path.join(ROOT, "reviews/per-game");
  const reviews = [];
  const failures = [];

  for (const g of catalog.games) {
    const file = path.join(perGameDir, `${g.slug}.json`);
    if (!fs.existsSync(file)) {
      failures.push(`${g.slug}: missing review file`);
      continue;
    }
    try {
      const rv = JSON.parse(await fsp.readFile(file, "utf8"));
      const errs = validateReview(rv, g.slug);
      if (errs.length) {
        failures.push(`${g.slug}: ${errs.join("; ")}`);
      } else {
        reviews.push(rv);
      }
    } catch (err) {
      failures.push(`${g.slug}: invalid JSON (${err.message})`);
    }
  }

  if (failures.length > 0) {
    console.error(`Validation failed (${failures.length} issues):\n` + failures.slice(0, 30).join("\n"));
    process.exit(1);
  }

  // Compute summary stats
  const avg = (arr, fn) => (arr.length ? Number((arr.reduce((s, x) => s + fn(x), 0) / arr.length).toFixed(2)) : 0);
  const byCategory = {};
  for (const cf of CATEGORY_FILES) {
    const subset = reviews.filter((r) => {
      const g = catMap.get(r.slug);
      return (g?.genres || []).includes(cf.id);
    });
    byCategory[cf.id] = {
      label: cf.label,
      count: subset.length,
      avgOverall: avg(subset, (r) => r.scores.overall),
      avgGameplay: avg(subset, (r) => r.scores.gameplay),
      avgVisuals: avg(subset, (r) => r.scores.visualsAudio),
      avgPolish: avg(subset, (r) => r.scores.polishFeel),
      avgCode: avg(subset, (r) => r.scores.codeQuality),
    };
  }

  const summary = {
    compiledAt: new Date().toISOString(),
    totalReviewed: reviews.length,
    avgScores: {
      overall: avg(reviews, (r) => r.scores.overall),
      gameplay: avg(reviews, (r) => r.scores.gameplay),
      visualsAudio: avg(reviews, (r) => r.scores.visualsAudio),
      polishFeel: avg(reviews, (r) => r.scores.polishFeel),
      codeQuality: avg(reviews, (r) => r.scores.codeQuality),
    },
    downloadByStatus: manifest.byStatus,
    playtestByStatus: playtests.byRuntimeStatus,
    engineStats: analysis.engineStats,
    byCategory,
  };

  await fsp.writeFile(path.join(ROOT, "data/reviews.json"), JSON.stringify({ summary, reviews }, null, 2));

  // Top 15 by overall score, tie-broken by original playCount
  const sortedTop = [...reviews]
    .sort((a, b) => {
      const ds = b.scores.overall - a.scores.overall;
      if (ds !== 0) return ds;
      return (catMap.get(b.slug)?.playCount || 0) - (catMap.get(a.slug)?.playCount || 0);
    })
    .slice(0, 15);

  const md = [];
  md.push(`# fable52.games + fablelist.000ooo.ooo 全量 ${reviews.length} 款可互动作品代码评审、试玩评测与迭代报告`);
  md.push("");
  md.push(`> 生成时间：${summary.compiledAt} | 本地服务入口：\`http://127.0.0.1:3452\` | 覆盖在线作品总数：**${reviews.length} / ${catalog.totalGames}**（另收录 ${catalog.videoDemosCount || 0} 条 X 视频演示于 \`data/video-demos.json\`）`);
  md.push("");
  md.push(`## 一、全库概览与实测统计`);
  md.push("");
  md.push(`- **下载镜像分布**: ${Object.entries(manifest.byStatus || {}).map(([k, v]) => `\`${k}\`: ${v}`).join(" · ")}（共 ${manifest.totalFiles} 个文件，${(manifest.totalBytes / 1024 / 1024).toFixed(2)} MB）`);
  md.push(`- **本地自动化试玩状态**: ${Object.entries(playtests.byRuntimeStatus || {}).map(([k, v]) => `\`${k}\`: ${v}`).join(" · ")}`);
  md.push(`- **技术栈分布（静态检测）**: ${Object.entries(analysis.engineStats || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(" · ")}`);
  md.push(`- **全库平均评分**: 综合 **${summary.avgScores.overall}** / 玩法 ${summary.avgScores.gameplay} / 视听 ${summary.avgScores.visualsAudio} / 手感 ${summary.avgScores.polishFeel} / 代码质量 ${summary.avgScores.codeQuality}`);
  md.push("");
  md.push(`### 各类别平均表现`);
  md.push("");
  md.push(`| 分类 | 游戏数 | 综合均分 | 玩法 | 视听 | 手感 | 代码 |`);
  md.push(`| --- | ---: | ---: | ---: | ---: | ---: | ---: |`);
  for (const cf of CATEGORY_FILES) {
    const c = byCategory[cf.id];
    md.push(`| ${c.label} | ${c.count} | ${c.avgOverall} | ${c.avgGameplay} | ${c.avgVisuals} | ${c.avgPolish} | ${c.avgCode} |`);
  }
  md.push("");
  md.push(`## 二、Top 15 高分标杆与高迭代潜力作品`);
  md.push("");
  md.push(`| 排名 | 游戏 | 综合 | 玩法/视听/手感/代码 | 运行状态 | 一句话总评 |`);
  md.push(`| ---: | --- | ---: | --- | --- | --- |`);
  sortedTop.forEach((r, idx) => {
    const s = r.scores;
    md.push(`| ${idx + 1} | [${mdEsc(r.title)}](#game-${r.slug}) | **${s.overall}** | ${s.gameplay}/${s.visualsAudio}/${s.polishFeel}/${s.codeQuality} | \`${r.localRunStatus}\` | ${mdEsc(r.oneLineVerdict)} |`);
  });
  md.push("");
  md.push(`## 三、跨项目工程共性洞察（AI 单文件生成游戏的优势与顽疾）`);
  md.push("");
  md.push(`1. **优势共性**：大量 3D 作品熟练运用 Three.js + WebGL 程序化纹理（Canvas2D 生成法线/粗糙度贴图）与 Web Audio API 零外部资源音色合成，无需外部模型/音频 CDN 即可实现高氛围光影与反馈。`);
  md.push(`2. **常见工程隐患**：部分单文件作品在动画主循环中频繁 \`new THREE.Vector3/Matrix4\` 产生 GC 抖动；部分作品缺少 \`deltaTime\` 上限钳制（切标签页恢复后易穿透穿模）、缺少 \`PointerLockError\` 降级与 WebGL 上下文 \`dispose()\` 清理；多文件外链作品若使用根绝对路径（\`/assets/...\`）在子路径镜像时易出现 404（本本地服务已通过内存重写 + Referer 兜底修复）。`);
  md.push(`3. **共性迭代方向**：补齐触控端虚拟摇杆与 UI 缩放、加入 \`localStorage\` 存档与 Ghost/Leaderboard、拆分音频/物理/渲染模块并引入固定时间步长物理更新。`);
  md.push("");
  md.push(`## 四、${reviews.length} 款作品总索引表`);
  md.push("");
  md.push(`| # | 游戏 | 托管 | 运行状态 | 综合 (玩/视/手/码) | 技术栈 | 一句话总评 |`);
  md.push(`| ---: | --- | --- | --- | --- | --- | --- |`);
  reviews.forEach((r, idx) => {
    const s = r.scores;
    md.push(
      `| ${idx + 1} | [${mdEsc(r.title)}](#game-${r.slug}) | ${r.hostingType} | \`${r.localRunStatus}\` | **${s.overall}** (${s.gameplay}/${s.visualsAudio}/${s.polishFeel}/${s.codeQuality}) | ${mdEsc(r.techStack.slice(0, 3).join(", "))} | ${mdEsc(r.oneLineVerdict)} |`
    );
  });
  md.push("");
  md.push(`## 五、逐款详细代码评审、试玩评测与迭代建议（${reviews.length} 款完整版）`);
  md.push("");
  for (const r of reviews) {
    md.push(renderGameSection(r, catMap.get(r.slug), ptMap.get(r.slug), saMap.get(r.slug)));
  }

  await fsp.writeFile(path.join(ROOT, "reviews/ALL_GAMES_REVIEW.md"), md.join("\n"));

  // Category reports
  await fsp.mkdir(path.join(ROOT, "reviews/by-category"), { recursive: true });
  for (const cf of CATEGORY_FILES) {
    const subset = reviews.filter((r) => (catMap.get(r.slug)?.genres || []).includes(cf.id));
    const cmd = [];
    cmd.push(`# ${cf.label} 分类专题评审与迭代报告（共 ${subset.length} 款）`);
    cmd.push("");
    cmd.push(`- **平均分**: 综合 ${byCategory[cf.id].avgOverall} / 玩法 ${byCategory[cf.id].avgGameplay} / 视听 ${byCategory[cf.id].avgVisuals} / 手感 ${byCategory[cf.id].avgPolish} / 代码 ${byCategory[cf.id].avgCode}`);
    cmd.push("");
    cmd.push(`| # | 游戏 | 综合 | 运行状态 | 一句话总评 |`);
    cmd.push(`| ---: | --- | ---: | --- | --- |`);
    subset.forEach((r, idx) => {
      cmd.push(`| ${idx + 1} | [${mdEsc(r.title)}](#game-${r.slug}) | **${r.scores.overall}** | \`${r.localRunStatus}\` | ${mdEsc(r.oneLineVerdict)} |`);
    });
    cmd.push("");
    for (const r of subset) {
      cmd.push(renderGameSection(r, catMap.get(r.slug), ptMap.get(r.slug), saMap.get(r.slug)));
    }
    await fsp.writeFile(path.join(ROOT, "reviews/by-category", cf.file), cmd.join("\n"));
  }

  console.log(`Verified ${reviews.length}/${catalog.totalGames} reviews compiled -> data/reviews.json, reviews/ALL_GAMES_REVIEW.md, reviews/by-category/*.md`);
}

main().catch((err) => {
  console.error("FATAL in 05_compile_reports:", err);
  process.exit(1);
});
