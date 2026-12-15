#!/usr/bin/env node
/**
 * AgentRoute v2.3.0 — Zero-dependency MCP stdio bridge & CLI.
 *
 * Connects any stdio MCP client (Claude Desktop, Cursor, Windsurf, Cline, Codex)
 * directly to the live AgentRoute Streamable HTTP MCP server with 8 free tools:
 *   - list_supported_chains
 *   - get_swap_quote
 *   - build_swap_transaction
 *   - get_solana_safety_swap_link
 *   - list_bridge_chains
 *   - get_cross_chain_bridge_quote
 *   - compare_bridge_quotes
 *   - get_mev_protected_quote
 */
import dns from "node:dns";
import net from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  const current = typeof net.getDefaultAutoSelectFamilyAttemptTimeout === "function"
    ? net.getDefaultAutoSelectFamilyAttemptTimeout()
    : 250;
  if (current < 5000) net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

export const VERSION = "2.3.0";
export const DEFAULT_ENDPOINT = "https://route.monis.dpdns.org/mcp";
export const DEFAULT_TIMEOUT_MS = 20000;

function isNotificationMessage(message) {
  if (!message || typeof message !== "object" || Array.isArray(message)) return false;
  const hasId = Object.prototype.hasOwnProperty.call(message, "id") && message.id !== undefined && message.id !== null;
  if (typeof message.method === "string" && message.method.startsWith("notifications/")) return true;
  return !hasId && typeof message.method === "string";
}

function jsonRpcError(id, code, message, data) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: "2.0", id: id === undefined ? null : id, error };
}

function parseSsePayloads(rawText) {
  const payloads = [];
  const blocks = rawText.split(/\r?\n\r?\n/);
  for (const block of blocks) {
    const dataLines = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (!dataLines.length) continue;
    const joined = dataLines.join("\n").trim();
    if (!joined || joined === "[DONE]") continue;
    payloads.push(JSON.parse(joined));
  }
  return payloads;
}

export async function forwardJsonRpc(message, options = {}) {
  const endpoint = String(options.endpoint || DEFAULT_ENDPOINT).trim() || DEFAULT_ENDPOINT;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : DEFAULT_TIMEOUT_MS;
  const maxTransientRetries = Number.isInteger(options.maxTransientRetries) ? options.maxTransientRetries : 3;
  const isBatch = Array.isArray(message);
  const singleNotification = !isBatch && isNotificationMessage(message);
  const expectsResponse = isBatch ? message.some((item) => !isNotificationMessage(item)) : !singleNotification;

  const headers = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    "user-agent": `AgentRoute-MCP/${VERSION} (+https://route.monis.dpdns.org)`
  };
  if (options.protocolVersion) {
    headers["mcp-protocol-version"] = String(options.protocolVersion);
  }
  if (options.sessionId) {
    headers["mcp-session-id"] = String(options.sessionId);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(message),
      signal: controller.signal
    });
  } catch (err) {
    clearTimeout(timer);
    if (maxTransientRetries > 0 && err?.name !== "AbortError") {
      const attempt = Number.isInteger(options._retryAttempt) ? options._retryAttempt : 0;
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      return forwardJsonRpc(message, {
        ...options,
        maxTransientRetries: maxTransientRetries - 1,
        _retryAttempt: attempt + 1
      });
    }
    if (!expectsResponse) return [];
    const reason = err && err.name === "AbortError" ? `Upstream MCP timeout after ${timeoutMs}ms` : String(err?.message || err);
    return [jsonRpcError(isBatch ? null : message?.id, -32000, `Upstream request failed: ${reason}`)];
  }

  let text;
  try {
    text = await response.text();
  } catch (err) {
    clearTimeout(timer);
    if (!expectsResponse) return [];
    return [jsonRpcError(isBatch ? null : message?.id, -32000, `Failed reading upstream response: ${String(err?.message || err)}`)];
  }
  clearTimeout(timer);

  if (response.status === 202 || response.status === 204 || !text.trim()) {
    return [];
  }

  const contentType = String(response.headers?.get?.("content-type") || "").toLowerCase();
  if (contentType.includes("text/event-stream")) {
    if (!expectsResponse) return [];
    try {
      return parseSsePayloads(text);
    } catch (err) {
      return [jsonRpcError(isBatch ? null : message?.id, -32000, `Invalid SSE JSON payload: ${String(err?.message || err)}`)];
    }
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    if (!expectsResponse) return [];
    const snippet = text.trim().slice(0, 200);
    return [jsonRpcError(isBatch ? null : message?.id, -32000, `Upstream HTTP ${response.status} non-JSON response`, { status: response.status, body: snippet })];
  }

  if (!expectsResponse) return [];

  const isTransientToolErr =
    maxTransientRetries > 0 &&
    parsed &&
    !Array.isArray(parsed) &&
    parsed.result?.isError === true &&
    /UPSTREAM_ERROR|temporarily unavailable|429|rate limit/i.test(
      String(parsed.result?.content?.[0]?.text || "")
    );
  if (isTransientToolErr) {
    const attempt = Number.isInteger(options._retryAttempt) ? options._retryAttempt : 0;
    await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    return forwardJsonRpc(message, {
      ...options,
      maxTransientRetries: maxTransientRetries - 1,
      _retryAttempt: attempt + 1
    });
  }

  if (!response.ok && (!parsed || typeof parsed !== "object" || (!parsed.error && !Array.isArray(parsed)))) {
    return [jsonRpcError(isBatch ? null : message?.id, -32000, `Upstream HTTP ${response.status}`, { status: response.status, body: parsed })];
  }

  return [parsed];
}

export function startStdioBridge(options = {}) {
  const input = options.input || process.stdin;
  const output = options.output || process.stdout;
  const endpoint = String(options.endpoint || DEFAULT_ENDPOINT).trim() || DEFAULT_ENDPOINT;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : DEFAULT_TIMEOUT_MS;

  let buffer = "";
  let protocolVersion = null;
  let ended = false;
  let inFlight = 0;
  let queue = Promise.resolve();
  let resolveDone;
  const done = new Promise((resolve) => {
    resolveDone = resolve;
  });

  function maybeFinish() {
    if (ended && inFlight === 0) {
      resolveDone();
    }
  }

  function emit(payload) {
    if (payload === null || payload === undefined) return;
    output.write(`${JSON.stringify(payload)}\n`);
  }

  function handleLine(rawLine) {
    const line = rawLine.replace(/\r$/, "").trim();
    if (!line) return;

    let message;
    try {
      message = JSON.parse(line);
    } catch {
      emit(jsonRpcError(null, -32700, "Parse error"));
      return;
    }

    if (message && !Array.isArray(message) && message.method === "initialize" && message.params?.protocolVersion) {
      protocolVersion = String(message.params.protocolVersion);
    }

    inFlight += 1;
    queue = queue
      .then(() => forwardJsonRpc(message, { endpoint, fetchImpl, timeoutMs, protocolVersion }))
      .then((responses) => {
        for (const item of responses) {
          if (item && !Array.isArray(item) && item.result?.protocolVersion) {
            protocolVersion = String(item.result.protocolVersion);
          }
          emit(item);
        }
      })
      .catch((err) => {
        if (message && !Array.isArray(message) && !isNotificationMessage(message)) {
          emit(jsonRpcError(message.id, -32603, `Internal bridge error: ${String(err?.message || err)}`));
        }
      })
      .finally(() => {
        inFlight -= 1;
        maybeFinish();
      });
  }

  input.setEncoding("utf8");
  input.on("data", (chunk) => {
    buffer += chunk;
    let nlIndex;
    while ((nlIndex = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, nlIndex);
      buffer = buffer.slice(nlIndex + 1);
      handleLine(line);
    }
  });

  input.on("end", () => {
    if (buffer.trim()) {
      handleLine(buffer);
      buffer = "";
    }
    ended = true;
    maybeFinish();
  });

  input.on("error", () => {
    ended = true;
    maybeFinish();
  });

  input.resume();
  return { done };
}

export function parseCliArgs(argv = [], env = process.env) {
  const opts = {
    help: false,
    version: false,
    stdio: false,
    chains: false,
    bridgeChains: false,
    json: false,
    quote: null,
    bridge: null,
    mevQuote: null,
    safety: null,
    taker: undefined,
    slippageBps: undefined,
    endpoint: String(env?.AGENTROUTE_MCP_URL || DEFAULT_ENDPOINT).trim() || DEFAULT_ENDPOINT
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--version" || arg === "-v") {
      opts.version = true;
    } else if (arg === "--stdio") {
      opts.stdio = true;
    } else if (arg === "--chains") {
      opts.chains = true;
    } else if (arg === "--bridge-chains") {
      opts.bridgeChains = true;
    } else if (arg === "--json") {
      opts.json = true;
    } else if (arg === "--quote") {
      const chain = argv[i + 1];
      const tokenIn = argv[i + 2];
      const tokenOut = argv[i + 3];
      const amountIn = argv[i + 4];
      if (!chain || !tokenIn || !tokenOut || !amountIn || chain.startsWith("-") || tokenIn.startsWith("-") || tokenOut.startsWith("-") || amountIn.startsWith("-")) {
        throw new Error("--quote requires 4 arguments: <chain> <tokenIn> <tokenOut> <amountIn>");
      }
      opts.quote = { chain: chain.toLowerCase(), tokenIn, tokenOut, amountIn };
      i += 4;
    } else if (arg === "--bridge") {
      const originChain = argv[i + 1];
      const destinationChain = argv[i + 2];
      const originCurrency = argv[i + 3];
      const destinationCurrency = argv[i + 4];
      const amount = argv[i + 5];
      if (!originChain || !destinationChain || !originCurrency || !destinationCurrency || !amount) {
        throw new Error("--bridge requires 5 arguments: <originChain> <destChain> <originCurrency> <destCurrency> <amount>");
      }
      opts.bridge = { originChain, destinationChain, originCurrency, destinationCurrency, amount };
      i += 5;
    } else if (arg === "--mev-quote") {
      const chain = argv[i + 1];
      const sellToken = argv[i + 2];
      const buyToken = argv[i + 3];
      const amountIn = argv[i + 4];
      if (!chain || !sellToken || !buyToken || !amountIn) {
        throw new Error("--mev-quote requires 4 arguments: <chain> <sellToken> <buyToken> <amountIn>");
      }
      opts.mevQuote = { chain: chain.toLowerCase(), sellToken, buyToken, amountIn };
      i += 4;
    } else if (arg === "--safety" || arg.startsWith("--safety=")) {
      const val = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : argv[++i];
      if (!val) throw new Error("--safety requires a Solana token symbol or mint address");
      opts.safety = val.trim();
    } else if (arg === "--taker" || arg.startsWith("--taker=")) {
      const val = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : argv[++i];
      if (!val) throw new Error("--taker requires a wallet address");
      opts.taker = val.trim();
    } else if (arg === "--slippage-bps" || arg.startsWith("--slippage-bps=")) {
      const val = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : argv[++i];
      const num = Number.parseInt(val, 10);
      if (!Number.isFinite(num) || num < 1 || num > 5000) throw new Error("--slippage-bps must be an integer between 1 and 5000");
      opts.slippageBps = num;
    } else if (arg === "--endpoint" || arg.startsWith("--endpoint=")) {
      const val = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : argv[++i];
      if (!val) throw new Error("--endpoint requires a URL");
      opts.endpoint = val.trim();
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

export function formatHelp() {
  return [
    `agentroute-swap-mcp v${VERSION} — MCP stdio bridge & CLI for AgentRoute (59-Chain Bridge + DEX + MEV-Protected Intents)`,
    "",
    "Usage:",
    "  agentroute-swap-mcp                                                      Start MCP stdio server (7 free tools)",
    "  agentroute-swap-mcp --quote <chain> <in> <out> <amt>                     Single-chain swap quote (KyberSwap / Jupiter)",
    "  agentroute-swap-mcp --bridge <fromChain> <toChain> <in> <out> <amt>      59-chain cross-chain bridge quote (Relay.link)",
    "  agentroute-swap-mcp --mev-quote <chain> <sell> <buy> <amt>               MEV-protected intent quote (CoW Swap)",
    "  agentroute-swap-mcp --chains                                             List 7 single-chain swap registries",
    "  agentroute-swap-mcp --bridge-chains                                      List all 59 Relay cross-chain bridge chains",
    "  agentroute-swap-mcp --safety <solana-token>                              Get moni-swap rug-safety & swap link",
    "",
    "Options:",
    "  --taker <wallet>                      Optional wallet address for --quote / --bridge / --mev-quote",
    "  --slippage-bps <n>                    Optional slippage tolerance in bps (1-5000)",
    "  --json                                Output raw JSON payload in CLI mode",
    "  --stdio                               Force MCP stdio bridge mode",
    `  --endpoint <url>                      Override MCP endpoint (default: ${DEFAULT_ENDPOINT})`,
    "  -v, --version                         Print version",
    "  -h, --help                            Show this help message",
    "",
    "Docs: https://route.monis.dpdns.org"
  ].join("\n");
}

async function callToolCli(name, args, { endpoint, fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const [rpcResponse] = await forwardJsonRpc(
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name, arguments: args }
    },
    { endpoint, fetchImpl, timeoutMs }
  );
  if (!rpcResponse) throw new Error("Empty response from AgentRoute MCP server");
  if (rpcResponse.error) throw new Error(rpcResponse.error.message || `MCP error ${rpcResponse.error.code}`);
  const result = rpcResponse.result || {};
  let payload = result.structuredContent;
  if (!payload && Array.isArray(result.content) && result.content[0]?.text) {
    try {
      payload = JSON.parse(result.content[0].text);
    } catch {
      payload = { text: result.content[0].text };
    }
  }
  if (result.isError) {
    const msg = payload?.error?.message || payload?.error || payload?.message || result.content?.[0]?.text || "AgentRoute tool call returned an error";
    throw new Error(String(msg));
  }
  return payload;
}

export function formatQuoteText(q) {
  const inSym = q?.tokenIn?.symbol || q?.currencyIn?.symbol || q?.sellToken?.symbol || "IN";
  const outSym = q?.tokenOut?.symbol || q?.currencyOut?.symbol || q?.buyToken?.symbol || "OUT";
  const amtIn = q.amountIn ?? q.sellAmountBeforeFee ?? "?";
  const amtOut = q.amountOut ?? q.buyAmount ?? "?";
  const lines = [
    `AgentRoute Quote (${q.chainName || q.chain || `${q.originChain} -> ${q.destinationChain}`} · ${q.protocol})`,
    `  Swap:         ${amtIn} ${inSym} -> ${amtOut} ${outSym}`
  ];
  if (q.amountInUsd || q.amountOutUsd) {
    lines.push(`  USD Value:    $${Number(q.amountInUsd || 0).toFixed(2)} -> $${Number(q.amountOutUsd || 0).toFixed(2)}`);
  }
  if (q.fee?.bps !== undefined) {
    lines.push(`  Fee:          ${q.fee.bps} bps (verified: ${Boolean(q.fee.verified)})`);
  }
  if (q.timeEstimateSeconds != null) {
    lines.push(`  Est. Time:    ~${q.timeEstimateSeconds}s`);
  }
  return lines.join("\n");
}

export function formatChainsText(data) {
  const chains = Array.isArray(data?.chains) ? data.chains : [];
  const lines = [`AgentRoute Chains (${chains.length})`];
  for (const c of chains) {
    if (c.key) {
      const tokens = Array.isArray(c.tokens) ? c.tokens.map((t) => t.symbol).join(", ") : "";
      lines.push(`  - ${c.key} (${c.name}, chainId: ${c.chainId ?? "solana"})${tokens ? ` — ${tokens}` : ""}`);
    } else {
      lines.push(`  - ${c.name} (${c.displayName}, id: ${c.id}, vm: ${c.vmType}, native: ${c.nativeSymbol})`);
    }
  }
  return lines.join("\n");
}

export async function runCli(argv = process.argv.slice(2), io = {}) {
  const input = io.input || process.stdin;
  const output = io.output || process.stdout;
  const errorOutput = io.errorOutput || process.stderr;
  const env = io.env || process.env;
  const fetchImpl = io.fetchImpl || globalThis.fetch;

  let opts;
  try {
    opts = parseCliArgs(argv, env);
  } catch (err) {
    errorOutput.write(`Error: ${err.message}\nRun "agentroute-swap-mcp --help" for usage.\n`);
    return 2;
  }

  if (opts.help) {
    output.write(`${formatHelp()}\n`);
    return 0;
  }
  if (opts.version) {
    output.write(`${VERSION}\n`);
    return 0;
  }

  if (!opts.stdio && (opts.quote || opts.bridge || opts.mevQuote || opts.chains || opts.bridgeChains || opts.safety)) {
    try {
      let payload;
      if (opts.quote) {
        const args = { ...opts.quote };
        if (opts.taker) args.taker = opts.taker;
        if (opts.slippageBps !== undefined) args.slippageBps = opts.slippageBps;
        payload = await callToolCli("get_swap_quote", args, { endpoint: opts.endpoint, fetchImpl });
        output.write(opts.json ? `${JSON.stringify(payload, null, 2)}\n` : `${formatQuoteText(payload)}\n`);
      } else if (opts.bridge) {
        const args = { ...opts.bridge };
        if (opts.taker) args.user = opts.taker;
        if (opts.slippageBps !== undefined) args.slippageBps = opts.slippageBps;
        payload = await callToolCli("get_cross_chain_bridge_quote", args, { endpoint: opts.endpoint, fetchImpl });
        output.write(opts.json ? `${JSON.stringify(payload, null, 2)}\n` : `${formatQuoteText(payload)}\n`);
      } else if (opts.mevQuote) {
        const args = { ...opts.mevQuote };
        if (opts.taker) args.from = opts.taker;
        if (opts.slippageBps !== undefined) args.slippageBps = opts.slippageBps;
        payload = await callToolCli("get_mev_protected_quote", args, { endpoint: opts.endpoint, fetchImpl });
        output.write(opts.json ? `${JSON.stringify(payload, null, 2)}\n` : `${formatQuoteText(payload)}\n`);
      } else if (opts.chains) {
        payload = await callToolCli("list_supported_chains", {}, { endpoint: opts.endpoint, fetchImpl });
        output.write(opts.json ? `${JSON.stringify(payload, null, 2)}\n` : `${formatChainsText(payload)}\n`);
      } else if (opts.bridgeChains) {
        payload = await callToolCli("list_bridge_chains", {}, { endpoint: opts.endpoint, fetchImpl });
        output.write(opts.json ? `${JSON.stringify(payload, null, 2)}\n` : `${formatChainsText(payload)}\n`);
      } else if (opts.safety) {
        payload = await callToolCli("get_solana_safety_swap_link", { token: opts.safety }, { endpoint: opts.endpoint, fetchImpl });
        output.write(opts.json ? `${JSON.stringify(payload, null, 2)}\n` : `${payload.symbol || payload.token}: ${payload.url}\n`);
      }
      return 0;
    } catch (err) {
      errorOutput.write(`Error: ${err.message}\n`);
      return 1;
    }
  }

  const bridge = startStdioBridge({
    input,
    output,
    endpoint: opts.endpoint,
    fetchImpl
  });
  await bridge.done;
  return 0;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const code = await runCli(process.argv.slice(2));
  if (code !== 0) {
    process.exitCode = code;
  }
}
