# Handover fixes (27 December 2026)

| Problem | What changed | Where |
|---|---|---|
| A perfume switched off in **Home page perfumes** still showed on the home page | When no perfume was switched on, the home page showed all of them. That rule is gone: off means off, with one perfume or many. With none on, the "Find your easy reach" row is left out and the top picture links to the shop | `HeroSwitcher.tsx`, `FeaturedRail.tsx`, `app/(shop)/page.tsx` |
| New perfumes would now need switching on by hand | A new perfume starts switched **on** for the home page | `api/admin/inventory/route.ts` |
| The owner could not change their password | **Change password** button at the top of the admin (owner only). It asks for the current password, needs 8 characters or more, allows 5 tries per 15 minutes, and signs the owner out on other devices | `api/admin/password/route.ts`, `Dashboard.tsx` |
| "Out of stock" size labels were on the live site but not on GitHub | A size that no longer fits in the stock left is listed as "Out of stock" and cannot be chosen. It has no price in the API (`soldOut`), so it cannot be ordered either. The label is readable in night mode | `lib/server/catalog.ts`, `ProductDetails.tsx`, `globals.css` |
| Find Your Scent said "Loading…" for ever in an empty shop | It now says there are no perfumes in the shop right now | `ScentFinder.tsx` |
| "Custom Design" renamed | The menu, footer, page and admin panel now say **Engraved Bottles** (খোদাই করা বোতল). The address is still `/custom`, so old links and uploaded photos keep working | Header, Footer, `/custom`, `ContentPanel.tsx`, `bn.ts` |
| Adding a size asked for one price and put it on every perfume at once | **Add a section** no longer has a price box. A new size is sold only for perfumes whose price is set in **Edit** | `Panels.tsx`, `lib/api/admin.ts`, `api/admin/catalog/route.ts`, `lib/server/overrides.ts` |

## Good to know

- After deploying, check **Home page perfumes** once. If every perfume is off, the home page shows none.
- A perfume with no size left in stock is still hidden from the shop, as before.
- There is no "forgot password" for the owner. If it is lost, a developer has to reset it in the database.
- No database migration is needed.

## Tests

24 browser and server checks on a local production build with a test database: password change, home page with one, several and no perfumes, empty shop, out-of-stock sizes, the new name, and Bangla. The four self-check scripts and the build also pass. The new-size change has its own 11 checks (no price box, nothing sold until priced, only the priced perfume sold, old prices kept), all passed. Not tested on the live site.
