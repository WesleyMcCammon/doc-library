# Folio — Angular document library store

Angular 20 (standalone components + signals) storefront for selling digital documents.

## Run
```bash
npm install
npm start        # http://localhost:4200
npm run build    # output in dist/doc-library/browser
```

## Features
- **Home** – rotating promo banners (configurable in Admin), category tiles, featured, new arrivals, and a product strip for each promoted category
- **Catalog & search** – keyword search across title/summary/tags/author/category, category pages, format and max-price filters, sorting, "load more"; all state lives in the URL
- **Document detail** – specs, tags, related documents, add to cart / buy now
- **Cart & checkout** – persisted cart, 10% bundle discount at 3+ items, mock checkout (no payment taken) with order confirmation
- **Admin** (`/#/admin`) – dashboard with orders, document CRUD (live/featured toggles, filters, pagination, live cover preview), category CRUD, home-promotion editor with live preview, ordering and on/off toggles, "Reset demo data"
- **Responsive** – mobile menu, slide-in filter drawer, 2-column grids on phones

## Data
100 mock documents across 10 categories are generated deterministically in `src/app/core/seed-data.ts`.
All changes persist to `localStorage` through `CatalogService` / `CartService` — replace the `load`/`save`
calls there with `HttpClient` calls to back the app with a real API.

## Before production
- Add authentication + a route guard on `/admin` (currently open)
- Replace the mock `placeOrder()` with a payment provider (e.g. Stripe Checkout) and real file delivery
- Remove `withHashLocation()` in `app.config.ts` if your host supports SPA rewrites
