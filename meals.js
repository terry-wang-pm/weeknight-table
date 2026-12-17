// Weeknight Table (Singapore Edition) — Everyday Nutritious <=45-Minute Meals
// Ingredients tailored for NTUC FairPrice, Cold Storage, Sheng Siong & Giant.
// All quantities calibrated for 2 servings (metric g / °C) and scaled dynamically.

export const AISLE_ORDER = [
  "Produce",
  "Meat & Seafood",
  "Dairy & Refrigerated",
  "Dry Goods",
  "Bakery & Dry Goods",
  "Pantry",
  "Extras"
];

export const MEALS = [
  {
    "id": "airfry-soy-garlic-salmon",
    "name": "Air-Fryer Soy-Garlic Salmon & Broccoli",
    "cuisine": "Asian-Home",
    "summary": "Juicy air-fried salmon fillets brushed with light soy, garlic, and honey alongside crisp-tender broccoli florets — zero stove cleanup.",
    "prepMin": 6,
    "cookMin": 12,
    "tags": [
      "air-fry",
      "high-protein",
      "one-pan",
      "low-carb"
    ],
    "nutrition": {
      "calories": 485,
      "protein": 39,
      "carbs": 16,
      "fat": 29,
      "fiber": 5,
      "highlight": "Air-fry only · 39g protein · Omega-3"
    },
    "ingredients": [
      {
        "name": "Salmon fillets",
        "qty": 300,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Broccoli florets",
        "qty": 250,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 2,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Mix light soy sauce, minced garlic, honey, and sesame oil in a small bowl.",
      "Toss broccoli florets with cooking oil and a pinch of salt.",
      "Place salmon fillets and broccoli in the air fryer basket (lined with perforated parchment if preferred) and brush salmon with the soy-garlic glaze.",
      "Air-fry at 190°C for 10–12 minutes until salmon flakes easily and broccoli edges are lightly charred."
    ]
  },
  {
    "id": "airfry-honey-soy-chicken",
    "name": "Air-Fryer Honey-Soy Chicken Thighs & French Beans",
    "cuisine": "Asian-Home",
    "summary": "Caramelised boneless chicken thighs air-fried with crisp garlic French beans — juicy inside, lightly charred outside.",
    "prepMin": 8,
    "cookMin": 16,
    "tags": [
      "air-fry",
      "high-protein",
      "one-pan"
    ],
    "nutrition": {
      "calories": 510,
      "protein": 41,
      "carbs": 24,
      "fat": 26,
      "fiber": 5,
      "highlight": "Air-fry only · 41g protein"
    },
    "ingredients": [
      {
        "name": "Boneless chicken thighs",
        "qty": 400,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "French beans",
        "qty": 200,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Oyster sauce",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Toss boneless chicken thighs with soy sauce, oyster sauce, honey, and half the minced garlic.",
      "Air-fry chicken at 190°C for 10 minutes.",
      "Toss trimmed French beans with cooking oil and remaining garlic, then add them to the basket alongside the chicken.",
      "Air-fry another 6 minutes until chicken is cooked through and glazed and beans are blistered."
    ]
  },
  {
    "id": "airfry-crispy-tofu-mushrooms",
    "name": "Air-Fryer Crispy Sesame Tofu & Shimeji Mushrooms",
    "cuisine": "Asian-Home",
    "summary": "Golden puffed tofu cubes and savoury roasted shimeji mushrooms tossed in a quick soy-sesame drizzle.",
    "prepMin": 8,
    "cookMin": 14,
    "tags": [
      "air-fry",
      "vegetarian",
      "one-pan",
      "low-carb"
    ],
    "nutrition": {
      "calories": 410,
      "protein": 24,
      "carbs": 22,
      "fat": 24,
      "fiber": 6,
      "highlight": "Air-fry only · 24g plant protein"
    },
    "ingredients": [
      {
        "name": "Firm tofu (tau kwa)",
        "qty": 350,
        "unit": "g",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Shimeji or shiitake mushrooms",
        "qty": 200,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions",
        "qty": 2,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Pat firm tofu dry and cut into 2cm cubes; separate shimeji mushrooms.",
      "Toss tofu with cooking oil and half the soy sauce; air-fry at 200°C for 10 minutes, shaking halfway.",
      "Add mushrooms tossed with remaining soy sauce and sesame oil; air-fry another 4–5 minutes until crisp and fragrant.",
      "Top with chopped spring onions and serve as-is or with warm rice."
    ]
  },
  {
    "id": "airfry-black-pepper-chicken-sweet-potato",
    "name": "Air-Fryer Black Pepper Chicken & Sweet Potato Cubes",
    "cuisine": "Local Fusion",
    "summary": "Tender cracked black pepper chicken breast roasted with sweet orange sweet potato cubes and crunchy bell pepper in one basket.",
    "prepMin": 8,
    "cookMin": 17,
    "tags": [
      "air-fry",
      "high-protein",
      "one-pan"
    ],
    "nutrition": {
      "calories": 490,
      "protein": 42,
      "carbs": 46,
      "fat": 14,
      "fiber": 7,
      "highlight": "Air-fry only · 42g lean protein"
    },
    "ingredients": [
      {
        "name": "Chicken breast (cubed)",
        "qty": 350,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Sweet potato",
        "qty": 250,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Red or yellow capsicum",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Oyster sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cracked black pepper",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Dice sweet potato into small 1.5cm cubes, toss with half the oil and salt, and air-fry at 195°C for 8 minutes.",
      "Meanwhile, coat cubed chicken and sliced capsicum with oyster sauce, black pepper, and remaining oil.",
      "Add chicken and capsicum to the basket with the sweet potatoes and shake to combine.",
      "Air-fry 8–9 minutes more until chicken is golden and cooked through and sweet potatoes are tender."
    ]
  },
  {
    "id": "airfry-garlic-prawns-asparagus",
    "name": "Air-Fryer Garlic Butter Prawns & Asparagus",
    "cuisine": "Western-Local",
    "summary": "Sweet, snappy prawns and bright green asparagus air-fried in just 8 minutes with garlic, lemon, and a light touch of butter.",
    "prepMin": 7,
    "cookMin": 8,
    "tags": [
      "air-fry",
      "high-protein",
      "one-pan",
      "low-carb"
    ],
    "nutrition": {
      "calories": 360,
      "protein": 35,
      "carbs": 10,
      "fat": 19,
      "fiber": 4,
      "highlight": "Air-fry only · Ready in 15m"
    },
    "ingredients": [
      {
        "name": "Peeled raw prawns",
        "qty": 320,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Asparagus (or French beans)",
        "qty": 200,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Lemon",
        "qty": 0.5,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Unsalted butter (melted)",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Salt & black pepper",
        "qty": 1,
        "unit": "pinch",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Pat prawns dry and snap woody ends off asparagus.",
      "Toss prawns and asparagus with melted butter, minced garlic, salt, and black pepper.",
      "Spread evenly in the air fryer basket and cook at 190°C for 7–8 minutes, shaking once at 4 minutes until prawns turn pink.",
      "Squeeze fresh lemon juice over immediately and serve."
    ]
  },
  {
    "id": "airfry-miso-saba-edamame",
    "name": "Air-Fryer Miso Saba Fish & Roasted Edamame",
    "cuisine": "Japanese",
    "summary": "Classic Singapore weeknight favourite: rich omega-3 saba mackerel fillets glazed with white miso and air-fried till crispy-skinned.",
    "prepMin": 5,
    "cookMin": 12,
    "tags": [
      "air-fry",
      "high-protein",
      "one-pan",
      "low-carb"
    ],
    "nutrition": {
      "calories": 515,
      "protein": 38,
      "carbs": 16,
      "fat": 33,
      "fiber": 5,
      "highlight": "Air-fry only · Omega-3 powerhouse"
    },
    "ingredients": [
      {
        "name": "Saba mackerel fillets (boneless)",
        "qty": 2,
        "unit": "fillets",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Shelled edamame (frozen or chilled)",
        "qty": 150,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "White miso paste",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Lemon or calamansi",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      }
    ],
    "steps": [
      "Pat saba fillets dry and whisk miso paste with honey and 1 tsp warm water.",
      "Brush the miso glaze over the flesh side of the saba fillets.",
      "Air-fry at 190°C for 10–12 minutes until bubbling and caramelised, tossing thawed edamame in for the final 3 minutes.",
      "Serve with fresh lemon or calamansi wedges."
    ]
  },
  {
    "id": "airfry-teriyaki-chicken-capsicum",
    "name": "Air-Fryer Teriyaki Chicken & Baby Corn",
    "cuisine": "Japanese",
    "summary": "Tender bite-sized teriyaki chicken breast air-fried with crisp baby corn and capsicum — great on its own or over rice.",
    "prepMin": 7,
    "cookMin": 12,
    "tags": [
      "air-fry",
      "high-protein",
      "one-pan",
      "low-carb"
    ],
    "nutrition": {
      "calories": 425,
      "protein": 43,
      "carbs": 22,
      "fat": 17,
      "fiber": 4,
      "highlight": "Air-fry only · 43g protein"
    },
    "ingredients": [
      {
        "name": "Chicken breast (diced)",
        "qty": 380,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Baby corn",
        "qty": 150,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Capsicum (sliced)",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Toss diced chicken, halved baby corn, and sliced capsicum with soy sauce, honey, and cooking oil.",
      "Spread in a single layer in the air fryer basket.",
      "Air-fry at 195°C for 11–12 minutes, shaking halfway until chicken is glazed and cooked through."
    ]
  },
  {
    "id": "ginger-chicken-french-beans",
    "name": "Ginger-Garlic Minced Chicken & French Bean Rice Bowl",
    "cuisine": "Chinese-Home",
    "summary": "Savory seared minced chicken with crunchy diced French beans, ginger, and light soy over warm steamed rice.",
    "prepMin": 8,
    "cookMin": 12,
    "tags": [
      "high-protein",
      "one-pan",
      "wok"
    ],
    "nutrition": {
      "calories": 495,
      "protein": 38,
      "carbs": 52,
      "fat": 14,
      "fiber": 6,
      "highlight": "38g lean protein · 20 min total"
    },
    "ingredients": [
      {
        "name": "Lean minced chicken",
        "qty": 350,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "French beans (diced)",
        "qty": 200,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Fresh ginger",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions",
        "qty": 2,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Jasmine or brown rice",
        "qty": 180,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Cook rice (or warm microwaveable rice packs to save time).",
      "Sear minced chicken in a hot wok or skillet with sesame oil for 5 minutes until lightly browned.",
      "Add minced ginger, garlic, and diced French beans; stir-fry 4 minutes until bright and crisp-tender.",
      "Splash in light soy sauce and 2 tbsp water, toss 1 minute, and serve over rice with spring onions."
    ]
  },
  {
    "id": "garlic-prawns-bok-choy",
    "name": "15-Minute Garlic Prawns & Baby Bok Choy Stir-Fry",
    "cuisine": "Chinese-Home",
    "summary": "Plump sweet prawns stir-fried with crunchy baby bok choy and shiitake mushrooms in a light garlic-oyster glaze.",
    "prepMin": 6,
    "cookMin": 8,
    "tags": [
      "high-protein",
      "one-pan",
      "low-carb",
      "wok"
    ],
    "nutrition": {
      "calories": 350,
      "protein": 34,
      "carbs": 14,
      "fat": 16,
      "fiber": 4,
      "highlight": "Ready in 14m · Light & clean"
    },
    "ingredients": [
      {
        "name": "Peeled raw prawns",
        "qty": 320,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Baby bok choy (xiao bai cai)",
        "qty": 300,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Fresh shiitake mushrooms",
        "qty": 100,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Oyster sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Halve baby bok choy lengthwise and slice mushrooms.",
      "Stir-fry garlic and prawns in cooking oil over high heat for 2 minutes until pink; remove prawns briefly.",
      "Toss in mushrooms and bok choy with oyster sauce and 2 tbsp water; cover 2 minutes until crisp-tender.",
      "Return prawns to the wok, toss 30 seconds, and serve hot."
    ]
  },
  {
    "id": "steamed-tofu-minced-chicken",
    "name": "Steamed Silken Tofu with Savory Minced Chicken",
    "cuisine": "Chinese-Home",
    "summary": "Classic comforting Singapore home dish: silky steamed tofu topped with a warm, aromatic garlic-soy minced chicken gravy.",
    "prepMin": 6,
    "cookMin": 12,
    "tags": [
      "high-protein",
      "one-pan",
      "low-carb",
      "steaming"
    ],
    "nutrition": {
      "calories": 410,
      "protein": 37,
      "carbs": 14,
      "fat": 22,
      "fiber": 3,
      "highlight": "37g protein · Gentle & comforting"
    },
    "ingredients": [
      {
        "name": "Silken tofu",
        "qty": 300,
        "unit": "g",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Lean minced chicken (or pork)",
        "qty": 250,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions",
        "qty": 2,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Oyster sauce",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Place silken tofu on a heatproof plate and steam (or microwave covered) for 6–7 minutes; pour off excess water.",
      "Meanwhile, sauté minced garlic and minced chicken in a small pan for 4–5 minutes until browned.",
      "Add soy sauce, oyster sauce, sesame oil, and 1/3 cup water; simmer 2 minutes.",
      "Spoon the warm savoury meat sauce over the silken tofu and scatter with chopped spring onions."
    ]
  },
  {
    "id": "oyster-chicken-kailan",
    "name": "Oyster Sauce Chicken & Kai Lan over Jasmine Rice",
    "cuisine": "Zi Char Style",
    "summary": "Better-than-zi-char stir-fried sliced chicken breast and crunchy kai lan greens with garlic over steamed rice.",
    "prepMin": 8,
    "cookMin": 10,
    "tags": [
      "high-protein",
      "one-pan",
      "wok"
    ],
    "nutrition": {
      "calories": 505,
      "protein": 40,
      "carbs": 56,
      "fat": 12,
      "fiber": 5,
      "highlight": "40g protein · Classic zi char light"
    },
    "ingredients": [
      {
        "name": "Chicken breast (sliced thin)",
        "qty": 350,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Kai lan (Chinese broccoli)",
        "qty": 250,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Jasmine or brown rice",
        "qty": 180,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Oyster sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Light soy sauce",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Cook rice. Separate kai lan stems and leaves and slice stems diagonally.",
      "Sear sliced chicken in hot oil with garlic for 4 minutes until cooked through.",
      "Add kai lan stems first for 1 minute, then leaves, oyster sauce, soy sauce, and 2 tbsp water; stir-fry 2 minutes.",
      "Serve immediately over warm rice."
    ]
  },
  {
    "id": "miso-salmon-spinach-rice",
    "name": "Pan-Seared Miso Salmon with Garlicky Spinach & Rice",
    "cuisine": "Japanese",
    "summary": "Crisp-skinned salmon glazed with savoury-sweet miso alongside wilted baby spinach and warm rice.",
    "prepMin": 6,
    "cookMin": 14,
    "tags": [
      "high-protein",
      "wok"
    ],
    "nutrition": {
      "calories": 530,
      "protein": 38,
      "carbs": 48,
      "fat": 20,
      "fiber": 5,
      "highlight": "38g protein · Iron & Omega-3"
    },
    "ingredients": [
      {
        "name": "Salmon fillets",
        "qty": 300,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Baby spinach (or bayam)",
        "qty": 200,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "White miso paste",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Jasmine or brown rice",
        "qty": 180,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Garlic cloves",
        "qty": 2,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Cook rice. Whisk miso paste, honey, sesame oil, and 1 tbsp water.",
      "Pan-sear salmon fillets skin-side down for 4 minutes, flip, and cook 3 more minutes.",
      "Brush miso glaze over salmon in the last minute off the heat so it caramelises gently.",
      "In the same pan, wilt spinach with minced garlic and a splash of water for 1 minute, then plate with rice."
    ]
  },
  {
    "id": "korean-beef-broccoli",
    "name": "20-Minute Korean-Style Beef & Broccoli Bowl",
    "cuisine": "Korean",
    "summary": "Savory-sweet seared lean minced beef and bright steamed broccoli florets over rice — cleaner and faster than delivery.",
    "prepMin": 6,
    "cookMin": 14,
    "tags": [
      "high-protein",
      "one-pan",
      "wok"
    ],
    "nutrition": {
      "calories": 535,
      "protein": 35,
      "carbs": 54,
      "fat": 18,
      "fiber": 5,
      "highlight": "35g protein · Faster than delivery"
    },
    "ingredients": [
      {
        "name": "Lean minced beef",
        "qty": 320,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Broccoli florets",
        "qty": 250,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Fresh ginger",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions",
        "qty": 3,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Jasmine or brown rice",
        "qty": 180,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Light soy sauce",
        "qty": 2.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Cook rice. Steam or microwave broccoli florets 3 minutes until crisp-tender.",
      "Brown lean minced beef in a hot pan for 6 minutes; drain excess oil if needed.",
      "Stir in grated ginger, soy sauce, honey, and sesame oil; simmer 2 minutes until glazed.",
      "Fold in broccoli, spoon over rice, and scatter sliced spring onions on top."
    ]
  },
  {
    "id": "thai-basil-chicken-wraps",
    "name": "Thai Basil Minced Chicken & Lettuce Wraps",
    "cuisine": "Thai",
    "summary": "Fragrant wok-seared minced chicken with capsicum and sweet basil scooped into chilled crisp lettuce cups.",
    "prepMin": 6,
    "cookMin": 10,
    "tags": [
      "high-protein",
      "one-pan",
      "low-carb",
      "wok"
    ],
    "nutrition": {
      "calories": 390,
      "protein": 36,
      "carbs": 15,
      "fat": 19,
      "fiber": 4,
      "highlight": "Ready in 16m · Light & punchy"
    },
    "ingredients": [
      {
        "name": "Lean minced chicken",
        "qty": 350,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Butter or romaine lettuce",
        "qty": 1,
        "unit": "head",
        "aisle": "Produce"
      },
      {
        "name": "Red capsicum",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Fresh Thai basil",
        "qty": 1,
        "unit": "bunch",
        "aisle": "Produce"
      },
      {
        "name": "Lime",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Rinse and pat dry lettuce cups; finely dice capsicum.",
      "Brown minced chicken in a hot skillet for 5 minutes until crumbly.",
      "Add capsicum and minced garlic; stir-fry 2 minutes.",
      "Stir in soy sauce, honey, and lime juice; turn off heat, fold in basil leaves, and scoop into lettuce cups."
    ]
  },
  {
    "id": "peanut-soba-edamame",
    "name": "Sesame-Peanut Soba Noodles with Edamame & Crunch Slaw",
    "cuisine": "Japanese-Fusion",
    "summary": "Nutty chilled or warm buckwheat soba noodles in a 2-minute peanut-soy dressing with edamame and shredded cabbage.",
    "prepMin": 7,
    "cookMin": 7,
    "tags": [
      "vegetarian"
    ],
    "nutrition": {
      "calories": 515,
      "protein": 23,
      "carbs": 62,
      "fat": 19,
      "fiber": 9,
      "highlight": "Ready in 14m · 23g plant protein"
    },
    "ingredients": [
      {
        "name": "Soba noodles",
        "qty": 180,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Shelled edamame",
        "qty": 150,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Shredded cabbage & carrot mix",
        "qty": 180,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Lime",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Peanut butter",
        "qty": 2.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Rice vinegar",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Boil soba noodles 5–6 minutes, adding edamame for the final 2 minutes; reserve 4 tbsp noodle water.",
      "Whisk peanut butter, soy sauce, rice vinegar, lime juice, and warm noodle water into a silky sauce.",
      "Drain and rinse soba and edamame, then toss with the sauce and crisp cabbage slaw."
    ]
  },
  {
    "id": "chicken-mushroom-udon-soup",
    "name": "One-Pot Chicken, Shiitake & Chye Sim Udon Soup",
    "cuisine": "Japanese-Local",
    "summary": "A restorative 18-minute noodle bowl packed with tender chicken slices, chewy udon, shiitake mushrooms, and leafy chye sim.",
    "prepMin": 6,
    "cookMin": 12,
    "tags": [
      "high-protein",
      "one-pan"
    ],
    "nutrition": {
      "calories": 475,
      "protein": 35,
      "carbs": 60,
      "fat": 9,
      "fiber": 5,
      "highlight": "1-pot 18m · Light & nourishing"
    },
    "ingredients": [
      {
        "name": "Chicken breast (sliced)",
        "qty": 300,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Fresh udon noodles",
        "qty": 2,
        "unit": "packs",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Chye sim (or baby bok choy)",
        "qty": 200,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Fresh shiitake mushrooms",
        "qty": 100,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Low-sodium chicken stock",
        "qty": 800,
        "unit": "ml",
        "aisle": "Pantry"
      },
      {
        "name": "Light soy sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Fresh ginger",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Produce"
      }
    ],
    "steps": [
      "Bring chicken stock, sliced ginger, soy sauce, and sliced shiitake mushrooms to a gentle simmer.",
      "Add sliced chicken and simmer 4–5 minutes until cooked through.",
      "Drop in fresh udon noodles and chopped chye sim; cook 2 minutes until noodles loosen and greens are bright.",
      "Serve piping hot with a dash of sesame oil or white pepper."
    ]
  },
  {
    "id": "teriyaki-salmon-avocado-bowl",
    "name": "Teriyaki Salmon, Cucumber & Avocado Rice Bowl",
    "cuisine": "Japanese",
    "summary": "Pan-seared salmon in a glossy 3-ingredient teriyaki glaze served over rice with cool Japanese cucumber and creamy avocado.",
    "prepMin": 8,
    "cookMin": 12,
    "tags": [
      "high-protein",
      "wok"
    ],
    "nutrition": {
      "calories": 565,
      "protein": 37,
      "carbs": 49,
      "fat": 24,
      "fiber": 7,
      "highlight": "37g protein · Healthy fats"
    },
    "ingredients": [
      {
        "name": "Salmon fillets",
        "qty": 300,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Japanese cucumber",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Avocado",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Jasmine or brown rice",
        "qty": 180,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Honey",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Rice vinegar",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Cook rice. Thinly slice Japanese cucumber and cube avocado.",
      "Pan-sear salmon fillets 3–4 minutes per side until crisp and golden.",
      "Pour mixed soy sauce, honey, and vinegar into the pan for the final minute, spooning the bubbling glaze over the salmon.",
      "Serve over rice alongside cool cucumber and avocado."
    ]
  },
  {
    "id": "nocook-sesame-chicken-soba-salad",
    "name": "No-Cook Roast Chicken, Cucumber & Sesame Salad",
    "cuisine": "Asian-Home",
    "summary": "Supermarket shortcut for exhausted nights: shredded roast chicken breast, crunchy cucumber, cherry tomatoes, and sesame dressing over greens.",
    "prepMin": 10,
    "cookMin": 0,
    "tags": [
      "high-protein",
      "no-cook",
      "low-carb"
    ],
    "nutrition": {
      "calories": 430,
      "protein": 38,
      "carbs": 16,
      "fat": 23,
      "fiber": 5,
      "highlight": "Zero cooking · Ready in 10m"
    },
    "ingredients": [
      {
        "name": "Ready-to-eat roast chicken breast",
        "qty": 280,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Mixed salad greens",
        "qty": 120,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Japanese cucumber",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Cherry tomatoes",
        "qty": 150,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Roasted sesame dressing",
        "qty": 3,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Shred or slice the ready-to-eat chicken breast; slice cucumber and halve cherry tomatoes.",
      "Arrange salad greens in two bowls and top with chicken, cucumber, and tomatoes.",
      "Drizzle with roasted sesame dressing and toss just before eating."
    ]
  },
  {
    "id": "nocook-tuna-edamame-avocado-bowl",
    "name": "No-Cook Tuna, Edamame & Avocado Poke-Style Bowl",
    "cuisine": "Japanese-Fusion",
    "summary": "Zero-stove protein bowl: flaky canned tuna, shelled edamame, avocado, and crunchy cucumber over warm instant rice with soy-sesame drizzle.",
    "prepMin": 10,
    "cookMin": 0,
    "tags": [
      "high-protein",
      "no-cook"
    ],
    "nutrition": {
      "calories": 490,
      "protein": 35,
      "carbs": 46,
      "fat": 18,
      "fiber": 8,
      "highlight": "No stove needed · 10 min"
    },
    "ingredients": [
      {
        "name": "Canned tuna chunks (in water or olive oil)",
        "qty": 2,
        "unit": "cans",
        "aisle": "Pantry"
      },
      {
        "name": "Microwaveable rice pack",
        "qty": 2,
        "unit": "packs",
        "aisle": "Dry Goods"
      },
      {
        "name": "Shelled edamame (ready-to-eat)",
        "qty": 120,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Avocado",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Japanese cucumber",
        "qty": 0.5,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Warm the microwaveable rice packs for 90 seconds and divide into two bowls.",
      "Drain canned tuna and dice avocado and cucumber.",
      "Arrange tuna, edamame, avocado, and cucumber over the rice and drizzle with light soy sauce and sesame oil."
    ]
  },
  {
    "id": "tomato-egg-spinach-fried-rice",
    "name": "Tomato, Egg & Baby Spinach Fried Brown Rice",
    "cuisine": "Chinese-Home",
    "summary": "Wholesome twist on comfort classic: fluffy scrambled eggs, juicy tomatoes, and wilted spinach tossed with garlicky brown rice.",
    "prepMin": 6,
    "cookMin": 10,
    "tags": [
      "vegetarian",
      "one-pan",
      "wok"
    ],
    "nutrition": {
      "calories": 470,
      "protein": 20,
      "carbs": 58,
      "fat": 17,
      "fiber": 7,
      "highlight": "1-pan 16m · Everyday staples"
    },
    "ingredients": [
      {
        "name": "Eggs",
        "qty": 4,
        "unit": "whole",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Tomatoes (wedged)",
        "qty": 2,
        "unit": "medium",
        "aisle": "Produce"
      },
      {
        "name": "Baby spinach",
        "qty": 120,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Cooked brown or jasmine rice",
        "qty": 350,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Garlic cloves",
        "qty": 2,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Scramble beaten eggs softly in a hot wok with half the oil; scoop out onto a plate.",
      "Sauté minced garlic and wedged tomatoes 2 minutes until slightly juicy.",
      "Toss in cooked rice, light soy sauce, and baby spinach; stir-fry 3 minutes until hot and wilted.",
      "Fold the fluffy eggs back in and serve immediately."
    ]
  },
  {
    "id": "tofu-shiitake-bok-choy",
    "name": "Braised Firm Tofu, Shiitake & Baby Bok Choy",
    "cuisine": "Chinese-Home",
    "summary": "Golden pan-seared tau kwa tofu simmered briefly with meaty shiitake mushrooms and tender bok choy in a light soy-oyster glaze.",
    "prepMin": 7,
    "cookMin": 11,
    "tags": [
      "vegetarian",
      "one-pan",
      "low-carb",
      "wok"
    ],
    "nutrition": {
      "calories": 380,
      "protein": 24,
      "carbs": 18,
      "fat": 22,
      "fiber": 6,
      "highlight": "24g plant protein · 1-wok meal"
    },
    "ingredients": [
      {
        "name": "Firm tofu (tau kwa)",
        "qty": 350,
        "unit": "g",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Baby bok choy",
        "qty": 250,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Fresh shiitake mushrooms",
        "qty": 120,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 2,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Vegetarian oyster sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Light soy sauce",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Slice tofu into thick rectangles and sear in a nonstick skillet with oil for 3 minutes per side until golden.",
      "Add minced garlic and sliced mushrooms; stir-fry 2 minutes.",
      "Toss in baby bok choy, vegetarian oyster sauce, light soy sauce, and 3 tbsp water; cover 2 minutes until glossy and tender."
    ]
  },
  {
    "id": "lemon-garlic-chicken-broccoli",
    "name": "Simple Lemon-Garlic Pan-Seared Chicken & Broccoli",
    "cuisine": "Western-Local",
    "summary": "Juicy pan-seared chicken breast strips and crisp broccoli florets finished with a bright garlic-lemon pan sauce.",
    "prepMin": 7,
    "cookMin": 13,
    "tags": [
      "high-protein",
      "one-pan",
      "low-carb",
      "wok"
    ],
    "nutrition": {
      "calories": 420,
      "protein": 44,
      "carbs": 12,
      "fat": 21,
      "fiber": 5,
      "highlight": "44g protein · Simple & bright"
    },
    "ingredients": [
      {
        "name": "Chicken breast (sliced)",
        "qty": 380,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Broccoli florets",
        "qty": 250,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Lemon",
        "qty": 0.5,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Low-sodium chicken stock",
        "qty": 100,
        "unit": "ml",
        "aisle": "Pantry"
      },
      {
        "name": "Olive or cooking oil",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Season chicken slices with salt and black pepper and sear in oil for 4–5 minutes until golden; set aside.",
      "In the same pan, toss broccoli with minced garlic and chicken stock; cover 3 minutes until bright green.",
      "Return chicken to the pan, squeeze fresh lemon juice over top, and toss 1 minute to coat."
    ]
  },
  {
    "id": "ricecooker-hainanese-chicken-rice",
    "name": "One-Pot Rice Cooker Ginger-Garlic Chicken Rice",
    "cuisine": "Singapore Home",
    "summary": "Fragrant jasmine rice infused with ginger, garlic, and chicken juices — boneless chicken thighs steam right on top in one press of Cook.",
    "prepMin": 8,
    "cookMin": 30,
    "tags": [
      "rice-cooker",
      "high-protein",
      "one-pan"
    ],
    "nutrition": {
      "calories": 560,
      "protein": 38,
      "carbs": 58,
      "fat": 18,
      "fiber": 3,
      "highlight": "Rice cooker · 38g protein · 1-pot"
    },
    "ingredients": [
      {
        "name": "Boneless chicken thighs",
        "qty": 350,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Jasmine rice",
        "qty": 200,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Ginger (sliced)",
        "qty": 6,
        "unit": "slices",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves (smashed)",
        "qty": 4,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions",
        "qty": 2,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Low-sodium chicken stock",
        "qty": 260,
        "unit": "ml",
        "aisle": "Pantry"
      },
      {
        "name": "Light soy sauce",
        "qty": 1.5,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Rinse jasmine rice and add to the rice cooker pot with chicken stock, smashed garlic, ginger slices, and half the sesame oil.",
      "Rub chicken thighs with light soy sauce and remaining sesame oil; place skin-side up directly on top of the rice.",
      "Close the lid and press Cook (standard white rice cycle, ~25–30 minutes).",
      "Let rest 5 minutes on Keep Warm, slice chicken, fluff the fragrant rice, and top with chopped spring onions."
    ]
  },
  {
    "id": "ricecooker-salmon-shiitake-edamame",
    "name": "Rice Cooker Salmon, Shiitake & Edamame Rice",
    "cuisine": "Japanese-SG Home",
    "summary": "Hands-free Japanese-style takikomi rice: tender salmon flakes through savoury dashi-soy rice studded with shiitake mushrooms and green edamame.",
    "prepMin": 7,
    "cookMin": 28,
    "tags": [
      "rice-cooker",
      "high-protein",
      "one-pan"
    ],
    "nutrition": {
      "calories": 540,
      "protein": 35,
      "carbs": 56,
      "fat": 18,
      "fiber": 6,
      "highlight": "Rice cooker · Omega-3 · 35g protein"
    },
    "ingredients": [
      {
        "name": "Salmon fillets",
        "qty": 260,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Jasmine or short-grain rice",
        "qty": 200,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Fresh shiitake mushrooms (sliced)",
        "qty": 120,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Shelled edamame",
        "qty": 100,
        "unit": "g",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Mirin",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Ginger (julienned)",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Produce"
      }
    ],
    "steps": [
      "Rinse rice and add to the rice cooker with 250 ml water, light soy sauce, and mirin; stir lightly.",
      "Scatter sliced shiitake mushrooms and ginger over the rice, then lay salmon fillets neatly on top.",
      "Close the lid and press Cook (~25 minutes).",
      "Open, scatter shelled edamame on top, close for 3 minutes to warm through, then flake the salmon into the rice and serve."
    ]
  },
  {
    "id": "ricecooker-mushroom-tofu-chyesim",
    "name": "One-Pot Rice Cooker Mushroom, Tofu & Chye Sim Rice",
    "cuisine": "Chinese-Home",
    "summary": "Savoury vegetarian claypot-style rice made effortlessly in a rice cooker with braised shiitake, firm tofu, and crisp chye sim.",
    "prepMin": 8,
    "cookMin": 28,
    "tags": [
      "rice-cooker",
      "vegetarian",
      "one-pan"
    ],
    "nutrition": {
      "calories": 470,
      "protein": 22,
      "carbs": 64,
      "fat": 13,
      "fiber": 7,
      "highlight": "Rice cooker · 22g plant protein"
    },
    "ingredients": [
      {
        "name": "Jasmine or brown rice",
        "qty": 200,
        "unit": "g",
        "aisle": "Dry Goods"
      },
      {
        "name": "Firm tofu (cubed)",
        "qty": 250,
        "unit": "g",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Fresh shiitake mushrooms (sliced)",
        "qty": 150,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Chye sim (chopped)",
        "qty": 150,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves (minced)",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Vegetarian oyster sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Add rinsed rice, 260 ml water, garlic, vegetarian oyster sauce, and sesame oil into the rice cooker.",
      "Top evenly with cubed firm tofu and sliced shiitake mushrooms and press Cook.",
      "When the timer has ~5 minutes left (or right as it switches to Keep Warm), lay chopped chye sim on top and close the lid for 4 minutes.",
      "Fluff everything together so the savoury glaze coats every grain."
    ]
  },
  {
    "id": "steamed-cantonese-seabass",
    "name": "Cantonese Steamed Ginger-Scallion Seabass",
    "cuisine": "Chinese-Home",
    "summary": "Silky steamed seabass fillets bathed in fragrant ginger, spring onion, and light soy — classic Singapore zi char comfort made light at home.",
    "prepMin": 7,
    "cookMin": 11,
    "tags": [
      "steaming",
      "high-protein",
      "one-pan",
      "low-carb"
    ],
    "nutrition": {
      "calories": 340,
      "protein": 40,
      "carbs": 6,
      "fat": 16,
      "fiber": 2,
      "highlight": "Steamed · 40g lean protein · 18m"
    },
    "ingredients": [
      {
        "name": "Seabass or cod fillets",
        "qty": 360,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Ginger (thinly julienned)",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions (shredded)",
        "qty": 3,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Pat seabass fillets dry, place on a heatproof plate over half the shredded spring onions and ginger.",
      "Steam covered over briskly boiling water for 9–10 minutes until the flesh flakes cleanly.",
      "Pour off excess fishy water from the plate, top with remaining fresh spring onions, and drizzle light soy sauce + 2 tbsp warm water.",
      "Heat cooking oil with sesame oil until shimmering and spoon gently over the aromatics so they sizzle and perfume the fish."
    ]
  },
  {
    "id": "steamed-garlic-prawns-silken-tofu",
    "name": "Steamed Garlic Prawns on Silken Tofu",
    "cuisine": "Chinese-Home",
    "summary": "Sweet, bouncy prawns steamed directly over velvety silken tofu so the tofu drinks up every drop of garlicky soy broth.",
    "prepMin": 8,
    "cookMin": 10,
    "tags": [
      "steaming",
      "high-protein",
      "one-pan",
      "low-carb"
    ],
    "nutrition": {
      "calories": 320,
      "protein": 36,
      "carbs": 10,
      "fat": 14,
      "fiber": 2,
      "highlight": "Steamed · 18m · 36g protein"
    },
    "ingredients": [
      {
        "name": "Prawns (peeled & deveined)",
        "qty": 260,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Silken tofu",
        "qty": 300,
        "unit": "g",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Garlic cloves (finely minced)",
        "qty": 4,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions (chopped)",
        "qty": 2,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Slice silken tofu into thick slabs and arrange neatly in a shallow heatproof dish.",
      "Butterfly or lay prawns over the tofu and scatter minced garlic evenly on top.",
      "Steam over boiling water (covered) for 7–8 minutes until prawns turn bright pink and just curl.",
      "Drizzle with light soy sauce and sesame oil, garnish with spring onions, and serve immediately."
    ]
  },
  {
    "id": "deepfry-japanese-chicken-karaage",
    "name": "Crispy Japanese Chicken Karaage with Cabbage Slaw",
    "cuisine": "Japanese-Home",
    "summary": "Shatteringly crisp, ginger-soy marinated boneless chicken thigh bites deep-fried golden in 6 minutes and served with refreshing shredded cabbage.",
    "prepMin": 10,
    "cookMin": 12,
    "tags": [
      "deep-fry",
      "high-protein"
    ],
    "nutrition": {
      "calories": 560,
      "protein": 38,
      "carbs": 28,
      "fat": 31,
      "fiber": 4,
      "highlight": "Deep-fried · Crisp & juicy · 38g protein"
    },
    "ingredients": [
      {
        "name": "Boneless chicken thighs (bite-sized)",
        "qty": 380,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Potato starch or cornstarch",
        "qty": 4,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Light soy sauce",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Ginger (grated)",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Produce"
      },
      {
        "name": "Garlic cloves (grated)",
        "qty": 2,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Green cabbage (finely shredded)",
        "qty": 150,
        "unit": "g",
        "aisle": "Produce"
      },
      {
        "name": "Lemon wedges",
        "qty": 0.5,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Cooking oil (for frying)",
        "qty": 250,
        "unit": "ml",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Toss bite-sized chicken thighs with light soy sauce, grated ginger, and garlic; marinate 8 minutes while heating oil.",
      "Heat cooking oil in a small deep pot or wok to 175°C; dust chicken evenly in potato starch or cornstarch, shaking off excess.",
      "Deep-fry in 2 small batches for 4–5 minutes until deeply golden and crisp; drain well on kitchen paper.",
      "Serve hot alongside crisp shredded cabbage and fresh lemon wedges."
    ]
  },
  {
    "id": "deepfry-crispy-salt-pepper-tofu",
    "name": "Crispy Deep-Fried Salt & Pepper Tofu",
    "cuisine": "Chinese-Home",
    "summary": "Zi char-style golden crusted tofu cubes with a custardy centre, tossed hot with crisp garlic, spring onion, and five-spice pepper salt.",
    "prepMin": 8,
    "cookMin": 12,
    "tags": [
      "deep-fry",
      "vegetarian",
      "low-carb"
    ],
    "nutrition": {
      "calories": 430,
      "protein": 24,
      "carbs": 22,
      "fat": 26,
      "fiber": 4,
      "highlight": "Deep-fried · Zi char favourite · 24g protein"
    },
    "ingredients": [
      {
        "name": "Firm tofu (tau kwa, cubed)",
        "qty": 360,
        "unit": "g",
        "aisle": "Dairy & Refrigerated"
      },
      {
        "name": "Cornstarch",
        "qty": 3,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Garlic cloves (minced)",
        "qty": 3,
        "unit": "cloves",
        "aisle": "Produce"
      },
      {
        "name": "Spring onions (sliced)",
        "qty": 2,
        "unit": "stalks",
        "aisle": "Produce"
      },
      {
        "name": "Red chilli (sliced, optional)",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Salt & white pepper (or five-spice)",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cooking oil (for frying)",
        "qty": 250,
        "unit": "ml",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Pat tofu cubes thoroughly dry and toss lightly in cornstarch so every face is coated.",
      "Heat cooking oil to 180°C in a small wok or saucepan and deep-fry tofu in batches for 4–5 minutes until puffed and crisp golden.",
      "Drain tofu well on kitchen paper; pour off all but 1 tsp oil and briefly flash-fry garlic, chilli, and spring onions for 20 seconds.",
      "Toss the crispy tofu with the aromatics and salt-and-pepper seasoning and serve immediately."
    ]
  },
  {
    "id": "deepfry-crispy-prawn-paste-wings",
    "name": "Crispy Deep-Fried Har Cheong Gai (Prawn Paste Wings)",
    "cuisine": "Singapore Zi Char",
    "summary": "Iconic Singapore zi char prawn-paste mid-joint wings fried golden and ultra-crunchy — paired with cool cucumber slices for a 30-minute treat.",
    "prepMin": 10,
    "cookMin": 15,
    "tags": [
      "deep-fry",
      "high-protein",
      "low-carb"
    ],
    "nutrition": {
      "calories": 540,
      "protein": 36,
      "carbs": 18,
      "fat": 34,
      "fiber": 2,
      "highlight": "Deep-fried · SG Zi Char classic"
    },
    "ingredients": [
      {
        "name": "Chicken mid-joint wings",
        "qty": 450,
        "unit": "g",
        "aisle": "Meat & Seafood"
      },
      {
        "name": "Fermented prawn paste (har cheong)",
        "qty": 1,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Cornstarch",
        "qty": 3,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Rice flour or plain flour",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Pantry"
      },
      {
        "name": "Sesame oil",
        "qty": 1,
        "unit": "tsp",
        "aisle": "Pantry"
      },
      {
        "name": "Japanese cucumber (sliced)",
        "qty": 1,
        "unit": "whole",
        "aisle": "Produce"
      },
      {
        "name": "Cooking oil (for frying)",
        "qty": 300,
        "unit": "ml",
        "aisle": "Pantry"
      }
    ],
    "steps": [
      "Mix prawn paste, sesame oil, a pinch of sugar, and 1 tbsp water; coat chicken wings well and rest 10 minutes.",
      "Toss wings evenly with cornstarch and flour to form a light craggy batter.",
      "Heat oil to 175°C and deep-fry wings in batches for 7–8 minutes until deeply golden brown and cooked to the bone.",
      "Drain on a wire rack or kitchen paper and serve piping hot with crisp chilled cucumber slices."
    ]
  }
];
