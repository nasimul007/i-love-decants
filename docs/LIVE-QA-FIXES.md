# Live QA fixes (24 Dec 2026)

Fixes for the problems found while testing https://ilovedecants.com on 23 Dec 2026. The numbers match the reports: F1–F4 and N1–N6 are from the feature test, #1–#13 from the first QA report.

There are no database migrations, new packages or new required settings.

## Read this before deploying

1. **The live site has code that is not on GitHub.** It shows an "Out of stock" label on sizes that have run out (`size-option-out`). No GitHub branch contains it. Deploying `main` now would remove that feature from the live site. Push the deployed code to GitHub and merge it first.
2. **ilovedecants.com does not appear to be served by Vercel.** Its responses have no Vercel headers, and its build files differ from those on `i-love-decants.vercel.app`. The two addresses run separate copies and show the same products. Confirm where the domain is hosted, because deploying to Vercel alone may not update it.

## Fixed

| # | Problem | Fix | File |
|---|---|---|---|
| F1 | The blog address box removed dashes while typing | Dashes stay while typing; a dash at either end is removed on save | `components/admin/ContentPanel.tsx` |
| F2 | The Oils tab was blank when no oils were on sale | A short message, in English and Bangla. Gift Sets has one too | `components/products/ProductsView.tsx` |
| F3 | The empty bag said "Add any size from when you are ready" | Until the sizes load, it says "Add a perfume when you are ready." | `components/layout/CartDrawer.tsx` |
| F4 | Gift descriptions stayed in English in Bangla mode | The three standard descriptions are translated | `ProductsView.tsx`, `lib/i18n/bn.ts` |
| N1 | Disable and Hide did the same thing | One button, Hide / Show. Show also brings back products that were switched off with Disable | `components/admin/Panels.tsx` |
| N2 | "Sizes on sale" counted hidden and archived perfumes | Prices and counts use live perfumes only | `components/admin/Panels.tsx` |
| N4 | The language button needed two clicks while search was open | One click works (cause below) | `components/layout/Header.tsx` |
| N5 | The help text didn't say how `{{sprays}}` works | It now says to put it on its own line, with an empty line before and after | `ContentPanel.tsx` |
| #3 | Google saw the vercel.app copy as a second shop | On Vercel, canonical links and the sitemap name ilovedecants.com unless `NEXT_PUBLIC_SITE_URL` says otherwise | `lib/config.ts` |
| #4 | The sign-in limit could be avoided with a made-up address | The visitor's address comes from a header they can't set (details below) | `lib/server/http.ts` |
| #5 | Blog posts without a cover had no share picture; the home page had no business details for Google | The shop's share picture is the fallback; Organization and WebSite data added | `app/(shop)/blog/[slug]/page.tsx`, `app/(shop)/page.tsx` |
| #6 | No HSTS header; `X-Powered-By` was sent | HSTS added for one year (this domain only, not subdomains); `X-Powered-By` removed | `next.config.mjs` |
| #9 | Escape didn't close the phone menu | It does now | `Header.tsx` |
| #12 | Product pages skipped from H1 to H3 | "Reviews" is an H2 and looks the same | `components/reviews/ProductReviews.tsx`, `app/globals.css` |
| #13 | Product titles were cut off on Google | The size range is out of the title. Quiet Bloom went from 72 to 57 characters | `app/(shop)/products/[slug]/page.tsx`, `bn.ts` |
| – | The "Lasting is a general guide" note was too faint | Uses the darker muted text colour | `app/globals.css` |

### N4: the real cause

The test report suggested closing the list on `pointerdown`. That would not have fixed it. Pressing the button took focus away from the search box, the header changed size, and the button moved before the click landed. Header buttons no longer take focus from the search box when pressed with the mouse. Keyboard use is unchanged.

### #4: how the visitor's address is chosen

- **On Vercel:** the first `X-Forwarded-For` value, because Vercel overwrites that header.
- **Anywhere else:** Cloudflare's `CF-Connecting-IP`, or the last `X-Forwarded-For` value if that is missing.

Two limits remain:
- Counts are kept in each server's memory. With more than one server, or on Vercel, use a shared store such as Redis.
- If the server can be reached without going through Cloudflare, `CF-Connecting-IP` can be faked. Allow only Cloudflare's addresses at the server's firewall.

## Not changed, and why

- **N3, finder choices with no live perfumes (Woody):** left in, because the owner asked for every family to be listed. Switching Soft Oud on fixes it.
- **#8, product page speed:** no code change. On a simulated slow phone, the product page took about 2.4 s locally, much like other pages. The live 3.3 s was a first visit, so server start-up is the likely cause. Measure again after deploying.
- **#10, slideshow dots:** the report was wrong. The dots already have an invisible 31 px tap area.
- **#11, faint "Out of stock" label at night:** that code is not on GitHub. Fix it in the deployed copy. Update: built on 27 December, see `HANDOVER-FIXES.md`.

## Still to do outside the code

| Who | What |
|---|---|
| Owner | #1: add the real products and photos, and switch oils on |
| Owner | N6: delete the leftover test products and the test customer from the live admin |
| Owner | #5: upload a cover photo for each blog post |
| Developer | #2: the "Out of stock" labels are now on GitHub (`HANDOVER-FIXES.md`); add any other code that exists only on the server |
| Developer | #3: decide whether vercel.app should redirect to ilovedecants.com |
| Developer | #4: add Cloudflare rate-limit rules for sign-in and orders |
| Developer | #6: set the minimum TLS version to 1.2 in Cloudflare |
| Developer | #7: visitor statistics. The script works on vercel.app but returns 404 on ilovedecants.com, because Vercel Analytics needs the site to be served by Vercel. Either serve the domain from Vercel or use another tool |

## Tests

Run on a local production build with a test database:

- 23 browser and server checks passed, covering every row in the Fixed table except N5 and the faint note (text and colour changes). For #3, only the address setting was checked, not a Vercel build.
- The language button was also checked with search open at 1366 and 1024 px.
- `npx tsx lib/server/http.check.ts` is new and covers the visitor address and the limit. The finder and sales self-checks also pass.
- Not tested: the live site, Safari and Firefox.
