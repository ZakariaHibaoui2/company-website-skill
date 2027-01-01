# Design system

The look: a white page, a deep brand colour that carries text and dark bands, one accent that calls to action, square corners, soft shadows, real films. It should feel like a company that has existed for thirty years and looks after its tools.

Tokens live in `src/site/theme.css` (brand colours) and `src/app/globals.css` (everything else). Components only use tokens. If you are typing a hex value in a component, stop: the next palette change will miss it.

## Colour roles

| Token | Role | Reference brand |
| --- | --- | --- |
| `--navy` | deepest brand tone: footer, dark bands, titles and text | `#0d1b41` |
| `--blue` | main brand colour: links, small buttons, key numbers | `#24408f` |
| `--teal` | bridge between the two logo colours: end of the band gradient, third tile | `#1f7a72` |
| `--break` | **the accent** | `#9cbd3c` |
| `--on-break` | text on the accent | `#13224a` |
| `--mist` | cool ground of every second section | `#f2f6fb` |
| `--mint` | pale accent: differences in a comparison, icon plates | `#e9f2d6` |
| `--ink-2` · `--ink-3` | secondary text (6:1) · small notes (5:1) | `#56607a` · `#6f6f6f` |
| `--line` | rules inside tables | `#e5e5e5` |
| `--danger` `--warn` `--ok` | states only, always with an icon and a word | red, amber, green |

Names stay `navy`, `blue`, `teal` whatever the real hue: a green firm has a green `--blue`. Renaming them would mean touching the engine.

**Why one accent.** In the reference site the bright green was first used for buttons, icons, links, underlines and tiles. Nothing stood out, and it looked cheap. Kept for the main action alone, it makes the quote button the first thing seen on every screen.

**How the palette is derived** (`scripts/palette.mjs`): the deeper logo colour carries; its hue at lightness 0.23 becomes `--navy`; it is darkened until links read at 5.5:1 on white. The brighter colour becomes the accent, with dark text when it is bright and white text when it is deep. The bridge tone is taken on the way between the two hues, by the side that avoids purple. A black or grey logo colour becomes the ground, and the other colour the accent. Fix a role by hand when the result fights the logo: the script is a good start, the eye decides.

**Proportions on a page:** about 70% white, 15% mist, 12% dark, 3% accent.

## The brand band

The signature element: title bands, closing calls and the foot of the page. A gradient at 100° from navy through blue to teal, with the accent glowing softly from one corner (`.co-band`). Mirrored in right-to-left pages. Over a film, the same gradient is laid at 72 to 78% so white text passes contrast on any frame (`.co-band-tint`). It is the only gradient of the site, which is why it reads as identity and not as decoration.

## Type

| Use | Face | Size |
| --- | --- | --- |
| Text, card titles | Poppins | 17px / 1.55 |
| Headings | Manrope 600 to 700 | h1 `clamp(28px, 3.1vw, 50px)`, h2 `clamp(28px, 2.5vw, 40px)` |
| Opening title | Poppins 700 | `clamp(34px, 3.7vw, 60px)`, ten words at most |
| Main buttons | Merriweather 400 | 18px (20px large, 14px small) |
| Articles | Poppins | 19px / 1.65, 68 characters per line |
| Arabic | IBM Plex Sans Arabic for text, Alexandria for titles | line height 1.7, letter spacing 0 |

A serif on the buttons only is a small, deliberate surprise that makes them recognisable. Titles use `text-wrap: balance`, paragraphs `pretty`, numbers are tabular. Minimum 14px anywhere, 16px in fields (below that, phones zoom in). To change faces, edit the `next/font` calls in `src/app/[locale]/layout.tsx` and `src/app/admin/layout.tsx` and keep the CSS variable names.

## Space and shape

- `.container-x`: 1348px wide, 16 to 24px at the sides.
- Sections breathe 72 to 160px (`--space-section`); on the home page they are tighter because each has its own ground.
- Corners: 3px on buttons and fields, 0 on cards, bands and pictures. The one round shape is the organic picture of the home page: it works because it is alone.
- Shadow: cards `0 0 10px rgb(0 0 0 / .15)`, on hover `0 6px 24px rgb(0 0 0 / .2)`. Nothing else casts a shadow, except menus and dialogs.
- Neighbouring sections never share the same layout.

## Pieces

| Piece | Where | Notes |
| --- | --- | --- |
| Buttons | `.btn .btn-primary`, `.btn-ghost`, `.co-btn-white`, `.co-btn-line`, `.co-btn-xl`, `.co-btn-m`, `.co-btn-s` | press shrinks to 0.97. In a card, the small blue button turns accent when the whole card is hovered |
| Page title | `PageBand`, `PageHead` | band with centred title, then lead and actions on white |
| Closing call | `CtaBand`, `Close` | one question, one line, two buttons (white and outlined) |
| Cards | `.co-card`, `ProductCard`, `ProjectCard`, `PostCard`, `CardGrid` | the picture zooms 4% on hover, the entire card is the link |
| Commitments | home page | three 96px tiles in blue, accent and teal, thin line icons |
| Key figures | `Figures` | dark band, counts up once, two to four figures, each with a source written in `business.ts` |
| Specification table | `.co-table` | plain rows, labels light, values bold |
| Comparison | `.co-compare` | only the values that differ are tinted; the first column stays in view |
| Process | `ProcessTrack` | four steps joined by a line |
| Areas | `Zones` | city names on faint contour lines |
| Fields | `.field`, `.input` | 48px tall, `#949494` border (3:1), accent halo on focus |
| Placeholders | `Placeholder`, `SampleNotice` | small grey tag, never hidden |

Icons: lucide, one stroke width (1.75, 1.4 for the 96px tiles). Do not mix sets.

## The header

Transparent over the opening film with the white logo, white elsewhere. At 1280px and wider it goes from 100 to 70px as the page scrolls, without moving the content below (the bar sits 30px higher and its content slides down 15px). An accent line grows under the active entry. Menus open after 90ms of hover, stay 160ms when the pointer leaves, and close with Escape. Below 1280px: menu button, centred logo, search and language. Search opens with Ctrl K.

## What to avoid

Rounded cards with a coloured left border; icon in a circle above every title; tiny uppercase labels; badges above the main title; a second accent; tinted shadows; blurred glass; decorative shapes; centred paragraphs longer than two lines; all sections of the same height. Each of these was tried or seen in drafts of the reference site and removed.
