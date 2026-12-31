# AGENTS.md

Instructions for AI coding assistants (Claude Code, Copilot, etc.) working in this repo.
This file describes **this specific client site**, cloned from `client-site-starter`.
Keep it up to date as the site diverges from the template.

## Before you change anything

1. Read this file completely, then the guide for the area you're changing:
   - [DEVELOPMENT.md](documentation/DEVELOPMENT.md) for architecture, build, media and deploy
   - [TESTING.md](documentation/TESTING.md) for the checks and how to extend them
   - [CMS-GUIDE.md](documentation/CMS-GUIDE.md) when changing content or CMS fields
     (the schema is `.pages.yml`)
   - [DESIGN.md](documentation/DESIGN.md) when changing colors, fonts, imagery, or layout
   - [CONTRIBUTING.md](CONTRIBUTING.md) for branches, PRs and documentation placement
2. Check `git status` and leave unrelated work alone.
3. A visual or copy request doesn't authorize a new framework, backend, analytics
   service, or history rewrite. Ask first.

## Site-specific rules

<!-- Replace with this client's non-negotiables: content that must never be
published, which data file owns which copy, wording that must stay verbatim. -->

**Client:** iBest Shop, buys, sells and trades electronics, tools and more at
418 Baltimore Pike, Springfield, PA 19064. Sources: [Instagram](https://www.instagram.com/ibestshopinc/),
[Facebook](https://www.facebook.com/people/IBest-Shop-inc/100063765557169/) and the Google
listing, read December 2026.

**Confirmed in December 2026:** the site may use the Facebook photos, sellers need ID, the shop
takes trade-ins, Christmas 2026 hours are 3 PM to 10 PM, and New Year's Day has regular hours.
Everything else is still unconfirmed.

- `src/_data/business.json` owns the name, contact details, weekly hours and holidays.
  The open/closed sign (`src/_includes/js/site.js`), the hours tables and the search data
  (`storeSchema` in `eleventy.config.cjs`) all read it. Days a store is closed have blank times.
- `src/_data/metadata.json` owns the default description and `origin`, the address canonical
  links, the sitemap and social tags are built from. The site is served from
  `https://ibestshopbuyandsell.com/` (`CNAME`, so the build uses no path prefix), with DNS at
  Cloudflare pointing straight at GitHub Pages (DNS only, not proxied).
- **Don't use the word "pawn" or mention loans.** Describe it as a buy, sell and trade shop.
- Don't say it buys jewelry or precious metals until the owner confirms the
  [county licence](https://delcopa.gov/sheriff/metals).
- **Don't publish without the owner's confirmation:** a warranty, or "we pay top dollar".
  Buying terms confirmed in December 2026 are in `src/_data/shop.json`: customers can test items in the
  store, a 25% deposit holds one for 24 hours, and returns are 7 days. Don't add conditions to them. Prices are allowed only on items for sale, copied from the item's current
  Marketplace listing.
- **Items for sale** (`src/_data/arrivals.json`) mirror the shop's
  [Marketplace profile](https://www.facebook.com/marketplace/profile/100000585160035/):
  the eight newest available listings overall (Just In), plus the eight newest in each category that
  has a page. Oldest first in the file; `category` is the `slug` in `categories.json`. `listing` holds the item's Marketplace address; items without one were added
  by hand in the CMS, so don't remove them. `photos` holds the listing's other photos for the
  pop-up; leave out screenshots of other websites and photos where a person can be recognized or a serial
  number or IMEI can be read.
- **Category pages** (`src/category.njk`, `src/_data/categoryPages.cjs`) are built for every category in
  `categories.json` with a `slug` and a `page.heading`. Add one only when at least six available
  listings fit it. Keep an existing page when its stock drops, so its address doesn't break. A new
  category needs its slug in the item `category` options in `.pages.yml`.
- **Shared item links** (`/shop/<slug>/#item-…`) use the main photo's file name, so don't rename
  an item's `image` while it's for sale.
- **Get image button** (item pop-up): draws an Instagram Story or Post image in the browser with the item's
  main photo, name and price. The code in `src/_includes/js/vendor/` and `css/_share-bar.scss` is
  vendored unmodified (see `NOTICE.md` there) and loads on the first tap.
- **Don't mention repairs.** They were taken off the site in December 2026, though the roof sign
  in the photos still lists them.
- **Don't mention prepaid phone service.** It was also taken off in December 2026.
- Quote reviews word for word, with the count and month they were checked.
- No third-party scripts, embeds or fonts: production pages carry a Content-Security-Policy
  that blocks them. No inline `<script>` code or `style=` attributes either.
- With very large browser text on a phone (`max-width: 19.99rem`), the call bar is hidden, the page
  header's buttons take over, and the hours table stacks. Its `role` attributes keep it a table for
  screen readers, so leave them in.
- The open sign's script runs every minute but changes the page only when something is different.
  Keep it that way, so it can't interrupt a screen reader.
- Every key in a `src/_data` file that the CMS edits needs a field in `.pages.yml`, or saving
  in the CMS can drop it.
- Photos are the shop's own, from its Facebook page and Marketplace listings, used with permission. Don't add stock photos.

## Where each kind of request goes

| Request | Change | Then check |
|---|---|---|
| Business name, phone, email, address, social links | `src/_data/business.json` | `npm run check` |
| Site title, description, language, web address | `src/_data/metadata.json` | `npm run check` |
| Copy on an existing page | the page's data file or CMS collection; the `.njk` only if the copy isn't client-editable yet | `npm run check`; if it should be client-editable, add it to `.pages.yml` |
| Colors, fonts, spacing | `src/_includes/css/variables.scss` and [DESIGN.md](documentation/DESIGN.md) together | contrast recorded in DESIGN.md; `npm run check`; view phone and desktop widths |
| New page | see "Adding a new page" below | `npm run check` |
| Navigation | `src/_data/navigation.json` | `npm run check` |
| Images | originals in `src/_includes/img/`; markup per "Code style" | `npm run check` (size budgets); don't optimize locally |
| New CMS field or collection | `.pages.yml` and [CMS-GUIDE.md](documentation/CMS-GUIDE.md) | edit it once in Pages CMS on a branch |
| Form, booking, store, sign-ups | stop: triage it with [METHODOLOGY.md](documentation/METHODOLOGY.md#2-triage-into-a-template-tier) and ask first | |
| Build, deploy, caching | [DEVELOPMENT.md](documentation/DEVELOPMENT.md) | `npm run check`; after merge, the live-site verify step |

## Commands

- **Dev**: `npm start` (Sass + Eleventy at http://localhost:8080/)
- **Build**: `npm run build` (production build into `docs/`, then the publish guard)
- **Offline tests**: `npm test` (unit tests for the build scripts; no browser, no network)
- **Browser checks**: `npm run test:browser` (against an existing `docs/` build)
- **Everything**: `npm run check` (offline tests, build, browser checks)
- **CI build**: `npm run build:ci` (GitHub Actions only: media optimization and the
  stricter publish guard)
- **Cleanup**: `npm run clean:artifacts`

## Generated output

- `src/` is the website source; `documentation/` holds maintained guides.
- `dev/` and `docs/` are disposable, ignored build output. Never edit `docs/` to fix
  something; change `src/` and rebuild.
- Keep original media in `src/_includes/img/`. Media is optimized only in GitHub Actions.
- `test-results/`, `playwright-report/` and `.cache/` are generated and ignored.

## Code style

- 2-space indentation, LF line endings, trim trailing whitespace, UTF-8 (per `.editorconfig`)
- Write links as root-relative (`/about/`); the build adds the GitHub Pages path prefix
  when the site has no custom domain.
- Images: `<img src="{{ src }}" alt="…" {% imageSize src %}>` so the browser reserves
  space. Set `sizes` to its width in the layout, so phones get a smaller copy. Add `loading="lazy" decoding="async"` below the fold.
- Don't hardcode content that a non-technical client might want to change — put it in
  `src/_data/` or a Pages CMS collection instead.

## Adding a new page

1. Create `src/<page-name>.njk` with front matter `layout: layouts/page.njk` and exactly
   one `<h1>`
2. Add it to `src/_data/navigation.json` if it belongs in the nav
3. If the client should be able to edit its content, add a matching entry to `.pages.yml`
   and document it in the CMS guide

New pages are picked up by the browser checks automatically through the sitemap.

## Verifying a change

- Code, template, or content changes: `npm run check`, then look at the affected pages in
  `npm start` at phone and desktop widths. Fix failures in `src/`; don't loosen a check
  or raise a budget without saying why in the commit.
- Documentation-only changes: check relative links and run `git diff --check`.
- After a merge to `main`, the deploy job's **Verify the live site serves this build**
  step must pass before reporting the change as shipped.
- Update the relevant guide in the same commit as the behavior it describes.

## What NOT to do

- Don't commit `dev/`, `docs/`, or test output
- Don't add a runtime backend/server — this is a static site by design (see the
  reference repos in [REFERENCES.md](documentation/REFERENCES.md) when a client needs one)
- Don't remove content hashing from CSS or media — it's what makes far-future,
  immutable caching safe
- Don't run `scripts/optimize-media.mjs` locally to "fix" media; it's a CI step
