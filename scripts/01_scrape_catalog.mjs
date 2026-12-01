import fs from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";

const BASE = "https://aiarcade.games";
const ROOT = process.cwd();
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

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
        await new Promise((r) => setTimeout(r, 800 * attempt));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
  }
  throw lastErr;
}

function extractNextF(html) {
  const $ = cheerio.load(html);
  const chunks = [];
  const fakeSelf = {
    __next_f: {
      push: (c) => chunks.push(c),
    },
  };
  $("script").each((_, el) => {
    const t = $(el).html() || "";
    if (t.includes("self.__next_f.push")) {
      try {
        new Function("self", t)(fakeSelf);
      } catch {
        // Ignore malformed inline chunk
      }
    }
  });
  return chunks.map((c) => c[1] || "").join("");
}

function parseRscLinesAndTextChunks(rsc) {
  const textChunks = {};
  const lines = {};
  let pos = 0;
  while (pos < rsc.length) {
    const colon = rsc.indexOf(":", pos);
    if (colon === -1) break;
    const id = rsc.slice(pos, colon);
    if (/^[0-9a-f]+$/i.test(id) && rsc[colon + 1] === "T") {
      const comma = rsc.indexOf(",", colon + 2);
      if (comma === -1) break;
      const byteLen = parseInt(rsc.slice(colon + 2, comma), 16);
      const restBuf = Buffer.from(rsc.slice(comma + 1), "utf8");
      const content = restBuf.subarray(0, byteLen).toString("utf8");
      textChunks[id] = content;
      pos = comma + 1 + content.length;
      if (rsc[pos] === "\n") pos++;
    } else {
      const nl = rsc.indexOf("\n", pos);
      const line = nl === -1 ? rsc.slice(pos) : rsc.slice(pos, nl);
      if (id && !id.includes("{") && !id.includes("[")) {
        lines[id] = line.slice(colon - pos + 1);
      }
      if (nl === -1) break;
      pos = nl + 1;
    }
  }
  return { textChunks, lines };
}

function extractBalancedJson(str, startIdx) {
  const openCh = str[startIdx];
  const closeCh = openCh === "[" ? "]" : "}";
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
    } else {
      if (ch === '"') inStr = true;
      else if (ch === openCh) depth++;
      else if (ch === closeCh) {
        depth--;
        if (depth === 0) {
          return JSON.parse(str.slice(startIdx, i + 1));
        }
      }
    }
  }
  throw new Error(`Unbalanced JSON starting at ${startIdx}`);
}

function extractJsonArrayByKey(str, key) {
  const idx = str.indexOf(key);
  if (idx === -1) return null;
  const arrStart = str.indexOf("[", idx);
  return extractBalancedJson(str, arrStart);
}

function extractObjectContaining(str, marker) {
  const idx = str.indexOf(marker);
  if (idx === -1) return null;
  let searchEnd = idx;
  while (searchEnd >= 0) {
    const start = str.lastIndexOf('{"slug":', searchEnd);
    if (start === -1) break;
    try {
      const parsed = extractBalancedJson(str, start);
      if (parsed && typeof parsed === "object" && "slug" in parsed && "playUrl" in parsed) {
        return parsed;
      }
    } catch {
      // Keep searching earlier
    }
    searchEnd = start - 1;
  }
  return null;
}

function resolveRef(val, textChunks) {
  if (typeof val === "string" && /^\$[0-9a-f]+$/i.test(val)) {
    const id = val.slice(1);
    if (id in textChunks) return textChunks[id];
  }
  return val;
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

async function downloadFileIfMissingOrDownload(urlPath, destAbsPath) {
  const fullUrl = urlPath.startsWith("http") ? urlPath : `${BASE}${urlPath}`;
  await fs.mkdir(path.dirname(destAbsPath), { recursive: true });
  const res = await fetchWithRetry(fullUrl, { timeoutMs: 30000 });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${fullUrl}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(destAbsPath, buf);
  return buf.length;
}

function parseHomepage(html, isZh = false) {
  const rsc = extractNextF(html);
  const { textChunks } = parseRscLinesAndTextChunks(rsc);

  // First "games":[ is the featured carousel; second "games":[ is the full 112-game catalog
  const firstIdx = rsc.indexOf('"games":[');
  const featured = firstIdx !== -1 ? extractJsonArrayByKey(rsc.slice(firstIdx), '"games":[') || [] : [];
  const secondIdx = firstIdx !== -1 ? rsc.indexOf('"games":[', firstIdx + 10) : -1;
  const rawGames = secondIdx !== -1 ? extractJsonArrayByKey(rsc.slice(secondIdx), '"games":[') || [] : [];

  const games = rawGames.map((g) => {
    if (typeof g === "string" && g.startsWith("$")) {
      const m = g.match(/games:(\d+)$/);
      if (m && featured[Number(m[1])]) return featured[Number(m[1])];
    }
    return g;
  });

  // Home FAQ from JSON-LD in textChunks or raw HTML
  let faqItems = [];
  for (const chunk of Object.values(textChunks)) {
    if (chunk.includes('"FAQPage"') && chunk.includes('"mainEntity"')) {
      try {
        const parsed = JSON.parse(chunk);
        faqItems = (parsed.mainEntity || []).map((q) => ({
          question: q.name,
          answer: q.acceptedAnswer?.text || "",
        }));
      } catch {
        // ignore
      }
    }
  }
  if (faqItems.length === 0) {
    const $ = cheerio.load(html);
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const data = JSON.parse($(el).html() || "{}");
        if (data["@type"] === "FAQPage" && Array.isArray(data.mainEntity)) {
          faqItems = data.mainEntity.map((q) => ({
            question: q.name,
            answer: q.acceptedAnswer?.text || "",
          }));
        }
      } catch {}
    });
    if (faqItems.length === 0) {
      $("#faq details").each((_, el) => {
        const q = $(el).find("summary h3, summary").first().text().trim();
        const a = $(el).find("p").first().text().trim();
        if (q) faqItems.push({ question: q, answer: a });
      });
    }
  }

  return { featured, games, faqItems, isZh };
}

async function scrapePlayPage(game) {
  const url = `${BASE}/play/${game.slug}`;
  const res = await fetchWithRetry(url, { timeoutMs: 25000 });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${url}`);
  }
  const html = await res.text();
  const rsc = extractNextF(html);
  const { textChunks } = parseRscLinesAndTextChunks(rsc);

  const props = extractObjectContaining(rsc, '"controlsGuide":') || {};
  const promptText = resolveRef(props.promptText ?? null, textChunks);

  // Extract About & Guide HTML via dangerouslySetInnerHTML refs in RSC
  const htmlRefs = [...rsc.matchAll(/"dangerouslySetInnerHTML":\{"__html":"\$([0-9a-f]+)"\}/gi)].map(
    (m) => textChunks[m[1]] || ""
  );
  // Chunk 0 is usually About, Chunk 1 is Guide (when 2 exist)
  const aboutHtml = htmlRefs[0] || "";
  const guideHtml = htmlRefs[1] || "";

  // Extract FAQPage from textChunks
  let faqItems = [];
  for (const chunk of Object.values(textChunks)) {
    if (chunk.includes('"FAQPage"') && chunk.includes('"mainEntity"')) {
      try {
        const parsed = JSON.parse(chunk);
        faqItems = (parsed.mainEntity || []).map((q) => ({
          question: q.name,
          answer: q.acceptedAnswer?.text || "",
        }));
      } catch {}
    }
  }

  // Extract API cost and likes if visible
  const apiCostMatch = rsc.match(/~\$[\d,.]+ API cost/);
  const apiCost = apiCostMatch ? apiCostMatch[0].replace(" API cost", "") : null;

  let likes = 0;
  try {
    const likeRes = await fetchWithRetry(`${BASE}/api/like/${game.slug}`, { timeoutMs: 10000 }, 2);
    if (likeRes.ok) {
      const likeJson = await likeRes.json();
      likes = Number(likeJson.likes ?? likeJson.count ?? 0);
    }
  } catch {
    // non-fatal
  }

  // Parse controls table out of guideHtml if available
  const controls = [];
  if (guideHtml) {
    const $g = cheerio.load(guideHtml);
    $g("table tr").each((_, tr) => {
      const cells = $g(tr)
        .find("td")
        .map((__, td) => $g(td).text().trim())
        .get();
      if (cells.length >= 2) {
        controls.push({ input: cells[0], action: cells[1] });
      }
    });
  }

  const hostingType = game.external ? "author-hosted" : "self-hosted";
  const externalUrl = props.playUrl || null;
  const sandboxUrl = hostingType === "self-hosted" ? `${BASE}/api/sandbox/${game.slug}` : null;

  return {
    ...game,
    hostingType,
    sandboxUrl,
    externalUrl,
    embeddable: props.embeddable ?? true,
    sourceRepoUrl: props.sourceUrl || null,
    authorName: props.authorName || game.authorName || null,
    authorUrl: props.authorUrl || null,
    modelVersion: props.modelVersion || game.modelVersion || "Claude Fable 5.2",
    license: props.license || null,
    controlsGuide: props.controlsGuide || null,
    orientation: props.orientation || "landscape",
    touch: props.touch ?? (game.platform === "mobile" ? 1 : 0),
    nextSlug: props.nextSlug || null,
    skills: props.skills || [],
    alternatives: props.alternatives || [],
    apiCost,
    likes,
    promptText: typeof promptText === "string" ? promptText : null,
    aboutHtml,
    guideHtml,
    controls,
    faqItems,
  };
}

async function main() {
  console.log("[1/5] Fetching homepage (EN & ZH) and /about...");
  const [homeRes, zhRes, aboutRes] = await Promise.all([
    fetchWithRetry(`${BASE}/`),
    fetchWithRetry(`${BASE}/zh`),
    fetchWithRetry(`${BASE}/about`),
  ]);
  const [homeHtml, zhHtml, aboutHtml] = await Promise.all([
    homeRes.text(),
    zhRes.text(),
    aboutRes.text(),
  ]);

  const enData = parseHomepage(homeHtml, false);
  const zhData = parseHomepage(zhHtml, true);
  const zhBySlug = new Map(zhData.games.map((g) => [g.slug, g]));

  const $about = cheerio.load(aboutHtml);
  const aboutText = $about("main").text().replace(/\s+\n/g, "\n").trim();

  console.log(
    `Parsed homepage: ${enData.games.length} EN games, ${zhData.games.length} ZH games, ${enData.featured.length} featured.`
  );
  if (enData.games.length !== 112) {
    throw new Error(`Expected 112 games on homepage, got ${enData.games.length}`);
  }

  console.log("[2/5] Scraping all 112 /play/<slug> pages (concurrency 6)...");
  let done = 0;
  const detailedGames = await runPool(enData.games, 6, async (game) => {
    const detail = await scrapePlayPage(game);
    const zh = zhBySlug.get(game.slug);
    if (zh) {
      detail.titleZh = zh.title;
      detail.taglineZh = zh.tagline;
      detail.techTagsZh = zh.techTags;
    }
    done++;
    if (done % 20 === 0 || done === enData.games.length) {
      console.log(`  Scraped ${done}/${enData.games.length} play pages...`);
    }
    return detail;
  });

  // Verify every game has self-hosted or externalUrl
  for (const g of detailedGames) {
    if (g.hostingType === "author-hosted" && !g.externalUrl) {
      throw new Error(`Author-hosted game missing externalUrl: ${g.slug}`);
    }
  }

  // Verify category counts against expected ground truth
  const expectedCounts = {
    all: 112,
    new: 12,
    shooter: 17,
    action: 40,
    racing: 16,
    strategy: 14,
    puzzle: 30,
    explore: 23,
  };
  const actualCounts = {
    all: detailedGames.length,
    new: detailedGames.filter((g) => g.isNew).length,
    shooter: detailedGames.filter((g) => (g.genres || []).includes("shooter")).length,
    action: detailedGames.filter((g) => (g.genres || []).includes("action")).length,
    racing: detailedGames.filter((g) => (g.genres || []).includes("racing")).length,
    strategy: detailedGames.filter((g) => (g.genres || []).includes("strategy")).length,
    puzzle: detailedGames.filter((g) => (g.genres || []).includes("puzzle")).length,
    explore: detailedGames.filter((g) => (g.genres || []).includes("explore")).length,
  };
  console.log("Category counts check:", actualCounts);
  for (const [k, v] of Object.entries(expectedCounts)) {
    if (actualCounts[k] !== v) {
      console.warn(`WARNING: Category ${k} expected ${v}, got ${actualCounts[k]}`);
    }
  }

  console.log("[3/5] Downloading site icons, 112 thumbnails, and preview videos...");
  const assetTasks = [
    { url: "/favicon.svg", dest: path.join(ROOT, "public/favicon.svg") },
    { url: "/icons/apple-touch-icon.png", dest: path.join(ROOT, "public/icons/apple-touch-icon.png") },
  ];
  const seenAssets = new Set();
  for (const g of detailedGames) {
    if (g.thumbnailUrl && !seenAssets.has(g.thumbnailUrl)) {
      seenAssets.add(g.thumbnailUrl);
      assetTasks.push({
        url: g.thumbnailUrl,
        dest: path.join(ROOT, "public", g.thumbnailUrl.replace(/^\/+/, "")),
      });
    }
    if (g.videoUrl && !seenAssets.has(g.videoUrl)) {
      seenAssets.add(g.videoUrl);
      assetTasks.push({
        url: g.videoUrl,
        dest: path.join(ROOT, "public", g.videoUrl.replace(/^\/+/, "")),
      });
    }
  }

  let assetsDone = 0;
  let totalAssetBytes = 0;
  await runPool(assetTasks, 8, async (task) => {
    try {
      const sz = await downloadFileIfMissingOrDownload(task.url, task.dest);
      totalAssetBytes += sz;
    } catch (err) {
      console.warn(`  Warning downloading asset ${task.url}: ${err.message}`);
    }
    assetsDone++;
    if (assetsDone % 30 === 0 || assetsDone === assetTasks.length) {
      console.log(`  Downloaded ${assetsDone}/${assetTasks.length} media assets...`);
    }
  });

  console.log("[4/5] Writing data/catalog.json...");
  const catalog = {
    scrapedAt: new Date().toISOString(),
    sourceSite: BASE,
    totalGames: detailedGames.length,
    selfHostedCount: detailedGames.filter((g) => g.hostingType === "self-hosted").length,
    authorHostedCount: detailedGames.filter((g) => g.hostingType === "author-hosted").length,
    categoryCounts: actualCounts,
    featuredSlugs: enData.featured.map((g) => g.slug),
    faqEn: enData.faqItems,
    faqZh: zhData.faqItems,
    aboutText,
    games: detailedGames,
  };

  await fs.writeFile(path.join(ROOT, "data/catalog.json"), JSON.stringify(catalog, null, 2));
  console.log(
    `[5/5] Done! Saved ${catalog.totalGames} games (${catalog.selfHostedCount} self-hosted, ${catalog.authorHostedCount} author-hosted) and ${(totalAssetBytes / 1024 / 1024).toFixed(2)} MB of thumbnails/videos.`
  );
}

main().catch((err) => {
  console.error("FATAL in 01_scrape_catalog:", err);
  process.exit(1);
});
