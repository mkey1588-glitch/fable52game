/*
 * The arena kit: one script on every arena page and every build the arena serves.
 *
 * 1. Analytics. PostHog, cookieless (memory persistence), no autocapture, no session recording,
 *    off on localhost. Named events only (object_action, past tense) and never free text: for the
 *    trip description it sends a length bucket, not the words.
 * 2. The arena's shared key, for builds that call Anthropic directly (the trip planners). Their
 *    calls go to /arena/api/claude, which adds the key on the server, so visitors don't need one.
 *    The key field is filled with a placeholder and hidden. The builds' own code is unchanged.
 */
(() => {
  if (window.__arenaKit) return;
  window.__arenaKit = true;
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const path = location.pathname.replace(/\/index\.html$/, "").replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  const parts = path.split("/").filter(Boolean); // ["arena", slug?, sub?]
  const test = parts[1] || null;
  const sub = parts[2] || null;
  const model = sub === "fable" || sub === "opus" ? sub : /^(fable|opus)-/.test(sub || "") ? sub.split("-")[0] : null;
  const pageType = !test ? "hub" : !sub ? "test" : model && (sub === "fable" || sub === "opus") ? "build" : /plan$/.test(sub) ? "plan" : "other";
  const embedded = window.top !== window;
  const base = { test, model, page_type: pageType, embedded };

  // ---- analytics -------------------------------------------------------------------------
  const queue = [];
  let ph = null;
  const capture = (event, props = {}) => {
    const p = { ...base, ...props };
    (window.__arenaEvents ||= []).push({ event, ...p }); // test hook; sends nothing by itself
    if (local) return;
    if (ph) ph.capture(event, p);
    else queue.push([event, p]);
  };
  window.arenaCapture = capture;

  const configP = fetch("/arena/api/config").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  configP.then((cfg) => {
    if (local || !cfg.posthogKey) return;
    const host = cfg.posthogHost;
    const s = document.createElement("script");
    s.async = true;
    s.src = host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js";
    s.onload = () => {
      if (!window.posthog || !window.posthog.init) return;
      window.posthog.init(cfg.posthogKey, {
        api_host: host,
        autocapture: false,
        capture_dead_clicks: false,
        capture_performance: false,
        capture_heatmaps: false,
        capture_pageview: false,
        capture_pageleave: true,
        persistence: "memory",
        disable_session_recording: true,
        disable_surveys: true,
        person_profiles: "identified_only",
      });
      window.posthog.register({ site: "asumacodes", area: "arena" });
      ph = window.posthog;
      for (const [e, p] of queue.splice(0)) ph.capture(e, p);
    };
    document.head.appendChild(s);
  });

  capture("page_viewed", { path });

  const bucket = (n) => (n === 0 ? "0" : n < 50 ? "1-49" : n < 150 ? "50-149" : n < 400 ? "150-399" : "400+");

  // Arena pages: which builds and plans people open, and links out.
  if (pageType !== "build") {
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      const url = new URL(a.href, location.href);
      const seg = url.pathname.split("/").filter(Boolean);
      if (url.host !== location.host) return capture("outbound_clicked", { destination: url.hostname });
      if (seg[0] !== "arena") return;
      if (seg[2] === "fable" || seg[2] === "opus") return capture("build_opened", { target_test: seg[1], target_model: seg[2], how: "full_screen" });
      if (seg[2] && /plan$/.test(seg[2])) return capture("plan_opened", { target_test: seg[1], target_model: seg[2].split("-")[0], run: /claude/.test(seg[2]) ? "inside_claude" : "outside_claude" });
      if (seg[1] && !seg[2]) return capture("test_opened", { target_test: seg[1] });
    }, true);
  }

  // Any build: the first real interaction, so a view can be told apart from a try.
  if (pageType === "build") {
    let touched = false;
    const first = () => {
      if (touched) return;
      touched = true;
      capture("build_interacted");
    };
    document.addEventListener("pointerdown", first, true);
    document.addEventListener("keydown", first, true);
  }

  // ---- the trip planners --------------------------------------------------------------------
  if (test === "trip-planner" && pageType === "build") {
    const T = {
      fable: { key: "#apiKey", hide: "#aiSetup, #aiNote", text: "#tripText", read: "#planBtn", questions: ".q", build: "#buildBtn", followText: "#followText", followGo: "#dock form.follow button[type=submit]", followChips: "#dock .sug", restart: "#newBtn", mic: "#micBtn", examples: "#tries button" },
      opus: { key: "#apiKey", hide: "#keyPanel", text: "#tripText", read: "#readBtn", questions: "#qWrap .q", build: "#planBtn", followText: "#fuText", followGo: "#fuBtn", followChips: "#fuSugg button", restart: "#restartBtn", mic: "#micBtn", examples: "#examples button" },
    }[model];
    if (T) {
      const $ = (s) => document.querySelector(s);
      const answered = new Set();
      let call = 0;

      // Route the build's Anthropic calls through the arena's key.
      configP.then((cfg) => {
        if (!cfg.proxy) return;
        const style = document.createElement("style");
        style.textContent = `${T.hide} { display: none !important; }`;
        document.head.appendChild(style);
        const fill = () => {
          const k = $(T.key);
          if (k && k.value !== "arena-shared") {
            k.value = "arena-shared";
            k.dispatchEvent(new Event("input", { bubbles: true }));
            k.dispatchEvent(new Event("change", { bubbles: true }));
          }
        };
        fill();
        setTimeout(fill, 600);
        document.addEventListener("click", fill, true);
      });
      const realFetch = window.fetch.bind(window);
      window.fetch = async (input, init = {}) => {
        const url = typeof input === "string" ? input : input && input.url;
        if (!url || !url.startsWith("https://api.anthropic.com/v1/messages")) return realFetch(input, init);
        const cfg = await configP;
        const n = ++call;
        const t0 = performance.now();
        let res;
        try {
          if (cfg.proxy) {
            const headers = { "content-type": "application/json" };
            res = await realFetch("/arena/api/claude", { method: "POST", body: init.body, headers, signal: init.signal });
          } else res = await realFetch(input, init);
        } catch (e) {
          capture("model_call_finished", { call: n, ok: false, status: 0, seconds: Math.round((performance.now() - t0) / 100) / 10, via: cfg.proxy ? "arena_key" : "own_key" });
          throw e;
        }
        let stop = null;
        try {
          stop = (await res.clone().json()).stop_reason ?? null;
        } catch {}
        capture("model_call_finished", { call: n, ok: res.ok, status: res.status, stop_reason: stop, seconds: Math.round((performance.now() - t0) / 100) / 10, via: cfg.proxy ? "arena_key" : "own_key" });
        return res;
      };

      let started = false;
      document.addEventListener("input", (e) => {
        if (!started && e.target.matches && e.target.matches(T.text)) {
          started = true;
          capture("trip_description_started");
        }
        const q = e.target.closest && e.target.closest(T.questions);
        if (q && e.target.matches("input, textarea")) {
          const i = [...document.querySelectorAll(T.questions)].indexOf(q);
          if (!answered.has(i)) {
            answered.add(i);
            capture("question_answered", { question: i + 1, how: "typed" });
          }
        }
      }, true);

      document.addEventListener("click", (e) => {
        const el = e.target.closest && e.target.closest("button, a");
        if (!el) return;
        const is = (s) => s && el.matches(s);
        const len = ($(T.text) || {}).value?.length ?? 0;
        if (is(T.read)) return capture("trip_read_clicked", { length: bucket(len) });
        if (is(T.build)) return capture("plan_clicked", { questions_answered: answered.size });
        if (is(T.followGo)) return capture("followup_sent", { how: "typed" });
        if (is(T.followChips)) return capture("followup_suggestion_picked");
        if (is(T.restart)) return capture("trip_restarted");
        if (is(T.mic)) return capture("voice_input_clicked");
        if (is(T.examples)) return capture("example_trip_picked");
        const q = el.closest(T.questions);
        if (q) {
          const i = [...document.querySelectorAll(T.questions)].indexOf(q);
          if (!answered.has(i)) {
            answered.add(i);
            capture("question_answered", { question: i + 1, how: "chip" });
          }
          return;
        }
        const label = (el.textContent || "").trim().toLowerCase();
        if (/save printable|print/.test(label) || el.id === "saveBtn" || el.id === "printBtn") return capture("plan_saved", { how: "printable" });
        if (/copy as text|copy/.test(label) || el.id === "copyBtn") return capture("plan_saved", { how: "copied" });
      }, true);

      document.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey && e.target.matches && e.target.matches(T.followText) && e.target.value.trim()) capture("followup_sent", { how: "enter" });
      }, true);
    }
  }
})();
