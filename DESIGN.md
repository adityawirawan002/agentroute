# Design

<!-- impeccable:design-schema 1 -->

## World

A dark routing desk: ink-black ground, hairline signal paths, amber for the live fee rail, mint for verified execution. The page behaves like a network operations console that happens to be a product landing page. No glassmorphism, no purple gradient, no generic "web3" orb.

## Palette

- Ground: `#07090c`
- Panel: `#0c1118`
- Panel raised: `#101722`
- Line: `#1e2a38`
- Text: `#e8eef6`
- Muted: `#8b9aab`
- Amber (primary signal): `#f2b45c`
- Mint (verified): `#69e6b4`
- Blue (links/secondary): `#8fb4ff`
- Danger: `#ff8a80`

## Type

- Display: system grotesk stack (`ui-sans-serif, -apple-system, "Segoe UI", Inter, sans-serif`), tight tracking, weights 600-700.
- Data and code: `ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`.
- Kickers: 11 px mono, uppercase, 0.14em tracking, muted.
- Body: 15-17 px, 1.6 line-height, max 68ch.

## Composition

- A thin top rail with wordmark, live status, nav, and GitHub.
- First viewport: asymmetric two-column. Left is the thesis (one endpoint, seven chains, zero gatekeeping) plus three hard numbers. Right is the working quoter, not a screenshot.
- A chain ticker strip under the hero.
- Three endpoint cards, then an MCP installation block with tabs, then a fee-disclosure table.
- Sections separated by 1 px lines, not floating rounded cards everywhere. Corner ticks on the quoter frame.
- Mobile: single column; quoter first after the headline; nav collapses to essentials.

## Signature Interaction

The live quoter. Selecting a chain redraws the token menu; a quote animates a short signal trace across the route summary and lands on a verified fee badge. "Build unsigned tx" reveals calldata or a base64 Solana transaction without ever asking for a private key.

## Motion

One orchestrated entrance: hero copy and quoter settle in 240-420 ms. Quote results use a 160 ms fade/slide. Respect `prefers-reduced-motion`.

## Constraints

- No external fonts, images, or scripts. Inline SVG only.
- CSP allows inline style/script but no external origins.
- Contrast at least 4.5:1 for body text.
- Every interactive control has a visible focus ring and a keyboard path.
