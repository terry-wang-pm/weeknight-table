import { MEALS as STARTER_MEALS, AISLE_ORDER } from "./meals.js";
import { generatePantryChefMeals } from "./lib/pantryChef.js";
import {
  isTelegramMiniApp,
  getTelegramUserFirstName,
  initTelegramMiniApp,
  setTelegramBackButton,
  configureTelegramMainButton,
  hapticImpact,
  hapticSelection,
  hapticNotify,
  shareGroceryListToTelegram,
  hasCloudStorage,
  loadCloudPantry,
  saveCloudPantry,
  loadCloudState,
  saveCloudState
} from "./telegram.js";

const STORAGE_KEY = "weeknight_table_mvp_v2";
const PANTRY_AISLES = ["Pantry", "Produce", "Dairy & Refrigerated", "Dry Goods", "Meat & Seafood"];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clonePantry(list) {
  return (list || []).map((p) => ({
    id: String(p.id),
    name: String(p.name),
    aisle: String(p.aisle || "Pantry"),
    stocked: Boolean(p.stocked),
    qty: p.qty ? String(p.qty) : ""
  }));
}

function serializePantryForCompare(list) {
  return JSON.stringify(
    (list || []).map((p) => [p.id, p.name, p.aisle, p.stocked ? 1 : 0, p.qty || ""])
  );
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
  return cleaned
    .split(" ")
    .filter(Boolean)
    .map(singularizeToken)
    .join(" ");
}

function pantryItemMatchesIngredient(pantryItem, ing) {
  if (!pantryItem.stocked) return false;
  if (ing.pantryId && pantryItem.id === ing.pantryId) return true;

  const pNorm = normalizeForMatch(pantryItem.name);
  const iNorm = normalizeForMatch(ing.name);
  if (!pNorm || !iNorm) return false;
  if (pNorm === iNorm) return true;

  const pTokens = pNorm.split(" ");
  const iTokens = iNorm.split(" ");
  if (pNorm.length >= 3 && ` ${iNorm} `.includes(` ${pNorm} `)) return true;
  if (iNorm.length >= 3 && ` ${pNorm} `.includes(` ${iNorm} `)) return true;

  const pAlts = pantryItem.name.split("/").map(normalizeForMatch).filter((x) => x.length >= 3);
  for (const alt of pAlts) {
    if (alt === iNorm || ` ${iNorm} `.includes(` ${alt} `)) return true;
  }

  return pTokens.length > 1 && pTokens.every((t) => t.length >= 3 && iTokens.includes(t));
}

const COOKING_METHODS = ["air-fry", "rice-cooker", "wok", "steaming", "deep-fry", "no-cook"];
const METHOD_LABELS = {
  "air-fry": "Air-Fry",
  "rice-cooker": "Rice Cooker",
  wok: "Wok / Pan",
  steaming: "Steaming",
  "deep-fry": "Deep-Fry",
  "no-cook": "No-Cook"
};
const DIET_OPTIONS = ["high-protein", "vegetarian", "low-carb", "one-pan"];

function sanitizeMethodAndDiet(rawMethod, rawDiet, legacyTag) {
  let method = COOKING_METHODS.includes(rawMethod) ? rawMethod : "all";
  let diet = DIET_OPTIONS.includes(rawDiet) ? rawDiet : "all";
  if (method === "all" && COOKING_METHODS.includes(legacyTag)) method = legacyTag;
  if (diet === "all" && DIET_OPTIONS.includes(legacyTag)) diet = legacyTag;
  return { method, diet };
}

function loadState() {
  let dedicatedPantry = null;
  try {
    const pRaw = localStorage.getItem("weeknight_table_pantry_v1");
    if (pRaw) dedicatedPantry = JSON.parse(pRaw);
  } catch (e) {}

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const fromMain = Array.isArray(parsed.savedPantryItems) ? clonePantry(parsed.savedPantryItems) : [];
      const mainTs = Number(parsed.pantryUpdatedAt || 0);
      const dedTs = Number(dedicatedPantry?.updatedAt || 0);
      const useDedicated = dedicatedPantry && Array.isArray(dedicatedPantry.items) && dedTs >= mainTs;
      const savedPantry = useDedicated ? clonePantry(dedicatedPantry.items) : fromMain;
      const pantryUpdatedAt = useDedicated ? dedTs : mainTs;
      const pantrySavedOnce = Boolean(
        (useDedicated ? dedicatedPantry.savedOnce : parsed.pantrySavedOnce) || savedPantry.length > 0
      );
      const { method, diet } = sanitizeMethodAndDiet(parsed.method, parsed.diet, parsed.tag);

      return {
        tab: "discover",
        maxTime: parsed.maxTime || 45,
        method,
        diet,
        pantryOnly: Boolean(parsed.pantryOnly),
        servings: parsed.servings || 2,
        viewMode: parsed.viewMode || "spotlight",
        savedPantryItems: savedPantry,
        pantryItems: clonePantry(savedPantry),
        pantrySavedOnce,
        pantryUpdatedAt,
        plannedMealIds: Array.isArray(parsed.plannedMealIds) ? parsed.plannedMealIds : [],
        savedMealIds: Array.isArray(parsed.savedMealIds) ? parsed.savedMealIds : [],
        checkedGroceries: parsed.checkedGroceries || {},
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
        completedSteps: parsed.completedSteps || {},
        itemOverrides: parsed.itemOverrides || {},
        apiEndpoint: typeof parsed.apiEndpoint === "string" ? parsed.apiEndpoint : "/api/suggest",
        recipeSource: ["auto", "web", "ai"].includes(parsed.recipeSource) ? parsed.recipeSource : "auto",
        customMealStore: parsed.customMealStore && typeof parsed.customMealStore === "object" ? parsed.customMealStore : {}
      };
    }
  } catch (e) {}

  const fallbackPantry = Array.isArray(dedicatedPantry?.items) ? clonePantry(dedicatedPantry.items) : [];
  return {
    tab: "discover",
    maxTime: 45,
    method: "all",
    diet: "all",
    pantryOnly: false,
    servings: 2,
    viewMode: "spotlight",
    savedPantryItems: fallbackPantry,
    pantryItems: clonePantry(fallbackPantry),
    pantrySavedOnce: Boolean(dedicatedPantry?.savedOnce || fallbackPantry.length > 0),
    pantryUpdatedAt: Number(dedicatedPantry?.updatedAt || 0),
    plannedMealIds: [],
    savedMealIds: [],
    checkedGroceries: {},
    customItems: [],
    completedSteps: {},
    itemOverrides: {},
    apiEndpoint: "/api/suggest",
    recipeSource: "auto",
    customMealStore: {}
  };
}

const state = loadState();
const generatedMeals = new Map(Object.entries(state.customMealStore || {}));
let deck = [];
let deckIndex = 0;
let editingPantryId = null;
let draggedPantryId = null;
let pantrySyncState = "idle"; // "idle" | "saving" | "cloud" | "local"
let aiAvailable = null; // null = untried, true = live unlimited AI active, false = offline/unconfigured
let isLoadingAI = false;
let recentAITitles = [];

function getMealById(id) {
  return generatedMeals.get(id) || STARTER_MEALS.find((m) => m.id === id) || null;
}

function isPantryDirty() {
  return serializePantryForCompare(state.pantryItems) !== serializePantryForCompare(state.savedPantryItems);
}

const PANTRY_STORAGE_KEY = "weeknight_table_pantry_v1";

function hydratePantryRows(rows) {
  return (rows || [])
    .filter((row) => Array.isArray(row) && row.length >= 4 && typeof row[1] === "string")
    .map((row) => ({
      id: String(row[0]),
      name: String(row[1]),
      aisle: String(row[2] || "Pantry"),
      stocked: Boolean(row[3]),
      qty: row[4] ? String(row[4]) : ""
    }));
}

function buildCloudPantryPayload() {
  return {
    u: state.pantryUpdatedAt || Date.now(),
    ps: state.pantrySavedOnce ? 1 : 0,
    pi: state.savedPantryItems
      .slice(0, 60)
      .map((p) => (p.qty ? [p.id, p.name, p.aisle, p.stocked ? 1 : 0, p.qty] : [p.id, p.name, p.aisle, p.stocked ? 1 : 0]))
  };
}

function writePantryLocal() {
  try {
    localStorage.setItem(
      PANTRY_STORAGE_KEY,
      JSON.stringify({
        updatedAt: state.pantryUpdatedAt,
        savedOnce: state.pantrySavedOnce,
        items: state.savedPantryItems
      })
    );
  } catch (e) {}
}

function buildCompactCloudPayload() {
  return {
    t: state.maxTime,
    m: state.method,
    d: state.diet,
    po: state.pantryOnly ? 1 : 0,
    s: state.servings,
    v: state.viewMode,
    pl: state.plannedMealIds,
    sv: state.savedMealIds,
    ci: state.customItems.slice(0, 25),
    ck: Object.keys(state.checkedGroceries).filter((k) => state.checkedGroceries[k])
  };
}

function applyCloudStateOnly(payload) {
  if (!payload || typeof payload !== "object") return;
  if (typeof payload.t === "number") state.maxTime = payload.t;
  if (typeof payload.m === "string" || typeof payload.d === "string" || typeof payload.g === "string") {
    const { method, diet } = sanitizeMethodAndDiet(payload.m, payload.d, payload.g);
    state.method = method;
    state.diet = diet;
  }
  if (payload.po !== undefined) state.pantryOnly = Boolean(payload.po);
  if (typeof payload.s === "number") state.servings = payload.s;
  if (payload.v === "spotlight" || payload.v === "trio") state.viewMode = payload.v;
  if (Array.isArray(payload.pl)) state.plannedMealIds = payload.pl;
  if (Array.isArray(payload.sv)) state.savedMealIds = payload.sv;
  if (Array.isArray(payload.ci)) state.customItems = payload.ci;
  if (Array.isArray(payload.ck)) {
    const checked = {};
    payload.ck.forEach((k) => {
      checked[k] = true;
    });
    state.checkedGroceries = checked;
  }
}

function pruneStoredGeneratedMeals() {
  const keepIds = new Set([...state.plannedMealIds, ...state.savedMealIds]);
  const stored = {};
  keepIds.forEach((id) => {
    if (generatedMeals.has(id)) stored[id] = generatedMeals.get(id);
  });
  state.customMealStore = stored;
}

function saveState() {
  pruneStoredGeneratedMeals();
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        maxTime: state.maxTime,
        method: state.method,
        diet: state.diet,
        pantryOnly: state.pantryOnly,
        servings: state.servings,
        viewMode: state.viewMode,
        savedPantryItems: state.savedPantryItems,
        pantrySavedOnce: state.pantrySavedOnce,
        pantryUpdatedAt: state.pantryUpdatedAt,
        plannedMealIds: state.plannedMealIds,
        savedMealIds: state.savedMealIds,
        checkedGroceries: state.checkedGroceries,
        customItems: state.customItems,
        completedSteps: state.completedSteps,
        itemOverrides: state.itemOverrides,
        apiEndpoint: state.apiEndpoint,
        recipeSource: state.recipeSource,
        customMealStore: state.customMealStore
      })
    );
  } catch (e) {}
  saveCloudState(buildCompactCloudPayload());
}

function persistPantryNow({ toastMsg, explicit = false } = {}) {
  state.savedPantryItems = clonePantry(state.pantryItems);
  state.pantrySavedOnce = true;
  state.pantryUpdatedAt = Date.now();
  writePantryLocal();
  saveState();

  if (hasCloudStorage()) {
    pantrySyncState = "saving";
    renderAll();
    saveCloudPantry(buildCloudPantryPayload()).then((ok) => {
      pantrySyncState = ok ? "cloud" : "local";
      renderPantryView();
      if (explicit) {
        showToast(ok ? "Saved to Telegram Cloud ✓" : "Saved on device ✓");
      }
    });
  } else {
    pantrySyncState = "local";
    renderAll();
    if (explicit) {
      showToast("Home pantry saved as your default ✓");
    }
  }

  if (toastMsg) showToast(toastMsg);
  if (state.pantryOnly) refreshForFilterChange();
}

function saveMyPantry() {
  editingPantryId = null;
  hapticNotify("success");
  persistPantryNow({ explicit: true });
}

function revertMyPantry() {
  state.pantryItems = clonePantry(state.savedPantryItems);
  editingPantryId = null;
  hapticSelection();
  renderAll();
  showToast("Reverted to your last saved pantry");
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isFreeWaterIngredient(name) {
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

function isIngredientAtHome(mealId, ing) {
  const overrideKey = `${mealId}::${ing.name}`;
  if (state.itemOverrides[overrideKey] === "have") return true;
  if (state.itemOverrides[overrideKey] === "buy") return false;
  if (isFreeWaterIngredient(ing.name)) return true;
  return state.pantryItems.some((p) => pantryItemMatchesIngredient(p, ing));
}

function splitMealIngredients(meal) {
  const buy = [];
  const home = [];
  meal.ingredients.forEach((ing) => {
    if (isIngredientAtHome(meal.id, ing)) home.push(ing);
    else buy.push(ing);
  });
  return { buy, home };
}

function getBaseFilteredStarterMeals() {
  return STARTER_MEALS.filter((m) => {
    const total = m.prepMin + m.cookMin;
    if (total > state.maxTime) return false;
    if (state.method !== "all" && !m.tags.includes(state.method)) return false;
    if (state.diet !== "all" && !m.tags.includes(state.diet)) return false;
    return true;
  });
}

function getPantryOnlyStarterCount() {
  const starterCount = getBaseFilteredStarterMeals().filter((m) => splitMealIngredients(m).buy.length === 0).length;
  const chefMatches = generatePantryChefMeals({
    pantryItems: state.pantryItems,
    maxTime: state.maxTime,
    method: state.method,
    diet: state.diet,
    count: 25
  });
  return starterCount + chefMatches.length;
}

function getFilteredLocalMeals() {
  const base = getBaseFilteredStarterMeals();
  if (!state.pantryOnly) return base;
  const starterMatches = base.filter((m) => splitMealIngredients(m).buy.length === 0);
  const chefMatches = generatePantryChefMeals({
    pantryItems: state.pantryItems,
    maxTime: state.maxTime,
    method: state.method,
    diet: state.diet,
    count: 15,
    recentTitles: recentAITitles.slice(-20)
  }).filter((m) => splitMealIngredients(m).buy.length === 0);
  chefMatches.forEach((m) => generatedMeals.set(m.id, m));
  return [...chefMatches, ...starterMatches];
}

function getClosestPantryMatches(limit = 3) {
  const stockedCount = state.pantryItems.filter((p) => p.stocked).length;
  if (stockedCount === 0) return [];
  return getBaseFilteredStarterMeals()
    .map((meal) => {
      const { buy, home } = splitMealIngredients(meal);
      return { meal, missing: buy, matched: home };
    })
    .filter((entry) => entry.matched.length > 0 && entry.missing.length > 0)
    .sort((a, b) => a.missing.length - b.missing.length || b.matched.length - a.matched.length)
    .slice(0, limit);
}

function rebuildLocalDeck(preserveCurrentId = null) {
  const filtered = getFilteredLocalMeals();
  if (filtered.length === 0) {
    deck = [];
    deckIndex = 0;
    return;
  }
  const shuffled = shuffle(filtered);
  if (preserveCurrentId) {
    const idx = shuffled.findIndex((m) => m.id === preserveCurrentId);
    if (idx > 0) {
      const [item] = shuffled.splice(idx, 1);
      shuffled.unshift(item);
    }
  }
  deck = shuffled;
  deckIndex = 0;
}

// =========================================================================
// UNLIMITED AI MEAL GENERATOR CLIENT
// =========================================================================
async function requestAIMeals(count = 1) {
  const endpoint = (state.apiEndpoint || "/api/suggest").trim();
  if (!endpoint) return null;

  const stockedPantry = state.pantryItems.filter((p) => p.stocked);
  if (state.pantryOnly && stockedPantry.length === 0) {
    return [];
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        maxTime: state.maxTime,
        method: state.method,
        diet: state.diet,
        servings: state.servings,
        pantryItems: state.pantryItems,
        pantryOnly: state.pantryOnly,
        recentTitles: recentAITitles.slice(-25),
        source: state.recipeSource || "auto",
        count
      })
    });
    clearTimeout(timer);

    if (!res.ok) {
      // Only disable live endpoint on hard 404/405 (static host with no /api/suggest backend)
      if (res.status === 404 || res.status === 405) {
        aiAvailable = false;
      }
      return null;
    }

    const data = await res.json();
    aiAvailable = true;

    if (data.pantryOnlyNoMatch) {
      return [];
    }

    if (!Array.isArray(data.meals) || data.meals.length === 0) return null;

    // Client-side ironclad Pantry-Only check: NEVER allow a dish needing unstocked ingredients
    const accepted = state.pantryOnly
      ? data.meals.filter((meal) => splitMealIngredients(meal).buy.length === 0)
      : data.meals;

    if (accepted.length === 0) return state.pantryOnly ? [] : null;

    accepted.forEach((meal) => {
      generatedMeals.set(meal.id, meal);
      recentAITitles.push(meal.name);
      if (recentAITitles.length > 40) recentAITitles.shift();
    });
    return accepted;
  } catch (e) {
    clearTimeout(timer);
    // Do NOT permanently lock aiAvailable = false on a transient abort/network hiccup
    if (window.location.protocol === "file:") aiAvailable = false;
    return null;
  }
}

async function fetchFreshUnlimitedMeals({ replaceDeck = false, silentFallback = false } = {}) {
  if (aiAvailable === false) return false;
  if (state.pantryOnly && state.pantryItems.filter((p) => p.stocked).length === 0) {
    deck = [];
    deckIndex = 0;
    renderAll();
    return false;
  }

  isLoadingAI = true;
  renderFilters();
  renderStage();

  const count = state.viewMode === "trio" ? 3 : 1;
  const meals = await requestAIMeals(count);

  isLoadingAI = false;

  if (Array.isArray(meals) && meals.length > 0) {
    if (replaceDeck) {
      deck = [...meals];
      deckIndex = 0;
    } else {
      const insertAt = deck.length;
      deck.push(...meals);
      deckIndex = insertAt;
    }
    renderAll();
    return true;
  }

  // In Pantry-Only mode, if no live 100% match existed, fall back strictly to local 100%-pantry matches (or empty/closest-matches state)
  if (state.pantryOnly) {
    rebuildLocalDeck();
    renderAll();
    return false;
  }

  // Graceful single-turn fallback to local starter library (next tap will still retry live web!)
  if (replaceDeck) rebuildLocalDeck();
  renderAll();
  if (!silentFallback && aiAvailable !== false && meals === null) {
    showToast("Live web scrape timed out — showing a quick local pick (tap again to retry)");
  }
  return false;
}

async function refreshForFilterChange() {
  if (aiAvailable !== false && !(state.pantryOnly && state.pantryItems.filter((p) => p.stocked).length === 0)) {
    const ok = await fetchFreshUnlimitedMeals({ replaceDeck: true, silentFallback: true });
    if (ok) return;
  }
  rebuildLocalDeck();
  renderAll();
}

function formatScaled(qty, unit) {
  if (!unit) return "";
  if (unit === "pinch") return "to taste";
  const rounded = Math.round(qty * 4) / 4;
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  const fracMap = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
  const fracStr = fracMap[frac] || (frac > 0 ? frac.toFixed(1).replace(/^0/, "") : "");
  const numStr = whole > 0 ? `${whole}${fracStr ? " " + fracStr : ""}` : fracStr || "¼";
  return `${numStr} ${unit}`;
}

function formatQty(qty, unit) {
  return formatScaled(qty * (state.servings / 2), unit);
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2300);
}

const QUICK_SG_STAPLES = [
  { name: "Chicken breast", aisle: "Meat & Seafood" },
  { name: "Eggs", aisle: "Dairy & Refrigerated" },
  { name: "Garlic", aisle: "Produce" },
  { name: "Light soy sauce", aisle: "Pantry" },
  { name: "Jasmine rice", aisle: "Dry Goods" },
  { name: "Broccoli", aisle: "Produce" },
  { name: "Sesame oil", aisle: "Pantry" },
  { name: "Chye sim", aisle: "Produce" },
  { name: "Firm tofu", aisle: "Dairy & Refrigerated" },
  { name: "Salmon fillets", aisle: "Meat & Seafood" },
  { name: "Ginger", aisle: "Produce" },
  { name: "Oyster sauce", aisle: "Pantry" },
  { name: "Prawns", aisle: "Meat & Seafood" },
  { name: "Chicken thighs", aisle: "Meat & Seafood" },
  { name: "Baby bok choy", aisle: "Produce" },
  { name: "Cooking oil", aisle: "Pantry" }
];

let pantrySuggestionCatalog = [];

function populatePantrySuggestions() {
  const seen = new Map();
  QUICK_SG_STAPLES.forEach((item) => {
    seen.set(normalizeForMatch(item.name), item);
  });
  STARTER_MEALS.forEach((m) => {
    m.ingredients.forEach((ing) => {
      const key = normalizeForMatch(ing.name);
      if (key && !seen.has(key)) {
        const aisle = PANTRY_AISLES.includes(ing.aisle) ? ing.aisle : "Pantry";
        seen.set(key, { name: ing.name, aisle });
      }
    });
  });
  pantrySuggestionCatalog = Array.from(seen.values());
  renderPantryQuickChips("");
}

function renderPantryQuickChips(query = "") {
  const container = document.getElementById("pantry-quick-chips");
  if (!container) return;

  const q = normalizeFoodTerm(query);
  const alreadyStocked = new Set(
    state.pantryItems.filter((p) => p.stocked).map((p) => normalizeForMatch(p.name))
  );

  let matches = pantrySuggestionCatalog.filter((item) => !alreadyStocked.has(normalizeForMatch(item.name)));
  if (q) {
    matches = matches.filter((item) => normalizeFoodTerm(item.name).includes(q));
  }

  const shown = matches.slice(0, 8);
  if (shown.length === 0) {
    container.innerHTML = "";
    container.classList.add("hidden");
    return;
  }

  container.classList.remove("hidden");
  container.innerHTML = shown
    .map(
      (item) =>
        `<button type="button" class="quick-chip" data-action="quick-add-pantry" data-name="${escapeHtml(item.name)}" data-aisle="${escapeHtml(item.aisle)}">+ ${escapeHtml(item.name)}</button>`
    )
    .join("");
}

function buildWayHomeList() {
  const grouped = {};
  const itemMap = new Map();

  state.plannedMealIds.forEach((mealId) => {
    const meal = getMealById(mealId);
    if (!meal) return;
    const { buy } = splitMealIngredients(meal);
    buy.forEach((ing) => {
      const key = `${ing.name.toLowerCase()}||${ing.unit}`;
      const scaledQty = ing.qty * (state.servings / 2);
      if (itemMap.has(key)) {
        const existing = itemMap.get(key);
        existing.totalQty += scaledQty;
        if (!existing.meals.includes(meal.name)) existing.meals.push(meal.name);
      } else {
        itemMap.set(key, {
          key,
          name: ing.name,
          unit: ing.unit,
          totalQty: scaledQty,
          aisle: ing.aisle || "Pantry",
          meals: [meal.name],
          isCustom: false
        });
      }
    });
  });

  state.customItems.forEach((txt, i) => {
    const key = `custom::${i}::${txt}`;
    itemMap.set(key, {
      key,
      name: txt,
      unit: "",
      totalQty: 0,
      aisle: "Extras",
      meals: ["Added manually"],
      isCustom: true,
      customIdx: i
    });
  });

  itemMap.forEach((item) => {
    if (!grouped[item.aisle]) grouped[item.aisle] = [];
    grouped[item.aisle].push(item);
  });

  const orderedAisles = Object.keys(grouped).sort((a, b) => {
    const ia = AISLE_ORDER.indexOf(a);
    const ib = AISLE_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  let totalCount = 0;
  let remainingCount = 0;
  orderedAisles.forEach((a) => {
    grouped[a].forEach((it) => {
      totalCount++;
      if (!state.checkedGroceries[it.key]) remainingCount++;
    });
  });

  return { grouped, orderedAisles, totalCount, remainingCount };
}

function buildShareText() {
  const { grouped, orderedAisles, totalCount } = buildWayHomeList();
  if (totalCount === 0) return "";
  const names = state.plannedMealIds.map((id) => getMealById(id)?.name).filter(Boolean);
  const lines = ["Way Home Grocery List"];
  if (names.length) lines.push(`Meals (${state.servings} servings): ${names.join(", ")}`);
  lines.push("");
  orderedAisles.forEach((aisle) => {
    lines.push(aisle.toUpperCase());
    grouped[aisle].forEach((it) => {
      const mark = state.checkedGroceries[it.key] ? "[x]" : "[ ]";
      const qty = formatScaled(it.totalQty, it.unit);
      lines.push(`${mark} ${it.name}${qty ? " (" + qty + ")" : ""}`);
    });
    lines.push("");
  });
  return lines.join("\n").trim();
}

async function handleShareWayHomeList() {
  const text = buildShareText();
  if (!text) {
    showToast("Your list is empty");
    return;
  }

  if (isTelegramMiniApp()) {
    hapticNotify("success");
    try {
      await navigator.clipboard?.writeText(text);
    } catch (e) {}
    const opened = shareGroceryListToTelegram(text);
    if (opened) {
      showToast("Opening Telegram chat picker...");
      return;
    }
  }

  if (navigator.share) {
    try {
      await navigator.share({ title: "Way Home Grocery List", text });
      return;
    } catch (e) {}
  }

  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied grocery list to clipboard!");
  } catch (e) {
    showToast("Unable to access clipboard");
  }
}

function syncTelegramChrome() {
  if (!isTelegramMiniApp()) return;

  setTelegramBackButton(state.tab !== "discover");
  const { remainingCount, totalCount } = buildWayHomeList();

  if (state.tab === "pantry") {
    if (isPantryDirty()) {
      configureTelegramMainButton({
        visible: true,
        text: "Save Home Pantry",
        onClick: saveMyPantry
      });
    } else {
      configureTelegramMainButton({ visible: false });
    }
    return;
  }

  if (state.tab === "list") {
    if (totalCount > 0) {
      configureTelegramMainButton({
        visible: true,
        text: `Send Way Home List to Chat (${remainingCount} left)`,
        onClick: handleShareWayHomeList
      });
    } else {
      configureTelegramMainButton({
        visible: true,
        text: "Browse Tonight's Meals",
        onClick: () => {
          hapticSelection();
          state.tab = "discover";
          renderAll();
        }
      });
    }
    return;
  }

  if (state.tab === "discover" && state.viewMode === "spotlight" && deck[deckIndex]) {
    const meal = deck[deckIndex];
    const isPlanned = state.plannedMealIds.includes(meal.id);
    if (isPlanned) {
      configureTelegramMainButton({
        visible: true,
        text: `Open Way Home List (${remainingCount} to grab)`,
        onClick: () => {
          hapticSelection();
          state.tab = "list";
          renderAll();
        }
      });
    } else {
      const { buy } = splitMealIngredients(meal);
      configureTelegramMainButton({
        visible: true,
        text: buy.length === 0 ? "Cook Tonight (All in Pantry)" : `Cook Tonight · ${buy.length} to Grab`,
        onClick: () => togglePlanMeal(meal.id)
      });
    }
    return;
  }

  if (remainingCount > 0) {
    configureTelegramMainButton({
      visible: true,
      text: `Open Way Home List (${remainingCount} to grab)`,
      onClick: () => {
        hapticSelection();
        state.tab = "list";
        renderAll();
      }
    });
  } else {
    configureTelegramMainButton({ visible: false });
  }
}

function togglePlanMeal(id) {
  const idx = state.plannedMealIds.indexOf(id);
  if (idx === -1) {
    state.plannedMealIds.push(id);
    const meal = getMealById(id);
    const { buy } = splitMealIngredients(meal);
    hapticNotify("success");
    showToast(buy.length === 0 ? "Planned! You have every ingredient at home." : `Added ${buy.length} pickup items to Way Home List`);
  } else {
    state.plannedMealIds.splice(idx, 1);
    hapticSelection();
    showToast("Removed from Way Home List");
  }
  saveState();
  renderAll();
}

function renderNavAndBadges() {
  const { remainingCount } = buildWayHomeList();
  const listBadge = document.getElementById("nav-list-badge");
  listBadge.textContent = remainingCount;
  listBadge.classList.toggle("has-items", remainingCount > 0);

  const pantryBadge = document.getElementById("nav-pantry-badge");
  if (pantryBadge) {
    pantryBadge.textContent = state.pantryItems.filter((p) => p.stocked).length;
  }
  const pantryDot = document.getElementById("nav-pantry-dot");
  if (pantryDot) {
    pantryDot.classList.toggle("hidden", !isPantryDirty());
  }

  document.getElementById("nav-saved-badge").textContent = state.savedMealIds.length;

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.tab === state.tab);
  });

  ["discover", "list", "pantry", "saved"].forEach((v) => {
    document.getElementById(`view-${v}`).classList.toggle("hidden", state.tab !== v);
  });

  const shareBtn = document.getElementById("btn-share-list");
  if (shareBtn && isTelegramMiniApp()) {
    shareBtn.textContent = "Send to Chat";
  }
}

function renderFilters() {
  document.querySelectorAll("[data-time]").forEach((btn) => {
    const active = Number(btn.dataset.time) === state.maxTime;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll("[data-method]").forEach((btn) => {
    const active = btn.dataset.method === state.method;
    btn.classList.toggle("is-selected", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  const dietSelect = document.getElementById("diet-filter-select");
  if (dietSelect) {
    dietSelect.value = state.diet;
    dietSelect.classList.toggle("is-filtered", state.diet !== "all");
  }

  const pantryOnlyBtn = document.getElementById("btn-pantry-only");
  if (pantryOnlyBtn) {
    pantryOnlyBtn.classList.toggle("is-active", state.pantryOnly);
    pantryOnlyBtn.setAttribute("aria-pressed", String(state.pantryOnly));
    if (aiAvailable === true) {
      pantryOnlyBtn.textContent = "Pantry Only · AI";
    } else {
      const count = getPantryOnlyStarterCount();
      pantryOnlyBtn.textContent = `Pantry Only (${count})`;
    }
  }

  document.getElementById("servings-val").textContent = state.servings;
  document.getElementById("mode-spotlight").classList.toggle("is-active", state.viewMode === "spotlight");
  document.getElementById("mode-trio").classList.toggle("is-active", state.viewMode === "trio");

  const counter = document.getElementById("deck-counter");
  if (counter) {
    if (isLoadingAI) {
      counter.textContent = "Generating fresh idea...";
    } else if (aiAvailable === true) {
      counter.textContent = state.pantryOnly ? "Unlimited Pantry-Only AI" : `Unlimited AI · #${deckIndex + 1}`;
    } else if (deck.length === 0) {
      counter.textContent = "0 matching meals";
    } else if (state.viewMode === "spotlight") {
      counter.textContent = `Idea ${deckIndex + 1} of ${deck.length}`;
    } else {
      counter.textContent = `Showing ${Math.min(3, deck.length)} of ${deck.length}`;
    }
  }

  const engineBadge = document.getElementById("engine-badge");
  if (engineBadge) {
    engineBadge.classList.toggle("is-live", aiAvailable === true);
    engineBadge.textContent = aiAvailable === true ? "Live Unlimited" : "Starter Library";
  }

  const apiStatus = document.getElementById("api-status-text");
  if (apiStatus) {
    if (aiAvailable === true) {
      apiStatus.textContent = `Connected to ${state.apiEndpoint} — streaming live real web recipes & unlimited variations.`;
    } else if (aiAvailable === false) {
      apiStatus.textContent = `Endpoint ${state.apiEndpoint} not running locally (offline starter mode). Deploy on Vercel or Cloudflare Workers to activate live real recipe scraping (no API key needed) + optional Gemini AI.`;
    } else {
      apiStatus.textContent = `Endpoint: ${state.apiEndpoint} — scrapes live real web recipes automatically on refresh when deployed.`;
    }
  }

  document.getElementById("btn-prev").disabled = isLoadingAI || deckIndex === 0;
  document.getElementById("btn-refresh").disabled = isLoadingAI;
  document.getElementById("btn-refresh-label").textContent = isLoadingAI
    ? "Fetching fresh recipe..."
    : state.viewMode === "trio"
      ? "Refresh 3 Ideas"
      : "Suggest Another";
}

function renderSpotlightMeal(meal) {
  const total = meal.prepMin + meal.cookMin;
  const { buy, home } = splitMealIngredients(meal);
  const isPlanned = state.plannedMealIds.includes(meal.id);
  const isSaved = state.savedMealIds.includes(meal.id);
  const n = meal.nutrition;
  const sum = Math.max(1, n.protein + n.carbs + n.fat);
  const pPct = Math.round((n.protein / sum) * 100);
  const cPct = Math.round((n.carbs / sum) * 100);
  const fPct = Math.max(0, 100 - pPct - cPct);
  const completed = state.completedSteps[meal.id] || [];

  const sourceLinkHtml = meal.sourceUrl
    ? `<a href="${escapeHtml(meal.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="highlight-chip" style="text-decoration:none">${escapeHtml(meal.sourceName || "Original Recipe")} ↗</a>`
    : "";

  const mealMethodTag = Array.isArray(meal.tags)
    ? COOKING_METHODS.find((m) => meal.tags.includes(m))
    : null;
  const methodChipHtml = mealMethodTag
    ? `<span class="time-chip">${escapeHtml(METHOD_LABELS[mealMethodTag])}</span>`
    : "";
  const photoHtml = meal.imageUrl
    ? `<div class="meal-source-photo-wrap" data-photo-wrap>
         <img src="${escapeHtml(meal.imageUrl)}" alt="${escapeHtml(meal.name)}" class="meal-source-photo" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('[data-photo-wrap]')?.remove()" />
       </div>`
    : "";

  return `
    <article class="panel meal-card animate-meal">
      <div class="meal-hero">
        <div class="meal-hero-top">
          <div class="meal-hero-media">
            ${photoHtml}
            <div style="min-width:0;flex:1">
              <div class="meal-meta">
                <span class="time-chip">${total} min total</span>
                <span>${meal.prepMin}m prep · ${meal.cookMin === 0 ? "No cooking" : meal.cookMin + "m cook"}</span>
                <span>·</span>
                <span>${escapeHtml(meal.cuisine)}</span>
                ${methodChipHtml}
                ${meal.isPantryChef ? `<span class="highlight-chip">Pantry Chef</span>` : ""}
                ${meal.isGenerated ? `<span class="highlight-chip">AI Generated</span>` : ""}
                ${sourceLinkHtml}
                ${buy.length === 0 ? `<span class="highlight-chip">100% In Pantry</span>` : ""}
              </div>
              <h2 class="meal-title">${escapeHtml(meal.name)}</h2>
              <p class="meal-summary">${escapeHtml(meal.summary)}</p>
            </div>
          </div>
          <div class="btn-group">
            <button data-action="toggle-plan" data-id="${escapeHtml(meal.id)}" class="btn ${isPlanned ? "btn-success-soft" : "btn-accent"}">
              ${isPlanned ? "✓ On Way Home List" : buy.length === 0 ? "Cook Tonight (0 to buy)" : `Cook Tonight (${buy.length} to buy)`}
            </button>
            <button data-action="toggle-save" data-id="${escapeHtml(meal.id)}" aria-label="Save meal" class="btn btn-icon ${isSaved ? "is-saved" : ""}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </button>
          </div>
        </div>

        <div class="nutrition-block">
          <div class="nutrition-stats">
            <div class="macro-list">
              <span><strong>${n.calories}</strong> kcal</span>
              <span><strong style="color:var(--macro-p)">${n.protein}g</strong> protein</span>
              <span><strong style="color:var(--macro-c)">${n.carbs}g</strong> carbs</span>
              <span><strong style="color:var(--macro-f)">${n.fat}g</strong> fat</span>
              <span><strong style="color:var(--success)">${n.fiber}g</strong> fiber</span>
            </div>
            <span class="highlight-chip">${escapeHtml(n.highlight)}</span>
          </div>
          <div class="macro-bar" aria-hidden="true">
            <div style="width:${pPct}%;background:var(--macro-p)"></div>
            <div style="width:${cPct}%;background:var(--macro-c)"></div>
            <div style="width:${fPct}%;background:var(--macro-f)"></div>
          </div>
        </div>
      </div>

      <div class="meal-columns">
        <div class="meal-col">
          <h3 class="col-heading accent">
            <span>Pick up on your way home (${buy.length})</span>
            <span>For ${state.servings}</span>
          </h3>
          ${
            buy.length === 0
              ? `<p style="font-size:0.85rem;color:var(--success);margin:0 0 1.2rem">Nothing to buy — every ingredient is stocked in your home pantry!</p>`
              : `<ul class="ing-list">
                  ${buy
                    .map(
                      (ing) => `
                    <li class="ing-row">
                      <span><strong>${escapeHtml(ing.name)}</strong><span class="ing-qty">${formatQty(ing.qty, ing.unit)}</span></span>
                      <button data-action="override-have" data-meal="${escapeHtml(meal.id)}" data-ing="${encodeURIComponent(ing.name)}" class="link-btn">Have it</button>
                    </li>`
                    )
                    .join("")}
                </ul>`
          }

          <h3 class="col-heading">Already in your pantry (${home.length})</h3>
          ${
            home.length === 0
              ? `<p style="font-size:0.82rem;color:var(--ink-muted);margin:0">No items matched — <button data-action="go-pantry" class="link-btn" style="padding:0;color:var(--primary)">set up My Pantry</button>.</p>`
              : `<ul class="ing-list" style="margin-bottom:0">
                  ${home
                    .map(
                      (ing) => `
                    <li class="ing-home-row">
                      <span>✓ ${escapeHtml(ing.name)} (${formatQty(ing.qty, ing.unit)})</span>
                      <button data-action="override-buy" data-meal="${escapeHtml(meal.id)}" data-ing="${encodeURIComponent(ing.name)}" class="link-btn">Need it</button>
                    </li>`
                    )
                    .join("")}
                </ul>`
          }
        </div>

        <div class="meal-col">
          <h3 class="col-heading">
            <span>Simple Steps (${meal.steps.length})</span>
            <span>Tap as you cook</span>
          </h3>
          <ol class="steps-list">
            ${meal.steps
              .map((step, i) => {
                const done = completed.includes(i);
                return `
                  <li>
                    <button data-action="toggle-step" data-meal="${escapeHtml(meal.id)}" data-step="${i}" class="step-btn ${done ? "is-done" : ""}">
                      <span class="step-num">${done ? "✓" : i + 1}</span>
                      <span class="step-text">${escapeHtml(step)}</span>
                    </button>
                  </li>`;
              })
              .join("")}
          </ol>
          ${
            isPlanned
              ? `<div style="margin-top:1.1rem;padding-top:0.85rem;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;font-size:0.84rem">
                  <span style="color:var(--ink-muted)">Ingredients synced to your Way Home list.</span>
                  <button data-action="go-list" class="link-btn" style="color:var(--primary);font-size:0.84rem">Open Way Home List →</button>
                </div>`
              : ""
          }
        </div>
      </div>
    </article>
  `;
}

function renderTrioMeals() {
  const slice = [];
  for (let i = 0; i < Math.min(3, deck.length); i++) {
    slice.push(deck[(deckIndex + i) % deck.length]);
  }
  return `
    <div class="trio-grid animate-meal">
      ${slice
        .map((meal) => {
          const { buy } = splitMealIngredients(meal);
          const isPlanned = state.plannedMealIds.includes(meal.id);
          const isSaved = state.savedMealIds.includes(meal.id);
          const trioPhotoHtml = meal.imageUrl
            ? `<div class="trio-photo-wrap" data-photo-wrap>
                 <img src="${escapeHtml(meal.imageUrl)}" alt="${escapeHtml(meal.name)}" class="meal-source-photo" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('[data-photo-wrap]')?.remove()" />
               </div>`
            : "";
          return `
            <article class="panel trio-card" style="overflow:hidden">
              <div>
                ${trioPhotoHtml}
                <div class="meal-meta" style="justify-content:space-between">
                  <span class="time-chip">${meal.prepMin + meal.cookMin}m</span>
                  <span>${escapeHtml(meal.cuisine)}</span>
                </div>
                <h3 class="trio-title">${escapeHtml(meal.name)}</h3>
                <p style="font-size:0.83rem;color:var(--ink-muted);margin:0 0 0.75rem">${escapeHtml(meal.summary)}</p>
                <div class="meal-meta" style="margin-bottom:0.65rem">
                  <span><strong>${meal.nutrition.calories}</strong> kcal</span>
                  <span>·</span>
                  <span><strong>${meal.nutrition.protein}g</strong> protein</span>
                  <span>·</span>
                  <span class="highlight-chip">${buy.length === 0 ? "All in pantry" : `${buy.length} to grab`}</span>
                </div>
                <p style="font-size:0.8rem;color:var(--ink-muted);margin:0;padding-top:0.6rem;border-top:1px solid var(--border)">
                  <strong style="color:var(--ink)">Grab:</strong> ${buy.length ? buy.map((i) => escapeHtml(i.name)).join(", ") : "Nothing needed!"}
                </p>
              </div>
              <div class="btn-group">
                <button data-action="focus-meal" data-id="${escapeHtml(meal.id)}" class="btn" style="flex:1;padding:0.45rem 0.65rem;font-size:0.82rem">Steps</button>
                <button data-action="toggle-plan" data-id="${escapeHtml(meal.id)}" class="btn ${isPlanned ? "btn-success-soft" : "btn-accent"}" style="flex:1;padding:0.45rem 0.65rem;font-size:0.82rem">${isPlanned ? "✓ Planned" : "+ Plan"}</button>
                <button data-action="toggle-save" data-id="${escapeHtml(meal.id)}" aria-label="Save meal" class="btn btn-icon ${isSaved ? "is-saved" : ""}" style="padding:0.45rem">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                </button>
              </div>
            </article>`;
        })
        .join("")}
    </div>
  `;
}

function renderStage() {
  const stage = document.getElementById("meal-stage");

  if (isLoadingAI) {
    const methodLabel = state.method !== "all" && METHOD_LABELS[state.method]
      ? `${METHOD_LABELS[state.method].toLowerCase()} `
      : "";
    stage.innerHTML = `
      <div class="panel loading-card">
        <h2 class="section-title">${state.pantryOnly ? `Finding a ${methodLabel}dinner strictly from your home pantry...` : `Finding a fresh ≤${state.maxTime}m ${methodLabel}recipe from the web...`}</h2>
        <p class="section-sub">Matching your cooking method &amp; saved home pantry.</p>
      </div>
    `;
    return;
  }

  if (deck.length === 0) {
    if (state.pantryOnly) {
      const stocked = state.pantryItems.filter((p) => p.stocked);
      if (stocked.length === 0) {
        stage.innerHTML = `
          <div class="panel view-section" style="text-align:center">
            <h2 class="section-title">Your Home Pantry is empty</h2>
            <p class="section-sub" style="margin-bottom:1rem">Add the ingredients you have at home and click <strong>Save Pantry</strong> to unlock Pantry-Only meal suggestions.</p>
            <div class="btn-group" style="justify-content:center">
              <button data-action="go-pantry" class="btn btn-primary">Set Up My Pantry →</button>
              <button data-action="disable-pantry-only" class="btn">Show All Meals</button>
            </div>
          </div>
        `;
        return;
      }

      const closest = getClosestPantryMatches(3);
      stage.innerHTML = `
        <div class="panel view-section" style="text-align:center">
          <h2 class="section-title">No 100% pantry-only starter dishes match right now</h2>
          <p class="section-sub" style="margin-bottom:1rem">
            You have <strong>${stocked.length}</strong> stocked items in My Pantry.
            ${aiAvailable === false ? "Connect the Unlimited AI endpoint (⚙) to invent brand-new dishes strictly from your exact pantry, or try one of these closest matches:" : "Try adding a couple more staples or check the closest matches below:"}
          </p>
          <div class="btn-group" style="justify-content:center">
            <button data-action="go-pantry" class="btn btn-primary">Update My Pantry</button>
            <button data-action="disable-pantry-only" class="btn">Turn Off Pantry Only</button>
          </div>
          ${
            closest.length > 0
              ? `<div class="closest-grid">
                  ${closest
                    .map(
                      ({ meal, missing }) => `
                    <div class="closest-card">
                      <div>
                        <div class="meal-meta" style="justify-content:space-between">
                          <span class="time-chip">${meal.prepMin + meal.cookMin}m</span>
                          <span style="color:var(--accent);font-weight:600">Missing ${missing.length}</span>
                        </div>
                        <h3 class="trio-title" style="font-size:1rem">${escapeHtml(meal.name)}</h3>
                        <p style="font-size:0.78rem;color:var(--ink-muted);margin:0">
                          <strong>Only need:</strong> ${missing.map((i) => escapeHtml(i.name)).join(", ")}
                        </p>
                      </div>
                      <button data-action="focus-meal-any" data-id="${escapeHtml(meal.id)}" class="btn" style="padding:0.4rem 0.65rem;font-size:0.8rem">Open Recipe</button>
                    </div>`
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
      `;
      return;
    }

    stage.innerHTML = `
      <div class="panel view-section" style="text-align:center">
        <h2 class="section-title">No meals match this filter combo</h2>
        <p class="section-sub" style="margin-bottom:1rem">Try widening the time limit to ≤ 45m or resetting the style filter.</p>
        <button id="btn-reset-filters" class="btn btn-primary">Reset Filters</button>
      </div>
    `;
    return;
  }

  stage.innerHTML = state.viewMode === "trio" ? renderTrioMeals() : renderSpotlightMeal(deck[deckIndex]);
}

function renderWayHomeView() {
  const bar = document.getElementById("planned-meals-bar");
  const container = document.getElementById("grocery-aisles");

  if (state.plannedMealIds.length === 0) {
    bar.innerHTML = `
      <div class="ing-row" style="margin-bottom:1rem">
        <span style="color:var(--ink-muted)">No dinners picked yet — choose one or more from Tonight's Pick.</span>
        <button data-action="go-discover" class="link-btn" style="color:var(--primary)">Browse Meals →</button>
      </div>`;
  } else {
    bar.innerHTML = `
      <div class="planned-chips">
        <span class="filter-label">Cooking (${state.servings} servings):</span>
        ${state.plannedMealIds
          .map((id) => {
            const m = getMealById(id);
            if (!m) return "";
            return `
              <span class="meal-chip">
                <button data-action="focus-meal-any" data-id="${escapeHtml(m.id)}">${escapeHtml(m.name)}</button>
                <button data-action="toggle-plan" data-id="${escapeHtml(m.id)}" aria-label="Remove ${escapeHtml(m.name)}" style="color:var(--ink-muted)">×</button>
              </span>`;
          })
          .join("")}
      </div>`;
  }

  const { grouped, orderedAisles, totalCount, remainingCount } = buildWayHomeList();
  if (totalCount === 0) {
    container.innerHTML = `<p style="text-align:center;color:var(--ink-muted);padding:1.5rem 0">Your Way Home pickup list is empty.</p>`;
    return;
  }

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.75rem">
      <span>${remainingCount} left to grab · ${totalCount - remainingCount} in basket</span>
      <span>Check off as you shop</span>
    </div>
    <div class="aisle-grid">
      ${orderedAisles
        .map(
          (aisle) => `
        <div class="aisle-card">
          <h3 class="col-heading accent">
            <span>${escapeHtml(aisle)}</span>
            <span style="color:var(--ink-muted)">${grouped[aisle].length}</span>
          </h3>
          <ul class="grocery-list">
            ${grouped[aisle]
              .map((item) => {
                const checked = Boolean(state.checkedGroceries[item.key]);
                const qtyText = formatScaled(item.totalQty, item.unit);
                return `
                  <li class="grocery-row">
                    <label class="grocery-label">
                      <input type="checkbox" data-action="toggle-grocery" data-key="${encodeURIComponent(item.key)}" ${checked ? "checked" : ""} />
                      <span>
                        <span class="grocery-name ${checked ? "is-checked" : ""}">
                          ${escapeHtml(item.name)}${qtyText ? ` <span style="font-weight:400;color:var(--ink-muted)">· ${escapeHtml(qtyText)}</span>` : ""}
                        </span>
                        <span class="grocery-source">${escapeHtml(item.meals.join(" + "))}</span>
                      </span>
                    </label>
                    ${item.isCustom ? `<button data-action="delete-custom" data-idx="${item.customIdx}" class="link-btn" aria-label="Remove item">×</button>` : ""}
                  </li>`;
              })
              .join("")}
          </ul>
        </div>`
        )
        .join("")}
    </div>
  `;
}

function movePantryItem(id, delta) {
  const idx = state.pantryItems.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const targetIdx = idx + delta;
  if (targetIdx < 0 || targetIdx >= state.pantryItems.length) return;
  const [moved] = state.pantryItems.splice(idx, 1);
  state.pantryItems.splice(targetIdx, 0, moved);
  hapticSelection();
  persistPantryNow();
}

function reorderPantryItems(fromId, toId) {
  const fromIdx = state.pantryItems.findIndex((p) => p.id === fromId);
  const toIdx = state.pantryItems.findIndex((p) => p.id === toId);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
  const [moved] = state.pantryItems.splice(fromIdx, 1);
  state.pantryItems.splice(toIdx, 0, moved);
  hapticImpact("light");
  persistPantryNow();
}

function renderPantryView() {
  const grid = document.getElementById("pantry-grid");
  const summary = document.getElementById("pantry-summary");
  const statusPill = document.getElementById("pantry-save-status");
  const saveBtn = document.getElementById("btn-save-pantry");
  const revertBtn = document.getElementById("btn-revert-pantry");
  const pantryInput = document.getElementById("pantry-item-input");

  renderPantryQuickChips(pantryInput ? pantryInput.value : "");

  const dirty = isPantryDirty();
  const total = state.pantryItems.length;
  const stockedCount = state.pantryItems.filter((p) => p.stocked).length;

  if (statusPill) {
    statusPill.className = "save-status-pill";
    if (pantrySyncState === "saving") {
      statusPill.classList.add("is-dirty");
      statusPill.textContent = "Saving...";
    } else if (dirty) {
      statusPill.classList.add("is-dirty");
      statusPill.textContent = "Unsaved changes";
    } else if (state.pantrySavedOnce) {
      statusPill.classList.add("is-saved");
      statusPill.textContent =
        pantrySyncState === "cloud"
          ? "Saved to Telegram Cloud ✓"
          : "Saved ✓ · Default view";
    } else {
      statusPill.textContent = "Empty — add your items";
    }
  }

  if (saveBtn) {
    saveBtn.disabled = pantrySyncState === "saving";
    saveBtn.textContent = pantrySyncState === "saving" ? "Saving..." : "Save Pantry";
  }

  if (revertBtn) {
    revertBtn.classList.toggle("hidden", !dirty);
  }

  if (summary) {
    summary.innerHTML = `
      <span>${total} pantry ${total === 1 ? "item" : "items"} · ${stockedCount} stocked at home</span>
      <span>${total > 0 ? "Drag or ↑↓ to reorder · ✎ to edit" : "No defaults — your list, your rules"}</span>
    `;
  }

  if (total === 0) {
    grid.innerHTML = `
      <div style="grid-column:1 / -1;text-align:center;padding:1.75rem 1rem;color:var(--ink-muted);font-size:0.88rem;border:1px dashed var(--border);border-radius:var(--radius-md)">
        No pantry items yet. Add what you keep at home above, then tap <strong>Save Pantry</strong> to lock it in as your default view.
      </div>
    `;
    return;
  }

  grid.innerHTML = state.pantryItems
    .map((item, idx) => {
      const stocked = Boolean(item.stocked);
      const isEditing = editingPantryId === item.id;
      const qtyHtml = item.qty ? `<span class="pantry-qty-badge">${escapeHtml(item.qty)}</span>` : "";

      if (isEditing) {
        return `
          <div class="pantry-card is-editing" data-pantry-id="${escapeHtml(item.id)}">
            <form class="pantry-edit-form" data-pantry-edit-form="${escapeHtml(item.id)}">
              <input type="text" name="name" class="text-input" data-pantry-edit-name="${escapeHtml(item.id)}" value="${escapeHtml(item.name)}" placeholder="Item name" required />
              <div class="pantry-edit-row">
                <input type="text" name="qty" class="text-input" style="flex:1;min-width:110px" value="${escapeHtml(item.qty || "")}" placeholder="Amount / note (e.g., 2 cans)" />
                <select name="aisle" class="select-input" aria-label="Category">
                  ${PANTRY_AISLES.map(
                    (a) => `<option value="${escapeHtml(a)}" ${item.aisle === a ? "selected" : ""}>${escapeHtml(a === "Dairy & Refrigerated" ? "Dairy & Fridge" : a)}</option>`
                  ).join("")}
                </select>
              </div>
              <div class="btn-group" style="justify-content:flex-end">
                <button type="button" data-action="cancel-edit-pantry" class="btn" style="padding:0.35rem 0.7rem;font-size:0.8rem">Cancel</button>
                <button type="submit" class="btn btn-primary" style="padding:0.35rem 0.8rem;font-size:0.8rem">Apply</button>
              </div>
            </form>
          </div>`;
      }

      return `
        <div class="pantry-card ${stocked ? "" : "is-out"}" draggable="true" data-pantry-id="${escapeHtml(item.id)}">
          <span class="pantry-drag-handle" aria-hidden="true" title="Drag to reorder">⋮⋮</span>
          <label class="pantry-card-main">
            <input type="checkbox" data-action="toggle-pantry" data-id="${escapeHtml(item.id)}" ${stocked ? "checked" : ""} />
            <div style="min-width:0">
              <div style="font-size:0.88rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                ${escapeHtml(item.name)}${qtyHtml}
              </div>
              <div style="font-size:0.75rem;color:var(--ink-muted)">${escapeHtml(item.aisle)} · <span style="font-weight:600;color:${stocked ? "var(--success)" : "var(--accent)"}">${stocked ? "At home" : "Will buy"}</span></div>
            </div>
          </label>
          <div class="pantry-card-actions">
            <button type="button" data-action="move-pantry-up" data-id="${escapeHtml(item.id)}" class="pantry-action-btn" ${idx === 0 ? "disabled" : ""} aria-label="Move ${escapeHtml(item.name)} up" title="Move up">↑</button>
            <button type="button" data-action="move-pantry-down" data-id="${escapeHtml(item.id)}" class="pantry-action-btn" ${idx === total - 1 ? "disabled" : ""} aria-label="Move ${escapeHtml(item.name)} down" title="Move down">↓</button>
            <button type="button" data-action="edit-pantry" data-id="${escapeHtml(item.id)}" class="pantry-action-btn" aria-label="Edit ${escapeHtml(item.name)}" title="Edit name, amount, or category">✎</button>
            <button type="button" data-action="delete-pantry" data-id="${escapeHtml(item.id)}" class="pantry-action-btn is-danger" aria-label="Delete ${escapeHtml(item.name)} from pantry" title="Delete from pantry">×</button>
          </div>
        </div>`;
    })
    .join("");
}

function renderSavedView() {
  const grid = document.getElementById("saved-grid");
  if (state.savedMealIds.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1 / -1;text-align:center;padding:1.5rem 0">
        <p style="color:var(--ink-muted);margin:0 0 0.85rem">No saved favorites yet. Tap the heart on any meal you'd make again.</p>
        <button data-action="go-discover" class="btn btn-primary">Discover Meals</button>
      </div>`;
    return;
  }

  grid.innerHTML = state.savedMealIds
    .map((id) => {
      const m = getMealById(id);
      if (!m) return "";
      const { buy } = splitMealIngredients(m);
      const isPlanned = state.plannedMealIds.includes(m.id);
      const savedPhotoHtml = m.imageUrl
        ? `<div class="saved-photo-wrap" data-photo-wrap>
             <img src="${escapeHtml(m.imageUrl)}" alt="${escapeHtml(m.name)}" class="meal-source-photo" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('[data-photo-wrap]')?.remove()" />
           </div>`
        : "";
      return `
        <div class="saved-card">
          <div style="display:flex;align-items:flex-start;gap:0.75rem">
            ${savedPhotoHtml}
            <div style="min-width:0;flex:1">
              <div class="meal-meta" style="justify-content:space-between">
                <span>${m.prepMin + m.cookMin}m · ${escapeHtml(m.cuisine)}</span>
                <span>${m.nutrition.protein}g protein · ${buy.length === 0 ? "All in pantry" : `${buy.length} to grab`}</span>
              </div>
              <h3 class="trio-title" style="margin:0.25rem 0 0">${escapeHtml(m.name)}</h3>
            </div>
          </div>
          <div class="btn-group">
            <button data-action="focus-meal-any" data-id="${escapeHtml(m.id)}" class="btn" style="flex:1;padding:0.42rem 0.65rem;font-size:0.82rem">Open</button>
            <button data-action="toggle-plan" data-id="${escapeHtml(m.id)}" class="btn ${isPlanned ? "btn-success-soft" : "btn-accent"}" style="flex:1;padding:0.42rem 0.65rem;font-size:0.82rem">${isPlanned ? "✓ On List" : "+ Cook"}</button>
            <button data-action="toggle-save" data-id="${escapeHtml(m.id)}" class="btn" style="padding:0.42rem 0.65rem;font-size:0.82rem;color:var(--danger)">Remove</button>
          </div>
        </div>`;
    })
    .join("");
}

function renderAll() {
  renderNavAndBadges();
  renderFilters();
  renderStage();
  renderWayHomeView();
  renderPantryView();
  renderSavedView();
  syncTelegramChrome();
}

async function advanceMeal(delta) {
  if (isLoadingAI) return;

  const step = state.viewMode === "trio" ? 3 : 1;

  // Moving backward through session history
  if (delta < 0) {
    if (deckIndex === 0) return;
    hapticImpact("light");
    deckIndex = Math.max(0, deckIndex - step);
    renderFilters();
    renderStage();
    syncTelegramChrome();
    return;
  }

  // Moving forward: try live Unlimited AI first (unless already known offline/unconfigured)
  const icon = document.getElementById("refresh-icon");
  icon.style.transition = "transform 260ms ease";
  icon.style.transform = "rotate(180deg)";
  setTimeout(() => {
    icon.style.transition = "none";
    icon.style.transform = "rotate(0deg)";
  }, 280);

  if (aiAvailable !== false) {
    hapticImpact("light");
    const generated = await fetchFreshUnlimitedMeals({ replaceDeck: false });
    if (generated) return;
  }

  // Offline / starter library fallback
  if (deck.length <= 1) {
    hapticNotify("warning");
    if (state.pantryOnly) {
      showToast(
        deck.length === 0
          ? "No 100% pantry-only dishes match yet — add a staple or check closest matches below"
          : "Only 1 dish matches 100% of your current pantry"
      );
    } else {
      showToast("Only 1 starter meal matches these filters.");
    }
    return;
  }

  hapticImpact("light");
  const next = deckIndex + step;
  if (next >= deck.length) {
    const lastId = deck[deckIndex].id;
    deck = shuffle(getFilteredLocalMeals());
    if (deck.length > 1 && deck[0].id === lastId) [deck[0], deck[1]] = [deck[1], deck[0]];
    deckIndex = 0;
    showToast("Reshuffled starter library");
  } else {
    deckIndex = next;
  }

  renderFilters();
  renderStage();
  syncTelegramChrome();
}

// =========================================================================
// EVENT LISTENERS
// =========================================================================
document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    hapticSelection();
    state.tab = btn.dataset.tab;
    renderNavAndBadges();
    if (state.tab === "list") renderWayHomeView();
    if (state.tab === "pantry") renderPantryView();
    if (state.tab === "saved") renderSavedView();
    syncTelegramChrome();
  });
});

document.querySelectorAll("[data-time]").forEach((btn) => {
  btn.addEventListener("click", () => {
    hapticSelection();
    state.maxTime = Number(btn.dataset.time);
    saveState();
    refreshForFilterChange();
  });
});

document.querySelectorAll("[data-method]").forEach((btn) => {
  btn.addEventListener("click", () => {
    hapticSelection();
    // Tapping an already-active cooking method cleanly toggles back to "all"
    state.method = state.method === btn.dataset.method && btn.dataset.method !== "all" ? "all" : btn.dataset.method;
    btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    saveState();
    refreshForFilterChange();
  });
});

document.getElementById("diet-filter-select")?.addEventListener("change", (e) => {
  hapticSelection();
  state.diet = e.target.value || "all";
  saveState();
  refreshForFilterChange();
});

document.getElementById("btn-pantry-only").addEventListener("click", () => {
  hapticSelection();
  state.pantryOnly = !state.pantryOnly;
  saveState();
  refreshForFilterChange();
  showToast(state.pantryOnly ? "Pantry-Only mode ON" : "Showing all meal suggestions");
});

document.getElementById("btn-api-settings").addEventListener("click", () => {
  hapticSelection();
  const drawer = document.getElementById("api-settings-drawer");
  drawer.classList.toggle("hidden");
  document.getElementById("api-endpoint-input").value = state.apiEndpoint || "/api/suggest";
  const srcSelect = document.getElementById("recipe-source-select");
  if (srcSelect) srcSelect.value = state.recipeSource || "auto";
});

document.getElementById("recipe-source-select").addEventListener("change", (e) => {
  hapticSelection();
  state.recipeSource = e.target.value;
  aiAvailable = null;
  saveState();
  refreshForFilterChange();
  showToast(`Recipe source set to ${e.target.options[e.target.selectedIndex].text}`);
});

document.getElementById("import-url-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("import-url-input");
  const url = input.value.trim();
  if (!url) return;

  const endpoint = (state.apiEndpoint || "/api/suggest").trim();
  isLoadingAI = true;
  renderFilters();
  renderStage();

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "import", url })
    });
    const data = await res.json();
    isLoadingAI = false;

    if (!res.ok || !Array.isArray(data.meals) || !data.meals[0]) {
      showToast(data.error || "Could not scrape recipe from that URL");
      renderAll();
      return;
    }

    const imported = data.meals[0];
    aiAvailable = true;
    generatedMeals.set(imported.id, imported);
    state.tab = "discover";
    state.viewMode = "spotlight";
    state.pantryOnly = false;
    deck.unshift(imported);
    deckIndex = 0;
    input.value = "";
    hapticNotify("success");
    document.getElementById("api-settings-drawer").classList.add("hidden");
    renderAll();
    showToast(`Imported "${imported.name}" from ${imported.sourceName || "web"}!`);
  } catch (err) {
    isLoadingAI = false;
    renderAll();
    showToast("Live scraper endpoint unreachable — deploy on Vercel or Cloudflare first");
  }
});

document.getElementById("api-endpoint-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const val = document.getElementById("api-endpoint-input").value.trim() || "/api/suggest";
  state.apiEndpoint = val;
  aiAvailable = null;
  saveState();
  showToast("Connecting to live recipe endpoint...");
  const ok = await fetchFreshUnlimitedMeals({ replaceDeck: true });
  if (ok) {
    showToast("Connected to live unlimited recipes!");
    document.getElementById("api-settings-drawer").classList.add("hidden");
  } else {
    showToast("Endpoint unreachable — using starter library");
  }
});

document.getElementById("btn-api-reset").addEventListener("click", () => {
  state.apiEndpoint = "/api/suggest";
  aiAvailable = null;
  document.getElementById("api-endpoint-input").value = "/api/suggest";
  saveState();
  renderFilters();
  showToast("Reset endpoint to /api/suggest");
});

document.getElementById("servings-dec").addEventListener("click", () => {
  if (state.servings > 1) {
    hapticSelection();
    state.servings--;
    saveState();
    renderAll();
  }
});

document.getElementById("servings-inc").addEventListener("click", () => {
  if (state.servings < 8) {
    hapticSelection();
    state.servings++;
    saveState();
    renderAll();
  }
});

document.getElementById("mode-spotlight").addEventListener("click", () => {
  hapticSelection();
  state.viewMode = "spotlight";
  saveState();
  renderFilters();
  renderStage();
  syncTelegramChrome();
});

document.getElementById("mode-trio").addEventListener("click", () => {
  hapticSelection();
  state.viewMode = "trio";
  saveState();
  renderFilters();
  renderStage();
  syncTelegramChrome();
});

document.getElementById("btn-refresh").addEventListener("click", () => advanceMeal(1));
document.getElementById("btn-prev").addEventListener("click", () => advanceMeal(-1));

document.getElementById("btn-save-pantry").addEventListener("click", saveMyPantry);
document.getElementById("btn-revert-pantry").addEventListener("click", revertMyPantry);

document.body.addEventListener("click", (e) => {
  if (e.target.closest("#btn-reset-filters")) {
    hapticSelection();
    state.maxTime = 45;
    state.method = "all";
    state.diet = "all";
    state.pantryOnly = false;
    saveState();
    refreshForFilterChange();
    return;
  }

  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === "toggle-plan") {
    togglePlanMeal(btn.dataset.id);
  } else if (action === "toggle-save") {
    const id = btn.dataset.id;
    const idx = state.savedMealIds.indexOf(id);
    if (idx === -1) {
      state.savedMealIds.push(id);
      hapticNotify("success");
      showToast("Saved to favorites");
    } else {
      state.savedMealIds.splice(idx, 1);
      hapticSelection();
      showToast("Removed from favorites");
    }
    saveState();
    renderAll();
  } else if (action === "override-have") {
    hapticSelection();
    const ingName = decodeURIComponent(btn.dataset.ing);
    state.itemOverrides[`${btn.dataset.meal}::${ingName}`] = "have";
    saveState();
    renderAll();
    showToast(`Marked "${ingName}" as already at home`);
  } else if (action === "override-buy") {
    hapticSelection();
    const ingName = decodeURIComponent(btn.dataset.ing);
    state.itemOverrides[`${btn.dataset.meal}::${ingName}`] = "buy";
    saveState();
    renderAll();
    showToast(`Moved "${ingName}" to pickup list`);
  } else if (action === "toggle-step") {
    hapticSelection();
    const mealId = btn.dataset.meal;
    const stepIdx = Number(btn.dataset.step);
    const list = state.completedSteps[mealId] || [];
    const i = list.indexOf(stepIdx);
    if (i === -1) list.push(stepIdx);
    else list.splice(i, 1);
    state.completedSteps[mealId] = list;
    saveState();
    renderStage();
  } else if (action === "focus-meal" || action === "focus-meal-any") {
    hapticSelection();
    const id = btn.dataset.id;
    const targetMeal = getMealById(id);
    if (!targetMeal) return;
    state.tab = "discover";
    state.viewMode = "spotlight";
    if (action === "focus-meal-any" && state.pantryOnly && splitMealIngredients(targetMeal).buy.length > 0) {
      state.pantryOnly = false;
    }
    const idx = deck.findIndex((m) => m.id === id);
    if (idx !== -1) {
      deckIndex = idx;
    } else {
      deck.unshift(targetMeal);
      deckIndex = 0;
    }
    saveState();
    renderAll();
  } else if (action === "go-list") {
    hapticSelection();
    state.tab = "list";
    renderAll();
  } else if (action === "go-discover") {
    hapticSelection();
    state.tab = "discover";
    renderAll();
  } else if (action === "go-pantry") {
    hapticSelection();
    state.tab = "pantry";
    renderAll();
  } else if (action === "disable-pantry-only") {
    hapticSelection();
    state.pantryOnly = false;
    saveState();
    refreshForFilterChange();
  } else if (action === "delete-custom") {
    hapticSelection();
    state.customItems.splice(Number(btn.dataset.idx), 1);
    saveState();
    renderAll();
  } else if (action === "delete-pantry") {
    const id = btn.dataset.id;
    const item = state.pantryItems.find((p) => p.id === id);
    state.pantryItems = state.pantryItems.filter((p) => p.id !== id);
    if (editingPantryId === id) editingPantryId = null;
    hapticSelection();
    persistPantryNow({ toastMsg: item ? `Removed "${item.name}" & saved` : undefined });
  } else if (action === "move-pantry-up") {
    movePantryItem(btn.dataset.id, -1);
  } else if (action === "move-pantry-down") {
    movePantryItem(btn.dataset.id, 1);
  } else if (action === "edit-pantry") {
    hapticSelection();
    editingPantryId = btn.dataset.id;
    renderPantryView();
    const input = document.querySelector(`[data-pantry-edit-name="${CSS.escape(editingPantryId)}"]`);
    if (input) {
      input.focus();
      input.select();
    }
  } else if (action === "cancel-edit-pantry") {
    hapticSelection();
    editingPantryId = null;
    renderPantryView();
  }
});

document.body.addEventListener("submit", (e) => {
  const editForm = e.target.closest("[data-pantry-edit-form]");
  if (!editForm) return;
  e.preventDefault();
  const id = editForm.dataset.pantryEditForm;
  const item = state.pantryItems.find((p) => p.id === id);
  if (!item) return;

  const nameVal = editForm.querySelector('[name="name"]').value.trim();
  const aisleVal = editForm.querySelector('[name="aisle"]').value;
  const qtyVal = editForm.querySelector('[name="qty"]').value.trim();

  if (!nameVal) {
    showToast("Item name cannot be empty");
    return;
  }

  item.name = nameVal;
  item.aisle = aisleVal || "Pantry";
  item.qty = qtyVal;
  editingPantryId = null;
  hapticNotify("success");
  persistPantryNow({ toastMsg: `Updated & saved "${item.name}"` });
});

// Drag-and-drop reordering for My Pantry cards
const pantryGridEl = document.getElementById("pantry-grid");
pantryGridEl.addEventListener("dragstart", (e) => {
  const card = e.target.closest(".pantry-card[data-pantry-id]");
  if (!card || card.classList.contains("is-editing")) {
    e.preventDefault();
    return;
  }
  draggedPantryId = card.dataset.pantryId;
  card.classList.add("is-dragging");
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", draggedPantryId);
  }
});

pantryGridEl.addEventListener("dragover", (e) => {
  if (!draggedPantryId) return;
  const card = e.target.closest(".pantry-card[data-pantry-id]");
  if (!card || card.dataset.pantryId === draggedPantryId) return;
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
  pantryGridEl.querySelectorAll(".is-drop-target").forEach((el) => {
    if (el !== card) el.classList.remove("is-drop-target");
  });
  card.classList.add("is-drop-target");
});

pantryGridEl.addEventListener("dragleave", (e) => {
  const card = e.target.closest(".pantry-card[data-pantry-id]");
  if (card && !card.contains(e.relatedTarget)) {
    card.classList.remove("is-drop-target");
  }
});

pantryGridEl.addEventListener("drop", (e) => {
  if (!draggedPantryId) return;
  const card = e.target.closest(".pantry-card[data-pantry-id]");
  if (!card) return;
  e.preventDefault();
  const targetId = card.dataset.pantryId;
  const fromId = draggedPantryId;
  draggedPantryId = null;
  if (fromId && targetId && fromId !== targetId) {
    reorderPantryItems(fromId, targetId);
  }
});

pantryGridEl.addEventListener("dragend", () => {
  draggedPantryId = null;
  pantryGridEl.querySelectorAll(".is-dragging, .is-drop-target").forEach((el) => {
    el.classList.remove("is-dragging", "is-drop-target");
  });
});

document.body.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.action === "toggle-grocery") {
    hapticSelection();
    state.checkedGroceries[decodeURIComponent(el.dataset.key)] = el.checked;
    saveState();
    renderNavAndBadges();
    renderWayHomeView();
    syncTelegramChrome();
  } else if (el.dataset.action === "toggle-pantry") {
    hapticSelection();
    const item = state.pantryItems.find((p) => p.id === el.dataset.id);
    if (item) {
      item.stocked = el.checked;
      persistPantryNow();
    }
  }
});

function addPantryItem(rawName, aisle) {
  const name = String(rawName || "").trim();
  if (!name) return;

  const input = document.getElementById("pantry-item-input");
  const norm = normalizeForMatch(name);
  const existing = state.pantryItems.find((p) => normalizeForMatch(p.name) === norm);
  if (existing) {
    existing.stocked = true;
    hapticSelection();
    if (input) input.value = "";
    persistPantryNow({ toastMsg: `"${existing.name}" marked stocked & saved` });
    return;
  }

  const slug = norm.replace(/\s+/g, "-") || "item";
  state.pantryItems.unshift({
    id: `pantry-${slug}-${Date.now().toString(36)}`,
    name,
    aisle: aisle || "Pantry",
    stocked: true,
    qty: ""
  });
  if (input) input.value = "";
  hapticNotify("success");
  persistPantryNow({ toastMsg: `Added & saved "${name}"` });
}

document.getElementById("pantry-item-input").addEventListener("input", (e) => {
  renderPantryQuickChips(e.target.value);
});

document.getElementById("pantry-quick-chips").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-action='quick-add-pantry']");
  if (!chip) return;
  addPantryItem(chip.dataset.name, chip.dataset.aisle);
});

document.getElementById("pantry-add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("pantry-item-input");
  const select = document.getElementById("pantry-aisle-select");
  addPantryItem(input.value, select.value || "Pantry");
});

document.getElementById("custom-item-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("custom-item-input");
  const val = input.value.trim();
  if (!val) return;
  hapticNotify("success");
  state.customItems.push(val);
  input.value = "";
  saveState();
  renderAll();
  showToast(`Added "${val}" to Way Home List`);
});

document.getElementById("btn-share-list").addEventListener("click", handleShareWayHomeList);

document.getElementById("btn-clear-checked").addEventListener("click", () => {
  hapticSelection();
  state.checkedGroceries = {};
  saveState();
  renderAll();
  showToast("Unchecked all items");
});

document.getElementById("btn-clear-plan").addEventListener("click", () => {
  hapticSelection();
  state.plannedMealIds = [];
  state.checkedGroceries = {};
  saveState();
  renderAll();
  showToast("Cleared planned meals");
});

document.getElementById("btn-clear-pantry").addEventListener("click", () => {
  hapticSelection();
  editingPantryId = null;
  state.pantryItems = [];
  state.itemOverrides = {};
  persistPantryNow({ toastMsg: "Cleared & saved empty pantry" });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && editingPantryId) {
    editingPantryId = null;
    renderPantryView();
    return;
  }
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
  if (state.tab === "discover" && (e.key === "r" || e.key === "R")) {
    e.preventDefault();
    advanceMeal(1);
  }
});

function flushBeforeExit() {
  if (state.pantrySavedOnce || state.pantryItems.length > 0) {
    writePantryLocal();
    saveCloudPantry(buildCloudPantryPayload());
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flushBeforeExit();
});
window.addEventListener("pagehide", flushBeforeExit);

// Boot + Telegram Mini App Initialization
const inTelegram = initTelegramMiniApp({
  onBack: () => {
    hapticSelection();
    state.tab = "discover";
    renderAll();
  },
  onDeactivate: flushBeforeExit
});

if (inTelegram) {
  const firstName = getTelegramUserFirstName();
  if (firstName) {
    const taglineEl = document.getElementById("brand-tagline");
    if (taglineEl) {
      taglineEl.textContent = `Hey ${firstName} — nutritious ≤45m dinners & only what to grab on your way home.`;
    }
  }
}

populatePantrySuggestions();
rebuildLocalDeck();
renderAll();

function startInitialLiveFetch() {
  if (state.pantryOnly && state.pantryItems.filter((p) => p.stocked).length === 0) {
    renderAll();
    return;
  }
  fetchFreshUnlimitedMeals({ replaceDeck: true, silentFallback: true });
}

if (inTelegram) {
  let bootFetched = false;
  const triggerBootFetchOnce = () => {
    if (bootFetched) return;
    bootFetched = true;
    startInitialLiveFetch();
  };
  // Never let a slow Telegram CloudStorage call stall initial live recipe loading
  const cloudFallbackTimer = setTimeout(triggerBootFetchOnce, 1200);

  Promise.all([loadCloudPantry(), loadCloudState()]).then(([cloudPantry, cloudState]) => {
    clearTimeout(cloudFallbackTimer);
    let changed = false;

    if (cloudState) {
      applyCloudStateOnly(cloudState);
      changed = true;
    }

    if (cloudPantry && Array.isArray(cloudPantry.pi)) {
      const cloudTs = Number(cloudPantry.u || 0);
      const localTs = Number(state.pantryUpdatedAt || 0);
      const cloudItems = hydratePantryRows(cloudPantry.pi);

      // Only adopt cloud pantry if it is newer than local, OR local is empty and cloud has items
      if (cloudTs > localTs || (state.pantryItems.length === 0 && cloudItems.length > 0)) {
        state.savedPantryItems = clonePantry(cloudItems);
        state.pantryItems = clonePantry(cloudItems);
        state.pantrySavedOnce = Boolean(cloudPantry.ps || cloudItems.length > 0);
        state.pantryUpdatedAt = cloudTs || Date.now();
        pantrySyncState = "cloud";
        writePantryLocal();
        changed = true;
      } else if (localTs > cloudTs && state.pantrySavedOnce) {
        // Local is newer than Telegram Cloud -> push local up right away
        saveCloudPantry(buildCloudPantryPayload()).then((ok) => {
          if (ok) {
            pantrySyncState = "cloud";
            renderPantryView();
          }
        });
      }
    } else if (state.pantrySavedOnce && state.pantryItems.length > 0) {
      // Cloud key doesn't exist yet -> seed it from local immediately
      saveCloudPantry(buildCloudPantryPayload()).then((ok) => {
        if (ok) {
          pantrySyncState = "cloud";
          renderPantryView();
        }
      });
    }

    if (!bootFetched) {
      if (changed) renderAll();
      triggerBootFetchOnce();
    } else if (changed) {
      renderAll();
    }
  });
} else {
  startInitialLiveFetch();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
