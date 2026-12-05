# Design System — Beat me if you can (Unbeatable Tic-Tac-Toe)

## Aesthetic Direction
Architectural slate-navy tabletop duel between Human (`X`) and an optimal minimax Engine (`O`). Intentional restraint: bold expressive serif headline, crisp tactile 3x3 board, high-contrast chalk-ivory typography, warm tournament brass for the human challenger, and cool cerulean for the machine.

## Color Tokens
- `--bg-canvas`: `#121820` — Deep slate-navy background
- `--bg-surface`: `#1A232E` — Elevated board frame & controls
- `--bg-cell`: `#161F29` — Individual grid square
- `--bg-cell-hover`: `#212E3D` — Interactive hover feedback
- `--ink-primary`: `#EEF2F6` — Primary text (>13:1 contrast on canvas)
- `--ink-secondary`: `#A4B5C8` — Supporting copy (>7:1 contrast)
- `--accent-human`: `#F2B84B` — Human challenger (`X`) and primary action
- `--accent-bot`: `#5BB8FF` — Minimax engine (`O`)

## Typography
- **Display**: `Fraunces` (700) — Headline (`Beat me if you can.`) and scoreboard numerals
- **Body / UI**: `Plus Jakarta Sans` (400–700) — Subtitle, status bar, controls, and footnote

## Accessibility & Responsive Floor
- Fluid single-column layout (`max-width: 30rem`), zero horizontal scrollbars from 360px to 4K.
- All interactive targets meet or exceed `44x44px`.
- Semantic `<button type="button">` cells with dynamic `aria-label` coordinates and `aria-live="polite"` status announcements.
- Visible `focus-visible` outlines and `prefers-reduced-motion` support.
