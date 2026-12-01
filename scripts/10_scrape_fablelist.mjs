import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const BASE = "https://fablelist.000ooo.ooo";
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const SECTIONS = [
  { id: "games", pathEn: "/games/", pathZh: "/zh/games/", label: "Games", track: "game" },
  { id: "world3d", pathEn: "/3d-worlds/", pathZh: "/zh/3d-worlds/", label: "3D Worlds & Scenes", track: "world3d" },
  { id: "tools", pathEn: "/web-and-tools/", pathZh: "/zh/web-and-tools/", label: "Web Pages & Tools", track: "tool_web" },
  { id: "animation", pathEn: "/animation/", pathZh: "/zh/animation/", label: "Animation & Film", track: "animation" },
  { id: "video_demo", pathEn: "/video-demos/", pathZh: "/zh/video-demos/", label: "Video Demos", track: "video_demo" },
];

async function fetchWithRetry(url, opts = {}, retries = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), opts.timeoutMs || 25000);
      const res = await fetch(url, {
        ...opts,
        signal: controller.signal,
        headers: {
          "User-Agent": UA,
          "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8",
          ...(opts.headers || {}),
        },
      });
      clearTimeout(timer);
      if (!res.ok && res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 700 * attempt));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 700 * attempt));
      }
    }
  }
  throw lastErr;
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function runOne() {
    while (true) {
      const idx = next++;
      if (idx >= items.length) break;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, runOne));
  return results;
}

function normUrl(raw) {
  if (!raw || typeof raw !== "string") return "";
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    let p = decodeURIComponent(u.pathname).replace(/\/index\.html?$/i, "").replace(/\/+$/, "");
    // Preserve query if meaningful (e.g. ?level= or ?v=), drop tracking utm
    for (const k of [...u.searchParams.keys()]) {
      if (/^utm_/i.test(k) || k === "ref") u.searchParams.delete(k);
    }
    const qs = u.searchParams.toString();
    return `${host}${p}${qs ? "?" + qs : ""}`.toLowerCase();
  } catch {
    return raw.trim().toLowerCase().replace(/\/+$/, "");
  }
}

function normRepo(raw) {
  if (!raw || typeof raw !== "string") return "";
  const m = raw.match(/github\.com\/([a-z0-9_.-]+)\/([a-z0-9_.-]+)/i);
  if (!m) return "";
  return `${m[1]}/${m[2].replace(/\.git$/i, "")}`.toLowerCase();
}

function extractTweetId(raw) {
  if (!raw || typeof raw !== "string") return "";
  const m = raw.match(/(?:x\.com|twitter\.com)\/[^/]+\/status\/(\d+)/i);
  return m ? m[1] : "";
}

function normTitle(s) {
  if (!s) return "";
  return s
    .toLowerCase()
    .replace(/[—–―:·|()[\]'"`.,!?/\\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function coreTitle(s) {
  if (!s) return "";
  const cut = s.split(/\s*[—–―:|·]\s*|\s+-\s+/)[0].trim();
  return normTitle(cut.length >= 4 ? cut : s);
}

function cleanHandle(s) {
  if (!s) return "";
  return s.toLowerCase().replace(/^@/, "").replace(/[^a-z0-9_.-]/g, "");
}

function extractHandlesFromExisting(g) {
  const handles = new Set();
  if (g.authorName) handles.add(cleanHandle(g.authorName));
  for (const u of [g.authorUrl, g.sourceRepoUrl, g.externalUrl]) {
    if (!u) continue;
    const xm = u.match(/(?:x\.com|twitter\.com)\/([a-z0-9_]+)/i);
    if (xm && !["status", "i", "intent"].includes(xm[1].toLowerCase())) handles.add(xm[1].toLowerCase());
    const gm = u.match(/github\.com\/([a-z0-9_.-]+)/i);
    if (gm) handles.add(gm[1].toLowerCase());
    const ghm = u.match(/([a-z0-9_-]+)\.github\.io/i);
    if (ghm) handles.add(ghm[1].toLowerCase());
  }
  handles.delete("");
  return handles;
}

function inferGameGenres(titleEn, descEn, titleZh, descZh) {
  const txt = `${titleEn || ""} ${descEn || ""} ${titleZh || ""} ${descZh || ""}`.toLowerCase();
  const scores = {
    shooter: 0,
    action: 0,
    racing: 0,
    strategy: 0,
    puzzle: 0,
    explore: 0,
  };

  if (/\b(fps|tps|shooter|shoot|bullet|hell|gun|rifle|pistol|sniper|tank|dogfight|shmup|doom|quake|roguelite shooter|turret)\b|射击|第一人称射击|弹幕|枪|炮|战机/i.test(txt)) {
    scores.shooter += 3;
  }
  if (/\b(racing|race|rally|drift|car|drive|driving|circuit|f1|kart|flight|fly|plane|aircraft|helicopter|boat|sailing|ship|tugboat|submarine|coaster|uno mille)\b|赛车|竞速|漂移|驾驶|赛道|飞行|航行|战舰|过山车/i.test(txt)) {
    scores.racing += 3;
  }
  if (/\b(strategy|tactic|tactical|tower defense|td|colony|tycoon|city builder|management|sim|simulator|deckbuilder|card|roguelike deck|chess|rts|idle|clicker|empire|economy|factory|automation|sudoku|civilization|farming)\b|策略|塔防|经营|模拟|卡牌|牌组|殖民|城建|棋|自动化|工厂|农场/i.test(txt)) {
    scores.strategy += 3;
  }
  if (/\b(puzzle|sokoban|tetris|match-3|minesweeper|2048|maze|labyrinth|riddle|nonogram|wordle|crossword|logic|cipher|optical|portal|sandbox puzzle|falling sand|rhythm|piano|music game|trivia)\b|解谜|益智|推箱|俄罗斯方块|迷宫|消除|扫雷|音游|节奏|落沙|机关/i.test(txt)) {
    scores.puzzle += 3;
  }
  if (/\b(explore|exploration|survival|climb|everest|mountain|open world|walk|walking|ocean|deep sea|island|garden|planet|universe|space exploration|sandbox|diorama|voyage)\b|探索|生存|攀登|开放世界|漫步|沙盒|微观|深海|宇宙|星际/i.test(txt)) {
    scores.explore += 2.5;
  }
  if (/\b(action|rpg|roguelike|roguelite|souls|parry|sword|knight|boss|combat|brawl|arena|fighter|fighting|platformer|metroidvania|dungeon|slash|hack|arcade|dodge|survive|zombie|monster|horror|escape)\b|动作|格斗|弹反|骑士|地牢|肉鸽|平台跳跃|跑酷|恐怖|潜行|清版|竞技场/i.test(txt)) {
    scores.action += 2.5;
  }

  const ranked = Object.entries(scores)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0) return ["action"];
  const top = [ranked[0][0]];
  if (ranked[1] && ranked[1][1] >= ranked[0][1] - 0.5 && ranked[1][1] >= 2.5) {
    top.push(ranked[1][0]);
  }
  return top;
}

function classifyVideoDemoTheme(item) {
  const txt = `${item.titleEn} ${item.descriptionEn} ${item.titleZh} ${item.descriptionZh}`.toLowerCase();
  if (/\b(fps|rpg|game|boss|shooter|racing|puzzle|platformer|arcade|roguelike|chess|card|multiplayer)\b|游戏|射击|解谜|关卡|跑酷|肉鸽|赛车/i.test(txt)) {
    return "game_concept";
  }
  if (/\b(3d|shader|webgl|three\.js|blender|world|city|terrain|ocean|lighting|raymarch|gaussian)\b|3d|场景|渲染|着色器|光影|世界/i.test(txt)) {
    return "3d_scene";
  }
  if (/\b(tool|editor|daw|synth|studio|ide|os|desktop|ui|chart|visualizer|dashboard|app|calculator|converter)\b|工具|编辑器|界面|系统|合成器|画板/i.test(txt)) {
    return "ui_tool";
  }
  if (/\b(physics|fluid|cloth|particle|simulation|cellular|boids|ecosystem|gravity|sandbox)\b|物理|流体|模拟|粒子|生态|沙盒/i.test(txt)) {
    return "simulation_physics";
  }
  if (/\b(film|animation|movie|short|music video|story|dragon|kinetic)\b|短片|动画|电影|叙事/i.test(txt)) {
    return "animation_art";
  }
  return "other";
}

function parseDetailHtml(html) {
  const $ = cheerio.load(html);
  const h1 = $("h1").first().text().trim();
  const lead = $("p.lead").first().text().trim();
  const note = $("p.note").first().text().trim();
  const imgSrc = $(".detail .shot img").attr("src") || "";

  let jsonLd = null;
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const obj = JSON.parse($(el).html() || "{}");
      if (obj["@type"] && obj["@type"] !== "BreadcrumbList") jsonLd = obj;
    } catch {}
  });

  let openUrl = null;
  let tweetUrl = null;
  let sourceRepoUrl = null;
  $(".detail .btns a").each((_, el) => {
    const href = $(el).attr("href");
    const txt = $(el).text().trim();
    if (!href) return;
    if (/open it|打开|試す|プレイ/i.test(txt) || (!$(el).hasClass("ghost") && !/x\.com|twitter\.com|\/prompts\//i.test(href))) {
      if (!openUrl && !/\/prompts\//i.test(href)) openUrl = href;
    } else if (/on X|X 上/i.test(txt) || /(?:x|twitter)\.com\/.+\/status\//i.test(href)) {
      if (!tweetUrl) tweetUrl = href;
    } else if (/^source$/i.test(txt) || /源码|源代码/i.test(txt)) {
      sourceRepoUrl = href;
    }
  });

  const facts = {};
  let creatorUrl = null;
  $(".detail .facts li").each((_, el) => {
    const spans = $(el).find("> span");
    if (spans.length >= 2) {
      const k = $(spans[0]).text().trim();
      const v = $(spans[1]).text().trim();
      facts[k] = v;
      const aHref = $(spans[1]).find("a").attr("href");
      if (aHref && /Creator|作者/i.test(k)) creatorUrl = aHref;
    }
  });

  const sampleSnippet = $(".sample, pre.prompt, .prompt-sample").first().text().trim() || null;

  return { h1, lead, note, imgSrc, jsonLd, openUrl, tweetUrl, sourceRepoUrl, creatorUrl, facts, sampleSnippet };
}

async function parseSectionCards(section) {
  const [enHtml, zhHtml] = await Promise.all([
    fetchWithRetry(`${BASE}${section.pathEn}`).then((r) => r.text()),
    fetchWithRetry(`${BASE}${section.pathZh}`).then((r) => r.text()),
  ]);

  const $en = cheerio.load(enHtml);
  const $zh = cheerio.load(zhHtml);

  const zhCardsBySlug = new Map();
  $zh(".grid .card").each((_, el) => {
    const href = $zh(el).find("a.body").attr("href") || "";
    const m = href.match(/\/w\/([^/]+)\/?/);
    if (!m) return;
    const slug = m[1];
    zhCardsBySlug.set(slug, {
      titleZh: $zh(el).find("h3").text().trim(),
      metaZh: $zh(el).find(".meta").text().trim(),
    });
  });

  const cards = [];
  $en(".grid .card").each((idx, el) => {
    const href = $en(el).find("a.body").attr("href") || "";
    const m = href.match(/\/w\/([^/]+)\/?/);
    if (!m) return;
    const slug = m[1];
    const titleEn = $en(el).find("h3").text().trim();
    const meta = $en(el).find(".meta").text().trim();
    const imgSrc = $en(el).find("img").attr("src") || "";
    const ctaHref = $en(el).find("a.cta-line").attr("href") || "";
    const ctaText = $en(el).find("a.cta-line").text().trim();
    const zh = zhCardsBySlug.get(slug) || {};

    cards.push({
      slug,
      sectionId: section.id,
      sectionLabel: section.label,
      track: section.track,
      sectionRank: idx + 1,
      isNew: /\bNEW\b/i.test(meta),
      titleEn,
      titleZh: zh.titleZh || titleEn,
      imgSrc,
      ctaHref: ctaHref || null,
      ctaText: ctaText || null,
      hasFreeCreatorPrompt: Boolean(ctaHref && /(?:x|twitter)\.com/i.test(ctaHref)),
      freePromptUrl: ctaHref && /(?:x|twitter)\.com/i.test(ctaHref) ? ctaHref : null,
    });
  });

  return cards;
}

async function main() {
  console.log("[1/5] Scraping all 5 FableList section pages (EN & ZH)...");
  const sectionLists = await Promise.all(SECTIONS.map(parseSectionCards));
  const rawCards = sectionLists.flat();

  // Deduplicate within fablelist just in case
  const bySlug = new Map();
  for (const c of rawCards) {
    if (!bySlug.has(c.slug)) bySlug.set(c.slug, c);
  }
  const uniqueCards = [...bySlug.values()];
  console.log(
    `Fetched section counts: ${SECTIONS.map((s, i) => `${s.id}=${sectionLists[i].length}`).join(", ")} -> unique=${uniqueCards.length}`
  );

  console.log(`[2/5] Fetching EN + ZH detail pages for all ${uniqueCards.length} entries (concurrency 12)...`);
  let done = 0;
  const detailed = await runPool(uniqueCards, 12, async (card) => {
    const [enHtml, zhHtml] = await Promise.all([
      fetchWithRetry(`${BASE}/w/${card.slug}/`).then((r) => r.text()),
      fetchWithRetry(`${BASE}/zh/w/${card.slug}/`).then((r) => r.text()),
    ]);
    const en = parseDetailHtml(enHtml);
    const zh = parseDetailHtml(zhHtml);
    const ld = en.jsonLd || {};
    const zld = zh.jsonLd || {};

    const gifPath = en.imgSrc || card.imgSrc || "";
    const gifIdMatch = gifPath.match(/\/g\/([^/.]+)\./);
    const gifId = gifIdMatch ? gifIdMatch[1] : card.slug;

    const xLikes = Number(
      ld.interactionStatistic?.userInteractionCount ??
        String(en.facts["Likes on X"] || "0").replace(/[^\d]/g, "")
    ) || 0;

    const creatorHandle = ld.creator?.name || en.facts["Creator"] || "";
    const creatorUrl = ld.creator?.url || en.creatorUrl || null;
    const openUrl = ld.sameAs || en.openUrl || null;
    const tweetUrl = en.tweetUrl || (ld["@type"] === "VideoObject" ? ld.contentUrl : null) || null;
    const addedDate = ld.uploadDate || en.facts["Added"] || null;
    const model = en.facts["Model"] || "Claude Fable 5.2";

    done++;
    if (done % 60 === 0 || done === uniqueCards.length) {
      console.log(`  Parsed ${done}/${uniqueCards.length} detail pages...`);
    }

    return {
      slug: card.slug,
      sectionId: card.sectionId,
      sectionLabel: card.sectionLabel,
      track: card.track,
      sectionRank: card.sectionRank,
      isNew: card.isNew,
      titleEn: ld.name || en.h1 || card.titleEn,
      titleZh: zld.name || zh.h1 || card.titleZh,
      descriptionEn: ld.description || en.lead || "",
      descriptionZh: zld.description || zh.lead || "",
      rankNoteEn: en.note || "",
      gifPath,
      gifUrl: gifPath ? (gifPath.startsWith("http") ? gifPath : `${BASE}${gifPath}`) : null,
      gifId,
      localThumbUrl: gifPath ? `/thumbs/fl-${gifId}.gif` : null,
      fablelistUrl: `${BASE}/w/${card.slug}/`,
      openUrl,
      tweetUrl,
      sourceRepoUrl: en.sourceRepoUrl || null,
      creatorHandle,
      creatorUrl,
      xLikes,
      addedDate,
      model,
      sampleSnippet: en.sampleSnippet || zh.sampleSnippet || null,
      freePromptUrl: card.freePromptUrl,
      schemaType: ld["@type"] || null,
    };
  });

  await fsp.writeFile(path.join(ROOT, "data/fablelist-raw.json"), JSON.stringify({ scrapedAt: new Date().toISOString(), total: detailed.length, entries: detailed }, null, 2));
  console.log(`Saved data/fablelist-raw.json (${detailed.length} entries).`);

  console.log("[3/5] Downloading GIF thumbnails into public/thumbs/...");
  const gifTasks = [];
  const seenGifs = new Set();
  for (const item of detailed) {
    if (!item.gifUrl || !item.localThumbUrl || seenGifs.has(item.localThumbUrl)) continue;
    seenGifs.add(item.localThumbUrl);
    const dest = path.join(ROOT, "public", item.localThumbUrl.replace(/^\/+/, ""));
    gifTasks.push({ url: item.gifUrl, dest });
  }
  let gifDone = 0;
  let gifBytes = 0;
  await runPool(gifTasks, 10, async (t) => {
    if (fs.existsSync(t.dest) && fs.statSync(t.dest).size > 500) {
      gifBytes += fs.statSync(t.dest).size;
    } else {
      try {
        const res = await fetchWithRetry(t.url, { timeoutMs: 25000 });
        if (res.ok) {
          const buf = Buffer.from(await res.arrayBuffer());
          await fsp.mkdir(path.dirname(t.dest), { recursive: true });
          await fsp.writeFile(t.dest, buf);
          gifBytes += buf.length;
        }
      } catch {}
    }
    gifDone++;
    if (gifDone % 80 === 0 || gifDone === gifTasks.length) {
      console.log(`  GIFs ready: ${gifDone}/${gifTasks.length}`);
    }
  });

  console.log("[4/5] Deduplicating FableList works against V1 112-game catalog...");
  const baseCatalog = JSON.parse(await fsp.readFile(path.join(ROOT, "data/catalog.v1-112.backup.json"), "utf8"));
  const existingGames = baseCatalog.games.map((g) => ({ ...g }));

  // Build indices on existing 112 games
  const repoCounts = new Map();
  const extUrlCounts = new Map();
  for (const g of existingGames) {
    const r = normRepo(g.sourceRepoUrl);
    if (r) repoCounts.set(r, (repoCounts.get(r) || 0) + 1);
    const eu = normUrl(g.externalUrl);
    if (eu) extUrlCounts.set(eu, (extUrlCounts.get(eu) || 0) + 1);
    g.sources = ["aiarcade"];
    g.track = g.track || "game";
  }

  const bySlugExisting = new Map(existingGames.map((g) => [g.slug, g]));
  const matches = [];
  const netNewLive = [];
  const videoDemosRaw = [];
  const usedSlugs = new Set(existingGames.map((g) => g.slug));

  const liveEntries = detailed.filter((d) => d.track !== "video_demo");
  const videoEntries = detailed.filter((d) => d.track === "video_demo");

  function findMatchInExisting(fl) {
    const flOpen = normUrl(fl.openUrl);
    const flRepo = normRepo(fl.sourceRepoUrl || (fl.openUrl?.includes("github.com") ? fl.openUrl : ""));
    const flTweet = extractTweetId(fl.tweetUrl);
    const flTEn = normTitle(fl.titleEn);
    const flTZh = normTitle(fl.titleZh);
    const flCore = coreTitle(fl.titleEn);
    const flHandle = cleanHandle(fl.creatorHandle);

    // 1. Live external URL exact match (or external repo-subpath match)
    if (flOpen) {
      for (const g of existingGames) {
        const gExt = normUrl(g.externalUrl);
        if (gExt && gExt === flOpen) return { game: g, reason: "live_url" };
        // Also match if openUrl is a known claude artifact or vercel/gh-pages and authorUrl equals it
        const gAuth = normUrl(g.authorUrl);
        if (gAuth && gAuth === flOpen && extUrlCounts.get(gAuth) !== 0) {
          return { game: g, reason: "author_url_as_live" };
        }
      }
    }

    // 2. X/Twitter status ID match
    if (flTweet) {
      for (const g of existingGames) {
        if (extractTweetId(g.authorUrl) === flTweet) {
          return { game: g, reason: "tweet_id" };
        }
      }
    }

    // 3. Unique single-game GitHub repository match (exclude monorepos shared by >=2 existing games)
    if (flRepo && repoCounts.get(flRepo) === 1) {
      for (const g of existingGames) {
        if (normRepo(g.sourceRepoUrl) === flRepo) {
          return { game: g, reason: "single_repo" };
        }
      }
    }

    // 4. Exact normalized title or slug match (len >= 4)
    for (const g of existingGames) {
      if (g.slug === fl.slug) return { game: g, reason: "exact_slug" };
      const gTEn = normTitle(g.title);
      const gTZh = normTitle(g.titleZh);
      if (flTEn.length >= 4 && (gTEn === flTEn || (gTZh && gTZh === flTEn))) {
        return { game: g, reason: "exact_title_en" };
      }
      if (flTZh.length >= 4 && ((gTZh && gTZh === flTZh) || gTEn === flTZh)) {
        return { game: g, reason: "exact_title_zh" };
      }
    }

    // 5. Core title prefix + matching creator handle
    if (flCore.length >= 5 && flHandle) {
      for (const g of existingGames) {
        const gCore = coreTitle(g.title);
        if (gCore && gCore === flCore) {
          const handles = extractHandlesFromExisting(g);
          for (const h of handles) {
            if (h === flHandle || h.includes(flHandle) || flHandle.includes(h)) {
              return { game: g, reason: "core_title_and_creator" };
            }
          }
        }
      }
    }

    return null;
  }

  for (const fl of liveEntries) {
    const m = findMatchInExisting(fl);
    if (m) {
      const g = m.game;
      if (!g.sources.includes("fablelist")) g.sources.push("fablelist");
      // Record primary or additional fablelist match (prefer highest xLikes if somehow matched twice)
      if (!g.fablelistSlug || fl.xLikes > (g.xLikes || 0)) {
        g.fablelistSlug = fl.slug;
        g.fablelistSection = fl.sectionId;
        g.fablelistUrl = fl.fablelistUrl;
        g.fablelistGifUrl = fl.localThumbUrl;
        g.xLikes = fl.xLikes;
        g.tweetUrl = fl.tweetUrl || g.tweetUrl || null;
        g.creatorHandle = fl.creatorHandle || null;
        g.fablelistAddedAt = fl.addedDate || null;
        if (!g.sourceRepoUrl && fl.sourceRepoUrl) g.sourceRepoUrl = fl.sourceRepoUrl;
        if (!g.externalUrl && fl.openUrl) g.externalUrl = fl.openUrl;
        if (!g.promptText && fl.sampleSnippet) {
          g.promptText = fl.sampleSnippet;
          g.hasPrompt = true;
        }
      }
      matches.push({
        fablelistSlug: fl.slug,
        fablelistTitle: fl.titleEn,
        fablelistSection: fl.sectionId,
        matchedExistingSlug: g.slug,
        matchedExistingTitle: g.title,
        reason: m.reason,
        xLikes: fl.xLikes,
      });
    } else {
      let newSlug = fl.slug;
      if (usedSlugs.has(newSlug)) newSlug = `fl-${fl.slug}`;
      usedSlugs.add(newSlug);

      let genres;
      if (fl.sectionId === "world3d") {
        genres = ["world3d"];
        if (/walk|explore|tour|open world|city|forest|ocean|island|漫步|探索/i.test(`${fl.titleEn} ${fl.descriptionEn}`)) {
          genres.push("explore");
        }
      } else if (fl.sectionId === "tools") {
        genres = ["tools"];
      } else if (fl.sectionId === "animation") {
        genres = ["animation"];
      } else {
        genres = inferGameGenres(fl.titleEn, fl.descriptionEn, fl.titleZh, fl.descriptionZh);
      }

      const newEntry = {
        slug: newSlug,
        title: fl.titleEn,
        titleZh: fl.titleZh || fl.titleEn,
        tagline: fl.descriptionEn,
        taglineZh: fl.descriptionZh || fl.descriptionEn,
        thumbnailUrl: fl.localThumbUrl || "/favicon.svg",
        fileSizeKb: null,
        buildTimeMinutes: null,
        playCount: fl.xLikes,
        xLikes: fl.xLikes,
        isFeatured: 0,
        modelVersion: fl.model || "Claude Fable 5.2",
        authorName: fl.creatorHandle || "Community Creator",
        createdAt: fl.addedDate ? `${fl.addedDate}T00:00:00.000Z` : new Date().toISOString(),
        techTags: [fl.sectionLabel],
        genres,
        track: fl.track,
        hasPrompt: Boolean(fl.sampleSnippet || fl.freePromptUrl),
        external: true,
        platform: "desktop",
        isNew: Boolean(fl.isNew),
        videoUrl: null,
        recipes: [],
        hostingType: "author-hosted",
        sandboxUrl: null,
        externalUrl: fl.openUrl,
        embeddable: true,
        sourceRepoUrl: fl.sourceRepoUrl || (/github\.com\/[^/]+\/[^/]+$/i.test(fl.openUrl || "") ? fl.openUrl : null),
        authorUrl: fl.creatorUrl || fl.tweetUrl || fl.fablelistUrl,
        tweetUrl: fl.tweetUrl || null,
        creatorHandle: fl.creatorHandle || null,
        fablelistSlug: fl.slug,
        fablelistSection: fl.sectionId,
        fablelistUrl: fl.fablelistUrl,
        fablelistAddedAt: fl.addedDate || null,
        sources: ["fablelist"],
        license: null,
        controlsGuide: null,
        orientation: "landscape",
        touch: 0,
        nextSlug: null,
        skills: [],
        alternatives: [],
        apiCost: null,
        likes: fl.xLikes,
        promptText: fl.sampleSnippet || (fl.freePromptUrl ? `Creator shared prompt on X: ${fl.freePromptUrl}` : null),
        aboutHtml: fl.descriptionEn ? `<p>${fl.descriptionEn}</p><p class="mono" style="opacity:0.75">${fl.rankNoteEn}</p>` : "",
        guideHtml: "",
        controls: [],
        faqItems: [],
      };
      netNewLive.push(newEntry);
    }
  }

  // Handle Video Demos (and check if any video demo tweetId matches an existing live work)
  const tweetToLiveSlug = new Map();
  for (const g of [...existingGames, ...netNewLive]) {
    const tid = extractTweetId(g.tweetUrl || g.authorUrl);
    if (tid) tweetToLiveSlug.set(tid, g.slug);
  }
  for (const vd of videoEntries) {
    const tid = extractTweetId(vd.tweetUrl);
    const linkedLiveSlug = tid ? tweetToLiveSlug.get(tid) || null : null;
    videoDemosRaw.push({
      slug: vd.slug,
      title: vd.titleEn,
      titleZh: vd.titleZh || vd.titleEn,
      description: vd.descriptionEn,
      descriptionZh: vd.descriptionZh || vd.descriptionEn,
      theme: classifyVideoDemoTheme(vd),
      thumbnailUrl: vd.localThumbUrl,
      tweetUrl: vd.tweetUrl,
      creatorHandle: vd.creatorHandle,
      creatorUrl: vd.creatorUrl,
      xLikes: vd.xLikes,
      addedDate: vd.addedDate,
      isNew: vd.isNew,
      fablelistUrl: vd.fablelistUrl,
      linkedLiveSlug,
    });
  }

  const allCatalogGames = [...existingGames, ...netNewLive];
  // Link nextSlug cleanly
  for (let i = 0; i < allCatalogGames.length; i++) {
    if (!allCatalogGames[i].nextSlug) {
      allCatalogGames[i].nextSlug = allCatalogGames[(i + 1) % allCatalogGames.length].slug;
    }
  }

  const genreIds = ["shooter", "action", "racing", "strategy", "puzzle", "explore", "world3d", "tools", "animation"];
  const categoryCounts = {
    all: allCatalogGames.length,
    new: allCatalogGames.filter((g) => g.isNew).length,
  };
  for (const gid of genreIds) {
    categoryCounts[gid] = allCatalogGames.filter((g) => (g.genres || []).includes(gid)).length;
  }

  const sourceCounts = {
    aiarcadeOnly: allCatalogGames.filter((g) => g.sources.length === 1 && g.sources[0] === "aiarcade").length,
    both: allCatalogGames.filter((g) => g.sources.includes("aiarcade") && g.sources.includes("fablelist")).length,
    fablelistIncremental: allCatalogGames.filter((g) => g.sources.length === 1 && g.sources[0] === "fablelist").length,
  };

  const netNewBySection = {};
  for (const item of netNewLive) {
    netNewBySection[item.fablelistSection] = (netNewBySection[item.fablelistSection] || 0) + 1;
  }

  const mergeReport = {
    mergedAt: new Date().toISOString(),
    aiarcadeOriginalCount: existingGames.length,
    fablelistTotalScraped: detailed.length,
    fablelistLiveTotal: liveEntries.length,
    fablelistVideoDemosTotal: videoEntries.length,
    matchedOverlapCount: matches.length,
    matchedUniqueExistingCount: new Set(matches.map((m) => m.matchedExistingSlug)).size,
    netNewLiveAdded: netNewLive.length,
    netNewBySection,
    unifiedLiveTotal: allCatalogGames.length,
    sourceCounts,
    categoryCounts,
    matches,
  };

  const updatedCatalog = {
    ...baseCatalog,
    scrapedAt: new Date().toISOString(),
    sources: ["https://aiarcade.games", BASE],
    totalGames: allCatalogGames.length,
    selfHostedCount: allCatalogGames.filter((g) => g.hostingType === "self-hosted").length,
    authorHostedCount: allCatalogGames.filter((g) => g.hostingType === "author-hosted").length,
    videoDemosCount: videoDemosRaw.length,
    sourceCounts,
    categoryCounts,
    games: allCatalogGames,
  };

  await fsp.writeFile(path.join(ROOT, "data/fablelist-merge-report.json"), JSON.stringify(mergeReport, null, 2));
  await fsp.writeFile(
    path.join(ROOT, "data/video-demos.json"),
    JSON.stringify(
      {
        scrapedAt: new Date().toISOString(),
        total: videoDemosRaw.length,
        byTheme: videoDemosRaw.reduce((acc, v) => {
          acc[v.theme] = (acc[v.theme] || 0) + 1;
          return acc;
        }, {}),
        items: videoDemosRaw,
      },
      null,
      2
    )
  );
  await fsp.writeFile(path.join(ROOT, "data/catalog.json"), JSON.stringify(updatedCatalog, null, 2));

  console.log("\n[5/5] MERGE COMPLETE!");
  console.log("  FableList raw:", detailed.length, `(Live=${liveEntries.length}, VideoDemos=${videoEntries.length})`);
  console.log("  Matched overlaps with V1 112:", matches.length, `(unique V1 games enriched=${mergeReport.matchedUniqueExistingCount})`);
  console.log("  Net-new live works added:", netNewLive.length, netNewBySection);
  console.log("  Unified Live Catalog total:", allCatalogGames.length);
  console.log("  Source breakdown:", sourceCounts);
  console.log("  Category counts:", categoryCounts);
  console.log(`  GIF cache size: ${(gifBytes / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error("FATAL in 10_scrape_fablelist:", err);
  process.exit(1);
});
