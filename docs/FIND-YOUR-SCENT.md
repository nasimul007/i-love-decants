# Find Your Scent: developer note

Branch `claude/find-your-scent`, 12 December 2026. The feature is a short quiz that picks perfumes for a visitor. It is live at `/find-your-scent` on the branch. It reads only data the admin already manages, so it needs **no database change, no new API and no migration** to work. This note explains how it works today and what the backend can add later.

## What the visitor sees

One question per screen, then the best matches:

| # | Question | Answers | Product field it uses | Effect |
|---|---|---|---|---|
| 1 | Who is it for? | Her / Him / Doesn’t matter | `audience` (Men, Women, Unisex) | Removes perfumes made for the other side. Unisex and blank always stay. Step is hidden while no perfume has an audience set. |
| 2 | Which smells do you like? (up to 2) | every family the admin hasn’t hidden (Fresh, Floral, Amber, Woody, Fruity) | `family` (admin categories) | +3 points |
| 3 | Any notes you love? (up to 3) | 16 notes from the catalogue | `keyNotes` + `top`/`heart`/`base` | +2 points per note |
| 4 | Anything you don’t like? (up to 3) | same 16 notes | same | Removes perfumes that contain the note |
| 5 | Which weather? | Hot / Cool / All year | `family` name | +1 when the family name fits (fresh, citrus, floral, fruity… for hot; amber, woody, oud, spicy, vanilla… for cool) |
| 6 | How long should it last? | A few hours / Most of the day / All day and night | `lasting` (lower bound: under 6 h, 6 to 9 h, 10 h or more) | +1. Step is hidden while no perfume has wear time set. |
| 7 | Already love one of ours? | dropdown of all perfumes | `family` + notes | +3 same family, +1 per shared note; the chosen perfume itself is never shown |
| 8 | Budget for the smallest decant | Up to ৳300 / ৳600 / ৳1000 / Any | cheapest active size (`priceFrom`) | Removes perfumes above the budget |

The results show 4 perfumes at a time, sorted by points; ties go to featured perfumes, then the cheaper one. Each card has a “Matches: …” line explaining why it was picked. **Show different ones** shows the next 4, and there are also **Start again** and **Browse all perfumes** buttons. If the hard limits (audience, notes to avoid, budget) remove every perfume, the page shows the closest perfumes and says so instead of an empty page.

Entry points:
- **Desktop:** a “Find Your Scent” button beside the search box. To make room, the search box starts at 170px wide (it still widens when clicked, and the button hides while it does), and the **Contact** link left the desktop menu. Contact is still one click away through the round chat button, which now also lists **Call or SMS** (phone dialer) and **All contact options** (opens `/contact`), and through the footer.
- **Phones and tablets:** the menu has both Find Your Scent and Contact; the top-bar button is hidden.
- **Everywhere:** a button next to the scent count on the products page, a footer link (“Explore”), and the sitemap.

## Files

| File | What it does |
|---|---|
| `lib/finder.ts` | All matching logic. Pure functions with no React or database code: `findScents(products, answers)`, `commonNotes(products)`, `notesOf(product)`, `NO_ANSWERS` |
| `lib/finder.check.ts` | Self-check. Run `npx tsx lib/finder.check.ts`; it prints `finder ok` |
| `components/finder/ScentFinder.tsx` | The quiz screen (client component). Gets products and categories from `useCatalog()`, the same source as the shop |
| `app/(shop)/find-your-scent/page.tsx` | The page, its title and description |
| `components/layout/Header.tsx` | Desktop button (`.finder-btn`); Find Your Scent and Contact menu items are `phoneOnly` (shown only in the phone menu) |
| `components/layout/ChatWidget.tsx` | Chat panel gains “Call or SMS” and “All contact options”; internal links open in the same tab and close the panel |
| `components/products/ProductsView.tsx`, `components/layout/Footer.tsx`, `app/sitemap.ts` | Links |
| `app/globals.css` | “Find Your Scent” block at the end (reuses the existing `filter-chip`, `btn` and `product-grid` styles) |
| `lib/i18n/bn.ts` | Bangla text for every new line |

## Woods renamed to Woody

The family is now called **Woody** everywhere. Migration `20261212170000_woody_family` renames the category in place (same id, hidden flag and order), moves its perfumes, and moves any sale on it (`family:woods` → `family:woody`). It runs automatically on the next deploy (`prisma migrate deploy`). Code defaults (`lib/config.ts FAMILIES`, the built-in catalogue, the admin hint and the Bangla text “উডি”) say Woody too. Old orders keep the text they were placed with.

## Admin ↔ storefront

The quiz reads the live catalogue, so everything the admin changes in **Perfumes & prices** shows up at once: names, families, audience, wear time, key notes, the notes pyramid, prices, hidden perfumes and hidden categories. Tested: setting audience, wear time and key notes in the admin changed the questions and the picks straight away.

How good the picks are depends on how much product data is filled in. **Audience, Lasting and Key notes should be set for every perfume.** Blank fields never exclude a perfume; they just earn no points.

## Backend work (optional, in order of value)

Nothing below is needed for launch. These are the next steps if the shop wants more from the quiz.

1. **Save answers for insight.** Add a `FinderRun` table (`id`, `createdAt`, `answers Json`, `resultIds Int[]`, `clickedId Int?`) and a public `POST /api/finder-runs`. Rate-limit it like `/api/orders` (`rateLimit` in `lib/server/http.ts`) and validate it with zod. Store no personal data. An admin tab could then show the most-picked families and notes, and which notes people avoid.
2. **More accurate weather and occasion.** Weather is guessed from the family name today. Add `seasons String[] @default([])` (hot, cool) and optionally `occasions String[]` (office, dates, parties, Eid/family, outdoor) to `Product`, with checkboxes in the product editor and allowed values in `lib/config.ts` like `AUDIENCES`. Then in `findScents` replace the `HOT`/`COOL` test with `p.seasons.includes(a.weather)` and add an occasion question. The reference site asks about occasion; we left it out because no field holds that data yet.
3. **Admin-editable budget steps.** The ৳300/600/1000 steps are fixed in `ScentFinder.tsx`. To let staff change them, add a one-row settings table (like `FullBottleSetting`), an admin route guarded by `requireStaff("products")`, and send the steps with the catalogue.
4. **Server-side scoring (only if the catalogue grows past a few hundred perfumes).** `findScents` has no browser code, so a `POST /api/finder` route can import it unchanged, run it on `loadCatalog()` and return product ids. Until then client-side is faster (no extra request) and the catalogue is already loaded.

## Testing

- `npx tsx lib/finder.check.ts`: matching rules (family first, notes to avoid removed, budget, closest fallback, “similar to” excludes itself, audience, wear time, key notes ranked first).
- An end-to-end browser run (32 checks) on a fresh local database covered:
  - admin edits flowing into the quiz;
  - all 8 steps, Back keeping answers, the 2- and 3-pick limits;
  - picks and reasons, pick → product page;
  - the fallback;
  - keyboard use, focus moving to each new question;
  - phone menu, Bangla, night mode;
  - a separate top-bar run (92 checks): the header fits at 1025 to 1920px in both languages and themes, also with the search box clicked; Contact is hidden on desktop and kept in the phone menu; the chat panel has 5 options, works in Bangla, and fits down to 320×568;
  - no sideways scroll, cards lining up, no console errors.
- The existing layout and launch-checklist suites still pass. The round-2 suite flags one problem this change did not cause: the small grey line “Lasting is a general guide…” on product pages has low contrast (2.78:1, needs 4.5:1). It only appears once a perfume has wear time set.
