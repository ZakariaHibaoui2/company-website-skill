# Motion

The site should feel smooth, not animated. Motion does three things here: it joins one page to the next, it brings content in once, and it answers the hand. If a movement does none of these, remove it.

## Values

| Token or place | Value |
| --- | --- |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)`: everything that enters |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)`: everything that moves on screen |
| `--ease-spring` | `cubic-bezier(.34, 1.4, .64, 1)`: small confirmations only |
| Press | scale 0.97, 160ms |
| Menus | open after 90ms of hover, close 160ms after leaving, rise 8px in 200ms |
| Card picture | scale 1.04 in 600ms |
| Opening | 5s per film, slide 750ms, texts rise in 1.25s at 0, 500 and 1000ms |
| Sections | rise 46px in 1.1s, 130ms apart, at most five steps, once, when the top passes 88% of the screen |
| Pictures that open | `clip-path`, 0.9s |
| Figures | count up in 1.6s, once |
| Page change | 520ms, `cubic-bezier(.32, .72, 0, 1)` |

## From one page to the next

`components/fx/page-transition.tsx` uses React's `<ViewTransition>`. The old page stays in place while the new one dissolves in over it and rises 14px, so the screen is never white. The header, the WhatsApp button and the cookie card have their own `view-transition-name` and do not move. From a product card to its page, the picture and the name travel to their new place. A 2px line at the top shows progress if the page takes time.

Two traps met while building it:

- A `position: sticky` or `fixed` element without its own `view-transition-name` jumps during the change.
- Two elements with the same transition name on one page cancel the whole transition. The names of products include their slug for that reason; a product shown twice on a page must carry its name once.

## Scrolling

Lenis (`lerp: 0.09`) runs on the GSAP ticker, so that scroll-driven movements and scrolling share one clock. A new page starts at the top; Back and Forward return to where the visitor was. After a page change, `ScrollTrigger.refresh()` waits until the transition is over, otherwise positions are measured on the old page. Panels that scroll by themselves need `data-lenis-prevent`.

Phones keep their native scrolling, and so does everyone who asked for less motion.

## Entrances

Wrap a group in `RevealGroup` and mark its parts: `data-reveal` rises, `data-clip` opens a picture, `data-from-left` slides in from the side. Parts that enter together follow each other in order. `Reveal` and `MaskTitle` treat one element (`clip`, `mask`, `rise`, `line`). Rules learned the hard way:

- Content must be visible without JavaScript and in a printed page. The hidden state is set by the script, not by the style sheet.
- Do not animate what is on screen at load, except the opening: it delays reading.
- One level moves. A card that rises must not contain a picture that rises too.

## Less motion

With `prefers-reduced-motion`, travel disappears, films show their poster, figures show their final value, page changes become a short dissolve or nothing. Every new effect needs its line there. Hover effects live inside `@media (hover: hover)`, or they stick after a tap on a phone.

## Performance

Animate `transform`, `opacity`, and `clip-path` on few elements; never `width`, `height`, `top` or a blur on a large surface. Films out of view are paused. If a page stutters, look first at the size of the pictures, then at the number of films, then at the script.
