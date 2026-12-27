# AgentRoute v2.0

> **Agent Discovery:** Official MCP Registry [`org.dpdns.monis/agentroute`](https://registry.modelcontextprotocol.io/v0.1/servers/org.dpdns.monis%2Fagentroute/versions/latest) · `npx -y moni-agentroute-mcp` · [A2A 0.3.0 Agent Card](https://route.monis.dpdns.org/.well-known/agent-card.json) · [Glama Connector](https://glama.ai/mcp/connectors/org.dpdns.monis/agentroute)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-adityawirawan002-agentroute-6c966161/badge.svg)](https://www.tensorblock.co/mcp/servers/github-adityawirawan002-agentroute-6c966161)

> **Official MCP Registry:** [`org.dpdns.monis/agentroute`](https://registry.modelcontextprotocol.io/v0.1/servers/org.dpdns.monis%2Fagentroute/versions/latest) · **Remote MCP (Streamable HTTP):** `https://route.monis.dpdns.org/mcp` · **Glama:** [Connector](https://glama.ai/mcp/connectors/io.github.adityawirawan002/agentroute)
> **Quick Install (stdio):** `npx -y moni-agentroute-mcp`

**One endpoint. 59 chains. Zero gatekeeping.**

[![AgentRoute MCP server](https://glama.ai/mcp/servers/adityawirawan002/agentroute/badges/score.svg)](https://glama.ai/mcp/servers/adityawirawan002/agentroute)
[![M8ven Trust](https://m8ven.ai/badge/mcp/adityawirawan002/agentroute)](https://m8ven.ai/mcp/adityawirawan002/agentroute?s=readme)
[![M8ven Score](https://m8ven.ai/badge/mcp/adityawirawan002-agentroute-czxwxx?v=4ede63384f89d45c533d385b5f5a2d83)](https://m8ven.ai/mcp/adityawirawan002-agentroute-czxwxx?s=readme)

AgentRoute is a **59-chain permissionless cross-chain bridge, DEX aggregator, MEV-protected intent API, and free 7-tool MCP server** (both remote Streamable HTTP and zero-dependency local `stdio` CLI/bridge) for AI agents.

- **No API key. No KYC. No signup. No x402 wall. No custody.**
- **Cross-Chain Bridge & Swap (59 chains):** Relay.link (`Ethereum`, `Base`, `Arbitrum`, `Optimism`, `Polygon`, `BSC`, `zkSync`, `Unichain`, `Monad`, `Sonic`, `Gnosis`, `Solana`, `Bitcoin`, and 46 more) with a transparent **25 bps (0.25%)** `appFee`.
- **MEV-Protected Intents (4 chains):** CoW Swap batch auctions (`Ethereum`, `Base`, `Arbitrum`, `Gnosis`) with EIP-712 order params and a transparent **25 bps (0.25%)** `partnerFee`.
- **Single-Chain EVM Swaps (6 chains):** KyberSwap Aggregator with a transparent **20 bps (0.20%)** fee.
- **Solana Swaps:** Jupiter Ultra V2 with a **50 bps referral fee (40 bps net)**.
- **Quotes, builds, and MCP calls are free forever.** Revenue is collected on-chain only when a user signs and executes.

Production URL: **https://route.monis.dpdns.org**
MCP endpoint: **https://route.monis.dpdns.org/mcp**
Glama directory: **https://glama.ai/mcp/servers/adityawirawan002/agentroute**

---

## Glama MCP Server Listing

[![AgentRoute MCP server](https://glama.ai/mcp/servers/adityawirawan002/agentroute/badges/score.svg)](https://glama.ai/mcp/servers/adityawirawan002/agentroute)

AgentRoute is indexed on Glama at [https://glama.ai/mcp/servers/adityawirawan002/agentroute](https://glama.ai/mcp/servers/adityawirawan002/agentroute).

---

## Why this exists

Most agent payment rails charge before the agent can prove the tool is useful. AgentRoute removes that gate. An agent can quote and build for free, inspect the route, and only pay the network fee when a trade actually executes. The fee is embedded in the swap itself, so there is no subscription, no invoice, and no wallet setup just to evaluate the API.

The server never holds funds, never signs, and never broadcasts. Every transaction is unsigned until the user's wallet approves it.

---

## Quick start

### Health

```bash
curl -s https://route.monis.dpdns.org/api/health | jq
```

### Chains and token registries

```bash
curl -s https://route.monis.dpdns.org/api/chains | jq '.chains[] | {key, chainId, tokens: [.tokens[].symbol]}'
```

### EVM quote (Base, ETH → USDC)

```bash
curl -s 'https://route.monis.dpdns.org/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01' | jq
```

The response includes:

- `amountOut` / `amountOutRaw` — normalized and exact base units.
- `extraFee` — the raw KyberSwap fee block.
- `fee.verified: true` — only returned when KyberSwap echoes `feeAmount=20`, `chargeFeeBy=currency_in`, `isInBps=true`, and the public receiver.
- `routeSummary` — pass this object to `/api/build`.

### EVM build (unsigned calldata)

```bash
curl -s https://route.monis.dpdns.org/api/build \
  -H 'content-type: application/json' \
  -d '{
    "chain": "base",
    "routeSummary": { "...": "paste routeSummary from /api/quote" },
    "sender": "0xYourWallet",
    "recipient": "0xYourWallet",
    "slippageBps": 50
  }' | jq
```

Returns `{ to, data, value, gas, chainId, feeDisclosed }`. Sign and broadcast with your own wallet.

### Solana quote (SOL → USDC)

```bash
curl -s 'https://route.monis.dpdns.org/api/quote?chain=solana&tokenIn=SOL&tokenOut=USDC&amountIn=0.005' | jq
```

The response includes `feeBps: 50`, `netFeeBps: 40`, the referral account, and a `swapTerminalUrl` at `https://swap.monis.dpdns.org/token/<mint>`.

### Solana build (unsigned base64 versioned transaction)

```bash
curl -s https://route.monis.dpdns.org/api/build \
  -H 'content-type: application/json' \
  -d '{
    "chain": "solana",
    "tokenIn": "SOL",
    "tokenOut": "USDC",
    "amountIn": "0.005",
    "taker": "YourSolanaWallet",
    "slippageBps": 50
  }' | jq
```

Returns `{ transaction, transactionEncoding: "base64", requestId, feeBps, netFeeBps }`. Sign and broadcast with Phantom, Solflare, Backpack, or your own signer.

### 59-Chain Cross-Chain Bridge & Swap (Relay.link)

List all 59 live bridge chains:

```bash
curl -s https://route.monis.dpdns.org/api/bridge/chains | jq '{count, sample: .chains[:5]}'
```

Quote a cross-chain bridge & swap (`Base ETH -> Arbitrum USDC`, 25 bps verified `appFee`):

```bash
curl -s 'https://route.monis.dpdns.org/api/bridge/quote?originChain=base&destinationChain=arbitrum&originCurrency=ETH&destinationCurrency=USDC&amount=0.01' | jq '{amountIn, amountOut, timeEstimateSeconds, fee, stepsCount: (.steps | length)}'
```

Also accepts `POST /api/bridge/quote` with JSON body `{ originChain, destinationChain, originCurrency, destinationCurrency, amount, user }`.

### MEV-Protected Intent Quote (CoW Swap)

Quote a MEV-protected batch-auction swap on `base`, `ethereum`, `arbitrum`, or `gnosis` (`WETH -> USDC`, verified 25 bps `partnerFee` + EIP-712 order params):

```bash
curl -s 'https://route.monis.dpdns.org/api/mev-quote?chain=base&sellToken=WETH&buyToken=USDC&amountIn=0.01' | jq '{verified, buyAmount, fee, orderSubmissionUrl, eip712Domain: .eip712.domain}'
```

Also accepts `POST /api/mev-quote` with JSON body `{ chain, sellToken, buyToken, amountIn, from }`.

---

## MCP server (free)

`POST https://route.monis.dpdns.org/mcp`

- Transport: Streamable HTTP JSON-RPC 2.0 **or** embedded zero-dep `stdio` bridge (`bin/agentroute-mcp.mjs` / `agentroute-swap-mcp`)
- Protocol: MCP `2025-03-26`
- Auth: none
- Price: free
- Stateless: no session required

### Tools (7 free)

| Tool | What it does |
|---|---|
| `list_supported_chains` | Seven chains, chain IDs, native tokens, token registries with decimals. |
| `get_swap_quote` | Live quote with fee verification. EVM or Solana. |
| `build_swap_transaction` | Unsigned EVM calldata or unsigned base64 Solana transaction. |
| `get_solana_safety_swap_link` | Rug-safety token page on `swap.monis.dpdns.org`. |
| `list_bridge_chains` | Live cached 59-chain Relay.link cross-chain bridge & swap directory. |
| `get_cross_chain_bridge_quote` | 59-chain cross-chain bridge/swap quote + executable unsigned steps (25 bps `appFee`). |
| `get_mev_protected_quote` | Verified CoW Swap MEV-protected quote + EIP-712 order params on ETH/Base/Arbitrum/Gnosis (25 bps `partnerFee`). |

### Installable Zero-Dependency Stdio Bridge (`agentroute-swap-mcp`)

This repository embeds a standalone zero-dependency stdio MCP bridge at `bin/agentroute-mcp.mjs` (exposed as `agentroute-swap-mcp` in `package.json`):

```bash
# Run directly via npx from GitHub (starts stdio MCP server)
npx -y github:adityawirawan002/agentroute

# Or run CLI quick commands
npx -y github:adityawirawan002/agentroute --bridge base arbitrum ETH USDC 0.01
npx -y github:adityawirawan002/agentroute --mev-quote base WETH USDC 0.01
npx -y github:adityawirawan002/agentroute --quote base ETH USDC 0.01
```

Claude Desktop / stdio config using the embedded bridge:

```json
{
  "mcpServers": {
    "agentroute": {
      "command": "npx",
      "args": ["-y", "github:adityawirawan002/agentroute"]
    }
  }
}
```

### Claude Desktop

Add to `claude_desktop_config.json`, then restart Claude Desktop:

```json
{
  "mcpServers": {
    "agentroute": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://route.monis.dpdns.org/mcp"]
    }
  }
}
```

### Cursor

Add to `~/.cursor/mcp.json` or the project `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "agentroute": {
      "url": "https://route.monis.dpdns.org/mcp"
    }
  }
}
```

### OpenClaw

Streamable-HTTP server entry. Config shape varies by OpenClaw version; keep the URL and transport:

```json
{
  "mcp": {
    "servers": {
      "agentroute": {
        "type": "streamable-http",
        "url": "https://route.monis.dpdns.org/mcp"
      }
    }
  }
}
```

### Raw MCP calls

List tools:

```bash
curl -s https://route.monis.dpdns.org/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | jq
```

Quote through MCP:

```bash
curl -s https://route.monis.dpdns.org/mcp \
  -H 'content-type: application/json' \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "get_swap_quote",
      "arguments": {
        "chain": "base",
        "tokenIn": "ETH",
        "tokenOut": "USDC",
        "amountIn": "0.01"
      }
    }
  }' | jq
```

---

## API reference

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Live status, chains, fee receivers, MCP metadata. |
| `GET` | `/api/chains` | Chain IDs, native tokens, token registries with decimals. |
| `GET` | `/api/quote` | Unified quote across all seven chains. |
| `POST` | `/api/build` | Unsigned EVM calldata or unsigned Solana transaction. |
| `GET` | `/api/bridge/chains` | Live cached 59-chain Relay.link bridge & swap directory. |
| `GET` / `POST` | `/api/bridge/quote` | 59-chain cross-chain bridge & swap quote + steps (25 bps Relay `appFee`). |
| `GET` / `POST` | `/api/mev-quote` | MEV-protected CoW Swap quote + EIP-712 order params (25 bps `partnerFee`). |
| `GET` | `/api/fees` | Machine-readable fee disclosure. |
| `POST` | `/mcp` | Free 7-tool MCP JSON-RPC 2.0 server. |
| `GET` | `/openapi.json` | OpenAPI 3.1 schema. |
| `GET` | `/llms.txt` | LLM-readable endpoint summary. |
| `GET` | `/server.json` | Official MCP Registry manifest. |

### `/api/quote` parameters

| Parameter | Required | Notes |
|---|---|---|
| `chain` | yes | `base`, `arbitrum`, `ethereum`, `optimism`, `polygon`, `bsc`, `solana`. |
| `tokenIn` | yes | Symbol, known address, or raw address. |
| `tokenOut` | yes | Symbol, known address, or raw address. |
| `amountIn` | one of | Human decimal string, e.g. `0.01`. |
| `amountInRaw` | one of | Exact base units; overrides `amountIn`. |
| `tokenInDecimals` | conditional | Required for an unknown raw input token when using `amountIn`. |
| `tokenOutDecimals` | optional | For formatting an unknown raw output token. |
| `taker` | optional | Solana taker wallet. Quotes work without it; builds require it. |
| `slippageBps` | optional | Solana slippage, 1–5000. |

### `/api/build` body

**EVM**

```json
{
  "chain": "base",
  "routeSummary": { "...": "from /api/quote" },
  "sender": "0x...",
  "recipient": "0x...",
  "slippageBps": 50
}
```

**Solana**

```json
{
  "chain": "solana",
  "tokenIn": "SOL",
  "tokenOut": "USDC",
  "amountIn": "0.005",
  "taker": "...",
  "slippageBps": 50
}
```

---

## Fee disclosure

| Rail | Fee | Charged by | Receiver |
|---|---|---|---|
| Cross-Chain Bridge (59 chains) | **25 bps / 0.25%** | Relay.link `appFees` on-chain | `0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C` |
| MEV-Protected Intents (4 chains) | **25 bps / 0.25%** | CoW Swap `partnerFee` in `appData` (ETH, Base, Arbitrum, Gnosis) | `0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C` |
| Single-Chain EVM (6 chains) | **20 bps / 0.20%** | KyberSwap, in the input currency, on-chain | `0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C` |
| Solana | **50 bps / 0.50%** (40 bps net) | Jupiter Ultra referral; WSOL/USDC fee ATAs | `6Cso17UYVR6cJ83B7uudT8wpsLbrC5ithq3xuJyDs3VV` |
| Quotes | 0 | — | — |
| Builds | 0 | — | — |
| MCP calls | 0 | — | — |

**Fail-closed verification.** Across all four rails — Relay (`fees.app` nonzero), CoW Swap (`verified: true` + `partnerFee`), KyberSwap (`extraFee`), and Jupiter (`feeBps=50` + `referralAccount`) — if the upstream omits or alters the configured fee, AgentRoute returns `502 FEE_NOT_APPLIED` / `502 REFERRAL_NOT_APPLIED` instead of an unmonetized route.

AgentRoute has **no private keys**, **no seed phrases**, and **no custody**. Public receiving addresses only.

---

## Deploy to Cloudflare (exact commands)

From this directory:

```bash
cd /home/kkali/Pictures/moni/work/passive/agentroute
npm run build
npm test
npx wrangler login          # only if not already authenticated
npx wrangler deploy
```

This deploys the Worker to `https://agentroute.<your-subdomain>.workers.dev`.

### Bind `route.monis.dpdns.org`

The zone must be active in the same Cloudflare account. Uncomment the route block in `wrangler.toml`:

```toml
[[routes]]
pattern = "route.monis.dpdns.org"
custom_domain = true
```

Then deploy again:

```bash
npx wrangler deploy
```

Cloudflare creates the DNS record and certificate automatically. If the zone is managed elsewhere, create a proxied `CNAME` for `route` pointing at `agentroute.<your-subdomain>.workers.dev` and add the same route.

### Verify the deployment

```bash
curl -s https://route.monis.dpdns.org/api/health | jq '.chainCount, .fees'
curl -s 'https://route.monis.dpdns.org/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01' | jq '.fee, .extraFee'
curl -s https://route.monis.dpdns.org/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | jq '.result.tools[].name'
```

---

## Publish the public GitHub repo (not run by this build)

From this directory as a standalone repository:

```bash
cd /home/kkali/Pictures/moni/work/passive/agentroute
git init -b main
git add .
git commit -m "AgentRoute v1.0.0 — free multi-chain swap API + MCP"
gh auth status
gh repo create adityawirawan002/agentroute --public --source=. --remote=origin --push
```

The repository contains no secrets. `.gitignore` excludes `.secrets/`, `.dev.vars`, `.env`, and `.wrangler/`.

### Publish to the Official MCP Registry

`server.json` is ready. After installing the official publisher:

```bash
mcp-publisher login github
mcp-publisher publish
```

The registry name is `io.github.adityawirawan002/agentroute`; the remote is `https://route.monis.dpdns.org/mcp`.

---

## Build and test

```bash
npm run build       # writes dist/worker.mjs + dist/build.json
npm test            # build + 37 tests, including live read-only quotes
npm run test:offline # skips live network tests
npm run dev:local   # local preview at http://127.0.0.1:8787
```

Expected build output:

- `dist/worker.mjs` — single file, zero runtime dependencies, `export default { fetch }`.
- Size under **500 KB** (current build is ~103 KB).
- `dist/build.json` — bytes, SHA-256, endpoints, chains.

The test suite covers:

- All REST endpoints, chain/token/amount validation, method guards, CORS, rate limiting.
- Exact KyberSwap `feeAmount=20`, `chargeFeeBy=currency_in`, `isInBps=true`, and `feeReceiver` injection.
- `/api/build` calldata forwarding and fee fail-closed behavior.
- Exact Jupiter `referralAccount` + `referralFee=50` injection and fail-closed behavior.
- MCP `initialize`, `tools/list`, all four `tools/call` paths, batches, notifications, parse errors, and unknown methods.
- Live read-only quotes: Base ETH→USDC, Arbitrum ETH→USDC, Solana SOL→USDC.

---

## Architecture

```
src/worker.mjs            REST + 7-tool MCP + Relay/CoW/Kyber/Jupiter + fail-closed verification
src/page.html             dark landing page + interactive Swap / Bridge / MEV quoter
bin/agentroute-mcp.mjs    embedded zero-dep stdio MCP bridge & CLI (agentroute-swap-mcp)
openapi.json              OpenAPI 3.1 schema (inlined at build)
server.json               Official MCP Registry manifest v2.0.0 (inlined at build)
scripts/build.mjs         single-file bundler + validation + build.json
scripts/dev-server.mjs    local preview server
test/agentroute.test.mjs  mock + live verification suite (Relay, CoW, Kyber, Jupiter, MCP, stdio)
dist/worker.mjs           generated Cloudflare Worker
dist/build.json           build metadata
```

**Runtime flow**

```
client / agent
   │
   ├─ GET  /api/quote        ──► KyberSwap (6 EVM, 20 bps) / Jupiter Ultra (Solana, 50 bps)
   ├─ POST /api/build        ──► Unsigned EVM calldata / base64 Solana tx
   ├─ GET  /api/bridge/chains──► Relay.link 59-chain directory (cached 5m)
   ├─ POST /api/bridge/quote ──► Relay.link 59-chain bridge/swap + steps (25 bps appFee)
   ├─ GET  /api/mev-quote    ──► CoW Swap MEV-protected intent + EIP-712 (25 bps partnerFee)
   │
   └─ POST /mcp (or stdio)   ──► all 7 tools, free, no auth
```

**Rate limit:** 120 requests/minute/IP by default (`RATE_LIMIT_PER_MIN`). Quotes are `no-store`; static metadata is cached briefly.

**Security:** CSP with no external origins, `nosniff`, no-referrer, no framing, no forms. The page loads no external fonts, images, or scripts.

---

## License

MIT. See [LICENSE](LICENSE).
