// Live Online Recipe Scraper (Singapore-Friendly & Cooking-Method Paginated Archives + Schema.org JSON-LD)
// Works with ZERO API keys on Vercel Serverless Functions and Cloudflare Workers.

import { extractJsonLdRecipe, normalizeTheMealDbRecipe, mealFitsPantryOnly } from "./recipeParser.js";

// Verified HTTP 200 dinner & Asian/Singapore-friendly paginated feeds (1,000+ unique recipes)
const GENERAL_FEEDS = [
  { name: "Skinnytaste Dinner", url: "https://www.skinnytaste.com/recipes/dinner-recipes/feed/", maxPages: 12 },
  { name: "Rasa Malaysia", url: "https://rasamalaysia.com/recipes/asian-recipes/feed/", maxPages: 14 },
  { name: "The Woks of Life", url: "https://thewoksoflife.com/feed/", maxPages: 14 },
  { name: "Just One Cookbook", url: "https://www.justonecookbook.com/feed/", maxPages: 10 },
  { name: "Budget Bytes", url: "https://www.budgetbytes.com/category/recipes/main-dish/feed/", maxPages: 12 },
  { name: "Hot Thai Kitchen", url: "https://hot-thai-kitchen.com/feed/", maxPages: 8 },
  { name: "Omnivore's Cookbook", url: "https://omnivorescookbook.com/feed/", maxPages: 10 },
  { name: "Red House Spice", url: "https://redhousespice.com/feed/", maxPages: 8 }
];

// Verified HTTP 200 cooking-method specific feeds
const METHOD_FEEDS = {
  "air-fry": [
    { name: "Skinnytaste Air Fryer", url: "https://www.skinnytaste.com/recipes/air-fryer/feed/", maxPages: 8 },
    { name: "Rasa Malaysia Air Fryer", url: "https://rasamalaysia.com/?s=air+fryer&feed=rss2", maxPages: 3 },
    { name: "The Woks of Life Air Fryer", url: "https://thewoksoflife.com/?s=air+fryer&feed=rss2", maxPages: 2 },
    { name: "Well Plated Air Fryer", url: "https://www.wellplated.com/category/recipes/air-fryer/feed/", maxPages: 3 },
    { name: "Budget Bytes Air Fryer", url: "https://www.budgetbytes.com/?s=air+fryer&feed=rss2", maxPages: 2 },
    { name: "Nom Nom Paleo Air Fryer", url: "https://nomnompaleo.com/category/air-fryer/feed/", maxPages: 2 },
    { name: "RecipeTin Eats Air Fryer", url: "https://www.recipetineats.com/?s=air+fryer&feed=rss2", maxPages: 2 }
  ],
  "rice-cooker": [
    { name: "The Woks of Life Rice Cooker", url: "https://thewoksoflife.com/?s=rice+cooker&feed=rss2", maxPages: 2 },
    { name: "Rasa Malaysia Rice Cooker", url: "https://rasamalaysia.com/?s=rice+cooker&feed=rss2", maxPages: 2 },
    { name: "Red House Spice Rice Cooker", url: "https://redhousespice.com/?s=rice+cooker&feed=rss2", maxPages: 2 },
    { name: "RecipeTin Eats Rice Cooker", url: "https://www.recipetineats.com/?s=rice+cooker&feed=rss2", maxPages: 2 }
  ],
  wok: [
    { name: "The Woks of Life Stir-Fry", url: "https://thewoksoflife.com/?s=stir+fry&feed=rss2", maxPages: 5 },
    { name: "Rasa Malaysia Stir-Fry", url: "https://rasamalaysia.com/?s=stir+fry&feed=rss2", maxPages: 5 },
    { name: "Hot Thai Kitchen", url: "https://hot-thai-kitchen.com/feed/", maxPages: 6 },
    { name: "Red House Spice", url: "https://redhousespice.com/feed/", maxPages: 6 },
    { name: "Omnivore's Cookbook", url: "https://omnivorescookbook.com/feed/", maxPages: 6 }
  ],
  steaming: [
    { name: "The Woks of Life Steamed", url: "https://thewoksoflife.com/?s=steamed&feed=rss2", maxPages: 3 },
    { name: "Rasa Malaysia Steamed", url: "https://rasamalaysia.com/?s=steamed&feed=rss2", maxPages: 3 },
    { name: "Red House Spice Steamed", url: "https://redhousespice.com/?s=steamed&feed=rss2", maxPages: 2 },
    { name: "Hot Thai Kitchen Steamed", url: "https://hot-thai-kitchen.com/?s=steamed&feed=rss2", maxPages: 2 }
  ],
  "deep-fry": [
    { name: "The Woks of Life Crispy", url: "https://thewoksoflife.com/?s=deep+fry&feed=rss2", maxPages: 3 },
    { name: "Rasa Malaysia Crispy", url: "https://rasamalaysia.com/?s=crispy+fried&feed=rss2", maxPages: 3 },
    { name: "Red House Spice Crispy", url: "https://redhousespice.com/?s=crispy&feed=rss2", maxPages: 2 },
    { name: "Hot Thai Kitchen Fried", url: "https://hot-thai-kitchen.com/?s=fried&feed=rss2", maxPages: 3 }
  ],
  "no-cook": [
    { name: "Skinnytaste No-Cook", url: "https://www.skinnytaste.com/?s=no+cook&feed=rss2", maxPages: 3 },
    { name: "Budget Bytes No-Cook", url: "https://www.budgetbytes.com/?s=no+cook&feed=rss2", maxPages: 3 }
  ]
};

const SINGAPORE_FRIENDLY_AREAS = ["Chinese", "Japanese", "Malaysian", "Thai", "Vietnamese", "Indian", "American", "British"];
const USER_AGENT = "WeeknightTableBot/1.0 (+https://github.com/terry-wang-pm/weeknight-table; Schema.org Recipe Reader)";

const feedCache = new Map();
const FEED_TTL_MS = 1000 * 60 * 20;

async function fetchWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }
    });
    clearTimeout(timer);
    return res;
  } catch (e) {
    clearTimeout(timer);
    return null;
  }
}

function buildPagedFeedUrl(baseUrl, page) {
  if (page <= 1) return baseUrl;
  const sep = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${sep}paged=${page}`;
}

function extractLinksFromRss(xml) {
  const links = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRegex.exec(xml)) !== null) {
    const linkMatch = m[1].match(/<link>(?:<!\[CDATA\[)?(https?:\/\/[^<\]]+)(?:\]\]>)?<\/link>/i);
    if (linkMatch) links.push(linkMatch[1].trim());
  }
  return links;
}

async function getCandidateUrlsFromFeeds(method) {
  const now = Date.now();
  const pool = (method && METHOD_FEEDS[method]) ? METHOD_FEEDS[method] : GENERAL_FEEDS;
  const selected = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);
  const candidates = [];

  await Promise.all(
    selected.map(async (feed) => {
      const page = Math.floor(Math.random() * (feed.maxPages || 1)) + 1;
      const pagedUrl = buildPagedFeedUrl(feed.url, page);

      const cached = feedCache.get(pagedUrl);
      if (cached && now - cached.ts < FEED_TTL_MS) {
        cached.urls.forEach((u) => candidates.push({ url: u, name: feed.name }));
        return;
      }

      let res = await fetchWithTimeout(pagedUrl, 4000);
      if ((!res || !res.ok) && page > 1) {
        res = await fetchWithTimeout(feed.url, 4000);
      }
      if (!res || !res.ok) return;

      const xml = await res.text();
      const urls = extractLinksFromRss(xml).slice(0, 20);
      if (urls.length > 0) {
        feedCache.set(pagedUrl, { ts: now, urls });
        urls.forEach((u) => candidates.push({ url: u, name: feed.name }));
      }
    })
  );

  const seen = new Set();
  const unique = [];
  for (const c of candidates) {
    if (!seen.has(c.url)) {
      seen.add(c.url);
      unique.push(c);
    }
  }
  return unique.sort(() => Math.random() - 0.5);
}

export async function scrapeRecipeUrl(url) {
  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("Only http/https recipe URLs are supported.");
  }
  const res = await fetchWithTimeout(url, 8000);
  if (!res || !res.ok) {
    throw new Error(`Could not fetch recipe page (HTTP ${res ? res.status : "timeout"}).`);
  }
  const html = await res.text();
  const recipe = extractJsonLdRecipe(html, url, parsedUrl.hostname.replace(/^www\./, ""), { allowExcluded: true });
  if (!recipe) {
    throw new Error("No standard Schema.org Recipe metadata found on that page.");
  }
  return recipe;
}

export async function scrapeLiveWebRecipes({ maxTime = 45, method = "all", diet = "all", tag = "all", count = 1, recentTitles = [] }) {
  const effectiveMethod = method && method !== "all" ? method : (METHOD_FEEDS[tag] ? tag : "all");
  const effectiveDiet = diet && diet !== "all" ? diet : (tag && tag !== "all" && !METHOD_FEEDS[tag] ? tag : "all");

  const recentSet = new Set(recentTitles.map((t) => String(t).toLowerCase()));
  const candidates = await getCandidateUrlsFromFeeds(effectiveMethod);
  const collected = [];

  const waveSize = 6;
  for (let start = 0; start < Math.min(candidates.length, 12) && collected.length < count; start += waveSize) {
    const wave = candidates.slice(start, start + waveSize);
    const results = await Promise.all(
      wave.map(async (cand) => {
        try {
          const res = await fetchWithTimeout(cand.url, 4500);
          if (!res || !res.ok) return null;
          const html = await res.text();
          return extractJsonLdRecipe(html, cand.url, cand.name);
        } catch (e) {
          return null;
        }
      })
    );

    for (const r of results) {
      if (!r) continue;
      if (recentSet.has(r.name.toLowerCase())) continue;
      if (r.prepMin + r.cookMin > maxTime) continue;
      if (effectiveMethod !== "all" && !r.tags.includes(effectiveMethod)) continue;
      if (effectiveDiet !== "all" && !r.tags.includes(effectiveDiet)) continue;
      collected.push(r);
      recentSet.add(r.name.toLowerCase());
      if (collected.length >= count) break;
    }
  }

  return collected;
}

export async function fetchTheMealDbRecipes({ maxTime = 45, method = "all", diet = "all", tag = "all", pantryItems = [], pantryOnly = false, count = 1, recentTitles = [] }) {
  const effectiveMethod = method && method !== "all" ? method : (METHOD_FEEDS[tag] ? tag : "all");
  const effectiveDiet = diet && diet !== "all" ? diet : (tag && tag !== "all" && !METHOD_FEEDS[tag] ? tag : "all");

  // Skip TheMealDB for appliance-specific methods it doesn't tag reliably
  if (["air-fry", "rice-cooker", "steaming", "deep-fry", "no-cook"].includes(effectiveMethod)) {
    return [];
  }

  const recentSet = new Set(recentTitles.map((t) => String(t).toLowerCase()));
  const results = [];

  try {
    let candidateIds = [];

    if (pantryOnly) {
      const stocked = (pantryItems || []).filter((p) => p.stocked);
      if (stocked.length === 0) return [];
      const picks = [...stocked].sort(() => Math.random() - 0.5).slice(0, 3);
      const idCounts = new Map();
      await Promise.all(
        picks.map(async (item) => {
          const term = item.name.split(/[,/(]/)[0].trim();
          if (!term) return;
          const res = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(term)}`, 4000);
          if (!res || !res.ok) return;
          const data = await res.json();
          (data.meals || []).forEach((m) => {
            idCounts.set(m.idMeal, (idCounts.get(m.idMeal) || 0) + 1);
          });
        })
      );
      candidateIds = Array.from(idCounts.entries())
        .sort((a, b) => b[1] - a[1] || Math.random() - 0.5)
        .map(([id]) => id)
        .slice(0, 12);
    } else if (effectiveDiet === "vegetarian") {
      const res = await fetchWithTimeout("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegetarian", 4500);
      if (res && res.ok) {
        const data = await res.json();
        candidateIds = (data.meals || []).map((m) => m.idMeal).sort(() => Math.random() - 0.5).slice(0, 6);
      }
    } else {
      const area = SINGAPORE_FRIENDLY_AREAS[Math.floor(Math.random() * SINGAPORE_FRIENDLY_AREAS.length)];
      const res = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`, 4500);
      if (res && res.ok) {
        const data = await res.json();
        candidateIds = (data.meals || []).map((m) => m.idMeal).sort(() => Math.random() - 0.5).slice(0, 6);
      }
    }

    if (candidateIds.length > 0) {
      const lookupLimit = pantryOnly ? Math.min(candidateIds.length, 10) : count + 3;
      const fetched = await Promise.all(
        candidateIds.slice(0, lookupLimit).map(async (id) => {
          const res = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`, 4500);
          if (!res || !res.ok) return null;
          const data = await res.json();
          const raw = data.meals?.[0];
          if (!raw || raw.strCategory === "Dessert") return null;
          return normalizeTheMealDbRecipe(raw);
        })
      );
      for (const m of fetched) {
        if (!m) continue;
        if (recentSet.has(m.name.toLowerCase())) continue;
        if (m.prepMin + m.cookMin > maxTime) continue;
        if (effectiveMethod !== "all" && !m.tags.includes(effectiveMethod)) continue;
        if (effectiveDiet !== "all" && !m.tags.includes(effectiveDiet)) continue;
        if (pantryOnly && !mealFitsPantryOnly(m, pantryItems)) continue;
        results.push(m);
        recentSet.add(m.name.toLowerCase());
        if (results.length >= count) break;
      }
    }
  } catch (e) {}

  return results;
}
