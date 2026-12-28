import test from "node:test";
import assert from "node:assert/strict";
import { PassThrough } from "node:stream";
import worker, {
  ACROSS_FEE_BPS,
  BRIDGE_SEO_CHAIN_META,
  BRIDGE_SEO_CORRIDORS,
  CHAIN_KEYS,
  COW_CHAIN_KEYS,
  COW_FEE_BPS,
  COW_SETTLEMENT,
  EVM_FEE_RECEIVER,
  JUP_REFERRAL_ACCOUNT,
  JUP_REFERRAL_FEE_BPS,
  LIFI_FEE,
  LIFI_FEE_BPS,
  LIFI_INTEGRATOR,
  MAYAN_FEE_BPS,
  MCP_PROTOCOL,
  PARASWAP_FEE_BPS,
  RELAY_FEE_BPS,
  RELAY_KNOWN_CHAINS,
  SOL_FEE_RECEIVER,
  VERSION,
  ZEROX_FEE_BPS,
  escXml,
  formatUnits,
  parseAmount,
  renderJsonFeed,
  renderRssFeed,
  resetBridgeChainsCache,
  verifyAcrossFee,
  verifyCowFee,
  verifyJupiterFee,
  verifyKyberFee,
  verifyLifiFee,
  verifyMayanFee,
  verifyParaswapFee,
  verifyRelayFee,
  verifyZeroXFee
} from "../dist/worker.mjs";
import {
  VERSION as BRIDGE_VERSION,
  parseCliArgs,
  runCli,
  startStdioBridge
} from "../bin/agentroute-mcp.mjs";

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

const REAL_FETCH = globalThis.fetch;

function withFetch(t, handler) {
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input.url;
    return handler(url, init || {});
  };
  t.after(() => {
    globalThis.fetch = REAL_FETCH;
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

function relayChainsMock() {
  return {
    chains: [
      { id: 1, name: "ethereum", displayName: "Ethereum", vmType: "evm", currency: { symbol: "ETH", address: "0x0000000000000000000000000000000000000000", decimals: 18 }, disabled: false },
      { id: 8453, name: "base", displayName: "Base", vmType: "evm", currency: { symbol: "ETH", address: "0x0000000000000000000000000000000000000000", decimals: 18 }, disabled: false },
      { id: 42161, name: "arbitrum", displayName: "Arbitrum", vmType: "evm", currency: { symbol: "ETH", address: "0x0000000000000000000000000000000000000000", decimals: 18 }, disabled: false },
      { id: 792703809, name: "solana", displayName: "Solana", vmType: "svm", currency: { symbol: "SOL", address: "11111111111111111111111111111111", decimals: 9 }, disabled: false },
      { id: 999999, name: "disabled-chain", displayName: "Disabled", vmType: "evm", disabled: true }
    ]
  };
}

function relayQuoteMock(overrides = {}) {
  return {
    requestId: "0xrelayreq123",
    steps: [
      {
        id: "deposit",
        kind: "transaction",
        action: "Confirm transaction in your wallet",
        items: [{ status: "incomplete", data: { from: "0x000000000000000000000000000000000000dEaD", to: "0xf70da97812cb96acdf810712aa562db8dfa3dbef", data: "0x1234", value: "10000000000000000", chainId: 8453 } }]
      }
    ],
    fees: {
      gas: { amount: "233212668579", amountFormatted: "0.000000233212668579", amountUsd: "0.0003" },
      relayer: { amount: "21764902478723", amountFormatted: "0.00002176", amountUsd: "0.032" },
      app: {
        currency: { chainId: 8453, address: "0x0000000000000000000000000000000000000000", symbol: "ETH", decimals: 18 },
        amount: "25000000000000",
        amountFormatted: "0.000025",
        amountUsd: "0.037"
      }
    },
    details: {
      operation: "swap",
      currencyIn: { currency: { chainId: 8453, symbol: "ETH", decimals: 18 }, amount: "10000000000000000", amountFormatted: "0.01", amountUsd: "14.81" },
      currencyOut: { currency: { chainId: 42161, symbol: "USDC", decimals: 6 }, amount: "14729473", amountFormatted: "14.729473", amountUsd: "14.73" },
      rate: "1472.9473",
      timeEstimate: 1,
      totalImpact: { usd: "-0.08", percent: "-0.56" }
    },
    ...overrides
  };
}

function cowQuoteMock(overrides = {}) {
  const appData = JSON.stringify({
    version: "1.3.0",
    appCode: "AgentRoute",
    metadata: { partnerFee: { bps: 25, recipient: EVM_FEE_RECEIVER } }
  });
  return {
    quote: {
      sellToken: "0x4200000000000000000000000000000000000006",
      buyToken: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913",
      receiver: "0x0000000000000000000000000000000000000000",
      sellAmount: "9998482966600000",
      buyAmount: "14813517",
      validTo: 1797174989,
      appData,
      appDataHash: "0x9395d1a65567063dbf423a2baed01c05bc3a0cbd3c25021225dd9cccb2d5fd95",
      feeAmount: "1517033400000",
      kind: "sell",
      partiallyFillable: false,
      sellTokenBalance: "erc20",
      buyTokenBalance: "erc20",
      signingScheme: "eip712"
    },
    from: "0x000000000000000000000000000000000000dead",
    expiration: "2026-12-13T14:48:29.690893304Z",
    id: 999750067,
    verified: true,
    protocolFeeBps: "2",
    ...overrides
  };
}

test("GET /api/health reports seven chains and both fee rails", async (t) => {
  noFetch(t);
  const { response, body } = await callJson("/api/health");
  assert.equal(response.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.service, "agentroute");
  assert.equal(body.version, "2.3.0");
  assert.equal(body.chainCount, 7);
  assert.equal(body.railCount, 10);
  assert.equal(body.bridgeChainCount, 59);
  assert.deepEqual(body.mevChains, COW_CHAIN_KEYS);
  assert.deepEqual(body.chains, ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc", "solana"]);
  assert.equal(body.fees.evm.bps, 20);
  assert.equal(body.fees.evm.receiver, EVM_FEE_RECEIVER);
  assert.equal(body.fees.bridge.bps, 25);
  assert.equal(body.fees.mev.bps, 25);
  assert.equal(body.fees.solana.bps, 50);
  assert.equal(body.fees.solana.netBps, 40);
  assert.equal(body.fees.solana.referralAccount, JUP_REFERRAL_ACCOUNT);
  assert.equal(body.mcp.auth, "none");
  assert.equal(body.mcp.price, "free");
  assert.equal(body.mcp.protocolVersion, MCP_PROTOCOL);
  assert.equal(body.mcp.tools.length, 8);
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

test("MCP tools/list returns all eight advertised v2.3 tools", async (t) => {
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
    "get_solana_safety_swap_link",
    "list_bridge_chains",
    "get_cross_chain_bridge_quote",
    "compare_bridge_quotes",
    "get_mev_protected_quote"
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
  assert.match(html, /@moni73\/swap-widget/);
  assert.match(html, /@moni73\/swap-widget@1\.1\.0\/src\/widget\.js/);
  assert.match(html, /polymarket-base/);
  assert.match(html, /npx @moni73\/swap-widget/);
  assert.match(html, /https:\/\/adityawirawan002\.github\.io\/cross-chain-swap-widget\//);
  assert.match(html, /https:\/\/sharp\.monis\.dpdns\.org\/\?tab=copy/);
  assert.match(html, /npx @moni73\/sharp-poly-cli/);
  assert.match(html, /https:\/\/swap\.monis\.dpdns\.org\//);
  assert.match(html, /npx @moni73\/solana-rug-swap-mcp/);
  assert.match(html, /https:\/\/huggingface\.co\/datasets\/Moni73\/polymarket-whale-uma-perps-snapshot/);
  assert.match(html, /https:\/\/huggingface\.co\/datasets\/Moni73\/solana-rug-safety-and-defi-funding-snapshot/);
  assert.doesNotMatch(html, /__PAGE_HTML__/);
});

test("OpenAPI, server manifest, llms.txt, fees, and well-known metadata are live", async (t) => {
  noFetch(t);
  const openapi = await callJson("/openapi.json");
  assert.equal(openapi.response.status, 200);
  assert.equal(openapi.body.openapi, "3.1.0");
  assert.equal(openapi.body.info.version, "2.3.0");
  assert.ok(openapi.body.paths["/api/quote"]);
  assert.ok(openapi.body.paths["/api/swap/compare"]);
  assert.ok(openapi.body.paths["/api/build"]);
  assert.ok(openapi.body.paths["/api/bridge/chains"]);
  assert.ok(openapi.body.paths["/api/bridge/quote"]);
  assert.ok(openapi.body.paths["/api/mev-quote"]);
  assert.ok(openapi.body.paths["/mcp"]);

  const server = await callJson("/server.json");
  assert.equal(server.response.status, 200);
  assert.equal(server.body.name, "io.github.adityawirawan002/agentroute");
  assert.equal(server.body.version, "2.3.1");
  assert.equal(server.body.remotes[0].url, "https://route.monis.dpdns.org/mcp");

  const llms = await call("/llms.txt");
  const llmsText = await llms.text();
  assert.match(llmsText, /POST https:\/\/route\.monis\.dpdns\.org\/mcp/);
  assert.match(llmsText, /20 bps/);
  assert.match(llmsText, /\/api\/bridge\/quote/);
  assert.match(llmsText, /\/api\/mev-quote/);
  assert.match(llmsText, /npx @moni73\/swap-widget/);
  assert.match(llmsText, /https:\/\/adityawirawan002\.github\.io\/cross-chain-swap-widget\//);
  assert.match(llmsText, /https:\/\/sharp\.monis\.dpdns\.org\/\?tab=copy/);
  assert.match(llmsText, /npx @moni73\/sharp-poly-cli/);
  assert.match(llmsText, /https:\/\/swap\.monis\.dpdns\.org\//);
  assert.match(llmsText, /npx @moni73\/solana-rug-swap-mcp/);

  const fees = await callJson("/api/fees");
  assert.equal(fees.body.evm.bps, 20);
  assert.equal(fees.body.bridge.bps, 25);
  assert.equal(fees.body.mev.bps, 25);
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
  assert.equal(verifyRelayFee(relayQuoteMock()).ok, true);
  assert.equal(verifyRelayFee(relayQuoteMock({ fees: { app: { amount: "0" } } })).ok, false);
  assert.equal(verifyRelayFee(relayQuoteMock({ fees: {} })).ok, false);
  assert.equal(verifyCowFee(cowQuoteMock()).ok, true);
  assert.equal(verifyCowFee(cowQuoteMock({ verified: false })).ok, false);
});

// ---------------------------------------------------------------------------
// v2.0 Relay.link cross-chain bridge & CoW Swap MEV-protected unit tests
// ---------------------------------------------------------------------------

test("GET /api/bridge/chains fetches, filters disabled chains, and caches", async (t) => {
  resetBridgeChainsCache();
  let calls = 0;
  withFetch(t, async (url, init) => {
    calls += 1;
    assert.equal(url, "https://api.relay.link/chains");
    assert.match(init.headers["user-agent"], /AgentRoute\/2\.3/);
    return json(relayChainsMock());
  });
  const first = await callJson("/api/bridge/chains");
  assert.equal(first.response.status, 200);
  assert.equal(first.body.ok, true);
  assert.equal(first.body.protocol, "relay");
  assert.equal(first.body.count, 4);
  assert.equal(first.body.cached, false);
  assert.equal(first.body.feeBps, RELAY_FEE_BPS);

  const second = await callJson("/api/bridge/chains");
  assert.equal(second.response.status, 200);
  assert.equal(second.body.cached, true);
  assert.equal(calls, 1);
  resetBridgeChainsCache();
});

test("GET & POST /api/bridge/quote inject 25 bps appFees and normalize steps", async (t) => {
  let seenBody;
  let seenHeaders;
  withFetch(t, async (url, init) => {
    assert.equal(url, "https://api.relay.link/quote");
    seenHeaders = init.headers;
    seenBody = JSON.parse(init.body);
    return json(relayQuoteMock());
  });
  const getRes = await callJson("/api/bridge/quote?originChain=base&destinationChain=arbitrum&originCurrency=ETH&destinationCurrency=USDC&amount=0.01");
  assert.equal(getRes.response.status, 200);
  assert.match(seenHeaders["user-agent"], /AgentRoute\/2\.3/);
  assert.equal(seenBody.originChainId, 8453);
  assert.equal(seenBody.destinationChainId, 42161);
  assert.equal(seenBody.originCurrency, "0x0000000000000000000000000000000000000000");
  assert.equal(seenBody.destinationCurrency, ARB_USDC);
  assert.equal(seenBody.amount, "10000000000000000");
  assert.equal(seenBody.tradeType, "EXACT_INPUT");
  assert.deepEqual(seenBody.appFees, [{ recipient: EVM_FEE_RECEIVER, fee: "25" }]);
  assert.equal(getRes.body.ok, true);
  assert.equal(getRes.body.protocol, "relay");
  assert.equal(getRes.body.fee.bps, 25);
  assert.equal(getRes.body.fee.verified, true);
  assert.equal(getRes.body.fee.amount, "25000000000000");
  assert.equal(getRes.body.steps.length, 1);
  assert.equal(getRes.body.userPlaceholderUsed, true);

  const postRes = await callJson("/api/bridge/quote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      originChain: "base",
      destinationChain: "arbitrum",
      originCurrency: "ETH",
      destinationCurrency: "USDC",
      amount: "0.01",
      user: EVM_SENDER
    })
  });
  assert.equal(postRes.response.status, 200);
  assert.equal(seenBody.user, EVM_SENDER);
  assert.equal(postRes.body.userPlaceholderUsed, false);
});

test("Bridge quote fails closed when Relay omits or zeroes fees.app", async (t) => {
  withFetch(t, async () => json(relayQuoteMock({ fees: { gas: { amount: "1" }, app: { amount: "0" } } })));
  const { response, body } = await callJson("/api/bridge/quote?originChain=base&destinationChain=arbitrum&originCurrency=ETH&destinationCurrency=USDC&amount=0.01");
  assert.equal(response.status, 502);
  assert.equal(body.error.code, "FEE_NOT_APPLIED");
  assert.equal(body.error.details.fee.checks.amountNonzero, false);
});

test("GET & POST /api/mev-quote inject 25 bps partnerFee and return EIP-712 order", async (t) => {
  let seenUrl;
  let seenBody;
  withFetch(t, async (url, init) => {
    seenUrl = url;
    seenBody = JSON.parse(init.body);
    return json(cowQuoteMock());
  });
  const { response, body } = await callJson("/api/mev-quote?chain=base&sellToken=WETH&buyToken=USDC&amountIn=0.01");
  assert.equal(response.status, 200);
  assert.equal(seenUrl, "https://api.cow.fi/base/api/v1/quote");
  assert.equal(seenBody.sellToken, "0x4200000000000000000000000000000000000006");
  assert.equal(seenBody.buyToken, BASE_USDC);
  assert.equal(seenBody.kind, "sell");
  assert.equal(seenBody.sellAmountBeforeFee, "10000000000000000");
  const appData = JSON.parse(seenBody.appData);
  assert.equal(appData.metadata.partnerFee.bps, COW_FEE_BPS);
  assert.equal(appData.metadata.partnerFee.recipient, EVM_FEE_RECEIVER);
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "cow-swap");
  assert.equal(body.mevProtected, true);
  assert.equal(body.verified, true);
  assert.equal(body.fee.bps, 25);
  assert.equal(body.fee.verified, true);
  assert.equal(body.eip712.domain.verifyingContract, COW_SETTLEMENT);
  assert.equal(body.eip712.domain.chainId, 8453);
  assert.equal(body.eip712.primaryType, "Order");
  assert.equal(body.orderSubmissionUrl, "https://api.cow.fi/base/api/v1/orders");

  // Auto-wrap ETH -> WETH on POST
  const postRes = await callJson("/api/mev-quote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", sellToken: "ETH", buyToken: "USDC", amountIn: "0.01", from: EVM_SENDER })
  });
  assert.equal(postRes.response.status, 200);
  assert.equal(postRes.body.sellToken.symbol, "WETH");
  assert.equal(postRes.body.sellTokenAutoWrappedFrom, "ETH");
  assert.equal(postRes.body.fromPlaceholderUsed, false);
});

test("MEV quote fails closed when CoW Swap returns verified=false or missing partnerFee", async (t) => {
  withFetch(t, async () => json(cowQuoteMock({ verified: false })));
  const { response, body } = await callJson("/api/mev-quote?chain=base&sellToken=WETH&buyToken=USDC&amountIn=0.01");
  assert.equal(response.status, 502);
  assert.equal(body.error.code, "FEE_NOT_APPLIED");
  assert.equal(body.error.details.fee.checks.verifiedOk, false);
});

test("MCP tools/call supports list_bridge_chains, get_cross_chain_bridge_quote, get_mev_protected_quote", async (t) => {
  resetBridgeChainsCache();
  withFetch(t, async (url) => {
    if (url === "https://api.relay.link/chains") return json(relayChainsMock());
    if (url === "https://api.relay.link/quote") return json(relayQuoteMock());
    if (url === "https://api.cow.fi/base/api/v1/quote") return json(cowQuoteMock());
    throw new Error(`Unexpected URL: ${url}`);
  });

  const cRes = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 20, method: "tools/call", params: { name: "list_bridge_chains", arguments: {} } })
  });
  assert.equal(cRes.body.result.isError, false);
  assert.equal(cRes.body.result.structuredContent.count, 4);

  const bRes = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 21,
      method: "tools/call",
      params: {
        name: "get_cross_chain_bridge_quote",
        arguments: { originChain: "base", destinationChain: "arbitrum", originCurrency: "ETH", destinationCurrency: "USDC", amount: "0.01" }
      }
    })
  });
  assert.equal(bRes.body.result.isError, false);
  assert.equal(bRes.body.result.structuredContent.protocol, "relay");
  assert.equal(bRes.body.result.structuredContent.fee.bps, 25);

  const mRes = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 22,
      method: "tools/call",
      params: {
        name: "get_mev_protected_quote",
        arguments: { chain: "base", sellToken: "WETH", buyToken: "USDC", amountIn: "0.01" }
      }
    })
  });
  assert.equal(mRes.body.result.isError, false);
  assert.equal(mRes.body.result.structuredContent.protocol, "cow-swap");
  assert.equal(mRes.body.result.structuredContent.verified, true);
  resetBridgeChainsCache();
});

test("Embedded zero-dep stdio bridge (bin/agentroute-mcp.mjs) forwards all 8 MCP tools", async () => {
  assert.equal(BRIDGE_VERSION, VERSION);
  const parsed = parseCliArgs(["--bridge", "base", "arbitrum", "ETH", "USDC", "0.01", "--json"]);
  assert.deepEqual(parsed.bridge, { originChain: "base", destinationChain: "arbitrum", originCurrency: "ETH", destinationCurrency: "USDC", amount: "0.01" });
  assert.equal(parsed.json, true);

  const helpOut = [];
  const helpCode = await runCli(["--help"], { output: { write: (s) => helpOut.push(s) } });
  assert.equal(helpCode, 0);
  assert.match(helpOut.join(""), /agentroute-swap-mcp/);

  const input = new PassThrough();
  const chunks = [];
  const output = { write: (s) => chunks.push(s) };
  const mockFetch = async (url, init) => worker.fetch(new Request(url, init), {}, {});
  const bridge = startStdioBridge({ input, output, endpoint: `${ORIGIN}/mcp`, fetchImpl: mockFetch });
  input.write(`${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } })}\n`);
  input.write(`${JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} })}\n`);
  input.end();
  await bridge.done;

  const lines = chunks.join("").trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(lines.length, 2);
  assert.equal(lines[0].result.serverInfo.version, "2.3.0");
  assert.equal(lines[1].result.tools.length, 8);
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

test("LIVE: Relay.link /api/bridge/chains returns 59 live chains", { skip: SKIP_LIVE }, async () => {
  resetBridgeChainsCache();
  const { response, body } = await callJson("/api/bridge/chains");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "relay");
  assert.ok(body.count >= 50, `Expected >=50 live Relay chains, got ${body.count}`);
  console.log(`LIVE relay chains: count=${body.count} feeBps=${body.feeBps}`);
});

test("LIVE: Relay.link Base ETH→Arbitrum USDC bridge quote echoes 25 bps fees.app", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/bridge/quote?originChain=base&destinationChain=arbitrum&originCurrency=ETH&destinationCurrency=USDC&amount=0.01");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "relay");
  assert.equal(body.fee.bps, 25);
  assert.equal(body.fee.verified, true);
  assert.ok(BigInt(body.fee.amount) > 0n);
  assert.ok(Array.isArray(body.steps) && body.steps.length > 0);
  assert.ok(BigInt(body.amountOutRaw) > 0n);
  console.log(`LIVE relay bridge: ${body.amountIn} Base ETH -> ${body.amountOut} Arb USDC; appFee=${body.fee.amountFormatted} ETH ($${body.fee.amountUsd}) steps=${body.steps.length} eta=${body.timeEstimateSeconds}s`);
});

test("LIVE: CoW Swap Base WETH→USDC MEV-protected quote confirms verified=true & 25 bps partnerFee", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/mev-quote?chain=base&sellToken=WETH&buyToken=USDC&amountIn=0.01");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "cow-swap");
  assert.equal(body.mevProtected, true);
  assert.equal(body.verified, true);
  assert.equal(body.fee.bps, 25);
  assert.equal(body.fee.verified, true);
  assert.equal(body.fee.receiver, EVM_FEE_RECEIVER);
  assert.ok(BigInt(body.buyAmountRaw) > 0n);
  assert.equal(body.eip712.domain.verifyingContract, COW_SETTLEMENT);
  console.log(`LIVE cow mev: ${body.sellAmountBeforeFee} Base WETH -> ${body.buyAmount} USDC; verified=${body.verified} partnerFee=${body.fee.bps}bps quoteId=${body.quoteId}`);
});

test("deBridge DLN quote injects 25 bps AffiliateFee and fails closed when omitted", async (t) => {
  const origFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = origFetch; });
  let seenUrl = "";
  globalThis.fetch = async (url) => {
    seenUrl = String(url);
    return new Response(JSON.stringify({
      estimation: {
        srcChainTokenIn: { symbol: "USDC", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6, amount: "100000000", approximateUsdValue: 100 },
        dstChainTokenOut: { symbol: "USDC", address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6, amount: "99670000", approximateUsdValue: 99.67 },
        costsDetails: [{ type: "AffiliateFee", payload: { feeBps: "25", feeAmount: "250000" } }]
      },
      order: { approximateFulfillmentDelay: 2 }
    }), { status: 200, headers: { "content-type": "application/json" } });
  };
  const { response, body } = await callJson("/api/bridge/quote?provider=debridge&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.protocol, "debridge");
  assert.equal(body.fee.bps, 25);
  assert.equal(body.fee.verified, true);
  assert.match(seenUrl, /affiliateFeePercent=0\.25/);
  assert.match(seenUrl, new RegExp(`affiliateFeeRecipient=${EVM_FEE_RECEIVER}`));

  // Now verify fail-closed when AffiliateFee is stripped
  globalThis.fetch = async () => new Response(JSON.stringify({
    estimation: {
      srcChainTokenIn: { symbol: "USDC", decimals: 6, amount: "100000000" },
      dstChainTokenOut: { symbol: "USDC", decimals: 6, amount: "99920000" },
      costsDetails: []
    }
  }), { status: 200, headers: { "content-type": "application/json" } });
  const bad = await callJson("/api/bridge/quote?provider=debridge&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(bad.response.status, 502);
  assert.equal(bad.body.error.code, "FEE_NOT_APPLIED");
});

test("LIVE: deBridge DLN Base USDC→Arbitrum USDC echoes 25 bps AffiliateFee", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/bridge/quote?provider=debridge&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "debridge");
  assert.equal(body.fee.bps, 25);
  assert.equal(body.fee.verified, true);
  assert.ok(BigInt(body.fee.amount) > 0n);
  assert.ok(BigInt(body.amountOutRaw) > 0n);
  console.log(`LIVE deBridge DLN: ${body.amountIn} Base USDC -> ${body.amountOut} Arb USDC; affFee=${body.fee.amountFormatted} USDC eta=${body.timeEstimateSeconds}s`);
});

test("LIVE: /api/bridge/compare runs Relay.link vs deBridge DLN vs Across in parallel and selects best rate", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/bridge/compare?originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.comparison.bothQuoted, true);
  assert.ok(["relay", "debridge", "across"].includes(body.bestProvider));
  assert.equal(body.providers.relay.fee?.verified, true, JSON.stringify(body.providers.relay));
  assert.equal(body.providers.debridge.fee?.verified, true, JSON.stringify(body.providers.debridge));
  assert.equal(body.providers.across.fee?.verified, true, JSON.stringify(body.providers.across));
  assert.equal(body.comparison.quotedCount, 3);
  console.log(`LIVE bridge compare 3-way (100 Base USDC->Arb USDC): winner=${body.bestProvider} out=${body.bestAmountOut} quoted=${body.comparison.providersQuoted.join(",")} spreadBps=${body.comparison.spreadBps}`);
});

// ---------------------------------------------------------------------------
// v2.2.0 New Rails: Across Protocol, ParaSwap / Velora v6.2, Mayan Swift v2
// ---------------------------------------------------------------------------

function acrossMock(overrides = {}) {
  return {
    id: "across-quote-1",
    crossSwapType: "bridgeableToBridgeable",
    inputAmount: "100000000",
    expectedOutputAmount: "99732839",
    minOutputAmount: "99732839",
    expectedFillTime: 1,
    inputToken: { symbol: "USDC", address: BASE_USDC, decimals: 6, chainId: 8453 },
    outputToken: { symbol: "USDC", address: ARB_USDC, decimals: 6, chainId: 42161 },
    fees: {
      total: {
        amount: "267200",
        details: {
          app: {
            amount: "249956",
            amountUsd: "0.24986",
            token: { symbol: "USDC", address: ARB_USDC, decimals: 6, chainId: 42161 }
          }
        }
      }
    },
    approvalTxns: [{ chainId: 8453, to: BASE_USDC, data: "0x095ea7b30000" }],
    swapTx: {
      chainId: 8453,
      to: "0x09aea4b2242abC8bb4BB78D537A67a245A7bEC64",
      data: `0xabcdef1234${EVM_FEE_RECEIVER.slice(2).toLowerCase()}0000`,
      value: "0"
    },
    ...overrides
  };
}

function paraswapPriceMock(overrides = {}) {
  return {
    priceRoute: {
      network: 8453,
      srcToken: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
      srcDecimals: 18,
      srcAmount: "10000000000000000",
      destToken: BASE_USDC,
      destDecimals: 6,
      destAmount: "25000000",
      destAmountAfterFee: "24937500",
      srcUSD: "25.00",
      destUSD: "24.94",
      gasCost: "180000",
      gasCostUSD: "0.002",
      side: "SELL",
      version: "6.2",
      contractAddress: "0x6a000f20005980200259b80c5102003040001068",
      tokenTransferProxy: "0x6a000f20005980200259b80c5102003040001068",
      partner: "moni",
      partnerFee: 0.25,
      ...overrides
    }
  };
}

function mayanQuoteMock(overrides = {}) {
  return {
    quotes: [
      {
        type: "SWIFT",
        swiftVersion: "V2",
        quoteId: "0xmayanquote123",
        effectiveAmountIn: 100,
        effectiveAmountIn64: "100000000",
        expectedAmountOut: 99.696845,
        expectedAmountOutBaseUnits: "99696845",
        minAmountOut: 99.696845,
        minAmountOutBaseUnits: "99696845",
        referrerBps: 25,
        referrerFeeUsd: 0.25,
        etaSeconds: 3,
        deadline64: "1797309435",
        swiftMayanContract: "mayan34VedncxdK2XobtvWFDXQASUTBXhUVzt2kKgny",
        toTokenPrice: 1.0,
        fromToken: { symbol: "USDC", mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", decimals: 6 },
        toToken: { symbol: "USDC", contract: BASE_USDC, decimals: 6 },
        ...overrides
      }
    ]
  };
}

test("v2.2 fee verifiers fail closed on Across, ParaSwap/Velora v6.2, and Mayan Swift v2", () => {
  // Across
  assert.equal(verifyAcrossFee(acrossMock()).ok, true);
  assert.equal(verifyAcrossFee(acrossMock({ fees: { total: { details: {} } } })).ok, false);
  assert.equal(verifyAcrossFee(acrossMock({ fees: { total: { details: { app: { amount: "0" } } } } })).ok, false);
  assert.equal(verifyAcrossFee(acrossMock({ swapTx: { to: "0x09aea4b2242abC8bb4BB78D537A67a245A7bEC64", data: "0x" } })).ok, false);

  // ParaSwap
  const validPr = paraswapPriceMock().priceRoute;
  assert.equal(verifyParaswapFee(validPr).ok, true);
  assert.equal(verifyParaswapFee({ ...validPr, partnerFee: 0 }).ok, false);
  assert.equal(verifyParaswapFee({ ...validPr, partner: "other" }).ok, false);
  assert.equal(verifyParaswapFee(validPr, { to: "0x6a000f20005980200259b80c5102003040001068", data: `0x1234${EVM_FEE_RECEIVER.slice(2).toLowerCase()}` }).ok, true);
  assert.equal(verifyParaswapFee(validPr, { to: "0x6a000f20005980200259b80c5102003040001068", data: "0x1234deadbeef" }).ok, false);

  // Mayan
  assert.equal(verifyMayanFee(mayanQuoteMock()).ok, true);
  assert.equal(verifyMayanFee(mayanQuoteMock({ referrerBps: 0 })).ok, false);
  assert.equal(verifyMayanFee(mayanQuoteMock({ type: "WH" })).ok, false);
  assert.equal(verifyMayanFee({ quotes: [] }).ok, false);
});

test("Across Protocol bridge quote injects appFee=0.0025 + appFeeRecipient and fails closed", async (t) => {
  let seenUrl = "";
  withFetch(t, async (url) => {
    seenUrl = url;
    return json(acrossMock());
  });
  const { response, body } = await callJson("/api/bridge/quote?provider=across&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.protocol, "across");
  assert.equal(body.fee.bps, ACROSS_FEE_BPS);
  assert.equal(body.fee.receiver, EVM_FEE_RECEIVER);
  assert.equal(body.fee.verified, true);
  assert.equal(body.amountOutRaw, "99732839");
  assert.ok(body.swapTx.data.startsWith("0x"));
  const parsed = new URL(seenUrl);
  assert.equal(parsed.searchParams.get("appFee"), "0.0025");
  assert.equal(parsed.searchParams.get("appFeeRecipient"), EVM_FEE_RECEIVER);
  assert.equal(parsed.searchParams.get("tradeType"), "exactInput");

  // Native ETH resolves to 0x0000... for Across
  await callJson("/api/bridge/quote?provider=across&originChain=base&destinationChain=arbitrum&originCurrency=ETH&destinationCurrency=USDC&amount=0.05");
  assert.equal(new URL(seenUrl).searchParams.get("inputToken"), "0x0000000000000000000000000000000000000000");

  // Fail-closed when fees.total.details.app is missing
  withFetch(t, async () => json(acrossMock({ fees: { total: { details: {} } } })));
  const bad = await callJson("/api/bridge/quote?provider=across&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(bad.response.status, 502);
  assert.equal(bad.body.error.code, "FEE_NOT_APPLIED");
});

test("ParaSwap / Velora Augustus v6.2 quote, build (isDirectFeeTransfer=true), fail-closed, and /api/swap/compare", async (t) => {
  let seenPriceUrl = "";
  let seenTxBody = null;
  withFetch(t, async (url, init) => {
    if (url.startsWith("https://api.paraswap.io/prices")) {
      seenPriceUrl = url;
      return json(paraswapPriceMock());
    }
    if (url.startsWith("https://api.paraswap.io/transactions/8453")) {
      seenTxBody = JSON.parse(init.body);
      return json({
        from: EVM_SENDER,
        to: "0x6a000f20005980200259b80c5102003040001068",
        value: "10000000000000000",
        data: `0xabcdef${EVM_FEE_RECEIVER.slice(2).toLowerCase()}9999`,
        chainId: 8453
      });
    }
    if (url.startsWith("https://aggregator-api.kyberswap.com/base/api/v1/routes")) {
      return json({
        code: 0,
        data: {
          routerAddress: "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5",
          routeSummary: {
            tokenIn: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
            tokenOut: BASE_USDC,
            amountIn: "10000000000000000",
            amountOut: "24900000",
            amountInUsd: "25.00",
            amountOutUsd: "24.90",
            extraFee: { feeAmount: "20", feeReceiver: EVM_FEE_RECEIVER, isInBps: true, chargeFeeBy: "currency_in" }
          }
        }
      });
    }
    throw new Error(`Unexpected URL: ${url}`);
  });

  const q = await callJson("/api/quote?provider=paraswap&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(q.response.status, 200, JSON.stringify(q.body));
  assert.equal(q.body.protocol, "paraswap");
  assert.equal(q.body.amountOutRaw, "24937500");
  assert.equal(q.body.fee.bps, PARASWAP_FEE_BPS);
  assert.equal(q.body.fee.isDirectFeeTransfer, true);
  assert.equal(q.body.fee.verified, true);
  const pu = new URL(seenPriceUrl);
  assert.equal(pu.searchParams.get("version"), "6.2");
  assert.equal(pu.searchParams.get("partner"), "moni");
  assert.equal(pu.searchParams.get("partnerAddress"), EVM_FEE_RECEIVER);
  assert.equal(pu.searchParams.get("partnerFeeBps"), "25");
  assert.equal(pu.searchParams.get("isDirectFeeTransfer"), "true");

  // Build with provider=paraswap
  const b = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", provider: "paraswap", priceRoute: q.body.priceRoute, sender: EVM_SENDER })
  });
  assert.equal(b.response.status, 200, JSON.stringify(b.body));
  assert.equal(b.body.protocol, "paraswap");
  assert.equal(b.body.feeDisclosed.isDirectFeeTransfer, true);
  assert.equal(seenTxBody.isDirectFeeTransfer, true);
  assert.equal(seenTxBody.partnerFeeBps, 25);
  assert.equal(seenTxBody.partnerAddress, EVM_FEE_RECEIVER);

  // Compare KyberSwap (24900000) vs ParaSwap (24937500) -> ParaSwap wins
  const cmp = await callJson("/api/swap/compare?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(cmp.response.status, 200, JSON.stringify(cmp.body));
  assert.equal(cmp.body.bestProvider, "paraswap");
  assert.equal(cmp.body.bestAmountOutRaw, "24937500");
  assert.equal(cmp.body.comparison.bothQuoted, true);

  // Fail-closed when partnerFee is stripped
  withFetch(t, async () => json(paraswapPriceMock({ partnerFee: 0 })));
  const bad = await callJson("/api/quote?provider=paraswap&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(bad.response.status, 502);
  assert.equal(bad.body.error.code, "FEE_NOT_APPLIED");
});

test("Mayan Finance Swift v2 quote injects referrer/referrerEvm/referrerBps=25 and participates in Solana->EVM bridgeCompare", async (t) => {
  let seenMayanUrl = "";
  withFetch(t, async (url) => {
    if (url.startsWith("https://price-api.mayan.finance/v3/quote")) {
      seenMayanUrl = url;
      return json(mayanQuoteMock({ expectedAmountOutBaseUnits: "99800000", expectedAmountOut: 99.8 }));
    }
    if (url.startsWith("https://api.relay.link/quote")) {
      return json({
        steps: [{ id: "deposit", items: [{ data: { to: "0x0" } }] }],
        fees: { app: { amount: "250000", amountFormatted: "0.25", amountUsd: "0.25" } },
        details: { currencyIn: { amount: "100000000", amountFormatted: "100" }, currencyOut: { amount: "99700000", amountFormatted: "99.7" } }
      });
    }
    if (url.startsWith("https://dln.debridge.finance/v1.0/dln/order")) {
      return json({
        estimation: {
          srcChainTokenIn: { symbol: "USDC", decimals: 6, amount: "100000000" },
          dstChainTokenOut: { symbol: "USDC", decimals: 6, amount: "99650000" },
          costsDetails: [{ type: "AffiliateFee", payload: { feeBps: "25", feeAmount: "250000" } }]
        }
      });
    }
    throw new Error(`Unexpected URL: ${url}`);
  });

  const q = await callJson("/api/bridge/quote?provider=mayan&originChain=solana&destinationChain=base&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(q.response.status, 200, JSON.stringify(q.body));
  assert.equal(q.body.protocol, "mayan");
  assert.equal(q.body.swiftVersion, "V2");
  assert.equal(q.body.fee.bps, MAYAN_FEE_BPS);
  assert.equal(q.body.fee.referrer, SOL_FEE_RECEIVER);
  assert.equal(q.body.fee.referrerEvm, EVM_FEE_RECEIVER);
  assert.equal(q.body.fee.verified, true);
  const mu = new URL(seenMayanUrl);
  assert.equal(mu.searchParams.get("sdkVersion"), "13_0_0");
  assert.equal(mu.searchParams.get("swift"), "true");
  assert.equal(mu.searchParams.get("referrer"), SOL_FEE_RECEIVER);
  assert.equal(mu.searchParams.get("referrerEvm"), EVM_FEE_RECEIVER);
  assert.equal(mu.searchParams.get("referrerBps"), "25");

  // Solana -> Base bridgeCompare includes Mayan Swift v2 and picks highest amountOutRaw (99800000)
  const cmp = await callJson("/api/bridge/compare?originChain=solana&destinationChain=base&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(cmp.response.status, 200, JSON.stringify(cmp.body));
  assert.equal(cmp.body.bestProvider, "mayan");
  assert.equal(cmp.body.bestAmountOutRaw, "99800000");
  assert.deepEqual(cmp.body.comparison.providersQuoted, ["relay", "debridge", "mayan"]);

  // Fail-closed when referrerBps is 0
  withFetch(t, async () => json(mayanQuoteMock({ referrerBps: 0 })));
  const bad = await callJson("/api/bridge/quote?provider=mayan&originChain=solana&destinationChain=base&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(bad.response.status, 502);
  assert.equal(bad.body.error.code, "FEE_NOT_APPLIED");
});

test("EVM bridgeCompare runs 3 providers (Relay + deBridge + Across) and picks strictly highest amountOutRaw", async (t) => {
  withFetch(t, async (url) => {
    if (url.startsWith("https://api.relay.link/quote")) {
      return json({
        steps: [{ id: "deposit", items: [{ data: { to: "0x0" } }] }],
        fees: { app: { amount: "250000", amountFormatted: "0.25", amountUsd: "0.25" } },
        details: { currencyIn: { amount: "100000000", amountFormatted: "100" }, currencyOut: { amount: "99600000", amountFormatted: "99.6" } }
      });
    }
    if (url.startsWith("https://dln.debridge.finance/v1.0/dln/order")) {
      return json({
        estimation: {
          srcChainTokenIn: { symbol: "USDC", decimals: 6, amount: "100000000" },
          dstChainTokenOut: { symbol: "USDC", decimals: 6, amount: "99650000" },
          costsDetails: [{ type: "AffiliateFee", payload: { feeBps: "25", feeAmount: "250000" } }]
        }
      });
    }
    if (url.startsWith("https://app.across.to/api/swap/approval")) {
      return json(acrossMock({ expectedOutputAmount: "99732839" }));
    }
    throw new Error(`Unexpected URL: ${url}`);
  });
  const cmp = await callJson("/api/bridge/compare?originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(cmp.response.status, 200, JSON.stringify(cmp.body));
  assert.equal(cmp.body.bestProvider, "across");
  assert.equal(cmp.body.bestAmountOutRaw, "99732839");
  assert.deepEqual(cmp.body.comparison.providersQuoted, ["relay", "debridge", "across"]);
});

test("LIVE: Across Protocol Base USDC→Arbitrum USDC echoes nonzero 25 bps appFee and swapTx.data", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/bridge/quote?provider=across&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "across");
  assert.equal(body.fee.bps, 25);
  assert.equal(body.fee.verified, true);
  assert.ok(BigInt(body.fee.amount) > 0n);
  assert.ok(BigInt(body.amountOutRaw) > 0n);
  assert.ok(typeof body.swapTx.data === "string" && body.swapTx.data.startsWith("0x") && body.swapTx.data.length > 2);
  console.log(`LIVE Across: ${body.amountIn} Base USDC -> ${body.amountOut} Arb USDC; appFee=${body.fee.amountFormatted} ${body.fee.currency} ($${body.fee.amountUsd}) fill=${body.timeEstimateSeconds}s swapTxTo=${body.swapTx.to}`);
});

test("LIVE: ParaSwap / Velora Augustus v6.2 Base ETH→USDC quote + build embeds direct fee receiver", { skip: SKIP_LIVE }, async () => {
  const q = await callJson("/api/quote?provider=paraswap&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(q.response.status, 200, JSON.stringify(q.body));
  assert.equal(q.body.ok, true);
  assert.equal(q.body.protocol, "paraswap");
  assert.equal(q.body.fee.bps, 25);
  assert.equal(q.body.fee.isDirectFeeTransfer, true);
  assert.equal(q.body.fee.verified, true);
  assert.ok(BigInt(q.body.amountOutRaw) > 0n);

  const b = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chain: "base",
      provider: "paraswap",
      priceRoute: q.body.priceRoute,
      sender: "0x000000000000000000000000000000000000dEaD"
    })
  });
  assert.equal(b.response.status, 200, JSON.stringify(b.body));
  assert.equal(b.body.ok, true);
  assert.equal(b.body.protocol, "paraswap");
  assert.ok(b.body.data.toLowerCase().includes(EVM_FEE_RECEIVER.slice(2).toLowerCase()));
  console.log(`LIVE ParaSwap v${q.body.version}: ${q.body.amountIn} Base ETH -> ${q.body.amountOut} USDC (net); to=${b.body.to} calldata=${(b.body.data.length - 2) / 2}B directFeeEmbedded=true`);
});

test("LIVE: /api/swap/compare compares KyberSwap vs ParaSwap on Base ETH→USDC", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/swap/compare?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.comparison.bothQuoted, true);
  assert.ok(["kyberswap", "paraswap"].includes(body.bestProvider));
  assert.equal(body.providers.kyberswap.fee.verified, true);
  assert.equal(body.providers.paraswap.fee.verified, true);
  console.log(`LIVE swap compare (0.01 Base ETH->USDC): winner=${body.bestProvider} out=${body.bestAmountOut} kyber=${body.providers.kyberswap.amountOut} paraswap=${body.providers.paraswap.amountOut} spreadBps=${body.comparison.spreadBps}`);
});

test("LIVE: Mayan Finance Swift v2 Solana USDC→Base USDC echoes referrerBps=25", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/bridge/quote?provider=mayan&originChain=solana&destinationChain=base&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "mayan");
  assert.equal(body.swiftVersion, "V2");
  assert.equal(body.fee.bps, 25);
  assert.equal(body.fee.verified, true);
  assert.ok(BigInt(body.amountOutRaw) > 0n);
  console.log(`LIVE Mayan Swift v2: ${body.amountIn} Solana USDC -> ${body.amountOut} Base USDC; referrerBps=${body.fee.bps} eta=${body.timeEstimateSeconds}s quoteId=${body.quoteId}`);
});

test("LIVE: /api/bridge/compare on Solana USDC→Base USDC includes Mayan Swift v2", { skip: SKIP_LIVE }, async () => {
  const { response, body } = await callJson("/api/bridge/compare?originChain=solana&destinationChain=base&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.providers.mayan.ok, true);
  assert.equal(body.providers.mayan.fee.verified, true);
  assert.ok(body.comparison.providersQuoted.includes("mayan"));
  console.log(`LIVE bridge compare (100 Sol USDC->Base USDC): winner=${body.bestProvider} out=${body.bestAmountOut} quoted=${body.comparison.providersQuoted.join(",")} spreadBps=${body.comparison.spreadBps}`);
});

// ---------------------------------------------------------------------------
// v2.3.0 New Rails: LI.FI (25 bps integratorFee) & 0x Swap API v2 (25 bps)
// ---------------------------------------------------------------------------

function lifiMock(overrides = {}) {
  return {
    id: "lifi-quote-1",
    type: "lifi",
    tool: "stargateV2",
    integrator: LIFI_INTEGRATOR,
    fee: Number(LIFI_FEE),
    action: {
      fromChainId: 8453,
      toChainId: 42161,
      fromAmount: "100000000",
      fromToken: { address: BASE_USDC, symbol: "USDC", decimals: 6 },
      toToken: { address: ARB_USDC, symbol: "USDC", decimals: 6 }
    },
    estimate: {
      fromAmount: "100000000",
      fromAmountUSD: "100.00",
      toAmount: "99780000",
      toAmountMin: "99280000",
      toAmountUSD: "99.78",
      approvalAddress: "0x1231DEB6f5749EF6cE6943a275A1D3E7486F4EaE",
      executionDuration: 22,
      feeCosts: [
        {
          name: "LIFI Fixed Fee",
          amount: "250000",
          amountUSD: "0.25",
          token: { address: BASE_USDC, symbol: "USDC", decimals: 6 },
          feeSplit: {
            integratorFee: "250000",
            lifiFee: "0",
            recipients: [
              { name: "moni", fee: "250000" }
            ]
          }
        }
      ],
      gasCosts: []
    },
    transactionRequest: {
      to: "0x1231DEB6f5749EF6cE6943a275A1D3E7486F4EaE",
      data: "0xdeadbeef1234567890",
      value: "0x0",
      chainId: 8453,
      gasLimit: "220000",
      gasPrice: "100000000"
    },
    ...overrides
  };
}

function zeroxMock(overrides = {}) {
  return {
    liquidityAvailable: true,
    sellToken: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
    buyToken: BASE_USDC,
    sellAmount: "10000000000000000",
    buyAmount: "15250000",
    minBuyAmount: "15173750",
    allowanceTarget: "0x0000000000001fF3684f28c67538d4D072C22734",
    gas: "185000",
    gasPrice: "10000000",
    totalNetworkFee: "1850000000000",
    zid: "0x-zid-test-1",
    fees: {
      integratorFee: {
        amount: "38125",
        token: BASE_USDC,
        type: "volume"
      },
      zeroExFee: null,
      gasFee: null
    },
    transaction: {
      to: "0x0000000000001fF3684f28c67538d4D072C22734",
      data: "0xabcdef1234567890",
      value: "10000000000000000",
      gas: "185000",
      gasPrice: "10000000"
    },
    ...overrides
  };
}

test("v2.3 fee verifiers fail closed on LI.FI and 0x Swap API v2", () => {
  // LI.FI
  assert.equal(verifyLifiFee(lifiMock()).ok, true);
  // Valid without recipients array when integrator & fee match and integratorFee > 0
  const noRecipients = lifiMock();
  delete noRecipients.estimate.feeCosts[0].feeSplit.recipients;
  assert.equal(verifyLifiFee(noRecipients).ok, true);
  // Reject missing feeCosts
  assert.equal(verifyLifiFee(lifiMock({ estimate: { toAmount: "99780000", feeCosts: [] } })).ok, false);
  // Reject zero integratorFee
  const zeroFee = lifiMock();
  zeroFee.estimate.feeCosts[0].feeSplit.integratorFee = "0";
  assert.equal(verifyLifiFee(zeroFee).ok, false);
  // Reject wrong recipient name
  const wrongRecipient = lifiMock();
  wrongRecipient.estimate.feeCosts[0].feeSplit.recipients = [{ name: "attacker", fee: "250000" }];
  assert.equal(verifyLifiFee(wrongRecipient).ok, false);
  // Reject zero recipient fee
  const zeroRecipientFee = lifiMock();
  zeroRecipientFee.estimate.feeCosts[0].feeSplit.recipients = [{ name: "moni", fee: "0" }];
  assert.equal(verifyLifiFee(zeroRecipientFee).ok, false);
  // Reject tampered top-level integrator
  assert.equal(verifyLifiFee(lifiMock({ integrator: "other" })).ok, false);
  // Reject zero toAmount
  const zeroOut = lifiMock();
  zeroOut.estimate.toAmount = "0";
  assert.equal(verifyLifiFee(zeroOut).ok, false);
  // Reject missing/empty transactionRequest.data
  assert.equal(verifyLifiFee(lifiMock({ transactionRequest: { to: "0x1231DEB6f5749EF6cE6943a275A1D3E7486F4EaE", data: "0x" } })).ok, false);
  assert.equal(verifyLifiFee(lifiMock({ transactionRequest: null })).ok, false);

  // 0x Swap API v2
  assert.equal(verifyZeroXFee(zeroxMock(), { requireTx: false }).ok, true);
  assert.equal(verifyZeroXFee(zeroxMock(), { requireTx: true }).ok, true);
  // Reject liquidityAvailable=false
  assert.equal(verifyZeroXFee(zeroxMock({ liquidityAvailable: false }), { requireTx: false }).ok, false);
  // Reject missing or zero integratorFee
  assert.equal(verifyZeroXFee(zeroxMock({ fees: {} }), { requireTx: false }).ok, false);
  assert.equal(verifyZeroXFee(zeroxMock({ fees: { integratorFee: { amount: "0", token: BASE_USDC, type: "volume" } } }), { requireTx: false }).ok, false);
  // Reject zero buyAmount
  assert.equal(verifyZeroXFee(zeroxMock({ buyAmount: "0" }), { requireTx: false }).ok, false);
  // Reject missing tx when requireTx=true
  assert.equal(verifyZeroXFee(zeroxMock({ transaction: null }), { requireTx: true }).ok, false);
  assert.equal(verifyZeroXFee(zeroxMock({ transaction: { to: "0x0000000000001fF3684f28c67538d4D072C22734", data: "0x" } }), { requireTx: true }).ok, false);
  // Missing tx is allowed for /price (requireTx=false)
  assert.equal(verifyZeroXFee(zeroxMock({ transaction: null }), { requireTx: false }).ok, true);
});

test("LI.FI bridge quote requires LIFI_API_KEY (503), injects integrator=moni & fee=0.0025, and fails closed", async (t) => {
  // 503 when LIFI_API_KEY is absent
  noFetch(t);
  const unconf = await callJson("/api/bridge/quote?provider=lifi&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100");
  assert.equal(unconf.response.status, 503);
  assert.equal(unconf.body.error.code, "LIFI_NOT_CONFIGURED");

  // Valid quote with LIFI_API_KEY in env
  let seenUrl = null;
  let seenHeaders = null;
  withFetch(t, async (url, init) => {
    seenUrl = new URL(url);
    seenHeaders = init.headers || {};
    return json(lifiMock());
  });
  const env = { LIFI_API_KEY: "lifi-unit-test-key" };
  const { response, body } = await callJson(
    `/api/bridge/quote?provider=lifi&originChain=base&destinationChain=arbitrum&originCurrency=ETH&destinationCurrency=USDC&amount=0.1&user=${EVM_SENDER}&recipient=${EVM_SENDER}&slippageBps=50`,
    {},
    env
  );
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.equal(body.ok, true);
  assert.equal(body.protocol, "lifi");
  assert.equal(body.tool, "stargateV2");
  assert.equal(body.fee.bps, LIFI_FEE_BPS);
  assert.equal(body.fee.integrator, "moni");
  assert.equal(body.fee.verified, true);
  assert.equal(body.amountOutRaw, "99780000");
  assert.equal(body.transactionRequest.to, "0x1231DEB6f5749EF6cE6943a275A1D3E7486F4EaE");
  assert.equal(seenUrl.origin + seenUrl.pathname, "https://li.quest/v1/quote");
  assert.equal(seenUrl.searchParams.get("fromChain"), "8453");
  assert.equal(seenUrl.searchParams.get("toChain"), "42161");
  assert.equal(seenUrl.searchParams.get("fromToken"), "0x0000000000000000000000000000000000000000");
  assert.equal(seenUrl.searchParams.get("toToken"), ARB_USDC);
  assert.equal(seenUrl.searchParams.get("fromAddress"), EVM_SENDER);
  assert.equal(seenUrl.searchParams.get("toAddress"), EVM_SENDER);
  assert.equal(seenUrl.searchParams.get("integrator"), "moni");
  assert.equal(seenUrl.searchParams.get("fee"), "0.0025");
  assert.equal(seenUrl.searchParams.get("slippage"), "0.005");
  assert.equal(seenHeaders["x-lifi-api-key"], "lifi-unit-test-key");

  // Reject non-EVM chain on LI.FI
  const nonEvm = await callJson("/api/bridge/quote?provider=lifi&originChain=solana&destinationChain=base&originCurrency=USDC&destinationCurrency=USDC&amount=100", {}, env);
  assert.equal(nonEvm.response.status, 400);
  assert.equal(nonEvm.body.error.code, "LIFI_UNSUPPORTED_CHAIN");

  // Fail-closed when integratorFee is zeroed
  const badMock = lifiMock();
  badMock.estimate.feeCosts[0].feeSplit.integratorFee = "0";
  withFetch(t, async () => json(badMock));
  const bad = await callJson("/api/bridge/quote?provider=lifi&originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100", {}, env);
  assert.equal(bad.response.status, 502);
  assert.equal(bad.body.error.code, "FEE_NOT_APPLIED");
});

test("EVM bridgeCompare runs 4 providers (Relay + deBridge + Across + LI.FI) when LIFI_API_KEY is set", async (t) => {
  let lifiCalled = false;
  withFetch(t, async (url, init) => {
    if (url.startsWith("https://api.relay.link/quote")) {
      return json({
        steps: [{ id: "deposit", items: [{ data: { to: "0x0" } }] }],
        fees: { app: { amount: "250000", amountFormatted: "0.25", amountUsd: "0.25" } },
        details: { currencyIn: { amount: "100000000", amountFormatted: "100" }, currencyOut: { amount: "99600000", amountFormatted: "99.6" } }
      });
    }
    if (url.startsWith("https://dln.debridge.finance/v1.0/dln/order")) {
      return json({
        estimation: {
          srcChainTokenIn: { symbol: "USDC", decimals: 6, amount: "100000000" },
          dstChainTokenOut: { symbol: "USDC", decimals: 6, amount: "99650000" },
          costsDetails: [{ type: "AffiliateFee", payload: { feeBps: "25", feeAmount: "250000" } }]
        }
      });
    }
    if (url.startsWith("https://app.across.to/api/swap/approval")) {
      return json(acrossMock({ expectedOutputAmount: "99710000" }));
    }
    if (url.startsWith("https://li.quest/v1/quote")) {
      lifiCalled = true;
      assert.equal(init.headers["x-lifi-api-key"], "lifi-4way-key");
      return json(lifiMock()); // toAmount = 99780000 (strictly highest)
    }
    throw new Error(`Unexpected URL: ${url}`);
  });

  const cmp = await callJson(
    "/api/bridge/compare?originChain=base&destinationChain=arbitrum&originCurrency=USDC&destinationCurrency=USDC&amount=100",
    {},
    { LIFI_API_KEY: "lifi-4way-key" }
  );
  assert.equal(cmp.response.status, 200, JSON.stringify(cmp.body));
  assert.equal(lifiCalled, true);
  assert.equal(cmp.body.bestProvider, "lifi");
  assert.equal(cmp.body.bestAmountOutRaw, "99780000");
  assert.equal(cmp.body.comparison.quotedCount, 4);
  assert.deepEqual(cmp.body.comparison.providersQuoted, ["relay", "debridge", "across", "lifi"]);
  assert.equal(cmp.body.providers.lifi.fee.verified, true);
});

test("0x Swap API v2 quote (/price), build (/quote), 503 when unconfigured, and fail-closed", async (t) => {
  // 503 when ZEROX_API_KEY is absent
  noFetch(t);
  const unconfQ = await callJson("/api/quote?provider=0x&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01");
  assert.equal(unconfQ.response.status, 503);
  assert.equal(unconfQ.body.error.code, "ZEROX_NOT_CONFIGURED");

  const unconfB = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", provider: "0x", tokenIn: "ETH", tokenOut: "USDC", amountIn: "0.01", sender: EVM_SENDER })
  });
  assert.equal(unconfB.response.status, 503);
  assert.equal(unconfB.body.error.code, "ZEROX_NOT_CONFIGURED");

  // Valid quote (/price) and build (/quote) with ZEROX_API_KEY in env
  const env = { ZEROX_API_KEY: "zerox-unit-test-key" };
  let lastUrl = null;
  let lastHeaders = null;
  withFetch(t, async (url, init) => {
    lastUrl = new URL(url);
    lastHeaders = init.headers || {};
    if (lastUrl.pathname === "/swap/allowance-holder/price") {
      const mock = zeroxMock();
      delete mock.transaction;
      return json(mock);
    }
    if (lastUrl.pathname === "/swap/allowance-holder/quote") {
      return json(zeroxMock());
    }
    throw new Error(`Unexpected URL: ${url}`);
  });

  const q = await callJson("/api/quote?provider=0x&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01", {}, env);
  assert.equal(q.response.status, 200, JSON.stringify(q.body));
  assert.equal(q.body.ok, true);
  assert.equal(q.body.protocol, "0x");
  assert.equal(q.body.amountOutRaw, "15250000");
  assert.equal(q.body.fee.bps, ZEROX_FEE_BPS);
  assert.equal(q.body.fee.receiver, EVM_FEE_RECEIVER);
  assert.equal(q.body.fee.verified, true);
  assert.equal(q.body.allowanceTarget, "0x0000000000001fF3684f28c67538d4D072C22734");
  assert.equal(lastUrl.origin + lastUrl.pathname, "https://api.0x.org/swap/allowance-holder/price");
  assert.equal(lastUrl.searchParams.get("chainId"), "8453");
  assert.equal(lastUrl.searchParams.get("sellToken"), "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE");
  assert.equal(lastUrl.searchParams.get("buyToken"), BASE_USDC);
  assert.equal(lastUrl.searchParams.get("sellAmount"), "10000000000000000");
  assert.equal(lastUrl.searchParams.get("swapFeeRecipient"), EVM_FEE_RECEIVER);
  assert.equal(lastUrl.searchParams.get("swapFeeBps"), "25");
  assert.equal(lastUrl.searchParams.get("swapFeeToken"), BASE_USDC);
  assert.equal(lastHeaders["0x-api-key"], "zerox-unit-test-key");
  assert.equal(lastHeaders["0x-version"], "v2");

  // Provider alias "zerox"
  const qAlias = await callJson("/api/quote?provider=zerox&chain=base&tokenIn=USDC&tokenOut=ETH&amountIn=10", {}, env);
  assert.equal(qAlias.response.status, 200);
  assert.equal(lastUrl.searchParams.get("swapFeeToken"), BASE_USDC);

  // Build (/quote with taker)
  const b = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chain: "base",
      provider: "0x",
      tokenIn: "ETH",
      tokenOut: "USDC",
      amountIn: "0.01",
      sender: EVM_SENDER,
      slippageBps: 50
    })
  }, env);
  assert.equal(b.response.status, 200, JSON.stringify(b.body));
  assert.equal(b.body.ok, true);
  assert.equal(b.body.protocol, "0x");
  assert.equal(b.body.to, "0x0000000000001fF3684f28c67538d4D072C22734");
  assert.equal(b.body.data, "0xabcdef1234567890");
  assert.equal(b.body.value, "10000000000000000");
  assert.equal(b.body.feeDisclosed.bps, 25);
  assert.equal(b.body.feeDisclosed.verified, true);
  assert.equal(lastUrl.origin + lastUrl.pathname, "https://api.0x.org/swap/allowance-holder/quote");
  assert.equal(lastUrl.searchParams.get("taker"), EVM_SENDER);
  assert.equal(lastUrl.searchParams.get("slippageBps"), "50");
  assert.equal(lastHeaders["0x-api-key"], "zerox-unit-test-key");
  assert.equal(lastHeaders["0x-version"], "v2");

  // Fail-closed on missing integratorFee
  withFetch(t, async () => json(zeroxMock({ fees: { integratorFee: { amount: "0", token: BASE_USDC, type: "volume" } } })));
  const badFee = await callJson("/api/quote?provider=0x&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01", {}, env);
  assert.equal(badFee.response.status, 502);
  assert.equal(badFee.body.error.code, "FEE_NOT_APPLIED");

  // Fail-closed on /build missing transaction
  withFetch(t, async () => json(zeroxMock({ transaction: null })));
  const badTx = await callJson("/api/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chain: "base", provider: "0x", tokenIn: "ETH", tokenOut: "USDC", amountIn: "0.01", sender: EVM_SENDER })
  }, env);
  assert.equal(badTx.response.status, 502);
  assert.equal(badTx.body.error.code, "FEE_NOT_APPLIED");

  // liquidityAvailable: false -> 502 NO_ROUTE
  withFetch(t, async () => json(zeroxMock({ liquidityAvailable: false })));
  const noLiq = await callJson("/api/quote?provider=0x&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01", {}, env);
  assert.equal(noLiq.response.status, 502);
  assert.equal(noLiq.body.error.code, "NO_ROUTE");
});

test("EVM swapCompare runs 3 providers (KyberSwap + ParaSwap + 0x) when ZEROX_API_KEY is set", async (t) => {
  let zeroxCalled = false;
  withFetch(t, async (url, init) => {
    if (url.startsWith("https://aggregator-api.kyberswap.com/")) {
      return json(kyberQuote({ amountOut: "15000000" }));
    }
    if (url.startsWith("https://api.paraswap.io/prices")) {
      return json(paraswapPriceMock({ destAmount: "15137844", destAmountAfterFee: "15100000" }));
    }
    if (url.startsWith("https://api.0x.org/swap/allowance-holder/price")) {
      zeroxCalled = true;
      assert.equal(init.headers["0x-api-key"], "zerox-3way-key");
      assert.equal(init.headers["0x-version"], "v2");
      return json(zeroxMock({ buyAmount: "15250000" })); // strictly highest
    }
    throw new Error(`Unexpected URL: ${url}`);
  });

  const cmp = await callJson(
    "/api/swap/compare?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01",
    {},
    { ZEROX_API_KEY: "zerox-3way-key" }
  );
  assert.equal(cmp.response.status, 200, JSON.stringify(cmp.body));
  assert.equal(zeroxCalled, true);
  assert.equal(cmp.body.bestProvider, "0x");
  assert.equal(cmp.body.bestAmountOutRaw, "15250000");
  assert.equal(cmp.body.comparison.quotedCount, 3);
  assert.equal(cmp.body.comparison.bothQuoted, true);
  assert.deepEqual(cmp.body.comparison.providersQuoted, ["kyberswap", "paraswap", "0x"]);
  assert.equal(cmp.body.providers["0x"].fee.verified, true);

  // provider=auto also routes through 3-way swapCompare with env
  const auto = await callJson(
    "/api/quote?provider=auto&chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01",
    {},
    { ZEROX_API_KEY: "zerox-3way-key" }
  );
  assert.equal(auto.response.status, 200);
  assert.equal(auto.body.protocol, "0x");
  assert.equal(auto.body.comparison.quotedCount, 3);
});

test("v2.3 /api/health, /api/fees, /llms.txt, and MCP forward env safely without leaking secrets", async (t) => {
  const env = { LIFI_API_KEY: "secret-lifi-never-leak", ZEROX_API_KEY: "secret-0x-never-leak" };

  // Unconfigured vs configured status on /api/health and /api/fees
  noFetch(t);
  const hOff = await callJson("/api/health");
  assert.equal(hOff.body.version, "2.3.0");
  assert.equal(hOff.body.railCount, 10);
  assert.equal(hOff.body.upstreams.lifi.configured, false);
  assert.equal(hOff.body.upstreams.zerox.configured, false);
  assert.equal(hOff.body.fees.lifi.configured, false);
  assert.equal(hOff.body.fees.zerox.configured, false);

  const hOn = await callJson("/api/health", {}, env);
  assert.equal(hOn.body.upstreams.lifi.configured, true);
  assert.equal(hOn.body.upstreams.zerox.configured, true);
  assert.equal(hOn.body.fees.lifi.bps, 25);
  assert.equal(hOn.body.fees.zerox.bps, 25);
  assert.doesNotMatch(JSON.stringify(hOn.body), /secret-lifi-never-leak|secret-0x-never-leak/);

  const fOn = await callJson("/api/fees", {}, env);
  assert.equal(fOn.body.lifi.configured, true);
  assert.equal(fOn.body.zerox.configured, true);
  assert.equal(fOn.body.lifi.integrator, "moni");
  assert.equal(fOn.body.zerox.version, "v2");
  assert.doesNotMatch(JSON.stringify(fOn.body), /secret-lifi-never-leak|secret-0x-never-leak/);

  const llms = await (await call("/llms.txt")).text();
  assert.match(llms, /AgentRoute v2\.3\.0/);
  assert.match(llms, /LI\.FI/);
  assert.match(llms, /0x Swap API v2/);

  // MCP tools/call threads env to 0x and LI.FI
  withFetch(t, async (url) => {
    if (url.startsWith("https://api.0x.org/swap/allowance-holder/price")) return json(zeroxMock());
    if (url.startsWith("https://li.quest/v1/quote")) return json(lifiMock());
    throw new Error(`Unexpected URL: ${url}`);
  });
  const mcpSwap = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 23,
      method: "tools/call",
      params: { name: "get_swap_quote", arguments: { chain: "base", tokenIn: "ETH", tokenOut: "USDC", amountIn: "0.01", provider: "0x" } }
    })
  }, env);
  assert.equal(mcpSwap.response.status, 200);
  assert.equal(mcpSwap.body.result.isError, false);
  assert.equal(mcpSwap.body.result.structuredContent.protocol, "0x");

  const mcpBridge = await callJson("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 24,
      method: "tools/call",
      params: { name: "get_cross_chain_bridge_quote", arguments: { originChain: "base", destinationChain: "arbitrum", originCurrency: "USDC", destinationCurrency: "USDC", amount: "100", provider: "lifi" } }
    })
  }, env);
  assert.equal(mcpBridge.response.status, 200);
  assert.equal(mcpBridge.body.result.isError, false);
  assert.equal(mcpBridge.body.result.structuredContent.protocol, "lifi");
});

test("programmatic bridge SEO pages, 404 invalid corridor, /robots.txt, and /sitemap.xml", async (t) => {
  noFetch(t);

  // 1) GET /bridge/solana-to-base
  const solBase = await call("/bridge/solana-to-base");
  assert.equal(solBase.status, 200);
  assert.match(solBase.headers.get("content-type") || "", /text\/html/);
  assert.match(solBase.headers.get("content-security-policy") || "", /cloudflareinsights\.com/);
  const solBaseHtml = await solBase.text();
  assert.match(solBaseHtml, /<title>Bridge Solana to Base/);
  assert.match(solBaseHtml, /<link rel="canonical" href="https:\/\/route\.monis\.dpdns\.org\/bridge\/solana-to-base">/);
  assert.match(solBaseHtml, /"@type":"WebApplication"/);
  assert.match(solBaseHtml, /Relay\.link/);
  assert.match(solBaseHtml, /Across Protocol/);
  assert.match(solBaseHtml, /deBridge DLN/);
  assert.match(solBaseHtml, /Mayan Swift/);
  assert.match(solBaseHtml, /LI\.FI/);
  assert.match(solBaseHtml, /25 bps/);
  assert.match(solBaseHtml, /\/\?mode=bridge&fromChain=solana&toChain=base&tokenIn=USDC&amount=100/);
  assert.match(solBaseHtml, /npx @moni73\/swap-widget bridge --from solana --to base --token USDC --amount 100/);
  // Contains 6–8 related corridor links (never linking to itself)
  const otherLinks = solBaseHtml.match(/href="\/bridge\/[a-z]+-to-[a-z]+"/g) || [];
  assert.ok(otherLinks.length >= 6 && otherLinks.length <= 8, `expected 6..8 related links, got ${otherLinks.length}`);
  assert.doesNotMatch(solBaseHtml, /href="\/bridge\/solana-to-base"/);

  // 2) GET /bridge/base-to-arbitrum
  const baseArb = await call("/bridge/base-to-arbitrum");
  assert.equal(baseArb.status, 200);
  assert.match(baseArb.headers.get("content-type") || "", /text\/html/);
  const baseArbHtml = await baseArb.text();
  assert.match(baseArbHtml, /<title>Bridge Base to Arbitrum/);
  assert.match(baseArbHtml, /<link rel="canonical" href="https:\/\/route\.monis\.dpdns\.org\/bridge\/base-to-arbitrum">/);
  assert.match(baseArbHtml, /\/\?mode=bridge&fromChain=base&toChain=arbitrum&tokenIn=USDC&amount=100/);
  assert.match(baseArbHtml, /npx @moni73\/swap-widget bridge --from base --to arbitrum --token USDC --amount 100/);

  // 3) Invalid corridor returns 404
  const bad = await call("/bridge/foo-to-bar");
  assert.equal(bad.status, 404);
  assert.match(bad.headers.get("content-type") || "", /text\/html/);
  const badHtml = await bad.text();
  assert.match(badHtml, /Bridge corridor not found/);

  // 4) GET /robots.txt
  const robots = await call("/robots.txt");
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /User-agent: \*/);
  assert.match(robotsText, /Sitemap: https:\/\/route\.monis\.dpdns\.org\/sitemap\.xml/);

  // 5) GET /sitemap.xml lists / + all 12 curated /bridge/<from>-to-<to> URLs
  const sm = await call("/sitemap.xml");
  assert.equal(sm.status, 200);
  assert.match(sm.headers.get("content-type") || "", /application\/xml/);
  const smXml = await sm.text();
  assert.match(smXml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(smXml, /<loc>https:\/\/route\.monis\.dpdns\.org\/<\/loc>/);
  for (const slug of [
    "base-to-arbitrum",
    "solana-to-base",
    "ethereum-to-base",
    "base-to-solana",
    "ethereum-to-arbitrum",
    "arbitrum-to-base",
    "solana-to-ethereum",
    "ethereum-to-solana",
    "base-to-optimism",
    "base-to-polygon",
    "arbitrum-to-solana",
    "polygon-to-base"
  ]) {
    assert.match(smXml, new RegExp(`<loc>https://route\\.monis\\.dpdns\\.org/bridge/${slug}</loc>`));
  }
});

test("GET /api/quote normalizes caller parameter aliases and numeric chainIds", async (t) => {
  const seenUrls = [];
  withFetch(t, async (url) => {
    seenUrls.push(url);
    if (url.includes("api.jup.ag/swap/v2/order")) {
      return json(jupOrder({ inAmount: "50000000" }));
    }
    return json(kyberQuote());
  });

  // 1) fromChain=8453 + fromToken + toToken + amount
  const baseAlias = await callJson("/api/quote?fromChain=8453&fromToken=ETH&toToken=USDC&amount=0.05");
  assert.equal(baseAlias.response.status, 200);
  assert.equal(baseAlias.body.ok, true);
  assert.equal(baseAlias.body.chain, "base");
  assert.equal(baseAlias.body.defaultShowcase, undefined);
  assert.match(seenUrls.at(-1), /\/base\/api\/v1\/routes/);
  assert.match(seenUrls.at(-1), /amountIn=50000000000000000/);

  // 2) srcChain=42161 + srcToken + dstToken + sellAmount
  const arbAlias = await callJson("/api/quote?srcChain=42161&srcToken=ETH&dstToken=USDC&sellAmount=0.02");
  assert.equal(arbAlias.response.status, 200);
  assert.equal(arbAlias.body.chain, "arbitrum");
  assert.match(seenUrls.at(-1), /\/arbitrum\/api\/v1\/routes/);
  assert.match(seenUrls.at(-1), /amountIn=20000000000000000/);

  // 3) network=137 + sellToken + buyToken + value
  const polyAlias = await callJson("/api/quote?network=137&sellToken=USDC&buyToken=WETH&value=10");
  assert.equal(polyAlias.response.status, 200);
  assert.equal(polyAlias.body.chain, "polygon");
  assert.match(seenUrls.at(-1), /\/polygon\/api\/v1\/routes/);
  assert.match(seenUrls.at(-1), /amountIn=10000000/);

  // 4) chainId=10 + from + to + amount
  const opAlias = await callJson("/api/quote?chainId=10&from=ETH&to=USDC&amount=0.01");
  assert.equal(opAlias.response.status, 200);
  assert.equal(opAlias.body.chain, "optimism");
  assert.match(seenUrls.at(-1), /\/optimism\/api\/v1\/routes/);

  // 5) chainId=1 (ethereum) and chainId=56 (bsc)
  const ethAlias = await callJson("/api/quote?chainId=1&fromToken=ETH&toToken=USDC&amount=0.01");
  assert.equal(ethAlias.response.status, 200);
  assert.equal(ethAlias.body.chain, "ethereum");
  const bscAlias = await callJson("/api/quote?chainId=56&fromToken=BNB&toToken=USDC&amount=0.01");
  assert.equal(bscAlias.response.status, 200);
  assert.equal(bscAlias.body.chain, "bsc");

  // 6) chainId=101 + inputMint + outputMint + amount (solana)
  const solAlias = await callJson("/api/quote?chainId=101&inputMint=SOL&outputMint=USDC&amount=0.05");
  assert.equal(solAlias.response.status, 200);
  assert.equal(solAlias.body.chain, "solana");
  assert.match(seenUrls.at(-1), /api\.jup\.ag\/swap\/v2\/order/);
  assert.match(seenUrls.at(-1), /amount=50000000/);
});

test("bare GET /api/quote defaults to Base ETH->USDC 0.05 showcase while preserving 400 validation", async (t) => {
  const seenUrls = [];
  withFetch(t, async (url) => {
    seenUrls.push(url);
    return json(kyberQuote());
  });

  // Bare /api/quote -> 200 with defaultShowcase: true
  const bare = await callJson("/api/quote");
  assert.equal(bare.response.status, 200);
  assert.equal(bare.body.ok, true);
  assert.equal(bare.body.chain, "base");
  assert.equal(bare.body.defaultShowcase, true);
  assert.match(seenUrls.at(-1), /\/base\/api\/v1\/routes/);
  assert.match(seenUrls.at(-1), /amountIn=50000000000000000/);

  // Partial or invalid alias inputs still return 400
  const partialMissing = await callJson("/api/quote?fromChain=8453&fromToken=ETH&toToken=USDC");
  assert.equal(partialMissing.response.status, 400);
  assert.equal(partialMissing.body.error.code, "MISSING_AMOUNT");

  const badChain = await callJson("/api/quote?fromChain=999999&fromToken=ETH&toToken=USDC&amount=0.05");
  assert.equal(badChain.response.status, 400);
  assert.equal(badChain.body.error.code, "UNSUPPORTED_CHAIN");

  const sameTok = await callJson("/api/quote?fromChain=8453&fromToken=USDC&toToken=USDC&amount=1");
  assert.equal(sameTok.response.status, 400);
  assert.equal(sameTok.body.error.code, "SAME_TOKEN");

  const negAmt = await callJson("/api/quote?fromChain=8453&fromToken=ETH&toToken=USDC&amount=-0.5");
  assert.equal(negAmt.response.status, 400);
  assert.equal(negAmt.body.error.code, "INVALID_AMOUNT");
});

test("GET /a94e7c3f8b214d609e5f1a3c7d82b4e6.txt serves exact IndexNow verification key", async (t) => {
  noFetch(t);
  const res = await call("/a94e7c3f8b214d609e5f1a3c7d82b4e6.txt");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.equal(await res.text(), "a94e7c3f8b214d609e5f1a3c7d82b4e6");
});

test("Wave 15A: 40 verified bridge corridors, >=43 sitemap URLs, FAQPage JSON-LD, Polygon/Solana CTAs, XSS 404, and /favicon.ico", async (t) => {
  noFetch(t);

  // 1) >= 40 curated corridors with valid RELAY_KNOWN_CHAINS & BRIDGE_SEO_CHAIN_META keys and unique from-to pairs
  assert.ok(BRIDGE_SEO_CORRIDORS.length >= 40, `expected >= 40 corridors, got ${BRIDGE_SEO_CORRIDORS.length}`);
  const seenPairs = new Set();
  for (const c of BRIDGE_SEO_CORRIDORS) {
    assert.ok(RELAY_KNOWN_CHAINS[c.from], `unknown origin chain in RELAY_KNOWN_CHAINS: ${c.from}`);
    assert.ok(RELAY_KNOWN_CHAINS[c.to], `unknown dest chain in RELAY_KNOWN_CHAINS: ${c.to}`);
    assert.ok(BRIDGE_SEO_CHAIN_META[c.from], `missing BRIDGE_SEO_CHAIN_META: ${c.from}`);
    assert.ok(BRIDGE_SEO_CHAIN_META[c.to], `missing BRIDGE_SEO_CHAIN_META: ${c.to}`);
    assert.notEqual(c.from, c.to, `self-bridge corridor not allowed: ${c.slug}`);
    const pair = `${c.from}-to-${c.to}`;
    assert.equal(c.slug, pair, `corridor slug mismatch: ${c.slug} vs ${pair}`);
    assert.ok(!seenPairs.has(pair), `duplicate corridor pair: ${pair}`);
    seenPairs.add(pair);
  }

  // All 10 Polymarket Polygon funding/withdrawal corridors must exist
  for (const required of [
    "base-to-polygon",
    "solana-to-polygon",
    "arbitrum-to-polygon",
    "ethereum-to-polygon",
    "optimism-to-polygon",
    "bsc-to-polygon",
    "polygon-to-base",
    "polygon-to-solana",
    "polygon-to-arbitrum",
    "polygon-to-ethereum"
  ]) {
    assert.ok(seenPairs.has(required), `missing required Polymarket corridor: ${required}`);
  }

  // 2) /sitemap.xml contains >= 43 URLs including all 40 corridors
  const sm = await call("/sitemap.xml");
  assert.equal(sm.status, 200);
  const smXml = await sm.text();
  const locs = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 43, `expected >= 43 sitemap URLs, got ${locs.length}`);
  for (const c of BRIDGE_SEO_CORRIDORS) {
    assert.ok(locs.includes(`${ORIGIN}/bridge/${c.slug}`), `missing corridor in sitemap: ${c.slug}`);
  }

  // Helper to extract all JSON-LD blocks
  const parseJsonLd = (html) =>
    [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

  // 3) /bridge/base-to-polygon returns 200, FAQPage JSON-LD, Polymarket Sharp CTAs, and related corridor links
  const b2p = await call("/bridge/base-to-polygon");
  assert.equal(b2p.status, 200);
  const b2pHtml = await b2p.text();
  const b2pSchemas = parseJsonLd(b2pHtml);
  assert.ok(b2pSchemas.some((s) => s["@type"] === "WebApplication"), "missing WebApplication JSON-LD");
  const b2pFaq = b2pSchemas.find((s) => s["@type"] === "FAQPage");
  assert.ok(b2pFaq, "missing FAQPage JSON-LD on /bridge/base-to-polygon");
  assert.equal(b2pFaq.mainEntity.length, 3);
  assert.match(b2pFaq.mainEntity[0].name, /How fast is bridging from Base to Polygon\?/);
  assert.match(b2pFaq.mainEntity[1].name, /Is AgentRoute non-custodial\?/);
  assert.match(b2pFaq.mainEntity[2].name, /What fees apply/);
  assert.match(b2pHtml, /https:\/\/sharp\.monis\.dpdns\.org\/copy-whales/);
  assert.match(b2pHtml, /https:\/\/sharp\.monis\.dpdns\.org\/\?tab=perps/);
  assert.doesNotMatch(b2pHtml, /https:\/\/swap\.monis\.dpdns\.org\//);
  const b2pRelated = b2pHtml.match(/href="\/bridge\/[a-z]+-to-[a-z]+"/g) || [];
  assert.ok(b2pRelated.length >= 6 && b2pRelated.length <= 8, `expected 6..8 related links, got ${b2pRelated.length}`);
  assert.doesNotMatch(b2pHtml, /href="\/bridge\/base-to-polygon"/);

  // 4) /bridge/base-to-solana returns 200, FAQPage JSON-LD, and Solana Rug-Shield CTA
  const b2s = await call("/bridge/base-to-solana");
  assert.equal(b2s.status, 200);
  const b2sHtml = await b2s.text();
  const b2sSchemas = parseJsonLd(b2sHtml);
  const b2sFaq = b2sSchemas.find((s) => s["@type"] === "FAQPage");
  assert.ok(b2sFaq, "missing FAQPage JSON-LD on /bridge/base-to-solana");
  assert.equal(b2sFaq.mainEntity.length, 3);
  assert.match(b2sHtml, /https:\/\/swap\.monis\.dpdns\.org\//);
  assert.doesNotMatch(b2sHtml, /https:\/\/sharp\.monis\.dpdns\.org\/copy-whales/);
  const b2sRelated = b2sHtml.match(/href="\/bridge\/[a-z]+-to-[a-z]+"/g) || [];
  assert.ok(b2sRelated.length >= 6 && b2sRelated.length <= 8);

  // 5) Related links form a connected crawl graph covering all 40 corridors
  const visited = new Set();
  const queue = ["base-to-polygon"];
  while (queue.length) {
    const slug = queue.shift();
    if (visited.has(slug)) continue;
    visited.add(slug);
    const res = await call(`/bridge/${slug}`);
    assert.equal(res.status, 200, `corridor /bridge/${slug} should return 200`);
    const html = await res.text();
    for (const m of html.matchAll(/href="\/bridge\/([a-z]+-to-[a-z]+)"/g)) {
      if (!visited.has(m[1])) queue.push(m[1]);
    }
  }
  assert.equal(visited.size, BRIDGE_SEO_CORRIDORS.length, "crawler should reach all curated corridors");

  // 6) Strict XSS escaping on invalid corridor slugs (404)
  const xssRes = await call("/bridge/%3Cscript%3Ealert(1)%3C%2Fscript%3E");
  assert.equal(xssRes.status, 404);
  const xssHtml = await xssRes.text();
  assert.doesNotMatch(xssHtml, /<script>alert\(1\)<\/script>/i);
  // Also test raw unencoded angle brackets via direct Request URL
  const rawXssReq = new Request(`${ORIGIN}/bridge/<img src=x onerror=alert(1)>`);
  const rawXssRes = await worker.fetch(rawXssReq, {});
  assert.equal(rawXssRes.status, 404);
  const rawXssHtml = await rawXssRes.text();
  assert.doesNotMatch(rawXssHtml, /<img src=x onerror=alert\(1\)>/i);

  // 7) /favicon.ico returns 200 image/svg+xml (zero 404s in CDP)
  const fav = await call("/favicon.ico");
  assert.equal(fav.status, 200);
  assert.match(fav.headers.get("content-type") || "", /image\/svg\+xml/);
});

test("dynamic 1200x630 SVG OG cards (/og/default.svg, /og/bridge/<from>-to-<to>.svg) and HTML meta tags", async () => {
  // 1) Root / HTML exposes og:image, dimensions, and twitter:card summary_large_image
  const home = await call("/");
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.match(homeHtml, /<meta property="og:image" content="https:\/\/route\.monis\.dpdns\.org\/og\/default\.svg">/);
  assert.match(homeHtml, /<meta property="og:image:width" content="1200">/);
  assert.match(homeHtml, /<meta property="og:image:height" content="630">/);
  assert.match(homeHtml, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(homeHtml, /<meta name="twitter:image" content="https:\/\/route\.monis\.dpdns\.org\/og\/default\.svg">/);

  // 2) Corridor page HTML wires per-corridor SVG OG image
  const b2pPage = await call("/bridge/base-to-polygon");
  assert.equal(b2pPage.status, 200);
  const b2pHtml = await b2pPage.text();
  assert.match(b2pHtml, /<meta property="og:image" content="https:\/\/route\.monis\.dpdns\.org\/og\/bridge\/base-to-polygon\.svg">/);
  assert.match(b2pHtml, /<meta property="og:image:width" content="1200">/);
  assert.match(b2pHtml, /<meta property="og:image:height" content="630">/);
  assert.match(b2pHtml, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(b2pHtml, /<meta name="twitter:image" content="https:\/\/route\.monis\.dpdns\.org\/og\/bridge\/base-to-polygon\.svg">/);

  // 3) GET & HEAD /og/default.svg
  const defRes = await call("/og/default.svg");
  assert.equal(defRes.status, 200);
  assert.equal(defRes.headers.get("content-type"), "image/svg+xml; charset=utf-8");
  assert.equal(defRes.headers.get("cache-control"), "public, max-age=300");
  assert.equal(defRes.headers.get("content-security-policy"), "default-src 'none'");
  const defSvg = await defRes.text();
  assert.match(defSvg, /width="1200" height="630" viewBox="0 0 1200 630"/);
  assert.match(defSvg, /AgentRoute · 59-Chain Non-Custodial Swap &amp; Bridge · 10 Live Execution Rails/);
  assert.match(defSvg, /route\.monis\.dpdns\.org/);

  const defHead = await call("/og/default.svg", { method: "HEAD" });
  assert.equal(defHead.status, 200);
  assert.equal(defHead.headers.get("content-type"), "image/svg+xml; charset=utf-8");
  assert.equal(defHead.headers.get("content-security-policy"), "default-src 'none'");
  assert.equal((await defHead.text()).length, 0);

  // 4) GET & HEAD /og/bridge/base-to-polygon.svg (Polymarket Polygon badge)
  const polyRes = await call("/og/bridge/base-to-polygon.svg");
  assert.equal(polyRes.status, 200);
  assert.equal(polyRes.headers.get("content-type"), "image/svg+xml; charset=utf-8");
  assert.equal(polyRes.headers.get("cache-control"), "public, max-age=300");
  assert.equal(polyRes.headers.get("content-security-policy"), "default-src 'none'");
  const polySvg = await polyRes.text();
  assert.match(polySvg, /width="1200" height="630" viewBox="0 0 1200 630"/);
  assert.match(polySvg, />Base</);
  assert.match(polySvg, />Polygon</);
  assert.match(polySvg, /POLYMARKET POLYGON READY/);
  assert.match(polySvg, /10 Non-Custodial Rails · Live Quotes &amp; Calldata · Zero KYC/);
  assert.match(polySvg, /route\.monis\.dpdns\.org\/bridge\/base-to-polygon/);

  const polyHead = await call("/og/bridge/base-to-polygon.svg", { method: "HEAD" });
  assert.equal(polyHead.status, 200);
  assert.equal((await polyHead.text()).length, 0);

  // 5) GET /og/bridge/base-to-solana.svg (Solana Rug-Shield badge)
  const solRes = await call("/og/bridge/base-to-solana.svg");
  assert.equal(solRes.status, 200);
  const solSvg = await solRes.text();
  assert.match(solSvg, />Base</);
  assert.match(solSvg, />Solana</);
  assert.match(solSvg, /SOLANA RUG-SHIELD/);
  assert.doesNotMatch(solSvg, /POLYMARKET POLYGON/);

  // 6) Supported uncurated pair (scroll-to-linea) works cleanly
  const uncuratedRes = await call("/og/bridge/scroll-to-linea.svg");
  assert.equal(uncuratedRes.status, 200);
  const uncuratedSvg = await uncuratedRes.text();
  assert.match(uncuratedSvg, />Scroll</);
  assert.match(uncuratedSvg, />Linea</);

  // 7) Unknown & hostile XSS corridor slugs gracefully fall back without echoing raw markup
  const unknownRes = await call("/og/bridge/foo-to-bar.svg");
  assert.equal(unknownRes.status, 200);
  assert.equal(unknownRes.headers.get("content-security-policy"), "default-src 'none'");
  const unknownSvg = await unknownRes.text();
  assert.match(unknownSvg, />59 Chains</);
  assert.match(unknownSvg, /10 Non-Custodial Rails · Live Quotes &amp; Calldata · Zero KYC/);

  const xssRes = await call(`/og/bridge/${encodeURIComponent('<script>alert(1)</script>')}.svg`);
  assert.equal(xssRes.status, 200);
  const xssSvg = await xssRes.text();
  assert.doesNotMatch(xssSvg, /<script>/i);
});

test("POST / JSON-RPC routes to MCP, HEAD /mcp and GET /mcp return 200 discovery while non-JSON POST / and PUT /mcp stay 405", async (t) => {
  noFetch(t);
  const initRes = await call("/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} })
  });
  assert.equal(initRes.status, 200);
  const initBody = await initRes.json();
  assert.equal(initBody.jsonrpc, "2.0");
  assert.equal(initBody.id, 1);
  assert.ok(initBody.result?.protocolVersion);

  const listRes = await call("/", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" })
  });
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.ok(Array.isArray(listBody.result?.tools) && listBody.result.tools.length > 0);

  const nonJsonPost = await call("/", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "a=1"
  });
  assert.equal(nonJsonPost.status, 405);

  const headMcp = await call("/mcp", { method: "HEAD" });
  assert.equal(headMcp.status, 200);
  assert.equal(headMcp.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(headMcp.headers.get("access-control-allow-origin"), "*");
  assert.equal(await headMcp.text(), "");

  const getMcp = await call("/mcp", { method: "GET" });
  assert.equal(getMcp.status, 200);
  assert.equal(getMcp.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(getMcp.headers.get("access-control-allow-origin"), "*");
  const mcpMeta = await getMcp.json();
  assert.equal(mcpMeta.ok, true);
  assert.equal(mcpMeta.protocol, "mcp-jsonrpc-2.0");
  assert.equal(mcpMeta.endpoint, "https://route.monis.dpdns.org/mcp");
  assert.equal(mcpMeta.method, "POST");
  assert.equal(mcpMeta.serverInfo.name, "agentroute");
  assert.equal(mcpMeta.toolsCount, listBody.result.tools.length);
  assert.ok(Array.isArray(mcpMeta.tools) && mcpMeta.tools.length === mcpMeta.toolsCount);

  const putMcp = await call("/mcp", { method: "PUT" });
  assert.equal(putMcp.status, 405);
});

test("GET and HEAD /feed.xml and /feed.json serve 40 verified bridge corridors with strict XML escaping and HTML discovery", async (t) => {
  noFetch(t);
  const rssRes = await call("/feed.xml");
  assert.equal(rssRes.status, 200);
  assert.equal(rssRes.headers.get("content-type"), "application/rss+xml; charset=utf-8");
  assert.equal(rssRes.headers.get("access-control-allow-origin"), "*");
  assert.equal(rssRes.headers.get("cache-control"), "public, max-age=300, s-maxage=300");
  assert.ok(rssRes.headers.get("content-security-policy"));

  const xml = await rssRes.text();
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<rss version="2\.0" xmlns:atom="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.match(
    xml,
    /<atom:link href="https:\/\/route\.monis\.dpdns\.org\/feed\.xml" rel="self" type="application\/rss\+xml"\/>/
  );
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  assert.equal(items.length, 40);
  assert.equal(BRIDGE_SEO_CORRIDORS.length, 40);
  for (const corridor of BRIDGE_SEO_CORRIDORS) {
    assert.ok(xml.includes(`<link>https://route.monis.dpdns.org/bridge/${corridor.slug}</link>`), `missing corridor ${corridor.slug}`);
  }
  assert.match(xml, /Relay\.link/);
  assert.match(xml, /Zero custody, zero KYC/);

  const rssHead = await call("/feed.xml", { method: "HEAD" });
  assert.equal(rssHead.status, 200);
  assert.equal(rssHead.headers.get("content-type"), "application/rss+xml; charset=utf-8");
  assert.equal(rssHead.headers.get("access-control-allow-origin"), "*");
  assert.equal(rssHead.headers.get("cache-control"), "public, max-age=300, s-maxage=300");
  assert.equal(await rssHead.text(), "");

  const rssPost = await call("/feed.xml", { method: "POST" });
  assert.equal(rssPost.status, 405);

  // Strict XML entity escaping for & < > " '
  assert.equal(escXml(`a&b<c>d"e'f`), "a&amp;b&lt;c&gt;d&quot;e&apos;f");
  const hostileXml = renderRssFeed("https://route.monis.dpdns.org", [
    { slug: "base-to-arbitrum", from: "base", to: "arbitrum", eta: `<5s & "fast" 'now'>` }
  ]);
  assert.doesNotMatch(hostileXml, /<5s/);
  assert.match(hostileXml, /&lt;5s &amp; &quot;fast&quot; &apos;now&apos;&gt;/);

  const jsonRes = await call("/feed.json");
  assert.equal(jsonRes.status, 200);
  assert.equal(jsonRes.headers.get("content-type"), "application/feed+json; charset=utf-8");
  assert.equal(jsonRes.headers.get("access-control-allow-origin"), "*");
  assert.equal(jsonRes.headers.get("cache-control"), "public, max-age=300, s-maxage=300");

  const feed = await jsonRes.json();
  assert.equal(feed.version, "https://jsonfeed.org/version/1.1");
  assert.equal(feed.home_page_url, "https://route.monis.dpdns.org/");
  assert.equal(feed.feed_url, "https://route.monis.dpdns.org/feed.json");
  assert.equal(feed.items.length, 40);
  for (let i = 0; i < BRIDGE_SEO_CORRIDORS.length; i++) {
    const corridor = BRIDGE_SEO_CORRIDORS[i];
    const item = feed.items[i];
    assert.equal(item.url, `https://route.monis.dpdns.org/bridge/${corridor.slug}`);
    assert.equal(item.id, item.url);
    assert.match(item.summary, /Relay\.link/);
    assert.match(item.summary, /Zero custody, zero KYC/);
  }
  // Also verify renderJsonFeed helper directly
  const directJson = renderJsonFeed("https://route.monis.dpdns.org");
  assert.equal(directJson.items.length, 40);

  const jsonHead = await call("/feed.json", { method: "HEAD" });
  assert.equal(jsonHead.status, 200);
  assert.equal(jsonHead.headers.get("content-type"), "application/feed+json; charset=utf-8");
  assert.equal(jsonHead.headers.get("access-control-allow-origin"), "*");
  assert.equal(jsonHead.headers.get("cache-control"), "public, max-age=300, s-maxage=300");
  assert.equal(await jsonHead.text(), "");

  const jsonPost = await call("/feed.json", { method: "POST" });
  assert.equal(jsonPost.status, 405);

  // HTML <head> discovery links on both homepage and SSR corridor pages
  for (const pagePath of ["/", "/bridge/base-to-arbitrum", "/bridge/solana-to-polygon"]) {
    const pageRes = await call(pagePath);
    assert.equal(pageRes.status, 200);
    const html = await pageRes.text();
    assert.match(
      html,
      /<link rel="alternate" type="application\/rss\+xml"[^>]+href="https:\/\/route\.monis\.dpdns\.org\/feed\.xml">/
    );
    assert.match(
      html,
      /<link rel="alternate" type="application\/feed\+json"[^>]+href="https:\/\/route\.monis\.dpdns\.org\/feed\.json">/
    );
  }
});

test("GET /health alias mirrors /api/health with CORS and HEAD support", async (t) => {
  noFetch(t);
  const ipInit = { headers: { "cf-connecting-ip": "198.51.100.31" } };
  const [apiHealth, aliasHealth, headHealth, postHealth] = await Promise.all([
    callJson("/api/health", ipInit),
    callJson("/health", ipInit),
    call("/health", { method: "HEAD", ...ipInit }),
    call("/health", { method: "POST", ...ipInit })
  ]);
  assert.equal(aliasHealth.response.status, 200);
  assert.equal(aliasHealth.response.headers.get("access-control-allow-origin"), "*");
  assert.equal(aliasHealth.body.ok, true);
  assert.equal(aliasHealth.body.service, apiHealth.body.service);
  assert.equal(aliasHealth.body.version, apiHealth.body.version);
  assert.deepEqual(aliasHealth.body.chains, apiHealth.body.chains);
  assert.equal(headHealth.status, 200);
  assert.equal(headHealth.headers.get("access-control-allow-origin"), "*");
  assert.equal(postHealth.status, 405);
});

test("GET /api/bridge/compare supports showcase defaults, alternate aliases, and strict 400 validation", async (t) => {
  const seenRelay = [];
  withFetch(t, async (url, init) => {
    if (url.startsWith("https://api.relay.link/quote")) {
      const body = JSON.parse(init.body);
      seenRelay.push(body);
      return json({
        steps: [{ id: "deposit", items: [{ data: { to: "0x0" } }] }],
        fees: { app: { amount: "250000", amountFormatted: "0.25", amountUsd: "0.25" } },
        details: {
          currencyIn: { amount: body.amount, amountFormatted: "100" },
          currencyOut: { amount: "99600000", amountFormatted: "99.6" }
        }
      });
    }
    if (url.startsWith("https://dln.debridge.finance/")) {
      return new Response("down", { status: 503 });
    }
    if (url.startsWith("https://app.across.to/")) {
      return new Response("down", { status: 503 });
    }
    if (url.startsWith("https://api.relay.link/chains")) {
      return json({ chains: [] });
    }
    throw new Error(`Unexpected URL: ${url}`);
  });

  // 1) Bare GET /api/bridge/compare -> 200 with defaultShowcase: true (Base -> Polygon, 100 USDC)
  const ipInit = { headers: { "cf-connecting-ip": "198.51.100.32" } };
  const bare = await callJson("/api/bridge/compare", ipInit);
  assert.equal(bare.response.status, 200, JSON.stringify(bare.body));
  assert.equal(bare.body.ok, true);
  assert.equal(bare.body.defaultShowcase, true);
  assert.equal(bare.body.bestProvider, "relay");
  assert.equal(seenRelay.at(-1).originChainId, 8453);
  assert.equal(seenRelay.at(-1).destinationChainId, 137);
  assert.equal(seenRelay.at(-1).amount, "100000000");

  // 2) Alternate aliases: fromChain, toChain, token, amount
  const aliased = await callJson("/api/bridge/compare?fromChain=base&toChain=polygon&token=USDC&amount=100", ipInit);
  assert.equal(aliased.response.status, 200, JSON.stringify(aliased.body));
  assert.equal(aliased.body.ok, true);
  assert.equal(aliased.body.defaultShowcase, undefined);
  assert.equal(seenRelay.at(-1).originChainId, 8453);
  assert.equal(seenRelay.at(-1).destinationChainId, 137);

  // 3) Partial corridor aliases (srcChain + dstChain omitting token & amount)
  const partial = await callJson("/api/bridge/compare?srcChain=8453&dstChain=42161", ipInit);
  assert.equal(partial.response.status, 200, JSON.stringify(partial.body));
  assert.equal(partial.body.ok, true);
  assert.equal(seenRelay.at(-1).originChainId, 8453);
  assert.equal(seenRelay.at(-1).destinationChainId, 42161);

  // 4) Explicitly invalid chain, invalid token, invalid amount, and same-chain same-token still return 400
  const badChain = await callJson("/api/bridge/compare?fromChain=notachain&toChain=polygon&token=USDC&amount=100", ipInit);
  assert.equal(badChain.response.status, 400);
  assert.equal(badChain.body.error.code, "UNSUPPORTED_BRIDGE_CHAIN");

  const badToken = await callJson("/api/bridge/compare?fromChain=base&toChain=polygon&token=FAKECOIN999&amount=100", ipInit);
  assert.equal(badToken.response.status, 400);
  assert.equal(badToken.body.error.code, "UNKNOWN_CURRENCY");

  const badAmt = await callJson("/api/bridge/compare?fromChain=base&toChain=polygon&token=USDC&amount=-5", ipInit);
  assert.equal(badAmt.response.status, 400);
  assert.equal(badAmt.body.error.code, "INVALID_AMOUNT");

  const sameRoute = await callJson("/api/bridge/compare?fromChain=base&toChain=base&token=USDC&amount=100", ipInit);
  assert.equal(sameRoute.response.status, 400);
  assert.equal(sameRoute.body.error.code, "SAME_TOKEN");
});

test("Wave 37A conversion UX: mobile overflow guards on / and /bridge/base-to-polygon", async () => {
  const rootRes = await worker.fetch(new Request("https://route.monis.dpdns.org/"), {});
  assert.equal(rootRes.status, 200);
  const rootHtml = await rootRes.text();
  assert.match(rootHtml, /\.mcp-copy li\{[^}]*overflow-wrap:anywhere/);
  assert.match(rootHtml, /\.mcp-copy code\{[^}]*overflow-wrap:anywhere/);

  const bridgeRes = await worker.fetch(new Request("https://route.monis.dpdns.org/bridge/base-to-polygon"), {});
  assert.equal(bridgeRes.status, 200);
  const bridgeHtml = await bridgeRes.text();
  assert.match(bridgeHtml, /\.codebox code\{[^}]*overflow-x:auto/);
  assert.match(bridgeHtml, /\.table-wrap\{[^}]*max-width:100%[^}]*overflow-x:auto/);
  assert.match(bridgeHtml, /\.faq-item p\{[^}]*overflow-wrap:anywhere/);
});

test("Wave 43B MCP actionable deep-links across all 5 AgentRoute execution tools", async (t) => {
  resetBridgeChainsCache();
  withFetch(t, async (url) => {
    if (url.startsWith("https://aggregator-api.kyberswap.com") && url.includes("/routes")) return json(kyberQuote());
    if (url.startsWith("https://aggregator-api.kyberswap.com") && url.includes("/build")) return json(kyberBuild());
    if (url === "https://api.relay.link/chains") return json(relayChainsMock());
    if (url === "https://api.relay.link/quote") return json(relayQuoteMock());
    if (url === "https://api.cow.fi/base/api/v1/quote") return json(cowQuoteMock());
    return new Response("upstream unavailable", { status: 503 });
  });

  const callMcp = async (id, name, args) => {
    const { response, body } = await callJson("/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100.43" },
      body: JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } })
    });
    assert.equal(response.status, 200);
    assert.equal(body.result.isError, false);
    return body.result.structuredContent;
  };

  const swapQ = await callMcp(431, "get_swap_quote", {
    chain: "arbitrum",
    tokenIn: "ETH",
    tokenOut: "USDC",
    amountIn: "0.01"
  });
  assert.equal(
    swapQ.executeUrl,
    "https://route.monis.dpdns.org/?chain=arbitrum&tokenIn=ETH&tokenOut=USDC&amount=0.01"
  );

  const swapB = await callMcp(432, "build_swap_transaction", {
    chain: "base",
    routeSummary: kyberQuote().data.routeSummary,
    sender: EVM_SENDER,
    slippageBps: 50
  });
  assert.ok(swapB.executeUrl.startsWith("https://route.monis.dpdns.org/?chain=base&"));
  assert.ok(swapB.executeUrl.includes("tokenIn="));
  assert.ok(swapB.executeUrl.includes("tokenOut="));

  const bridgeQ = await callMcp(433, "get_cross_chain_bridge_quote", {
    originChain: "base",
    destinationChain: "arbitrum",
    originCurrency: "ETH",
    destinationCurrency: "USDC",
    amount: "0.01"
  });
  assert.equal(
    bridgeQ.executeUrl,
    "https://route.monis.dpdns.org/?mode=bridge&fromChain=base&toChain=arbitrum&tokenIn=ETH&amount=0.01"
  );
  assert.equal(bridgeQ.corridorUrl, "https://route.monis.dpdns.org/bridge/base-to-arbitrum");

  const bridgeCmp = await callMcp(434, "compare_bridge_quotes", {
    originChain: "base",
    destinationChain: "arbitrum",
    originCurrency: "ETH",
    destinationCurrency: "USDC",
    amount: "0.01"
  });
  assert.equal(
    bridgeCmp.executeUrl,
    "https://route.monis.dpdns.org/?mode=bridge&fromChain=base&toChain=arbitrum&tokenIn=ETH&amount=0.01"
  );
  assert.equal(bridgeCmp.corridorUrl, "https://route.monis.dpdns.org/bridge/base-to-arbitrum");

  const mevQ = await callMcp(435, "get_mev_protected_quote", {
    chain: "base",
    sellToken: "WETH",
    buyToken: "USDC",
    amountIn: "0.01"
  });
  assert.equal(
    mevQ.executeUrl,
    "https://route.monis.dpdns.org/?chain=base&tokenIn=WETH&tokenOut=USDC&amount=0.01"
  );
  resetBridgeChainsCache();
});
