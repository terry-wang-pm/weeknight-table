# Weeknight Table — Telegram Mini App & Live Recipe Suggester

Nutritious, simple-ingredient weeknight dinners (all ≤ 45 minutes total prep + cook time) with:
- **Live Real Online Recipe Scraping (Zero API Keys Required):** Automatically scrapes real ≤ 45-minute recipes via open food-blog RSS feeds + **Schema.org JSON-LD** (`@type: "Recipe"`), topped up by **TheMealDB** live API — plus a **Paste Any Recipe URL** scraper.
- **Optional Unlimited AI Synthesis (`GEMINI_API_KEY`):** Generates endless custom ≤ 45m dinners and strict **100% Pantry-Only** recipes from whatever arbitrary items are in your home pantry.
- **Saveable, Moveable & Adjustable My Home Pantry:** Starts empty (no defaults); once saved, your list becomes your permanent default view across devices (`localStorage` + `Telegram.WebApp.CloudStorage`).
- **On Your Way Home Grocery List:** Aisle-grouped, deduplicated pickup list excluding everything stocked in your saved pantry, with 1-tap Telegram chat sharing.

---

## Deploy Live in 2 Minutes (Vercel Free Tier — Works Without Any API Key)

1. Push `/home/antigravity/weeknight-table` to a GitHub repository.
2. Import the repository into **Vercel** (free tier) and click **Deploy**.
   - Vercel automatically serves the static Mini App **and** runs `/api/suggest` (`api/suggest.js`), immediately enabling **live real web recipe scraping + URL importing** with zero API keys.
3. *(Optional)* Add `GEMINI_API_KEY` in Vercel **Project Settings → Environment Variables** to unlock unlimited AI dish generation & strict Pantry-Only synthesis.

*(Alternative: host static files on GitHub Pages and deploy `worker/index.js` on Cloudflare Workers, then paste the Worker URL into **Live Sources & Import ⚙**.)*

---

## Connect to Telegram (`@BotFather`)
1. Message **`@BotFather`** → `/newbot` → pick a name and username (e.g., `weeknight_table_bot`).
2. Send `/setmenubutton` → select your bot → paste your deployed HTTPS URL → label it **`Dinners`**.
3. *(Optional direct link)* Send `/newapp` to get a shareable `https://t.me/your_bot/app` link.
