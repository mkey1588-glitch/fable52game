/* The rows for the fourteen further studies; content comes from FERMI.wave2 (written by build_data.py from study_cards.json).
   Each entry has key, title, finding and href, and either the present fields (group, limits, prior_work, revisions, checked)
   or the earlier single field (detail). Entries are drawn under three group headings in a fixed order; an entry that names no
   known group is drawn first, under no heading, so a list written the earlier way gives plain rows and no headings at all.
   Every row has the id "study-<key>", so that the text can link to one study.
   The page carries the rows as last built (bake.js), for readers without scripts, so the grid is emptied before it is filled.
   The visible text of a row's link is "Working paper"; its aria-label gives the whole of it, with the study's title.
   The last block fills the key of the chart of well-known views; the explanation that is ruled out gets its hatched swatch
   there too, and is marked "(ruled out)" as it is in every other key. */
(function () {
  const W = (window.FERMI.wave2 || []), grid = d3.select("#wave2-grid");
  grid.selectAll("*").remove();
  const GROUPS = [["spread", "Do civilizations keep spreading?"], ["life", "How hard is the road from a bare planet to intelligence?"], ["here", "Could they be out there, or even here, without our noticing?"]];
  /* the one-line label under a finding: what the second look did with this study (the section's opening paragraph says it in full) */
  const CHECKED = {
    "checked": "Checked again",
    "revised, not rechecked": "Revised, not rechecked",
    "not checked": "Not checked again",
  };
  /* the three paragraphs of the fold, each opening with its label; a paragraph whose field is empty is left out */
  const PARTS = [["limits", "The numbers, and what is untested."], ["prior_work", "Earlier work."], ["revisions", "What the second look corrected."]];
  const has = v => typeof v === "string" && v.trim() !== "";
  const known = s => GROUPS.some(g => g[0] === s.group);

  function row(s) {
    const c = grid.append("div").attr("class", "study").attr("id", "study-" + s.key);
    c.append("h4").text(s.title);
    c.append("p").attr("class", "finding").html(s.finding);
    /* data-checked repeats the value from the data ("checked", "revised, not rechecked" or "not checked"), for the stylesheet */
    const state = String(s.checked == null ? "" : s.checked).trim().toLowerCase();
    if (CHECKED[state]) c.append("span").attr("class", "chk").attr("data-checked", state).text(CHECKED[state]);
    const parts = PARTS.filter(p => has(s[p[0]]));
    if (parts.length || has(s.detail)) {
      const d = c.append("details");
      d.append("summary").attr("aria-label", "What this study can’t show, and the mistakes I fixed: " + s.title).text("What this study can’t show, and the mistakes I fixed");
      if (parts.length) parts.forEach(([k, label]) => s[k].split(/\n\s*\n/).filter(has).forEach((t, i) => d.append("p").html((i ? "" : "<b>" + label + "</b> ") + t.trim())));
      else d.append("p").html(s.detail);
    }
    if (s.href) c.append("p").attr("class", "paperlink").append("a").attr("href", s.href).attr("aria-label", "Working paper and second look: " + s.title).text("Working paper");
  }

  W.filter(s => !known(s)).forEach(row);
  GROUPS.forEach(([g, heading]) => {
    const rows = W.filter(s => s.group === g);
    if (!rows.length) return;
    grid.append("h3").attr("class", "studygroup").text(heading);
    rows.forEach(row);
  });
  if (!W.length) d3.select("#wave2").style("display", "none");

  if (window.FERMI_UI) {
    const el = d3.select("#camps-legend").attr("role", "list");
    window.FERMI.model.classes.forEach(c => {
      const s = el.append("span").attr("role", "listitem");
      s.append("i").style("background", window.FERMI_UI.swatch(c));
      s.append("span").text(window.FERMI_UI.SHORT[c] + (c === "excluded" ? " (ruled out)" : ""));
    });
  }
})();
