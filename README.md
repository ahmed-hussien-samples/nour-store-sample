# nour-store-sample (sample project)

A sample e-commerce store by Ahmed Hussien (Cairo). All data is fictional demo data. Not a real shop, nothing is for sale, test-mode checkout only.

- `web/`: React + Vite + TypeScript + Tailwind + shadcn/ui-style components, English and Arabic (RTL), light and dark. Deployed on GitHub Pages.
- `api/`: Hono on Cloudflare Workers with Neon Postgres: catalog and search, coupons, checkout with stock check (test card 4242 4242 4242 4242, 4000 0000 0000 0002 simulates a decline), order tracking, and an admin area (orders, products, coupons, stats).

Each browser gets its own private demo workspace, seeded on first visit. Admin login is on the Admin page: admin@nour.demo / demo1234.

Live: https://ahmed-hussien-samples.github.io/nour-store-sample/

Run: `cd web && npm i && VITE_API_URL=<api url> npm run dev`. API secrets: DATABASE_URL, ADMIN_KEY, SESSION_SECRET.

- vitamin-c-serum: "Dropper bottle, blank retro label" by Unknown, CC0, https://www.rawpixel.com/image/11515770/dropper-bottle-blank-retro-label

- clay-mask: "Lush Colour Supplement" by Mervi Emilia, BY, https://www.flickr.com/photos/14394039@N00/6946377061
