# Design System: "Gaon ka khata" (Village Ledger)

## 1. Concept
**"Gaon ka khata"** is a calm, tactile, paper-and-earth ledger interface designed for Gram Panchayat members and district/block water planners reading seasonal water figures for a village. Every screen reads like a well-organized rural record book: clear hierarchy, ruled hairline dividers, tabular numbers, and zero visual clutter.

---

## 2. Color Palette (CSS Variables, Light Theme Primary)

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--paper` | `#F6F0E4` | Primary page background (warm handmade paper) |
| `--paper-alt` | `#EFE7D6` | Subtle ledger row / input surface tint |
| `--ink` | `#23201B` | Primary text & headings |
| `--ink-muted` | `#6B6254` | Labels, units, secondary metadata |
| `--clay` | `#B4532A` | Dominant accent: primary actions, drought emphasis |
| `--clay-hover` | `#96421F` | Primary button hover |
| `--saffron` | `#D9A441` | Warning & secondary highlight |
| `--well` | `#1F5C63` | Accent: well-water supply, safe/surplus state |
| `--rule` | `#D8CDB6` | Hairline 1px rules and section dividers |
| `--risk-low` | `#3C6E47` | Low drought risk |
| `--risk-medium` | `#C98A12` | Medium drought risk |
| `--risk-high` | `#A33A24` | High drought risk |

- **Color Discipline**: One dominant color (clay `#B4532A`) plus one accent (well-water `#1F5C63`). No purple, no neon, no gradient text, no glass/blur.

---

## 3. Typography (`next/font/google`)

- **English Headings**: `Fraunces` (`--font-fraunces`)
- **Hindi Headings**: `Tiro Devanagari Hindi` (`--font-tiro-hindi`)
- **Body, UI & Devanagari Text**: `Hind` (`--font-hind`)
- **Numbers**: `font-variant-numeric: tabular-nums` on all figures and ledger columns.
- **Heading Wrapping**: `text-wrap: balance` on headings.
- **Type Scale**:
  - Display: `48px / 52px` (`-0.025em` tracking)
  - H2: `28px / 34px` (`-0.015em` tracking)
  - Body: `16px / 26px`
  - Label: `12px` uppercase, `0.08em` letter-spacing

---

## 4. Shape, Layout & Texture

- **Border Radius**: Small radius only (`4px–6px`, e.g. `rounded-[4px]` or `rounded-md`).
- **Dividers**: Hairline `1px` rules (`--rule`), generous whitespace, no heavy shadows, and no cards nested inside cards.
- **Paper Grain**: Subtle inline SVG fractal-noise overlay in CSS (`body::before` or `.paper-grain`).
- **Topographic Contours**: Faint contour-line SVG pattern used exclusively on the `/login` left panel and `PageHeader` bands.

---

## 5. Motion

- **Single Purposeful Animation**: Risk gauge fill on load (`600ms ease-out`).
- **Accessibility**: Respect `@media (prefers-reduced-motion: reduce)` by disabling animations/transitions.

---

## 6. Banned Patterns

- Inter, Roboto, Arial
- Purple or teal gradients, gradient text, glassmorphism/blur
- Emoji icons
- `rounded-2xl` everywhere, three identical boxed stat cards in a row
- Hover lift on everything, `scale(0)` popups, `transition: all`
