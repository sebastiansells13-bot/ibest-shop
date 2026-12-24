# Design direction

The visual decisions for this site and the reasons behind them. Fill this in during
setup, from the brand section of the [intake worksheet](INTAKE-WORKSHEET.md), before
theming `src/_includes/css/variables.scss`. Update it in the same commit as any token
change.

The starter's own values are shown as examples; replace every one.

## Direction

<!-- One line a client would recognise, then two or three sentences on audience and
mood. Example: "A path forward, rooted in place. Calm and local rather than clinical,
for families looking for behavioral-health support." -->

- **Direction:** _Neutral starter defaults: readable, unbranded._
- **Audience:**
- **Tone words (3):**
- **Should not look like:**

## Source material

Where the palette and type came from. Link or attach each item; note anything the
client isn't licensed to use (a franchise or parent brand's logo artwork, stock photos
without a licence).

| Source | What it contributed |
|---|---|
| Logo | |
| Flyers / print | |
| Instagram or social graphics | |
| Signage, storefront, interior photos | |
| Place (landscape, neighbourhood, materials) | |
| Example sites from the worksheet | |

## Palette

Every color in `variables.scss`, its source, its job, and its measured contrast against
the background it's used on. Text needs 4.5:1 (3:1 for text 24px and up, or 19px bold);
when a brand color falls short, keep it for fills and add a deepened `-text` variant.

| Token | Value | Source | Used for | Contrast |
|---|---|---|---|---|
| `$color-bg` | `#ffffff` | starter | page background | n/a |
| `$color-surface` | `#ffffff` | starter | cards | n/a |
| `$color-text` | `#1a1a1a` | starter | body text | 17.4:1 on bg |
| `$color-muted` | `#666666` | starter | secondary text | 5.7:1 on bg |
| `$color-accent` | `#2452c8` | starter | fills, highlights | n/a (fill) |
| `$color-accent-text` | `#2452c8` | starter | links, small accent text | 6.7:1 on bg |
| `$color-on-accent` | `#ffffff` | starter | text on accent fills | 6.7:1 on accent |
| `$color-accent-tint` | `#eef2fc` | starter | section washes | accent text 6.0:1 |

### Reserved colors

Colors with one meaning only, never used decoratively (for example a crisis-resources
callout or a "sold out" marker).

| Token | Value | Meaning |
|---|---|---|
| _none in the starter_ | | |

## Typography

| Role | Family | Fallback stack | Weights | Loading |
|---|---|---|---|---|
| Headings | _system UI_ | `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` | 700 | none |
| Body | _system UI_ | same | 400, 700 | none |

Pair one display face with character with a readable body face. Self-host web fonts
under `src/` (or load them with `font-display: swap`), load only the weights in use,
and keep a system fallback so text renders before the font arrives.

## Imagery and components

- **Photography:** whose photos, what they show, any focal-point or crop rules
- **Icons and illustration:**
- **Shape and texture:** corner radius, borders, background textures, dividers
- **Motion:** what moves, and confirmation that it respects `prefers-reduced-motion`

## Don'ts

<!-- Things a later edit must not do: "Don't use the safety red outside the crisis
callout", "Don't embed the parent-brand logo", "No stock photos of people". -->

-
