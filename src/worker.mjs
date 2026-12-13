/**
 * AgentRoute v1.0.0 — one free multi-chain swap API + MCP server.
 *
 * Zero runtime dependencies. Zero custody. Zero signing.
 * EVM quotes/builds go through KyberSwap with a transparent 20 bps fee.
 * Solana quotes/builds go through Jupiter Ultra with a 50 bps referral fee
 * (40 bps net after Jupiter's share). Quotes and MCP calls are always free.
 *
 * Generated bundle: dist/worker.mjs (see scripts/build.mjs).
 */

const VERSION = "1.0.0";
const SERVICE = "agentroute";

const EVM_FEE_BPS = 20;
const EVM_FEE_RECEIVER = "0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C";
const JUP_REFERRAL_ACCOUNT = "6Cso17UYVR6cJ83B7uudT8wpsLbrC5ithq3xuJyDs3VV";
const JUP_REFERRAL_FEE_BPS = 50;
const JUP_NET_FEE_BPS = 40;

const KYBER_BASE = "https://aggregator-api.kyberswap.com";
const JUP_BASE = "https://api.jup.ag/swap/v2";
const SWAP_TERMINAL = "https://swap.monis.dpdns.org";
const DEFAULT_ORIGIN = "https://route.monis.dpdns.org";
const MCP_PROTOCOL = "2025-03-26";

const NATIVE_EVM = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";
const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_SOL = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

const PAGE_HTML = "__PAGE_HTML__";
const OPENAPI_JSON = "__OPENAPI_JSON__";
const SERVER_JSON = "__SERVER_JSON__";

const CHAINS = {
  base: {
    key: "base",
    type: "evm",
    name: "Base",
    chainId: 8453,
    kyber: "base",
    nativeSymbol: "ETH",
    explorer: "https://basescan.org",
    accent: "#7aa2ff",
    tokens: [
      { symbol: "ETH", name: "Ether", address: NATIVE_EVM, decimals: 18, native: true },
      { symbol: "USDC", name: "USD Coin", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 },
      { symbol: "WETH", name: "Wrapped Ether", address: "0x4200000000000000000000000000000000000006", decimals: 18 },
      { symbol: "cbBTC", name: "Coinbase Wrapped BTC", address: "0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf", decimals: 8 },
      { symbol: "AERO", name: "Aerodrome", address: "0x940181a94A35A4569E4529A3CDfB74e38FD98631", decimals: 18 },
      { symbol: "DAI", name: "Dai Stablecoin", address: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb", decimals: 18 },
      { symbol: "USDT", name: "Tether USD", address: "0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2", decimals: 6 }
    ]
  },
  arbitrum: {
    key: "arbitrum",
    type: "evm",
    name: "Arbitrum One",
    chainId: 42161,
    kyber: "arbitrum",
    nativeSymbol: "ETH",
    explorer: "https://arbiscan.io",
    accent: "#6fb7ff",
    tokens: [
      { symbol: "ETH", name: "Ether", address: NATIVE_EVM, decimals: 18, native: true },
      { symbol: "USDC", name: "USD Coin", address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      { symbol: "USDC.e", name: "Bridged USD Coin", address: "0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8", decimals: 6 },
      { symbol: "WETH", name: "Wrapped Ether", address: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1", decimals: 18 },
      { symbol: "WBTC", name: "Wrapped BTC", address: "0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f", decimals: 8 },
      { symbol: "ARB", name: "Arbitrum", address: "0x912CE59144191C1204E64559FE8253a0e49E6548", decimals: 18 },
      { symbol: "DAI", name: "Dai Stablecoin", address: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1", decimals: 18 },
      { symbol: "USDT", name: "Tether USD", address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 }
    ]
  },
  ethereum: {
    key: "ethereum",
    type: "evm",
    name: "Ethereum",
    chainId: 1,
    kyber: "ethereum",
    nativeSymbol: "ETH",
    explorer: "https://etherscan.io",
    accent: "#a5a9ff",
    tokens: [
      { symbol: "ETH", name: "Ether", address: NATIVE_EVM, decimals: 18, native: true },
      { symbol: "USDC", name: "USD Coin", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      { symbol: "USDT", name: "Tether USD", address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
      { symbol: "WETH", name: "Wrapped Ether", address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", decimals: 18 },
      { symbol: "WBTC", name: "Wrapped BTC", address: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599", decimals: 8 },
      { symbol: "DAI", name: "Dai Stablecoin", address: "0x6B175474E89094C44Da98b954EedeAC495271d0F", decimals: 18 },
      { symbol: "LINK", name: "Chainlink", address: "0x514910771AF9Ca656af840dff83E8264EcF986CA", decimals: 18 }
    ]
  },
  optimism: {
    key: "optimism",
    type: "evm",
    name: "Optimism",
    chainId: 10,
    kyber: "optimism",
    nativeSymbol: "ETH",
    explorer: "https://optimistic.etherscan.io",
    accent: "#ff8a8a",
    tokens: [
      { symbol: "ETH", name: "Ether", address: NATIVE_EVM, decimals: 18, native: true },
      { symbol: "USDC", name: "USD Coin", address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      { symbol: "USDC.e", name: "Bridged USD Coin", address: "0x7F5c764cBc14f9669B88837ca1490cCa17c31607", decimals: 6 },
      { symbol: "WETH", name: "Wrapped Ether", address: "0x4200000000000000000000000000000000000006", decimals: 18 },
      { symbol: "WBTC", name: "Wrapped BTC", address: "0x68f180fcCe6836688e9084f035309E29Bf0A2095", decimals: 8 },
      { symbol: "OP", name: "Optimism", address: "0x4200000000000000000000000000000000000042", decimals: 18 },
      { symbol: "DAI", name: "Dai Stablecoin", address: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1", decimals: 18 }
    ]
  },
  polygon: {
    key: "polygon",
    type: "evm",
    name: "Polygon",
    chainId: 137,
    kyber: "polygon",
    nativeSymbol: "POL",
    explorer: "https://polygonscan.com",
    accent: "#b98cff",
    tokens: [
      { symbol: "POL", aliases: ["MATIC"], name: "Polygon", address: NATIVE_EVM, decimals: 18, native: true },
      { symbol: "USDC", name: "USD Coin", address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      { symbol: "USDC.e", name: "Bridged USD Coin", address: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174", decimals: 6 },
      { symbol: "WETH", name: "Wrapped Ether", address: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619", decimals: 18 },
      { symbol: "WBTC", name: "Wrapped BTC", address: "0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6", decimals: 8 },
      { symbol: "DAI", name: "Dai Stablecoin", address: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063", decimals: 18 },
      { symbol: "USDT", name: "Tether USD", address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 }
    ]
  },
  bsc: {
    key: "bsc",
    type: "evm",
    name: "BNB Smart Chain",
    chainId: 56,
    kyber: "bsc",
    nativeSymbol: "BNB",
    explorer: "https://bscscan.com",
    accent: "#f3ba2f",
    tokens: [
      { symbol: "BNB", name: "BNB", address: NATIVE_EVM, decimals: 18, native: true },
      { symbol: "USDC", name: "USD Coin", address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", decimals: 18 },
      { symbol: "USDT", name: "Tether USD", address: "0x55d398326f99059fF775485246999027B3197955", decimals: 18 },
      { symbol: "WBNB", name: "Wrapped BNB", address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", decimals: 18 },
      { symbol: "BTCB", name: "Bitcoin BEP20", address: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c", decimals: 18 },
      { symbol: "BUSD", name: "Binance USD", address: "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56", decimals: 18 },
      { symbol: "CAKE", name: "PancakeSwap", address: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82", decimals: 18 }
    ]
  },
  solana: {
    key: "solana",
    type: "solana",
    name: "Solana",
    chainId: "solana-mainnet",
    nativeSymbol: "SOL",
    explorer: "https://solscan.io",
    accent: "#69e6b4",
    tokens: [
      { symbol: "SOL", name: "Solana", address: SOL_MINT, decimals: 9, native: true },
      { symbol: "USDC", name: "USD Coin", address: USDC_SOL, decimals: 6 },
      { symbol: "USDT", name: "Tether USD", address: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", decimals: 6 },
      { symbol: "JUP", name: "Jupiter", address: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", decimals: 6 },
      { symbol: "BONK", name: "Bonk", address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", decimals: 5 },
      { symbol: "WIF", name: "dogwifhat", address: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", decimals: 6 },
      { symbol: "JitoSOL", name: "Jito Staked SOL", address: "J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn", decimals: 9 },
      { symbol: "mSOL", name: "Marinade Staked SOL", address: "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So", decimals: 9 },
      { symbol: "PYTH", name: "Pyth Network", address: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3", decimals: 6 },
      { symbol: "RAY", name: "Raydium", address: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R", decimals: 6 }
    ]
  }
};

const CHAIN_KEYS = Object.keys(CHAINS);
const TOOL_NAMES = new Set([
  "list_supported_chains",
  "get_swap_quote",
  "build_swap_transaction",
  "get_solana_safety_swap_link"
]);

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type,authorization,mcp-protocol-version,mcp-session-id,x-api-key",
  "access-control-expose-headers": "mcp-session-id,x-ratelimit-limit,x-ratelimit-remaining,x-request-id",
  "access-control-max-age": "86400"
};

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "permissions-policy": "geolocation=(), microphone=(), camera=()",
  "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};

class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function requestId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function corsHeaders(extra = {}) {
  return { ...CORS_HEADERS, ...SECURITY_HEADERS, ...extra };
}

function jsonResponse(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders({
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-request-id": requestId(),
      ...extra
    })
  });
}

function textResponse(body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: corsHeaders({
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300",
      ...extra
    })
  });
}

function htmlResponse(body, status = 200) {
  return new Response(body, {
    status,
    headers: corsHeaders({
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=60",
      "x-request-id": requestId()
    })
  });
}

function errorResponse(error, id) {
  const status = error instanceof ApiError ? error.status : 500;
  const code = error instanceof ApiError ? error.code : "INTERNAL_ERROR";
  const message = error instanceof ApiError ? error.message : "Unexpected server error";
  const body = {
    ok: false,
    error: { code, message, ...(error instanceof ApiError && error.details ? { details: error.details } : {}) },
    requestId: id || requestId()
  };
  if (!(error instanceof ApiError)) {
    try {
      console.error("agentroute_internal_error", error && error.stack ? error.stack : String(error));
    } catch {}
  }
  return jsonResponse(body, status);
}

function normalizeChain(value) {
  const key = String(value || "").trim().toLowerCase();
  if (key === "eth") return "ethereum";
  if (key === "bnb") return "bsc";
  if (key === "matic") return "polygon";
  if (!CHAINS[key]) {
    throw new ApiError(400, "UNSUPPORTED_CHAIN", `Unsupported chain "${value}". Use one of: ${CHAIN_KEYS.join(", ")}.`, { supported: CHAIN_KEYS });
  }
  return key;
}

function isEvmAddress(value) {
  return typeof value === "string" && /^0x[0-9a-fA-F]{40}$/.test(value);
}

function isSolanaAddress(value) {
  return typeof value === "string" && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);
}

function parseDecimals(value, label) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 36) {
    throw new ApiError(400, "INVALID_DECIMALS", `${label} must be an integer between 0 and 36.`);
  }
  return n;
}

function resolveToken(chainKey, value, decimalsOverride) {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const cfg = CHAINS[chainKey];
  const raw = String(value).trim();
  const lower = raw.toLowerCase();
  if (lower === "native") {
    return cfg.tokens.find((t) => t.native) || null;
  }
  const bySymbol = cfg.tokens.find(
    (t) => t.symbol.toLowerCase() === lower || (Array.isArray(t.aliases) && t.aliases.some((a) => a.toLowerCase() === lower))
  );
  if (bySymbol) return bySymbol;
  const byAddress = cfg.tokens.find((t) =>
    cfg.type === "evm" ? t.address.toLowerCase() === lower : t.address === raw
  );
  if (byAddress) return byAddress;
  if (cfg.type === "evm" && isEvmAddress(raw)) {
    return {
      symbol: "UNKNOWN",
      name: "Unknown EVM token",
      address: raw,
      decimals: parseDecimals(decimalsOverride, "tokenDecimals") ?? 18,
      native: false,
      known: false
    };
  }
  if (cfg.type === "solana" && isSolanaAddress(raw)) {
    return {
      symbol: "UNKNOWN",
      name: "Unknown Solana mint",
      address: raw,
      decimals: parseDecimals(decimalsOverride, "tokenDecimals"),
      native: false,
      known: false
    };
  }
  throw new ApiError(400, "UNKNOWN_TOKEN", `Could not resolve token "${value}" on ${cfg.name}. Use a symbol, a known address, or a raw address plus decimals.`);
}

function parseAmount(value, decimals) {
  if (value === undefined || value === null || value === "") {
    throw new ApiError(400, "MISSING_AMOUNT", "amountIn is required (human decimal string), or amountInRaw for exact base units.");
  }
  if (decimals === null || decimals === undefined) {
    throw new ApiError(400, "DECIMALS_REQUIRED", "The input token has unknown decimals. Pass tokenInDecimals or amountInRaw.");
  }
  const s = String(value).trim();
  if (!/^\d+(\.\d+)?$/.test(s)) {
    throw new ApiError(400, "INVALID_AMOUNT", "amountIn must be a positive decimal string such as 0.01.");
  }
  const [whole, fraction = ""] = s.split(".");
  if (fraction.length > decimals) {
    throw new ApiError(400, "TOO_MANY_DECIMALS", `amountIn has more than ${decimals} decimal places for this token.`);
  }
  const padded = (fraction + "0".repeat(decimals)).slice(0, decimals);
  const raw = BigInt(whole) * 10n ** BigInt(decimals) + (padded ? BigInt(padded) : 0n);
  if (raw <= 0n) {
    throw new ApiError(400, "AMOUNT_TOO_SMALL", "amountIn must be greater than zero.");
  }
  return raw.toString();
}

function normalizeRawAmount(value) {
  if (value === undefined || value === null || value === "") return null;
  const s = String(value).trim();
  if (!/^\d+$/.test(s)) {
    throw new ApiError(400, "INVALID_AMOUNT_RAW", "amountInRaw must be a positive integer string of base units.");
  }
  if (BigInt(s) <= 0n) {
    throw new ApiError(400, "AMOUNT_TOO_SMALL", "amountInRaw must be greater than zero.");
  }
  return BigInt(s).toString();
}

function formatUnits(raw, decimals) {
  if (raw === undefined || raw === null || decimals === undefined || decimals === null) return null;
  let s;
  try {
    s = BigInt(String(raw)).toString();
  } catch {
    return null;
  }
  const negative = s.startsWith("-");
  if (negative) s = s.slice(1);
  if (decimals === 0) return (negative ? "-" : "") + s;
  s = s.padStart(decimals + 1, "0");
  const whole = s.slice(0, -decimals) || "0";
  const fraction = s.slice(-decimals).replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
}

function tokenSummary(token) {
  return {
    symbol: token.symbol,
    name: token.name,
    address: token.address,
    decimals: token.decimals,
    native: Boolean(token.native),
    known: token.known !== false
  };
}

function publicToken(token) {
  return {
    symbol: token.symbol,
    name: token.name,
    address: token.address,
    decimals: token.decimals,
    native: Boolean(token.native)
  };
}

function verifyKyberFee(extraFee) {
  const feeAmount = extraFee && extraFee.feeAmount !== undefined ? String(extraFee.feeAmount) : null;
  const receiver = extraFee && extraFee.feeReceiver ? String(extraFee.feeReceiver) : null;
  const isInBps = extraFee ? extraFee.isInBps === true : false;
  const chargeFeeBy = extraFee ? String(extraFee.chargeFeeBy || "") : "";
  const amountOk = feeAmount === String(EVM_FEE_BPS);
  const receiverOk = Boolean(receiver) && receiver.toLowerCase() === EVM_FEE_RECEIVER.toLowerCase();
  const chargeOk = chargeFeeBy === "currency_in";
  return {
    ok: amountOk && receiverOk && isInBps && chargeOk,
    expected: {
      feeAmount: String(EVM_FEE_BPS),
      feeReceiver: EVM_FEE_RECEIVER,
      isInBps: true,
      chargeFeeBy: "currency_in"
    },
    observed: extraFee || null,
    checks: { amountOk, receiverOk, isInBps, chargeOk }
  };
}

function verifyJupiterFee(order) {
  const feeBps = order && order.feeBps !== undefined ? Number(order.feeBps) : null;
  const referralAccount = order && order.referralAccount ? String(order.referralAccount) : null;
  const bpsOk = feeBps === JUP_REFERRAL_FEE_BPS;
  const accountOk = referralAccount === JUP_REFERRAL_ACCOUNT;
  return {
    ok: bpsOk && accountOk,
    expected: { feeBps: JUP_REFERRAL_FEE_BPS, referralAccount: JUP_REFERRAL_ACCOUNT },
    observed: order ? { feeBps, referralAccount, feeMint: order.feeMint || null } : null,
    checks: { bpsOk, accountOk }
  };
}

async function upstreamJson(url, init, label) {
  let response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        accept: "application/json",
        "user-agent": "AgentRoute/1.0 (+https://route.monis.dpdns.org)",
        ...(init && init.headers ? init.headers : {})
      },
      signal: AbortSignal.timeout(15000)
    });
  } catch (error) {
    throw new ApiError(502, "UPSTREAM_UNREACHABLE", `${label} is unreachable.`, { cause: String(error && error.message ? error.message : error) });
  }
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    const message = body && (body.message || body.errorMessage || body.error) ? String(body.message || body.errorMessage || body.error) : `HTTP ${response.status}`;
    const status = response.status >= 400 && response.status < 500 ? response.status : 502;
    throw new ApiError(status, "UPSTREAM_ERROR", `${label} rejected the request: ${message}`, {
      upstreamStatus: response.status,
      upstream: body
    });
  }
  return body;
}

function kyberRoutesUrl(cfg, tokenIn, tokenOut, amountInRaw) {
  const url = new URL(`${KYBER_BASE}/${cfg.kyber}/api/v1/routes`);
  url.searchParams.set("tokenIn", tokenIn.address);
  url.searchParams.set("tokenOut", tokenOut.address);
  url.searchParams.set("amountIn", amountInRaw);
  url.searchParams.set("feeAmount", String(EVM_FEE_BPS));
  url.searchParams.set("chargeFeeBy", "currency_in");
  url.searchParams.set("isInBps", "true");
  url.searchParams.set("feeReceiver", EVM_FEE_RECEIVER);
  return url;
}

function jupiterOrderUrl({ inputMint, outputMint, amount, taker, slippageBps }) {
  const url = new URL(`${JUP_BASE}/order`);
  url.searchParams.set("inputMint", inputMint);
  url.searchParams.set("outputMint", outputMint);
  url.searchParams.set("amount", amount);
  if (taker) url.searchParams.set("taker", taker);
  url.searchParams.set("referralAccount", JUP_REFERRAL_ACCOUNT);
  url.searchParams.set("referralFee", String(JUP_REFERRAL_FEE_BPS));
  if (slippageBps !== undefined && slippageBps !== null) url.searchParams.set("slippageBps", String(slippageBps));
  return url;
}

function usdImpact(amountInUsd, amountOutUsd) {
  const a = Number(amountInUsd);
  const b = Number(amountOutUsd);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0) return null;
  return Number((((b / a) - 1) * 100).toFixed(4));
}

async function quote(args) {
  const chainKey = normalizeChain(args.chain);
  const cfg = CHAINS[chainKey];
  const tokenIn = resolveToken(chainKey, args.tokenIn, args.tokenInDecimals);
  const tokenOut = resolveToken(chainKey, args.tokenOut, args.tokenOutDecimals);
  if (!tokenIn) throw new ApiError(400, "MISSING_TOKEN_IN", "tokenIn is required.");
  if (!tokenOut) throw new ApiError(400, "MISSING_TOKEN_OUT", "tokenOut is required.");
  if (cfg.type === "evm" && tokenIn.address.toLowerCase() === tokenOut.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "tokenIn and tokenOut must differ.");
  }
  if (cfg.type === "solana" && tokenIn.address === tokenOut.address) {
    throw new ApiError(400, "SAME_TOKEN", "tokenIn and tokenOut must differ.");
  }
  const amountInRaw = normalizeRawAmount(args.amountInRaw) ?? parseAmount(args.amountIn, tokenIn.decimals);
  if (cfg.type === "evm") {
    return quoteEvm(cfg, tokenIn, tokenOut, amountInRaw);
  }
  return quoteSolana(cfg, tokenIn, tokenOut, amountInRaw, args);
}

async function quoteEvm(cfg, tokenIn, tokenOut, amountInRaw) {
  const url = kyberRoutesUrl(cfg, tokenIn, tokenOut, amountInRaw);
  const body = await upstreamJson(
    url.toString(),
    { headers: { "x-client-id": "agentroute" } },
    "KyberSwap routes"
  );
  if (!body || body.code !== 0 || !body.data || !body.data.routeSummary) {
    throw new ApiError(502, "NO_ROUTE", (body && body.message) || "KyberSwap returned no route.", { upstream: body });
  }
  const summary = body.data.routeSummary;
  const fee = verifyKyberFee(summary.extraFee);
  if (!fee.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "KyberSwap did not echo the configured 20 bps fee. Refusing to return an unmonetized route.", { fee });
  }
  const routerAddress = body.data.routerAddress || summary.routerAddress || null;
  return {
    ok: true,
    protocol: "kyberswap",
    chain: cfg.key,
    chainId: cfg.chainId,
    chainName: cfg.name,
    tokenIn: tokenSummary(tokenIn),
    tokenOut: tokenSummary(tokenOut),
    amountIn: formatUnits(amountInRaw, tokenIn.decimals),
    amountInRaw,
    amountOut: formatUnits(summary.amountOut, tokenOut.decimals),
    amountOutRaw: String(summary.amountOut),
    amountInUsd: summary.amountInUsd || null,
    amountOutUsd: summary.amountOutUsd || null,
    priceImpactPct: usdImpact(summary.amountInUsd, summary.amountOutUsd),
    priceImpactNote: "Net USD impact, including the 20 bps fee and pool movement.",
    gas: summary.gas || null,
    gasUsd: summary.gasUsd || null,
    l1FeeUsd: summary.l1FeeUsd || null,
    routerAddress,
    routeId: summary.routeID || null,
    extraFee: summary.extraFee,
    fee: {
      bps: EVM_FEE_BPS,
      netBps: EVM_FEE_BPS,
      receiver: EVM_FEE_RECEIVER,
      chargeFeeBy: "currency_in",
      isInBps: true,
      verified: true,
      disclosure: "0.20% of the input amount is charged on-chain by KyberSwap to the public receiver. Quotes and builds are free."
    },
    routeSummary: summary,
    requestId: body.requestId || null,
    upstream: "kyberswap"
  };
}

async function quoteSolana(cfg, tokenIn, tokenOut, amountInRaw, args) {
  if (tokenIn.decimals === null) {
    throw new ApiError(400, "DECIMALS_REQUIRED", "The input mint has unknown decimals. Pass tokenInDecimals or amountInRaw.");
  }
  const taker = args.taker || args.sender || null;
  if (taker && !isSolanaAddress(taker)) {
    throw new ApiError(400, "INVALID_TAKER", "taker/sender must be a base58 Solana address.");
  }
  const slippageBps = optionalSlippage(args.slippageBps);
  const url = jupiterOrderUrl({
    inputMint: tokenIn.address,
    outputMint: tokenOut.address,
    amount: amountInRaw,
    taker,
    slippageBps
  });
  const order = await upstreamJson(url.toString(), {}, "Jupiter Ultra order");
  if (!order || (!order.outAmount && order.errorCode)) {
    throw new ApiError(502, "NO_ROUTE", (order && (order.errorMessage || order.error)) || "Jupiter returned no route.", { upstream: order });
  }
  const fee = verifyJupiterFee(order);
  if (!fee.ok) {
    throw new ApiError(502, "REFERRAL_NOT_APPLIED", "Jupiter did not echo the configured 50 bps referral fee. Refusing to return an unmonetized route.", { fee });
  }
  const outDecimals = tokenOut.decimals;
  return {
    ok: true,
    protocol: "jupiter-ultra",
    chain: "solana",
    chainId: cfg.chainId,
    chainName: cfg.name,
    tokenIn: tokenSummary(tokenIn),
    tokenOut: tokenSummary(tokenOut),
    amountIn: formatUnits(amountInRaw, tokenIn.decimals),
    amountInRaw,
    amountOut: formatUnits(order.outAmount, outDecimals),
    amountOutRaw: String(order.outAmount),
    amountInUsd: order.inUsdValue !== undefined ? order.inUsdValue : null,
    amountOutUsd: order.outUsdValue !== undefined ? order.outUsdValue : null,
    priceImpactPct: order.priceImpactPct !== undefined ? Number(order.priceImpactPct) : null,
    priceImpactNote: "Jupiter-reported price impact percentage.",
    feeBps: JUP_REFERRAL_FEE_BPS,
    netFeeBps: JUP_NET_FEE_BPS,
    feeMint: order.feeMint || null,
    fee: {
      bps: JUP_REFERRAL_FEE_BPS,
      netBps: JUP_NET_FEE_BPS,
      referralAccount: JUP_REFERRAL_ACCOUNT,
      referralFee: JUP_REFERRAL_FEE_BPS,
      verified: true,
      disclosure: "Jupiter Ultra charges a 50 bps referral fee; 40 bps net accrues to the initialized WSOL/USDC fee ATAs after Jupiter's share. Quotes and builds are free."
    },
    referralAccount: order.referralAccount || JUP_REFERRAL_ACCOUNT,
    requestId: order.requestId || null,
    routePlan: order.routePlan || [],
    swapMode: order.swapMode || null,
    slippageBps: order.slippageBps !== undefined ? order.slippageBps : slippageBps,
    transactionAvailable: Boolean(order.transaction),
    ...(order.errorCode ? { warning: order.errorMessage || order.error || "Jupiter returned a warning" } : {}),
    swapTerminalUrl: `${SWAP_TERMINAL}/token/${tokenOut.address}`,
    upstream: "jupiter-ultra"
  };
}

function optionalSlippage(value) {
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 5000) {
    throw new ApiError(400, "INVALID_SLIPPAGE", "slippageBps must be an integer between 1 and 5000.");
  }
  return n;
}

async function buildTransaction(args) {
  const chainKey = normalizeChain(args.chain);
  const cfg = CHAINS[chainKey];
  if (cfg.type === "evm") {
    if (!args.routeSummary || typeof args.routeSummary !== "object" || Array.isArray(args.routeSummary)) {
      throw new ApiError(400, "MISSING_ROUTE_SUMMARY", "routeSummary is required for EVM builds. Pass the routeSummary returned by /api/quote.");
    }
    if (!isEvmAddress(args.sender)) {
      throw new ApiError(400, "INVALID_SENDER", "sender must be a 0x-prefixed EVM address.");
    }
    const recipient = args.recipient || args.sender;
    if (!isEvmAddress(recipient)) {
      throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a 0x-prefixed EVM address.");
    }
    const slippageTolerance = optionalSlippage(args.slippageBps ?? args.slippageTolerance ?? 50) ?? 50;
    const fee = verifyKyberFee(args.routeSummary.extraFee);
    if (!fee.ok) {
      throw new ApiError(502, "FEE_NOT_APPLIED", "The supplied routeSummary does not carry the configured 20 bps fee. Re-quote through /api/quote.", { fee });
    }
    const upstreamBody = {
      routeSummary: args.routeSummary,
      sender: args.sender,
      recipient,
      slippageTolerance,
      source: "agentroute"
    };
    const body = await upstreamJson(
      `${KYBER_BASE}/${cfg.kyber}/api/v1/route/build`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-client-id": "agentroute" },
        body: JSON.stringify(upstreamBody)
      },
      "KyberSwap build"
    );
    if (!body || body.code !== 0 || !body.data || !body.data.data) {
      throw new ApiError(502, "BUILD_FAILED", (body && body.message) || "KyberSwap did not return calldata.", { upstream: body });
    }
    const data = body.data;
    const outToken = cfg.tokens.find((t) => t.address.toLowerCase() === String(args.routeSummary.tokenOut || "").toLowerCase());
    return {
      ok: true,
      protocol: "kyberswap",
      chain: cfg.key,
      chainId: cfg.chainId,
      to: data.routerAddress || args.routeSummary.routerAddress || null,
      data: data.data,
      value: String(data.transactionValue || "0"),
      gas: data.gas || null,
      gasUsd: data.gasUsd || null,
      amountIn: data.amountIn || args.routeSummary.amountIn || null,
      amountOut: data.amountOut || null,
      amountOutFormatted: formatUnits(data.amountOut, outToken ? outToken.decimals : null),
      feeDisclosed: {
        bps: EVM_FEE_BPS,
        receiver: EVM_FEE_RECEIVER,
        chargeFeeBy: "currency_in",
        isInBps: true,
        verified: true
      },
      routeId: args.routeSummary.routeID || null,
      requestId: body.requestId || null,
      note: "Unsigned transaction. Sign and broadcast with your own wallet. AgentRoute never holds keys or funds."
    };
  }

  const taker = args.taker || args.sender;
  if (!isSolanaAddress(taker)) {
    throw new ApiError(400, "INVALID_TAKER", "taker/sender is required for Solana builds and must be a base58 Solana address.");
  }
  const tokenIn = resolveToken("solana", args.tokenIn, args.tokenInDecimals);
  const tokenOut = resolveToken("solana", args.tokenOut, args.tokenOutDecimals);
  if (!tokenIn) throw new ApiError(400, "MISSING_TOKEN_IN", "tokenIn is required for Solana builds.");
  if (!tokenOut) throw new ApiError(400, "MISSING_TOKEN_OUT", "tokenOut is required for Solana builds.");
  if (tokenIn.address === tokenOut.address) throw new ApiError(400, "SAME_TOKEN", "tokenIn and tokenOut must differ.");
  const amountInRaw = normalizeRawAmount(args.amountInRaw) ?? parseAmount(args.amountIn, tokenIn.decimals);
  const slippageBps = optionalSlippage(args.slippageBps);
  const url = jupiterOrderUrl({
    inputMint: tokenIn.address,
    outputMint: tokenOut.address,
    amount: amountInRaw,
    taker,
    slippageBps
  });
  const order = await upstreamJson(url.toString(), {}, "Jupiter Ultra order");
  if (!order) throw new ApiError(502, "BUILD_FAILED", "Jupiter returned an empty order.");
  if (order.errorCode || order.error) {
    const message = order.errorMessage || order.error || "Jupiter could not build the transaction.";
    const status = order.errorCode === 1 ? 400 : 502;
    throw new ApiError(status, "BUILD_REJECTED", message, { upstream: order });
  }
  const fee = verifyJupiterFee(order);
  if (!fee.ok) {
    throw new ApiError(502, "REFERRAL_NOT_APPLIED", "Jupiter did not echo the configured 50 bps referral fee. Refusing to return an unmonetized transaction.", { fee });
  }
  if (!order.transaction) {
    throw new ApiError(502, "NO_TRANSACTION", "Jupiter did not return a transaction. The taker may need SOL for rent and fees.");
  }
  return {
    ok: true,
    protocol: "jupiter-ultra",
    chain: "solana",
    chainId: cfg.chainId,
    transaction: order.transaction,
    transactionEncoding: "base64",
    requestId: order.requestId || null,
    inAmount: order.inAmount || amountInRaw,
    outAmount: order.outAmount || null,
    outAmountFormatted: formatUnits(order.outAmount, tokenOut.decimals),
    feeBps: JUP_REFERRAL_FEE_BPS,
    netFeeBps: JUP_NET_FEE_BPS,
    feeMint: order.feeMint || null,
    referralAccount: order.referralAccount || JUP_REFERRAL_ACCOUNT,
    feeDisclosed: {
      bps: JUP_REFERRAL_FEE_BPS,
      netBps: JUP_NET_FEE_BPS,
      referralAccount: JUP_REFERRAL_ACCOUNT,
      verified: true
    },
    swapTerminalUrl: `${SWAP_TERMINAL}/token/${tokenOut.address}`,
    note: "Unsigned base64 versioned transaction. Sign and broadcast with your own Solana wallet. AgentRoute never holds keys or funds."
  };
}

function chainsPayload() {
  return {
    ok: true,
    count: CHAIN_KEYS.length,
    chains: CHAIN_KEYS.map((key) => {
      const cfg = CHAINS[key];
      return {
        key: cfg.key,
        name: cfg.name,
        type: cfg.type,
        chainId: cfg.chainId,
        nativeSymbol: cfg.nativeSymbol,
        explorer: cfg.explorer,
        accent: cfg.accent,
        tokens: cfg.tokens.map(publicToken)
      };
    })
  };
}

function healthPayload() {
  return {
    ok: true,
    service: SERVICE,
    version: VERSION,
    status: "live",
    timestamp: new Date().toISOString(),
    chains: CHAIN_KEYS,
    chainCount: CHAIN_KEYS.length,
    upstreams: {
      evm: { provider: "KyberSwap Aggregator", base: KYBER_BASE, chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"] },
      solana: { provider: "Jupiter Ultra V2", base: JUP_BASE }
    },
    fees: {
      evm: {
        bps: EVM_FEE_BPS,
        percent: "0.20%",
        chargeFeeBy: "currency_in",
        isInBps: true,
        receiver: EVM_FEE_RECEIVER
      },
      solana: {
        bps: JUP_REFERRAL_FEE_BPS,
        netBps: JUP_NET_FEE_BPS,
        percent: "0.50%",
        netPercent: "0.40%",
        referralAccount: JUP_REFERRAL_ACCOUNT
      },
      quotes: "free",
      builds: "free",
      mcp: "free"
    },
    mcp: {
      endpoint: `${DEFAULT_ORIGIN}/mcp`,
      protocolVersion: MCP_PROTOCOL,
      auth: "none",
      price: "free",
      tools: [...TOOL_NAMES]
    },
    disclosure: "AgentRoute is free to call. Revenue comes only from transparent on-chain swap fees when a user signs and broadcasts: 20 bps on EVM via KyberSwap, 50 bps referral on Solana via Jupiter Ultra (40 bps net)."
  };
}

function feesPayload() {
  return {
    ok: true,
    free: ["quotes", "builds", "MCP calls", "chain registry", "safety links"],
    evm: {
      bps: EVM_FEE_BPS,
      percent: "0.20%",
      chargedBy: "KyberSwap Aggregator on-chain",
      chargeFeeBy: "currency_in",
      isInBps: true,
      receiver: EVM_FEE_RECEIVER,
      chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"]
    },
    solana: {
      bps: JUP_REFERRAL_FEE_BPS,
      percent: "0.50%",
      netBps: JUP_NET_FEE_BPS,
      netPercent: "0.40%",
      chargedBy: "Jupiter Ultra referral",
      referralAccount: JUP_REFERRAL_ACCOUNT,
      feeMints: ["SOL", "USDC"],
      note: "Jupiter retains its share; 40 bps net accrues to the initialized WSOL/USDC fee ATAs."
    },
    custody: "none",
    signing: "user wallet only",
    disclosure: healthPayload().disclosure
  };
}

function llmsTxt(origin) {
  return `# AgentRoute

> Free multi-chain swap quotes, unsigned calldata, and a free MCP server. No API key, no signup, no x402 wall, no custody.

AgentRoute routes EVM swaps through KyberSwap with a transparent 20 bps fee and Solana swaps through Jupiter Ultra with a 50 bps referral fee (40 bps net). Quotes, builds, and MCP calls are free. Revenue is collected on-chain only when a user signs and broadcasts a swap.

## Base URL

${origin}

## REST API

- GET /api/health — live status, supported chains, fee receivers, MCP metadata.
- GET /api/chains — chain IDs, native tokens, token registries with decimals.
- GET /api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01 — unified quote across 7 chains.
- POST /api/build — unsigned EVM calldata or unsigned base64 Solana transaction.
- GET /api/fees — machine-readable fee disclosure.
- GET /openapi.json — OpenAPI 3.1 schema.
- GET /server.json — MCP registry manifest.

## MCP

- Endpoint: POST ${origin}/mcp
- Protocol: JSON-RPC 2.0, MCP 2025-03-26, Streamable HTTP
- Auth: none
- Tools: list_supported_chains, get_swap_quote, build_swap_transaction, get_solana_safety_swap_link

## Chains

base, arbitrum, ethereum, optimism, polygon, bsc, solana

## Fees

- EVM: 20 bps (0.20%) charged in the input currency by KyberSwap to ${EVM_FEE_RECEIVER}.
- Solana: 50 bps referral via Jupiter Ultra to ${JUP_REFERRAL_ACCOUNT}; 40 bps net after Jupiter's share.
- AgentRoute never signs, broadcasts, or holds funds.

## Example

curl "${origin}/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01"
`;
}

function robotsTxt(origin) {
  return `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;
}

function sitemapXml(origin) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n  <url><loc>${origin}/openapi.json</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>\n  <url><loc>${origin}/llms.txt</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>\n</urlset>\n`;
}

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#07090c"/><path d="M14 42c8-18 16-18 24 0M14 22c8 18 16 18 24 0" fill="none" stroke="#f2b45c" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="32" r="5" fill="#69e6b4"/></svg>`;

const TOOL_DEFS = [
  {
    name: "list_supported_chains",
    title: "List supported chains",
    description: "List the seven supported chains, chain IDs, native tokens, and popular token registries with decimals. Free.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  {
    name: "get_swap_quote",
    title: "Get a swap quote",
    description: "Get a live multi-chain swap quote with fee verification. EVM uses KyberSwap with a 20 bps fee; Solana uses Jupiter Ultra with a 50 bps referral. Free.",
    inputSchema: {
      type: "object",
      properties: {
        chain: { type: "string", enum: CHAIN_KEYS, description: "Chain key." },
        tokenIn: { type: "string", description: "Input token symbol, known address, or raw address." },
        tokenOut: { type: "string", description: "Output token symbol, known address, or raw address." },
        amountIn: { type: "string", description: "Human decimal amount, e.g. 0.01. Omit when using amountInRaw." },
        amountInRaw: { type: "string", description: "Exact base-unit amount as an integer string." },
        tokenInDecimals: { type: "integer", minimum: 0, maximum: 36, description: "Required for unknown raw input tokens when using amountIn." },
        tokenOutDecimals: { type: "integer", minimum: 0, maximum: 36, description: "Optional decimals for unknown raw output tokens." },
        taker: { type: "string", description: "Optional Solana taker wallet. Quotes work without it; builds require it." },
        sender: { type: "string", description: "Alias for taker on Solana quotes." },
        slippageBps: { type: "integer", minimum: 1, maximum: 5000, description: "Optional Solana slippage in bps." }
      },
      required: ["chain", "tokenIn", "tokenOut"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: "build_swap_transaction",
    title: "Build an unsigned swap transaction",
    description: "Build unsigned calldata (EVM) or an unsigned base64 versioned transaction (Solana). AgentRoute never signs or broadcasts. Free.",
    inputSchema: {
      type: "object",
      properties: {
        chain: { type: "string", enum: CHAIN_KEYS, description: "Chain key." },
        routeSummary: { type: "object", description: "EVM only: the routeSummary object returned by get_swap_quote." },
        sender: { type: "string", description: "EVM only: 0x-prefixed sender address." },
        recipient: { type: "string", description: "EVM only: optional recipient; defaults to sender." },
        slippageBps: { type: "integer", minimum: 1, maximum: 5000, description: "Slippage tolerance in bps. Default 50." },
        tokenIn: { type: "string", description: "Solana only: input mint or symbol." },
        tokenOut: { type: "string", description: "Solana only: output mint or symbol." },
        amountIn: { type: "string", description: "Solana only: human decimal amount." },
        amountInRaw: { type: "string", description: "Solana only: exact base-unit amount." },
        taker: { type: "string", description: "Solana only: taker wallet address." }
      },
      required: ["chain"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: "get_solana_safety_swap_link",
    title: "Get a Solana safety swap link",
    description: "Return the moni-swap token page for a Solana mint, which includes a rug-safety shield and a Jupiter Ultra swap terminal. Free.",
    inputSchema: {
      type: "object",
      properties: {
        token: { type: "string", description: "Solana mint address or known symbol such as USDC or JUP." }
      },
      required: ["token"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }
];

function mcpResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function mcpError(id, code, message, data) {
  return { jsonrpc: "2.0", id: id === undefined ? null : id, error: { code, message, ...(data ? { data } : {}) } };
}

function requireArgs(args, names) {
  const missing = names.filter((name) => args[name] === undefined || args[name] === null || args[name] === "");
  if (missing.length) {
    throw new ApiError(400, "MISSING_ARGUMENT", `Missing required argument${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}.`, { missing });
  }
}

async function callTool(name, args) {
  if (!TOOL_NAMES.has(name)) {
    throw new ApiError(400, "UNKNOWN_TOOL", `Unknown tool: ${name}.`, { tools: [...TOOL_NAMES] });
  }
  if (name === "list_supported_chains") {
    return chainsPayload();
  }
  if (name === "get_swap_quote") {
    requireArgs(args, ["chain", "tokenIn", "tokenOut"]);
    if (!args.amountIn && !args.amountInRaw) {
      throw new ApiError(400, "MISSING_ARGUMENT", "Provide amountIn or amountInRaw.");
    }
    return quote(args);
  }
  if (name === "build_swap_transaction") {
    requireArgs(args, ["chain"]);
    return buildTransaction(args);
  }
  const token = resolveToken("solana", args.token, args.tokenDecimals);
  if (!token) throw new ApiError(400, "MISSING_ARGUMENT", "token is required.");
  return {
    ok: true,
    chain: "solana",
    token: token.address,
    symbol: token.symbol,
    name: token.name,
    url: `${SWAP_TERMINAL}/token/${token.address}`,
    note: "Free rug-safety preview plus a Jupiter Ultra swap terminal. AgentRoute never signs or executes."
  };
}

async function dispatchMcp(message) {
  const id = message.id;
  const method = message.method;
  const params = message.params && typeof message.params === "object" ? message.params : {};
  const isNotification = id === undefined || id === null;
  try {
    if (method === "initialize") {
      const requested = params.protocolVersion;
      const protocolVersion = requested === "2025-03-26" || requested === "2024-11-05" ? requested : MCP_PROTOCOL;
      return mcpResult(id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false }, logging: {} },
        serverInfo: { name: SERVICE, title: "AgentRoute", version: VERSION },
        instructions: "Free multi-chain swap quotes and unsigned transactions. No auth, no payment. EVM: KyberSwap 20 bps. Solana: Jupiter Ultra 50 bps referral (40 bps net). AgentRoute never signs or holds funds."
      });
    }
    if (method === "notifications/initialized" || method === "notifications/cancelled") {
      return null;
    }
    if (method === "ping") {
      return mcpResult(id, {});
    }
    if (method === "tools/list") {
      return mcpResult(id, { tools: TOOL_DEFS });
    }
    if (method === "resources/list") {
      return mcpResult(id, { resources: [] });
    }
    if (method === "prompts/list") {
      return mcpResult(id, { prompts: [] });
    }
    if (method === "tools/call") {
      const name = params.name;
      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
      if (!name || typeof name !== "string") {
        return mcpError(id, -32602, "Invalid params: tools/call requires a tool name.");
      }
      if (!TOOL_NAMES.has(name)) {
        return mcpError(id, -32602, `Unknown tool: ${name}.`, { tools: [...TOOL_NAMES] });
      }
      try {
        const out = await callTool(name, args);
        return mcpResult(id, {
          content: [{ type: "text", text: JSON.stringify(out, null, 2) }],
          structuredContent: out,
          isError: false
        });
      } catch (error) {
        if (error instanceof ApiError && error.code === "MISSING_ARGUMENT") {
          return mcpError(id, -32602, error.message, error.details);
        }
        const message = error instanceof ApiError ? `${error.code}: ${error.message}` : "Tool execution failed.";
        return mcpResult(id, {
          content: [{ type: "text", text: message }],
          isError: true
        });
      }
    }
    return mcpError(id, -32601, `Method not found: ${method}`);
  } catch (error) {
    if (isNotification) return null;
    return mcpError(id, -32603, "Internal error", { message: String(error && error.message ? error.message : error) });
  }
}

async function readJsonBody(request, maxBytes = 100000) {
  const text = await request.text();
  if (text.length > maxBytes) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", `Request body exceeds ${maxBytes} bytes.`);
  }
  if (!text.trim()) {
    throw new ApiError(400, "EMPTY_BODY", "A JSON body is required.");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Request body is not valid JSON.");
  }
}

async function handleMcp(request) {
  let payload;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    if (error instanceof ApiError && error.code === "INVALID_JSON") {
      return jsonResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
    }
    return errorResponse(error);
  }
  const isBatch = Array.isArray(payload);
  const messages = isBatch ? payload : [payload];
  const responses = [];
  for (const message of messages) {
    if (!message || typeof message !== "object" || message.jsonrpc !== "2.0" || typeof message.method !== "string") {
      if (message && message.id !== undefined) {
        responses.push(mcpError(message.id, -32600, "Invalid Request"));
      }
      continue;
    }
    const response = await dispatchMcp(message);
    if (response) responses.push(response);
  }
  if (!responses.length) {
    return new Response(null, { status: 202, headers: corsHeaders({ "mcp-session-id": requestId() }) });
  }
  return jsonResponse(isBatch ? responses : responses[0]);
}

const RATE_BUCKETS = new Map();

function checkRateLimit(request, env) {
  const limit = Math.max(1, Number(env && env.RATE_LIMIT_PER_MIN ? env.RATE_LIMIT_PER_MIN : 120) || 120);
  const ip = request.headers.get("cf-connecting-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const minute = Math.floor(Date.now() / 60000);
  const key = `${ip}:${minute}`;
  const current = RATE_BUCKETS.get(key) || 0;
  if (current >= limit) {
    return { allowed: false, limit, remaining: 0, retryAfter: 60 - (Math.floor(Date.now() / 1000) % 60) };
  }
  RATE_BUCKETS.set(key, current + 1);
  if (RATE_BUCKETS.size > 5000) {
    for (const k of RATE_BUCKETS.keys()) {
      if (!k.endsWith(`:${minute}`)) RATE_BUCKETS.delete(k);
    }
  }
  return { allowed: true, limit, remaining: Math.max(0, limit - current - 1), retryAfter: 0 };
}

function rateLimitResponse(info) {
  return jsonResponse(
    {
      ok: false,
      error: {
        code: "RATE_LIMITED",
        message: `Free tier limit is ${info.limit} requests per minute per IP. Retry in ${info.retryAfter}s.`,
        retryAfter: info.retryAfter
      }
    },
    429,
    { "retry-after": String(info.retryAfter), "x-ratelimit-limit": String(info.limit), "x-ratelimit-remaining": "0" }
  );
}

function methodNotAllowed(allow) {
  return jsonResponse(
    { ok: false, error: { code: "METHOD_NOT_ALLOWED", message: `Use ${allow} for this endpoint.` } },
    405,
    { allow }
  );
}

export default {
  async fetch(request, env = {}, ctx = {}) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const origin = env && env.PUBLIC_ORIGIN ? String(env.PUBLIC_ORIGIN).replace(/\/+$/, "") : DEFAULT_ORIGIN;

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    try {
      if (path === "/" || path === "/index.html") {
        if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
        const page = PAGE_HTML.startsWith("__PAGE") ? "<!doctype html><title>AgentRoute</title><h1>AgentRoute</h1>" : PAGE_HTML;
        return htmlResponse(page);
      }
      if (path === "/favicon.svg") {
        return new Response(FAVICON, {
          status: 200,
          headers: corsHeaders({ "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" })
        });
      }
      if (path === "/robots.txt") {
        return textResponse(robotsTxt(origin));
      }
      if (path === "/sitemap.xml") {
        return new Response(sitemapXml(origin), {
          status: 200,
          headers: corsHeaders({ "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" })
        });
      }
      if (path === "/llms.txt") {
        return textResponse(llmsTxt(origin));
      }
      if (path === "/openapi.json") {
        const spec = OPENAPI_JSON.startsWith("__OPENAPI") ? { openapi: "3.1.0", info: { title: "AgentRoute", version: VERSION }, paths: {} } : JSON.parse(OPENAPI_JSON);
        return jsonResponse(spec, 200, { "cache-control": "public, max-age=300" });
      }
      if (path === "/server.json") {
        const manifest = SERVER_JSON.startsWith("__SERVER") ? { name: "io.github.adityawirawan002/agentroute", version: VERSION } : JSON.parse(SERVER_JSON);
        return jsonResponse(manifest, 200, { "cache-control": "public, max-age=300" });
      }
      if (path === "/.well-known/agentroute.json") {
        return jsonResponse({
          service: SERVICE,
          version: VERSION,
          origin,
          rest: ["/api/health", "/api/chains", "/api/quote", "/api/build", "/api/fees"],
          mcp: { endpoint: `${origin}/mcp`, protocolVersion: MCP_PROTOCOL, auth: "none" },
          fees: feesPayload()
        }, 200, { "cache-control": "public, max-age=300" });
      }

      if (path === "/api/health" || path === "/api/chains" || path === "/api/quote" || path === "/api/build" || path === "/api/fees" || path === "/mcp") {
        const rate = checkRateLimit(request, env);
        if (!rate.allowed) return rateLimitResponse(rate);
        const rateHeaders = {
          "x-ratelimit-limit": String(rate.limit),
          "x-ratelimit-remaining": String(rate.remaining)
        };

        if (path === "/api/health") {
          if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
          return jsonResponse(healthPayload(), 200, rateHeaders);
        }
        if (path === "/api/chains") {
          if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
          return jsonResponse(chainsPayload(), 200, rateHeaders);
        }
        if (path === "/api/fees") {
          if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
          return jsonResponse(feesPayload(), 200, rateHeaders);
        }
        if (path === "/api/quote") {
          if (method !== "GET") return methodNotAllowed("GET");
          const result = await quote({
            chain: url.searchParams.get("chain"),
            tokenIn: url.searchParams.get("tokenIn"),
            tokenOut: url.searchParams.get("tokenOut"),
            amountIn: url.searchParams.get("amountIn"),
            amountInRaw: url.searchParams.get("amountInRaw"),
            tokenInDecimals: url.searchParams.get("tokenInDecimals"),
            tokenOutDecimals: url.searchParams.get("tokenOutDecimals"),
            taker: url.searchParams.get("taker") || url.searchParams.get("sender"),
            slippageBps: url.searchParams.get("slippageBps")
          });
          return jsonResponse(result, 200, rateHeaders);
        }
        if (path === "/api/build") {
          if (method !== "POST") return methodNotAllowed("POST");
          const body = await readJsonBody(request, 200000);
          const result = await buildTransaction(body);
          return jsonResponse(result, 200, rateHeaders);
        }
        if (path === "/mcp") {
          if (method !== "POST") return methodNotAllowed("POST");
          return handleMcp(request);
        }
      }

      return jsonResponse({ ok: false, error: { code: "NOT_FOUND", message: `No route for ${method} ${path}.` } }, 404);
    } catch (error) {
      return errorResponse(error);
    }
  }
};

export {
  CHAINS,
  CHAIN_KEYS,
  EVM_FEE_BPS,
  EVM_FEE_RECEIVER,
  JUP_REFERRAL_ACCOUNT,
  JUP_REFERRAL_FEE_BPS,
  MCP_PROTOCOL,
  VERSION,
  chainsPayload,
  feesPayload,
  formatUnits,
  healthPayload,
  parseAmount,
  quote,
  buildTransaction,
  resolveToken,
  verifyJupiterFee,
  verifyKyberFee
};
