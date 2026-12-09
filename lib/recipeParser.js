// Shared Schema.org Recipe JSON-LD & TheMealDB Parser
// Zero external dependencies — works identically in Node.js (Vercel) and Cloudflare Workers.

const AISLE_KEYWORDS = [
  {
    aisle: "Meat & Seafood",
    words: [
      "chicken", "turkey", "beef", "steak", "pork", "sausage", "bacon", "lamb", "ham",
      "salmon", "shrimp", "prawn", "cod", "tilapia", "halibut", "tuna", "fish", "crab", "scallop", "mahi", "trout"
    ]
  },
  {
    aisle: "Dairy & Refrigerated",
    words: [
      "milk", "cream", "butter", "cheese", "feta", "parmesan", "mozzarella", "cheddar", "halloumi",
      "yogurt", "sour cream", "egg", "tofu", "tempeh", "pesto", "miso", "tortellini", "ravioli", "hummus", "ricotta"
    ]
  },
  {
    aisle: "Produce",
    words: [
      "spinach", "kale", "arugula", "lettuce", "greens", "broccoli", "broccolini", "cauliflower",
      "tomato", "cucumber", "avocado", "lemon", "lime", "orange", "apple", "berry", "onion", "shallot",
      "scallion", "green onion", "garlic", "ginger", "pepper", "jalapeno", "carrot", "celery", "zucchini",
      "squash", "sweet potato", "potato", "mushroom", "asparagus", "brussels", "cabbage", "bok choy",
      "snap pea", "snow pea", "green bean", "edamame", "corn", "cilantro", "parsley", "basil", "dill",
      "mint", "thyme", "rosemary", "chive", "radish", "eggplant", "beet", "salsa"
    ]
  },
  {
    aisle: "Bakery & Dry Goods",
    words: ["bread", "sourdough", "pita", "tortilla", "naan", "baguette", "roll", "bun", "crouton", "breadcrumb", "panko"]
  },
  {
    aisle: "Dry Goods",
    words: ["rice", "quinoa", "farro", "oat", "pasta", "orzo", "noodle", "soba", "ramen", "spaghetti", "penne", "couscous", "lentil", "barley"]
  }
];

export function guessAisle(ingredientName) {
  const lower = String(ingredientName || "").toLowerCase();
  for (const group of AISLE_KEYWORDS) {
    for (const w of group.words) {
      if (lower.includes(w)) return group.aisle;
    }
  }
  return "Pantry";
}

export function parseIsoDurationMinutes(iso) {
  if (typeof iso === "number" && Number.isFinite(iso)) return Math.round(iso);
  if (!iso || typeof iso !== "string") return 0;
  const match = iso.toUpperCase().match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) {
    const plain = iso.match(/(\d+)\s*(?:min|m\b)/i);
    return plain ? Number(plain[1]) : 0;
  }
  const days = Number(match[1] || 0);
  const hours = Number(match[2] || 0);
  const mins = Number(match[3] || 0);
  return days * 1440 + hours * 60 + mins;
}

const FRACTION_CHARS = {
  "¼": 0.25, "½": 0.5, "¾": 0.75,
  "⅓": 0.33, "⅔": 0.67, "⅛": 0.125, "⅜": 0.375, "⅝": 0.625, "⅞": 0.875
};

const UNIT_ALIASES = {
  tbsp: "tbsp", tablespoon: "tbsp", tablespoons: "tbsp", tbs: "tbsp",
  tsp: "tsp", teaspoon: "tsp", teaspoons: "tsp",
  cup: "cup", cups: "cups", c: "cup",
  oz: "oz", ounce: "oz", ounces: "oz",
  lb: "lb", lbs: "lb", pound: "lb", pounds: "lb",
  g: "g", gram: "g", grams: "g", kg: "kg",
  ml: "ml", l: "L",
  clove: "cloves", cloves: "cloves",
  can: "can", cans: "cans",
  bunch: "bunch", bunches: "bunches",
  stalk: "stalks", stalks: "stalks",
  slice: "slices", slices: "slices",
  head: "head", heads: "heads",
  sprig: "sprigs", sprigs: "sprigs",
  pinch: "pinch", dash: "pinch",
  small: "small", medium: "medium", large: "large",
  piece: "pieces", pieces: "pieces", fillet: "fillets", fillets: "fillets"
};

function parseLeadingNumber(token) {
  if (!token) return null;
  if (FRACTION_CHARS[token]) return FRACTION_CHARS[token];
  if (/^\d+\/\d+$/.test(token)) {
    const [a, b] = token.split("/").map(Number);
    return b ? a / b : null;
  }
  if (/^\d+(?:\.\d+)?$/.test(token)) return Number(token);
  const mixedUnicode = token.match(/^(\d+)([¼½¾⅓⅔⅛⅜⅝⅞])$/);
  if (mixedUnicode) return Number(mixedUnicode[1]) + FRACTION_CHARS[mixedUnicode[2]];
  return null;
}

export function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripHtml(str) {
  return decodeHtmlEntities(String(str || "").replace(/<[^>]+>/g, " "));
}

export function parseIngredientLine(rawLine) {
  const clean = stripHtml(rawLine).replace(/^[•\-*]\s*/, "").trim();
  if (!clean) return null;

  const tokens = clean.split(/\s+/);
  let idx = 0;
  let qty = 0;

  const firstNum = parseLeadingNumber(tokens[idx]);
  if (firstNum !== null) {
    qty = firstNum;
    idx++;
    // Handle range like "1 - 2" or mixed fraction like "1 1/2"
    if (tokens[idx] === "-" || tokens[idx] === "to") {
      const nextNum = parseLeadingNumber(tokens[idx + 1]);
      if (nextNum !== null) idx += 2;
    } else {
      const fracNum = parseLeadingNumber(tokens[idx]);
      if (fracNum !== null && fracNum < 1) {
        qty += fracNum;
        idx++;
      }
    }
  }

  let unit = "whole";
  if (idx < tokens.length) {
    const cand = tokens[idx].toLowerCase().replace(/[.,]$/, "");
    if (UNIT_ALIASES[cand]) {
      unit = UNIT_ALIASES[cand];
      idx++;
    } else if (qty === 0) {
      unit = "pinch";
      qty = 1;
    }
  }

  if (qty === 0) qty = 1;

  let name = tokens.slice(idx).join(" ").replace(/^of\s+/i, "").trim();
  if (!name) name = clean;

  // Trim trailing prep notes after comma for cleaner shopping items while keeping clarity
  const displayName = name.length > 52 ? name.split(",")[0].trim() : name;

  return {
    name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
    qty: Math.round(qty * 4) / 4 || 1,
    unit,
    aisle: guessAisle(displayName)
  };
}

function parseMacroNumber(val) {
  if (typeof val === "number") return Math.round(val);
  if (!val) return 0;
  const m = String(val).match(/(\d+(?:\.\d+)?)/);
  return m ? Math.round(Number(m[1])) : 0;
}

function extractSteps(instructions) {
  if (!instructions) return [];
  if (typeof instructions === "string") {
    return stripHtml(instructions)
      .split(/\r?\n+|(?<=\.)\s+(?=[A-Z])/)
      .map((s) => s.trim())
      .filter((s) => s.length > 8)
      .slice(0, 7);
  }
  const steps = [];
  const walk = (node) => {
    if (!node) return;
    if (typeof node === "string") {
      const t = stripHtml(node);
      if (t.length > 6) steps.push(t);
    } else if (Array.isArray(node)) {
      node.forEach(walk);
    } else if (typeof node === "object") {
      if (node.text) walk(node.text);
      else if (node.itemListElement) walk(node.itemListElement);
      else if (node.name && node["@type"] === "HowToStep") walk(node.name);
    }
  };
  walk(instructions);
  return steps.slice(0, 7);
}

function inferTags(recipe, ingredients, cookMin, nutrition) {
  const tags = new Set();
  const haystack = [
    recipe.name,
    recipe.description,
    ...(Array.isArray(recipe.recipeCategory) ? recipe.recipeCategory : [recipe.recipeCategory]),
    ...(Array.isArray(recipe.recipeCuisine) ? recipe.recipeCuisine : [recipe.recipeCuisine]),
    recipe.keywords
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const hasMeatOrFish = ingredients.some((i) => i.aisle === "Meat & Seafood");
  if (!hasMeatOrFish || haystack.includes("vegetarian") || haystack.includes("vegan")) {
    if (!hasMeatOrFish) tags.add("vegetarian");
  }
  if (nutrition.protein >= 26 || haystack.includes("high protein")) tags.add("high-protein");
  if (haystack.includes("one pan") || haystack.includes("one-pan") || haystack.includes("sheet pan") || haystack.includes("skillet") || haystack.includes("one pot")) {
    tags.add("one-pan");
  }
  if (cookMin === 0 || haystack.includes("no-cook") || haystack.includes("no cook") || haystack.includes("salad")) {
    if (cookMin <= 2) tags.add("no-cook");
  }
  if ((nutrition.carbs > 0 && nutrition.carbs <= 28) || haystack.includes("low carb") || haystack.includes("keto")) {
    tags.add("low-carb");
  }
  if (haystack.includes("mediterranean") || haystack.includes("greek") || haystack.includes("italian")) {
    tags.add("mediterranean");
  }
  return Array.from(tags);
}

function findRecipeNode(obj) {
  if (!obj) return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findRecipeNode(item);
      if (found) return found;
    }
    return null;
  }
  if (typeof obj === "object") {
    const t = obj["@type"];
    const types = Array.isArray(t) ? t : [t];
    if (types.some((x) => typeof x === "string" && x.toLowerCase() === "recipe")) {
      return obj;
    }
    if (obj["@graph"]) {
      const found = findRecipeNode(obj["@graph"]);
      if (found) return found;
    }
  }
  return null;
}

export function extractJsonLdRecipe(html, sourceUrl, fallbackSourceName = "Web Recipe") {
  const scriptRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let recipeNode = null;

  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const found = findRecipeNode(parsed);
      if (found) {
        recipeNode = found;
        break;
      }
    } catch (e) {}
  }

  if (!recipeNode) return null;

  const name = stripHtml(recipeNode.name);
  const rawIngredients = Array.isArray(recipeNode.recipeIngredient) ? recipeNode.recipeIngredient : [];
  const ingredients = rawIngredients.map(parseIngredientLine).filter(Boolean).slice(0, 14);
  const steps = extractSteps(recipeNode.recipeInstructions);

  if (!name || ingredients.length < 3 || steps.length < 2) return null;

  let prepMin = parseIsoDurationMinutes(recipeNode.prepTime);
  let cookMin = parseIsoDurationMinutes(recipeNode.cookTime);
  const totalMin = parseIsoDurationMinutes(recipeNode.totalTime);

  if (prepMin === 0 && cookMin === 0 && totalMin > 0) {
    prepMin = Math.max(5, Math.round(totalMin * 0.35));
    cookMin = Math.max(0, totalMin - prepMin);
  } else if (prepMin === 0 && cookMin === 0) {
    prepMin = 10;
    cookMin = 20;
  }

  // Normalize servings to 2 so the client's servings stepper scales accurately
  let sourceServings = 4;
  if (recipeNode.recipeYield) {
    const yStr = Array.isArray(recipeNode.recipeYield) ? recipeNode.recipeYield[0] : recipeNode.recipeYield;
    const yMatch = String(yStr).match(/(\d+)/);
    if (yMatch && Number(yMatch[1]) >= 1 && Number(yMatch[1]) <= 12) {
      sourceServings = Number(yMatch[1]);
    }
  }
  const scaleToTwo = 2 / sourceServings;
  const scaledIngredients = ingredients.map((ing) => ({
    ...ing,
    qty: ing.unit === "pinch" ? 1 : Math.max(0.25, Math.round(ing.qty * scaleToTwo * 4) / 4)
  }));

  const nutr = recipeNode.nutrition || {};
  const calories = parseMacroNumber(nutr.calories) || 480;
  const protein = parseMacroNumber(nutr.proteinContent) || 28;
  const carbs = parseMacroNumber(nutr.carbohydrateContent) || 42;
  const fat = parseMacroNumber(nutr.fatContent) || 18;
  const fiber = parseMacroNumber(nutr.fiberContent) || 6;

  const nutrition = {
    calories,
    protein,
    carbs,
    fat,
    fiber,
    highlight: `${protein}g protein · ${fiber}g fiber · Real web recipe`
  };

  const cuisineRaw = Array.isArray(recipeNode.recipeCuisine) ? recipeNode.recipeCuisine[0] : recipeNode.recipeCuisine;
  const cuisine = stripHtml(cuisineRaw) || "Weeknight";
  const summaryRaw = stripHtml(recipeNode.description);
  const summary =
    summaryRaw && summaryRaw.length > 20
      ? summaryRaw.slice(0, 175) + (summaryRaw.length > 175 ? "…" : "")
      : `Real weeknight recipe from ${fallbackSourceName} — ready in ${prepMin + cookMin} minutes.`;

  let hostName = fallbackSourceName;
  try {
    hostName = new URL(sourceUrl).hostname.replace(/^www\./, "");
  } catch (e) {}

  return {
    id: `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    cuisine,
    summary,
    prepMin,
    cookMin,
    tags: inferTags(recipeNode, scaledIngredients, cookMin, nutrition),
    nutrition,
    ingredients: scaledIngredients,
    steps,
    sourceUrl,
    sourceName: hostName,
    isScraped: true
  };
}

export function normalizeTheMealDbRecipe(meal) {
  if (!meal || !meal.strMeal) return null;
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingName = (meal[`strIngredient${i}`] || "").trim();
    const measure = (meal[`strMeasure${i}`] || "").trim();
    if (!ingName) continue;
    const parsed = parseIngredientLine(`${measure} ${ingName}`.trim());
    if (parsed) ingredients.push(parsed);
  }
  const steps = extractSteps(meal.strInstructions);
  if (ingredients.length < 3 || steps.length < 1) return null;

  const prepMin = 10;
  const cookMin = 22;
  const isVeg = meal.strCategory === "Vegetarian" || meal.strCategory === "Vegan" || !ingredients.some((i) => i.aisle === "Meat & Seafood");
  const nutrition = {
    calories: 495,
    protein: isVeg ? 22 : 34,
    carbs: 46,
    fat: 18,
    fiber: 6,
    highlight: `${meal.strArea || "Global"} classic · Live web recipe`
  };

  const tags = [];
  if (isVeg) tags.push("vegetarian");
  else tags.push("high-protein");
  if (["Italian", "Greek", "Spanish", "Turkish", "Moroccan"].includes(meal.strArea)) tags.push("mediterranean");

  return {
    id: `mealdb-${meal.idMeal}`,
    name: meal.strMeal.trim(),
    cuisine: meal.strArea || meal.strCategory || "Global",
    summary: `Real ${meal.strArea || ""} ${meal.strCategory ? meal.strCategory.toLowerCase() : "weeknight"} recipe sourced live from TheMealDB.`.replace(/\s+/g, " "),
    prepMin,
    cookMin,
    tags,
    nutrition,
    ingredients: ingredients.slice(0, 12),
    steps,
    sourceUrl: meal.strSource || `https://www.themealdb.com/meal/${meal.idMeal}`,
    sourceName: meal.strSource ? (() => { try { return new URL(meal.strSource).hostname.replace(/^www\./, ""); } catch { return "TheMealDB"; } })() : "TheMealDB",
    isScraped: true
  };
}
