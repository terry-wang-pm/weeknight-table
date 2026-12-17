// Shared Schema.org Recipe JSON-LD & TheMealDB Parser (Singapore Edition)
// Extracts real website dish images (imageUrl), detects air-fryer recipes, excludes Mediterranean/exotic dishes.

const AISLE_KEYWORDS = [
  {
    aisle: "Meat & Seafood",
    words: [
      "chicken", "turkey", "beef", "steak", "pork", "sausage", "bacon", "ham",
      "salmon", "shrimp", "prawn", "cod", "saba", "mackerel", "seabass", "tilapia", "tuna", "fish", "crab", "scallop", "fishcake"
    ]
  },
  {
    aisle: "Dairy & Refrigerated",
    words: [
      "milk", "cream", "butter", "cheese", "parmesan", "mozzarella", "cheddar",
      "yogurt", "egg", "tofu", "tau kwa", "tempeh", "miso", "udon", "ramen", "gyoza"
    ]
  },
  {
    aisle: "Produce",
    words: [
      "spinach", "bayam", "kale", "chye sim", "kai lan", "lettuce", "greens", "broccoli", "cauliflower",
      "tomato", "cucumber", "avocado", "lemon", "lime", "calamansi", "onion", "shallot",
      "scallion", "spring onion", "green onion", "garlic", "ginger", "pepper", "capsicum", "chilli", "chili",
      "carrot", "celery", "zucchini", "sweet potato", "potato", "mushroom", "shiitake", "shimeji",
      "asparagus", "cabbage", "bok choy", "xiao bai cai", "snap pea", "french bean", "long bean",
      "green bean", "edamame", "corn", "baby corn", "bean sprout", "cilantro", "coriander", "parsley", "basil"
    ]
  },
  {
    aisle: "Bakery & Dry Goods",
    words: ["bread", "wrap", "tortilla", "baguette", "roll", "bun", "breadcrumb", "panko"]
  },
  {
    aisle: "Dry Goods",
    words: ["rice", "oat", "pasta", "noodle", "soba", "bee hoon", "vermicelli", "spaghetti", "penne", "lentil"]
  }
];

const EXCLUDED_KEYWORDS = [
  "mediterranean", "greek", "shakshuka", "halloumi", "feta", "tzatziki", "hummus",
  "falafel", "tahini", "harissa", "farro", "couscous", "orzo", "tabbouleh",
  "baba ganoush", "za'atar", "zaatar", "sumac", "moussaka", "souvlaki", "gyro",
  "artichoke", "capers", "kalamata", "ricotta", "polenta", "gnocchi", "chorizo"
];

const NON_DINNER_KEYWORDS = [
  "dessert", "cookie", "cookies", "cake", "cupcake", "brownie", "muffin", "scone",
  "cheesecake", "tiramisu", "pudding", "ice cream", "sorbet", "gelato", "fudge",
  "candy", "truffle", "date ball", "energy bite", "energy ball", "frosting", "icing",
  "smoothie", "milkshake", "mocktail", "cocktail", "margarita", "martini", "mojito",
  "sangria", "lemonade", "latte", "espresso", "boba", "drink", "beverage",
  "donut", "doughnut", "cinnamon roll", "pancake", "waffle", "french toast",
  "granola", "overnight oats", "jam", "marmalade", "compote", "pie", "tart", "cobbler", "crisp"
];

export function isExcludedMediterraneanOrExotic(text) {
  const lower = String(text || "").toLowerCase();
  return EXCLUDED_KEYWORDS.some((kw) => lower.includes(kw));
}

export function isNonDinnerRecipe(name, category) {
  const catText = Array.isArray(category) ? category.join(" ") : String(category || "");
  const nameLower = String(name || "").toLowerCase().trim();
  const combined = `${nameLower} ${catText.toLowerCase()}`;
  if (
    NON_DINNER_KEYWORDS.some((kw) => {
      const re = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      return re.test(combined);
    })
  ) {
    return true;
  }
  // Reject standalone condiments/sauces/dressings (e.g., "Yakisoba Sauce", "Chili Oil")
  if (/\b(condiment|sauce|dressing|marinade|seasoning|dip|beverage|drink|dessert|breakfast|snack)\b/i.test(catText)) {
    return true;
  }
  if (/\b(sauce|dressing|marinade|seasoning|spice mix|chutney|chili oil|chilli oil|garlic oil|paste|glaze|dip)\s*(\([^)]*\))?$/i.test(nameLower)) {
    return true;
  }
  return false;
}

function normalizeFoodTerm(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function singularizeToken(word) {
  if (word.length <= 3) return word;
  if (word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.endsWith("oes")) return word.slice(0, -2);
  if (word.endsWith("es") && (word.endsWith("ches") || word.endsWith("shes") || word.endsWith("xes") || word.endsWith("ses"))) {
    return word.slice(0, -2);
  }
  if (word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function normalizeForMatch(str) {
  const cleaned = normalizeFoodTerm(str);
  if (!cleaned) return "";
  return cleaned.split(" ").filter(Boolean).map(singularizeToken).join(" ");
}

export function isFreeWaterIngredient(name) {
  const n = normalizeFoodTerm(name);
  return (
    n === "water" ||
    n === "tap water" ||
    n === "warm water" ||
    n === "hot water" ||
    n === "cold water" ||
    n === "boiling water" ||
    n === "ice" ||
    n === "ice water" ||
    n === "ice cubes"
  );
}

export function pantryItemMatchesIngredient(pantryItem, ing) {
  if (!pantryItem || !pantryItem.stocked) return false;
  if (ing.pantryId && pantryItem.id === ing.pantryId) return true;

  const pNorm = normalizeForMatch(pantryItem.name);
  const iNorm = normalizeForMatch(ing.name);
  if (!pNorm || !iNorm) return false;
  if (pNorm === iNorm) return true;

  const pTokens = pNorm.split(" ");
  const iTokens = iNorm.split(" ");
  if (pNorm.length >= 3 && ` ${iNorm} `.includes(` ${pNorm} `)) return true;
  if (iNorm.length >= 3 && ` ${pNorm} `.includes(` ${iNorm} `)) return true;

  const pAlts = String(pantryItem.name || "").split("/").map(normalizeForMatch).filter((x) => x.length >= 3);
  for (const alt of pAlts) {
    if (alt === iNorm || ` ${iNorm} `.includes(` ${alt} `)) return true;
  }

  return pTokens.length > 1 && pTokens.every((t) => t.length >= 3 && iTokens.includes(t));
}

export function mealFitsPantryOnly(meal, pantryItems) {
  if (!meal || !Array.isArray(meal.ingredients) || meal.ingredients.length === 0) return false;
  const stocked = (pantryItems || []).filter((p) => p && p.stocked);
  if (stocked.length === 0) return false;
  return meal.ingredients.every(
    (ing) => isFreeWaterIngredient(ing.name) || stocked.some((p) => pantryItemMatchesIngredient(p, ing))
  );
}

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
  pack: "pack", packs: "packs",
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

function extractImageUrl(imageField) {
  if (!imageField) return "";
  if (typeof imageField === "string") {
    return imageField.startsWith("http") ? imageField : "";
  }
  if (Array.isArray(imageField)) {
    for (const item of imageField) {
      const url = extractImageUrl(item);
      if (url) return url;
    }
    return "";
  }
  if (typeof imageField === "object") {
    const candidate = imageField.url || imageField.contentUrl || "";
    return typeof candidate === "string" && candidate.startsWith("http") ? candidate : "";
  }
  return "";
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

function inferTags(recipe, ingredients, cookMin, nutrition, steps) {
  const tags = new Set();
  const haystack = [
    recipe.name,
    recipe.description,
    ...(Array.isArray(recipe.recipeCategory) ? recipe.recipeCategory : [recipe.recipeCategory]),
    ...(Array.isArray(recipe.recipeCuisine) ? recipe.recipeCuisine : [recipe.recipeCuisine]),
    recipe.keywords,
    ...(steps || [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const hasMeatOrFish = ingredients.some((i) => i.aisle === "Meat & Seafood");
  if (!hasMeatOrFish) tags.add("vegetarian");
  if (nutrition.protein >= 26 || haystack.includes("high protein")) tags.add("high-protein");
  const methodHaystack = [recipe.name, ...(steps || [])].filter(Boolean).join(" ").toLowerCase();
  const titleLower = String(recipe.name || "").toLowerCase();

  if (
    methodHaystack.includes("air fryer") ||
    methodHaystack.includes("air-fryer") ||
    methodHaystack.includes("airfryer") ||
    methodHaystack.includes("air fry") ||
    methodHaystack.includes("air-fry") ||
    methodHaystack.includes("air-fried") ||
    methodHaystack.includes("air fried")
  ) {
    tags.add("air-fry");
    tags.add("one-pan");
  }
  if (methodHaystack.includes("rice cooker") || methodHaystack.includes("rice-cooker")) {
    tags.add("rice-cooker");
    tags.add("one-pan");
  }
  if (
    /\bsteam(ed|ing|er)?\b/.test(titleLower) ||
    /\b(steamer|steam\s+for|steam\s+over|steam\s+until|over\s+boiling\s+water)\b/.test(methodHaystack)
  ) {
    tags.add("steaming");
    tags.add("one-pan");
  }
  if (
    /\b(deep[\s-]?fry|deep[\s-]?fried|deep[\s-]?frying|shallow[\s-]?fry|karaage|tempura|har\s*cheong)\b/.test(methodHaystack) ||
    (/\b(crispy|fried)\b/.test(titleLower) && /\b(hot\s+oil|fry\s+in\s+oil|submerge|350\s*°?f|175\s*°?c|180\s*°?c|oil\s+for\s+frying|deep\s+oil)\b/.test(methodHaystack))
  ) {
    tags.add("deep-fry");
  }
  if (
    /\b(wok|stir[\s-]?fry|stir[\s-]?fried|pan[\s-]?sear|pan[\s-]?fry|skillet|saut[eé]|fried\s+rice|fried\s+noodle)\b/.test(methodHaystack)
  ) {
    tags.add("wok");
    tags.add("one-pan");
  }
  if (haystack.includes("one pan") || haystack.includes("one-pan") || haystack.includes("sheet pan") || haystack.includes("skillet") || haystack.includes("one pot") || haystack.includes("wok")) {
    tags.add("one-pan");
  }
  if (cookMin === 0 || (cookMin <= 2 && (haystack.includes("no-cook") || haystack.includes("no cook") || haystack.includes("salad")))) {
    tags.add("no-cook");
  }
  if ((nutrition.carbs > 0 && nutrition.carbs <= 28) || haystack.includes("low carb") || haystack.includes("keto")) {
    tags.add("low-carb");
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

export function extractJsonLdRecipe(html, sourceUrl, fallbackSourceName = "Web Recipe", { allowExcluded = false } = {}) {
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

  // Exclude Mediterranean/exotic dishes and desserts/drinks during automatic scraping
  if (!allowExcluded) {
    if (isNonDinnerRecipe(name, recipeNode.recipeCategory)) return null;
    const combinedText = [name, recipeNode.description, recipeNode.recipeCuisine, rawIngredients.join(" ")].join(" ");
    if (isExcludedMediterraneanOrExotic(combinedText)) return null;
  }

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

  // Extract real website dish photo (also fall back to og:image if JSON-LD omitted image)
  let imageUrl = extractImageUrl(recipeNode.image);
  if (!imageUrl) {
    const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["'](https?:\/\/[^"']+)["']/i)
      || html.match(/<meta[^>]+content=["'](https?:\/\/[^"']+)["'][^>]+property=["']og:image["']/i);
    if (ogMatch) imageUrl = ogMatch[1];
  }

  return {
    id: `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    cuisine,
    summary,
    prepMin,
    cookMin,
    tags: inferTags(recipeNode, scaledIngredients, cookMin, nutrition, steps),
    nutrition,
    ingredients: scaledIngredients,
    steps,
    sourceUrl,
    sourceName: hostName,
    imageUrl,
    isScraped: true
  };
}

export function normalizeTheMealDbRecipe(meal) {
  if (!meal || !meal.strMeal) return null;
  if (["Greek", "Moroccan", "Tunisian", "Egyptian", "Turkish"].includes(meal.strArea)) return null;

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

  if (isExcludedMediterraneanOrExotic([meal.strMeal, meal.strArea, ingredients.map((i) => i.name).join(" ")].join(" "))) {
    return null;
  }

  const prepMin = 10;
  const cookMin = 22;
  const isVeg = meal.strCategory === "Vegetarian" || meal.strCategory === "Vegan" || !ingredients.some((i) => i.aisle === "Meat & Seafood");
  const nutrition = {
    calories: 495,
    protein: isVeg ? 22 : 34,
    carbs: 46,
    fat: 18,
    fiber: 6,
    highlight: `${meal.strArea || "Everyday"} dish · Live web recipe`
  };

  const tags = [];
  if (isVeg) tags.push("vegetarian");
  else tags.push("high-protein");
  if ((meal.strInstructions || "").toLowerCase().includes("air fry")) tags.push("air-fry");

  return {
    id: `mealdb-${meal.idMeal}`,
    name: meal.strMeal.trim(),
    cuisine: meal.strArea || meal.strCategory || "Everyday",
    summary: `Real ${meal.strArea || ""} ${meal.strCategory ? meal.strCategory.toLowerCase() : "weeknight"} recipe sourced live from TheMealDB.`.replace(/\s+/g, " "),
    prepMin,
    cookMin,
    tags,
    nutrition,
    ingredients: ingredients.slice(0, 12),
    steps,
    sourceUrl: meal.strSource || `https://www.themealdb.com/meal/${meal.idMeal}`,
    sourceName: meal.strSource
      ? (() => {
          try {
            return new URL(meal.strSource).hostname.replace(/^www\./, "");
          } catch {
            return "TheMealDB";
          }
        })()
      : "TheMealDB",
    imageUrl: meal.strMealThumb && meal.strMealThumb.startsWith("http") ? meal.strMealThumb : "",
    isScraped: true
  };
}
