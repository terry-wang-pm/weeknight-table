// Vercel Serverless Function — Unlimited Real Web Recipes + AI Meal Generator
// Works OUT OF THE BOX with zero API keys (live Schema.org web recipe scraping + TheMealDB).
// Optional: set GEMINI_API_KEY in Vercel to also unlock AI synthesis & strict Pantry-Only generation.

import { scrapeLiveWebRecipes, fetchTheMealDbRecipes, scrapeRecipeUrl } from "../lib/webScraper.js";
import { mealFitsPantryOnly } from "../lib/recipeParser.js";
import { generatePantryChefMeals } from "../lib/pantryChef.js";

const MODEL = "gemini-2.5-flash";

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    meals: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          cuisine: { type: "STRING" },
          summary: { type: "STRING" },
          prepMin: { type: "INTEGER" },
          cookMin: { type: "INTEGER" },
          tags: { type: "ARRAY", items: { type: "STRING" } },
          nutrition: {
            type: "OBJECT",
            properties: {
              calories: { type: "INTEGER" },
              protein: { type: "INTEGER" },
              carbs: { type: "INTEGER" },
              fat: { type: "INTEGER" },
              fiber: { type: "INTEGER" },
              highlight: { type: "STRING" }
            },
            required: ["calories", "protein", "carbs", "fat", "fiber", "highlight"]
          },
          ingredients: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                name: { type: "STRING" },
                qty: { type: "NUMBER" },
                unit: { type: "STRING" },
                aisle: {
                  type: "STRING",
                  enum: ["Produce", "Meat & Seafood", "Dairy & Refrigerated", "Bakery & Dry Goods", "Dry Goods", "Pantry"]
                }
              },
              required: ["name", "qty", "unit", "aisle"]
            }
          },
          steps: { type: "ARRAY", items: { type: "STRING" } }
        },
        required: ["name", "cuisine", "summary", "prepMin", "cookMin", "tags", "nutrition", "ingredients", "steps"]
      }
    }
  },
  required: ["meals"]
};

const METHOD_PROMPTS = {
  "air-fry": "STRICT AIR-FRY ONLY: Cook exclusively in an air fryer (no stove/wok/oven). Include exact °C temperature (e.g., 190°C) and minutes, and include tag \"air-fry\".",
  "rice-cooker": "STRICT RICE COOKER ONLY: Cook the entire dish inside a standard electric rice cooker (e.g., Singapore one-pot rice cooker chicken/salmon/mushroom rice, porridge, or rice-cooker steamed meal). Include tag \"rice-cooker\".",
  wok: "STRICT WOK / PAN ONLY: Cook using a wok or skillet (stir-fry, pan-sear, fried rice, or wok-tossed noodles). Include tag \"wok\".",
  steaming: "STRICT STEAMING ONLY: Cook by steaming (Cantonese/Singapore home-style steamed fish, chicken, tofu, minced pork, or steamed egg). Include tag \"steaming\".",
  "deep-fry": "STRICT DEEP-FRYING: Cook by shallow- or deep-frying until golden and crisp (e.g., har cheong gai, Japanese karaage, crispy cereal prawns, crispy tofu, or crispy fish fillet; include oil temp ~175–180°C and draining step, still <=45m). Include tag \"deep-fry\".",
  "no-cook": "STRICT NO-COOK: Zero heat/cooking required (chilled silken tofu, cold noodle/protein bowl, crisp salad, or ready-to-eat wrap). Set cookMin to 0 and include tag \"no-cook\"."
};

function buildPrompt({ maxTime, method, diet, servings, pantryItems, pantryOnly, recentTitles, count }) {
  const stocked = (pantryItems || []).filter((p) => p.stocked).map((p) => (p.qty ? `${p.name} (${p.qty})` : p.name));
  const methodRule =
    method && METHOD_PROMPTS[method]
      ? METHOD_PROMPTS[method]
      : "Focus on approachable Singapore weeknight home cooking (Chinese-home, Japanese, Korean, Thai, local fusion, or simple Western).";
  const dietRule =
    diet && diet !== "all"
      ? `Every dish MUST also fit the diet/focus: "${diet}" (and include "${diet}" in tags).`
      : "";
  const avoidRule = recentTitles?.length
    ? `Do NOT repeat or closely duplicate any of these recently suggested dishes: ${recentTitles.slice(-25).join("; ")}.`
    : "";

  const pantryRule = pantryOnly
    ? `STRICT PANTRY-ONLY MODE:
- You MUST create each dish using ONLY ingredients from the user's stocked home pantry list below (plus tap Water).
- CRITICAL: Do NOT include ANY ingredient that is not in the stocked list — not even salt, pepper, oil, garlic, or garnish unless they are explicitly listed below!
- Copy each ingredient's exact name verbatim from the stocked list below so the app matches it 100% as stocked at home.
- Stocked home pantry: ${stocked.join(", ") || "(empty)"}.`
    : stocked.length > 0
      ? `The user currently has these items stocked at home: ${stocked.join(", ")}. Prefer simple, everyday Singapore supermarket ingredients (NTUC FairPrice, Cold Storage, Sheng Siong — 5–9 total ingredients per dish) and reuse their stocked items naturally.`
      : "Use 5–9 simple, everyday ingredients easily found at Singapore supermarkets (NTUC FairPrice, Cold Storage, Sheng Siong).";

  return `Generate ${count} distinct, delicious, nutritious weeknight dinner recipe${count > 1 ? "s" : ""} for someone in Singapore coming home after a busy workday.

Hard constraints:
- Total time (prepMin + cookMin) MUST be <= ${maxTime} minutes.
- NO Mediterranean dishes and NO exotic or hard-to-find ingredients (avoid feta, halloumi, farro, harissa, tahini, couscous, orzo, capers, artichokes, ricotta, chorizo).
- Use metric units (g, ml, tbsp, tsp, whole, stalks, packs, cans, cloves) and °C for temperatures.
- Balanced nutrition: prioritize lean/plant protein, everyday vegetables (broccoli, chye sim, kai lan, baby bok choy, French beans, spinach, mushrooms, capsicum, cucumber, tomatoes), fiber, and smart carbs.
- Calibrate ALL ingredient quantities for 2 servings (the client scales dynamically for ${servings} servings).
- Keep instructions crisp and practical: 3–5 clear steps max.
- ${methodRule}
${dietRule ? `- ${dietRule}` : ""}
- ${pantryRule}
- ${avoidRule}
- Allowed tags: "air-fry", "rice-cooker", "wok", "steaming", "deep-fry", "no-cook", "high-protein", "vegetarian", "one-pan", "low-carb".`;
}

async function generateWithGemini(apiKey, params) {
  const prompt = buildPrompt(params);
  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.95,
          thinkingConfig: { thinkingBudget: 0 },
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA
        }
      })
    }
  );
  if (!geminiRes.ok) return [];
  const data = await geminiRes.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return [];
  const parsed = JSON.parse(rawText);
  return (parsed.meals || []).map((meal, idx) => {
    const tags = Array.isArray(meal.tags) ? [...meal.tags] : [];
    if (params.method && params.method !== "all" && !tags.includes(params.method)) tags.push(params.method);
    if (params.diet && params.diet !== "all" && !tags.includes(params.diet)) tags.push(params.diet);
    return {
      ...meal,
      tags,
      id: `ai-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      isGenerated: true
    };
  });
}

export default async function handler(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

    // Mode A: Import / scrape a specific recipe URL pasted by the user
    if (body.action === "import" && body.url) {
      const meal = await scrapeRecipeUrl(String(body.url).trim());
      res.status(200).json({ meals: [meal], sourceUsed: "web-url" });
      return;
    }

    const maxTime = Math.min(45, Math.max(10, Number(body.maxTime) || 45));
    const legacyTag = String(body.tag || "all");
    const method = String(body.method || (METHOD_PROMPTS[legacyTag] ? legacyTag : "all"));
    const diet = String(body.diet || (!METHOD_PROMPTS[legacyTag] && legacyTag !== "all" ? legacyTag : "all"));
    const servings = Math.min(8, Math.max(1, Number(body.servings) || 2));
    const count = Math.min(3, Math.max(1, Number(body.count) || 1));
    const pantryItems = Array.isArray(body.pantryItems) ? body.pantryItems.slice(0, 80) : [];
    const pantryOnly = Boolean(body.pantryOnly);
    const recentTitles = Array.isArray(body.recentTitles) ? body.recentTitles.slice(-25) : [];
    const source = ["auto", "web", "ai"].includes(body.source) ? body.source : "auto";
    const apiKey = process.env.GEMINI_API_KEY;

    if (pantryOnly && pantryItems.filter((p) => p.stocked).length === 0) {
      res.status(400).json({ error: "Add and save stocked items in My Pantry first." });
      return;
    }

    let meals = [];
    let sourceUsed = "web";

    // 1. Strict AI mode or Pantry-Only with Gemini key
    if (source === "ai" || (source === "auto" && pantryOnly && apiKey)) {
      if (!apiKey) {
        res.status(503).json({ error: "GEMINI_API_KEY is not configured. Switch source to 'Real Web Recipes' or add GEMINI_API_KEY." });
        return;
      }
      meals = await generateWithGemini(apiKey, { maxTime, method, diet, servings, pantryItems, pantryOnly, recentTitles, count });
      sourceUsed = "ai";
    }

    // 2. Real online recipes via Schema.org JSON-LD scraping (works with ZERO API keys)
    if (meals.length < count && source !== "ai") {
      const remaining = count - meals.length;
      if (!pantryOnly) {
        const scraped = await scrapeLiveWebRecipes({ maxTime, method, diet, count: remaining, recentTitles });
        meals.push(...scraped);
        if (scraped.length > 0) sourceUsed = "web-scrape";
      }
    }

    // 3. Top up with live TheMealDB API (real recipes, zero API keys)
    if (meals.length < count && source !== "ai") {
      const remaining = count - meals.length;
      const fromMealDb = await fetchTheMealDbRecipes({
        maxTime,
        method,
        diet,
        pantryItems,
        pantryOnly,
        count: remaining,
        recentTitles: [...recentTitles, ...meals.map((m) => m.name)]
      });
      meals.push(...fromMealDb);
      if (fromMealDb.length > 0 && sourceUsed === "web") sourceUsed = "themealdb";
    }

    // 4. Final fallback to Gemini AI if in auto mode and web sources came up short
    if (meals.length < count && source === "auto" && apiKey) {
      const remaining = count - meals.length;
      const aiMeals = await generateWithGemini(apiKey, {
        maxTime,
        method,
        diet,
        servings,
        pantryItems,
        pantryOnly,
        recentTitles: [...recentTitles, ...meals.map((m) => m.name)],
        count: remaining
      });
      meals.push(...aiMeals);
      if (aiMeals.length > 0) sourceUsed = meals.some((m) => m.isScraped) ? "hybrid" : "ai";
    }

    // Ironclad strict Pantry-Only verification across ALL sources (zero unstocked ingredients allowed)
    if (pantryOnly) {
      meals = meals.filter((m) => mealFitsPantryOnly(m, pantryItems));

      // Creative Singapore Pantry Chef: compose varied, realistic dishes strictly from the user's exact pantry!
      if (meals.length < count) {
        const remaining = count - meals.length;
        const chefMeals = generatePantryChefMeals({
          pantryItems,
          maxTime,
          method,
          diet,
          count: remaining,
          recentTitles: [...recentTitles, ...meals.map((m) => m.name)]
        });
        meals.push(...chefMeals);
        if (chefMeals.length > 0 && meals.every((m) => m.isPantryChef)) {
          sourceUsed = "pantry-chef";
        }
      }

      meals = meals.filter((m) => mealFitsPantryOnly(m, pantryItems));
      if (meals.length === 0) {
        res.status(200).json({ meals: [], pantryOnlyNoMatch: true, sourceUsed, hasAI: Boolean(apiKey) });
        return;
      }
    }

    if (meals.length === 0) {
      res.status(502).json({ error: "No live recipes returned for those filters right now." });
      return;
    }

    res.status(200).json({ meals: meals.slice(0, count), sourceUsed, hasAI: Boolean(apiKey) });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch live recipes" });
  }
}
