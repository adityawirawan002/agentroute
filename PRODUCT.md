# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: a single zero-runtime-dependency Cloudflare Worker (`dist/worker.mjs`) with an inlined static page, plus a Node test suite. The user's brief fixed this stack and deployment target (`route.monis.dpdns.org`).

## Users

AI-agent developers, bot builders, wallet teams, and crypto traders who need a swap quote or unsigned transaction across Base, Arbitrum, Ethereum, Optimism, Polygon, BSC, and Solana without creating an account, holding an API key, or paying an x402 toll before they can evaluate the product.

## Product Purpose

AgentRoute is one free HTTP and MCP surface for multi-chain swap routing. It returns live quotes, normalized fee disclosures, and ready-to-sign unsigned calldata. It earns only when a user or agent actually executes a swap: 20 bps on EVM chains through KyberSwap, and a 50 bps Jupiter Ultra referral fee on Solana (40 bps net after Jupiter's share). Success means agents install the free MCP tools and route real volume through them.

## Positioning

Free-to-call, fee-on-execution routing. A competing aggregator wrapper can copy the endpoints, but it cannot copy the zero-friction distribution model: no signup, no API key, no payment wall, no custody, and one MCP endpoint that works in Claude Desktop, Cursor, OpenClaw, ElizaOS, and LangChain. The product never signs or holds funds.

## Operating Context

- Deployed as a Cloudflare Worker at `https://route.monis.dpdns.org`.
- Public GitHub repository target: `adityawirawan002/agentroute`.
- EVM upstream: KyberSwap Aggregator API (`aggregator-api.kyberswap.com/{chain}/api/v1/routes` and `/route/build`).
- Solana upstream: Jupiter Ultra V2 (`api.jup.ag/swap/v2/order` and `/execute`; AgentRoute only builds, never executes).
- Solana safety link target: `https://swap.monis.dpdns.org/token/<mint>`.
- MCP transport: Streamable HTTP JSON-RPC 2.0 at `POST /mcp`, protocol `2025-03-26`, no authentication.
- Fee receivers are public addresses only. No private keys or secrets exist in this project.

## Capabilities and Constraints

- `GET /api/health`, `GET /api/chains`, `GET /api/quote`, `POST /api/build`.
- `POST /mcp` exposes four tools: `list_supported_chains`, `get_swap_quote`, `build_swap_transaction`, `get_solana_safety_swap_link`.
- Seven chains: Base, Arbitrum, Ethereum, Optimism, Polygon, BSC, Solana.
- EVM quotes inject `feeAmount=20`, `chargeFeeBy=currency_in`, `isInBps=true`, and the public `feeReceiver`; the response fails closed if KyberSwap does not echo the fee.
- Solana quotes inject `referralAccount=6Cso17UYVR6cJ83B7uudT8wpsLbrC5ithq3xuJyDs3VV` and `referralFee=50`; the response fails closed if Jupiter does not echo the referral.
- The Worker is read/build-only: it never signs, broadcasts, stores keys, or spends funds.
- The bundle must stay under 500 KB with zero runtime dependencies.
- Free tier is rate-limited per IP (default 120 requests/minute).

## Brand Commitments

- Name: AgentRoute.
- Voice: direct, technical, transparent about fees, never hype.
- No KYC, no API key, no x402 wall, no custody.
- Fee disclosure must be visible on the landing page and in every quote.

## Evidence on Hand

- Live KyberSwap Base ETH→USDC quote with `feeAmount=20` echoes `extraFee.feeReceiver=0x9febfe0fae405d8a150e4734bf65b02565b28d3c` and reduces the output by 0.20%.
- Live Jupiter Ultra SOL→USDC order with `referralFee=50` returns `feeBps=50` and echoes the referral account.
- `moni-swap` is already live at `https://swap.monis.dpdns.org` with initialized WSOL/USDC referral ATAs.

## Product Principles

1. Free to evaluate, paid only on execution.
2. Fail closed if the fee rail is not confirmed by the upstream.
3. Never custody, sign, or spend.
4. One endpoint, one schema, seven chains.
5. Distribution through agents and copy-pasteable MCP configs, not paid directories.

## Accessibility & Inclusion

Keyboard-operable quoter, visible focus states, semantic labels, live-region quote output, and responsive layouts at 390 px and 1440 px. No motion that blocks content.
