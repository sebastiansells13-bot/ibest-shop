# Reference repos

Public repos from [aindaco1](https://github.com/aindaco1?tab=repositories) worth reading
when a client request goes beyond what this template covers. They are references, not
starting points: new client sites still start from this template.

Last reviewed: 2026-12-05.

## Static sites like ours

| Repo | Stack | Look here for |
|---|---|---|
| [fronteras-website](https://github.com/aindaco1/fronteras-website) | Eleventy 3 + Nunjucks + Pages CMS | The original this template is based on, and the model for its media pipeline, Cloudflare cache rules, post-deploy check, pinned actions and Dependabot setup. Not adopted here: its `dust-wave-platform` submodule, Jev text evaluation, and container-pinned screenshot baselines |
| [body-and-blood-landing](https://github.com/aindaco1/body-and-blood-landing) | Jekyll + GitHub Pages | Smallest complete example: one data file owns all copy, `scripts/check-publish.js` (allowed-files list, CSS/JS size budgets, no stray embeds), `tests/e2e/site.spec.js` (axe WCAG 2.2 AA, no horizontal overflow from 320px to 1920px, reduced motion). Docs split into ARCHITECTURE / EDITING / DESIGN / OPERATIONS |
| [zema-landing](https://github.com/aindaco1/zema-landing) | Jekyll + Pages CMS | Venue landing page. Formspree contact form with `_gotcha` honeypot and a no-JavaScript POST fallback; `.pages.yml` with commit message templates, `rename: safe` media and an image focal-point component; `docs/AGENT_PLAYBOOK.md` (a "request type → file → required check" routing table) |
| [nob-hill-chile-drop](https://github.com/aindaco1/nob-hill-chile-drop) | Jekyll + Cloudflare Worker + D1 + Resend | Static site plus one small backend (event sign-ups, organizer desk). The pattern to use when a client needs a form that stores data, without moving to a full commerce stack |
| [restaurant-locations](https://github.com/aindaco1/restaurant-locations) | Jekyll + Alpine.js + Python | Data pulled on a schedule by GitHub Actions and published as a static, filterable site |
| [paper-marketing](https://github.com/aindaco1/paper-marketing) | Jekyll + Just the Docs | Bilingual (English/Spanish) marketing site sharing one set of templates; `_data/` files own every download link and all copy; one `scripts/verify.sh` runs the same link, metadata and asset-budget checks locally and in CI. [pool-marketing-docs](https://github.com/aindaco1/pool-marketing-docs) and [ascii-vj-remix-marketing](https://github.com/aindaco1/ascii-vj-remix-marketing) follow the same pattern |

## When a client needs more than a brochure site

| Need | Repo | Notes |
|---|---|---|
| Selling products, tickets, RSVPs, downloads | [store](https://github.com/aindaco1/store) (MIT) | Jekyll storefront + Cloudflare Worker for pricing, inventory, Stripe, orders, Resend email. Replaced the older Snipcart-based [dust-wave-shop](https://github.com/aindaco1/dust-wave-shop) |
| Crowdfunding / pre-orders | [pool](https://github.com/aindaco1/pool) (MIT) | All-or-nothing campaigns; cards saved now, charged only if funded |
| Appointment booking | [scheduler](https://github.com/aindaco1/scheduler) (MIT) | Self-hosted, one-person booking page on Cloudflare with Google/iCloud calendars, Meet/Zoom, Resend reminders, optional Spanish |
| Client edits rich pages (essays, project galleries, bios) beyond what Pages CMS fields handle | [rhiannon-portfolio](https://github.com/aindaco1/rhiannon-portfolio) | Static Jekyll site plus a hosted browser editor (Cloudflare Worker, D1 email-link sessions, Resend, a GitHub App). Note its warning: in a public repo, draft saves are visible in Git history before they're published |
| Events listings a client manages, in two languages | [dust-wave-microcinema](https://github.com/aindaco1/dust-wave-microcinema) | Bilingual event pages, automatic archive, admin for publishing and cancelling events, calendar downloads; ticket and RSVP buttons link out rather than selling on-site |
| Shared code across many sites | [dust-wave-platform](https://github.com/aindaco1/dust-wave-platform) (MIT) | Pinned as a git submodule by each site. Packages added only once two consumers share a tested duplicate: `site-shell`, `build-core` (minification), `test-core` (mobile overflow assertions), `design-core` (Sass components), `worker-core`, `tax-core`, `shipping-core` |
| Shared Jekyll files across sites | [dust-wave-jekyll-template](https://github.com/aindaco1/dust-wave-jekyll-template) | A versioned source-upgrade template (not a runtime package): a file is added only once it's byte-identical and characterized in every consumer. The Jekyll-side counterpart to `dust-wave-platform` |
| Repo health across all client repos | [github-repo-scan](https://github.com/aindaco1/github-repo-scan) | Weekly email report over every repo via a read-only GitHub App on Cloudflare |

## Design and agent tooling

| Repo | Look here for |
|---|---|
| [agents](https://github.com/aindaco1/agents) | A roster of specialist agent personas and portable procedures. For design work: `dustwave-design-references` (searching a library of visual precedents), `open-design-studio` (prototypes and design systems) and `interface-interaction-review`. The `web-application-builder` procedure covers the store/pool-style stacks above |

## Doc conventions they share

- `README.md`, `AGENTS.md`, `CONTRIBUTING.md` at the root as entry points; longer guides
  in a docs folder with uppercase names (`DEVELOPMENT.md`, `OPERATIONS.md`). This
  template follows the same layout with `documentation/`.
- `AGENTS.md` lists the site's non-negotiables (what must never be published, which
  data file owns which copy) and tells agents which guide to read for which change.
- Behavior and its guide change in the same commit.
- "A successful push does not mean the live site changed": check the workflow run and
  the live page before calling a change shipped.
