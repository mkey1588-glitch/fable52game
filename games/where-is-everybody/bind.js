/* Fills every [data-b] element with a number taken from the model output, so the text can never drift from the charts.
   The page carries the same numbers as text, written in when it was last built (bake.js), so that they are there before this script
   has run and for a reader without scripts; here each is written over.
   Loaded after charts1.js (which defines the three-answer partition and the list of camps shown). */
(function () {
  const F = window.FERMI, M = F.model, S = M.base.schools, P = M.base.prior_stats, UI = window.FERMI_UI;
  const pct = v => (v < 0.005 ? "under 1%" : v > 0.995 ? "over 99%" : Math.round(v * 100) + "%");
  const about5 = v => (v < 0.025 ? "under 5%" : v > 0.975 ? "over 95%" : Math.round(v * 20) * 5 + "%");      // for the self-indication column (few effective samples)
  const pts = v => (v >= 0 ? "+" : "−") + Math.abs(Math.round(v * 100));
  const q = (arr, p) => d3.quantile(arr.slice().sort(d3.ascending), p);
  const p10 = v => { const e = Math.round(v); return e === 0 ? "1" : e > 0 && e < 4 ? d3.format(",")(Math.pow(10, e)) : "10<sup>" + String(e).replace("-", "−") + "</sup>"; };
  const odds = p => p / Math.max(1 - p, 1e-12);
  const fam = UI.fam, famP = UI.famP, f1 = fam(S.site), f0 = famP(M.base.prior);
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const word = n => words[n] || String(n), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const sh = (M.shap && M.shap.alone) ? M.shap.alone.contributions : M.shapley.site.contributions;
  const lo = (M.shap && M.shap.logodds_alone) ? M.shap.logodds_alone.contributions : null;
  const fut = k => M.future[k] && M.future[k].schools;
  const surv = (p, v) => v / (1 - p.excluded);
  const splitParts = (p, f) => [f.alone, f.stuck, f.spread - p.excluded].map(v => Math.round(surv(p, v) * 100) + "%");
  const split = (p, f) => splitParts(p, f).join(", ").replace(/, ([^,]*)$/, " and $1");
  const B = {
    nsamp: (M.n_total / 1e6).toFixed(M.n_total >= 1e7 ? 0 : 1).replace(/\.0$/, "") + " million",
    excl_prior: pct(M.base.prior.excluded), excl_post: pct(S.site.posterior.excluded),
    nobody_site: pct(f1.alone), nobody_prior: pct(f0.alone), stuck_site: pct(f1.stuck), stuck_prior: pct(f0.stuck), spread_site: pct(f1.spread),
    split_before: split(M.base.prior, f0), split_after: split(S.site.posterior, f1),
    split_b0: splitParts(M.base.prior, f0)[0], split_b1: splitParts(M.base.prior, f0)[1], split_b2: splitParts(M.base.prior, f0)[2],
    alone_prior: pct(M.base.prior_alone), alone_site: pct(S.site.alone), alone_all: pct(S.ssa_all.alone), alone_obs: pct(S.ssa_obs.alone),
    settled_site: pct(S.site.alone - f1.alone), alone_exact: pct(S.site.alone_exact),
    life_common_prior: pct(P.p_life_common), life_common_post: pct(S.site.life_common),
    barrier_obs: pct(S.ssa_obs.p_barrier), sterile_prior: pct(P.sub.nobody_sterile),
    odds_mult: (odds(S.site.alone) / odds(M.base.prior_alone)).toFixed(1),
    sh_early: pts(sh.early), sh_late: pts(sh.late), sh_local: pts(sh.local), sh_surveys: pts(sh.surveys),
    om_early: lo ? Math.exp(lo.early).toFixed(1) : "", om_late: lo ? Math.exp(lo.late).toFixed(1) : "", om_local: lo ? Math.exp(lo.local).toFixed(1) : "", om_surveys: lo ? Math.exp(lo.surveys).toFixed(1) : "",
    fast_prior: pct(P.p_fast), fast_post: pct(S.site.p_fast), fast_sia: about5(S.sia.p_fast), early_factor: M.early_factor ? M.early_factor.alone.toFixed(1) : "2",
    planet_med: p10(P.log10_p_civ_per_planet_q["0.5"]), planet_lo: p10(P.log10_p_civ_per_planet_q["0.05"]), planet_hi: p10(P.log10_p_civ_per_planet_q["0.95"]),
    stuck_obs: pct(S.ssa_obs.posterior.stuck), nobody_obs: pct(fam(S.ssa_obs).alone), nobody_all: pct(fam(S.ssa_all).alone),
    sia_stuck: about5(S.sia.posterior.stuck), sia_here: about5(S.sia.posterior.unnoticed + S.sia.posterior.hidden), sia_barrier: about5(S.sia.p_barrier),
    sterile_site: pct(S.site.sub.nobody_sterile), inhabited_site: pct(S.site.sub.nobody_inhabited),
    barrier_post: pct(S.site.p_barrier), barrier_prior: pct(P.p_barrier),
    barrier_in_nobody: pct(S.site.sub.nobody_barrier / f1.alone), barrier_in_stuck: pct(S.site.sub.stuck_barrier / f1.stuck),
    cc_prior: "5%", cc_post: pct(S.site.regime.low_footprint), st_prior: "3%", st_post: pct(S.site.regime.stealth),
    now_home: pct(S.site.now), now_any: pct(S.site.anyone_now),
    reach_nobody: pct(S.site.reach), reach_c: pct(S.site.reach_c), hold1: pct(S.site.hold1),
    fp_n: F.fp ? d3.format(",")(F.fp.n) : "", brains_n: F.brains ? d3.format(",")(F.brains.age.length) : "",
    never_med: p10(S.site.nq["0.5"]), never_lo: p10(S.site.nq["0.05"]), never_hi: p10(S.site.nq["0.95"]), never_prior_med: p10(P.log10_N_ever_q["0.5"]),
    ge1_prior: pct(1 - M.base.prior_alone), ge1_post: pct(1 - S.site.alone),
  };
  /* how well the surviving explanations fit, relative to the best */
  const ml = S.site.mean_like, best = d3.max(M.classes, c => ml[c]);
  B.fit_lo = d3.min(M.classes.filter(c => c !== "excluded"), c => ml[c] / best).toFixed(2);
  /* a catch-all: a 10% prior on some silent explanation not listed, fitting as well as the average surviving one */
  const Z = d3.sum(M.classes, c => M.base.prior[c] * ml[c]), Zs = d3.sum(M.classes.filter(c => c !== "excluded"), c => M.base.prior[c] * ml[c]) / (1 - M.base.prior.excluded);
  const pc = 0.1 * Zs / (0.1 * Zs + 0.9 * Z);
  B.catch_alone = pct(S.site.alone * (1 - pc)); B.catch_nobody = pct(f1.alone * (1 - pc));
  /* the precondition reading: the local silence switched off */
  const pre = M.ablation && M.ablation["early+late+surveys"];
  if (pre) { B.pre_alone = pct(pre.schools.site.alone); B.pre_excl = pct(pre.schools.site.posterior.excluded); }
  /* camps */
  const camp = n => (n.startsWith("Base") ? M.base : M.camps[n]);
  /* each row is read under its own way of counting (the fourth entry of its row; Earth as a given unless it names another) */
  const rows = UI.CAMP_ROWS.filter(r => r[1] !== null), sch = r => camp(r[0]).schools[r[3] || "site"], cf = rows.map(r => ({ key: r[0], name: r[1], f: fam(sch(r)), f0: famP(camp(r[0]).prior) }));
  /* the odds multiplier is defined with Earth as a given, so it is taken over the rows that count that way */
  const mults = rows.filter(r => !r[3]).map(r => odds(camp(r[0]).schools.site.alone) / odds(camp(r[0]).prior_alone));
  B.mult_lo = d3.min(mults).toFixed(1); B.mult_hi = Math.round(d3.max(mults));
  B.camp_n = rows.length; B.camp_min = pct(d3.min(cf, d => d.f.alone)); B.camp_max = pct(d3.max(cf, d => d.f.alone));
  const up = cf.filter(d => d.f.alone > d.f0.alone).length, down = cf.filter(d => !(d.f.alone > d.f0.alone)), other = cf.filter(d => !(d.f.alone > d.f.stuck && d.f.alone > d.f.spread));
  /* a row name quoted inside a sentence starts in lower case unless it starts with a person's name */
  const lower = s => (/^(Hart|Hanson)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)), nm = d => "“" + lower(d.name) + "”";
  const WHY = { "Expansionist, Carter steps, long-lived planets": " because our early arrival then counts as evidence of civilizations that spread" };
  const top = d => (d.f.stuck >= d.f.spread ? ["“they never left home”", d.f.stuck] : ["“they spread out”", d.f.spread]), same = other.every(d => top(d)[0] === top(other[0])[0]);
  /* the number at the right of each row is its “nobody”, so the sentence adds only the share of the answer that leads instead */
  const pairs = a => a.map((d, i) => (i % 2 ? "" : i + 1 === a.length ? ` It reaches ${pct(top(d)[1])} in ${nm(d)}.` : i % 4 ? ` It reaches ${pct(top(d)[1])} in ${nm(d)} and ${pct(top(a[i + 1])[1])} in ${nm(a[i + 1])}.` : ` That answer reaches ${pct(top(d)[1])} in ${nm(d)} and ${pct(top(a[i + 1])[1])} in ${nm(a[i + 1])}.`)).join("");
  B.camp_sentence = (up === cf.length ? "In every row, “we’re alone” ends higher than it started." : `In ${up > 10 ? up : word(up)} of the ${cf.length > 10 ? cf.length : word(cf.length)} rows, “we’re alone” ends higher than it started.`)
    + (down.length === 1 ? ` The exception is ${nm(down[0])}, where “we’re alone” falls from ${pct(down[0].f0.alone)} to ${pct(down[0].f.alone)}${WHY[down[0].key] || ""}.` : "")
    + (!other.length ? " “We’re alone” is the leading answer in every row."
      : other.length === 1 ? ` “We’re alone” is the leading answer in every row but ${nm(other[0])}, where ${top(other[0])[0]} leads with ${pct(top(other[0])[1])}.`
      : ` “We’re alone” is the leading answer in all but ${word(other.length)} rows` + (same ? `, where ${top(other[0])[0]} leads.` + pairs(other) : "." + other.map(d => ` In ${nm(d)}, ${top(d)[0]} leads with ${pct(top(d)[1])}.`).join("")));
  const cs = (n, f) => { const c = M.camps[n]; return c ? pct(f(c.schools.site)) : ""; };
  B.easy_nobody = cs("Life starts easily (chemistry optimist)", s => fam(s).alone); B.easy90_nobody = cs("Life starts easily, 90% sure", s => fam(s).alone); B.easy90_stuck = cs("Life starts easily, 90% sure", s => s.posterior.stuck);
  B.opt_nobody = cs("Biology optimist", s => fam(s).alone); B.opt_stuck = cs("Biology optimist", s => s.posterior.stuck);
  B.bf6_alone = cs("Early life credited at 6 to 1", s => s.alone); B.bf9_alone = cs("Early life credited at 9 to 1", s => s.alone); B.bf13_alone = cs("Early life credited at 13 to 1", s => s.alone);
  const ll = M.camps["Long-lived hosts count fully"];
  if (ll) { B.ll_site = pct(fam(ll.schools.site).alone); B.ll_all = pct(fam(ll.schools.ssa_all).alone); const dl = Math.round(fam(ll.schools.ssa_all).alone * 100) - Math.round(fam(S.ssa_all).alone * 100); B.ll_all_delta = (dl < 0 ? "−" : "+") + Math.abs(dl) + " points"; }
  /* the optimists' chance that someone is in the Galaxy now, and the typical-observer row under other observer ratios */
  const nowOpt = ["Gradual evolution, no hard steps (Mills et al. 2025)", "Classic SETI: life common, expansion doubtful", "Biology optimist"].map(n => M.camps[n]).filter(Boolean).map(c => c.schools.site.anyone_now);
  if (nowOpt.length) { B.now_opt_lo = pct(d3.min(nowOpt)); B.now_opt_hi = pct(d3.max(nowOpt)); }
  const oR = M.levers.obs_R; if (oR) { B.obsR_lo = pct(oR[0].schools.ssa_obs.posterior.stuck); B.obsR_hi = pct(oR[oR.length - 1].schools.ssa_obs.posterior.stuck); }
  /* levers */
  const lev = (k, f) => { const d = M.levers[k]; return [pct(f(d[0])), pct(f(d[d.length - 1])), pct(d[0].value), pct(d[d.length - 1].value)]; };
  [B.wf_n0, B.wf_n1, B.wf_v0, B.wf_v1] = lev("w_fast", d => fam(d.schools.site).alone);
  [B.wf_s0, B.wf_s1] = lev("w_fast", d => d.schools.site.posterior.stuck);
  /* what the evidence does to “nobody” at the two ends of the first panel: as a multiplier of the probability, and as a multiplier of the odds */
  { const d = M.levers.w_fast, e0 = d[0], e1 = d[d.length - 1], a = e => fam(e.schools.site).alone, a0 = e => famP(e.prior).alone;
    B.wf_pm0 = (a(e0) / a0(e0)).toFixed(1); B.wf_pm1 = (a(e1) / a0(e1)).toFixed(1); B.wf_om0 = (odds(a(e0)) / odds(a0(e0))).toFixed(1); B.wf_om1 = (odds(a(e1)) / odds(a0(e1))).toFixed(1); }
  [B.qb_s0, B.qb_s1, B.qb_v0, B.qb_v1] = lev("q_barrier", d => d.schools.site.posterior.stuck);
  [B.qc_u0, B.qc_u1, B.qc_v0, B.qc_v1] = lev("q_cc", d => d.schools.site.posterior.unnoticed);
  const qc5 = M.levers.q_cc.find(d => Math.abs(d.value - 0.05) < 1e-6); if (qc5) { B.qc_in = pct(qc5.value); B.qc_out = pct(qc5.schools.site.posterior.unnoticed); }
  /* future observations */
  const FK = { sg: "Independent origin of life confirmed in the Solar System", hwo: "HWO: 25 habitable-zone planets, at least one biosignature", gal: "Earth-level technosignatures excluded for the whole Galaxy",
    feas: "Sustained interstellar expansion shown feasible for us", infeas: "Sustained interstellar expansion shown infeasible", art: "Thorough Solar System artefact survey finds nothing" };
  Object.entries(FK).forEach(([k, name]) => {
    const f = fut(name); if (!f) return;
    B[k + "_alone"] = pct(f.site.alone); B[k + "_nobody"] = pct(fam(f.site).alone); B[k + "_stuck"] = pct(f.site.posterior.stuck); B[k + "_unnot"] = pct(f.site.posterior.unnoticed);
    B[k + "_p"] = pct(f.site.predictive); B[k + "_p_obs"] = pct(f.ssa_obs.predictive);
    if (f.site.predictive_true != null) { B[k + "_true"] = pct(f.site.predictive_true); B[k + "_true_sia"] = about5(f.sia.predictive_true); }
  });
  const sgA = (M.future[FK.sg] || {}).alternatives || [];
  if (sgA.length) { const st = sgA.map(a => a.stuck).concat([fut(FK.sg).site.posterior.stuck]); B.sg_stuck_lo = pct(d3.min(st)); B.sg_stuck_hi = pct(d3.max(st)); }
  if (UI.futureRows) {
    const fr = UI.futureRows(), small = fr.filter(d => d.move < 0.04);
    const gal = fut(FK.gal), near = fut("Earth-level technosignatures excluded for the nearest million stars"), art = fut(FK.art);
    /* "results", not "results shown": on a phone the chart draws only the results that move an answer by more than three points */
    B.future_small = `${cap(word(small.length))} of the ${fr.length > 10 ? fr.length : word(fr.length)} possible results would move each of the three answers by less than 2 points.`
      + (gal && near ? ` Of the two radio results, ruling out transmitters like ours across the whole Milky Way would move “we’re alone” from ${pct(f1.alone)} to ${pct(fam(gal.site).alone)}. Another empty search of the nearest million stars would move it by ${Math.abs(fam(near.site).alone - f1.alone) < 0.005 ? "less than 1 point" : pts(fam(near.site).alone - f1.alone) + (Math.abs(Math.round((fam(near.site).alone - f1.alone) * 100)) === 1 ? " point" : " points")}.` : "");
    if (gal) B.det_gal = pct(1 - gal.site.predictive); if (art) B.det_art = pct(1 - art.site.predictive); if (near) B.det_near = pct(1 - near.site.predictive);
  }
  /* the joint scan */
  if (F.scan) {
    const S3 = F.scan, pr = d => (d.pn != null ? d.pn : d.pa), nb = (d, j) => (d.nb ? d.nb[j] : d.a[j]), st = (d, j) => (d.st ? d.st[j] : 0);
    const a = S3.map(d => nb(d, 0)), lead = j => d3.mean(S3, d => (nb(d, j) > st(d, j) && nb(d, j) > 1 - nb(d, j) - st(d, j) ? 1 : 0));
    B.scan_n = S3.length; B.scan_n_cap = S3.length === 400 ? "Four hundred" : d3.format(",")(S3.length);
    const upn = d3.mean(S3, d => (nb(d, 0) > pr(d) ? 1 : 0));
    B.scan_up = upn === 1 ? "all" : pct(upn); B.scan_lift = Math.round(d3.median(S3, d => nb(d, 0) - pr(d)) * 100);
    B.scan_med = pct(q(a, 0.5)); B.scan_lo = pct(q(a, 0.05)); B.scan_hi = pct(q(a, 0.95));
    B.scan_maj = pct(lead(0)); B.scan_maj_all = pct(lead(1)); B.scan_maj_obs = pct(lead(2));
    B.scan_prior_med = pct(d3.median(S3, pr)); B.own_prior = pct(f0.alone); B.own_post = pct(f1.alone);
    B.scan_below = pct(d3.mean(S3, d => (nb(d, 0) < f1.alone ? 1 : 0)));
  }
  /* leverage of each measured input (paired runs) */
  if (F.leverage) {
    const L = F.leverage, g = (k, f = "a") => (L[k] ? L[k][f] : 0), big = (...v) => v.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);
    const one = v => (Math.abs(v) < 0.005 ? "under half a point" : (v > 0 ? "+" : "−") + Math.abs(Math.round(v * 100)) + (Math.abs(Math.round(v * 100)) === 1 ? " point" : " points"));
    const rng = (a, b) => { const lo2 = Math.min(a, b), hi2 = Math.max(a, b), f = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(Math.round(v * 100)); return f(lo2) + " to " + f(hi2) + " points"; };
    B.lev_optical = cap(one(g("no optical galaxy limits (fp_kiii, tf_kiii)"))); B.lev_surveys = one(g("no galaxy surveys at all"));
    B.lev_radio = cap(one(g("no radio searches (seti_meta)")));
    B.lev_speed = one(big(g("settlement fronts at least 1% of light speed"), g("settlement fronts at most 0.1% of light speed")));
    B.lev_timing = cap(rng(g("life dated from LUCA (tau/T 0.03-0.06)"), g("life dated from accepted fossils (tau/T 0.16-0.20)")));
    B.lev_steps = rng(g("no hard steps at all"), g("three or four hard steps")) + ", between no hard steps and three or four";
    B.lev_cap = cap(one(big(g("planets certainly die young (p_cap_short = 1)"), g("planets live as long as their stars (p_cap_short = 0)"))));
    B.lev_cap_t = one(big(g("planets certainly die young (p_cap_short = 1)", "t"), g("planets live as long as their stars (p_cap_short = 0)", "t")));
    B.lev_mdwarf = one(big(g("red-dwarf planets dead (p_M_class = 0)"), g("red-dwarf planets alive (p_M_class = 1)")));
  }
  B.n_studies = word(8 + (F.wave2 || []).length);
  window.FERMI_B = B;
  document.querySelectorAll("[data-b]").forEach(el => {
    const v = B[el.dataset.b]; if (v == null) return;
    el.innerHTML = v;
    if (el.classList.contains("num") && !/^[\d+−<>≈]/.test(String(v))) el.classList.add("words");
  });
  /* each study chart links to its working paper and the second analysis of it */
  const PAPER = { flyby: ["flyby"], headstart: ["headstart"], "fp-hist": ["fp_kiii"], "kiii-limits": ["fp_kiii", "tf_kiii"], seti: ["seti_meta"], timeline: ["timing"], bmax: ["timing"], brains: ["convergence"], rank: ["mdwarf_early", "planet_lifetime"] };
  const PNAME = { fp_kiii: "ellipticals", tf_kiii: "spirals", mdwarf_early: "red dwarfs", planet_lifetime: "planet lifetimes" };
  Object.keys(PAPER).forEach(id => {
    const el = document.getElementById(id), fig = el && el.closest("figure"), cap = fig && fig.querySelector("figcaption"), ks = PAPER[id].filter(k => (F.papers || []).includes(k));
    if (!cap || !ks.length) return;
    const span = d3.select(cap).append("span").attr("class", "paperlink").text(ks.length > 1 ? " Working papers and second looks: " : " ");
    ks.forEach((k, i) => { if (i) span.append("span").text(", "); span.append("a").attr("href", "docs/" + k + ".html").attr("aria-label", (ks.length > 1 ? (PNAME[k] || k) + ": working paper and second look, " : "Working paper and second look: ") + (fig.querySelector(".figtitle") || cap).textContent.trim()).text(ks.length > 1 ? PNAME[k] || k : "Working paper and second look"); });
    span.append("span").text(".");
  });
  /* the working papers and the reference list. Both are also in the page as last built (for readers without scripts), so each is emptied first */
  const dl = d3.select("#doclinks"); dl.selectAll("*").remove();
  (F.docs || []).forEach(d => { const li = dl.append("li"); li.append("a").attr("href", d.href).text(d.title); if (d.note) li.append("span").text(" " + d.note); });
  /* each reference has the id "ref-<key>", so that a citation in the text can link to it. The list is inside a fold: a link to an entry
     opens the fold (Chromium does that by itself; the listener does it for the others, and then goes to the entry) */
  const rl = d3.select("#refs"); rl.selectAll("*").remove();
  (F.refs || []).forEach(r => { const li = rl.append("li").attr("id", "ref-" + r.key); if (r.url) li.append("a").attr("href", r.url).attr("rel", "noopener").text(r.cite); else li.text(r.cite); });
  const toRef = () => {
    if (location.hash.indexOf("#ref-") !== 0) return;
    const fold = document.getElementById("refs-fold"), el = document.getElementById(location.hash.slice(1));
    if (fold && el && !fold.open) { fold.open = true; el.scrollIntoView(); }
  };
  window.addEventListener("hashchange", toRef); toRef();
  /* the table of the eight measurements stands in a fold that the page carries open. On a phone, where the table is a stack of
     blocks some screens long, the fold starts closed: one line to tap. It is left open for a visit that links to the table or into it */
  if (window.matchMedia && window.matchMedia("(max-width: 699px)").matches) {
    const t = document.getElementById("studies-table"), to = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
    if (t && !(to && t.contains(to))) t.open = false;
  }
})();

/* Author-and-year citations in the text become links to their entries in the reference list.
   A citation is a first author's surname from the list, optional co-authors, and that entry's year, as in
   "Hanson and colleagues (2021)" or "(Lineweaver 2001; Madau 2023)". Text inside links, headings, buttons,
   fold summaries, charts and the list itself is left alone, and a name and year with no entry is left as it is. */
document.addEventListener("DOMContentLoaded", function () {
  const refs = (window.FERMI && window.FERMI.refs) || [], by = {}, names = new Set();
  refs.forEach(r => {
    const m = /^([^,(]+?),/.exec(r.cite), y = /\((\d{4}[a-z]?)\)/.exec(r.cite);
    if (!m || !y || !document.getElementById("ref-" + r.key)) return;
    const k = m[1].trim() + "|" + y[1];
    by[k] = k in by ? null : r.key; names.add(m[1].trim());
  });
  if (!names.size) return;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), cap = "[A-Z\\u00C0-\\u017E][\\p{L}’-]+";
  const re = new RegExp("(?<![\\p{L}-])(" + [...names].sort((a, b) => b.length - a.length).map(esc).join("|") + ")((?:’s)?(?:,? and " + cap + "|, " + cap + ")*(?: and colleagues)?(?:’s?)?[ \\u00A0]\\(?)(\\d{4}[a-z]?)((?:, \\d{4}[a-z]?)*)(\\)?)", "gu");
  const skip = "a, button, summary, h1, h2, h3, h4, svg, script, style, #refs, .tip, [role=status], [aria-live]";
  const roots = [...document.querySelectorAll("header.hero, main")], todo = [];
  roots.forEach(root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (/\d{4}/.test(n.nodeValue) && !n.parentElement.closest(skip) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    for (let n; (n = w.nextNode());) todo.push(n);
  });
  const link = (key, text) => { const a = document.createElement("a"); a.className = "cite"; a.href = "#ref-" + key; a.textContent = text; return a; };
  todo.forEach(node => {
    const s = node.nodeValue, out = []; let last = 0, m; re.lastIndex = 0;
    while ((m = re.exec(s))) {
      const key = by[m[1] + "|" + m[3]]; if (!key) continue;
      const open = m[2].endsWith("("), more = m[4] ? m[4].split(", ").slice(1) : [], closed = open && m[5] === ")";
      if (m.index > last) out.push(document.createTextNode(s.slice(last, m.index)));
      out.push(link(key, m[1] + m[2] + m[3] + (closed && !more.length ? ")" : "")));
      more.forEach(y => { const k2 = by[m[1] + "|" + y]; out.push(document.createTextNode(", ")); out.push(k2 ? link(k2, y) : document.createTextNode(y)); });
      if (more.length || !closed) out.push(document.createTextNode(m[5]));
      last = m.index + m[0].length;
    }
    if (!out.length) return;
    if (last < s.length) out.push(document.createTextNode(s.slice(last)));
    node.replaceWith(...out);
  });
  const fold = document.getElementById("refs-fold");
  if (fold) document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a.cite"); if (a) fold.open = true; });
});
