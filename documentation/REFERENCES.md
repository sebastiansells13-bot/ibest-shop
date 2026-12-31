# Reference repos

Public repos from [aindaco1](https://github.com/aindaco1?tab=repositories) worth reading
when a client request goes beyond what this template covers. They are references, not
starting points: new client sites still start from this template.

Last reviewed: 2026-12-31 (all 52 public repos).

**Check the license before copying code.** "MIT" below means the repo has an MIT license
file: keep its copyright notice with anything you copy. "No license" means the repo has no
license file, so read it for ideas and ask the owner before reusing its code.

## Static sites like ours

| Repo | Stack | Look here for |
|---|---|---|
| [fronteras-website](https://github.com/aindaco1/fronteras-website) | Eleventy 3 + Nunjucks + its own dashboard (no license) | The original this template is based on, and the model for its media pipeline, Cloudflare cache rules, post-deploy check, pinned actions and Dependabot setup. On 2026-12-26 it retired Pages CMS for a protected dashboard with drafts, previews and email sign-in (`workers/forms/`, `documentation/CMS-GUIDE.md`); this template still uses Pages CMS. Not adopted here: its `dust-wave-platform` submodule, Jev text evaluation, and container-pinned screenshot baselines |
| [body-and-blood-landing](https://github.com/aindaco1/body-and-blood-landing) | Jekyll + GitHub Pages (no license) | Smallest complete example: one data file owns all copy, `scripts/check-publish.js` (allowed-files list, CSS/JS size budgets, no stray embeds), `tests/e2e/site.spec.js` (axe WCAG 2.2 AA, no horizontal overflow from 320px to 1920px, reduced motion). Docs split into ARCHITECTURE / EDITING / DESIGN / OPERATIONS |
| [zema-landing](https://github.com/aindaco1/zema-landing) | Jekyll + its own dashboard (MIT) | Venue landing page. In December 2026 it replaced Pages CMS with a protected dashboard: venue inquiries, branded notification emails, drafts and reviewed publishing (`_admin/`). The model to read when a client outgrows Formspree; it needs Cloudflare, Resend and the `dust-wave-platform` submodule. The older Formspree and `.pages.yml` setup is in its git history. `docs/AGENT_PLAYBOOK.md` (a "request type → file → required check" routing table) |
| [nob-hill-chile-drop](https://github.com/aindaco1/nob-hill-chile-drop) | Jekyll + Cloudflare Worker + D1 + Resend (MIT) | Static site plus one small backend: event sign-ups, a random drawing with a waitlist (`api/src/drawing.js`), QR check-in at the door and an organizer desk. The pattern to use when a client needs a form that stores data, without moving to a full commerce stack |
| [restaurant-locations](https://github.com/aindaco1/restaurant-locations) | Jekyll + Alpine.js + Python (MIT) | Data pulled on a schedule by GitHub Actions and published as a static, filterable site |
| [paper-marketing](https://github.com/aindaco1/paper-marketing) | Jekyll + Just the Docs (MIT) | Bilingual (English/Spanish) marketing site sharing one set of templates; `_data/` files own every download link and all copy; one `scripts/verify.sh` runs the same link, metadata and asset-budget checks locally and in CI. [pool-marketing-docs](https://github.com/aindaco1/pool-marketing-docs) and [ascii-vj-remix-marketing](https://github.com/aindaco1/ascii-vj-remix-marketing) follow the same pattern |

## When a client needs more than a brochure site

| Need | Repo | Notes |
|---|---|---|
| Selling products, tickets, RSVPs, downloads | [store](https://github.com/aindaco1/store) (MIT) | Jekyll storefront + Cloudflare Worker for pricing, inventory, Stripe, orders, Resend email. For one-of-a-kind stock, see how it holds items so two buyers can't take the same one (`worker/src/tier-inventory-do.js`, `docs/CHECKOUT_HOLDS.md`). Replaced the older Snipcart-based [dust-wave-shop](https://github.com/aindaco1/dust-wave-shop) |
| A themed shop for one-of-a-kind items | [burners](https://github.com/aindaco1/burners) (MIT) | Sports card shop built on `store`: card binder with filters, share panel, poster and Story downloads. Still a preview with sample data, so checkout is off |
| Crowdfunding / pre-orders | [pool](https://github.com/aindaco1/pool) (MIT) | All-or-nothing campaigns; cards saved now, charged only if funded |
| Appointment booking | [scheduler](https://github.com/aindaco1/scheduler) (MIT) | Self-hosted, one-person booking page on Cloudflare with Google/iCloud calendars, Meet/Zoom, Resend reminders, optional Spanish |
| Setting up a booking page or store in a client's own accounts | [dust-wave-installer](https://github.com/aindaco1/dust-wave-installer) (no license) | Desktop app that creates the repo, connects GitHub and Cloudflare, and deploys `scheduler`, `store`, `pool` or a portfolio. Its Windows build is unsigned |
| Client edits rich pages (essays, project galleries, bios) beyond what Pages CMS fields handle | [rhiannon-portfolio](https://github.com/aindaco1/rhiannon-portfolio) (no license) | Static Jekyll site plus a hosted browser editor (Cloudflare Worker, D1 email-link sessions, Resend, a GitHub App). Note its warning: in a public repo, draft saves are visible in Git history before they're published |
| Events listings a client manages, in two languages | [dust-wave-microcinema](https://github.com/aindaco1/dust-wave-microcinema) (no license) | Bilingual event pages, automatic archive, admin for publishing and cancelling events, calendar downloads; ticket and RSVP buttons link out rather than selling on-site |
| Shared code across many sites | [dust-wave-platform](https://github.com/aindaco1/dust-wave-platform) (MIT) | Pinned as a git submodule by each site. Packages added only once two consumers share a tested duplicate: `site-shell`, `build-core` (minification), `test-core` (mobile overflow assertions), `design-core` (Sass components), `worker-core`, `tax-core` (New Mexico GRT lookup; confirm rates before charging them), `shipping-core` (USPS quotes) |
| Share button with Instagram images | `site-shell` in [dust-wave-platform](https://github.com/aindaco1/dust-wave-platform/tree/main/packages/site-shell) (MIT) | Share menu plus Story and Post images drawn in the browser, English and Spanish. Runs under this template's security policy. Copy the four `share-*` files and keep the Font Awesome credit |
| Shared Jekyll files across sites | [dust-wave-jekyll-template](https://github.com/aindaco1/dust-wave-jekyll-template) | A versioned source-upgrade template (not a runtime package): a file is added only once it's byte-identical and characterized in every consumer. The Jekyll-side counterpart to `dust-wave-platform` |
| Repo health across all client repos | [github-repo-scan](https://github.com/aindaco1/github-repo-scan) (no license) | Weekly email report over every repo via a read-only GitHub App on Cloudflare |

## Scheduled jobs

| Repo | Look here for |
|---|---|
| [dust-wave-opportunity-radar](https://github.com/aindaco1/dust-wave-opportunity-radar) (no license) | A search-and-digest job that runs in the cloud on a schedule: collects from email and web pages, removes duplicates, retries failures and emails one digest. The pattern for a job that shouldn't depend on a computer being awake |
| [rss-feed-digest](https://github.com/aindaco1/rss-feed-digest) (MIT) | A smaller version of the same idea: a daily email digest from GitHub Actions |

## Design and agent tooling

| Repo | Look here for |
|---|---|
| [agents](https://github.com/aindaco1/agents) (no license) | A roster of specialist agent personas and portable procedures. For design work: `dustwave-design-references` (searching a library of visual precedents), `open-design-studio` (prototypes and design systems) and `interface-interaction-review`. For marketing: `competitor-ad-review`, `search-performance-review` and `customer-feedback-audit`. The `web-application-builder` procedure covers the store/pool-style stacks above |

## Doc conventions they share

- `README.md`, `AGENTS.md`, `CONTRIBUTING.md` at the root as entry points; longer guides
  in a docs folder with uppercase names (`DEVELOPMENT.md`, `OPERATIONS.md`). This
  template follows the same layout with `documentation/`.
- `AGENTS.md` lists the site's non-negotiables (what must never be published, which
  data file owns which copy) and tells agents which guide to read for which change.
- Behavior and its guide change in the same commit.
- "A successful push does not mean the live site changed": check the workflow run and
  the live page before calling a change shipped.
