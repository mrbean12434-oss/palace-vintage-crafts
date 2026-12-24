# Palace Vintage Crafts — PRD

## Original problem statement
"Build a landing page: https://www.1stdibs.com/ can you make this same website name of Palace Vintage Crafts" (award-level art direction, kinetic hero, marquee, framer-motion + lenis).
Follow-up (2026-12-23): real product catalog with photos, prices and detail pages; saved newsletter signups and offers the owner can review; favourites drawer; live search; be findable on Google for "old furniture / vintage furniture / old doors".

## User choices
- Owner area behind sign-in (Emergent-managed Clerk: email + password, Google). Owner email: nihalll3177@gmail.com (ADMIN_EMAIL, admin on first sign-in). Visitors never need an account.
- Offers require name, email and phone. Catalog starts with editable sample pieces. Several photos per piece. Prices in INR (₹).

## Architecture
- Frontend: React 19, react-router, react-query, Tailwind, framer-motion, lenis, shadcn, @clerk/react.
  - Routes: `/`, `/shop`, `/piece/:slug`, `/admin`, `/sign-in/*`, `/sign-up/*`, 404.
  - `src/lib/api.js`, `src/context/Shop.jsx` (favourites, offer dialog, drawer), `src/hooks/useSeo.js`, `src/pages/*`, `src/components/site/*`, `src/components/admin/*`.
- Backend (FastAPI + MongoDB): `server.py` (wiring, indexes), `catalog.py` (products, offers, subscribers, photos), `authz.py` (roles admin/member, /api/me, /api/users), `clerk_auth.py` (recipe, do not edit), `storage.py` (Emergent object storage), `seed.py` (sample pieces, inserted once).
- Collections: products, offers, subscribers, files, users, meta.
- Tests: `cd /app/backend && python -m pytest tests -q` (17 API tests).

## Implemented
- 2026-12-23 (earlier): landing page (hero, marquee, carousel, daily edit, bento, categories, deals, protection, journal, newsletter, footer).
- 2026-12-23: catalog from database; /shop with category/sale filters and search; piece detail page with gallery; owner area (add/edit/delete pieces, multi-photo upload, featured piece, sale price + end date; Offers, Signups, People tabs); offers and signups saved; favourites drawer; live search dropdown; SEO (head tags, JSON-LD, noscript, robots.txt, llms.txt, per-page titles, noindex on private pages).
- After review: robots.txt lets crawlers load catalog data; other sites can no longer send credentialed requests; saving is blocked while photos upload and mid-upload photo edits are kept.

## Notes
- The 10 starting pieces are SAMPLE content (tagged "Sample" in the owner area, "Sample listing" on their pages).
- Header "Trade" and bag buttons, footer info links, journal cards and currency selector are decorative (no destination yet).

## Added 2026-12-23 (second round)
- Domain palacevintagecrafts.com (SITE_URL / REACT_APP_SITE_URL): canonical + og:url per page, share image `/og-image.jpg` (1200x630), sitemap at `/api/sitemap.xml` (home, shop, categories, every piece) referenced from robots.txt.
- Offer alert email to OFFER_ALERT_EMAIL (nihalll3177@gmail.com) via Emergent managed email (`emailer.py`, `email_guard.py`); sent in the background, status saved on the offer (`alert`: sent / failed / skipped for @example.com test buyers).
- "Doors & Architectural" tile on the home category section (stock photo).

## Added 2026-12-23 (third round)
- Buyer confirmation email after an offer (reply-to palacevintagecrafts@gmail.com; one per buyer address per 10 minutes; status saved as `confirmation`).
- All prices shown in Indian rupees (₹, en-IN grouping); stored numbers unchanged. Footer currency selector removed.
- About us section on home (`/#about`) and footer contact: Junavo Ki Dhani, Basni Phase 1; 9460467734; palacevintagecrafts@gmail.com. Phone and email also in structured data, noscript and llms.txt.

## Added 2026-12-23 (fourth round)
- Sold: owner ticks "Mark as sold"; piece stays listed with a Sold label, leaves the deals section, and offers on it are refused (409).
- WhatsApp enquiry button on every piece page (wa.me/919460467734, message pre-filled with the piece name and link).
- Google map + "Get directions" in About us. Map search assumes the city: "Junavo Ki Dhani, Basni Phase 1, Jodhpur, Rajasthan" (owner to confirm; an exact pin needs the shop's Google Maps link).

## Added 2026-12-23 (fifth round)
- Floating WhatsApp button (bottom-left) on every public page; hidden in the owner area and sign-in.
- "Share this piece" on piece pages: phone share sheet, or WhatsApp with the link on desktop.
- Optional Size, Material and Condition fields per piece (owner form + piece page).

## Pending
- Full address (city, state, PIN) before it goes into structured data. Sample pieces still carry their old numbers as ₹.
- After publishing on palacevintagecrafts.com: enable search-engine crawling in the deployment panel; submit `https://palacevintagecrafts.com/api/sitemap.xml` in Google Search Console.
- Needs owner confirmation before going into metadata: phone, address, opening hours, social links.

## Backlog
- P1: real photos/prices for all pieces; own door photo for the Doors tile
- P2: custom offer amount; currency selector; content pages (returns, privacy, contact); atomic last-owner guard; search index for large catalogs
