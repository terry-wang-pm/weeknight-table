// Weeknight Table — Curated Nutritious <=45-Minute Meal Dataset
// All quantities are calibrated for 2 servings and scaled dynamically in app.js.

export const AISLE_ORDER = [
  "Produce",
  "Meat & Seafood",
  "Dairy & Refrigerated",
  "Bakery & Dry Goods",
  "Dry Goods",
  "Pantry",
  "Extras"
];

export const PANTRY_CATALOG = [
  { id: "olive-oil", name: "Olive oil", aisle: "Pantry", defaultStocked: true },
  { id: "salt-pepper", name: "Salt & black pepper", aisle: "Pantry", defaultStocked: true },
  { id: "garlic", name: "Garlic cloves", aisle: "Produce", defaultStocked: true },
  { id: "soy-sauce", name: "Soy sauce / tamari", aisle: "Pantry", defaultStocked: true },
  { id: "sesame-oil", name: "Toasted sesame oil", aisle: "Pantry", defaultStocked: true },
  { id: "honey", name: "Honey or maple syrup", aisle: "Pantry", defaultStocked: true },
  { id: "dijon", name: "Dijon mustard", aisle: "Pantry", defaultStocked: true },
  { id: "rice", name: "Jasmine or brown rice", aisle: "Dry Goods", defaultStocked: true },
  { id: "quinoa", name: "Quinoa", aisle: "Dry Goods", defaultStocked: true },
  { id: "canned-chickpeas", name: "Canned chickpeas", aisle: "Pantry", defaultStocked: true },
  { id: "canned-black-beans", name: "Canned black beans", aisle: "Pantry", defaultStocked: true },
  { id: "canned-white-beans", name: "Canned cannellini beans", aisle: "Pantry", defaultStocked: true },
  { id: "broth", name: "Low-sodium chicken or veg broth", aisle: "Pantry", defaultStocked: true },
  { id: "eggs", name: "Eggs", aisle: "Dairy & Refrigerated", defaultStocked: true },
  { id: "cumin-paprika", name: "Cumin & smoked paprika", aisle: "Pantry", defaultStocked: true },
  { id: "red-pepper-flakes", name: "Red pepper flakes", aisle: "Pantry", defaultStocked: true },
  { id: "peanut-butter", name: "Natural peanut butter", aisle: "Pantry", defaultStocked: true },
  { id: "rice-vinegar", name: "Rice or apple cider vinegar", aisle: "Pantry", defaultStocked: true }
];

export const MEALS = [
  {
    id: "lemon-herb-salmon",
    name: "Lemon-Herb Sheet-Pan Salmon & Broccolini",
    cuisine: "Mediterranean",
    summary: "Flaky roasted salmon and tender charred broccolini finished with bright lemon and garlic — one sheet pan, minimal cleanup.",
    prepMin: 8,
    cookMin: 15,
    tags: ["high-protein", "one-pan", "low-carb", "mediterranean"],
    nutrition: { calories: 510, protein: 40, carbs: 18, fat: 31, fiber: 6, highlight: "Omega-3 rich · 40g protein" },
    ingredients: [
      { name: "Salmon fillets", qty: 12, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Broccolini (or broccoli florets)", qty: 1, unit: "bunch", aisle: "Produce" },
      { name: "Cherry tomatoes", qty: 1, unit: "cup", aisle: "Produce" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Fresh dill or parsley", qty: 0.25, unit: "cup", aisle: "Produce" },
      { name: "Olive oil", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" },
      { name: "Garlic cloves", qty: 2, unit: "cloves", aisle: "Produce", pantryId: "garlic" },
      { name: "Salt & black pepper", qty: 1, unit: "pinch", aisle: "Pantry", pantryId: "salt-pepper" }
    ],
    steps: [
      "Heat oven to 425°F (220°C) and line a sheet pan with parchment.",
      "Toss broccolini and cherry tomatoes with half the olive oil, minced garlic, salt, and pepper on the pan.",
      "Nestle salmon fillets on the pan, brush with remaining oil, season, and top with thin lemon slices.",
      "Roast 13–15 minutes until salmon flakes easily and broccolini tips are lightly crisped.",
      "Squeeze remaining lemon juice over everything and finish with chopped fresh herbs."
    ]
  },
  {
    id: "ginger-turkey-stirfry",
    name: "Ginger-Garlic Turkey & Snap Pea Stir-Fry",
    cuisine: "Asian-Inspired",
    summary: "Lean ground turkey seared crisp with sweet snap peas, carrots, and a savory 3-ingredient ginger-soy glaze over warm rice.",
    prepMin: 8,
    cookMin: 12,
    tags: ["high-protein", "one-pan"],
    nutrition: { calories: 495, protein: 38, carbs: 52, fat: 14, fiber: 6, highlight: "38g lean protein · 20 min total" },
    ingredients: [
      { name: "Lean ground turkey", qty: 1, unit: "lb", aisle: "Meat & Seafood" },
      { name: "Sugar snap peas", qty: 8, unit: "oz", aisle: "Produce" },
      { name: "Matchstick carrots", qty: 1, unit: "cup", aisle: "Produce" },
      { name: "Fresh ginger root", qty: 1, unit: "tbsp", aisle: "Produce" },
      { name: "Scallions", qty: 3, unit: "stalks", aisle: "Produce" },
      { name: "Jasmine or brown rice", qty: 1, unit: "cup", aisle: "Dry Goods", pantryId: "rice" },
      { name: "Soy sauce / tamari", qty: 2.5, unit: "tbsp", aisle: "Pantry", pantryId: "soy-sauce" },
      { name: "Toasted sesame oil", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "sesame-oil" },
      { name: "Garlic cloves", qty: 3, unit: "cloves", aisle: "Produce", pantryId: "garlic" }
    ],
    steps: [
      "Start cooking rice (or microwave pre-cooked rice pouches to save 10 minutes).",
      "Sear ground turkey in a hot skillet with sesame oil for 5–6 minutes until browned in spots.",
      "Add grated ginger, minced garlic, snap peas, and matchstick carrots; stir-fry 3 minutes until crisp-tender.",
      "Pour in soy sauce (plus a splash of water or honey if desired) and toss 1 minute to glaze.",
      "Serve over rice topped with sliced scallions."
    ]
  },
  {
    id: "med-chickpea-quinoa",
    name: "Warm Mediterranean Chickpea & Feta Quinoa Bowl",
    cuisine: "Mediterranean",
    summary: "Crispy spiced chickpeas, juicy cucumber, wilted spinach, and tangy feta over fluffy quinoa with a zesty lemon-olive oil drizzle.",
    prepMin: 8,
    cookMin: 15,
    tags: ["vegetarian", "mediterranean"],
    nutrition: { calories: 520, protein: 21, carbs: 58, fat: 22, fiber: 12, highlight: "12g fiber · Plant-forward" },
    ingredients: [
      { name: "Baby spinach", qty: 3, unit: "cups", aisle: "Produce" },
      { name: "Persian cucumbers", qty: 2, unit: "whole", aisle: "Produce" },
      { name: "Cherry tomatoes", qty: 1, unit: "cup", aisle: "Produce" },
      { name: "Crumbled feta cheese", qty: 3, unit: "oz", aisle: "Dairy & Refrigerated" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Quinoa", qty: 0.75, unit: "cup", aisle: "Dry Goods", pantryId: "quinoa" },
      { name: "Canned chickpeas", qty: 1, unit: "can", aisle: "Pantry", pantryId: "canned-chickpeas" },
      { name: "Cumin & smoked paprika", qty: 1, unit: "tsp", aisle: "Pantry", pantryId: "cumin-paprika" },
      { name: "Olive oil", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Simmer rinsed quinoa in 1.5 cups salted water for 14 minutes until fluffy.",
      "Meanwhile, warm olive oil in a skillet and sauté drained chickpeas with cumin and paprika for 6 minutes until lightly crisp.",
      "Toss baby spinach into the warm skillet for 1 minute until just wilted.",
      "Assemble bowls with quinoa, warm chickpeas and spinach, diced cucumber, halved tomatoes, and feta.",
      "Finish with fresh lemon juice, a drizzle of olive oil, and cracked black pepper."
    ]
  },
  {
    id: "pesto-chicken-skillet",
    name: "15-Minute Pesto Chicken & Cherry Tomato Skillet",
    cuisine: "Italian",
    summary: "Juicy bite-sized chicken breast tossed with blistered tomatoes, baby zucchini, and vibrant basil pesto in a single skillet.",
    prepMin: 5,
    cookMin: 10,
    tags: ["high-protein", "one-pan", "low-carb", "mediterranean"],
    nutrition: { calories: 470, protein: 42, carbs: 14, fat: 27, fiber: 4, highlight: "Ready in 15m · 42g protein" },
    ingredients: [
      { name: "Chicken breast (diced)", qty: 1, unit: "lb", aisle: "Meat & Seafood" },
      { name: "Fresh basil pesto", qty: 3, unit: "tbsp", aisle: "Dairy & Refrigerated" },
      { name: "Cherry tomatoes", qty: 1.5, unit: "cups", aisle: "Produce" },
      { name: "Zucchini", qty: 1, unit: "medium", aisle: "Produce" },
      { name: "Grated Parmesan", qty: 2, unit: "tbsp", aisle: "Dairy & Refrigerated" },
      { name: "Olive oil", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" },
      { name: "Salt & black pepper", qty: 1, unit: "pinch", aisle: "Pantry", pantryId: "salt-pepper" }
    ],
    steps: [
      "Cut chicken into 1-inch pieces and slice zucchini into half-moons.",
      "Heat olive oil in a large skillet over medium-high heat and sear chicken 5–6 minutes until golden and cooked through.",
      "Add zucchini and cherry tomatoes; cook 3–4 minutes until tomatoes burst and zucchini is tender-crisp.",
      "Turn off heat, stir in basil pesto until everything is glossy and coated, and top with Parmesan."
    ]
  },
  {
    id: "crispy-tofu-bok-choy",
    name: "Crispy Sesame Tofu & Baby Bok Choy Bowl",
    cuisine: "Asian-Inspired",
    summary: "Golden pan-seared tofu and tender baby bok choy tossed in a glossy honey-soy sesame glaze over steamed rice.",
    prepMin: 10,
    cookMin: 15,
    tags: ["vegetarian"],
    nutrition: { calories: 515, protein: 24, carbs: 60, fat: 19, fiber: 7, highlight: "24g plant protein · Iron & calcium" },
    ingredients: [
      { name: "Extra-firm tofu", qty: 14, unit: "oz", aisle: "Dairy & Refrigerated" },
      { name: "Baby bok choy", qty: 12, unit: "oz", aisle: "Produce" },
      { name: "Scallions", qty: 3, unit: "stalks", aisle: "Produce" },
      { name: "Jasmine or brown rice", qty: 1, unit: "cup", aisle: "Dry Goods", pantryId: "rice" },
      { name: "Soy sauce / tamari", qty: 2.5, unit: "tbsp", aisle: "Pantry", pantryId: "soy-sauce" },
      { name: "Honey or maple syrup", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "honey" },
      { name: "Toasted sesame oil", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "sesame-oil" },
      { name: "Garlic cloves", qty: 2, unit: "cloves", aisle: "Produce", pantryId: "garlic" }
    ],
    steps: [
      "Cook rice according to package instructions. Pat tofu dry with a towel and cube.",
      "Sear tofu cubes in a nonstick pan with 1 tbsp oil over medium-high heat for 7–8 minutes until crisp and golden.",
      "Halve baby bok choy lengthwise and add to the skillet with minced garlic and 2 tbsp water; cover 2 minutes until bright green.",
      "Whisk soy sauce, honey/maple, and sesame oil; pour over tofu and bok choy and toss 1 minute.",
      "Serve over warm rice with sliced scallions."
    ]
  },
  {
    id: "garlic-shrimp-orzo",
    name: "One-Pan Garlic Shrimp & Spinach Lemon Orzo",
    cuisine: "Mediterranean",
    summary: "Plump garlicky shrimp nestled into creamy, lemon-scented orzo cooked directly in broth with wilted baby spinach.",
    prepMin: 7,
    cookMin: 15,
    tags: ["high-protein", "one-pan", "mediterranean"],
    nutrition: { calories: 485, protein: 34, carbs: 56, fat: 12, fiber: 4, highlight: "1-pan dinner · 34g lean protein" },
    ingredients: [
      { name: "Peeled raw shrimp", qty: 12, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Orzo pasta", qty: 1, unit: "cup", aisle: "Dry Goods" },
      { name: "Baby spinach", qty: 3, unit: "cups", aisle: "Produce" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Low-sodium chicken or veg broth", qty: 2.25, unit: "cups", aisle: "Pantry", pantryId: "broth" },
      { name: "Garlic cloves", qty: 3, unit: "cloves", aisle: "Produce", pantryId: "garlic" },
      { name: "Olive oil", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" },
      { name: "Red pepper flakes", qty: 0.25, unit: "tsp", aisle: "Pantry", pantryId: "red-pepper-flakes" }
    ],
    steps: [
      "Sauté minced garlic and red pepper flakes in olive oil for 30 seconds, then toast dry orzo for 1 minute.",
      "Pour in broth, bring to a simmer, cover, and cook 9–10 minutes until orzo is al dente and glossy.",
      "Nestle seasoned shrimp into the orzo and fold in baby spinach; cover 3 minutes until shrimp turn pink.",
      "Finish with lemon zest, lemon juice, and black pepper."
    ]
  },
  {
    id: "sweet-potato-black-bean-tacos",
    name: "Smoky Black Bean, Sweet Potato & Avocado Tacos",
    cuisine: "Mexican-Inspired",
    summary: "Tender spiced sweet potato cubes and hearty black beans folded into warm corn tortillas with creamy avocado and lime.",
    prepMin: 10,
    cookMin: 18,
    tags: ["vegetarian", "one-pan"],
    nutrition: { calories: 530, protein: 17, carbs: 72, fat: 20, fiber: 16, highlight: "16g fiber · Vitamin A rich" },
    ingredients: [
      { name: "Sweet potato", qty: 1, unit: "large", aisle: "Produce" },
      { name: "Avocado", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Lime", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Corn tortillas", qty: 6, unit: "tortillas", aisle: "Bakery & Dry Goods" },
      { name: "Fresh cilantro", qty: 0.25, unit: "cup", aisle: "Produce" },
      { name: "Canned black beans", qty: 1, unit: "can", aisle: "Pantry", pantryId: "canned-black-beans" },
      { name: "Cumin & smoked paprika", qty: 1.5, unit: "tsp", aisle: "Pantry", pantryId: "cumin-paprika" },
      { name: "Olive oil", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Dice sweet potato into small 1/2-inch cubes so they cook quickly.",
      "Sauté sweet potato in olive oil with cumin, smoked paprika, salt, and 3 tbsp water; cover 10–12 minutes until tender.",
      "Uncover, stir in rinsed black beans, and cook 3 minutes until heated through and slightly caramelized.",
      "Warm tortillas briefly in a dry pan or microwave, fill with sweet potato mixture, sliced avocado, cilantro, and lime."
    ]
  },
  {
    id: "thai-basil-chicken-wraps",
    name: "Thai Basil Chicken & Crisp Lettuce Wraps",
    cuisine: "Southeast Asian",
    summary: "Savory, fragrant ground chicken with bell pepper and fresh basil scooped into chilled butter lettuce cups.",
    prepMin: 6,
    cookMin: 10,
    tags: ["high-protein", "one-pan", "low-carb"],
    nutrition: { calories: 390, protein: 36, carbs: 16, fat: 19, fiber: 4, highlight: "Ready in 16m · Light & crisp" },
    ingredients: [
      { name: "Ground chicken", qty: 1, unit: "lb", aisle: "Meat & Seafood" },
      { name: "Butter or romaine lettuce", qty: 1, unit: "head", aisle: "Produce" },
      { name: "Red bell pepper", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Fresh basil leaves", qty: 0.5, unit: "cup", aisle: "Produce" },
      { name: "Lime", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Soy sauce / tamari", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "soy-sauce" },
      { name: "Garlic cloves", qty: 3, unit: "cloves", aisle: "Produce", pantryId: "garlic" },
      { name: "Honey or maple syrup", qty: 1, unit: "tsp", aisle: "Pantry", pantryId: "honey" }
    ],
    steps: [
      "Separate and rinse lettuce leaves; finely dice bell pepper.",
      "Brown ground chicken in a hot skillet for 5–6 minutes, breaking into fine crumbles.",
      "Add diced bell pepper and minced garlic; stir-fry 2 minutes.",
      "Stir in soy sauce, honey, and lime juice; kill heat and fold in torn basil leaves until wilted.",
      "Spoon into crisp lettuce cups and serve immediately."
    ]
  },
  {
    id: "lemony-tuna-white-bean",
    name: "Lemony Tuna, White Bean & Herb Mediterranean Bowl",
    cuisine: "Mediterranean",
    summary: "Zero cooking required: flaky olive-oil tuna, creamy cannellini beans, crunchy cucumber, and peppery arugula with bright lemon dressing.",
    prepMin: 10,
    cookMin: 0,
    tags: ["high-protein", "no-cook", "mediterranean"],
    nutrition: { calories: 460, protein: 36, carbs: 34, fat: 19, fiber: 9, highlight: "No stove needed · 10 min" },
    ingredients: [
      { name: "Quality canned tuna in olive oil", qty: 2, unit: "cans", aisle: "Pantry" },
      { name: "Baby arugula", qty: 3, unit: "cups", aisle: "Produce" },
      { name: "Persian cucumbers", qty: 2, unit: "whole", aisle: "Produce" },
      { name: "Cherry tomatoes", qty: 1, unit: "cup", aisle: "Produce" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Canned cannellini beans", qty: 1, unit: "can", aisle: "Pantry", pantryId: "canned-white-beans" },
      { name: "Dijon mustard", qty: 1, unit: "tsp", aisle: "Pantry", pantryId: "dijon" },
      { name: "Olive oil", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Whisk lemon juice, Dijon mustard, olive oil, salt, and black pepper in the bottom of a large bowl.",
      "Add drained cannellini beans, sliced cucumbers, and halved cherry tomatoes; toss gently.",
      "Fold in baby arugula and flake the tuna over top.",
      "Finish with extra cracked pepper and optional crusty bread on the side."
    ]
  },
  {
    id: "honey-mustard-sheet-chicken",
    name: "Honey-Mustard Sheet-Pan Chicken & Brussels Sprouts",
    cuisine: "American",
    summary: "Caramelized boneless chicken thighs, crispy halved Brussels sprouts, and sweet baby potatoes roasted together on one pan.",
    prepMin: 10,
    cookMin: 25,
    tags: ["high-protein", "one-pan"],
    nutrition: { calories: 540, protein: 39, carbs: 38, fat: 24, fiber: 7, highlight: "Hands-off oven · 39g protein" },
    ingredients: [
      { name: "Boneless chicken thighs", qty: 1, unit: "lb", aisle: "Meat & Seafood" },
      { name: "Brussels sprouts", qty: 12, unit: "oz", aisle: "Produce" },
      { name: "Baby gold potatoes", qty: 10, unit: "oz", aisle: "Produce" },
      { name: "Dijon mustard", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "dijon" },
      { name: "Honey or maple syrup", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "honey" },
      { name: "Olive oil", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" },
      { name: "Garlic cloves", qty: 2, unit: "cloves", aisle: "Produce", pantryId: "garlic" }
    ],
    steps: [
      "Heat oven to 425°F (220°C). Halve Brussels sprouts and quarter baby potatoes so they roast evenly.",
      "Toss potatoes and sprouts with olive oil, salt, and pepper on a sheet pan.",
      "Whisk Dijon, honey, and minced garlic; coat chicken thighs and place them on the pan.",
      "Roast 22–25 minutes until chicken hits 165°F and sprouts are deeply browned at the edges."
    ]
  },
  {
    id: "spicy-peanut-soba",
    name: "Peanut-Ginger Soba Noodles with Edamame & Crunch Slaw",
    cuisine: "Asian-Inspired",
    summary: "Nutty buckwheat noodles tossed in a silky 2-minute peanut-lime sauce with shelled edamame and crisp cabbage slaw.",
    prepMin: 8,
    cookMin: 8,
    tags: ["vegetarian"],
    nutrition: { calories: 525, protein: 23, carbs: 64, fat: 20, fiber: 9, highlight: "Ready in 16m · 23g plant protein" },
    ingredients: [
      { name: "Soba (buckwheat) noodles", qty: 6, unit: "oz", aisle: "Dry Goods" },
      { name: "Shelled edamame (fresh or frozen)", qty: 1.5, unit: "cups", aisle: "Produce" },
      { name: "Shredded cabbage / coleslaw mix", qty: 2, unit: "cups", aisle: "Produce" },
      { name: "Lime", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Natural peanut butter", qty: 3, unit: "tbsp", aisle: "Pantry", pantryId: "peanut-butter" },
      { name: "Soy sauce / tamari", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "soy-sauce" },
      { name: "Rice or apple cider vinegar", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "rice-vinegar" },
      { name: "Red pepper flakes", qty: 0.25, unit: "tsp", aisle: "Pantry", pantryId: "red-pepper-flakes" }
    ],
    steps: [
      "Boil soba noodles 5–6 minutes, dropping shelled edamame into the pot for the last 2 minutes; reserve 1/4 cup pasta water.",
      "Meanwhile, whisk peanut butter, soy sauce, vinegar, lime juice, red pepper flakes, and warm pasta water until smooth.",
      "Drain noodles and edamame, rinse briefly, and toss with the peanut sauce and crisp cabbage slaw.",
      "Serve warm or chilled with an extra squeeze of lime."
    ]
  },
  {
    id: "tuscan-white-bean-skillet",
    name: "Tuscan Roasted Pepper, Kale & White Bean Skillet",
    cuisine: "Italian",
    summary: "Velvety white beans simmered with sweet roasted red peppers, tender baby kale, and garlic — scoop up with warm sourdough.",
    prepMin: 5,
    cookMin: 15,
    tags: ["vegetarian", "one-pan", "mediterranean"],
    nutrition: { calories: 475, protein: 20, carbs: 62, fat: 15, fiber: 13, highlight: "13g fiber · Hearty & cozy" },
    ingredients: [
      { name: "Jarred roasted red peppers", qty: 0.75, unit: "cup", aisle: "Pantry" },
      { name: "Baby kale or spinach", qty: 3, unit: "cups", aisle: "Produce" },
      { name: "Crusty sourdough bread", qty: 4, unit: "slices", aisle: "Bakery & Dry Goods" },
      { name: "Grated Parmesan", qty: 3, unit: "tbsp", aisle: "Dairy & Refrigerated" },
      { name: "Canned cannellini beans", qty: 2, unit: "cans", aisle: "Pantry", pantryId: "canned-white-beans" },
      { name: "Low-sodium chicken or veg broth", qty: 0.75, unit: "cup", aisle: "Pantry", pantryId: "broth" },
      { name: "Garlic cloves", qty: 3, unit: "cloves", aisle: "Produce", pantryId: "garlic" },
      { name: "Olive oil", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Sauté sliced garlic in olive oil for 1 minute, then add sliced roasted red peppers and drained white beans.",
      "Pour in broth and simmer 8 minutes, mashing a few beans with the back of a spoon to create a creamy sauce.",
      "Fold in baby kale until bright and wilted (2 minutes) and stir in Parmesan.",
      "Toast sourdough slices and serve right from the skillet."
    ]
  },
  {
    id: "shakshuka-chickpeas",
    name: "Weeknight Chickpea & Spinach Shakshuka",
    cuisine: "Middle Eastern",
    summary: "Runny-yolk eggs poached directly in a smoky spiced tomato and chickpea skillet with wilted greens and warm pita.",
    prepMin: 6,
    cookMin: 18,
    tags: ["vegetarian", "one-pan", "mediterranean"],
    nutrition: { calories: 490, protein: 23, carbs: 50, fat: 21, fiber: 10, highlight: "23g protein · 1-pan comfort" },
    ingredients: [
      { name: "Crushed tomatoes (14 oz can)", qty: 1, unit: "can", aisle: "Pantry" },
      { name: "Baby spinach", qty: 2, unit: "cups", aisle: "Produce" },
      { name: "Whole-wheat pita bread", qty: 2, unit: "pitas", aisle: "Bakery & Dry Goods" },
      { name: "Crumbled feta cheese", qty: 2, unit: "oz", aisle: "Dairy & Refrigerated" },
      { name: "Eggs", qty: 4, unit: "eggs", aisle: "Dairy & Refrigerated", pantryId: "eggs" },
      { name: "Canned chickpeas", qty: 0.5, unit: "can", aisle: "Pantry", pantryId: "canned-chickpeas" },
      { name: "Cumin & smoked paprika", qty: 1.5, unit: "tsp", aisle: "Pantry", pantryId: "cumin-paprika" },
      { name: "Garlic cloves", qty: 2, unit: "cloves", aisle: "Produce", pantryId: "garlic" }
    ],
    steps: [
      "Bloom minced garlic, cumin, and smoked paprika in a drizzle of olive oil for 45 seconds.",
      "Add crushed tomatoes and drained chickpeas; simmer 6 minutes until slightly thickened, then stir in spinach.",
      "Make 4 small wells in the sauce, crack an egg into each, cover, and cook 5–7 minutes until whites set.",
      "Top with crumbled feta and serve with warm pita for dipping."
    ]
  },
  {
    id: "korean-beef-broccoli",
    name: "20-Minute Korean-Style Beef & Broccoli Bowl",
    cuisine: "Korean-Inspired",
    summary: "Savory-sweet seared lean ground beef and crisp broccoli florets over rice — faster and cleaner than takeout.",
    prepMin: 6,
    cookMin: 14,
    tags: ["high-protein", "one-pan"],
    nutrition: { calories: 535, protein: 35, carbs: 54, fat: 18, fiber: 5, highlight: "Faster than takeout · 35g protein" },
    ingredients: [
      { name: "90% lean ground beef", qty: 12, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Broccoli florets (bagged)", qty: 10, unit: "oz", aisle: "Produce" },
      { name: "Fresh ginger root", qty: 1, unit: "tbsp", aisle: "Produce" },
      { name: "Scallions", qty: 3, unit: "stalks", aisle: "Produce" },
      { name: "Jasmine or brown rice", qty: 1, unit: "cup", aisle: "Dry Goods", pantryId: "rice" },
      { name: "Soy sauce / tamari", qty: 3, unit: "tbsp", aisle: "Pantry", pantryId: "soy-sauce" },
      { name: "Honey or maple syrup", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "honey" },
      { name: "Toasted sesame oil", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "sesame-oil" }
    ],
    steps: [
      "Start rice cooking. Steam or microwave broccoli florets 3 minutes until crisp-tender.",
      "Brown lean ground beef in a hot skillet for 6 minutes; drain excess fat if needed.",
      "Add grated ginger, minced garlic, soy sauce, honey, and sesame oil; simmer 2 minutes until glazed.",
      "Fold in broccoli florets, spoon over rice, and scatter sliced scallions on top."
    ]
  },
  {
    id: "caprese-rotisserie-farro",
    name: "Caprese Rotisserie Chicken & Farro Harvest Bowl",
    cuisine: "Italian",
    summary: "Smart weeknight shortcut: shredded rotisserie chicken, quick-cook farro, sweet tomatoes, mozzarella pearls, and balsamic glaze.",
    prepMin: 12,
    cookMin: 0,
    tags: ["high-protein", "no-cook", "mediterranean"],
    nutrition: { calories: 520, protein: 38, carbs: 46, fat: 20, fiber: 7, highlight: "No-cook assembly · 38g protein" },
    ingredients: [
      { name: "Rotisserie chicken (shredded)", qty: 10, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Pre-cooked farro or grain pouch", qty: 1, unit: "pouch", aisle: "Dry Goods" },
      { name: "Baby arugula", qty: 3, unit: "cups", aisle: "Produce" },
      { name: "Cherry tomatoes", qty: 1, unit: "cup", aisle: "Produce" },
      { name: "Fresh mozzarella pearls", qty: 4, unit: "oz", aisle: "Dairy & Refrigerated" },
      { name: "Fresh basil leaves", qty: 0.25, unit: "cup", aisle: "Produce" },
      { name: "Olive oil", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" },
      { name: "Rice or apple cider vinegar", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "rice-vinegar" }
    ],
    steps: [
      "Warm the pre-cooked farro pouch for 90 seconds (or serve room temp).",
      "Divide arugula and farro between bowls, then top with shredded rotisserie chicken, halved tomatoes, and mozzarella.",
      "Scatter torn basil over top and drizzle with olive oil, vinegar, flaky salt, and pepper."
    ]
  },
  {
    id: "red-lentil-coconut-dal",
    name: "30-Minute Red Lentil & Spinach Coconut Dal",
    cuisine: "Indian-Inspired",
    summary: "Silky, nourishing red lentils simmered in warm curry spices and light coconut milk, finished with fresh spinach and lime.",
    prepMin: 6,
    cookMin: 22,
    tags: ["vegetarian", "one-pan"],
    nutrition: { calories: 480, protein: 22, carbs: 64, fat: 14, fiber: 15, highlight: "15g fiber · Budget & gut-friendly" },
    ingredients: [
      { name: "Split red lentils", qty: 1, unit: "cup", aisle: "Dry Goods" },
      { name: "Light coconut milk (can)", qty: 1, unit: "can", aisle: "Pantry" },
      { name: "Curry powder", qty: 2, unit: "tsp", aisle: "Pantry" },
      { name: "Baby spinach", qty: 3, unit: "cups", aisle: "Produce" },
      { name: "Lime", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Low-sodium chicken or veg broth", qty: 2, unit: "cups", aisle: "Pantry", pantryId: "broth" },
      { name: "Garlic cloves", qty: 3, unit: "cloves", aisle: "Produce", pantryId: "garlic" },
      { name: "Olive oil", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Warm olive oil in a saucepan; sauté minced garlic and curry powder for 45 seconds until fragrant.",
      "Stir in rinsed red lentils, broth, and coconut milk; bring to a gentle boil, then simmer uncovered 18 minutes until creamy.",
      "Fold in baby spinach until wilted (1 minute) and season with salt and fresh lime juice.",
      "Serve as-is in deep bowls or over leftover rice."
    ]
  },
  {
    id: "miso-cod-spinach",
    name: "Miso-Glazed Cod with Garlicky Greens & Rice",
    cuisine: "Japanese-Inspired",
    summary: "Delicate white fish broiled with a savory-sweet white miso glaze in 10 minutes, paired with tender greens and fluffy rice.",
    prepMin: 7,
    cookMin: 12,
    tags: ["high-protein"],
    nutrition: { calories: 445, protein: 35, carbs: 50, fat: 10, fiber: 4, highlight: "Light & savory · 35g lean protein" },
    ingredients: [
      { name: "Cod or halibut fillets", qty: 12, unit: "oz", aisle: "Meat & Seafood" },
      { name: "White miso paste", qty: 2, unit: "tbsp", aisle: "Dairy & Refrigerated" },
      { name: "Baby spinach or baby bok choy", qty: 4, unit: "cups", aisle: "Produce" },
      { name: "Scallions", qty: 2, unit: "stalks", aisle: "Produce" },
      { name: "Jasmine or brown rice", qty: 1, unit: "cup", aisle: "Dry Goods", pantryId: "rice" },
      { name: "Honey or maple syrup", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "honey" },
      { name: "Rice or apple cider vinegar", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "rice-vinegar" },
      { name: "Toasted sesame oil", qty: 1, unit: "tsp", aisle: "Pantry", pantryId: "sesame-oil" }
    ],
    steps: [
      "Heat broiler (or oven to 450°F) and line a small baking pan with foil. Start rice.",
      "Whisk miso paste, honey, rice vinegar, and sesame oil; brush generously over cod fillets.",
      "Broil 8–10 minutes until glaze bubbles and caramelizes and cod flakes effortlessly.",
      "Quickly sauté greens with a splash of water and garlic, then plate alongside rice and cod."
    ]
  },
  {
    id: "crispy-halloumi-sheetpan",
    name: "Crispy Halloumi, Roasted Tomato & Chickpea Pan",
    cuisine: "Mediterranean",
    summary: "Squeaky golden halloumi cheese roasted alongside jammy tomatoes, zucchini, and spiced chickpeas — bold flavor, zero fuss.",
    prepMin: 8,
    cookMin: 20,
    tags: ["vegetarian", "one-pan", "low-carb", "mediterranean"],
    nutrition: { calories: 530, protein: 27, carbs: 26, fat: 34, fiber: 8, highlight: "27g vegetarian protein · 1 pan" },
    ingredients: [
      { name: "Halloumi cheese (sliced)", qty: 8, unit: "oz", aisle: "Dairy & Refrigerated" },
      { name: "Cherry tomatoes", qty: 1.5, unit: "cups", aisle: "Produce" },
      { name: "Zucchini", qty: 1, unit: "medium", aisle: "Produce" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Canned chickpeas", qty: 1, unit: "can", aisle: "Pantry", pantryId: "canned-chickpeas" },
      { name: "Cumin & smoked paprika", qty: 1, unit: "tsp", aisle: "Pantry", pantryId: "cumin-paprika" },
      { name: "Olive oil", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Heat oven to 425°F (220°C). Slice zucchini and halloumi into 1/2-inch pieces.",
      "Toss zucchini, tomatoes, and dried chickpeas on a sheet pan with olive oil, cumin, paprika, and salt.",
      "Roast 10 minutes, then tuck halloumi slices on top and roast 10 more minutes until golden.",
      "Squeeze fresh lemon over the pan and serve straight onto plates."
    ]
  },
  {
    id: "turkey-taco-skillet",
    name: "One-Skillet Turkey Taco & Bell Pepper Bowl",
    cuisine: "Mexican-Inspired",
    summary: "Zesty spiced turkey, sweet bell peppers, corn, and black beans simmered together — top with avocado and Greek yogurt.",
    prepMin: 8,
    cookMin: 16,
    tags: ["high-protein", "one-pan"],
    nutrition: { calories: 490, protein: 39, carbs: 36, fat: 20, fiber: 11, highlight: "39g protein · 11g fiber" },
    ingredients: [
      { name: "Lean ground turkey", qty: 1, unit: "lb", aisle: "Meat & Seafood" },
      { name: "Bell peppers (any color)", qty: 2, unit: "whole", aisle: "Produce" },
      { name: "Avocado", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Salsa (jarred or fresh)", qty: 0.75, unit: "cup", aisle: "Produce" },
      { name: "Lime", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Canned black beans", qty: 1, unit: "can", aisle: "Pantry", pantryId: "canned-black-beans" },
      { name: "Cumin & smoked paprika", qty: 2, unit: "tsp", aisle: "Pantry", pantryId: "cumin-paprika" }
    ],
    steps: [
      "Dice bell peppers. Brown ground turkey in a large skillet with cumin, paprika, and salt for 6 minutes.",
      "Add bell peppers and cook 4 minutes until tender-crisp.",
      "Stir in drained black beans and salsa; simmer 4 minutes until saucy and fragrant.",
      "Spoon into bowls and top with diced avocado and a squeeze of lime."
    ]
  },
  {
    id: "teriyaki-salmon-cucumber",
    name: "Pan-Seared Teriyaki Salmon & Cucumber Avocado Bowl",
    cuisine: "Japanese-Inspired",
    summary: "Crisp-skinned salmon glazed in 3-ingredient homemade teriyaki over rice with cool cucumber, creamy avocado, and sesame.",
    prepMin: 8,
    cookMin: 12,
    tags: ["high-protein"],
    nutrition: { calories: 580, protein: 38, carbs: 50, fat: 25, fiber: 7, highlight: "Healthy fats · 38g protein" },
    ingredients: [
      { name: "Salmon fillets", qty: 12, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Persian cucumbers", qty: 2, unit: "whole", aisle: "Produce" },
      { name: "Avocado", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Jasmine or brown rice", qty: 1, unit: "cup", aisle: "Dry Goods", pantryId: "rice" },
      { name: "Soy sauce / tamari", qty: 2.5, unit: "tbsp", aisle: "Pantry", pantryId: "soy-sauce" },
      { name: "Honey or maple syrup", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "honey" },
      { name: "Rice or apple cider vinegar", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "rice-vinegar" }
    ],
    steps: [
      "Cook rice. Slice cucumbers thinly and cube avocado.",
      "Sear seasoned salmon fillets in a hot pan for 4 minutes per side.",
      "Pour whisked soy sauce, honey, and vinegar into the pan during the last 90 seconds, spooning the bubbling glaze over the salmon.",
      "Serve salmon over warm rice with cool cucumbers and avocado."
    ]
  },
  {
    id: "sausage-kale-tortellini",
    name: "Chicken Sausage, Kale & White Bean Tortellini Soup",
    cuisine: "Italian",
    summary: "A 20-minute restorative weeknight soup packed with savory chicken sausage, tender cheese tortellini, beans, and greens.",
    prepMin: 5,
    cookMin: 15,
    tags: ["high-protein", "one-pan"],
    nutrition: { calories: 525, protein: 30, carbs: 56, fat: 18, fiber: 9, highlight: "Cozy 20m pot · 30g protein" },
    ingredients: [
      { name: "Pre-cooked Italian chicken sausage", qty: 12, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Refrigerated cheese tortellini", qty: 9, unit: "oz", aisle: "Dairy & Refrigerated" },
      { name: "Baby kale or spinach", qty: 3, unit: "cups", aisle: "Produce" },
      { name: "Low-sodium chicken or veg broth", qty: 4, unit: "cups", aisle: "Pantry", pantryId: "broth" },
      { name: "Canned cannellini beans", qty: 1, unit: "can", aisle: "Pantry", pantryId: "canned-white-beans" },
      { name: "Garlic cloves", qty: 2, unit: "cloves", aisle: "Produce", pantryId: "garlic" },
      { name: "Olive oil", qty: 1, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Slice chicken sausage into coins and brown in a soup pot with olive oil for 4 minutes.",
      "Add minced garlic, broth, and rinsed white beans; bring to a rolling simmer.",
      "Drop in refrigerated tortellini and cook 4 minutes until tender.",
      "Stir in baby kale until bright green and serve piping hot."
    ]
  },
  {
    id: "steak-arugula-farro",
    name: "Seared Skirt Steak & Lemon-Herb Arugula Salad",
    cuisine: "Bistro",
    summary: "High-heat seared steak sliced thin over peppery arugula, shaved Parmesan, cherry tomatoes, and quick farro.",
    prepMin: 8,
    cookMin: 12,
    tags: ["high-protein", "low-carb"],
    nutrition: { calories: 515, protein: 41, carbs: 18, fat: 30, fiber: 5, highlight: "Iron-rich · 41g protein" },
    ingredients: [
      { name: "Skirt or flank steak", qty: 12, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Baby arugula", qty: 4, unit: "cups", aisle: "Produce" },
      { name: "Cherry tomatoes", qty: 1, unit: "cup", aisle: "Produce" },
      { name: "Shaved Parmesan", qty: 2, unit: "oz", aisle: "Dairy & Refrigerated" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Olive oil", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" },
      { name: "Dijon mustard", qty: 1, unit: "tsp", aisle: "Pantry", pantryId: "dijon" }
    ],
    steps: [
      "Pat steak dry and season generously with salt and pepper.",
      "Sear in a blazing-hot cast iron or heavy skillet 3–4 minutes per side for medium-rare; rest 5 minutes.",
      "Toss arugula and halved tomatoes with lemon juice, Dijon, and olive oil.",
      "Slice steak thinly against the grain, arrange over salad, and finish with shaved Parmesan."
    ]
  },
  {
    id: "garlic-chicken-asparagus",
    name: "Garlic-Lemon Chicken & Asparagus Skillet",
    cuisine: "American",
    summary: "Tender pan-seared chicken cutlets and bright spring asparagus coated in a light garlic-lemon pan sauce.",
    prepMin: 7,
    cookMin: 15,
    tags: ["high-protein", "one-pan", "low-carb"],
    nutrition: { calories: 430, protein: 44, carbs: 11, fat: 22, fiber: 4, highlight: "44g protein · Crisp & bright" },
    ingredients: [
      { name: "Thin-sliced chicken cutlets", qty: 1, unit: "lb", aisle: "Meat & Seafood" },
      { name: "Fresh asparagus", qty: 1, unit: "bunch", aisle: "Produce" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Low-sodium chicken or veg broth", qty: 0.5, unit: "cup", aisle: "Pantry", pantryId: "broth" },
      { name: "Garlic cloves", qty: 3, unit: "cloves", aisle: "Produce", pantryId: "garlic" },
      { name: "Olive oil", qty: 2, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" }
    ],
    steps: [
      "Snap tough ends off asparagus and cut into 2-inch spears.",
      "Sear seasoned chicken cutlets in olive oil for 4 minutes per side until golden; transfer to a plate.",
      "In the same pan, sauté asparagus and minced garlic 3 minutes until bright green.",
      "Splash in broth and lemon juice, scrape up browned bits, and return chicken to warm through 1 minute."
    ]
  },
  {
    id: "green-goddess-salmon-salad",
    name: "Green Goddess Smoked Salmon & Quinoa Crunch Salad",
    cuisine: "Californian",
    summary: "Zero-cook powerhouse: silky hot-smoked salmon, avocado, cucumber, snap peas, and herbs over crisp greens and quinoa.",
    prepMin: 12,
    cookMin: 0,
    tags: ["high-protein", "no-cook"],
    nutrition: { calories: 505, protein: 32, carbs: 36, fat: 26, fiber: 9, highlight: "No cooking · Omega-3 & fiber" },
    ingredients: [
      { name: "Hot-smoked salmon (or baked salmon)", qty: 8, unit: "oz", aisle: "Meat & Seafood" },
      { name: "Mixed salad greens", qty: 4, unit: "cups", aisle: "Produce" },
      { name: "Avocado", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Sugar snap peas", qty: 1, unit: "cup", aisle: "Produce" },
      { name: "Pre-cooked quinoa pouch", qty: 1, unit: "pouch", aisle: "Dry Goods" },
      { name: "Lemon", qty: 1, unit: "whole", aisle: "Produce" },
      { name: "Olive oil", qty: 1.5, unit: "tbsp", aisle: "Pantry", pantryId: "olive-oil" },
      { name: "Dijon mustard", qty: 1, unit: "tsp", aisle: "Pantry", pantryId: "dijon" }
    ],
    steps: [
      "Slice snap peas on a diagonal and dice avocado.",
      "Whisk lemon juice, Dijon, olive oil, salt, and pepper into a quick bright dressing.",
      "Toss greens, quinoa, snap peas, and avocado with dressing, then flake smoked salmon over top."
    ]
  }
];
