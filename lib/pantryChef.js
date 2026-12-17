// Creative Singapore Pantry Chef — Zero-API-Key Strict Pantry-Only Meal Composer
// Generates genuinely varied, delicious, ≤45m Singapore weeknight dishes using
// EXCLUSIVELY the user's stocked pantry items (plus tap water). Zero unstocked items ever added.

import { guessAisle, mealFitsPantryOnly } from "./recipeParser.js";

const PROTEIN_PATTERNS = [
  { re: /\b(chicken\s*breasts?|chicken\s*fillets?|chicken\s*tenders?)\b/i, kind: "chicken-lean", label: "chicken breast", cal: 230, pro: 43, carb: 0, fat: 5, meat: true },
  { re: /\b(chicken\s*thighs?|chicken\s*drumsticks?|chicken\s*drums?|chicken\s*wings?|chicken\s*legs?|chicken)\b/i, kind: "chicken", label: "chicken", cal: 280, pro: 34, carb: 0, fat: 15, meat: true },
  { re: /\b(salmon|saba|mackerel)\b/i, kind: "fish-oily", label: "fish", cal: 310, pro: 34, carb: 0, fat: 19, meat: true },
  { re: /\b(cod|seabass|sea\s*bass|tilapia|barramundi|dory|fish\s*fillets?|fish)\b/i, kind: "fish-white", label: "fish", cal: 210, pro: 35, carb: 0, fat: 6, meat: true },
  { re: /\b(prawns?|shrimps?)\b/i, kind: "seafood", label: "prawns", cal: 190, pro: 34, carb: 1, fat: 3, meat: true },
  { re: /\b(canned\s*tuna|tuna|sardines?|mackerel\s*in)\b/i, kind: "canned-fish", label: "tuna", cal: 200, pro: 36, carb: 0, fat: 5, meat: true, readyToEat: true },
  { re: /\b(minced\s*pork|ground\s*pork|pork\s*belly|pork\s*collar|pork\s*loin|pork\s*chops?|pork)\b/i, kind: "pork", label: "pork", cal: 290, pro: 32, carb: 0, fat: 17, meat: true },
  { re: /\b(beef|steaks?|minced\s*beef|ground\s*beef|shabu)\b/i, kind: "beef", label: "beef", cal: 300, pro: 35, carb: 0, fat: 16, meat: true },
  { re: /\b(turkey|duck|sausages?|ham|bacon|luncheon|fishcakes?|fish\s*balls?|meatballs?)\b/i, kind: "other-meat", label: "protein", cal: 260, pro: 28, carb: 4, fat: 14, meat: true },
  { re: /\b(eggs?)\b/i, kind: "egg", label: "eggs", cal: 210, pro: 18, carb: 2, fat: 14, meat: false },
  { re: /\b(silken\s*tofu|soft\s*tofu|egg\s*tofu)\b/i, kind: "soft-tofu", label: "silken tofu", cal: 160, pro: 16, carb: 6, fat: 8, meat: false, readyToEat: true },
  { re: /\b(tofu|tau\s*kwa|tempeh|beancurd)\b/i, kind: "tofu", label: "tofu", cal: 210, pro: 22, carb: 6, fat: 11, meat: false },
  { re: /\b(edamame|chickpeas?|lentils?|black\s*beans?|white\s*beans?|kidney\s*beans?|cottage\s*cheese|greek\s*yogurt)\b/i, kind: "plant-protein", label: "plant protein", cal: 220, pro: 16, carb: 26, fat: 4, meat: false, readyToEat: true }
];

const VEG_PATTERNS = /\b(broccoli|broccolini|chye\s*sim|kai\s*lan|kailan|bok\s*choy|xiao\s*bai\s*cai|spinach|bayam|kale|cabbage|french\s*beans?|long\s*beans?|green\s*beans?|snap\s*peas?|asparagus|mushrooms?|shiitake|shimeji|enoki|carrots?|capsicums?|bell\s*peppers?|tomato(?:es)?|cherry\s*tomato(?:es)?|cucumbers?|zucchinis?|eggplants?|brinjals?|corn|baby\s*corn|bean\s*sprouts?|taugeh|lettuce|salad|greens|cauliflower|lady\s*fingers?|okra|kang\s*kong|kangkong|celery|bitter\s*gourd|lotus\s*root|pumpkin|avocados?)\b/i;

const RAW_FRIENDLY_VEG = /\b(cucumbers?|tomato(?:es)?|cherry\s*tomato(?:es)?|lettuce|salad|avocados?|carrots?|capsicums?|bell\s*peppers?|cabbage|spinach|spring\s*onions?|scallions?|coriander|cilantro)\b/i;

const CARB_PATTERNS = [
  { re: /\b(jasmine\s*rice|brown\s*rice|white\s*rice|basmati|short\s*grain\s*rice|cooked\s*rice|rice)\b/i, kind: "rice", cal: 220, pro: 4, carb: 48, fat: 1 },
  { re: /\b(soba|udon|ramen|bee\s*hoon|vermicelli|kway\s*teow|yellow\s*noodles?|mee\s*pok|instant\s*noodles?|egg\s*noodles?|rice\s*noodles?|noodles?)\b/i, kind: "noodle", cal: 230, pro: 7, carb: 46, fat: 2 },
  { re: /\b(pasta|spaghetti|penne|macaroni|fusilli|linguine)\b/i, kind: "pasta", cal: 240, pro: 8, carb: 48, fat: 2 },
  { re: /\b(bread|toast|sourdough|wraps?|tortillas?|pita|buns?|rolls?|mantou)\b/i, kind: "bread", cal: 190, pro: 6, carb: 36, fat: 3 },
  { re: /\b(sweet\s*potato(?:es)?|potato(?:es)?|yams?)\b/i, kind: "potato", cal: 170, pro: 4, carb: 38, fat: 0 },
  { re: /\b(quinoa|oats?|barley|millet)\b/i, kind: "grain", cal: 200, pro: 7, carb: 36, fat: 3 }
];

const AROMATIC_PATTERNS = /\b(garlic|ginger|onions?|shallots?|spring\s*onions?|scallions?|green\s*onions?|chill(?:i|ies)|chil(?:i|ies)|lemongrass|limes?|lemons?|calamansi|coriander|cilantro|basil|parsley)\b/i;

const OIL_PATTERNS = /\b(cooking\s*oil|vegetable\s*oil|canola\s*oil|olive\s*oil|neutral\s*oil|avocado\s*oil|sesame\s*oil|butter|ghee)\b/i;

const SAUCE_PATTERNS = /\b(light\s*soy|dark\s*soy|soy\s*sauce|oyster\s*sauce|teriyaki|sesame\s*oil|fish\s*sauce|mirin|sake|shaoxing|hoisin|gochujang|miso|sriracha|chilli\s*sauce|chili\s*sauce|sweet\s*chilli|tomato\s*sauce|ketchup|honey|vinegar|black\s*vinegar|rice\s*vinegar|mayo|mayonnaise|peanut\s*butter|curry\s*paste|curry\s*powder|sambal|black\s*bean\s*sauce|chicken\s*stock|stock|broth|coconut\s*milk|worcestershire|bbq\s*sauce|pesto|mustard)\b/i;

const SPICE_PATTERNS = /\b(salt|pepper|black\s*pepper|white\s*pepper|paprika|cumin|garlic\s*powder|onion\s*powder|chilli\s*flakes?|chili\s*flakes?|five\s*spice|5\s*spice|turmeric|curry\s*powder|oregano|thyme|rosemary|italian\s*herbs?|cajun|furikake|sesame\s*seeds?|sugar|cornstarch|corn\s*flour|flour)\b/i;

function titleCase(str) {
  return String(str || "")
    .trim()
    .split(/\s+/)
    .map((w) => (w.length ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

function classifyPantry(pantryItems) {
  const stocked = (pantryItems || []).filter((p) => p && p.stocked && p.name && p.name.trim());
  const proteins = [];
  const vegs = [];
  const carbs = [];
  const aromatics = [];
  const oils = [];
  const sauces = [];
  const spices = [];
  const others = [];

  for (const item of stocked) {
    const name = item.name.trim();
    let matched = false;

    const pMatch = PROTEIN_PATTERNS.find((p) => p.re.test(name));
    if (pMatch) {
      proteins.push({ item, meta: pMatch });
      matched = true;
    }

    if (!matched && VEG_PATTERNS.test(name)) {
      vegs.push({ item, rawFriendly: RAW_FRIENDLY_VEG.test(name) });
      matched = true;
    }

    const cMatch = !matched ? CARB_PATTERNS.find((c) => c.re.test(name)) : null;
    if (cMatch) {
      carbs.push({ item, meta: cMatch });
      matched = true;
    }

    if (!matched && AROMATIC_PATTERNS.test(name)) {
      aromatics.push(item);
      matched = true;
    }

    if (!matched && OIL_PATTERNS.test(name)) {
      oils.push(item);
      if (/sesame\s*oil/i.test(name)) sauces.push(item);
      matched = true;
    }

    if (!matched && SAUCE_PATTERNS.test(name)) {
      sauces.push(item);
      matched = true;
    }

    if (!matched && SPICE_PATTERNS.test(name)) {
      spices.push(item);
      matched = true;
    }

    if (!matched) {
      others.push(item);
    }
  }

  const eggs = proteins.filter((p) => p.meta.kind === "egg");
  const mainProteins = proteins.filter((p) => p.meta.kind !== "egg");
  const primaryProteins = mainProteins.length > 0 ? mainProteins : proteins;

  return { stocked, proteins, mainProteins, primaryProteins, eggs, vegs, carbs, aromatics, oils, sauces, spices, others };
}

function pickFlavorPrefix(aromatics, sauces, spices) {
  const names = [...aromatics, ...sauces, ...spices].map((x) => x.name.toLowerCase());
  const has = (re) => names.some((n) => re.test(n));

  const accents = [];
  if (has(/garlic/) && has(/soy/)) accents.push("Garlic-Soy");
  else if (has(/ginger/) && has(/soy|sesame/)) accents.push("Ginger-Soy");
  else if (has(/honey/) && has(/soy|garlic/)) accents.push("Honey-Garlic");
  else if (has(/teriyaki/)) accents.push("Teriyaki");
  else if (has(/oyster/)) accents.push("Oyster-Glazed");
  else if (has(/gochujang|sambal|sriracha|chilli|chili/)) accents.push("Spicy");
  else if (has(/miso/)) accents.push("Miso-Glazed");
  else if (has(/curry/)) accents.push("Fragrant Curry");
  else if (has(/black\s*pepper|white\s*pepper|pepper/)) accents.push("Cracked Pepper");
  else if (has(/lemon|lime|calamansi/)) accents.push("Zesty Citrus");
  else if (has(/garlic/)) accents.push("Aromatic Garlic");
  else if (has(/ginger/)) accents.push("Ginger");
  else if (has(/sesame/)) accents.push("Toasted Sesame");
  else if (has(/soy/)) accents.push("Savory Soy");
  else if (has(/paprika|cumin|five\s*spice/)) accents.push("Spiced");
  else if (has(/butter/)) accents.push("Golden Butter");

  return accents[0] || "";
}

function defaultQtyForRole(item, role) {
  const n = item.name.toLowerCase();
  if (role === "protein") {
    if (/\begg\b/.test(n)) return { qty: 4, unit: "whole" };
    if (/\b(can|tuna|sardine)\b/.test(n)) return { qty: 1, unit: "can" };
    if (/\btofu|tau\s*kwa|tempeh\b/.test(n)) return { qty: 300, unit: "g" };
    return { qty: 300, unit: "g" };
  }
  if (role === "egg") return { qty: 3, unit: "whole" };
  if (role === "veg") {
    if (/\b(tomato|cucumber|avocado|carrot|capsicum|zucchini|eggplant)\b/.test(n)) return { qty: 1, unit: "whole" };
    return { qty: 200, unit: "g" };
  }
  if (role === "carb") {
    if (/\b(bread|wrap|tortilla|bun|pita)\b/.test(n)) return { qty: 2, unit: "pcs" };
    if (/\b(potato|sweet\s*potato)\b/.test(n)) return { qty: 250, unit: "g" };
    return { qty: 180, unit: "g" };
  }
  if (role === "aromatic") {
    if (/\bgarlic\b/.test(n)) return { qty: 3, unit: "cloves" };
    if (/\bginger\b/.test(n)) return { qty: 4, unit: "slices" };
    if (/\b(spring\s*onion|scallion|green\s*onion)\b/.test(n)) return { qty: 2, unit: "stalks" };
    if (/\b(lime|lemon|calamansi|onion|shallot|chilli|chili)\b/.test(n)) return { qty: 1, unit: "whole" };
    return { qty: 1, unit: "tbsp" };
  }
  if (role === "oil") return { qty: 1, unit: "tbsp" };
  if (role === "sauce") return { qty: 1.5, unit: "tbsp" };
  if (role === "spice") return { qty: 0.5, unit: "tsp" };
  return { qty: 1, unit: "portion" };
}

function makeIng(item, role) {
  const d = defaultQtyForRole(item, role);
  return {
    name: item.name.trim(),
    pantryId: item.id,
    qty: d.qty,
    unit: d.unit,
    aisle: item.aisle || guessAisle(item.name)
  };
}

function buildSeasoningList(cat, maxSauces = 2, maxAromatics = 2, includeOil = true) {
  const ings = [];
  const seen = new Set();
  const add = (item, role) => {
    const key = item.name.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    ings.push(makeIng(item, role));
  };

  if (includeOil && cat.oils.length > 0) add(cat.oils[0], "oil");
  cat.aromatics.slice(0, maxAromatics).forEach((a) => add(a, "aromatic"));
  cat.sauces.slice(0, maxSauces).forEach((s) => add(s, "sauce"));
  cat.spices.slice(0, 2).forEach((sp) => add(sp, "spice"));
  return ings;
}

function describeSeasonings(seasonings) {
  if (!seasonings.length) return "a pinch of your preferred seasoning if desired";
  return seasonings.map((s) => s.name.toLowerCase()).join(", ");
}

function estimateNutrition(proteinMeta, vegCount, carbMeta, hasOil, extraEgg) {
  let calories = (proteinMeta?.cal || 0) + (carbMeta?.cal || 0) + vegCount * 45 + (hasOil ? 80 : 10) + (extraEgg ? 110 : 0);
  let protein = (proteinMeta?.pro || 4) + (carbMeta?.pro || 0) + vegCount * 3 + (extraEgg ? 9 : 0);
  let carbs = (proteinMeta?.carb || 0) + (carbMeta?.carb || 0) + vegCount * 7;
  let fat = (proteinMeta?.fat || 2) + (carbMeta?.fat || 0) + (hasOil ? 9 : 1) + (extraEgg ? 7 : 0);
  const fiber = Math.max(1, vegCount * 4 + (carbMeta ? 3 : 0));
  calories = Math.max(180, Math.round(calories / 10) * 10);
  return {
    calories,
    protein,
    carbs,
    fat,
    fiber,
    highlight: `${protein}g protein · 100% from your pantry`
  };
}

const METHOD_TAGS = new Set(["air-fry", "rice-cooker", "wok", "steaming", "deep-fry", "no-cook"]);

function computeTags({
  isAirFry = false,
  isRiceCooker = false,
  isWok = false,
  isSteaming = false,
  isDeepFry = false,
  isOnePan = false,
  isNoCook = false,
  isMeat = false,
  nutrition
}) {
  const tags = new Set();
  if (isAirFry) {
    tags.add("air-fry");
    tags.add("one-pan");
  }
  if (isRiceCooker) {
    tags.add("rice-cooker");
    tags.add("one-pan");
  }
  if (isWok) {
    tags.add("wok");
    tags.add("one-pan");
  }
  if (isSteaming) {
    tags.add("steaming");
    tags.add("one-pan");
  }
  if (isDeepFry) {
    tags.add("deep-fry");
  }
  if (isOnePan) tags.add("one-pan");
  if (isNoCook) tags.add("no-cook");
  if (!isMeat) tags.add("vegetarian");
  if (nutrition.protein >= 24) tags.add("high-protein");
  if (nutrition.carbs <= 25) tags.add("low-carb");
  return Array.from(tags);
}

function dedupeIngredients(list) {
  const seen = new Set();
  return list.filter((ing) => {
    const key = ing.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function createDishId(slug) {
  return `pantry-${slug}-${Date.now().toString(36).slice(-4)}-${Math.random().toString(36).slice(2, 5)}`;
}

/**
 * Generates a diverse set of creative, 100% Pantry-Only Singapore weeknight dishes
 * strictly from the user's stocked pantry items.
 */
export function generatePantryChefMeals({ pantryItems = [], maxTime = 45, method = "all", diet = "all", tag = "all", count = 1, recentTitles = [] }) {
  const effectiveMethod = method && method !== "all" ? method : (METHOD_TAGS.has(tag) ? tag : "all");
  const effectiveDiet = diet && diet !== "all" ? diet : (tag && tag !== "all" && !METHOD_TAGS.has(tag) ? tag : "all");

  const cat = classifyPantry(pantryItems);
  if (cat.stocked.length === 0) return [];

  const flavor = pickFlavorPrefix(cat.aromatics, cat.sauces, cat.spices);
  const flavorSpace = flavor ? `${flavor} ` : "";
  const candidates = [];

  const pushCandidate = (dish) => {
    dish.ingredients = dedupeIngredients(dish.ingredients);
    if (dish.ingredients.length === 0) return;
    if (dish.prepMin + dish.cookMin > maxTime) return;
    if (effectiveMethod !== "all" && !dish.tags.includes(effectiveMethod)) return;
    if (effectiveDiet !== "all" && !dish.tags.includes(effectiveDiet)) return;
    // Double-check ironclad 100% Pantry-Only invariant
    if (!mealFitsPantryOnly(dish, pantryItems)) return;
    candidates.push(dish);
  };

  // Pick representative items across pantry (supports multiple proteins/vegs/carbs for extra variety)
  const proteinPool = cat.primaryProteins.slice(0, 3);
  const vegPool = cat.vegs.slice(0, 3);
  const carbPool = cat.carbs.slice(0, 2);
  const eggItem = cat.eggs[0]?.item || null;

  for (const pEntry of proteinPool) {
    const pName = titleCase(pEntry.item.name);
    const pLower = pEntry.item.name.toLowerCase();
    const pMeta = pEntry.meta;
    const isChickenOrMeat = pMeta.meat && pMeta.kind !== "canned-fish";
    const vEntry = vegPool[0] || null;
    const v2Entry = vegPool[1] || null;
    const cEntry = carbPool[0] || null;

    // 1. AIR-FRYER: Juicy Sliced / Crisp Air-Fried [Protein] (works even with ONLY 1 protein in pantry!)
    if (pMeta.kind !== "soft-tofu" && pMeta.kind !== "canned-fish" && pMeta.kind !== "egg") {
      const seas = buildSeasoningList(cat, 2, 2, true);
      const ings = [makeIng(pEntry.item, "protein"), ...seas];
      const nutr = estimateNutrition(pMeta, 0, null, cat.oils.length > 0, false);
      const isFish = pMeta.kind.startsWith("fish") || pMeta.kind === "seafood";
      const cookMin = isFish ? 10 : 14;
      const temp = isFish ? 190 : 195;
      pushCandidate({
        id: createDishId("af-main"),
        name: `Air-Fryer ${flavorSpace}Juicy ${pName}`,
        cuisine: "Singapore Home",
        summary: `Fast, golden air-fried ${pLower} cooked strictly from your home pantry — juicy inside with crisp edges and zero stove cleanup.`,
        prepMin: 5,
        cookMin,
        tags: computeTags({ isAirFry: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Pat ${pLower} dry with kitchen paper and slice or butterfly to an even ~2 cm thickness so it cooks evenly without drying out.`,
          seas.length
            ? `Coat evenly with ${describeSeasonings(seas)} and let sit 3 minutes while preheating the air fryer to ${temp}°C.`
            : `Preheat the air fryer to ${temp}°C (even unseasoned, drying the surface first creates a crisp golden crust).`,
          `Air-fry at ${temp}°C for ${cookMin} minutes, flipping halfway through until cooked through and lightly browned.`,
          `Rest 3 minutes before slicing across the grain so all the juices stay locked in.`
        ],
        isPantryChef: true
      });

      // 2. AIR-FRYER BITES: Bite-Sized Caramelized/Crispy [Protein] Bites (different cut, faster, crispier!)
      const seasBites = buildSeasoningList(cat, 2, 1, true);
      const ingsBites = [makeIng(pEntry.item, "protein"), ...seasBites];
      const biteCook = isFish ? 8 : 11;
      pushCandidate({
        id: createDishId("af-bites"),
        name: `Crispy Air-Fryer ${flavorSpace}${pName} Bites`,
        cuisine: "Singapore Home",
        summary: `Bite-sized pieces of ${pLower} air-fried at high heat for maximum crispy surface area in under ${biteCook + 6} minutes.`,
        prepMin: 5,
        cookMin: biteCook,
        tags: computeTags({ isAirFry: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ingsBites,
        steps: [
          `Cut ${pLower} into uniform 2.5 cm bite-sized cubes and pat thoroughly dry.`,
          seasBites.length
            ? `Toss in a bowl with ${describeSeasonings(seasBites)} until every piece is lightly coated.`
            : `Spread the cubes in a single layer in the air-fryer basket with space between pieces for airflow.`,
          `Air-fry at 200°C for ${biteCook} minutes, shaking the basket vigorously at the halfway mark until golden and crisp at the edges.`,
          `Serve hot straight from the basket.`
        ],
        isPantryChef: true
      });
    }

    // 3. AIR-FRYER ONE-BASKET: [Protein] & Roasted [Veg]
    if (vEntry && pMeta.kind !== "soft-tofu" && pMeta.kind !== "canned-fish" && pMeta.kind !== "egg") {
      const vName = titleCase(vEntry.item.name);
      const vLower = vEntry.item.name.toLowerCase();
      const seas = buildSeasoningList(cat, 2, 2, true);
      const ings = [makeIng(pEntry.item, "protein"), makeIng(vEntry.item, "veg"), ...seas];
      const nutr = estimateNutrition(pMeta, 1, null, cat.oils.length > 0, false);
      pushCandidate({
        id: createDishId("af-veg"),
        name: `Air-Fryer ${flavorSpace}${pName} & Charred ${vName}`,
        cuisine: "Singapore Home",
        summary: `A complete one-basket protein-and-greens dinner made 100% from your pantry — crisp ${vLower} alongside tender ${pLower}.`,
        prepMin: 6,
        cookMin: 14,
        tags: computeTags({ isAirFry: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Slice ${pLower} into even strips and cut ${vLower} into bite-sized pieces.`,
          seas.length
            ? `Toss both with ${describeSeasonings(seas)}.`
            : `Pat both dry so they roast cleanly instead of steaming.`,
          `Air-fry ${pLower} at 190°C for 6 minutes first, then add ${vLower} to the basket, shake well, and air-fry another 7–8 minutes until tender-crisp and cooked through.`,
          `Rest 2 minutes and serve straight from the basket.`
        ],
        isPantryChef: true
      });
    }

    // 4. AIR-FRYER TRAY WITH CARB (Potato / Sweet Potato / Bread)
    if (cEntry && (cEntry.meta.kind === "potato" || cEntry.meta.kind === "bread") && pMeta.kind !== "egg" && pMeta.kind !== "canned-fish") {
      const cName = titleCase(cEntry.item.name);
      const cLower = cEntry.item.name.toLowerCase();
      const seas = buildSeasoningList(cat, 2, 2, true);
      const ings = [makeIng(pEntry.item, "protein"), makeIng(cEntry.item, "carb"), ...seas];
      const nutr = estimateNutrition(pMeta, 0, cEntry.meta, cat.oils.length > 0, false);
      pushCandidate({
        id: createDishId("af-carb"),
        name: `Air-Fryer ${flavorSpace}${pName} & Crisp ${cName}`,
        cuisine: "Weeknight Fusion",
        summary: `Hearty air-fryer dinner pairing juicy ${pLower} with golden ${cLower} — zero extra groceries needed.`,
        prepMin: 7,
        cookMin: 18,
        tags: computeTags({ isAirFry: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          cEntry.meta.kind === "potato"
            ? `Dice ${cLower} into small 1.5 cm cubes and air-fry at 195°C for 8 minutes first to get a head start.`
            : `Slice ${pLower} evenly and cut ${cLower} into thick slices or soldiers for toasting at the end.`,
          `Season ${pLower} ${seas.length ? `with ${describeSeasonings(seas)}` : "lightly"} and add to the air-fryer basket.`,
          cEntry.meta.kind === "potato"
            ? `Air-fry together at 190°C for 10–12 minutes, shaking halfway, until ${pLower} is juicy and ${cLower} is crisp.`
            : `Air-fry ${pLower} at 190°C for 11 minutes, tucking ${cLower} in for the final 3 minutes until warm and golden.`
        ],
        isPantryChef: true
      });
    }

    // 5. PAN-SEARED ONE-PAN SKILLET [Protein] (works even with ONLY 1 protein!)
    if (pMeta.kind !== "canned-fish" && pMeta.kind !== "egg") {
      const seas = buildSeasoningList(cat, 2, 2, true);
      const ings = [makeIng(pEntry.item, "protein"), ...seas];
      const nutr = estimateNutrition(pMeta, 0, null, cat.oils.length > 0, false);
      pushCandidate({
        id: createDishId("pan-sear"),
        name: `15-Minute Pan-Seared ${flavorSpace}${pName}`,
        cuisine: "Singapore Home",
        summary: `Quick golden pan-sear for ${pLower} sliced thin so it cooks fast and stays succulent — 100% from your pantry.`,
        prepMin: 5,
        cookMin: 10,
        tags: computeTags({ isWok: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Slice ${pLower} horizontally into thin cutlets (about 1.5 cm) and pat dry for a clean sear.`,
          `Heat a non-stick pan over medium-high heat${cat.oils.length ? ` with ${cat.oils[0].name.toLowerCase()}` : ""}.`,
          `Sear ${pLower} for 3–4 minutes per side until deeply golden and cooked through.`,
          seas.length
            ? `Reduce heat to low and glaze or toss briefly with ${describeSeasonings(seas)} for 1 minute before serving.`
            : `Rest 2 minutes off the heat, slice, and serve warm.`
        ],
        isPantryChef: true
      });
    }

    // 5B. DEEP-FRY: Golden Deep-Fried Crispy [Protein] Bites (when cooking oil is stocked!)
    if (cat.oils.length > 0 && pMeta.kind !== "soft-tofu" && pMeta.kind !== "canned-fish" && pMeta.kind !== "egg") {
      const dfSeas = buildSeasoningList(cat, 2, 1, true);
      const dfIngs = [makeIng(pEntry.item, "protein"), ...dfSeas];
      const dfNutr = estimateNutrition(pMeta, 0, null, true, false);
      pushCandidate({
        id: createDishId("deepfry"),
        name: `Golden Deep-Fried ${flavorSpace}Crispy ${pName}`,
        cuisine: "Singapore Home",
        summary: `Shatteringly crisp, golden shallow- or deep-fried ${pLower} bites cooked at 180°C and drained on kitchen paper — 100% from your pantry.`,
        prepMin: 6,
        cookMin: 10,
        tags: computeTags({ isDeepFry: true, isMeat: pMeta.meat, nutrition: dfNutr }),
        nutrition: dfNutr,
        ingredients: dfIngs,
        steps: [
          `Cut ${pLower} into uniform 3 cm bite-sized chunks and pat completely dry so the oil stays calm and the crust turns crisp.`,
          dfSeas.length > 1
            ? `Toss with ${describeSeasonings(dfSeas.filter((s) => s.name !== cat.oils[0].name))} and rest 4 minutes.`
            : `Season lightly if desired and keep pieces dry before frying.`,
          `Heat ${cat.oils[0].name.toLowerCase()} in a small deep pot or wok to ~175–180°C (a wooden chopstick bubbles briskly).`,
          `Deep-fry in batches for 4–6 minutes until deeply golden and cooked through; drain well on kitchen paper and serve hot.`
        ],
        isPantryChef: true
      });
    }

    // 6. CANTONESE-STYLE POACHED / SHREDDED [Protein]
    if (pMeta.kind === "chicken-lean" || pMeta.kind === "chicken" || pMeta.kind === "pork") {
      const seas = buildSeasoningList(cat, 2, 2, false);
      const ings = [makeIng(pEntry.item, "protein"), { name: "Water", qty: 500, unit: "ml", aisle: "Pantry" }, ...seas];
      const nutr = estimateNutrition(pMeta, 0, null, false, false);
      pushCandidate({
        id: createDishId("poached"),
        name: `Cantonese-Style Poached ${flavorSpace}${pName}`,
        cuisine: "Chinese Home",
        summary: `Ultra-tender Singapore-style poached ${pLower} — zero oil needed, silky texture, ready in 20 minutes straight from your pantry.`,
        prepMin: 4,
        cookMin: 16,
        tags: computeTags({ isOnePan: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Place ${pLower} in a pot and cover with water${cat.aromatics.length ? ` along with ${cat.aromatics[0].name.toLowerCase()}` : ""}.`,
          `Bring just to a gentle boil, immediately turn heat down to the lowest simmer, cover, and poach 8 minutes.`,
          `Turn off the heat and keep covered for 6 minutes so the residual heat finishes cooking the ${pLower} silky-tender without drying it out.`,
          seas.length
            ? `Slice or shred and drizzle with ${describeSeasonings(seas)} (plus 2 tbsp of the warm poaching broth).`
            : `Slice thinly or shred and serve warm with a spoonful of the light savory poaching broth.`
        ],
        isPantryChef: true
      });
    }

    // 7. STEAMING: Home-Style Steamed [Protein] (works for chicken, fish, prawns, pork, tofu!)
    if (pMeta.kind !== "canned-fish" && pMeta.kind !== "egg") {
      const steamSeas = buildSeasoningList(cat, 2, 2, false);
      const steamIngs = [makeIng(pEntry.item, "protein")];
      if (vEntry) steamIngs.push(makeIng(vEntry.item, "veg"));
      steamIngs.push(...steamSeas);
      const steamNutr = estimateNutrition(pMeta, vEntry ? 1 : 0, null, false, false);
      const isDelicate = pMeta.kind.startsWith("fish") || pMeta.kind === "seafood" || pMeta.kind.includes("tofu");
      const steamMin = isDelicate ? 10 : 14;
      pushCandidate({
        id: createDishId("steamed"),
        name: `Cantonese Steamed ${flavorSpace}${pName}${vEntry ? ` & ${titleCase(vEntry.item.name)}` : ""}`,
        cuisine: "Chinese Home",
        summary: `Light, nourishing steamed ${pLower}${vEntry ? ` with ${vEntry.item.name.toLowerCase()}` : ""} — clean Singapore weeknight comfort with minimal oil.`,
        prepMin: 5,
        cookMin: steamMin,
        tags: computeTags({ isSteaming: true, isMeat: pMeta.meat, nutrition: steamNutr }),
        nutrition: steamNutr,
        ingredients: steamIngs,
        steps: [
          `Arrange ${isDelicate ? pLower : `thinly sliced ${pLower}`}${vEntry ? ` alongside ${vEntry.item.name.toLowerCase()}` : ""} in a shallow heatproof plate so steam circulates evenly.`,
          steamSeas.length
            ? `Top evenly with ${describeSeasonings(steamSeas)}.`
            : `Spread evenly on the plate so everything steams through at the same pace.`,
          `Steam over boiling water (covered) on medium-high heat for ${steamMin} minutes until tender and cooked through.`,
          `Spoon the natural savory juices from the plate over the slices and serve hot.`
        ],
        isPantryChef: true
      });
    }

    // 8. WOK STIR-FRY: [Protein] & [Veg] (+ optional 2nd veg)
    if (vEntry && pMeta.kind !== "canned-fish") {
      const vName = titleCase(vEntry.item.name);
      const vLower = vEntry.item.name.toLowerCase();
      const seas = buildSeasoningList(cat, 2, 2, true);
      const ings = [makeIng(pEntry.item, "protein"), makeIng(vEntry.item, "veg")];
      if (v2Entry) ings.push(makeIng(v2Entry.item, "veg"));
      ings.push(...seas);
      const nutr = estimateNutrition(pMeta, v2Entry ? 2 : 1, null, cat.oils.length > 0, false);
      pushCandidate({
        id: createDishId("stirfry"),
        name: `Wok-Tossed ${flavorSpace}${pName} & ${vName} Stir-Fry`,
        cuisine: "Chinese Home",
        summary: `High-heat Singapore home-style stir-fry pairing ${pLower} with crisp ${vLower} — 100% from your stocked pantry.`,
        prepMin: 6,
        cookMin: 10,
        tags: computeTags({ isWok: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Slice ${pLower} thinly and cut ${vLower}${v2Entry ? ` and ${v2Entry.item.name.toLowerCase()}` : ""} into bite-sized pieces.`,
          `Heat a wok or wide skillet over high heat${cat.oils.length ? ` with ${cat.oils[0].name.toLowerCase()}` : ""}${cat.aromatics.length ? ` and sear ${cat.aromatics[0].name.toLowerCase()} for 20 seconds until fragrant` : ""}.`,
          `Stir-fry ${pLower} for 4–5 minutes until nearly cooked through, then toss in ${vLower}${v2Entry ? ` and ${v2Entry.item.name.toLowerCase()}` : ""} with a splash of water for 3 minutes until vibrant and tender-crisp.`,
          seas.length
            ? `Finish by tossing vigorously with ${describeSeasonings(seas)} for 1 minute and serve immediately.`
            : `Serve hot straight from the wok.`
        ],
        isPantryChef: true
      });
    }

    // 9. RICE COOKER ONE-POT MEAL & RICE BOWLS ([Protein] + Rice + optional Egg/Veg)
    if (cEntry && cEntry.meta.kind === "rice") {
      const seas = buildSeasoningList(cat, 2, 2, false);
      const ings = [makeIng(pEntry.item, "protein"), makeIng(cEntry.item, "carb")];
      if (eggItem && pMeta.kind !== "egg") ings.push(makeIng(eggItem, "egg"));
      if (vEntry) ings.push(makeIng(vEntry.item, "veg"));
      ings.push(...seas);
      const hasExtraEgg = Boolean(eggItem && pMeta.kind !== "egg");
      const nutr = estimateNutrition(pMeta, vEntry ? 1 : 0, cEntry.meta, false, hasExtraEgg);

      // 9A. ONE-POT RICE COOKER MEAL (press start & walk away!)
      const rcIngs = [makeIng(pEntry.item, "protein"), makeIng(cEntry.item, "carb"), { name: "Water", qty: 300, unit: "ml", aisle: "Pantry" }];
      if (vEntry) rcIngs.push(makeIng(vEntry.item, "veg"));
      rcIngs.push(...seas);
      pushCandidate({
        id: createDishId("ricecooker"),
        name: `One-Pot Rice Cooker ${flavorSpace}${pName}${vEntry ? ` & ${titleCase(vEntry.item.name)}` : ""} Rice`,
        cuisine: "Singapore Home",
        summary: `Hands-free Singapore rice cooker dinner — everything cooks together in one pot so the rice absorbs all the savory ${pLower} juices.`,
        prepMin: 6,
        cookMin: 28,
        tags: computeTags({ isRiceCooker: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: rcIngs,
        steps: [
          `Rinse ${cEntry.item.name.toLowerCase()} cleanly and add to the rice cooker pot with 300 ml water${seas.length ? ` and half of the ${describeSeasonings(seas)}` : ""}.`,
          `Cut ${pLower} into bite-sized pieces${seas.length ? ` and toss with the remaining ${describeSeasonings(seas)}` : ""}; lay evenly across the top of the rice without stirring.`,
          `Close the lid and press Cook (standard white-rice cycle, ~25 minutes).`,
          vEntry
            ? `During the final 5 minutes, tuck chopped ${vEntry.item.name.toLowerCase()} on top to steam through, then fluff everything together and serve warm.`
            : `Let rest 5 minutes on Keep Warm, fluff everything gently from the bottom, and serve hot.`
        ],
        isPantryChef: true
      });

      // 9B. SILKY OYAKODON / RICE BOWL
      pushCandidate({
        id: createDishId("ricebowl"),
        name: hasExtraEgg
          ? `Silky ${flavorSpace}${pName} & Egg Rice Bowl`
          : `One-Bowl ${flavorSpace}${pName} & ${titleCase(cEntry.item.name)}`,
        cuisine: "Japanese-SG Fusion",
        summary: hasExtraEgg
          ? `Comforting oyakodon-style bowl with tender ${pLower} and softly set egg over warm ${cEntry.item.name.toLowerCase()} — zero extra items needed.`
          : `Satisfying weeknight rice bowl topped with savory ${pLower}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""} straight from your pantry.`,
        prepMin: 6,
        cookMin: 16,
        tags: computeTags({ isWok: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Cook or warm ${cEntry.item.name.toLowerCase()} while slicing ${pLower} into bite-sized strips${vEntry ? ` and chopping ${vEntry.item.name.toLowerCase()}` : ""}.`,
          `Simmer ${pLower}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""} in a shallow skillet with 80 ml water${seas.length ? ` and ${describeSeasonings(seas)}` : ""} for 7–8 minutes until cooked through.`,
          hasExtraEgg
            ? `Drizzle lightly beaten ${eggItem.name.toLowerCase()} around the pan, cover for 90 seconds until softly set and silky, then slide everything over the warm ${cEntry.item.name.toLowerCase()}.`
            : `Spoon the savory ${pLower} and pan juices generously over the warm ${cEntry.item.name.toLowerCase()} and serve.`
        ],
        isPantryChef: true
      });

      // 10. GOLDEN FRIED RICE (if rice + protein or egg)
      const frySeas = buildSeasoningList(cat, 2, 2, true);
      const fryIngs = [makeIng(pEntry.item, "protein"), makeIng(cEntry.item, "carb")];
      if (eggItem && pMeta.kind !== "egg") fryIngs.push(makeIng(eggItem, "egg"));
      if (vEntry) fryIngs.push(makeIng(vEntry.item, "veg"));
      fryIngs.push(...frySeas);
      const fryNutr = estimateNutrition(pMeta, vEntry ? 1 : 0, cEntry.meta, cat.oils.length > 0, hasExtraEgg);
      pushCandidate({
        id: createDishId("friedrice"),
        name: `Wok-Fired ${flavorSpace}${pName} Fried Rice`,
        cuisine: "Singapore Home",
        summary: `Fast 15-minute Singapore-style fried rice loaded with ${pLower}${hasExtraEgg ? " and fluffy egg" : ""}${vEntry ? ` + ${vEntry.item.name.toLowerCase()}` : ""} — 100% pantry-only.`,
        prepMin: 5,
        cookMin: 12,
        tags: computeTags({ isWok: true, isMeat: pMeta.meat, nutrition: fryNutr }),
        nutrition: fryNutr,
        ingredients: fryIngs,
        steps: [
          `Dice ${pLower} into small cubes${vEntry ? ` and finely chop ${vEntry.item.name.toLowerCase()}` : ""}.`,
          `Sear ${pLower} in a hot wok or skillet${cat.oils.length ? ` with ${cat.oils[0].name.toLowerCase()}` : ""} for 4 minutes until browned${hasExtraEgg ? `, then push aside and scramble ${eggItem.name.toLowerCase()}` : ""}.`,
          `Add ${cEntry.item.name.toLowerCase()}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""}, breaking up clumps and stir-frying on high heat for 4 minutes until smoky and separate.`,
          frySeas.length
            ? `Toss through with ${describeSeasonings(frySeas)} and serve hot.`
            : `Serve hot straight from the wok.`
        ],
        isPantryChef: true
      });

      // 11. RICE COOKER COMFORTING CONGEE (Rice + Protein)
      const congeeIngs = [
        makeIng(pEntry.item, "protein"),
        makeIng(cEntry.item, "carb"),
        { name: "Water", qty: 800, unit: "ml", aisle: "Pantry" },
        ...buildSeasoningList(cat, 2, 2, false)
      ];
      pushCandidate({
        id: createDishId("congee"),
        name: `Rice Cooker ${flavorSpace}${pName} Congee`,
        cuisine: "Chinese Home",
        summary: `Soothing one-pot Singapore porridge made hands-free in a rice cooker with tender ${pLower} — easy on the stomach after work.`,
        prepMin: 5,
        cookMin: 28,
        tags: computeTags({ isRiceCooker: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: congeeIngs,
        steps: [
          `Add rinsed ${cEntry.item.name.toLowerCase()} and 800 ml water to the rice cooker and start the Porridge / Cook cycle for ~22 minutes until creamy.`,
          `Stir thinly sliced ${pLower} into the bubbling porridge and cook another 5–6 minutes until cooked through and silky.`,
          seas.length
            ? `Season with ${describeSeasonings(seas)} and ladle hot into bowls.`
            : `Ladle hot into bowls and enjoy.`
        ],
        isPantryChef: true
      });
    } else if (pMeta.kind !== "canned-fish" && pMeta.kind !== "egg") {
      // 9C. RICE COOKER STEAM-BASKET / ONE-POT [Protein] (even if user didn't stock rice!)
      const rcSeas = buildSeasoningList(cat, 2, 2, false);
      const rcNoRiceIngs = [makeIng(pEntry.item, "protein"), { name: "Water", qty: 250, unit: "ml", aisle: "Pantry" }];
      if (vEntry) rcNoRiceIngs.push(makeIng(vEntry.item, "veg"));
      rcNoRiceIngs.push(...rcSeas);
      const rcNutr = estimateNutrition(pMeta, vEntry ? 1 : 0, null, false, false);
      pushCandidate({
        id: createDishId("rc-braise"),
        name: `Rice Cooker ${flavorSpace}Tender ${pName}${vEntry ? ` & ${titleCase(vEntry.item.name)}` : ""}`,
        cuisine: "Singapore Home",
        summary: `Hands-free rice cooker pot meal — gently braised/steamed ${pLower} with zero stove watching.`,
        prepMin: 5,
        cookMin: 18,
        tags: computeTags({ isRiceCooker: true, isMeat: pMeta.meat, nutrition: rcNutr }),
        nutrition: rcNutr,
        ingredients: rcNoRiceIngs,
        steps: [
          `Add sliced ${pLower}, 250 ml water${rcSeas.length ? `, and ${describeSeasonings(rcSeas)}` : ""} to the rice cooker inner pot (or steamer tray).`,
          `Close the lid and press Cook for 14–16 minutes until ${pLower} is tender and juicy.`,
          vEntry
            ? `Drop in ${vEntry.item.name.toLowerCase()} for the final 3 minutes, close lid, then serve straight from the pot.`
            : `Serve hot with the savory juices spooned over the top.`
        ],
        isPantryChef: true
      });
    }

    // 12. NOODLE / PASTA TOSS
    if (cEntry && (cEntry.meta.kind === "noodle" || cEntry.meta.kind === "pasta")) {
      const cName = titleCase(cEntry.item.name);
      const seas = buildSeasoningList(cat, 2, 2, true);
      const ings = [makeIng(pEntry.item, "protein"), makeIng(cEntry.item, "carb")];
      if (vEntry) ings.push(makeIng(vEntry.item, "veg"));
      ings.push(...seas);
      const nutr = estimateNutrition(pMeta, vEntry ? 1 : 0, cEntry.meta, cat.oils.length > 0, false);
      pushCandidate({
        id: createDishId("noodles"),
        name: `20-Minute ${flavorSpace}${pName} & ${cName}`,
        cuisine: cEntry.meta.kind === "pasta" ? "Simple Western" : "Asian Home",
        summary: `Quick weeknight ${cEntry.item.name.toLowerCase()} tossed with savory ${pLower}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""} — zero shopping required.`,
        prepMin: 5,
        cookMin: 14,
        tags: computeTags({ isWok: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Cook ${cEntry.item.name.toLowerCase()} according to packet timing until al dente, reserving 4 tbsp of the cooking water.`,
          `Meanwhile, pan-sear sliced ${pLower}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""} over medium-high heat for 5–6 minutes until cooked through.`,
          `Toss the drained ${cEntry.item.name.toLowerCase()} into the pan with a splash of cooking water${seas.length ? ` and ${describeSeasonings(seas)}` : ""} until glossy and well coated.`
        ],
        isPantryChef: true
      });
    }

    // 13. HEARTY CLEAR SOUP BOWL (Protein + optional Veg/Noodle + Water)
    if (pMeta.kind !== "canned-fish") {
      const seas = buildSeasoningList(cat, 2, 2, false);
      const ings = [makeIng(pEntry.item, "protein"), { name: "Water", qty: 650, unit: "ml", aisle: "Pantry" }];
      if (vEntry) ings.push(makeIng(vEntry.item, "veg"));
      ings.push(...seas);
      const nutr = estimateNutrition(pMeta, vEntry ? 1 : 0, null, false, false);
      pushCandidate({
        id: createDishId("soup"),
        name: `Light ${flavorSpace}${pName}${vEntry ? ` & ${titleCase(vEntry.item.name)}` : ""} Clear Soup`,
        cuisine: "Chinese Home",
        summary: `Nourishing one-pot soup with tender sliced ${pLower}${vEntry ? ` and sweet ${vEntry.item.name.toLowerCase()}` : ""} — light, hydrating, and ready in 20 minutes.`,
        prepMin: 5,
        cookMin: 15,
        tags: computeTags({ isOnePan: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Bring 650 ml water to a simmer${cat.aromatics.length ? ` with ${cat.aromatics[0].name.toLowerCase()}` : ""} for 5 minutes to infuse the broth.`,
          `Add thinly sliced ${pLower} and simmer gently for 6 minutes until cooked through.`,
          vEntry
            ? `Drop in ${vEntry.item.name.toLowerCase()} for the final 2–3 minutes until bright and tender.`
            : `Skim the surface cleanly for a clear, fragrant broth.`,
          seas.length
            ? `Season to taste with ${describeSeasonings(seas)} and serve piping hot.`
            : `Ladle into warm bowls and serve immediately.`
        ],
        isPantryChef: true
      });
    }

    // 14. SAVORY PROTEIN OMELETTE / SCRAMBLE (if Eggs + Protein or Veg!)
    if (eggItem && pMeta.kind !== "egg") {
      const seas = buildSeasoningList(cat, 1, 2, true);
      const ings = [makeIng(eggItem, "egg"), makeIng(pEntry.item, "protein")];
      if (vEntry) ings.push(makeIng(vEntry.item, "veg"));
      ings.push(...seas);
      const nutr = estimateNutrition(pMeta, vEntry ? 1 : 0, null, cat.oils.length > 0, true);
      pushCandidate({
        id: createDishId("omelette"),
        name: `High-Protein ${flavorSpace}${pName} & Egg Skillet`,
        cuisine: "Singapore Home",
        summary: `Fluffy, high-protein weeknight omelette/scramble packed with ${pLower}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""} — on the table in 14 minutes.`,
        prepMin: 5,
        cookMin: 9,
        tags: computeTags({ isWok: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Finely dice ${pLower}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""} and whisk ${eggItem.name.toLowerCase()} in a bowl.`,
          `Cook ${pLower}${vEntry ? ` and ${vEntry.item.name.toLowerCase()}` : ""} in a non-stick skillet over medium-high heat for 4–5 minutes until cooked through.`,
          `Pour in the whisked ${eggItem.name.toLowerCase()}${seas.length ? ` seasoned with ${describeSeasonings(seas)}` : ""}, gently fold or cover for 2–3 minutes until just set and fluffy, and serve.`
        ],
        isPantryChef: true
      });
    }

    // 15. NO-COOK ASSEMBLY (when protein is ready-to-eat like canned tuna / silken tofu / edamame / chickpeas)
    if (pMeta.readyToEat) {
      const rawVeg = vegPool.find((v) => v.rawFriendly) || null;
      const seas = buildSeasoningList(cat, 2, 2, false);
      const ings = [makeIng(pEntry.item, "protein")];
      if (rawVeg) ings.push(makeIng(rawVeg.item, "veg"));
      if (cEntry && cEntry.meta.kind === "bread") ings.push(makeIng(cEntry.item, "carb"));
      ings.push(...seas);
      const nutr = estimateNutrition(pMeta, rawVeg ? 1 : 0, cEntry?.meta.kind === "bread" ? cEntry.meta : null, false, false);
      pushCandidate({
        id: createDishId("nocook"),
        name: `5-Minute No-Cook ${flavorSpace}${pName}${rawVeg ? ` & ${titleCase(rawVeg.item.name)}` : ""} Bowl`,
        cuisine: "Singapore Home",
        summary: `Zero-heat, high-protein assembly using ${pLower}${rawVeg ? ` with crisp ${rawVeg.item.name.toLowerCase()}` : ""} straight from your pantry.`,
        prepMin: 5,
        cookMin: 0,
        tags: computeTags({ isNoCook: true, isMeat: pMeta.meat, nutrition: nutr }),
        nutrition: nutr,
        ingredients: ings,
        steps: [
          `Drain or slice ${pLower} cleanly into a serving bowl${rawVeg ? ` alongside chopped ${rawVeg.item.name.toLowerCase()}` : ""}.`,
          seas.length
            ? `Drizzle or toss with ${describeSeasonings(seas)}.`
            : `Layer neatly and chill or serve immediately.`,
          cEntry?.meta.kind === "bread"
            ? `Pile onto ${cEntry.item.name.toLowerCase()} for an instant protein-packed wrap or open toast.`
            : `Enjoy right away — zero cooking, zero cleanup.`
        ],
        isPantryChef: true
      });
    }
  }

  // 16. EGG-CENTRIC DISHES (when user has Eggs even with or without meat!)
  if (eggItem) {
    const vEntry = vegPool[0] || null;
    const cEntry = carbPool[0] || null;
    const seas = buildSeasoningList(cat, 2, 2, false);
    const nutr = estimateNutrition(cat.eggs[0].meta, vEntry ? 1 : 0, null, false, false);

    // Cantonese Silky Steamed Eggs
    pushCandidate({
      id: createDishId("steamed-eggs"),
      name: `Silky ${flavorSpace}Cantonese Steamed Eggs`,
      cuisine: "Chinese Home",
      summary: `Custard-smooth Singapore home-style steamed eggs — delicate, nourishing, and ready in 15 minutes from your pantry.`,
      prepMin: 4,
      cookMin: 11,
      tags: computeTags({ isSteaming: true, isMeat: false, nutrition: nutr }),
      nutrition: nutr,
      ingredients: [makeIng(eggItem, "egg"), { name: "Water", qty: 240, unit: "ml", aisle: "Pantry" }, ...seas],
      steps: [
        `Whisk ${eggItem.name.toLowerCase()} gently with 1.5x their volume of warm water until smooth, skimming surface bubbles.`,
        `Cover the bowl with a heatproof plate and steam over low-medium heat for 10–11 minutes until softly jiggling like custard.`,
        seas.length
          ? `Finish with a drizzle of ${describeSeasonings(seas)} and serve warm.`
          : `Serve warm right away.`
      ],
      isPantryChef: true
    });

    // Air-Fryer Baked Egg Cup / Frittata
    const afEggIngs = [makeIng(eggItem, "egg")];
    if (vEntry) afEggIngs.push(makeIng(vEntry.item, "veg"));
    afEggIngs.push(...buildSeasoningList(cat, 1, 1, true));
    pushCandidate({
      id: createDishId("af-eggs"),
      name: `Air-Fryer ${flavorSpace}Fluffy Egg${vEntry ? ` & ${titleCase(vEntry.item.name)}` : ""} Frittata`,
      cuisine: "Singapore Home",
      summary: `Hands-free air-fried egg bake${vEntry ? ` loaded with ${vEntry.item.name.toLowerCase()}` : ""} — 100% from your pantry.`,
      prepMin: 4,
      cookMin: 12,
      tags: computeTags({ isAirFry: true, isMeat: false, nutrition: nutr }),
      nutrition: nutr,
      ingredients: afEggIngs,
      steps: [
        `Whisk ${eggItem.name.toLowerCase()}${vEntry ? ` with finely chopped ${vEntry.item.name.toLowerCase()}` : ""}${seas.length ? ` and ${describeSeasonings(seas)}` : ""}.`,
        `Pour into a small oven-safe bowl or foil-lined dish and place in the air fryer.`,
        `Air-fry at 170°C for 11–13 minutes until puffed and set in the center, then rest 2 minutes before serving.`
      ],
      isPantryChef: true
    });

    // Egg + Carb quick bowl (if rice/noodle/bread)
    if (cEntry) {
      const cNutr = estimateNutrition(cat.eggs[0].meta, vEntry ? 1 : 0, cEntry.meta, cat.oils.length > 0, false);
      const eggCarbIngs = [makeIng(eggItem, "egg"), makeIng(cEntry.item, "carb")];
      if (vEntry) eggCarbIngs.push(makeIng(vEntry.item, "veg"));
      eggCarbIngs.push(...buildSeasoningList(cat, 2, 2, true));
      pushCandidate({
        id: createDishId("egg-carb"),
        name: `10-Minute ${flavorSpace}Soft-Scrambled Egg & ${titleCase(cEntry.item.name)}`,
        cuisine: "Singapore Home",
        summary: `Fast, comforting weeknight egg-and-${cEntry.item.name.toLowerCase()} meal using only what's already in your kitchen.`,
        prepMin: 3,
        cookMin: 8,
        tags: computeTags({ isWok: true, isMeat: false, nutrition: cNutr }),
        nutrition: cNutr,
        ingredients: eggCarbIngs,
        steps: [
          `Prepare or warm ${cEntry.item.name.toLowerCase()}${vEntry ? ` and quickly sauté ${vEntry.item.name.toLowerCase()} for 3 minutes` : ""}.`,
          `Pour in whisked ${eggItem.name.toLowerCase()} over medium heat, pushing gently with a spatula until soft curds form.`,
          `Serve over ${cEntry.item.name.toLowerCase()}${seas.length ? ` finished with ${describeSeasonings(seas)}` : ""}.`
        ],
        isPantryChef: true
      });
    }
  }

  // 17. VEGETABLE-ONLY DISHES (if user has veggies even without meat!)
  if (vegPool.length > 0) {
    const v1 = vegPool[0];
    const v2 = vegPool[1] || null;
    const seas = buildSeasoningList(cat, 2, 2, true);
    const vIngs = [makeIng(v1.item, "veg")];
    if (v2) vIngs.push(makeIng(v2.item, "veg"));
    vIngs.push(...seas);
    const vNutr = estimateNutrition(null, v2 ? 2 : 1, null, cat.oils.length > 0, false);

    pushCandidate({
      id: createDishId("af-veg-only"),
      name: `Crispy Air-Fryer ${flavorSpace}${titleCase(v1.item.name)}${v2 ? ` & ${titleCase(v2.item.name)}` : ""}`,
      cuisine: "Singapore Home",
      summary: `Blistered, caramelized air-fried greens straight from your pantry in 12 minutes.`,
      prepMin: 4,
      cookMin: 10,
      tags: computeTags({ isAirFry: true, isMeat: false, nutrition: vNutr }),
      nutrition: vNutr,
      ingredients: vIngs,
      steps: [
        `Cut ${v1.item.name.toLowerCase()}${v2 ? ` and ${v2.item.name.toLowerCase()}` : ""} into even bite-sized pieces and pat dry.`,
        seas.length ? `Toss with ${describeSeasonings(seas)}.` : `Spread in a single layer in the air-fryer basket.`,
        `Air-fry at 195°C for 9–11 minutes, shaking halfway, until crisp-tender with lightly charred edges.`
      ],
      isPantryChef: true
    });
  }

  // Filter out recently shown titles (unless all candidates have been seen, in which case cycle cleanly)
  const recentSet = new Set((recentTitles || []).map((t) => String(t).toLowerCase()));
  const fresh = candidates.filter((c) => !recentSet.has(c.name.toLowerCase()));
  const pool = fresh.length >= count ? fresh : candidates;

  // Shuffle for true variety on every tap
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
