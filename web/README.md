# nour-store-sample

SAMPLE / DEMO e-commerce storefront (EN/AR, RTL, light/dark). All data is fictional. Not a real shop.

This is a static, browser-only build. There is no server and no database.

## Run

```
npm install
npm run dev        # http://localhost:5173/nour-store-sample/
npm run build      # static output in dist/
```

Vite base: `/nour-store-sample/`. Routing is hash-based (`#/shop`), so it works on GitHub Pages with no 404 fallback.
Deploy: publish `dist/` (a GitHub Pages workflow is in `.github/workflows/deploy.yml`).

## Demo mode: what works and what does not

Works (all inside your browser, saved in localStorage): catalog, search, filters, sorting, product pages, cart, coupons, checkout with a fake test card (4242 4242 4242 4242 succeeds, 4000 0000 0000 0002 simulates a decline), order confirmation, order tracking by number and email, demo admin (products, orders, coupons CRUD).

Not functional: real payments, real orders or deliveries, emails or SMS, accounts, a shared database (each visitor sees only their own changes; clear site data to reset), real admin security.

Demo admin login (fake, shown on the login page): admin@nour.demo / demo1234

## Pages (hash routes)

/ , /shop , /product/:slug , /cart , /checkout , /confirm/:id , /track , /credits , /admin , /admin/dashboard , /admin/products , /admin/orders , /admin/coupons

## Data and images

Seed data: `src/data/seed.json` (fictional products, customers and orders). Browser backend: `src/lib/mockServer.ts`.
Photos are openly licensed and credited on the /credits page (`public/credits.json`). Brand wordmark tiles are original artwork. No identifiable people.
