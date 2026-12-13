# AgentRoute

**One endpoint. Seven chains. Zero gatekeeping.**

AgentRoute is a free multi-chain swap quote API and a free MCP server for AI agents. It returns live quotes, normalized fee disclosures, and **unsigned** transactions for Base, Arbitrum, Ethereum, Optimism, Polygon, BNB Smart Chain, and Solana.

- **No API key. No signup. No x402 wall. No custody.**
- **EVM:** KyberSwap Aggregator with a transparent **20 bps (0.20%)** fee.
- **Solana:** Jupiter Ultra V2 with a **50 bps referral fee (40 bps net)**.
- **Quotes, builds, and MCP calls are free forever.** Revenue is collected on-chain only when a user signs and broadcasts a swap.

Production URL: **https://route.monis.dpdns.org**
MCP endpoint: **https://route.monis.dpdns.org/mcp**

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

---

## MCP server (free)

`POST https://route.monis.dpdns.org/mcp`

- Transport: Streamable HTTP, JSON-RPC 2.0
- Protocol: MCP `2025-03-26`
- Auth: none
- Price: free
- Stateless: no session required

### Tools

| Tool | What it does |
|---|---|
| `list_supported_chains` | Seven chains, chain IDs, native tokens, token registries with decimals. |
| `get_swap_quote` | Live quote with fee verification. EVM or Solana. |
| `build_swap_transaction` | Unsigned EVM calldata or unsigned base64 Solana transaction. |
| `get_solana_safety_swap_link` | Rug-safety token page on `swap.monis.dpdns.org`. |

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
| `GET` | `/api/fees` | Machine-readable fee disclosure. |
| `POST` | `/mcp` | Free MCP JSON-RPC 2.0 server. |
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
| EVM (6 chains) | **20 bps / 0.20%** | KyberSwap, in the input currency, on-chain | `0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C` |
| Solana | **50 bps / 0.50%** (40 bps net) | Jupiter Ultra referral; WSOL/USDC fee ATAs | `6Cso17UYVR6cJ83B7uudT8wpsLbrC5ithq3xuJyDs3VV` |
| Quotes | 0 | — | — |
| Builds | 0 | — | — |
| MCP calls | 0 | — | — |

**Fail-closed verification.** If KyberSwap does not echo the exact `extraFee` block, or Jupiter does not echo `feeBps=50` and the referral account, AgentRoute returns `502 FEE_NOT_APPLIED` / `502 REFERRAL_NOT_APPLIED` instead of an unmonetized route. The fee cannot silently disappear.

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
src/worker.mjs       REST + MCP + chain registry + fee verification
src/page.html        dark landing page + interactive multi-chain quoter
openapi.json         OpenAPI 3.1 schema (inlined at build)
server.json          Official MCP Registry manifest (inlined at build)
scripts/build.mjs    single-file bundler + validation + build.json
scripts/dev-server.mjs  local preview server
test/agentroute.test.mjs  37 mock + live tests
dist/worker.mjs      generated Cloudflare Worker
dist/build.json      build metadata
```

**Runtime flow**

```
client / agent
   │
   ├─ GET  /api/quote ──► KyberSwap routes (EVM, 20 bps)  ──► normalized quote
   │                   └► Jupiter Ultra order (Solana, 50 bps) ──► normalized quote
   │
   ├─ POST /api/build ──► KyberSwap route/build ──► unsigned calldata
   │                   └► Jupiter Ultra order   ──► unsigned base64 tx
   │
   └─ POST /mcp ───────► same four tools, free, no auth
```

**Rate limit:** 120 requests/minute/IP by default (`RATE_LIMIT_PER_MIN`). Quotes are `no-store`; static metadata is cached briefly.

**Security:** CSP with no external origins, `nosniff`, no-referrer, no framing, no forms. The page loads no external fonts, images, or scripts.

---

## License

MIT. See [LICENSE](LICENSE).
