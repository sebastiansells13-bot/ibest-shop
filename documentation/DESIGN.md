# Design direction

The visual decisions for this site and the reasons behind them. Update it in the same commit
as any change to `src/_includes/css/variables.scss`.

## Direction

- **Direction:** the storefront, as a website: a navy roof sign, yellow window posters, and a
  lit "open" sign by the door.
- **Audience:** people nearby with something to sell, often after work, and bargain hunters
  looking for a used console, laptop or tool.
- **Tone words:** direct, friendly, busy
- **Should not look like:** a payday lender, or a big-box electronics chain

## Source material

| Source | What it contributed |
|---|---|
| Roof sign | Navy and yellow, heavy wide capitals with a lowercase "i", the services listed |
| Window posters | Yellow panels in a blue frame ("We buy used electronics") |
| Facebook photos | Every photo on the site |
| Door | The open sign, and "More parking in the back" |

There is no logo file. The wordmark is set in type to match the sign.

## Palette

| Token | Value | Source | Used for | Contrast |
|---|---|---|---|---|
| `$color-navy` | `#171a3c` | roof sign | header, hero, footer, body text | 16.8:1 on white |
| `$color-navy-lift` | `#262b5c` | roof sign | lines on navy | decorative |
| `$color-yellow` | `#e6e837` | sign lettering | wordmark, main buttons, posters, inventory banner heading, today's hours | 12.8:1 on navy, 6.3:1 on blue |
| `$color-blue` | `#2f45a5` | window posters | links, poster frames, inventory banner | 8.3:1 on white, 7.3:1 on surface |
| `$color-surface` | `#eef0f7` | tint of navy | review band, tags | n/a |
| `$color-muted` | `#51557a` | tint of navy | secondary text | 7.2:1 on white, 6.3:1 on surface |
| `$color-on-navy-muted` | `#c6caea` | tint of navy | small print on navy | 10.4:1 on navy |

### Reserved colors

| Token | Value | Meaning |
|---|---|---|
| `$color-red` | `#c4201d` | The shop is closed (from the red "Fast cash" poster) |
| `$color-led` | `#57e08a` | The shop is open right now |

## Typography

| Role | Family | Fallback stack | Loading |
|---|---|---|---|
| Headings | Archivo, weight 800 to 900, width 108 to 118% | `"Helvetica Neue", Arial, sans-serif` | self-hosted variable font, `font-display: swap` |
| Body | Archivo, weight 400 to 750, normal width | same | same file |

One variable font covers both: its width axis reaches the wide, heavy look of the sign.

## Imagery and components

- **Photography:** the shop's own. Crop out other businesses' signs and anything that looks
  like a weapon.
- **Shape and texture:** square photos and posters, slightly rounded buttons, no shadows.
- **Just In pop-up:** photos show whole, on navy, over a darkened page. Swiping, the arrows
  on the photo or the arrow keys move between them; Close, Escape or a click outside closes it. The call button is
  yellow; the text button shows only on phones and tablets.
- **Instagram images:** navy with white type and a yellow line, like the roof sign. The colors are set
  in `src/_includes/js/site.js`.
- **Blue boxes:** the inventory banner, and "text a photo" on the Sell page. Yellow heading and button.
- **"Don’t see it?" box:** light gray with a navy button, so it stands apart from the blue banner near it.
- **Motion:** only smooth scrolling, off when the visitor prefers reduced motion.

## Don'ts

- Don't use the green anywhere but the open sign.
- Don't use yellow for text on white; it can't be read.
- Don't add cash, coins or dollar-sign artwork.
