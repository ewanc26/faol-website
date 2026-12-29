# Design: faol-website

## Idea

A quiet notebook: slate, off-white text and one accent. It is one person's place, not a product. The writing carries it.

## Light

The same slate under different light. The palette follows the sun over Edinburgh, worked out in the visitor's browser before first paint and checked again every minute (`src/app.html`). Add `?sky=night`, `dawn`, `day` or `dusk` to any address to preview one.

| Sky             | When               | Background | Text      | Accent    |
| --------------- | ------------------ | ---------- | --------- | --------- |
| night (default) | sun below -6°      | `#1c2226`  | `#ece8df` | `#b497c2` |
| dawn            | -6° to 4°, rising  | `#2e2b33`  | `#f3ece4` | `#e0b3bd` |
| day             | above 4°           | `#e9e5da`  | `#23292c` | `#67457a` |
| dusk            | -6° to 4°, setting | `#2b2529`  | `#f1e8dd` | `#dda98c` |

All colours are tokens in `src/routes/css/tokens.css`. Use the tokens, never a fixed colour in a component, or that part will not change with the light. A new token needs a value for `day` at least.

- `bg`, `surface`, `surface-1`: page, boxes, hover
- `border`, `border-1`: hairlines
- `text`, `muted`, `dim`: three strengths of text
- `accent`: links, the current page, focus
- `blue`, `amber`, `plum`: the mood chart

A faint grain lies over the background, like wet slate.

## Type

- **Serif** (`--font-serif`) for headings and body, at 18px (17px on small screens). It uses fonts already on the reader's device: Source Serif 4 if installed, then Charter, Iowan Old Style or Georgia.
- **Mono** (JetBrains Mono, self-hosted) for note text, dates, labels and code. Notes are set in mono because that is what they are.

## Layout

- One narrow column, 40rem at most.
- Navigation is plain text links. The current page is underlined in the accent.
- The footer is one short paragraph, then the Gaelic month and the moon.
- On screens 1200px and wider, Gaelic place-names with _madadh_ sit in the margins, like survey notes. _Madadh_ can mean wolf, dog or fox, and the glosses say so.
- Flat: hairline borders, no shadows.

## Motion

A short fade between pages, turned off when the reader asks for reduced motion.

## Do not

- Use landing-page patterns: gradients, hero numbers, buttons that sell.
- Use terminal or hacker styling.
- Fill space for the sake of it.
- Use pure black or pure white.

## Accessibility

- WCAG AA contrast on both the page and box colours, in all four palettes. Check all four when changing a colour.
- Visible focus, a skip link and keyboard access.
- One `h1` per page, headings in order.
- Links are not told apart by colour alone where they sit inside running text.
- Gaelic text carries `lang="gd"`.
