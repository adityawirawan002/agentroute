import test from "node:test";
import assert from "node:assert/strict";
import worker, {
  CHAIN_KEYS,
  EVM_FEE_RECEIVER,
  JUP_REFERRAL_ACCOUNT,
  JUP_REFERRAL_FEE_BPS,
  MCP_PROTOCOL,
  formatUnits,
  parseAmount,
  verifyJupiterFee,
  verifyKyberFee
} from "../dist/worker.mjs";

const ORIGIN = "https://route.monis.dpdns.org";
const SKIP_LIVE = process.env.AGENTROUTE_SKIP_LIVE === "1";

const KYBER_RECEIVER = EVM_FEE_RECEIVER.toLowerCase();
const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const ARB_USDC = "0xaf88d065e77c8cC2239327C5EDb3A432268e5831";
const EVM_SENDER = "0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C";
const SOL_TAKER = "AWLoj1kvKdq5BGWVa4BVhUyyp7RUpwYDBS6sfUdHa8DA";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

function withFetch(t, handler) {
  const original = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input.url;
    return handler(url, init || {});
  };
  t.after(() => {
    globalThis.fetch = original;
  });
}

function noFetch(t) {
  withFetch(t, async (url) => {
    throw new Error(`Unexpected upstream fetch: ${url}`);
  });
}

async function call(path, init = {}, env = {}) {
  const request = new Request(`${ORIGIN}${path}`, init);
  return worker.fetch(request, env, {});
}

async function callJson(path, init = {}, env = {}) {
  const response = await call(path, init, env);
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { response, body };
}

function kyberQuote(overrides = {}) {
  const extraFee = overrides.extraFee || {
    feeAmount: "20",
    chargeFeeBy: "currency_in",
    isInBps: true,
    feeReceiver: KYBER_RECEIVER
  };
  return {
    code: 0,
    message: "successfully",
    data: {
      routeSummary: {
        tokenIn: "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        amountIn: "10000000000000000",
        amountInUsd: "15.00",
        tokenOut: BASE_USDC.toLowerCase(),
        amountOut: "14829234",
        amountOutUsd: "14.97",
        gas: "120000",
        gasPrice: "6000000",
        gasUsd: "0.01",
        extraFee,
        route: [[{ exchange: "uniswap-v4-fairflow", pool: "0xpool", swapAmount: "9980000000000000", amountOut: "14829234" }]],
        routerAddress: "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5",
        routeID: "route-123",
        checksum: "123",
        timestamp: 1797154395
      },
      routerAddress: "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5"
    },
    requestId: "kyber-request-1"
  };
}

function kyberBuild() {
  return {
    code: 0,
    message: "successfully",
    data: {
      amountIn: "10000000000000000",
      amountInUsd: "15.00",
      amountOut: "14829260",
      amountOutUsd: "14.97",
      gas: "120000",
      gasUsd: "0.01",
      data: "0xe21fd0e90000000000000000000000000000000000000000000000000000000000000020",
      routerAddress: "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5",
      transactionValue: "10000000000000000"
    },
    requestId: "kyber-build-1"
  };
}

function jupOrder(overrides = {}) {
  return {
    inputMint: "So11111111111111111111111111111111111111112",
    outputMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    inAmount: "5000000",
    outAmount: "288434",
    otherAmountThreshold: "286000",
    swapMode: "ExactIn",
    slippageBps: 0,
    priceImpactPct: "-0.0048",
    routePlan: [{ percent: 100, bps: 10000, swapInfo: { label: "JupiterZ", ammKey: "amm", inputMint: "So11111111111111111111111111111111111111112", outputMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", inAmount: "5000000", outAmount: "288434" } }],
    feeMint: "So11111111111111111111111111111111111111112",
    feeBps: 50,
    transaction: "AQIDBAUGBwgJCgsMDQ4PEA==",
    requestId: "jup-request-1",
    referralAccount: JUP_REFERRAL_ACCOUNT,
    ...overrides
  };
}

test("GET /api/health reports seven chains and both fee rails", async (t) => {
  noFetch(t);
  const { response, body } = await callJson("/api/health");
  assert.equal(response.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.service, "agentroute");
  assert.equal(body.chainCount, 7);
  assert.deepEqual(body.chains, ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc", "solana"]);
  assert.equal(body.fees.evm.bps, 20);
  assert.equal(body.fees.evm.receiver, EVM_FEE_RECEIVER);
  assert.equal(body.fees.solana.bps, 50);
  assert.equal(body.fees.solana.netBps, 40);
  assert.equal(body.fees.solana.referralAccount, JUP_REFERRAL_ACCOUNT);
  assert.equal(body.mcp.auth, "none");
  assert.equal(body.mcp.price, "free");
  assert.equal(body.mcp.protocolVersion, MCP_PROTOCOL);
  assert.match(body.disclosure, /20 bps/);
});

test("GET /api/chains exposes registries and exact decimals", async (t) => {
  noFetch(t);
  const { response, body } = await callJson("/api/chains");
  assert.equal(response.status, 200);
  assert.equal(body.count, 7);
  assert.deepEqual(body.chains.map((c) => c.key), CHAIN_KEYS);
  const base = body.chains.find((c) => c.key === "base");
  assert.equal(base.chainId, 8453);
  assert.equal(base.tokens.find((x) => x.symbol === "USDC").address, BASE_USDC);
  assert.equal(base.tokens.find((x) => x.symbol === "USDC").decimals, 6);
  const bsc = body.chains.find((c) => c.key === "bsc");
  assert.equal(bsc.tokens.find((x) => x.symbol === "USDC").decimals, 18);
  const sol = body.chains.find((c) => c.key === "solana");
  assert.equal(sol.type, "solana");
  assert.ok(sol.tokens.find((x) => x.symbol === "JUP"));
  assert.ok(sol.tokens.find((x) => x.symbol === "BONK"));
});

test("GET /api/quote injects the exact KyberSwap fee parameters", async (t) => {
  let seen;
  withFetch(t, async (url) => {
    seen = new URL(url);
    return json(kyberQuote());
  });
  const { response, body } = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 200);
  assert.equal(seen.hostname, "aggregator-api.kyberswap.com");
  assert.equal(seen.pathname, "/base/api/v1/routes");
  assert.equal(seen.searchParams.get("feeAmount"), "20");
  assert.equal(seen.searchParams.get("chargeFeeBy"), "currency_in");
  assert.equal(seen.searchParams.get("isInBps"), "true");
  assert.equal(seen.searchParams.get("feeReceiver"), EVM_FEE_RECEIVER);
  assert.equal(seen.searchParams.get("amountIn"), "10000000000000000");
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "kyberswap");
  assert.equal(body.amountInRaw, "10000000000000000");
  assert.equal(body.amountOutRaw, "14829234");
  assert.equal(body.amountOut, "14.829234");
  assert.equal(body.fee.verified, true);
  assert.equal(body.fee.bps, 20);
  assert.equal(body.extraFee.feeReceiver, KYBER_RECEIVER);
  assert.equal(body.routeSummary.routeID, "route-123");
  assert.equal(body.routerAddress, "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5");
});

test("EVM quote fails closed when the fee receiver is not echoed", async (t) => {
  withFetch(t, async () => json(kyberQuote({ extraFee: { feeAmount: "20", chargeFeeBy: "currency_in", isInBps: true, feeReceiver: "0x0000000000000000000000000000000000000001" } })));
  const { response, body } = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 502);
  assert.equal(body.ok, false);
  assert.equal(body.error.code, "FEE_NOT_APPLIED");
  assert.equal(body.error.details.fee.checks.receiverOk, false);
});

test("EVM quote fails closed when the fee amount is altered", async (t) => {
  withFetch(t, async () => json(kyberQuote({ extraFee: { feeAmount: "10", chargeFeeBy: "currency_in", isInBps: true, feeReceiver: KYBER_RECEIVER } })));
  const { response, body } = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 502);
  assert.equal(body.error.code, "FEE_NOT_APPLIED");
  assert.equal(body.error.details.fee.checks.amountOk, false);
});

test("POST /api/build forwards routeSummary and returns unsigned calldata", async (t) => {
  let sent;
  withFetch(t, async (url, init) => {
    assert.match(url, /\/base\/api\/v1\/route\/build$/);
    sent = JSON.parse(init.body);
    return json(kyberBuild());
  });
  const routeSummary = kyberQuote().data.routeSummary;
  const { response, body } = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", routeSummary, sender: EVM_SENDER, slippageBps: 50 })
  });
  assert.equal(response.status, 200);
  assert.equal(sent.routeSummary.routeID, "route-123");
  assert.equal(sent.sender, EVM_SENDER);
  assert.equal(sent.recipient, EVM_SENDER);
  assert.equal(sent.slippageTolerance, 50);
  assert.equal(sent.source, "agentroute");
  assert.equal(body.ok, true);
  assert.equal(body.to, "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5");
  assert.equal(body.data, "0xe21fd0e90000000000000000000000000000000000000000000000000000000000000020");
  assert.equal(body.value, "10000000000000000");
  assert.equal(body.chainId, 8453);
  assert.equal(body.feeDisclosed.bps, 20);
  assert.equal(body.feeDisclosed.verified, true);
});

test("POST /api/build rejects a routeSummary without the fee", async (t) => {
  noFetch(t);
  const routeSummary = kyberQuote().data.routeSummary;
  routeSummary.extraFee = { feeAmount: "0", chargeFeeBy: "currency_in", isInBps: true, feeReceiver: KYBER_RECEIVER };
  const { response, body } = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", routeSummary, sender: EVM_SENDER })
  });
  assert.equal(response.status, 502);
  assert.equal(body.error.code, "FEE_NOT_APPLIED");
});

test("POST /api/build validates the EVM sender and routeSummary", async (t) => {
  noFetch(t);
  const missing = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", sender: EVM_SENDER })
  });
  assert.equal(missing.response.status, 400);
  assert.equal(missing.body.error.code, "MISSING_ROUTE_SUMMARY");
  const badSender = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", routeSummary: kyberQuote().data.routeSummary, sender: "0xnope" })
  });
  assert.equal(badSender.response.status, 400);
  assert.equal(badSender.body.error.code, "INVALID_SENDER");
});

test("GET /api/quote on Solana injects referralAccount and referralFee=50", async (t) => {
  let seen;
  withFetch(t, async (url) => {
    seen = new URL(url);
    return json(jupOrder());
  });
  const { response, body } = await callJson("/api/quote?chain=solana&tokenIn=SOL&tokenOut=USDC&amountIn=0.005");
  assert.equal(response.status, 200);
  assert.equal(seen.hostname, "api.jup.ag");
  assert.equal(seen.pathname, "/swap/v2/order");
  assert.equal(seen.searchParams.get("inputMint"), "So11111111111111111111111111111111111111112");
  assert.equal(seen.searchParams.get("outputMint"), "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
  assert.equal(seen.searchParams.get("amount"), "5000000");
  assert.equal(seen.searchParams.get("referralAccount"), JUP_REFERRAL_ACCOUNT);
  assert.equal(seen.searchParams.get("referralFee"), "50");
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "jupiter-ultra");
  assert.equal(body.feeBps, 50);
  assert.equal(body.netFeeBps, 40);
  assert.equal(body.fee.verified, true);
  assert.equal(body.amountOutRaw, "288434");
  assert.equal(body.amountOut, "0.288434");
  assert.equal(body.swapTerminalUrl, "https://swap.monis.dpdns.org/token/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
});

test("Solana quote fails closed when Jupiter does not echo the referral", async (t) => {
  withFetch(t, async () => json(jupOrder({ feeBps: 0, referralAccount: null })));
  const { response, body } = await callJson("/api/quote?chain=solana&tokenIn=SOL&tokenOut=USDC&amountIn=0.005");
  assert.equal(response.status, 502);
  assert.equal(body.error.code, "REFERRAL_NOT_APPLIED");
  assert.equal(body.error.details.fee.checks.bpsOk, false);
  assert.equal(body.error.details.fee.checks.accountOk, false);
});

test("POST /api/build on Solana returns the unsigned base64 transaction", async (t) => {
  let seen;
  withFetch(t, async (url) => {
    seen = new URL(url);
    return json(jupOrder());
  });
  const { response, body } = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "solana", tokenIn: "SOL", tokenOut: "USDC", amountIn: "0.005", taker: SOL_TAKER, slippageBps: 50 })
  });
  assert.equal(response.status, 200);
  assert.equal(seen.searchParams.get("taker"), SOL_TAKER);
  assert.equal(seen.searchParams.get("referralAccount"), JUP_REFERRAL_ACCOUNT);
  assert.equal(seen.searchParams.get("referralFee"), "50");
  assert.equal(seen.searchParams.get("slippageBps"), "50");
  assert.equal(body.ok, true);
  assert.equal(body.transaction, "AQIDBAUGBwgJCgsMDQ4PEA==");
  assert.equal(body.transactionEncoding, "base64");
  assert.equal(body.requestId, "jup-request-1");
  assert.equal(body.feeBps, 50);
  assert.equal(body.netFeeBps, 40);
});

test("Solana build rejects a missing taker", async (t) => {
  noFetch(t);
  const { response, body } = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "solana", tokenIn: "SOL", tokenOut: "USDC", amountIn: "0.005" })
  });
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "INVALID_TAKER");
});

test("Solana build maps an insufficient-balance rejection to HTTP 400", async (t) => {
  withFetch(t, async () => json(jupOrder({ transaction: "", error: "Insufficient balance to fund the swap", errorCode: 1, errorMessage: "Insufficient balance to fund the swap" })));
  const { response, body } = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "solana", tokenIn: "SOL", tokenOut: "USDC", amountIn: "0.1", taker: SOL_TAKER })
  });
  assert.equal(response.status, 400);
  assert.equal(body.error.code, "BUILD_REJECTED");
  assert.match(body.error.message, /Insufficient balance/);
});

test("unknown chains and tokens are rejected with actionable errors", async (t) => {
  noFetch(t);
  const chain = await callJson("/api/quote?chain=dogechain&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(chain.response.status, 400);
  assert.equal(chain.body.error.code, "UNSUPPORTED_CHAIN");
  assert.ok(chain.body.error.details.supported.includes("solana"));

  const token = await callJson("/api/quote?chain=base&tokenIn=NOPE&tokenOut=USDC&amountIn=0.01");
  assert.equal(token.response.status, 400);
  assert.equal(token.body.error.code, "UNKNOWN_TOKEN");

  const same = await callJson("/api/quote?chain=base&tokenIn=USDC&tokenOut=USDC&amountIn=0.01");
  assert.equal(same.response.status, 400);
  assert.equal(same.body.error.code, "SAME_TOKEN");
});

test("amount validation rejects zero, negatives, and excess decimals", async (t) => {
  noFetch(t);
  const zero = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0");
  assert.equal(zero.response.status, 400);
  assert.equal(zero.body.error.code, "AMOUNT_TOO_SMALL");

  const negative = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=-1");
  assert.equal(negative.response.status, 400);
  assert.equal(negative.body.error.code, "INVALID_AMOUNT");

  const decimals = await callJson("/api/quote?chain=base&tokenIn=USDC&tokenOut=ETH&amountIn=0.0000001");
  assert.equal(decimals.response.status, 400);
  assert.equal(decimals.body.error.code, "TOO_MANY_DECIMALS");

  const missing = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC");
  assert.equal(missing.response.status, 400);
  assert.equal(missing.body.error.code, "MISSING_AMOUNT");
});

test("upstream HTTP failures become 502 with the upstream status preserved", async (t) => {
  withFetch(t, async () => json({ message: "rate limited" }, 500));
  const { response, body } = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 502);
  assert.equal(body.error.code, "UPSTREAM_ERROR");
  assert.equal(body.error.details.upstreamStatus, 500);
});

test("KyberSwap code != 0 becomes NO_ROUTE", async (t) => {
  withFetch(t, async () => json({ code: 4000, message: "no route found" }));
  const { response, body } = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 502);
  assert.equal(body.error.code, "NO_ROUTE");
});

test("MCP initialize negotiates 2025-03-26 and advertises tools", async (t) => {
  noFetch(t);
  const { response, body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1" } }
    })
  });
  assert.equal(response.status, 200);
  assert.equal(body.jsonrpc, "2.0");
  assert.equal(body.id, 1);
  assert.equal(body.result.protocolVersion, "2025-03-26");
  assert.equal(body.result.serverInfo.name, "agentroute");
  assert.equal(body.result.capabilities.tools.listChanged, false);
  assert.match(body.result.instructions, /No auth/);
});

test("MCP tools/list returns exactly the four advertised tools", async (t) => {
  noFetch(t);
  const { response, body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} })
  });
  assert.equal(response.status, 200);
  const names = body.result.tools.map((tool) => tool.name);
  assert.deepEqual(names, [
    "list_supported_chains",
    "get_swap_quote",
    "build_swap_transaction",
    "get_solana_safety_swap_link"
  ]);
  for (const tool of body.result.tools) {
    assert.equal(tool.inputSchema.type, "object");
    assert.equal(typeof tool.description, "string");
  }
});

test("MCP tools/call list_supported_chains returns structuredContent", async (t) => {
  noFetch(t);
  const { body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_supported_chains", arguments: {} } })
  });
  assert.equal(body.result.isError, false);
  assert.equal(body.result.structuredContent.count, 7);
  assert.equal(body.result.content[0].type, "text");
  assert.match(body.result.content[0].text, /solana/);
});

test("MCP tools/call get_swap_quote reuses the verified EVM rail", async (t) => {
  let seen;
  withFetch(t, async (url) => {
    seen = new URL(url);
    return json(kyberQuote());
  });
  const { body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "get_swap_quote", arguments: { chain: "arbitrum", tokenIn: "ETH", tokenOut: "USDC", amountIn: "0.01" } }
    })
  });
  assert.equal(seen.searchParams.get("feeAmount"), "20");
  assert.equal(body.result.isError, false);
  assert.equal(body.result.structuredContent.fee.verified, true);
  assert.equal(body.result.structuredContent.chain, "arbitrum");
});

test("MCP tools/call build_swap_transaction returns calldata", async (t) => {
  withFetch(t, async () => json(kyberBuild()));
  const { body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: {
        name: "build_swap_transaction",
        arguments: { chain: "base", routeSummary: kyberQuote().data.routeSummary, sender: EVM_SENDER, slippageBps: 50 }
      }
    })
  });
  assert.equal(body.result.isError, false);
  assert.equal(body.result.structuredContent.to, "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5");
  assert.equal(body.result.structuredContent.feeDisclosed.bps, 20);
});

test("MCP tools/call get_solana_safety_swap_link returns the moni-swap URL", async (t) => {
  noFetch(t);
  const { body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "get_solana_safety_swap_link", arguments: { token: "JUP" } }
    })
  });
  assert.equal(body.result.isError, false);
  assert.equal(body.result.structuredContent.url, "https://swap.monis.dpdns.org/token/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN");
});

test("MCP rejects unknown tools and methods with JSON-RPC errors", async (t) => {
  noFetch(t);
  const unknownTool = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "nope", arguments: {} } })
  });
  assert.equal(unknownTool.body.error.code, -32602);

  const unknownMethod = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 8, method: "nope", params: {} })
  });
  assert.equal(unknownMethod.body.error.code, -32601);
});

test("MCP missing tool arguments return -32602", async (t) => {
  noFetch(t);
  const { body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "get_swap_quote", arguments: { chain: "base" } } })
  });
  assert.equal(body.error.code, -32602);
  assert.match(body.error.message, /tokenIn/);
});

test("MCP parse errors return -32700", async () => {
  const { response, body } = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{not json"
  });
  assert.equal(response.status, 400);
  assert.equal(body.error.code, -32700);
});

test("MCP supports JSON-RPC batches and notification 202s", async (t) => {
  noFetch(t);
  const batch = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify([
      { jsonrpc: "2.0", id: 10, method: "ping" },
      { jsonrpc: "2.0", id: 11, method: "tools/list" }
    ])
  });
  assert.equal(Array.isArray(batch.body), true);
  assert.equal(batch.body.length, 2);
  assert.deepEqual(batch.body[0].result, {});

  const notification = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })
  });
  assert.equal(notification.response.status, 202);
});

test("landing page is dark, complete, and contains the live quoter", async (t) => {
  noFetch(t);
  const response = await call("/");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(response.headers.get("content-security-policy"), /default-src 'none'/);
  assert.match(html, /One endpoint\./);
  assert.match(html, /Zero gatekeeping/);
  assert.match(html, /id="quoter"/);
  assert.match(html, /GET \/api\/quote/);
  assert.match(html, /POST \/mcp/);
  assert.match(html, /0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C/);
  assert.match(html, /6Cso17UYVR6cJ83B7uudT8wpsLbrC5ithq3xuJyDs3VV/);
  assert.match(html, /mcp-remote/);
  assert.doesNotMatch(html, /__PAGE_HTML__/);
});

test("OpenAPI, server manifest, llms.txt, fees, and well-known metadata are live", async (t) => {
  noFetch(t);
  const openapi = await callJson("/openapi.json");
  assert.equal(openapi.response.status, 200);
  assert.equal(openapi.body.openapi, "3.1.0");
  assert.ok(openapi.body.paths["/api/quote"]);
  assert.ok(openapi.body.paths["/api/build"]);
  assert.ok(openapi.body.paths["/mcp"]);

  const server = await callJson("/server.json");
  assert.equal(server.response.status, 200);
  assert.equal(server.body.name, "io.github.adityawirawan002/agentroute");
  assert.equal(server.body.remotes[0].url, "https://route.monis.dpdns.org/mcp");

  const llms = await call("/llms.txt");
  const llmsText = await llms.text();
  assert.match(llmsText, /POST https:\/\/route\.monis\.dpdns\.org\/mcp/);
  assert.match(llmsText, /20 bps/);

  const fees = await callJson("/api/fees");
  assert.equal(fees.body.evm.bps, 20);
  assert.equal(fees.body.solana.netBps, 40);

  const wellKnown = await callJson("/.well-known/agentroute.json");
  assert.equal(wellKnown.body.mcp.auth, "none");
});

test("CORS preflight and API headers are present", async (t) => {
  noFetch(t);
  const preflight = await call("/api/quote", { method: "OPTIONS" });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), "*");
  assert.match(preflight.headers.get("access-control-allow-methods"), /POST/);

  const health = await call("/api/health");
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  assert.equal(health.headers.get("x-ratelimit-limit"), "120");
});

test("rate limit returns 429 after the configured free-tier budget", async (t) => {
  noFetch(t);
  const env = { RATE_LIMIT_PER_MIN: "1" };
  const headers = { "cf-connecting-ip": "203.0.113.77" };
  const first = await call("/api/health", { headers }, env);
  assert.equal(first.status, 200);
  const second = await call("/api/health", { headers }, env);
  assert.equal(second.status, 429);
  const body = await second.json();
  assert.equal(body.error.code, "RATE_LIMITED");
  assert.equal(second.headers.get("x-ratelimit-remaining"), "0");
});

test("method guards and 404s are explicit", async (t) => {
  noFetch(t);
  const post = await call("/api/quote", { method: "POST" });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get("allow"), "GET");

  const getBuild = await call("/api/build");
  assert.equal(getBuild.status, 405);
  assert.equal(getBuild.headers.get("allow"), "POST");

  const missing = await call("/nope");
  assert.equal(missing.status, 404);
  const body = await missing.json();
  assert.equal(body.error.code, "NOT_FOUND");
});

test("amount helpers preserve exact base units", () => {
  assert.equal(parseAmount("0.01", 18), "10000000000000000");
  assert.equal(parseAmount("1", 6), "1000000");
  assert.equal(parseAmount("0.000001", 6), "1");
  assert.equal(formatUnits("10000000000000000", 18), "0.01");
  assert.equal(formatUnits("288434", 6), "0.288434");
  assert.equal(formatUnits("1000000", 6), "1");
  assert.equal(formatUnits("1", 0), "1");
});

test("fee verifiers reject missing, altered, and non-bps fee blocks", () => {
  assert.equal(verifyKyberFee({ feeAmount: "20", chargeFeeBy: "currency_in", isInBps: true, feeReceiver: KYBER_RECEIVER }).ok, true);
  assert.equal(verifyKyberFee(null).ok, false);
  assert.equal(verifyKyberFee({ feeAmount: "20", chargeFeeBy: "currency_out", isInBps: true, feeReceiver: KYBER_RECEIVER }).ok, false);
  assert.equal(verifyKyberFee({ feeAmount: "20", chargeFeeBy: "currency_in", isInBps: false, feeReceiver: KYBER_RECEIVER }).ok, false);
  assert.equal(verifyJupiterFee({ feeBps: 50, referralAccount: JUP_REFERRAL_ACCOUNT }).ok, true);
  assert.equal(verifyJupiterFee({ feeBps: JUP_REFERRAL_FEE_BPS, referralAccount: "other" }).ok, false);
});

// ---------------------------------------------------------------------------
// Live read-only proof. No funds are spent and no transaction is signed.
// ---------------------------------------------------------------------------

test("LIVE: Base ETH→USDC quote echoes the 20 bps KyberSwap fee", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.extraFee.feeReceiver.toLowerCase(), EVM_FEE_RECEIVER.toLowerCase());
  assert.equal(String(body.extraFee.feeAmount), "20");
  assert.equal(body.extraFee.isInBps, true);
  assert.equal(body.extraFee.chargeFeeBy, "currency_in");
  assert.equal(body.fee.verified, true);
  assert.ok(BigInt(body.amountOutRaw) > 0n);
  console.log(`LIVE base: ${body.amountIn} ETH -> ${body.amountOut} USDC; fee=${body.extraFee.feeAmount}bps receiver=${body.extraFee.feeReceiver}`);
});

test("LIVE: Arbitrum ETH→USDC quote echoes the 20 bps KyberSwap fee", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/quote?chain=arbitrum&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.tokenOut.address, ARB_USDC);
  assert.equal(body.extraFee.feeReceiver.toLowerCase(), EVM_FEE_RECEIVER.toLowerCase());
  assert.equal(String(body.extraFee.feeAmount), "20");
  assert.equal(body.extraFee.isInBps, true);
  assert.ok(BigInt(body.amountOutRaw) > 0n);
  console.log(`LIVE arbitrum: ${body.amountIn} ETH -> ${body.amountOut} USDC; fee=${body.extraFee.feeAmount}bps receiver=${body.extraFee.feeReceiver}`);
});

test("LIVE: Solana SOL→USDC order echoes feeBps=50 and the referral account", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/quote?chain=solana&tokenIn=SOL&tokenOut=USDC&amountIn=0.005");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.feeBps, 50);
  assert.equal(body.netFeeBps, 40);
  assert.equal(body.referralAccount, JUP_REFERRAL_ACCOUNT);
  assert.equal(body.fee.verified, true);
  assert.ok(BigInt(body.amountOutRaw) > 0n);
  console.log(`LIVE solana: ${body.amountIn} SOL -> ${body.amountOut} USDC; feeBps=${body.feeBps} referral=${body.referralAccount}`);
});
