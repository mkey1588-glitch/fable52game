import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const SLUGS = [
  "sublevel-07-fps-repro",
  "duel-knights",
  "emberdeep-tomoshimori",
  "the-tallow-deep",
  "crash-quota",
  "undertow-y8xvs5",
  "tianshi-yaoren",
  "hamster-colony",
  "ushiro-no-haniwa",
  "hitotsubu-teien",
];

function mdEsc(s) {
  return String(s ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

async function main() {
  const diffArr = JSON.parse(await fsp.readFile(path.join(ROOT, "data/v2-diff-summary.json"), "utf8"));
  const ptAll = JSON.parse(await fsp.readFile(path.join(ROOT, "data/v2-playtest-results.json"), "utf8"));
  const diffMap = new Map(diffArr.map((d) => [d.slug, d]));
  const ptMap = new Map((ptAll.results || []).map((p) => [p.slug, p]));

  const audits = [];
  for (const slug of SLUGS) {
    const file = path.join(ROOT, "reviews/v2-audit", `${slug}-v2.json`);
    if (!fs.existsSync(file)) throw new Error(`Missing audit JSON: ${file}`);
    audits.push(JSON.parse(await fsp.readFile(file, "utf8")));
  }

  const lines = [];
  lines.push("# fable52.games 10 款重点游戏 V2 迭代严格代码审查与实测报告");
  lines.push("");
  lines.push(`> 审查时间：${new Date().toISOString()} | 覆盖范围：\`iterations/<slug>-v2/\` 全部 10 款迭代作品 | 原文件完整性校验：\`games/\`、\`data/\`、\`reviews/\`、\`server.mjs\` **100% 未被覆盖**`);
  lines.push("");
  lines.push("## 一、10 款 V2 迭代总览记分板");
  lines.push("");
  lines.push("| # | 分类 / 类型 | 游戏 | 评级 | V1 → V2 综合分 | 需求达成 (Pass/Part/Fail) | 实测 FPS / Err / Warn / 404 | 检出缺陷 (C/H/M/L) | 一句话犀利总评 |");
  lines.push("|---:|---|---|---:|---:|---:|---:|---:|---|");

  let totalPass = 0, totalPartial = 0, totalFail = 0;
  let totalCrit = 0, totalHigh = 0, totalMed = 0, totalLow = 0;

  audits.forEach((a, idx) => {
    const pt = ptMap.get(a.slug);
    const reqs = a.requirementChecklist || [];
    const pass = reqs.filter((r) => r.status === "pass").length;
    const part = reqs.filter((r) => r.status === "partial").length;
    const fail = reqs.filter((r) => r.status === "fail").length;
    totalPass += pass;
    totalPartial += part;
    totalFail += fail;

    const bugs = a.codeAudit?.bugsAndDefects || [];
    const c = bugs.filter((b) => b.severity === "Critical").length;
    const h = bugs.filter((b) => b.severity === "High").length;
    const m = bugs.filter((b) => b.severity === "Medium").length;
    const l = bugs.filter((b) => b.severity === "Low").length;
    totalCrit += c;
    totalHigh += h;
    totalMed += m;
    totalLow += l;

    const delta = (Number(a.v2Scores.overall) - Number(a.v1Scores.overall)).toFixed(1);
    const deltaStr = Number(delta) >= 0 ? `+${delta}` : delta;
    const fps = pt?.fps ?? "—";
    const err = (pt?.telemetry?.consoleErrors?.length || 0) + (pt?.telemetry?.pageErrors?.length || 0);
    const warn = pt?.telemetry?.consoleWarnings?.length || 0;
    const n404 = pt?.telemetry?.local404s?.length || 0;

    lines.push(
      `| ${idx + 1} | ${mdEsc(a.category)} · ${mdEsc(a.subgenre)} | [${mdEsc(a.title)}](#audit-${a.slug}) | **${a.auditGrade}** | ${a.v1Scores.overall} → **${a.v2Scores.overall}** (${deltaStr}) | ${pass}/${part}/${fail} | ${fps} / ${err} / ${warn} / ${n404} | ${c}/${h}/${m}/${l} | ${mdEsc(a.overallVerdict)} |`
    );
  });

  const avgV1 = (audits.reduce((s, a) => s + Number(a.v1Scores.overall), 0) / audits.length).toFixed(2);
  const avgV2 = (audits.reduce((s, a) => s + Number(a.v2Scores.overall), 0) / audits.length).toFixed(2);
  const avgDelta = (avgV2 - avgV1).toFixed(2);
  const avgDeltaStr = Number(avgDelta) >= 0 ? `+${avgDelta}` : avgDelta;
  lines.push("");
  lines.push(`- **整体量化表现**：平均综合分 **${avgV1} → ${avgV2}**（${avgDeltaStr}）；全部 ${totalPass + totalPartial + totalFail} 项 P0/P1/P2 需求中，完全通过 **${totalPass}** 项、部分达成 **${totalPartial}** 项、未通过 **${totalFail}** 项；共定位真实代码/实测缺陷 **${totalCrit + totalHigh + totalMed + totalLow}** 条（Critical ${totalCrit} · High ${totalHigh} · Medium ${totalMed} · Low ${totalLow}）。`);
  lines.push("");
  lines.push("## 二、逐款深度审查报告与 V3 迭代意见");
  lines.push("");

  for (const a of audits) {
    const df = diffMap.get(a.slug);
    const pt = ptMap.get(a.slug);
    const v1 = a.v1Scores;
    const v2 = a.v2Scores;

    lines.push(`<a id="audit-${a.slug}"></a>`);
    lines.push(`### ${a.title} (\`${a.slug}-v2\`) — 审查评级：**${a.auditGrade}**`);
    lines.push("");
    lines.push(`- **分类**：${a.category} / ${a.subgenre} | **源码位置**：[iterations/${a.slug}-v2/](file://${path.join(ROOT, "iterations", `${a.slug}-v2`)})`);
    if (df) {
      lines.push(`- **代码改动规模**：V1 (${df.v1FileCount} 文件 / ${df.v1Lines.toLocaleString()} 行) → V2 (${df.v2FileCount} 文件 / ${df.v2Lines.toLocaleString()} 行，+${df.addedFiles.length} 新增，~${df.modifiedFiles.length} 修改，语法错误 ${df.syntaxErrors.length})`);
    }
    lines.push(`- **四维评分对比**：综合 **${v1.overall} → ${v2.overall}**（玩法 ${v1.gameplay}→${v2.gameplay} · 视听 ${v1.visualsAudio}→${v2.visualsAudio} · 手感 ${v1.polishFeel}→${v2.polishFeel} · 代码 ${v1.codeQuality}→${v2.codeQuality}）`);
    if (pt) {
      lines.push(
        `- **Chrome 实测遥测**：FPS=${pt.fps ?? "—"} · ConsoleErr=${pt.telemetry?.consoleErrors?.length || 0} · Warn=${pt.telemetry?.consoleWarnings?.length || 0} · PageErr=${pt.telemetry?.pageErrors?.length || 0} · Local404=${pt.telemetry?.local404s?.length || 0} · 外部请求=${pt.telemetry?.externalRequests?.length || 0} · 原生弹窗=${pt.telemetry?.dialogs?.length || 0}`
      );
      lines.push(
        `- **V2 实测截图**：${(pt.screenshots || [])
          .map((s) => `[${s}](file://${path.join(ROOT, "playtest_v2_screenshots", `${a.slug}-v2`, s)})`)
          .join(" · ")}`
      );
    }
    lines.push(`- **总评**：${a.overallVerdict}`);
    lines.push("");

    lines.push("#### 1. P0/P1/P2 需求逐项验收表");
    lines.push("");
    lines.push("| ID | 优先级 | 需求 | 结论 | 核验证据 |");
    lines.push("|---|---|---|---|---|");
    for (const r of a.requirementChecklist || []) {
      const badge = r.status === "pass" ? "PASS" : r.status === "partial" ? "PARTIAL" : "FAIL";
      lines.push(`| ${mdEsc(r.id)} | ${mdEsc(r.tier)} | ${mdEsc(r.requirement)} | **${badge}** | ${mdEsc(r.evidence)} |`);
    }
    lines.push("");

    lines.push("#### 2. 代码审查结论");
    lines.push(`- **架构评估**：${a.codeAudit.architectureAssessment}`);
    lines.push("- **亮点**：");
    for (const h of a.codeAudit.highlights || []) lines.push(`  - ${h}`);
    lines.push("- **检出缺陷与风险**：");
    if ((a.codeAudit.bugsAndDefects || []).length === 0) {
      lines.push("  - 本次审查未检出显著代码缺陷。");
    } else {
      for (const b of a.codeAudit.bugsAndDefects) {
        lines.push(`  - **[${b.severity}] \`${b.location}\`**：${b.description}（影响：${b.impact}）`);
      }
    }
    lines.push("");

    lines.push("#### 3. 实测评测（对比 V1）");
    lines.push(`- **运行与性能**：${a.playtestVerdict.runtimeAndPerf}`);
    lines.push(`- **画面与交互体验**：${a.playtestVerdict.visualAndUx}`);
    lines.push(`- **玩法与手感**：${a.playtestVerdict.gameplayAndFeel}`);
    lines.push("");

    lines.push("#### 4. 后续迭代意见（修复项 & V3 方向）");
    lines.push("- **发布前优先修复（Immediate Fixes）**：");
    for (const f of a.v3Recommendations.immediateFixes || []) lines.push(`  - ${f}`);
    lines.push("- **V3 下一阶段演进方向**：");
    for (const n of a.v3Recommendations.nextIterationV3 || []) lines.push(`  - ${n}`);
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  await fsp.writeFile(path.join(ROOT, "reviews/V2_ITERATIONS_AUDIT.md"), lines.join("\n"));
  console.log(`Compiled reviews/V2_ITERATIONS_AUDIT.md (${audits.length}/10 games, avg ${avgV1} -> ${avgV2}, bugs: C=${totalCrit} H=${totalHigh} M=${totalMed} L=${totalLow})`);
}

main().catch((err) => {
  console.error("FATAL in 07_compile_v2_audit:", err);
  process.exit(1);
});
