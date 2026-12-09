// Live Online Recipe Scraper (Singapore-Friendly & Air-Fryer Feeds + Schema.org JSON-LD)
// Works with ZERO API keys on Vercel Serverless Functions and Cloudflare Workers.

import { extractJsonLdRecipe, normalizeTheMealDbRecipe } from "./recipeParser.js";

const GENERAL_FEEDS = [
  { name: "Rasa Malaysia", url: "https://rasamalaysia.com/feed/" },
  { name: "The Woks of Life", url: "https://thewoksoflife.com/feed/" },
  { name: "Just One Cookbook", url: "https://www.justonecookbook.com/feed/" },
  { name: "RecipeTin Eats", url: "https://www.recipetineats.com/feed/" },
  { name: "Skinnytaste", url: "https://www.skinnytaste.com/feed/" },
  { name: "Budget Bytes", url: "https://www.budgetbytes.com/feed/" }
];

const AIR_FRYER_FEEDS = [
  { name: "Skinnytaste Air Fryer", url: "https://www.skinnytaste.com/recipes/air-fryer/feed/" },
  { name: "Rasa Malaysia Air Fryer", url: "https://rasamalaysia.com/tag/air-fryer/feed/" },
  { name: "RecipeTin Eats Air Fryer", url: "https://www.recipetineats.com/tag/air-fryer/feed/" }
];

const SINGAPORE_FRIENDLY_AREAS = ["Chinese", "Japanese", "Malaysian", "Thai", "Vietnamese", "Indian", "American", "British"];
const USER_AGENT = "WeeknightTableBot/1.0 (+https://github.com/terry-wang-pm/weeknight-table; Schema.org Recipe Reader)";

const feedCache = new Map();
const FEED_TTL_MS = 1000 * 60 * 30;

async function fetchWithTimeout(url, timeoutMs = 6000) {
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

async function getCandidateUrlsFromFeeds(tag) {
  const now = Date.now();
  const pool = tag === "air-fry" ? AIR_FRYER_FEEDS : GENERAL_FEEDS;
  const selected = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  const candidates = [];

  await Promise.all(
    selected.map(async (feed) => {
      const cached = feedCache.get(feed.url);
      if (cached && now - cached.ts < FEED_TTL_MS) {
        cached.urls.forEach((u) => candidates.push({ url: u, name: feed.name }));
        return;
      }
      const res = await fetchWithTimeout(feed.url, 5000);
      if (!res || !res.ok) return;
      const xml = await res.text();
      const urls = extractLinksFromRss(xml).slice(0, 20);
      if (urls.length > 0) {
        feedCache.set(feed.url, { ts: now, urls });
        urls.forEach((u) => candidates.push({ url: u, name: feed.name }));
      }
    })
  );

  return candidates.sort(() => Math.random() - 0.5);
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

export async function scrapeLiveWebRecipes({ maxTime = 45, tag = "all", count = 1, recentTitles = [] }) {
  const recentSet = new Set(recentTitles.map((t) => String(t).toLowerCase()));
  const candidates = await getCandidateUrlsFromFeeds(tag);
  const collected = [];

  const waveSize = 4;
  for (let start = 0; start < Math.min(candidates.length, 12) && collected.length < count; start += waveSize) {
    const wave = candidates.slice(start, start + waveSize);
    const results = await Promise.all(
      wave.map(async (cand) => {
        try {
          const res = await fetchWithTimeout(cand.url, 5500);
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
      if (tag && tag !== "all" && !r.tags.includes(tag)) continue;
      collected.push(r);
      recentSet.add(r.name.toLowerCase());
      if (collected.length >= count) break;
    }
  }

  return collected;
}

export async function fetchTheMealDbRecipes({ tag = "all", pantryItems = [], pantryOnly = false, count = 1, recentTitles = [] }) {
  if (tag === "air-fry") return []; // TheMealDB does not tag air-fryer-only recipes reliably

  const recentSet = new Set(recentTitles.map((t) => String(t).toLowerCase()));
  const results = [];

  try {
    let candidateIds = [];

    if (pantryOnly) {
      const stocked = (pantryItems || []).filter((p) => p.stocked);
      if (stocked.length > 0) {
        const pick = stocked[Math.floor(Math.random() * stocked.length)].name.split(/[,/(]/)[0].trim();
        const res = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(pick)}`, 5000);
        if (res && res.ok) {
          const data = await res.json();
          candidateIds = (data.meals || []).map((m) => m.idMeal).sort(() => Math.random() - 0.5).slice(0, 6);
        }
      }
    } else if (tag === "vegetarian") {
      const res = await fetchWithTimeout("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegetarian", 5000);
      if (res && res.ok) {
        const data = await res.json();
        candidateIds = (data.meals || []).map((m) => m.idMeal).sort(() => Math.random() - 0.5).slice(0, 6);
      }
    } else {
      const area = SINGAPORE_FRIENDLY_AREAS[Math.floor(Math.random() * SINGAPORE_FRIENDLY_AREAS.length)];
      const res = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`, 5000);
      if (res && res.ok) {
        const data = await res.json();
        candidateIds = (data.meals || []).map((m) => m.idMeal).sort(() => Math.random() - 0.5).slice(0, 6);
      }
    }

    if (candidateIds.length > 0) {
      const fetched = await Promise.all(
        candidateIds.slice(0, count + 2).map(async (id) => {
          const res = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`, 5000);
          if (!res || !res.ok) return null;
          const data = await res.json();
          const raw = data.meals?.[0];
          if (!raw || raw.strCategory === "Dessert") return null;
          return normalizeTheMealDbRecipe(raw);
        })
      );
      for (const m of fetched) {
        if (m && !recentSet.has(m.name.toLowerCase())) {
          results.push(m);
          recentSet.add(m.name.toLowerCase());
          if (results.length >= count) break;
        }
      }
    }
  } catch (e) {}

  return results;
}
