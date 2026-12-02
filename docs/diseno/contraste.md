# Contrast

Every pairing the UI is allowed to use, measured with the WCAG 2.2 formula in both themes. Text needs **4.5:1** (AA); controls, borders, focus rings and icons need **3:1**. If a pairing is not on these lists, it is not allowed: ask before adding it.

## Text pairings (need 4.5:1)

| Pairing | Used for | Light | High contrast |
|---|---|---|---|
| `ink` on `surface` | Body text | 17.75:1 ✅ AA · AAA | 21.00:1 ✅ AA · AAA |
| `ink` on `surface-sunken` | Text on stucco areas, pressed cards and Santi bubble | 16.23:1 ✅ AA · AAA | 21.00:1 ✅ AA · AAA |
| `ink` on `yellow-50` | Text in pressed card (high contrast) | 16.59:1 ✅ AA · AAA | 19.44:1 ✅ AA · AAA |
| `ink` on `yellow-400` | Primary button label | 12.11:1 ✅ AA · AAA | 14.33:1 ✅ AA · AAA |
| `ink` on `green-400` | Text on Santi-green fills | 8.75:1 ✅ AA · AAA | 10.35:1 ✅ AA · AAA |
| `ink` on `sky-400` | Accent button label | 7.16:1 ✅ AA · AAA | 8.47:1 ✅ AA · AAA |
| `ink` on `sky-50` | Text in info/audio panel | 16.08:1 ✅ AA · AAA | 19.02:1 ✅ AA · AAA |
| `ink` on `red-50` | Text in error banner | 15.70:1 ✅ AA · AAA | 18.58:1 ✅ AA · AAA |
| `ink` on `green-50` | Text in success banner | 16.33:1 ✅ AA · AAA | 19.32:1 ✅ AA · AAA |
| `ink-muted` on `surface` | Secondary text | 7.63:1 ✅ AA · AAA | 14.16:1 ✅ AA · AAA |
| `ink-muted` on `surface-sunken` | Secondary text on stucco and pressed cards | 6.97:1 ✅ AA | 14.16:1 ✅ AA · AAA |
| `ink-muted` on `yellow-50` | Secondary text in pressed card (high contrast) | 7.13:1 ✅ AA · AAA | 13.10:1 ✅ AA · AAA |
| `yellow-800` on `surface` | Eyebrow label | 6.56:1 ✅ AA | 9.60:1 ✅ AA · AAA |
| `yellow-800` on `yellow-50` | Brand badge | 6.13:1 ✅ AA | 8.89:1 ✅ AA · AAA |
| `orange-700` on `surface` | Warning text and icons | 6.55:1 ✅ AA | 7.81:1 ✅ AA · AAA |
| `orange-700` on `orange-50` | Warning text in warning banner | 5.92:1 ✅ AA | 7.06:1 ✅ AA · AAA |
| `ink` on `orange-50` | Text in warning banner | 16.03:1 ✅ AA · AAA | 18.97:1 ✅ AA · AAA |
| `green-700` on `surface` | Success text | 6.56:1 ✅ AA | 8.11:1 ✅ AA · AAA |
| `green-700` on `green-50` | Success badge | 6.04:1 ✅ AA | 7.47:1 ✅ AA · AAA |
| `red-600` on `surface` | Error text | 6.55:1 ✅ AA | 7.55:1 ✅ AA · AAA |
| `red-800` on `red-50` | Error text in error banner | 7.86:1 ✅ AA · AAA | 7.86:1 ✅ AA · AAA |
| `sky-700` on `surface` | Links, info text | 6.58:1 ✅ AA | 8.70:1 ✅ AA · AAA |
| `sky-700` on `sky-50` | Info text in info panel | 5.96:1 ✅ AA | 7.88:1 ✅ AA · AAA |
| `surface` on `crimson-600` | Number in essential marker | 5.95:1 ✅ AA | 8.31:1 ✅ AA · AAA |
| `surface` on `teal-700` | Check in completed marker | 6.39:1 ✅ AA | 8.74:1 ✅ AA · AAA |
| `surface` on `sky-700` | Text on dark info button | 6.58:1 ✅ AA | 8.70:1 ✅ AA · AAA |
| `surface` on `ink` | Text on ink header/toast | 17.75:1 ✅ AA · AAA | 21.00:1 ✅ AA · AAA |
| `ink` on `yellow-400` | Number in optional marker | 12.11:1 ✅ AA · AAA | 14.33:1 ✅ AA · AAA |

## Non-text pairings (need 3:1)

| Pairing | Used for | Light | High contrast |
|---|---|---|---|
| `border-strong` on `surface` | Control borders, selected card border | 4.44:1 ✅ AA | 8.86:1 ✅ AA |
| `border-strong` on `surface-sunken` | Input border on stucco, selected card while pressed | 4.06:1 ✅ AA | 8.86:1 ✅ AA |
| `yellow-600` on `surface` | Primary button edge | 3.49:1 ✅ AA | 21.00:1 ✅ AA |
| `ink-subtle` on `surface` | Inactive icons | 4.44:1 ✅ AA | 8.86:1 ✅ AA |
| `focus` on `surface` | Focus ring | 6.58:1 ✅ AA | 21.00:1 ✅ AA |
| `focus` on `yellow-400` | Focus ring around primary button | 4.49:1 ✅ AA | 14.33:1 ✅ AA |

## On the sky gradient (visitor screens, default)

Visitor screens sit on a vertical gradient from `surface` (top) to `sky-200` (bottom). "Light" is measured on `sky-200`, the darker end, so it is the worst case. In high contrast the gradient is replaced by `surface`, so the values match `surface`.

| Pairing | Used for | Light | High contrast |
|---|---|---|---|
| `ink` on `sky-200` | Titles and body text | 12.41:1 ✅ AA · AAA | 21.00:1 ✅ AA · AAA |
| `ink-muted` on `sky-200` | Secondary text | 5.33:1 ✅ AA | 14.16:1 ✅ AA · AAA |
| `yellow-800` on `sky-200` | Eyebrow label | 4.59:1 ✅ AA | 9.60:1 ✅ AA · AAA |
| `orange-700` on `sky-200` | Warning text and icons | 4.58:1 ✅ AA | 7.81:1 ✅ AA · AAA |
| `green-700` on `sky-200` | Success text | 4.59:1 ✅ AA | 8.11:1 ✅ AA · AAA |
| `red-600` on `sky-200` | Error text | 4.58:1 ✅ AA | 7.55:1 ✅ AA · AAA |
| `sky-700` on `sky-200` | Links, info text | 4.60:1 ✅ AA | 8.70:1 ✅ AA · AAA |
| `border-strong` on `sky-200` | Control borders (non-text, 3:1) | 3.11:1 ✅ AA | 8.86:1 ✅ AA |
| `focus` on `sky-200` | Focus ring (non-text, 3:1) | 4.60:1 ✅ AA | 21.00:1 ✅ AA |

## On `parchment` (visitor screens, optional)

With `data-fondo="papiro"` on `<html>`, visitor screens sit on a paper texture (used unmodified) whose mean tone is `parchment`. "Light" is measured on the **darkest area of the texture** (luminance 0.69), so it is the worst case; the rest of the paper scores higher. The text colors were darkened for this paper. In high contrast `parchment` is white and the texture is removed, so the values match `surface`.

| Pairing | Used for | Light | High contrast |
|---|---|---|---|
| `ink` on `parchment` | Titles and body text | 12.51:1 ✅ AA · AAA | 21.00:1 ✅ AA · AAA |
| `ink-muted` on `parchment` | Secondary text | 5.37:1 ✅ AA | 14.16:1 ✅ AA · AAA |
| `yellow-800` on `parchment` | Eyebrow label | 4.62:1 ✅ AA | 9.60:1 ✅ AA · AAA |
| `orange-700` on `parchment` | Warning text and icons | 4.62:1 ✅ AA | 7.81:1 ✅ AA · AAA |
| `green-700` on `parchment` | Success text | 4.63:1 ✅ AA | 8.11:1 ✅ AA · AAA |
| `red-600` on `parchment` | Error text | 4.62:1 ✅ AA | 7.55:1 ✅ AA · AAA |
| `sky-700` on `parchment` | Links, info text | 4.64:1 ✅ AA | 8.70:1 ✅ AA · AAA |
| `border-strong` on `parchment` | Control borders (non-text, 3:1) | 3.13:1 ✅ AA | 8.86:1 ✅ AA |
| `focus` on `parchment` | Focus ring (non-text, 3:1) | 4.64:1 ✅ AA | 21.00:1 ✅ AA |

A darker texture breaks these values: `scripts/preparar-papiro.mjs` refuses a paper whose darkest area is below 0.69.

## Banned pairings

These fail and must never appear, even for large text:

| Pairing | Why it shows up | Light |
|---|---|---|
| `surface` on `yellow-400` | White on yellow | 1.47:1 ❌ |
| `ink-muted` on `yellow-400` | Grey on yellow | 5.20:1, banned by rule: 400 fills carry `ink` only |
| `surface` on `green-400` | White on Santi green | 2.03:1 ❌ |
| `surface` on `sky-400` | White on sky | 2.48:1 ❌ |
| `yellow-400` on `surface` | Yellow text | 1.47:1 ❌ |
| `green-400` on `surface` | Santi-green text | 2.03:1 ❌ |
| `red-400` on `surface` | Santi-red text | 3.61:1 ❌ |
| `surface` on `red-400` | White numbers on Santi red | 3.61:1 ❌ |
| `ink-subtle` on `surface` | ink-subtle as running text | 4.14:1 ❌ |

## Rules of thumb

- On any **light fill** (white, stucco, any 50/100 tint, yellow-400, green-400, sky-400) text is `ink`, `ink-muted` (not on the 400 fills), or a family's 700–900 step.
- On any **dark fill** (`ink`, `green-700`, `red-600`, `sky-700`) text is `surface` (white).
- The 400 brand colors are **fills, never text**. Santi's own colors (`green-400`, `red-400`, `santi-beak`) never carry text.
- Color never carries meaning alone: completed points also get a check, essential vs optional also differ by solid vs dashed ring, errors also get an icon and text.
