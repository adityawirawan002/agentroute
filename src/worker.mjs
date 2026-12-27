/**
 * AgentRoute v2.3.0 — 10-rail DeFi router: 59-chain permissionless cross-chain bridge
 * (Relay.link + deBridge DLN + Across + Mayan Swift v2 + LI.FI), DEX aggregator
 * (KyberSwap + ParaSwap/Velora v6.2 + 0x Swap API v2 + Jupiter Ultra), MEV-protected
 * intent API (CoW Swap), and free 8-tool MCP server.
 *
 * Zero runtime dependencies. Zero custody. Zero signing.
 * - Cross-chain bridge & swap (59 chains): Relay.link (25 bps appFee) + deBridge DLN (25 bps AffiliateFee) + Across Protocol (25 bps appFee) + Mayan Finance Swift v2 (25 bps referrerBps, Solana -> EVM) + LI.FI (25 bps integratorFee) with parallel best-rate comparison.
 * - MEV-protected intents (Ethereum, Base, Arbitrum, Gnosis): CoW Swap with transparent 25 bps partnerFee.
 * - Single-chain EVM swaps (6 chains): KyberSwap (20 bps) + ParaSwap / Velora Augustus v6.2 (25 bps direct wallet fee transfer) + 0x Swap API v2 (25 bps integratorFee) with live comparison.
 * - Solana swaps: Jupiter Ultra V2 with 50 bps referral fee (40 bps net after Jupiter's share).
 * Quotes, builds, and MCP calls are always free.
 *
 * Generated bundle: dist/worker.mjs (see scripts/build.mjs).
 */

const VERSION = "2.3.0";
const SERVICE = "agentroute";
const USER_AGENT = "AgentRoute/2.3 (+https://route.monis.dpdns.org)";

const EVM_FEE_BPS = 20;
const EVM_FEE_RECEIVER = "0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C";
const SOL_FEE_RECEIVER = "AWLoj1kvKdq5BGWVa4BVhUyyp7RUpwYDBS6sfUdHa8DA";
const RELAY_FEE_BPS = 25;
const DEBRIDGE_FEE_BPS = 25;
const DEBRIDGE_FEE_PERCENT = "0.25";
const ACROSS_FEE_BPS = 25;
const ACROSS_APP_FEE = "0.0025";
const PARASWAP_FEE_BPS = 25;
const PARASWAP_PARTNER_FEE_PCT = 0.25;
const PARASWAP_PARTNER = "moni";
const PARASWAP_VERSION = "6.2";
const MAYAN_FEE_BPS = 25;
const MAYAN_SDK_VERSION = "13_0_0";
const LIFI_FEE_BPS = 25;
const LIFI_FEE = "0.0025";
const LIFI_INTEGRATOR = "moni";
const ZEROX_FEE_BPS = 25;
const ZEROX_VERSION = "v2";
const COW_FEE_BPS = 25;
const JUP_REFERRAL_ACCOUNT = "6Cso17UYVR6cJ83B7uudT8wpsLbrC5ithq3xuJyDs3VV";
const JUP_REFERRAL_FEE_BPS = 50;
const JUP_NET_FEE_BPS = 40;

const KYBER_BASE = "https://aggregator-api.kyberswap.com";
const PARASWAP_BASE = "https://api.paraswap.io";
const ZEROX_BASE = "https://api.0x.org/swap/allowance-holder";
const JUP_BASE = "https://api.jup.ag/swap/v2";
const RELAY_BASE = "https://api.relay.link";
const DEBRIDGE_BASE = "https://dln.debridge.finance/v1.0/dln/order";
const ACROSS_BASE = "https://app.across.to/api/swap/approval";
const MAYAN_BASE = "https://price-api.mayan.finance/v3/quote";
const LIFI_BASE = "https://li.quest/v1/quote";
const COW_BASE = "https://api.cow.fi";
const COW_SETTLEMENT = "0x9008D19f58AAbD9eD0D60971565AA8510560ab41";
const COW_VAULT_RELAYER = "0xC92E8bdf79f0507f65a392b0ab4667716BFE0110";
const SWAP_TERMINAL = "https://swap.monis.dpdns.org";
const DEFAULT_ORIGIN = "https://route.monis.dpdns.org";
const MCP_PROTOCOL = "2025-03-26";

const NATIVE_EVM = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";
const ZERO_EVM = "0x0000000000000000000000000000000000000000";
const DEFAULT_QUOTE_USER = "0x000000000000000000000000000000000000dEaD";
const RELAY_SOLANA_NATIVE = "11111111111111111111111111111111";
const RELAY_CHAINS_TTL_MS = 5 * 60 * 1000;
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

const GNOSIS_TOKENS = [
  { symbol: "xDAI", aliases: ["XDAI", "DAI"], name: "xDAI", address: NATIVE_EVM, decimals: 18, native: true },
  { symbol: "WXDAI", name: "Wrapped xDAI", address: "0xe91D153E0b41518A2Ce8Dd3D7944Fa863463a97d", decimals: 18 },
  { symbol: "USDC", name: "USD Coin (Gnosis)", address: "0xDDAfbb505ad214D7b80b1f830fcCc89B60fb7A83", decimals: 6 },
  { symbol: "USDC.e", name: "Bridged USDC (Gnosis)", address: "0x2a22f9c3b484c3629090FeED35F17Ff8F88f76F0", decimals: 6 },
  { symbol: "WETH", name: "Wrapped Ether", address: "0x6A023CCd1ff6F2045C3309768eAd9E68F978f6e1", decimals: 18 },
  { symbol: "GNO", name: "Gnosis Token", address: "0x9C58BAcC331c9aa871AFD802DB6379a98e80CEdb", decimals: 18 },
  { symbol: "sDAI", name: "Savings xDAI", address: "0xaf204776c7245bF4147c2612BF6e5972Ee483701", decimals: 18 }
];

const COW_CHAINS = {
  ethereum: {
    key: "ethereum",
    cowNetwork: "mainnet",
    chainId: 1,
    name: "Ethereum",
    wrappedNativeSymbol: "WETH",
    tokens: CHAINS.ethereum.tokens
  },
  base: {
    key: "base",
    cowNetwork: "base",
    chainId: 8453,
    name: "Base",
    wrappedNativeSymbol: "WETH",
    tokens: CHAINS.base.tokens
  },
  arbitrum: {
    key: "arbitrum",
    cowNetwork: "arbitrum_one",
    chainId: 42161,
    name: "Arbitrum One",
    wrappedNativeSymbol: "WETH",
    tokens: CHAINS.arbitrum.tokens
  },
  gnosis: {
    key: "gnosis",
    cowNetwork: "xdai",
    chainId: 100,
    name: "Gnosis",
    wrappedNativeSymbol: "WXDAI",
    tokens: GNOSIS_TOKENS
  }
};

const COW_CHAIN_KEYS = Object.keys(COW_CHAINS);

const RELAY_KNOWN_CHAINS = {
  ethereum: { id: 1, key: "ethereum", name: "Ethereum", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  eth: { id: 1, key: "ethereum", name: "Ethereum", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  mainnet: { id: 1, key: "ethereum", name: "Ethereum", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  optimism: { id: 10, key: "optimism", name: "Optimism", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  op: { id: 10, key: "optimism", name: "Optimism", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  bsc: { id: 56, key: "bsc", name: "BNB Smart Chain", vmType: "evm", nativeSymbol: "BNB", nativeDecimals: 18 },
  bnb: { id: 56, key: "bsc", name: "BNB Smart Chain", vmType: "evm", nativeSymbol: "BNB", nativeDecimals: 18 },
  gnosis: { id: 100, key: "gnosis", name: "Gnosis", vmType: "evm", nativeSymbol: "xDAI", nativeDecimals: 18 },
  xdai: { id: 100, key: "gnosis", name: "Gnosis", vmType: "evm", nativeSymbol: "xDAI", nativeDecimals: 18 },
  unichain: { id: 130, key: "unichain", name: "Unichain", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  polygon: { id: 137, key: "polygon", name: "Polygon", vmType: "evm", nativeSymbol: "POL", nativeDecimals: 18 },
  matic: { id: 137, key: "polygon", name: "Polygon", vmType: "evm", nativeSymbol: "POL", nativeDecimals: 18 },
  monad: { id: 143, key: "monad", name: "Monad", vmType: "evm", nativeSymbol: "MON", nativeDecimals: 18 },
  sonic: { id: 146, key: "sonic", name: "Sonic", vmType: "evm", nativeSymbol: "S", nativeDecimals: 18 },
  zksync: { id: 324, key: "zksync", name: "zkSync Era", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  hyperevm: { id: 999, key: "hyperevm", name: "HyperEVM", vmType: "evm", nativeSymbol: "HYPE", nativeDecimals: 18 },
  soneium: { id: 1868, key: "soneium", name: "Soneium", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  mantle: { id: 5000, key: "mantle", name: "Mantle", vmType: "evm", nativeSymbol: "MNT", nativeDecimals: 18 },
  base: { id: 8453, key: "base", name: "Base", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  arbitrum: { id: 42161, key: "arbitrum", name: "Arbitrum One", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  arb: { id: 42161, key: "arbitrum", name: "Arbitrum One", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  avalanche: { id: 43114, key: "avalanche", name: "Avalanche", vmType: "evm", nativeSymbol: "AVAX", nativeDecimals: 18 },
  ink: { id: 57073, key: "ink", name: "Ink", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  linea: { id: 59144, key: "linea", name: "Linea", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  berachain: { id: 80094, key: "berachain", name: "Berachain", vmType: "evm", nativeSymbol: "BERA", nativeDecimals: 18 },
  scroll: { id: 534352, key: "scroll", name: "Scroll", vmType: "evm", nativeSymbol: "ETH", nativeDecimals: 18 },
  solana: { id: 792703809, key: "solana", name: "Solana", vmType: "svm", nativeSymbol: "SOL", nativeDecimals: 9 },
  bitcoin: { id: 8253038, key: "bitcoin", name: "Bitcoin", vmType: "bvm", nativeSymbol: "BTC", nativeDecimals: 8 }
};

const RELAY_CHAIN_BY_ID = new Map(
  Object.values(RELAY_KNOWN_CHAINS).map((c) => [c.id, c])
);

const DEBRIDGE_CHAIN_ID_MAP = new Map([
  [1, 1],
  [10, 10],
  [56, 56],
  [137, 137],
  [8453, 8453],
  [42161, 42161],
  [43114, 43114],
  [59144, 59144],
  [792703809, 7565164],
  [7565164, 7565164],
  [999, 100000022],
  [143, 100000030],
  [25, 100000019]
]);

const ACROSS_SUPPORTED_CHAIN_IDS = new Set([
  1, 10, 56, 130, 137, 143, 324, 480, 999, 8453, 42161, 43114, 57073, 59144
]);

const MAYAN_EVM_CHAINS = new Map([
  [1, "ethereum"],
  [10, "optimism"],
  [56, "bsc"],
  [137, "polygon"],
  [8453, "base"],
  [42161, "arbitrum"],
  [43114, "avalanche"]
]);

const LIFI_SUPPORTED_CHAIN_IDS = new Set([
  1, 10, 56, 100, 130, 137, 143, 146, 324, 8453, 42161, 43114, 59144, 534352
]);

const ZEROX_SUPPORTED_CHAIN_IDS = new Set([1, 10, 56, 137, 8453, 42161]);

const CHAIN_KEYS = Object.keys(CHAINS);
const TOOL_NAMES = new Set([
  "list_supported_chains",
  "get_swap_quote",
  "build_swap_transaction",
  "get_solana_safety_swap_link",
  "list_bridge_chains",
  "get_cross_chain_bridge_quote",
  "compare_bridge_quotes",
  "get_mev_protected_quote"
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
  "content-security-policy": "default-src 'none'; script-src 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};

const OG_SVG_HEADERS = {
  "content-type": "image/svg+xml; charset=utf-8",
  "cache-control": "public, max-age=300",
  "content-security-policy": "default-src 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer"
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

function getEnvKey(env, key) {
  if (!env || typeof env !== "object") return "";
  const val = env[key];
  return typeof val === "string" ? val.trim() : "";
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
  const aliasMap = {
    "1": "ethereum",
    "10": "optimism",
    "56": "bsc",
    "101": "solana",
    "137": "polygon",
    "8453": "base",
    "42161": "arbitrum",
    "792703809": "solana",
    eth: "ethereum",
    bnb: "bsc",
    matic: "polygon",
    solana: "solana"
  };
  const mapped = aliasMap[key] || key;
  if (!CHAINS[mapped]) {
    throw new ApiError(400, "UNSUPPORTED_CHAIN", `Unsupported chain "${value}". Use one of: ${CHAIN_KEYS.join(", ")}.`, { supported: CHAIN_KEYS });
  }
  return mapped;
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

function verifyRelayFee(body) {
  const appFee = body && body.fees && body.fees.app ? body.fees.app : null;
  const rawAmount = appFee && appFee.amount !== undefined && appFee.amount !== null ? String(appFee.amount) : null;
  let amountValid = false;
  if (rawAmount && /^\d+$/.test(rawAmount)) {
    amountValid = BigInt(rawAmount) > 0n;
  }
  const hasSteps = Boolean(body && Array.isArray(body.steps) && body.steps.length > 0);
  return {
    ok: Boolean(appFee) && amountValid && hasSteps,
    expected: { bps: RELAY_FEE_BPS, recipient: EVM_FEE_RECEIVER, nonzeroAppFee: true },
    observed: appFee ? { amount: rawAmount, amountFormatted: appFee.amountFormatted || null, amountUsd: appFee.amountUsd || null } : null,
    checks: { appFeePresent: Boolean(appFee), amountNonzero: amountValid, hasSteps }
  };
}

function verifyDebridgeFee(body, expectedRecipient = EVM_FEE_RECEIVER) {
  const est = body && body.estimation ? body.estimation : null;
  const costs = est && Array.isArray(est.costsDetails) ? est.costsDetails : [];
  const aff = costs.find((c) => c && c.type === "AffiliateFee") || null;
  const payload = aff && aff.payload ? aff.payload : null;
  const rawBps = payload && payload.feeBps !== undefined ? Number(payload.feeBps) : NaN;
  const rawAmount = payload && payload.feeAmount !== undefined && payload.feeAmount !== null ? String(payload.feeAmount) : null;
  let amountValid = false;
  if (rawAmount && /^\d+$/.test(rawAmount)) {
    amountValid = BigInt(rawAmount) > 0n;
  }
  const bpsOk = rawBps === DEBRIDGE_FEE_BPS;
  const hasOut = Boolean(est && est.dstChainTokenOut && est.dstChainTokenOut.amount && /^\d+$/.test(String(est.dstChainTokenOut.amount)));
  return {
    ok: Boolean(aff) && bpsOk && amountValid && hasOut,
    expected: { bps: DEBRIDGE_FEE_BPS, recipient: expectedRecipient, nonzeroAffiliateFee: true },
    observed: payload ? { feeBps: payload.feeBps, feeAmount: rawAmount } : null,
    checks: { affiliateFeePresent: Boolean(aff), bpsOk, amountNonzero: amountValid, hasOut }
  };
}

function verifyCowFee(body) {
  const q = body && body.quote ? body.quote : null;
  let parsedAppData = null;
  if (q && typeof q.appData === "string") {
    try {
      parsedAppData = JSON.parse(q.appData);
    } catch {
      parsedAppData = null;
    }
  } else if (q && q.appData && typeof q.appData === "object") {
    parsedAppData = q.appData;
  }
  const partnerFee = parsedAppData && parsedAppData.metadata ? parsedAppData.metadata.partnerFee : null;
  const bpsOk = Boolean(partnerFee && Number(partnerFee.bps) === COW_FEE_BPS);
  const recipientOk = Boolean(partnerFee && typeof partnerFee.recipient === "string" && partnerFee.recipient.toLowerCase() === EVM_FEE_RECEIVER.toLowerCase());
  const verifiedOk = Boolean(body && body.verified === true);
  let buyAmountOk = false;
  if (q && q.buyAmount !== undefined && /^\d+$/.test(String(q.buyAmount))) {
    buyAmountOk = BigInt(String(q.buyAmount)) > 0n;
  }
  return {
    ok: bpsOk && recipientOk && verifiedOk && buyAmountOk,
    expected: { bps: COW_FEE_BPS, recipient: EVM_FEE_RECEIVER, verified: true },
    observed: { verified: body ? body.verified : null, partnerFee: partnerFee || null, buyAmount: q ? q.buyAmount : null },
    checks: { bpsOk, recipientOk, verifiedOk, buyAmountOk }
  };
}

function verifyAcrossFee(body) {
  const appFee = body && body.fees && body.fees.total && body.fees.total.details
    ? body.fees.total.details.app
    : null;
  const rawAmount = appFee && appFee.amount !== undefined && appFee.amount !== null ? String(appFee.amount) : null;
  let amountNonzero = false;
  if (rawAmount && /^\d+$/.test(rawAmount)) {
    amountNonzero = BigInt(rawAmount) > 0n;
  }
  const swapTx = body && body.swapTx ? body.swapTx : null;
  const hasSwapTxData = Boolean(
    swapTx &&
    typeof swapTx.data === "string" &&
    /^0x[0-9a-fA-F]+$/.test(swapTx.data) &&
    swapTx.data.length > 2 &&
    isEvmAddress(swapTx.to)
  );
  const expectedOut = body && body.expectedOutputAmount !== undefined && body.expectedOutputAmount !== null
    ? String(body.expectedOutputAmount)
    : null;
  let hasExpectedOut = false;
  if (expectedOut && /^\d+$/.test(expectedOut)) {
    hasExpectedOut = BigInt(expectedOut) > 0n;
  }
  const recipientEmbeddedInCalldata = Boolean(
    hasSwapTxData && swapTx.data.toLowerCase().includes(EVM_FEE_RECEIVER.slice(2).toLowerCase())
  );
  return {
    ok: Boolean(appFee) && amountNonzero && hasSwapTxData && hasExpectedOut,
    expected: { appFee: ACROSS_APP_FEE, bps: ACROSS_FEE_BPS, recipient: EVM_FEE_RECEIVER, nonzeroAppFee: true, swapTxDataPresent: true },
    observed: {
      appFee: appFee ? { amount: rawAmount, amountUsd: appFee.amountUsd || null, token: appFee.token ? appFee.token.symbol : null } : null,
      swapTxTo: swapTx ? swapTx.to || null : null,
      swapTxDataBytes: hasSwapTxData ? (swapTx.data.length - 2) / 2 : 0,
      recipientEmbeddedInCalldata,
      expectedOutputAmount: expectedOut
    },
    checks: { appFeePresent: Boolean(appFee), amountNonzero, hasSwapTxData, hasExpectedOut }
  };
}

function verifyParaswapFee(priceRoute, txBody = null) {
  const pr = priceRoute && typeof priceRoute === "object" && !Array.isArray(priceRoute) ? priceRoute : null;
  const partnerOk = Boolean(pr && String(pr.partner || "").toLowerCase() === PARASWAP_PARTNER.toLowerCase());
  const feeNum = pr && pr.partnerFee !== undefined && pr.partnerFee !== null ? Number(pr.partnerFee) : NaN;
  const partnerFeeOk = Number.isFinite(feeNum) && Math.abs(feeNum - PARASWAP_PARTNER_FEE_PCT) < 1e-9;
  const versionOk = Boolean(pr && String(pr.version || "").startsWith("6."));
  const rawOut = pr ? String(pr.destAmountAfterFee ?? pr.destAmount ?? "") : "";
  let hasDestAmount = false;
  if (/^\d+$/.test(rawOut)) {
    hasDestAmount = BigInt(rawOut) > 0n;
  }
  const checks = { priceRoutePresent: Boolean(pr), partnerOk, partnerFeeOk, versionOk, hasDestAmount };
  let txOk = true;
  let observedTx = null;
  if (txBody !== null) {
    const hasTxData = Boolean(
      txBody &&
      typeof txBody.data === "string" &&
      /^0x[0-9a-fA-F]+$/.test(txBody.data) &&
      txBody.data.length > 2 &&
      isEvmAddress(txBody.to)
    );
    const recipientInCalldata = Boolean(
      hasTxData && txBody.data.toLowerCase().includes(EVM_FEE_RECEIVER.slice(2).toLowerCase())
    );
    checks.hasTxData = hasTxData;
    checks.recipientInCalldata = recipientInCalldata;
    txOk = hasTxData && recipientInCalldata;
    observedTx = {
      to: txBody ? txBody.to || null : null,
      dataBytes: hasTxData ? (txBody.data.length - 2) / 2 : 0,
      recipientInCalldata
    };
  }
  return {
    ok: Boolean(pr) && partnerOk && partnerFeeOk && versionOk && hasDestAmount && txOk,
    expected: { partner: PARASWAP_PARTNER, partnerFee: PARASWAP_PARTNER_FEE_PCT, bps: PARASWAP_FEE_BPS, partnerAddress: EVM_FEE_RECEIVER, isDirectFeeTransfer: true },
    observed: pr ? { partner: pr.partner || null, partnerFee: pr.partnerFee ?? null, version: pr.version || null, destAmount: pr.destAmount || null, destAmountAfterFee: pr.destAmountAfterFee || null, ...(observedTx ? { tx: observedTx } : {}) } : null,
    checks
  };
}

function verifyMayanFee(quoteOrBody) {
  const q = quoteOrBody && Array.isArray(quoteOrBody.quotes)
    ? (quoteOrBody.quotes.find((item) => item && String(item.type || "").toUpperCase() === "SWIFT") || quoteOrBody.quotes[0] || null)
    : (quoteOrBody && typeof quoteOrBody === "object" ? quoteOrBody : null);
  const bpsNum = q && q.referrerBps !== undefined && q.referrerBps !== null ? Number(q.referrerBps) : NaN;
  const referrerBpsOk = bpsNum === MAYAN_FEE_BPS;
  const isSwift = Boolean(q && String(q.type || "").toUpperCase() === "SWIFT");
  const rawOut = q && q.expectedAmountOutBaseUnits !== undefined && q.expectedAmountOutBaseUnits !== null
    ? String(q.expectedAmountOutBaseUnits)
    : null;
  const hasBaseOut = Boolean(rawOut && /^\d+$/.test(rawOut) && BigInt(rawOut) > 0n);
  const hasFloatOut = Boolean(q && Number.isFinite(Number(q.expectedAmountOut)) && Number(q.expectedAmountOut) > 0);
  const hasOut = hasBaseOut || hasFloatOut;
  return {
    ok: Boolean(q) && referrerBpsOk && isSwift && hasOut,
    expected: { referrerBps: MAYAN_FEE_BPS, type: "SWIFT", referrer: SOL_FEE_RECEIVER, referrerEvm: EVM_FEE_RECEIVER },
    observed: q ? { type: q.type || null, swiftVersion: q.swiftVersion || null, referrerBps: q.referrerBps ?? null, expectedAmountOut: q.expectedAmountOut ?? null, expectedAmountOutBaseUnits: rawOut } : null,
    checks: { quotePresent: Boolean(q), referrerBpsOk, isSwift, hasOut }
  };
}

function verifyLifiFee(body) {
  const est = body && body.estimate && typeof body.estimate === "object" ? body.estimate : null;
  const rawToAmount = est && est.toAmount !== undefined && est.toAmount !== null ? String(est.toAmount) : null;
  const toAmountOk = Boolean(rawToAmount && /^\d+$/.test(rawToAmount) && BigInt(rawToAmount) > 0n);

  const tx = body && body.transactionRequest && typeof body.transactionRequest === "object" ? body.transactionRequest : null;
  const hasTxRequest = Boolean(
    tx &&
    isEvmAddress(tx.to) &&
    typeof tx.data === "string" &&
    /^0x[0-9a-fA-F]+$/.test(tx.data) &&
    tx.data.length > 2
  );

  const feeCosts = est && Array.isArray(est.feeCosts) ? est.feeCosts : [];
  let matchedCost = null;
  let integratorFeeRaw = null;
  let recipientOk = false;
  let recipientsChecked = false;

  for (const fc of feeCosts) {
    if (!fc || !fc.feeSplit || typeof fc.feeSplit !== "object") continue;
    const rawFee = fc.feeSplit.integratorFee !== undefined && fc.feeSplit.integratorFee !== null
      ? String(fc.feeSplit.integratorFee)
      : null;
    if (!rawFee || !/^\d+$/.test(rawFee) || BigInt(rawFee) <= 0n) continue;
    if (Array.isArray(fc.feeSplit.recipients)) {
      recipientsChecked = true;
      const recMatch = fc.feeSplit.recipients.find((r) => {
        if (!r || String(r.name || "").toLowerCase() !== LIFI_INTEGRATOR.toLowerCase()) return false;
        if (r.fee === undefined || r.fee === null) return false;
        const rs = String(r.fee);
        if (/^\d+$/.test(rs)) return BigInt(rs) > 0n;
        const rn = Number(r.fee);
        return Number.isFinite(rn) && rn > 0;
      });
      if (!recMatch) continue;
      recipientOk = true;
    } else {
      recipientOk = true;
    }
    matchedCost = fc;
    integratorFeeRaw = rawFee;
    break;
  }

  const integratorOk = body && body.integrator !== undefined && body.integrator !== null
    ? String(body.integrator).toLowerCase() === LIFI_INTEGRATOR.toLowerCase()
    : true;
  const feeParamOk = body && body.fee !== undefined && body.fee !== null
    ? (Number.isFinite(Number(body.fee)) && Math.abs(Number(body.fee) - Number(LIFI_FEE)) < 1e-9)
    : true;

  const integratorFeeOk = Boolean(matchedCost && integratorFeeRaw);
  return {
    ok: integratorFeeOk && recipientOk && integratorOk && feeParamOk && toAmountOk && hasTxRequest,
    expected: { integrator: LIFI_INTEGRATOR, fee: LIFI_FEE, bps: LIFI_FEE_BPS, nonzeroIntegratorFee: true, txRequestPresent: true },
    observed: {
      integrator: body && body.integrator !== undefined ? body.integrator : null,
      fee: body && body.fee !== undefined ? body.fee : null,
      integratorFee: integratorFeeRaw,
      recipientsChecked,
      toAmount: rawToAmount,
      txTo: tx ? tx.to || null : null,
      txDataBytes: hasTxRequest ? (tx.data.length - 2) / 2 : 0
    },
    checks: { integratorFeeOk, recipientOk, integratorOk, feeParamOk, toAmountOk, hasTxRequest }
  };
}

function verifyZeroXFee(body, { requireTx = false } = {}) {
  const obj = body && typeof body === "object" && !Array.isArray(body) ? body : null;
  const liquidityOk = Boolean(obj && obj.liquidityAvailable !== false);
  const integratorFee = obj && obj.fees && obj.fees.integratorFee && typeof obj.fees.integratorFee === "object"
    ? obj.fees.integratorFee
    : null;
  const rawFeeAmount = integratorFee && integratorFee.amount !== undefined && integratorFee.amount !== null
    ? String(integratorFee.amount)
    : null;
  const integratorFeeNonzero = Boolean(rawFeeAmount && /^\d+$/.test(rawFeeAmount) && BigInt(rawFeeAmount) > 0n);
  const rawBuyAmount = obj && obj.buyAmount !== undefined && obj.buyAmount !== null ? String(obj.buyAmount) : null;
  const buyAmountOk = Boolean(rawBuyAmount && /^\d+$/.test(rawBuyAmount) && BigInt(rawBuyAmount) > 0n);

  const tx = obj && obj.transaction && typeof obj.transaction === "object" ? obj.transaction : null;
  const hasTx = Boolean(
    tx &&
    isEvmAddress(tx.to) &&
    typeof tx.data === "string" &&
    /^0x[0-9a-fA-F]+$/.test(tx.data) &&
    tx.data.length > 2
  );
  const txOk = requireTx ? hasTx : true;
  const checks = {
    liquidityOk,
    integratorFeePresent: Boolean(integratorFee),
    integratorFeeNonzero,
    buyAmountOk,
    ...(requireTx ? { hasTx } : {})
  };
  return {
    ok: liquidityOk && integratorFeeNonzero && buyAmountOk && txOk,
    expected: { bps: ZEROX_FEE_BPS, recipient: EVM_FEE_RECEIVER, nonzeroIntegratorFee: true, ...(requireTx ? { transactionPresent: true } : {}) },
    observed: obj ? {
      liquidityAvailable: obj.liquidityAvailable ?? null,
      buyAmount: rawBuyAmount,
      integratorFee: integratorFee ? { amount: rawFeeAmount, token: integratorFee.token || null, type: integratorFee.type || null } : null,
      ...(requireTx ? { txTo: tx ? tx.to || null : null, txDataBytes: hasTx ? (tx.data.length - 2) / 2 : 0 } : {})
    } : null,
    checks
  };
}

async function upstreamJson(url, init, label) {
  let response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        accept: "application/json",
        "user-agent": USER_AGENT,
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
    const message = body && (body.message || body.description || body.errorMessage || body.error)
      ? String(body.message || body.description || body.errorMessage || body.error)
      : `HTTP ${response.status}`;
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

const QUOTE_CHAIN_ALIASES = ["chain", "fromChain", "srcChain", "network", "chainId"];
const QUOTE_TOKEN_IN_ALIASES = ["tokenIn", "fromToken", "srcToken", "sellToken", "from", "inputMint"];
const QUOTE_TOKEN_OUT_ALIASES = ["tokenOut", "toToken", "dstToken", "buyToken", "to", "outputMint"];
const QUOTE_AMOUNT_IN_ALIASES = ["amountIn", "amount", "sellAmount", "value"];
const QUOTE_AMOUNT_IN_RAW_ALIASES = ["amountInRaw", "amountRaw", "sellAmountRaw"];
const QUOTE_PARAM_KEYS = [
  ...QUOTE_CHAIN_ALIASES,
  ...QUOTE_TOKEN_IN_ALIASES,
  ...QUOTE_TOKEN_OUT_ALIASES,
  ...QUOTE_AMOUNT_IN_ALIASES,
  ...QUOTE_AMOUNT_IN_RAW_ALIASES
];
const BRIDGE_ORIGIN_CHAIN_ALIASES = ["originChain", "originChainId", "fromChain", "fromChainId", "srcChain", "sourceChain", "from"];
const BRIDGE_DEST_CHAIN_ALIASES = ["destinationChain", "destinationChainId", "toChain", "toChainId", "dstChain", "destChain", "targetChain", "to"];
const BRIDGE_ORIGIN_CURRENCY_ALIASES = ["originCurrency", "fromToken", "srcToken", "tokenIn", "inputToken", "sellToken", "originToken", "token", "currency", "asset"];
const BRIDGE_DEST_CURRENCY_ALIASES = ["destinationCurrency", "toToken", "dstToken", "destToken", "tokenOut", "outputToken", "buyToken", "destinationToken", "token", "currency", "asset"];
const BRIDGE_AMOUNT_ALIASES = ["amount", "amountIn", "sellAmount", "value"];
const BRIDGE_AMOUNT_RAW_ALIASES = ["amountRaw", "amountInRaw", "sellAmountRaw"];
const BRIDGE_PARAM_KEYS = [
  ...BRIDGE_ORIGIN_CHAIN_ALIASES,
  ...BRIDGE_DEST_CHAIN_ALIASES,
  ...BRIDGE_ORIGIN_CURRENCY_ALIASES,
  ...BRIDGE_DEST_CURRENCY_ALIASES,
  ...BRIDGE_AMOUNT_ALIASES,
  ...BRIDGE_AMOUNT_RAW_ALIASES
];
const BRIDGE_COMPARE_SHOWCASE_DEFAULTS = {
  originChain: "base",
  destinationChain: "polygon",
  originCurrency: "USDC",
  destinationCurrency: "USDC",
  amount: "100"
};

function pickAlias(source, keys) {
  if (!source) return undefined;
  let firstPresent;
  for (const key of keys) {
    const value = typeof source.get === "function" ? source.get(key) : source[key];
    if (value !== undefined && value !== null) {
      if (firstPresent === undefined) firstPresent = value;
      if (String(value).trim() !== "") return value;
    }
  }
  return firstPresent;
}

function normalizeQuoteArgs(raw = {}) {
  return {
    ...raw,
    chain: pickAlias(raw, QUOTE_CHAIN_ALIASES),
    tokenIn: pickAlias(raw, QUOTE_TOKEN_IN_ALIASES),
    tokenOut: pickAlias(raw, QUOTE_TOKEN_OUT_ALIASES),
    amountIn: pickAlias(raw, QUOTE_AMOUNT_IN_ALIASES),
    amountInRaw: pickAlias(raw, QUOTE_AMOUNT_IN_RAW_ALIASES),
    taker: pickAlias(raw, ["taker", "sender"])
  };
}

function normalizeBridgeArgs(raw = {}) {
  const originCurrency = pickAlias(raw, BRIDGE_ORIGIN_CURRENCY_ALIASES);
  const destinationCurrency = pickAlias(raw, BRIDGE_DEST_CURRENCY_ALIASES);
  return {
    ...raw,
    originChain: pickAlias(raw, BRIDGE_ORIGIN_CHAIN_ALIASES),
    destinationChain: pickAlias(raw, BRIDGE_DEST_CHAIN_ALIASES),
    originCurrency: originCurrency !== undefined ? originCurrency : destinationCurrency,
    destinationCurrency: destinationCurrency !== undefined ? destinationCurrency : originCurrency,
    amount: pickAlias(raw, BRIDGE_AMOUNT_ALIASES),
    amountRaw: pickAlias(raw, BRIDGE_AMOUNT_RAW_ALIASES),
    originDecimals: pickAlias(raw, ["originDecimals", "tokenInDecimals"]),
    destinationDecimals: pickAlias(raw, ["destinationDecimals", "tokenOutDecimals"]),
    user: pickAlias(raw, ["user", "sender", "taker"]),
    recipient: pickAlias(raw, ["recipient", "receiver"]),
    slippageBps: pickAlias(raw, ["slippageBps", "slippageTolerance"])
  };
}

async function quote(args, env = {}) {
  args = normalizeQuoteArgs(args);
  const chainKey = normalizeChain(args.chain);
  const cfg = CHAINS[chainKey];
  const provider = String(args.provider || (cfg.type === "evm" ? "kyberswap" : "jupiter")).trim().toLowerCase();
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
    if (provider === "kyberswap") {
      if (args.provider) {
        return quoteEvm(cfg, tokenIn, tokenOut, amountInRaw);
      }
      try {
        return await quoteEvm(cfg, tokenIn, tokenOut, amountInRaw);
      } catch (kyberErr) {
        if (kyberErr instanceof ApiError && kyberErr.code === "FEE_NOT_APPLIED") {
          throw kyberErr;
        }
        try {
          const fallback = await quoteParaswap(cfg, tokenIn, tokenOut, amountInRaw);
          return { ...fallback, fallbackFrom: "kyberswap" };
        } catch {
          if (env.ZEROX_API_KEY) {
            const fallback0x = await quoteZeroX(cfg, tokenIn, tokenOut, amountInRaw, args, env);
            return { ...fallback0x, fallbackFrom: "kyberswap" };
          }
          throw kyberErr;
        }
      }
    }
    if (provider === "paraswap" || provider === "velora") {
      return quoteParaswap(cfg, tokenIn, tokenOut, amountInRaw);
    }
    if (provider === "0x" || provider === "zerox") {
      return quoteZeroX(cfg, tokenIn, tokenOut, amountInRaw, args, env);
    }
    if (provider === "auto" || provider === "best") {
      const cmp = await swapCompare(args, env);
      return { ...cmp.winner, comparison: cmp.comparison, providers: cmp.providers };
    }
    throw new ApiError(400, "INVALID_PROVIDER", `Unsupported EVM swap provider "${args.provider}". Use kyberswap, paraswap, 0x, or auto.`);
  }
  if (provider !== "jupiter" && provider !== "jupiter-ultra" && provider !== "auto" && provider !== "best") {
    throw new ApiError(400, "INVALID_PROVIDER", `Unsupported Solana swap provider "${args.provider}". Use jupiter.`);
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

function paraswapPricesUrl(cfg, tokenIn, tokenOut, amountInRaw) {
  const url = new URL(`${PARASWAP_BASE}/prices`);
  url.searchParams.set("version", PARASWAP_VERSION);
  url.searchParams.set("network", String(cfg.chainId));
  url.searchParams.set("srcToken", tokenIn.address);
  url.searchParams.set("srcDecimals", String(tokenIn.decimals));
  url.searchParams.set("destToken", tokenOut.address);
  url.searchParams.set("destDecimals", String(tokenOut.decimals));
  url.searchParams.set("amount", amountInRaw);
  url.searchParams.set("side", "SELL");
  url.searchParams.set("partner", PARASWAP_PARTNER);
  url.searchParams.set("partnerAddress", EVM_FEE_RECEIVER);
  url.searchParams.set("partnerFeeBps", String(PARASWAP_FEE_BPS));
  url.searchParams.set("isDirectFeeTransfer", "true");
  return url;
}

async function quoteParaswap(cfg, tokenIn, tokenOut, amountInRaw) {
  const url = paraswapPricesUrl(cfg, tokenIn, tokenOut, amountInRaw);
  const body = await upstreamJson(url.toString(), {}, "ParaSwap / Velora prices");
  if (!body || !body.priceRoute) {
    throw new ApiError(502, "NO_ROUTE", (body && body.error) || "ParaSwap returned no route.", { upstream: body });
  }
  const pr = body.priceRoute;
  const fee = verifyParaswapFee(pr);
  if (!fee.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "ParaSwap / Velora did not echo partner=moni and partnerFee=0.25 (25 bps). Refusing to return an unmonetized route.", { fee });
  }
  const netOutRaw = String(pr.destAmountAfterFee || pr.destAmount);
  return {
    ok: true,
    protocol: "paraswap",
    version: String(pr.version || PARASWAP_VERSION),
    chain: cfg.key,
    chainId: cfg.chainId,
    chainName: cfg.name,
    tokenIn: tokenSummary(tokenIn),
    tokenOut: tokenSummary(tokenOut),
    amountIn: formatUnits(amountInRaw, tokenIn.decimals),
    amountInRaw,
    amountOut: formatUnits(netOutRaw, tokenOut.decimals),
    amountOutRaw: netOutRaw,
    amountOutBeforeFeeRaw: String(pr.destAmount),
    amountInUsd: pr.srcUSD || null,
    amountOutUsd: pr.destUSD || null,
    priceImpactPct: usdImpact(pr.srcUSD, pr.destUSD),
    priceImpactNote: "Net USD impact across ParaSwap / Velora Augustus v6.2 liquidity.",
    gas: pr.gasCost || null,
    gasUsd: pr.gasCostUSD || null,
    routerAddress: pr.contractAddress || null,
    tokenTransferProxy: pr.tokenTransferProxy || null,
    fee: {
      bps: PARASWAP_FEE_BPS,
      netBps: PARASWAP_FEE_BPS,
      percent: "0.25%",
      partner: PARASWAP_PARTNER,
      receiver: EVM_FEE_RECEIVER,
      isDirectFeeTransfer: true,
      verified: true,
      disclosure: "0.25% (25 bps) partner fee via ParaSwap / Velora Augustus v6.2 transferred atomically directly to the public receiver (isDirectFeeTransfer=true). Quotes and builds are free."
    },
    priceRoute: pr,
    upstream: "paraswap"
  };
}

function zeroxSwapFeeToken(tokenIn, tokenOut) {
  return tokenOut.native && !tokenIn.native ? tokenIn.address : tokenOut.address;
}

function zeroxUrl(endpoint, cfg, tokenIn, tokenOut, amountInRaw, { taker, slippageBps } = {}) {
  const url = new URL(`${ZEROX_BASE}/${endpoint}`);
  const sellToken = tokenIn.native ? NATIVE_EVM : tokenIn.address;
  const buyToken = tokenOut.native ? NATIVE_EVM : tokenOut.address;
  const feeToken = zeroxSwapFeeToken(tokenIn, tokenOut);
  url.searchParams.set("chainId", String(cfg.chainId));
  url.searchParams.set("sellToken", sellToken);
  url.searchParams.set("buyToken", buyToken);
  url.searchParams.set("sellAmount", amountInRaw);
  url.searchParams.set("swapFeeRecipient", EVM_FEE_RECEIVER);
  url.searchParams.set("swapFeeBps", String(ZEROX_FEE_BPS));
  url.searchParams.set("swapFeeToken", feeToken);
  if (taker) url.searchParams.set("taker", taker);
  if (slippageBps !== undefined) url.searchParams.set("slippageBps", String(slippageBps));
  return { url, swapFeeToken: feeToken };
}

async function quoteZeroX(cfg, tokenIn, tokenOut, amountInRaw, args = {}, env = {}) {
  const apiKey = getEnvKey(env, "ZEROX_API_KEY");
  if (!apiKey) {
    throw new ApiError(503, "ZEROX_NOT_CONFIGURED", "0x Swap API v2 is not configured on this Worker (missing ZEROX_API_KEY). Use provider=kyberswap or provider=paraswap.");
  }
  if (!ZEROX_SUPPORTED_CHAIN_IDS.has(cfg.chainId)) {
    throw new ApiError(400, "ZEROX_UNSUPPORTED_CHAIN", `0x Swap API v2 does not support chain "${cfg.key}" (chainId ${cfg.chainId}).`);
  }
  const taker = args.taker || args.sender || null;
  if (taker && !isEvmAddress(taker)) {
    throw new ApiError(400, "INVALID_SENDER", "taker/sender must be a 0x-prefixed EVM address.");
  }
  const slippageBps = optionalSlippage(args.slippageBps);
  const { url, swapFeeToken } = zeroxUrl("price", cfg, tokenIn, tokenOut, amountInRaw, { taker, slippageBps });
  const body = await upstreamJson(
    url.toString(),
    { headers: { "0x-api-key": apiKey, "0x-version": ZEROX_VERSION } },
    "0x Swap API v2 price"
  );
  if (!body || body.liquidityAvailable === false) {
    throw new ApiError(502, "NO_ROUTE", "0x Swap API v2 returned no available liquidity for this pair.", { upstream: body });
  }
  const fee = verifyZeroXFee(body, { requireTx: false });
  if (!fee.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "0x Swap API v2 did not echo a nonzero 25 bps fees.integratorFee. Refusing to return an unmonetized route.", { fee });
  }
  const integratorFee = body.fees.integratorFee;
  const feeTokenAddress = integratorFee.token || swapFeeToken;
  const feeIsIn = feeTokenAddress.toLowerCase() === tokenIn.address.toLowerCase();
  const feeDecimals = feeIsIn ? tokenIn.decimals : tokenOut.decimals;
  const feeSymbol = feeIsIn ? tokenIn.symbol : tokenOut.symbol;
  return {
    ok: true,
    protocol: "0x",
    version: ZEROX_VERSION,
    chain: cfg.key,
    chainId: cfg.chainId,
    chainName: cfg.name,
    tokenIn: tokenSummary(tokenIn),
    tokenOut: tokenSummary(tokenOut),
    amountIn: formatUnits(body.sellAmount || amountInRaw, tokenIn.decimals),
    amountInRaw: String(body.sellAmount || amountInRaw),
    amountOut: formatUnits(body.buyAmount, tokenOut.decimals),
    amountOutRaw: String(body.buyAmount),
    minAmountOut: body.minBuyAmount ? formatUnits(body.minBuyAmount, tokenOut.decimals) : null,
    minAmountOutRaw: body.minBuyAmount ? String(body.minBuyAmount) : null,
    amountInUsd: null,
    amountOutUsd: null,
    gas: body.gas || null,
    gasPrice: body.gasPrice || null,
    totalNetworkFee: body.totalNetworkFee || null,
    allowanceTarget: body.allowanceTarget || (body.issues && body.issues.allowance ? body.issues.allowance.spender : null) || null,
    issues: body.issues || null,
    route: body.route || null,
    fees: body.fees,
    fee: {
      bps: ZEROX_FEE_BPS,
      netBps: ZEROX_FEE_BPS,
      percent: "0.25%",
      receiver: EVM_FEE_RECEIVER,
      token: feeTokenAddress,
      currency: feeSymbol,
      amount: String(integratorFee.amount),
      amountFormatted: formatUnits(integratorFee.amount, feeDecimals),
      type: integratorFee.type || "volume",
      verified: true,
      disclosure: "0.25% (25 bps) integratorFee via 0x Swap API v2 (AllowanceHolder) paid on-chain to the public receiver. Quotes and builds are free."
    },
    zid: body.zid || null,
    upstream: "0x"
  };
}

async function swapCompare(args, env = {}) {
  args = normalizeQuoteArgs(args);
  const chainKey = normalizeChain(args.chain);
  const cfg = CHAINS[chainKey];
  if (cfg.type !== "evm") {
    throw new ApiError(400, "SWAP_COMPARE_EVM_ONLY", "Swap comparison across KyberSwap, ParaSwap, and 0x v2 is EVM-only. Use /api/quote for Solana.");
  }
  const tokenIn = resolveToken(chainKey, args.tokenIn, args.tokenInDecimals);
  const tokenOut = resolveToken(chainKey, args.tokenOut, args.tokenOutDecimals);
  if (!tokenIn) throw new ApiError(400, "MISSING_TOKEN_IN", "tokenIn is required.");
  if (!tokenOut) throw new ApiError(400, "MISSING_TOKEN_OUT", "tokenOut is required.");
  if (tokenIn.address.toLowerCase() === tokenOut.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "tokenIn and tokenOut must differ.");
  }
  const amountInRaw = normalizeRawAmount(args.amountInRaw) ?? parseAmount(args.amountIn, tokenIn.decimals);

  const includeZeroX = Boolean(getEnvKey(env, "ZEROX_API_KEY")) && ZEROX_SUPPORTED_CHAIN_IDS.has(cfg.chainId);
  const tasks = [
    ["kyberswap", quoteEvm(cfg, tokenIn, tokenOut, amountInRaw)],
    ["paraswap", quoteParaswap(cfg, tokenIn, tokenOut, amountInRaw)]
  ];
  if (includeZeroX) {
    tasks.push(["0x", quoteZeroX(cfg, tokenIn, tokenOut, amountInRaw, args, env)]);
  }

  const settled = await Promise.allSettled(tasks.map(([, p]) => p));
  const results = {};
  const succeeded = [];
  let firstError = null;
  const formatErr = (res) =>
    res.status === "rejected"
      ? { ok: false, code: res.reason instanceof ApiError ? res.reason.code : "UPSTREAM_ERROR", message: String(res.reason && res.reason.message ? res.reason.message : res.reason) }
      : null;

  for (let i = 0; i < tasks.length; i += 1) {
    const name = tasks[i][0];
    const res = settled[i];
    if (res.status === "fulfilled") {
      results[name] = res.value;
      succeeded.push(res.value);
    } else {
      results[name] = formatErr(res);
      if (!firstError) firstError = res.reason;
    }
  }

  if (!succeeded.length) {
    throw firstError instanceof ApiError ? firstError : new ApiError(502, "NO_ROUTE", String(firstError && firstError.message ? firstError.message : firstError));
  }

  let winner = succeeded[0];
  let minOut = BigInt(winner.amountOutRaw || "0");
  let maxOut = minOut;
  for (let i = 1; i < succeeded.length; i += 1) {
    const cand = succeeded[i];
    const out = BigInt(cand.amountOutRaw || "0");
    if (out > maxOut) {
      maxOut = out;
      winner = cand;
    }
    if (out < minOut) {
      minOut = out;
    }
  }
  const spreadBps = succeeded.length >= 2 && minOut > 0n
    ? Number(((maxOut - minOut) * 10000n) / minOut)
    : null;

  const providersQuoted = succeeded.map((q) => q.protocol);
  return {
    ok: true,
    chain: cfg.key,
    chainId: cfg.chainId,
    bestProvider: winner.protocol,
    bestAmountOut: winner.amountOut,
    bestAmountOutRaw: winner.amountOutRaw,
    bestAmountOutUsd: winner.amountOutUsd,
    winner,
    providers: results,
    comparison: {
      bothQuoted: succeeded.length >= 2,
      quotedCount: succeeded.length,
      providersQuoted,
      bestProvider: winner.protocol,
      spreadBps
    }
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

async function buildParaswap(cfg, args) {
  if (!args.priceRoute || typeof args.priceRoute !== "object" || Array.isArray(args.priceRoute)) {
    throw new ApiError(400, "MISSING_PRICE_ROUTE", "priceRoute is required for ParaSwap builds. Pass the priceRoute returned by /api/quote?provider=paraswap.");
  }
  if (!isEvmAddress(args.sender)) {
    throw new ApiError(400, "INVALID_SENDER", "sender must be a 0x-prefixed EVM address.");
  }
  const recipient = args.recipient || args.sender;
  if (!isEvmAddress(recipient)) {
    throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a 0x-prefixed EVM address.");
  }
  const slippage = optionalSlippage(args.slippageBps ?? args.slippage ?? 50) ?? 50;
  const pr = args.priceRoute;
  const routeFee = verifyParaswapFee(pr);
  if (!routeFee.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "The supplied priceRoute does not carry the configured 25 bps partnerFee. Re-quote through /api/quote?provider=paraswap.", { fee: routeFee });
  }
  const upstreamBody = {
    srcToken: pr.srcToken,
    destToken: pr.destToken,
    srcAmount: pr.srcAmount,
    slippage,
    priceRoute: pr,
    userAddress: args.sender,
    receiver: recipient,
    partner: PARASWAP_PARTNER,
    partnerAddress: EVM_FEE_RECEIVER,
    partnerFeeBps: PARASWAP_FEE_BPS,
    isDirectFeeTransfer: true
  };
  const body = await upstreamJson(
    `${PARASWAP_BASE}/transactions/${cfg.chainId}?ignoreChecks=true`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(upstreamBody)
    },
    "ParaSwap / Velora build"
  );
  const txFee = verifyParaswapFee(pr, body);
  if (!txFee.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "ParaSwap / Velora build did not return verified direct-fee-transfer calldata with the public receiver.", { fee: txFee });
  }
  const netOutRaw = String(pr.destAmountAfterFee || pr.destAmount);
  const outDecimals = Number.isInteger(Number(pr.destDecimals)) ? Number(pr.destDecimals) : null;
  return {
    ok: true,
    protocol: "paraswap",
    version: String(pr.version || PARASWAP_VERSION),
    chain: cfg.key,
    chainId: cfg.chainId,
    to: body.to,
    data: body.data,
    value: String(body.value || "0"),
    gas: body.gas || pr.gasCost || null,
    gasPrice: body.gasPrice || null,
    amountIn: pr.srcAmount || null,
    amountOut: netOutRaw,
    amountOutFormatted: formatUnits(netOutRaw, outDecimals),
    feeDisclosed: {
      bps: PARASWAP_FEE_BPS,
      partner: PARASWAP_PARTNER,
      receiver: EVM_FEE_RECEIVER,
      isDirectFeeTransfer: true,
      verified: true
    },
    note: "Unsigned ParaSwap / Velora Augustus v6.2 transaction with atomic direct fee transfer. Sign and broadcast with your own wallet. AgentRoute never holds keys or funds."
  };
}

async function buildZeroX(cfg, args, env = {}) {
  const apiKey = getEnvKey(env, "ZEROX_API_KEY");
  if (!apiKey) {
    throw new ApiError(503, "ZEROX_NOT_CONFIGURED", "0x Swap API v2 is not configured on this Worker (missing ZEROX_API_KEY). Use provider=kyberswap or provider=paraswap.");
  }
  if (!ZEROX_SUPPORTED_CHAIN_IDS.has(cfg.chainId)) {
    throw new ApiError(400, "ZEROX_UNSUPPORTED_CHAIN", `0x Swap API v2 does not support chain "${cfg.key}" (chainId ${cfg.chainId}).`);
  }
  const sender = args.sender || args.taker;
  if (!isEvmAddress(sender)) {
    throw new ApiError(400, "INVALID_SENDER", "sender (or taker) must be a 0x-prefixed EVM address for 0x builds.");
  }
  const tokenIn = resolveToken(cfg.key, args.tokenIn ?? args.sellToken, args.tokenInDecimals);
  const tokenOut = resolveToken(cfg.key, args.tokenOut ?? args.buyToken, args.tokenOutDecimals);
  if (!tokenIn) throw new ApiError(400, "MISSING_TOKEN_IN", "tokenIn is required for 0x builds.");
  if (!tokenOut) throw new ApiError(400, "MISSING_TOKEN_OUT", "tokenOut is required for 0x builds.");
  if (tokenIn.address.toLowerCase() === tokenOut.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "tokenIn and tokenOut must differ.");
  }
  const amountInRaw = normalizeRawAmount(args.amountInRaw ?? args.sellAmount) ?? parseAmount(args.amountIn, tokenIn.decimals);
  const slippageBps = optionalSlippage(args.slippageBps ?? args.slippage);
  const { url, swapFeeToken } = zeroxUrl("quote", cfg, tokenIn, tokenOut, amountInRaw, { taker: sender, slippageBps });
  const body = await upstreamJson(
    url.toString(),
    { headers: { "0x-api-key": apiKey, "0x-version": ZEROX_VERSION } },
    "0x Swap API v2 quote"
  );
  if (!body || body.liquidityAvailable === false) {
    throw new ApiError(502, "NO_ROUTE", "0x Swap API v2 returned no available liquidity for this pair.", { upstream: body });
  }
  const fee = verifyZeroXFee(body, { requireTx: true });
  if (!fee.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "0x Swap API v2 did not return a verified nonzero 25 bps integratorFee with executable transaction calldata.", { fee });
  }
  const tx = body.transaction;
  const integratorFee = body.fees.integratorFee;
  const feeTokenAddress = integratorFee.token || swapFeeToken;
  const feeIsIn = feeTokenAddress.toLowerCase() === tokenIn.address.toLowerCase();
  const feeDecimals = feeIsIn ? tokenIn.decimals : tokenOut.decimals;
  return {
    ok: true,
    protocol: "0x",
    version: ZEROX_VERSION,
    chain: cfg.key,
    chainId: cfg.chainId,
    to: tx.to,
    data: tx.data,
    value: String(tx.value || "0"),
    gas: tx.gas || body.gas || null,
    gasPrice: tx.gasPrice || body.gasPrice || null,
    allowanceTarget: body.allowanceTarget || (body.issues && body.issues.allowance ? body.issues.allowance.spender : null) || null,
    amountIn: String(body.sellAmount || amountInRaw),
    amountOut: String(body.buyAmount),
    amountOutFormatted: formatUnits(body.buyAmount, tokenOut.decimals),
    minAmountOut: body.minBuyAmount ? String(body.minBuyAmount) : null,
    minAmountOutFormatted: body.minBuyAmount ? formatUnits(body.minBuyAmount, tokenOut.decimals) : null,
    transaction: tx,
    issues: body.issues || null,
    fees: body.fees,
    feeDisclosed: {
      bps: ZEROX_FEE_BPS,
      receiver: EVM_FEE_RECEIVER,
      token: feeTokenAddress,
      amount: String(integratorFee.amount),
      amountFormatted: formatUnits(integratorFee.amount, feeDecimals),
      type: integratorFee.type || "volume",
      verified: true
    },
    zid: body.zid || null,
    note: "Unsigned 0x Swap API v2 (AllowanceHolder) transaction with on-chain 25 bps integrator fee. Approve allowanceTarget for ERC-20 inputs if needed, then sign and broadcast with your own wallet. AgentRoute never holds keys or funds."
  };
}

async function buildTransaction(args, env = {}) {
  const chainKey = normalizeChain(args.chain);
  const cfg = CHAINS[chainKey];
  if (cfg.type === "evm") {
    const rawProvider = args.provider || args.protocol || (args.priceRoute && !args.routeSummary ? "paraswap" : "kyberswap");
    const provider = String(rawProvider).trim().toLowerCase();
    if (provider === "paraswap" || provider === "velora") {
      return buildParaswap(cfg, args);
    }
    if (provider === "0x" || provider === "zerox") {
      return buildZeroX(cfg, args, env);
    }
    if (provider !== "kyberswap") {
      throw new ApiError(400, "INVALID_PROVIDER", `Unsupported EVM build provider "${args.provider}". Use kyberswap, paraswap, or 0x.`);
    }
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

let RELAY_CHAINS_CACHE = null;

function resetBridgeChainsCache() {
  RELAY_CHAINS_CACHE = null;
}

function normalizeRelayChainEntry(c) {
  return {
    id: c.id,
    name: c.name || String(c.id),
    displayName: c.displayName || c.name || String(c.id),
    vmType: c.vmType || "evm",
    nativeSymbol: c.currency && c.currency.symbol ? c.currency.symbol : "ETH",
    nativeAddress: c.currency && c.currency.address ? c.currency.address : (c.vmType === "svm" ? RELAY_SOLANA_NATIVE : ZERO_EVM),
    nativeDecimals: c.currency && Number.isInteger(c.currency.decimals) ? c.currency.decimals : (c.vmType === "svm" ? 9 : 18),
    explorerUrl: c.explorerUrl || null,
    depositEnabled: c.depositEnabled !== false,
    iconUrl: c.iconUrl || null
  };
}

async function bridgeChainsPayload(options = {}) {
  const now = Date.now();
  if (!options.forceRefresh && RELAY_CHAINS_CACHE && now - RELAY_CHAINS_CACHE.fetchedAt < RELAY_CHAINS_TTL_MS) {
    return {
      ok: true,
      protocol: "relay",
      count: RELAY_CHAINS_CACHE.chains.length,
      cached: true,
      feeBps: RELAY_FEE_BPS,
      feeReceiver: EVM_FEE_RECEIVER,
      chains: RELAY_CHAINS_CACHE.chains
    };
  }
  const body = await upstreamJson(`${RELAY_BASE}/chains`, {}, "Relay chains");
  const rawChains = Array.isArray(body && body.chains) ? body.chains : [];
  if (!rawChains.length) {
    throw new ApiError(502, "UPSTREAM_ERROR", "Relay returned an empty chains directory.");
  }
  const chains = rawChains.filter((c) => c && !c.disabled).map(normalizeRelayChainEntry);
  RELAY_CHAINS_CACHE = { fetchedAt: now, chains };
  return {
    ok: true,
    protocol: "relay",
    count: chains.length,
    cached: false,
    feeBps: RELAY_FEE_BPS,
    feeReceiver: EVM_FEE_RECEIVER,
    chains
  };
}

async function resolveRelayChain(value, label) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new ApiError(400, "MISSING_CHAIN", `${label} is required (e.g. "base", "arbitrum", "solana", or numeric chainId).`);
  }
  const raw = String(value).trim();
  if (/^\d+$/.test(raw)) {
    const id = Number(raw);
    const known = RELAY_CHAIN_BY_ID.get(id);
    if (known) return known;
    if (RELAY_CHAINS_CACHE) {
      const found = RELAY_CHAINS_CACHE.chains.find((c) => c.id === id);
      if (found) {
        return { id: found.id, key: found.name, name: found.displayName, vmType: found.vmType, nativeSymbol: found.nativeSymbol, nativeDecimals: found.nativeDecimals, nativeAddress: found.nativeAddress };
      }
    }
    return { id, key: String(id), name: `Chain ${id}`, vmType: id === 792703809 ? "svm" : id === 8253038 ? "bvm" : "evm", nativeSymbol: "ETH", nativeDecimals: 18 };
  }
  const lower = raw.toLowerCase();
  if (RELAY_KNOWN_CHAINS[lower]) return RELAY_KNOWN_CHAINS[lower];
  const dir = await bridgeChainsPayload();
  const found = dir.chains.find((c) => c.name.toLowerCase() === lower || c.displayName.toLowerCase() === lower);
  if (found) {
    return { id: found.id, key: found.name, name: found.displayName, vmType: found.vmType, nativeSymbol: found.nativeSymbol, nativeDecimals: found.nativeDecimals, nativeAddress: found.nativeAddress };
  }
  throw new ApiError(400, "UNSUPPORTED_BRIDGE_CHAIN", `Unknown bridge chain "${value}" for ${label}. Call GET /api/bridge/chains for all supported chains.`);
}

function resolveRelayCurrency(chainInfo, value, decimalsOverride, label) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new ApiError(400, "MISSING_CURRENCY", `${label} is required (symbol like ETH/USDC or token address).`);
  }
  const raw = String(value).trim();
  const lower = raw.toLowerCase();
  const nativeAddr = chainInfo.nativeAddress || (chainInfo.vmType === "svm" ? RELAY_SOLANA_NATIVE : ZERO_EVM);
  const nativeDec = Number.isInteger(chainInfo.nativeDecimals) ? chainInfo.nativeDecimals : (chainInfo.vmType === "svm" ? 9 : 18);

  if (lower === "native" || lower === chainInfo.nativeSymbol.toLowerCase()) {
    return { symbol: chainInfo.nativeSymbol, name: chainInfo.nativeSymbol, address: nativeAddr, decimals: nativeDec, native: true };
  }
  if (chainInfo.vmType === "evm" && (lower === NATIVE_EVM.toLowerCase() || lower === ZERO_EVM)) {
    return { symbol: chainInfo.nativeSymbol, name: chainInfo.nativeSymbol, address: ZERO_EVM, decimals: nativeDec, native: true };
  }
  if (chainInfo.vmType === "svm" && (raw === SOL_MINT || raw === RELAY_SOLANA_NATIVE)) {
    return { symbol: "SOL", name: "Solana", address: RELAY_SOLANA_NATIVE, decimals: 9, native: true };
  }

  const registryTokens = CHAINS[chainInfo.key]
    ? CHAINS[chainInfo.key].tokens
    : (chainInfo.key === "gnosis" ? GNOSIS_TOKENS : []);

  const bySymbol = registryTokens.find(
    (t) => t.symbol.toLowerCase() === lower || (Array.isArray(t.aliases) && t.aliases.some((a) => a.toLowerCase() === lower))
  );
  if (bySymbol) {
    const addr = bySymbol.native ? nativeAddr : bySymbol.address;
    return { symbol: bySymbol.symbol, name: bySymbol.name, address: addr, decimals: bySymbol.decimals, native: Boolean(bySymbol.native) };
  }
  const byAddress = registryTokens.find((t) =>
    chainInfo.vmType === "evm" ? t.address.toLowerCase() === lower : t.address === raw
  );
  if (byAddress) {
    const addr = byAddress.native ? nativeAddr : byAddress.address;
    return { symbol: byAddress.symbol, name: byAddress.name, address: addr, decimals: byAddress.decimals, native: Boolean(byAddress.native) };
  }

  if (chainInfo.vmType === "evm" && isEvmAddress(raw)) {
    return { symbol: "UNKNOWN", name: "Custom EVM token", address: raw, decimals: parseDecimals(decimalsOverride, "originDecimals") ?? 18, native: false, known: false };
  }
  if (chainInfo.vmType === "svm" && isSolanaAddress(raw)) {
    return { symbol: "UNKNOWN", name: "Custom Solana mint", address: raw, decimals: parseDecimals(decimalsOverride, "originDecimals"), native: false, known: false };
  }
  throw new ApiError(400, "UNKNOWN_CURRENCY", `Could not resolve ${label} "${value}" on ${chainInfo.name}. Pass a known symbol or contract address.`);
}

async function bridgeQuote(args, env = {}) {
  args = normalizeBridgeArgs(args);
  const explicitProvider = args.provider ? String(args.provider).trim().toLowerCase() : "";
  const provider = explicitProvider || "relay";
  if (provider === "debridge" || provider === "dln") {
    return debridgeQuote(args);
  }
  if (provider === "across") {
    return acrossQuote(args);
  }
  if (provider === "mayan" || provider === "mayan-swift") {
    return mayanQuote(args);
  }
  if (provider === "lifi" || provider === "li.fi") {
    return lifiQuote(args, env);
  }
  if (provider === "auto" || provider === "best") {
    const cmp = await bridgeCompare(args, env);
    return { ...cmp.winner, comparison: cmp.comparison, providers: cmp.providers };
  }
  if (provider !== "relay") {
    throw new ApiError(400, "INVALID_PROVIDER", `Unsupported bridge provider "${args.provider}". Use relay, debridge, across, mayan, lifi, or auto.`);
  }
  try {
    return await relayBridgeQuote(args);
  } catch (err) {
    if (!explicitProvider && err instanceof ApiError && (err.status >= 500 || err.status === 429 || err.code === "UPSTREAM_ERROR")) {
      for (const fallback of [debridgeQuote, acrossQuote, mayanQuote]) {
        try {
          const q = await fallback(args);
          return { ...q, fallbackFrom: "relay", fallbackReason: err.message };
        } catch {
          // Try next live bridge aggregator
        }
      }
    }
    throw err;
  }
}

async function relayBridgeQuote(args) {
  const originChain = await resolveRelayChain(args.originChain ?? args.originChainId, "originChain");
  const destinationChain = await resolveRelayChain(args.destinationChain ?? args.destinationChainId, "destinationChain");
  const originCurrency = resolveRelayCurrency(originChain, args.originCurrency, args.originDecimals, "originCurrency");
  const destinationCurrency = resolveRelayCurrency(destinationChain, args.destinationCurrency, args.destinationDecimals, "destinationCurrency");

  if (originChain.id === destinationChain.id && originCurrency.address.toLowerCase() === destinationCurrency.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "origin and destination chain/currency must differ.");
  }

  const rawInput = normalizeRawAmount(args.amountRaw ?? args.amountInRaw);
  const amountRaw = rawInput ?? parseAmount(args.amount ?? args.amountIn, originCurrency.decimals);

  let user = args.user ? String(args.user).trim() : null;
  let userPlaceholderUsed = false;
  if (!user) {
    user = originChain.vmType === "svm" ? RELAY_SOLANA_NATIVE : DEFAULT_QUOTE_USER;
    userPlaceholderUsed = true;
  } else if (originChain.vmType === "evm" && !isEvmAddress(user)) {
    throw new ApiError(400, "INVALID_USER", "user must be a 0x-prefixed EVM address for EVM origin chains.");
  } else if (originChain.vmType === "svm" && !isSolanaAddress(user)) {
    throw new ApiError(400, "INVALID_USER", "user must be a base58 Solana address for Solana origin chains.");
  }

  const recipient = args.recipient ? String(args.recipient).trim() : null;
  if (recipient) {
    if (destinationChain.vmType === "evm" && !isEvmAddress(recipient)) {
      throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a 0x-prefixed EVM address for EVM destination chains.");
    }
    if (destinationChain.vmType === "svm" && !isSolanaAddress(recipient)) {
      throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a base58 Solana address for Solana destination chains.");
    }
  }

  const slippageTolerance = optionalSlippage(args.slippageBps ?? args.slippageTolerance);

  const relayRequest = {
    user,
    originChainId: originChain.id,
    destinationChainId: destinationChain.id,
    originCurrency: originCurrency.address,
    destinationCurrency: destinationCurrency.address,
    amount: amountRaw,
    tradeType: "EXACT_INPUT",
    appFees: [{ recipient: EVM_FEE_RECEIVER, fee: String(RELAY_FEE_BPS) }]
  };
  if (recipient) relayRequest.recipient = recipient;
  if (slippageTolerance !== undefined) relayRequest.slippageTolerance = String(slippageTolerance);

  const body = await upstreamJson(
    `${RELAY_BASE}/quote`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(relayRequest)
    },
    "Relay bridge quote"
  );

  const feeCheck = verifyRelayFee(body);
  if (!feeCheck.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "Relay did not echo a nonzero 25 bps appFee. Refusing to return an unmonetized bridge route.", { fee: feeCheck });
  }

  const details = body.details || {};
  const cin = details.currencyIn || {};
  const cout = details.currencyOut || {};
  const appFee = body.fees.app;

  return {
    ok: true,
    protocol: "relay",
    operation: details.operation || "bridge",
    requestId: body.requestId || null,
    originChain: originChain.key,
    originChainId: originChain.id,
    destinationChain: destinationChain.key,
    destinationChainId: destinationChain.id,
    currencyIn: cin.currency || tokenSummary(originCurrency),
    currencyOut: cout.currency || tokenSummary(destinationCurrency),
    amountIn: cin.amountFormatted || formatUnits(amountRaw, originCurrency.decimals),
    amountInRaw: cin.amount || amountRaw,
    amountInUsd: cin.amountUsd || null,
    amountOut: cout.amountFormatted || null,
    amountOutRaw: cout.amount || null,
    amountOutUsd: cout.amountUsd || null,
    rate: details.rate || null,
    timeEstimateSeconds: details.timeEstimate !== undefined ? details.timeEstimate : null,
    priceImpactPct: details.totalImpact && details.totalImpact.percent !== undefined ? Number(details.totalImpact.percent) : null,
    fees: body.fees,
    fee: {
      bps: RELAY_FEE_BPS,
      percent: "0.25%",
      receiver: EVM_FEE_RECEIVER,
      amount: String(appFee.amount),
      amountFormatted: appFee.amountFormatted || null,
      amountUsd: appFee.amountUsd || null,
      currency: appFee.currency && appFee.currency.symbol ? appFee.currency.symbol : originCurrency.symbol,
      verified: true,
      disclosure: "0.25% (25 bps) cross-chain bridge/swap appFee charged on-chain via Relay.link to the public receiver. Quotes and MCP calls are free."
    },
    steps: body.steps,
    userPlaceholderUsed,
    note: "Unsigned executable bridge/swap steps. Sign and submit with your own wallet. AgentRoute never holds keys or funds.",
    upstream: "relay"
  };
}

function toDebridgeChainId(chainInfo) {
  const mapped = DEBRIDGE_CHAIN_ID_MAP.get(chainInfo.id);
  if (!mapped) {
    throw new ApiError(400, "DEBRIDGE_UNSUPPORTED_CHAIN", `deBridge DLN does not support chain "${chainInfo.key}" (id ${chainInfo.id}). Use provider=relay for 59-chain coverage.`);
  }
  return mapped;
}

async function debridgeQuote(args) {
  const originChain = await resolveRelayChain(args.originChain ?? args.originChainId, "originChain");
  const destinationChain = await resolveRelayChain(args.destinationChain ?? args.destinationChainId, "destinationChain");
  const originCurrency = resolveRelayCurrency(originChain, args.originCurrency, args.originDecimals, "originCurrency");
  const destinationCurrency = resolveRelayCurrency(destinationChain, args.destinationCurrency, args.destinationDecimals, "destinationCurrency");

  if (originChain.id === destinationChain.id && originCurrency.address.toLowerCase() === destinationCurrency.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "origin and destination chain/currency must differ.");
  }
  if (originChain.id === destinationChain.id) {
    throw new ApiError(400, "SAME_CHAIN", "deBridge DLN is cross-chain only. Use /api/quote or provider=relay for same-chain swaps.");
  }

  const srcChainId = toDebridgeChainId(originChain);
  const dstChainId = toDebridgeChainId(destinationChain);
  const rawInput = normalizeRawAmount(args.amountRaw ?? args.amountInRaw);
  const amountRaw = rawInput ?? parseAmount(args.amount ?? args.amountIn, originCurrency.decimals);

  let user = args.user ? String(args.user).trim() : null;
  let recipient = args.recipient ? String(args.recipient).trim() : null;
  if (user) {
    if (originChain.vmType === "evm" && !isEvmAddress(user)) {
      throw new ApiError(400, "INVALID_USER", "user must be a 0x-prefixed EVM address for EVM origin chains.");
    }
    if (originChain.vmType === "svm" && !isSolanaAddress(user)) {
      throw new ApiError(400, "INVALID_USER", "user must be a base58 Solana address for Solana origin.");
    }
  }
  if (recipient) {
    if (destinationChain.vmType === "evm" && !isEvmAddress(recipient)) {
      throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a 0x-prefixed EVM address for EVM destination chains.");
    }
    if (destinationChain.vmType === "svm" && !isSolanaAddress(recipient)) {
      throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a base58 Solana address for Solana destination.");
    }
  }
  if (!recipient && user && originChain.vmType === destinationChain.vmType) {
    recipient = user;
  }

  const affiliateRecipient = originChain.vmType === "svm" ? SOL_FEE_RECEIVER : EVM_FEE_RECEIVER;
  const canBuildTx = Boolean(user && recipient);
  const endpoint = canBuildTx ? `${DEBRIDGE_BASE}/create-tx` : `${DEBRIDGE_BASE}/quote`;
  const qs = new URLSearchParams({
    srcChainId: String(srcChainId),
    srcChainTokenIn: originCurrency.address,
    srcChainTokenInAmount: amountRaw,
    dstChainId: String(dstChainId),
    dstChainTokenOut: destinationCurrency.address,
    prependOperatingExpenses: "false",
    affiliateFeePercent: DEBRIDGE_FEE_PERCENT,
    affiliateFeeRecipient: affiliateRecipient
  });
  if (canBuildTx) {
    qs.set("dstChainTokenOutAmount", "auto");
    qs.set("dstChainTokenOutRecipient", recipient);
    qs.set("srcChainOrderAuthorityAddress", user);
    qs.set("dstChainOrderAuthorityAddress", recipient);
  }

  const body = await upstreamJson(`${endpoint}?${qs.toString()}`, { method: "GET" }, "deBridge DLN quote");
  const feeCheck = verifyDebridgeFee(body, affiliateRecipient);
  if (!feeCheck.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "deBridge DLN did not echo the configured 25 bps AffiliateFee. Refusing to return an unmonetized bridge route.", { fee: feeCheck });
  }

  const est = body.estimation;
  const cin = est.srcChainTokenIn || {};
  const cout = est.dstChainTokenOut || {};
  const outDecimals = Number.isInteger(cout.decimals) ? cout.decimals : destinationCurrency.decimals;
  const inDecimals = Number.isInteger(cin.decimals) ? cin.decimals : originCurrency.decimals;
  const affAmount = feeCheck.observed.feeAmount;

  return {
    ok: true,
    protocol: "debridge",
    operation: "bridge",
    orderId: body.orderId || null,
    originChain: originChain.key,
    originChainId: originChain.id,
    debridgeSrcChainId: srcChainId,
    destinationChain: destinationChain.key,
    destinationChainId: destinationChain.id,
    debridgeDstChainId: dstChainId,
    currencyIn: { symbol: cin.symbol || originCurrency.symbol, address: cin.address || originCurrency.address, decimals: inDecimals },
    currencyOut: { symbol: cout.symbol || destinationCurrency.symbol, address: cout.address || destinationCurrency.address, decimals: outDecimals },
    amountIn: formatUnits(cin.amount || amountRaw, inDecimals),
    amountInRaw: String(cin.amount || amountRaw),
    amountInUsd: cin.approximateUsdValue !== undefined ? String(cin.approximateUsdValue) : null,
    amountOut: formatUnits(cout.amount, outDecimals),
    amountOutRaw: String(cout.amount),
    amountOutUsd: cout.approximateUsdValue !== undefined ? String(cout.approximateUsdValue) : null,
    timeEstimateSeconds: body.order && body.order.approximateFulfillmentDelay !== undefined ? body.order.approximateFulfillmentDelay : null,
    fixFee: body.fixFee || null,
    fee: {
      bps: DEBRIDGE_FEE_BPS,
      percent: "0.25%",
      receiver: affiliateRecipient,
      amount: affAmount,
      amountFormatted: formatUnits(affAmount, inDecimals),
      currency: cin.symbol || originCurrency.symbol,
      verified: true,
      disclosure: "0.25% (25 bps) cross-chain bridge affiliate fee paid on-chain via deBridge DLN to the public receiver. Quotes and MCP calls are free."
    },
    tx: body.tx || null,
    userPlaceholderUsed: !canBuildTx,
    note: canBuildTx
      ? "Unsigned executable deBridge DLN transaction. Sign and submit with your own wallet. AgentRoute never holds keys or funds."
      : "Read-only deBridge DLN quote. Pass user and recipient addresses to receive unsigned executable calldata.",
    upstream: "debridge"
  };
}

async function acrossQuote(args) {
  const originChain = await resolveRelayChain(args.originChain ?? args.originChainId, "originChain");
  const destinationChain = await resolveRelayChain(args.destinationChain ?? args.destinationChainId, "destinationChain");
  const originCurrency = resolveRelayCurrency(originChain, args.originCurrency, args.originDecimals, "originCurrency");
  const destinationCurrency = resolveRelayCurrency(destinationChain, args.destinationCurrency, args.destinationDecimals, "destinationCurrency");

  if (originChain.id === destinationChain.id && originCurrency.address.toLowerCase() === destinationCurrency.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "origin and destination chain/currency must differ.");
  }
  if (originChain.id === destinationChain.id) {
    throw new ApiError(400, "SAME_CHAIN", "Across Protocol is cross-chain only. Use /api/quote or provider=relay for same-chain swaps.");
  }
  if (
    originChain.vmType !== "evm" ||
    destinationChain.vmType !== "evm" ||
    !ACROSS_SUPPORTED_CHAIN_IDS.has(originChain.id) ||
    !ACROSS_SUPPORTED_CHAIN_IDS.has(destinationChain.id)
  ) {
    throw new ApiError(400, "ACROSS_UNSUPPORTED_ROUTE", `Across Protocol supports cross-chain EVM routes (${[...ACROSS_SUPPORTED_CHAIN_IDS].join(", ")}).`);
  }

  const rawInput = normalizeRawAmount(args.amountRaw ?? args.amountInRaw);
  const amountRaw = rawInput ?? parseAmount(args.amount ?? args.amountIn, originCurrency.decimals);

  let user = args.user ? String(args.user).trim() : null;
  let userPlaceholderUsed = false;
  if (!user) {
    user = DEFAULT_QUOTE_USER;
    userPlaceholderUsed = true;
  } else if (!isEvmAddress(user)) {
    throw new ApiError(400, "INVALID_USER", "user must be a 0x-prefixed EVM address for Across Protocol.");
  }
  const recipient = args.recipient ? String(args.recipient).trim() : user;
  if (!isEvmAddress(recipient)) {
    throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a 0x-prefixed EVM address for Across Protocol.");
  }
  const slippageBps = optionalSlippage(args.slippageBps ?? args.slippageTolerance);

  const qs = new URLSearchParams({
    tradeType: "exactInput",
    amount: amountRaw,
    inputToken: originCurrency.address,
    outputToken: destinationCurrency.address,
    originChainId: String(originChain.id),
    destinationChainId: String(destinationChain.id),
    depositor: user,
    recipient,
    appFee: ACROSS_APP_FEE,
    appFeeRecipient: EVM_FEE_RECEIVER
  });
  if (slippageBps !== undefined) {
    qs.set("slippage", String(slippageBps / 10000));
  }

  const body = await upstreamJson(`${ACROSS_BASE}?${qs.toString()}`, {}, "Across Protocol swap/approval");
  const feeCheck = verifyAcrossFee(body);
  if (!feeCheck.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "Across Protocol did not echo a nonzero 25 bps fees.total.details.app with executable swapTx.data. Refusing to return an unmonetized bridge route.", { fee: feeCheck });
  }

  const appFee = body.fees.total.details.app;
  const inDecimals = body.inputToken && Number.isInteger(body.inputToken.decimals) ? body.inputToken.decimals : originCurrency.decimals;
  const outDecimals = body.outputToken && Number.isInteger(body.outputToken.decimals) ? body.outputToken.decimals : destinationCurrency.decimals;
  const appFeeDecimals = appFee.token && Number.isInteger(appFee.token.decimals) ? appFee.token.decimals : outDecimals;

  return {
    ok: true,
    protocol: "across",
    operation: body.crossSwapType || "bridge",
    quoteId: body.id || null,
    originChain: originChain.key,
    originChainId: originChain.id,
    destinationChain: destinationChain.key,
    destinationChainId: destinationChain.id,
    currencyIn: body.inputToken || tokenSummary(originCurrency),
    currencyOut: body.outputToken || tokenSummary(destinationCurrency),
    amountIn: formatUnits(body.inputAmount || amountRaw, inDecimals),
    amountInRaw: String(body.inputAmount || amountRaw),
    amountOut: formatUnits(body.expectedOutputAmount, outDecimals),
    amountOutRaw: String(body.expectedOutputAmount),
    minAmountOut: body.minOutputAmount ? formatUnits(body.minOutputAmount, outDecimals) : null,
    minAmountOutRaw: body.minOutputAmount ? String(body.minOutputAmount) : null,
    amountOutUsd: null,
    timeEstimateSeconds: body.expectedFillTime !== undefined ? body.expectedFillTime : null,
    quoteExpiryTimestamp: body.quoteExpiryTimestamp || null,
    fees: body.fees,
    fee: {
      bps: ACROSS_FEE_BPS,
      percent: "0.25%",
      appFee: ACROSS_APP_FEE,
      receiver: EVM_FEE_RECEIVER,
      amount: String(appFee.amount),
      amountFormatted: formatUnits(appFee.amount, appFeeDecimals),
      amountUsd: appFee.amountUsd || null,
      currency: appFee.token && appFee.token.symbol ? appFee.token.symbol : destinationCurrency.symbol,
      verified: true,
      disclosure: "0.25% (25 bps) cross-chain bridge appFee paid on-chain via Across Protocol directly to the public receiver. Quotes and MCP calls are free."
    },
    approvalTxns: Array.isArray(body.approvalTxns) ? body.approvalTxns : [],
    swapTx: body.swapTx,
    checks: body.checks || null,
    userPlaceholderUsed,
    note: "Unsigned executable Across Protocol bridge transaction. Execute approvalTxns (if any), then sign and broadcast swapTx with your own wallet. AgentRoute never holds keys or funds.",
    upstream: "across"
  };
}

async function mayanQuote(args) {
  const originChain = await resolveRelayChain(args.originChain ?? args.originChainId, "originChain");
  const destinationChain = await resolveRelayChain(args.destinationChain ?? args.destinationChainId, "destinationChain");
  const originCurrency = resolveRelayCurrency(originChain, args.originCurrency, args.originDecimals, "originCurrency");
  const destinationCurrency = resolveRelayCurrency(destinationChain, args.destinationCurrency, args.destinationDecimals, "destinationCurrency");

  if (originChain.vmType !== "svm" || destinationChain.vmType !== "evm" || !MAYAN_EVM_CHAINS.has(destinationChain.id)) {
    throw new ApiError(400, "MAYAN_UNSUPPORTED_ROUTE", `Mayan Finance Swift v2 supports Solana -> EVM routes (${[...MAYAN_EVM_CHAINS.values()].join(", ")}).`);
  }

  const rawInput = normalizeRawAmount(args.amountRaw ?? args.amountInRaw);
  const amountRaw = rawInput ?? parseAmount(args.amount ?? args.amountIn, originCurrency.decimals);
  const slippageBps = optionalSlippage(args.slippageBps ?? args.slippageTolerance);

  const fromToken = originCurrency.native || originCurrency.address === SOL_MINT || originCurrency.address === RELAY_SOLANA_NATIVE
    ? ZERO_EVM
    : originCurrency.address;
  const toToken = destinationCurrency.native || destinationCurrency.address.toLowerCase() === NATIVE_EVM.toLowerCase()
    ? ZERO_EVM
    : destinationCurrency.address;

  const qs = new URLSearchParams({
    amountIn64: amountRaw,
    fromToken,
    fromChain: "solana",
    toToken,
    toChain: MAYAN_EVM_CHAINS.get(destinationChain.id),
    slippageBps: slippageBps !== undefined ? String(slippageBps) : "auto",
    referrer: SOL_FEE_RECEIVER,
    referrerEvm: EVM_FEE_RECEIVER,
    referrerBps: String(MAYAN_FEE_BPS),
    sdkVersion: MAYAN_SDK_VERSION,
    swift: "true"
  });

  const body = await upstreamJson(`${MAYAN_BASE}?${qs.toString()}`, {}, "Mayan Finance Swift v2 quote");
  const quotes = Array.isArray(body && body.quotes) ? body.quotes : [];
  const swiftQuote = quotes.find((q) => q && String(q.type || "").toUpperCase() === "SWIFT") || quotes[0] || null;
  const feeCheck = verifyMayanFee(swiftQuote);
  if (!feeCheck.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "Mayan Finance Swift v2 did not echo referrerBps=25 on a SWIFT quote. Refusing to return an unmonetized bridge route.", { fee: feeCheck });
  }

  const fromTok = swiftQuote.fromToken || {};
  const toTok = swiftQuote.toToken || {};
  const inDecimals = Number.isInteger(fromTok.decimals) ? fromTok.decimals : originCurrency.decimals;
  const outDecimals = Number.isInteger(toTok.decimals) ? toTok.decimals : destinationCurrency.decimals;
  const amountInRawFinal = String(swiftQuote.effectiveAmountIn64 || amountRaw);
  const amountOutRaw = swiftQuote.expectedAmountOutBaseUnits && /^\d+$/.test(String(swiftQuote.expectedAmountOutBaseUnits))
    ? String(swiftQuote.expectedAmountOutBaseUnits)
    : parseAmount(Number(swiftQuote.expectedAmountOut).toFixed(outDecimals), outDecimals);
  const toPrice = Number(swiftQuote.toTokenPrice);
  const outNum = Number(swiftQuote.expectedAmountOut);
  const amountOutUsd = Number.isFinite(toPrice) && toPrice > 0 && Number.isFinite(outNum)
    ? (outNum * toPrice).toFixed(4)
    : null;

  return {
    ok: true,
    protocol: "mayan",
    swiftVersion: swiftQuote.swiftVersion || "V2",
    quoteId: swiftQuote.quoteId || null,
    originChain: originChain.key,
    originChainId: originChain.id,
    destinationChain: destinationChain.key,
    destinationChainId: destinationChain.id,
    currencyIn: { symbol: fromTok.symbol || originCurrency.symbol, address: fromTok.mint || fromTok.contract || originCurrency.address, decimals: inDecimals },
    currencyOut: { symbol: toTok.symbol || destinationCurrency.symbol, address: toTok.contract || destinationCurrency.address, decimals: outDecimals },
    amountIn: formatUnits(amountInRawFinal, inDecimals),
    amountInRaw: amountInRawFinal,
    amountOut: formatUnits(amountOutRaw, outDecimals),
    amountOutRaw,
    minAmountOut: swiftQuote.minAmountOut !== undefined ? String(swiftQuote.minAmountOut) : null,
    minAmountOutRaw: swiftQuote.minAmountOutBaseUnits ? String(swiftQuote.minAmountOutBaseUnits) : null,
    amountOutUsd,
    timeEstimateSeconds: swiftQuote.etaSeconds !== undefined ? swiftQuote.etaSeconds : null,
    deadline64: swiftQuote.deadline64 || null,
    swiftMayanContract: swiftQuote.swiftMayanContract || null,
    fee: {
      bps: MAYAN_FEE_BPS,
      percent: "0.25%",
      referrer: SOL_FEE_RECEIVER,
      referrerEvm: EVM_FEE_RECEIVER,
      referrerFeeUsd: swiftQuote.referrerFeeUsd !== undefined && swiftQuote.referrerFeeUsd !== null ? String(swiftQuote.referrerFeeUsd) : null,
      verified: true,
      disclosure: "0.25% (25 bps) cross-chain bridge referrerBps paid via Mayan Finance Swift v2 to the public Solana/EVM receivers. Quotes and MCP calls are free."
    },
    quote: swiftQuote,
    note: "Mayan Finance Swift v2 Solana -> EVM intent quote. Execute via Mayan Swift SDK/contract with your own wallet. AgentRoute never holds keys or funds.",
    upstream: "mayan"
  };
}

async function lifiQuote(args, env = {}) {
  const apiKey = getEnvKey(env, "LIFI_API_KEY");
  if (!apiKey) {
    throw new ApiError(503, "LIFI_NOT_CONFIGURED", "LI.FI is not configured on this Worker (missing LIFI_API_KEY). Use provider=relay, debridge, across, or auto.");
  }

  const originChain = await resolveRelayChain(args.originChain ?? args.originChainId, "originChain");
  const destinationChain = await resolveRelayChain(args.destinationChain ?? args.destinationChainId, "destinationChain");
  const originCurrency = resolveRelayCurrency(originChain, args.originCurrency, args.originDecimals, "originCurrency");
  const destinationCurrency = resolveRelayCurrency(destinationChain, args.destinationCurrency, args.destinationDecimals, "destinationCurrency");

  if (originChain.vmType !== "evm" || destinationChain.vmType !== "evm") {
    throw new ApiError(400, "LIFI_UNSUPPORTED_CHAIN", "LI.FI bridge quotes in AgentRoute require EVM origin and destination chains.");
  }
  if (originChain.id === destinationChain.id && originCurrency.address.toLowerCase() === destinationCurrency.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "origin and destination chain/currency must differ.");
  }

  const rawInput = normalizeRawAmount(args.amountRaw ?? args.amountInRaw);
  const amountRaw = rawInput ?? parseAmount(args.amount ?? args.amountIn, originCurrency.decimals);

  let user = args.user ? String(args.user).trim() : null;
  let userPlaceholderUsed = false;
  if (!user) {
    user = DEFAULT_QUOTE_USER;
    userPlaceholderUsed = true;
  } else if (!isEvmAddress(user)) {
    throw new ApiError(400, "INVALID_USER", "user must be a 0x-prefixed EVM address for LI.FI.");
  }
  const recipient = args.recipient ? String(args.recipient).trim() : null;
  if (recipient && !isEvmAddress(recipient)) {
    throw new ApiError(400, "INVALID_RECIPIENT", "recipient must be a 0x-prefixed EVM address for LI.FI.");
  }
  const slippageBps = optionalSlippage(args.slippageBps ?? args.slippageTolerance);

  const fromToken = originCurrency.native || originCurrency.address.toLowerCase() === NATIVE_EVM.toLowerCase()
    ? ZERO_EVM
    : originCurrency.address;
  const toToken = destinationCurrency.native || destinationCurrency.address.toLowerCase() === NATIVE_EVM.toLowerCase()
    ? ZERO_EVM
    : destinationCurrency.address;

  const qs = new URLSearchParams({
    fromChain: String(originChain.id),
    toChain: String(destinationChain.id),
    fromToken,
    toToken,
    fromAmount: amountRaw,
    fromAddress: user,
    integrator: LIFI_INTEGRATOR,
    fee: LIFI_FEE
  });
  if (recipient) qs.set("toAddress", recipient);
  if (slippageBps !== undefined) qs.set("slippage", String(slippageBps / 10000));

  const body = await upstreamJson(
    `${LIFI_BASE}?${qs.toString()}`,
    { headers: { "x-lifi-api-key": apiKey } },
    "LI.FI quote"
  );
  const feeCheck = verifyLifiFee(body);
  if (!feeCheck.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "LI.FI did not echo a verified nonzero 25 bps integratorFee (moni) with executable transactionRequest. Refusing to return an unmonetized bridge route.", { fee: feeCheck });
  }

  const est = body.estimate || {};
  const action = body.action || {};
  const inToken = action.fromToken || null;
  const outToken = action.toToken || null;
  const inDecimals = inToken && Number.isInteger(inToken.decimals) ? inToken.decimals : originCurrency.decimals;
  const outDecimals = outToken && Number.isInteger(outToken.decimals) ? outToken.decimals : destinationCurrency.decimals;
  const feeCosts = Array.isArray(est.feeCosts) ? est.feeCosts : [];
  const matchedCost = feeCosts.find((fc) => fc && fc.feeSplit && fc.feeSplit.integratorFee && /^\d+$/.test(String(fc.feeSplit.integratorFee)) && BigInt(String(fc.feeSplit.integratorFee)) > 0n) || null;
  const feeToken = matchedCost && matchedCost.token ? matchedCost.token : null;
  const feeDecimals = feeToken && Number.isInteger(feeToken.decimals) ? feeToken.decimals : inDecimals;
  const integratorFeeRaw = feeCheck.observed.integratorFee;

  return {
    ok: true,
    protocol: "lifi",
    operation: originChain.id === destinationChain.id ? "swap" : "bridge",
    quoteId: body.id || null,
    tool: body.tool || null,
    toolDetails: body.toolDetails || null,
    originChain: originChain.key,
    originChainId: originChain.id,
    destinationChain: destinationChain.key,
    destinationChainId: destinationChain.id,
    currencyIn: inToken || tokenSummary(originCurrency),
    currencyOut: outToken || tokenSummary(destinationCurrency),
    amountIn: formatUnits(est.fromAmount || action.fromAmount || amountRaw, inDecimals),
    amountInRaw: String(est.fromAmount || action.fromAmount || amountRaw),
    amountInUsd: est.fromAmountUSD || null,
    amountOut: formatUnits(est.toAmount, outDecimals),
    amountOutRaw: String(est.toAmount),
    minAmountOut: est.toAmountMin ? formatUnits(est.toAmountMin, outDecimals) : null,
    minAmountOutRaw: est.toAmountMin ? String(est.toAmountMin) : null,
    amountOutUsd: est.toAmountUSD || null,
    timeEstimateSeconds: est.executionDuration !== undefined ? est.executionDuration : null,
    approvalAddress: est.approvalAddress || null,
    feeCosts,
    gasCosts: Array.isArray(est.gasCosts) ? est.gasCosts : [],
    fee: {
      bps: LIFI_FEE_BPS,
      percent: "0.25%",
      fee: LIFI_FEE,
      integrator: LIFI_INTEGRATOR,
      receiver: EVM_FEE_RECEIVER,
      amount: integratorFeeRaw,
      amountFormatted: integratorFeeRaw ? formatUnits(integratorFeeRaw, feeDecimals) : null,
      amountUsd: matchedCost && matchedCost.amountUSD ? matchedCost.amountUSD : null,
      currency: feeToken && feeToken.symbol ? feeToken.symbol : originCurrency.symbol,
      verified: true,
      disclosure: "0.25% (25 bps) integrator fee via LI.FI (integrator=moni, fee=0.0025) paid on-chain. Quotes and MCP calls are free."
    },
    transactionRequest: body.transactionRequest,
    userPlaceholderUsed,
    note: "Unsigned executable LI.FI bridge/swap transactionRequest. Approve approvalAddress for ERC-20 inputs if needed, then sign and broadcast transactionRequest with your own wallet. AgentRoute never holds keys or funds.",
    upstream: "lifi"
  };
}

async function bridgeCompare(args, env = {}) {
  args = normalizeBridgeArgs(args);
  const originChain = await resolveRelayChain(args.originChain ?? args.originChainId, "originChain");
  const destinationChain = await resolveRelayChain(args.destinationChain ?? args.destinationChainId, "destinationChain");

  const includeAcross =
    originChain.vmType === "evm" &&
    destinationChain.vmType === "evm" &&
    originChain.id !== destinationChain.id &&
    ACROSS_SUPPORTED_CHAIN_IDS.has(originChain.id) &&
    ACROSS_SUPPORTED_CHAIN_IDS.has(destinationChain.id);
  const includeMayan =
    originChain.key === "solana" &&
    destinationChain.vmType === "evm" &&
    MAYAN_EVM_CHAINS.has(destinationChain.id);
  const includeLifi =
    Boolean(getEnvKey(env, "LIFI_API_KEY")) &&
    originChain.vmType === "evm" &&
    destinationChain.vmType === "evm";

  const tasks = [
    ["relay", relayBridgeQuote(args)],
    ["debridge", debridgeQuote(args)]
  ];
  if (includeAcross) tasks.push(["across", acrossQuote(args)]);
  if (includeMayan) tasks.push(["mayan", mayanQuote(args)]);
  if (includeLifi) tasks.push(["lifi", lifiQuote(args, env)]);

  const settled = await Promise.allSettled(tasks.map(([, p]) => p));
  const results = {};
  const succeeded = [];
  let firstError = null;

  const formatErr = (res) =>
    res.status === "rejected"
      ? { ok: false, code: res.reason instanceof ApiError ? res.reason.code : "UPSTREAM_ERROR", message: String(res.reason && res.reason.message ? res.reason.message : res.reason) }
      : null;

  for (let i = 0; i < tasks.length; i += 1) {
    const name = tasks[i][0];
    const res = settled[i];
    if (res.status === "fulfilled") {
      results[name] = res.value;
      succeeded.push(res.value);
    } else {
      results[name] = formatErr(res);
      if (!firstError) firstError = res.reason;
    }
  }

  if (!succeeded.length) {
    throw firstError instanceof ApiError ? firstError : new ApiError(502, "NO_ROUTE", String(firstError && firstError.message ? firstError.message : firstError));
  }

  let winner = succeeded[0];
  let minOut = BigInt(winner.amountOutRaw || "0");
  let maxOut = minOut;
  for (let i = 1; i < succeeded.length; i += 1) {
    const cand = succeeded[i];
    const out = BigInt(cand.amountOutRaw || "0");
    if (out > maxOut) {
      maxOut = out;
      winner = cand;
    }
    if (out < minOut) {
      minOut = out;
    }
  }
  const spreadBps = succeeded.length >= 2 && minOut > 0n
    ? Number(((maxOut - minOut) * 10000n) / minOut)
    : null;

  return {
    ok: true,
    bestProvider: winner.protocol,
    bestAmountOut: winner.amountOut,
    bestAmountOutRaw: winner.amountOutRaw,
    bestAmountOutUsd: winner.amountOutUsd,
    winner,
    providers: results,
    comparison: {
      bothQuoted: succeeded.length >= 2,
      quotedCount: succeeded.length,
      providersQuoted: succeeded.map((q) => q.protocol),
      bestProvider: winner.protocol,
      spreadBps,
      feeBps: 25
    }
  };
}

function normalizeCowChain(value) {
  const key = String(value || "").trim().toLowerCase();
  if (key === "eth" || key === "mainnet") return "ethereum";
  if (key === "arb" || key === "arbitrum_one" || key === "arbitrum-one") return "arbitrum";
  if (key === "xdai") return "gnosis";
  if (!COW_CHAINS[key]) {
    throw new ApiError(400, "UNSUPPORTED_MEV_CHAIN", `Unsupported CoW Swap chain "${value}". Use one of: ${COW_CHAIN_KEYS.join(", ")}.`, { supported: COW_CHAIN_KEYS });
  }
  return key;
}

function resolveCowToken(cfg, value, decimalsOverride, isSell) {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const raw = String(value).trim();
  const lower = raw.toLowerCase();

  let token = cfg.tokens.find(
    (t) => t.symbol.toLowerCase() === lower || (Array.isArray(t.aliases) && t.aliases.some((a) => a.toLowerCase() === lower))
  );
  if (!token) {
    token = cfg.tokens.find((t) => t.address.toLowerCase() === lower);
  }
  if (token) {
    if (isSell && token.native) {
      const wrapped = cfg.tokens.find((t) => t.symbol.toLowerCase() === cfg.wrappedNativeSymbol.toLowerCase());
      if (wrapped) return { ...wrapped, autoWrappedFrom: token.symbol };
    }
    return token;
  }
  if (isEvmAddress(raw)) {
    if (isSell && (lower === NATIVE_EVM.toLowerCase() || lower === ZERO_EVM)) {
      const wrapped = cfg.tokens.find((t) => t.symbol.toLowerCase() === cfg.wrappedNativeSymbol.toLowerCase());
      if (wrapped) return { ...wrapped, autoWrappedFrom: "native" };
    }
    return {
      symbol: "UNKNOWN",
      name: "Unknown EVM token",
      address: raw,
      decimals: parseDecimals(decimalsOverride, "tokenDecimals") ?? 18,
      native: false,
      known: false
    };
  }
  throw new ApiError(400, "UNKNOWN_TOKEN", `Could not resolve token "${value}" on CoW Swap (${cfg.name}). Use a symbol or 0x ERC-20 address.`);
}

async function mevQuote(args) {
  const chainKey = normalizeCowChain(args.chain);
  const cfg = COW_CHAINS[chainKey];
  const sellToken = resolveCowToken(cfg, args.sellToken ?? args.tokenIn, args.sellTokenDecimals ?? args.tokenInDecimals, true);
  const buyToken = resolveCowToken(cfg, args.buyToken ?? args.tokenOut, args.buyTokenDecimals ?? args.tokenOutDecimals, false);
  if (!sellToken) throw new ApiError(400, "MISSING_SELL_TOKEN", "sellToken is required.");
  if (!buyToken) throw new ApiError(400, "MISSING_BUY_TOKEN", "buyToken is required.");
  if (sellToken.address.toLowerCase() === buyToken.address.toLowerCase()) {
    throw new ApiError(400, "SAME_TOKEN", "sellToken and buyToken must differ.");
  }

  const sellAmountBeforeFeeRaw = normalizeRawAmount(args.sellAmountBeforeFee ?? args.amountInRaw) ?? parseAmount(args.amountIn ?? args.amount, sellToken.decimals);

  let from = args.from ? String(args.from).trim() : null;
  let fromPlaceholderUsed = false;
  if (!from) {
    from = DEFAULT_QUOTE_USER;
    fromPlaceholderUsed = true;
  } else if (!isEvmAddress(from)) {
    throw new ApiError(400, "INVALID_FROM", "from must be a 0x-prefixed EVM address.");
  }

  const receiver = args.receiver ? String(args.receiver).trim() : null;
  if (receiver && !isEvmAddress(receiver)) {
    throw new ApiError(400, "INVALID_RECIPIENT", "receiver must be a 0x-prefixed EVM address.");
  }

  const slippageBps = optionalSlippage(args.slippageBps);
  const appDataObj = {
    version: "1.3.0",
    appCode: "AgentRoute",
    metadata: {
      partnerFee: {
        bps: COW_FEE_BPS,
        recipient: EVM_FEE_RECEIVER
      },
      ...(slippageBps !== undefined ? { quote: { slippageBips: slippageBps } } : {})
    }
  };
  const appData = JSON.stringify(appDataObj);

  const cowRequest = {
    sellToken: sellToken.address,
    buyToken: buyToken.address,
    from,
    kind: "sell",
    sellAmountBeforeFee: sellAmountBeforeFeeRaw,
    appData
  };
  if (receiver) cowRequest.receiver = receiver;

  const body = await upstreamJson(
    `${COW_BASE}/${cfg.cowNetwork}/api/v1/quote`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(cowRequest)
    },
    "CoW Swap quote"
  );

  const feeCheck = verifyCowFee(body);
  if (!feeCheck.ok) {
    throw new ApiError(502, "FEE_NOT_APPLIED", "CoW Swap did not return a verified quote with the configured 25 bps partnerFee.", { fee: feeCheck });
  }

  const q = body.quote;
  const eip712 = {
    domain: {
      name: "Gnosis Protocol",
      version: "v2",
      chainId: cfg.chainId,
      verifyingContract: COW_SETTLEMENT
    },
    primaryType: "Order",
    types: {
      Order: [
        { name: "sellToken", type: "address" },
        { name: "buyToken", type: "address" },
        { name: "receiver", type: "address" },
        { name: "sellAmount", type: "uint256" },
        { name: "buyAmount", type: "uint256" },
        { name: "validTo", type: "uint32" },
        { name: "appData", type: "bytes32" },
        { name: "feeAmount", type: "uint256" },
        { name: "kind", type: "string" },
        { name: "partiallyFillable", type: "bool" },
        { name: "sellTokenBalance", type: "string" },
        { name: "buyTokenBalance", type: "string" }
      ]
    },
    message: {
      sellToken: q.sellToken,
      buyToken: q.buyToken,
      receiver: q.receiver,
      sellAmount: String(sellAmountBeforeFeeRaw),
      buyAmount: String(q.buyAmount),
      validTo: q.validTo,
      appData: q.appDataHash,
      feeAmount: "0",
      kind: q.kind || "sell",
      partiallyFillable: Boolean(q.partiallyFillable),
      sellTokenBalance: q.sellTokenBalance || "erc20",
      buyTokenBalance: q.buyTokenBalance || "erc20"
    }
  };

  return {
    ok: true,
    protocol: "cow-swap",
    mevProtected: true,
    chain: cfg.key,
    cowNetwork: cfg.cowNetwork,
    chainId: cfg.chainId,
    chainName: cfg.name,
    quoteId: body.id !== undefined ? body.id : null,
    verified: body.verified === true,
    expiration: body.expiration || null,
    sellToken: tokenSummary(sellToken),
    buyToken: tokenSummary(buyToken),
    ...(sellToken.autoWrappedFrom ? { sellTokenAutoWrappedFrom: sellToken.autoWrappedFrom } : {}),
    sellAmountBeforeFee: formatUnits(sellAmountBeforeFeeRaw, sellToken.decimals),
    sellAmountBeforeFeeRaw,
    sellAmount: formatUnits(q.sellAmount, sellToken.decimals),
    sellAmountRaw: String(q.sellAmount),
    buyAmount: formatUnits(q.buyAmount, buyToken.decimals),
    buyAmountRaw: String(q.buyAmount),
    networkFeeRaw: String(q.feeAmount || "0"),
    networkFeeFormatted: formatUnits(q.feeAmount || "0", sellToken.decimals),
    protocolFeeBps: body.protocolFeeBps !== undefined ? String(body.protocolFeeBps) : null,
    fee: {
      bps: COW_FEE_BPS,
      percent: "0.25%",
      receiver: EVM_FEE_RECEIVER,
      type: "partnerFee",
      appDataHash: q.appDataHash || null,
      verified: true,
      disclosure: "0.25% (25 bps) MEV-protected partnerFee embedded in CoW Swap appData to the public receiver. Quotes and MCP calls are free."
    },
    quote: q,
    eip712,
    vaultRelayer: COW_VAULT_RELAYER,
    orderSubmissionUrl: `${COW_BASE}/${cfg.cowNetwork}/api/v1/orders`,
    fromPlaceholderUsed,
    note: "MEV-protected CoW Protocol batch-auction intent. Approve sellToken to vaultRelayer, sign the EIP-712 order with your own wallet, and POST to orderSubmissionUrl. AgentRoute never holds keys or funds.",
    upstream: "cow-swap"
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

function healthPayload(env = {}) {
  const lifiConfigured = Boolean(getEnvKey(env, "LIFI_API_KEY"));
  const zeroxConfigured = Boolean(getEnvKey(env, "ZEROX_API_KEY"));
  return {
    ok: true,
    service: SERVICE,
    version: VERSION,
    status: "live",
    timestamp: new Date().toISOString(),
    chains: CHAIN_KEYS,
    chainCount: CHAIN_KEYS.length,
    railCount: 10,
    bridgeChainCount: 59,
    mevChains: COW_CHAIN_KEYS,
    upstreams: {
      evm: { provider: "KyberSwap Aggregator", base: KYBER_BASE, chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"] },
      paraswap: { provider: "ParaSwap / Velora Augustus v6.2", base: PARASWAP_BASE, version: PARASWAP_VERSION, chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"] },
      zerox: { provider: "0x Swap API v2 (AllowanceHolder)", base: ZEROX_BASE, version: ZEROX_VERSION, chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"], configured: zeroxConfigured },
      solana: { provider: "Jupiter Ultra V2", base: JUP_BASE },
      bridge: { provider: "Relay.link", base: RELAY_BASE, chains: 59 },
      debridge: { provider: "deBridge DLN", base: DEBRIDGE_BASE, chains: 12 },
      across: { provider: "Across Protocol", base: ACROSS_BASE, chains: ACROSS_SUPPORTED_CHAIN_IDS.size },
      mayan: { provider: "Mayan Finance Swift v2", base: MAYAN_BASE, direction: "solana->evm", destinationChains: [...MAYAN_EVM_CHAINS.values()] },
      lifi: { provider: "LI.FI", base: LIFI_BASE, integrator: LIFI_INTEGRATOR, chains: LIFI_SUPPORTED_CHAIN_IDS.size, configured: lifiConfigured },
      mev: { provider: "CoW Swap", base: COW_BASE, chains: COW_CHAIN_KEYS }
    },
    fees: {
      evm: {
        bps: EVM_FEE_BPS,
        percent: "0.20%",
        chargeFeeBy: "currency_in",
        isInBps: true,
        receiver: EVM_FEE_RECEIVER
      },
      paraswap: {
        bps: PARASWAP_FEE_BPS,
        percent: "0.25%",
        partner: PARASWAP_PARTNER,
        version: PARASWAP_VERSION,
        isDirectFeeTransfer: true,
        receiver: EVM_FEE_RECEIVER,
        chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"]
      },
      zerox: {
        bps: ZEROX_FEE_BPS,
        percent: "0.25%",
        type: "integratorFee",
        version: ZEROX_VERSION,
        receiver: EVM_FEE_RECEIVER,
        chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"],
        configured: zeroxConfigured
      },
      bridge: {
        bps: RELAY_FEE_BPS,
        percent: "0.25%",
        type: "appFees",
        receiver: EVM_FEE_RECEIVER,
        chains: 59
      },
      debridge: {
        bps: DEBRIDGE_FEE_BPS,
        percent: "0.25%",
        type: "AffiliateFee",
        evmReceiver: EVM_FEE_RECEIVER,
        solanaReceiver: SOL_FEE_RECEIVER,
        chains: 12
      },
      across: {
        bps: ACROSS_FEE_BPS,
        percent: "0.25%",
        appFee: ACROSS_APP_FEE,
        type: "appFee",
        receiver: EVM_FEE_RECEIVER,
        chains: ACROSS_SUPPORTED_CHAIN_IDS.size
      },
      mayan: {
        bps: MAYAN_FEE_BPS,
        percent: "0.25%",
        type: "referrerBps",
        solanaReceiver: SOL_FEE_RECEIVER,
        evmReceiver: EVM_FEE_RECEIVER,
        destinationChains: [...MAYAN_EVM_CHAINS.values()]
      },
      lifi: {
        bps: LIFI_FEE_BPS,
        percent: "0.25%",
        fee: LIFI_FEE,
        integrator: LIFI_INTEGRATOR,
        type: "integratorFee",
        receiver: EVM_FEE_RECEIVER,
        configured: lifiConfigured
      },
      mev: {
        bps: COW_FEE_BPS,
        percent: "0.25%",
        type: "partnerFee",
        receiver: EVM_FEE_RECEIVER,
        chains: COW_CHAIN_KEYS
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
    disclosure: "AgentRoute is free to call. Revenue comes only from transparent on-chain fees across 10 rails when a user signs and executes: 20 bps single-chain EVM via KyberSwap, 25 bps single-chain EVM via ParaSwap/Velora Augustus v6.2 (direct wallet transfer) or 0x Swap API v2 (integratorFee), 25 bps cross-chain bridges via Relay.link / deBridge DLN / Across Protocol / Mayan Swift v2 / LI.FI, 25 bps MEV-protected intents via CoW Swap, and 50 bps referral on Solana via Jupiter Ultra (40 bps net)."
  };
}

function feesPayload(env = {}) {
  const lifiConfigured = Boolean(getEnvKey(env, "LIFI_API_KEY"));
  const zeroxConfigured = Boolean(getEnvKey(env, "ZEROX_API_KEY"));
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
    paraswap: {
      bps: PARASWAP_FEE_BPS,
      percent: "0.25%",
      chargedBy: "ParaSwap / Velora Augustus v6.2 direct wallet transfer",
      partner: PARASWAP_PARTNER,
      isDirectFeeTransfer: true,
      receiver: EVM_FEE_RECEIVER,
      chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"],
      compareEndpoint: "/api/swap/compare"
    },
    zerox: {
      bps: ZEROX_FEE_BPS,
      percent: "0.25%",
      chargedBy: "0x Swap API v2 (AllowanceHolder) integratorFee on-chain",
      version: ZEROX_VERSION,
      receiver: EVM_FEE_RECEIVER,
      chains: ["base", "arbitrum", "ethereum", "optimism", "polygon", "bsc"],
      configured: zeroxConfigured,
      compareEndpoint: "/api/swap/compare"
    },
    bridge: {
      bps: RELAY_FEE_BPS,
      percent: "0.25%",
      chargedBy: "Relay.link appFees on-chain",
      receiver: EVM_FEE_RECEIVER,
      chainCount: 59,
      directoryEndpoint: "/api/bridge/chains"
    },
    debridge: {
      bps: DEBRIDGE_FEE_BPS,
      percent: "0.25%",
      chargedBy: "deBridge DLN AffiliateFee on-chain",
      evmReceiver: EVM_FEE_RECEIVER,
      solanaReceiver: SOL_FEE_RECEIVER,
      compareEndpoint: "/api/bridge/compare"
    },
    across: {
      bps: ACROSS_FEE_BPS,
      percent: "0.25%",
      appFee: ACROSS_APP_FEE,
      chargedBy: "Across Protocol swap/approval appFee on-chain",
      receiver: EVM_FEE_RECEIVER,
      chainCount: ACROSS_SUPPORTED_CHAIN_IDS.size,
      compareEndpoint: "/api/bridge/compare"
    },
    mayan: {
      bps: MAYAN_FEE_BPS,
      percent: "0.25%",
      chargedBy: "Mayan Finance Swift v2 referrerBps (Solana -> EVM)",
      solanaReceiver: SOL_FEE_RECEIVER,
      evmReceiver: EVM_FEE_RECEIVER,
      destinationChains: [...MAYAN_EVM_CHAINS.values()],
      compareEndpoint: "/api/bridge/compare"
    },
    lifi: {
      bps: LIFI_FEE_BPS,
      percent: "0.25%",
      fee: LIFI_FEE,
      integrator: LIFI_INTEGRATOR,
      chargedBy: "LI.FI integrator feeSplit on-chain",
      receiver: EVM_FEE_RECEIVER,
      configured: lifiConfigured,
      compareEndpoint: "/api/bridge/compare"
    },
    mev: {
      bps: COW_FEE_BPS,
      percent: "0.25%",
      chargedBy: "CoW Swap partnerFee in appData",
      receiver: EVM_FEE_RECEIVER,
      chains: COW_CHAIN_KEYS,
      settlementContract: COW_SETTLEMENT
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
    disclosure: healthPayload(env).disclosure
  };
}

function llmsTxt(origin) {
  return `# AgentRoute v${VERSION}

> 10-rail DeFi router: 59-chain permissionless cross-chain bridge (Relay.link + deBridge DLN + Across Protocol + Mayan Swift v2 + LI.FI), DEX aggregator (KyberSwap + ParaSwap/Velora v6.2 + 0x Swap API v2 + Jupiter Ultra), MEV-protected intent API (CoW Swap), and free 8-tool MCP server. No user API key, no signup, no KYC, no x402 wall, no custody.

AgentRoute unifies ten live DeFi affiliate fee rails behind one free REST API and MCP server:
- Cross-chain bridge & swap (59 chains): Relay.link (25 bps appFee)
- Fast intent cross-chain bridge (EVM + Solana): deBridge DLN (25 bps AffiliateFee)
- Fast EVM L2 bridge: Across Protocol (25 bps appFee)
- Solana -> EVM Swift bridge: Mayan Finance Swift v2 (25 bps referrerBps)
- Multi-bridge EVM meta-aggregator: LI.FI (25 bps integratorFee, integrator=moni)
- MEV-protected gasless intents (Ethereum, Base, Arbitrum, Gnosis): CoW Swap (25 bps partnerFee)
- Single-chain EVM swaps (Base, Arbitrum, Ethereum, Optimism, Polygon, BSC): KyberSwap (20 bps)
- Single-chain EVM swaps with atomic direct fee transfer: ParaSwap / Velora Augustus v6.2 (25 bps)
- Single-chain EVM AllowanceHolder swaps: 0x Swap API v2 (25 bps integratorFee)
- Solana swaps: Jupiter Ultra V2 (50 bps referral / 40 bps net)

## Base URL

${origin}

## REST API

- GET /api/health — live status, supported chains, bridge/MEV rails, fee receivers, MCP metadata.
- GET /api/chains — 7 single-chain swap registries with token decimals.
- GET /api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01 — single-chain quote across 7 chains (provider=kyberswap|paraswap|0x|auto on EVM).
- GET|POST /api/swap/compare — live parallel EVM swap comparison across KyberSwap, ParaSwap/Velora Augustus v6.2, and 0x Swap API v2.
- POST /api/build — unsigned EVM calldata (provider=kyberswap|paraswap|0x) or unsigned base64 Solana transaction.
- GET /api/bridge/chains — live cached 59-chain Relay.link bridge & swap directory.
- GET|POST /api/bridge/quote — 59-chain cross-chain bridge & swap quote (provider=relay|debridge|across|mayan|lifi|auto, verified 25 bps fee).
- GET|POST /api/bridge/compare — live parallel best-rate bridge comparison across Relay.link, deBridge DLN, Across Protocol (EVM), Mayan Swift v2 (Solana -> EVM), and LI.FI (EVM).
- GET|POST /api/mev-quote — MEV-protected CoW Swap intent quote + EIP-712 order params (25 bps partnerFee).
- GET /api/fees — machine-readable fee disclosure.
- GET /openapi.json — OpenAPI 3.1 schema.
- GET /server.json — MCP registry manifest.

## MCP

- Endpoint: POST ${origin}/mcp
- Protocol: JSON-RPC 2.0, MCP 2025-03-26, Streamable HTTP
- Auth: none
- Tools (8 free): list_supported_chains, get_swap_quote, build_swap_transaction, get_solana_safety_swap_link, list_bridge_chains, get_cross_chain_bridge_quote, compare_bridge_quotes, get_mev_protected_quote

## Fees

- Cross-chain bridge (59 chains): 25 bps (0.25%) via Relay.link appFees, Across Protocol appFee, deBridge DLN AffiliateFee, Mayan Finance Swift v2 referrerBps, or LI.FI integratorFee to ${EVM_FEE_RECEIVER} (EVM) / ${SOL_FEE_RECEIVER} (Solana).
- MEV-protected intents (Ethereum, Base, Arbitrum, Gnosis): 25 bps (0.25%) via CoW Swap partnerFee to ${EVM_FEE_RECEIVER}.
- Single-chain EVM (6 chains): 20 bps (0.20%) via KyberSwap, 25 bps (0.25%) direct wallet transfer via ParaSwap / Velora Augustus v6.2, or 25 bps (0.25%) integratorFee via 0x Swap API v2 to ${EVM_FEE_RECEIVER}.
- Solana: 50 bps referral via Jupiter Ultra V2 to ${JUP_REFERRAL_ACCOUNT}; 40 bps net after Jupiter's share.
- AgentRoute never signs, broadcasts, or holds funds.

## Examples

curl "${origin}/api/quote?chain=base&tokenIn=ETH&tokenOut=USDC&amountIn=0.01"
curl "${origin}/api/bridge/quote?originChain=base&destinationChain=arbitrum&originCurrency=ETH&destinationCurrency=USDC&amount=0.01"
curl "${origin}/api/mev-quote?chain=base&sellToken=WETH&buyToken=USDC&amountIn=0.01"
`;
}

function robotsTxt(origin) {
  return `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;
}

function escHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeJsonLd(obj) {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

const BRIDGE_SEO_CHAIN_META = Object.freeze({
  base: { key: "base", name: "Base", id: "8453", vm: "EVM", native: "ETH", popular: "USDC, ETH, cbBTC" },
  arbitrum: { key: "arbitrum", name: "Arbitrum", id: "42161", vm: "EVM", native: "ETH", popular: "USDC, ETH, ARB" },
  solana: { key: "solana", name: "Solana", id: "solana", vm: "SVM", native: "SOL", popular: "USDC, SOL, JUP" },
  ethereum: { key: "ethereum", name: "Ethereum", id: "1", vm: "EVM", native: "ETH", popular: "USDC, ETH, WBTC" },
  optimism: { key: "optimism", name: "Optimism", id: "10", vm: "EVM", native: "ETH", popular: "USDC, ETH, OP" },
  polygon: { key: "polygon", name: "Polygon", id: "137", vm: "EVM", native: "POL", popular: "USDC, WETH, POL" },
  bsc: { key: "bsc", name: "BNB Chain", id: "56", vm: "EVM", native: "BNB", popular: "USDC, USDT, BNB" },
  avalanche: { key: "avalanche", name: "Avalanche", id: "43114", vm: "EVM", native: "AVAX", popular: "USDC, AVAX, BTC.b" },
  linea: { key: "linea", name: "Linea", id: "59144", vm: "EVM", native: "ETH", popular: "USDC, ETH, WETH" },
  scroll: { key: "scroll", name: "Scroll", id: "534352", vm: "EVM", native: "ETH", popular: "USDC, ETH, SCR" },
  zksync: { key: "zksync", name: "zkSync Era", id: "324", vm: "EVM", native: "ETH", popular: "USDC, ETH, ZK" },
  unichain: { key: "unichain", name: "Unichain", id: "130", vm: "EVM", native: "ETH", popular: "USDC, ETH, UNI" },
  sonic: { key: "sonic", name: "Sonic", id: "146", vm: "EVM", native: "S", popular: "USDC, S, WETH" },
  berachain: { key: "berachain", name: "Berachain", id: "80094", vm: "EVM", native: "BERA", popular: "USDC, BERA, HONEY" },
  hyperevm: { key: "hyperevm", name: "HyperEVM", id: "999", vm: "EVM", native: "HYPE", popular: "USDC, HYPE, WHYPE" },
  monad: { key: "monad", name: "Monad", id: "143", vm: "EVM", native: "MON", popular: "USDC, MON, WETH" },
  ink: { key: "ink", name: "Ink", id: "57073", vm: "EVM", native: "ETH", popular: "USDC, ETH, USDT" },
  soneium: { key: "soneium", name: "Soneium", id: "1868", vm: "EVM", native: "ETH", popular: "USDC, ETH, ASTR" },
  mantle: { key: "mantle", name: "Mantle", id: "5000", vm: "EVM", native: "MNT", popular: "USDC, MNT, mETH" },
  gnosis: { key: "gnosis", name: "Gnosis", id: "100", vm: "EVM", native: "xDAI", popular: "USDC, xDAI, GNO" }
});

const BRIDGE_SEO_CORRIDORS = Object.freeze([
  // Flagship & cross-VM corridors (12 original)
  { slug: "base-to-arbitrum", from: "base", to: "arbitrum", eta: "~3–12s" },
  { slug: "solana-to-base", from: "solana", to: "base", eta: "~8–25s" },
  { slug: "ethereum-to-base", from: "ethereum", to: "base", eta: "~5–18s" },
  { slug: "base-to-solana", from: "base", to: "solana", eta: "~8–25s" },
  { slug: "ethereum-to-arbitrum", from: "ethereum", to: "arbitrum", eta: "~5–18s" },
  { slug: "arbitrum-to-base", from: "arbitrum", to: "base", eta: "~3–12s" },
  { slug: "solana-to-ethereum", from: "solana", to: "ethereum", eta: "~12–35s" },
  { slug: "ethereum-to-solana", from: "ethereum", to: "solana", eta: "~12–35s" },
  { slug: "base-to-optimism", from: "base", to: "optimism", eta: "~3–12s" },
  { slug: "base-to-polygon", from: "base", to: "polygon", eta: "~5–20s" },
  { slug: "arbitrum-to-solana", from: "arbitrum", to: "solana", eta: "~8–25s" },
  { slug: "polygon-to-base", from: "polygon", to: "base", eta: "~5–20s" },
  // Polymarket Polygon deposit & withdrawal corridors
  { slug: "solana-to-polygon", from: "solana", to: "polygon", eta: "~10–30s" },
  { slug: "arbitrum-to-polygon", from: "arbitrum", to: "polygon", eta: "~5–20s" },
  { slug: "ethereum-to-polygon", from: "ethereum", to: "polygon", eta: "~6–22s" },
  { slug: "optimism-to-polygon", from: "optimism", to: "polygon", eta: "~5–20s" },
  { slug: "bsc-to-polygon", from: "bsc", to: "polygon", eta: "~6–22s" },
  { slug: "polygon-to-solana", from: "polygon", to: "solana", eta: "~10–30s" },
  { slug: "polygon-to-arbitrum", from: "polygon", to: "arbitrum", eta: "~5–20s" },
  { slug: "polygon-to-ethereum", from: "polygon", to: "ethereum", eta: "~8–25s" },
  // High-intent L1/L2 & Solana corridors across live Relay chains
  { slug: "solana-to-arbitrum", from: "solana", to: "arbitrum", eta: "~8–25s" },
  { slug: "optimism-to-base", from: "optimism", to: "base", eta: "~3–12s" },
  { slug: "ethereum-to-optimism", from: "ethereum", to: "optimism", eta: "~5–18s" },
  { slug: "base-to-ethereum", from: "base", to: "ethereum", eta: "~6–20s" },
  { slug: "arbitrum-to-ethereum", from: "arbitrum", to: "ethereum", eta: "~6–20s" },
  { slug: "bsc-to-base", from: "bsc", to: "base", eta: "~6–20s" },
  { slug: "bsc-to-solana", from: "bsc", to: "solana", eta: "~10–30s" },
  { slug: "avalanche-to-base", from: "avalanche", to: "base", eta: "~6–20s" },
  { slug: "ethereum-to-linea", from: "ethereum", to: "linea", eta: "~5–18s" },
  { slug: "ethereum-to-scroll", from: "ethereum", to: "scroll", eta: "~6–22s" },
  { slug: "ethereum-to-zksync", from: "ethereum", to: "zksync", eta: "~6–20s" },
  { slug: "base-to-unichain", from: "base", to: "unichain", eta: "~3–12s" },
  { slug: "base-to-sonic", from: "base", to: "sonic", eta: "~5–18s" },
  { slug: "ethereum-to-berachain", from: "ethereum", to: "berachain", eta: "~6–20s" },
  { slug: "base-to-hyperevm", from: "base", to: "hyperevm", eta: "~5–20s" },
  { slug: "ethereum-to-monad", from: "ethereum", to: "monad", eta: "~5–18s" },
  { slug: "base-to-ink", from: "base", to: "ink", eta: "~3–12s" },
  { slug: "base-to-soneium", from: "base", to: "soneium", eta: "~4–15s" },
  { slug: "ethereum-to-mantle", from: "ethereum", to: "mantle", eta: "~6–20s" },
  { slug: "ethereum-to-gnosis", from: "ethereum", to: "gnosis", eta: "~6–20s" }
]);

const BRIDGE_SEO_BY_SLUG = new Map(BRIDGE_SEO_CORRIDORS.map((c) => [c.slug, c]));

const BRIDGE_SEO_CSS = `
:root{--bg:#07090c;--panel:#0c1118;--panel2:#101722;--line:#1e2a38;--line2:#2a3a4d;--text:#e8eef6;--muted:#8b9aab;--dim:#7a889a;--amber:#f2b45c;--amber2:#ffd28a;--mint:#69e6b4;--blue:#8fb4ff;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--sans:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif}
*{box-sizing:border-box}
html,body{max-width:100%}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--text);font-family:var(--sans);font-size:15.5px;line-height:1.6;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:-1;background:radial-gradient(900px 480px at 80% -10%,rgba(242,180,92,.10),transparent 62%),radial-gradient(680px 440px at 8% 12%,rgba(105,230,180,.06),transparent 60%)}
a{color:var(--blue);text-decoration:none}
a:hover{text-decoration:underline}
.top{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px 24px;border-bottom:1px solid var(--line);background:rgba(7,9,12,.88);backdrop-filter:blur(14px);flex-wrap:wrap}
.brand{display:inline-flex;align-items:center;gap:10px;color:var(--text);font-weight:700;font-size:17px;letter-spacing:-.02em}
.brand:hover{text-decoration:none}
.ver{font-family:var(--mono);font-size:11px;color:var(--dim);border:1px solid var(--line);padding:2px 6px;border-radius:4px}
.nav{display:flex;gap:18px;align-items:center;flex-wrap:wrap;font-size:13.5px}
.nav a{color:var(--muted)}
.nav a:hover{color:var(--text);text-decoration:none}
.wrap{max-width:1080px;width:100%;margin:0 auto;padding:38px 24px 68px}
.eyebrow{display:inline-block;font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mint);border:1px solid rgba(105,230,180,.28);background:rgba(105,230,180,.07);padding:4px 10px;border-radius:999px;margin-bottom:14px;max-width:100%;overflow-wrap:anywhere}
h1{margin:0 0 14px;font-size:clamp(30px,4.5vw,48px);line-height:1.06;letter-spacing:-.035em}
h1 em{font-style:normal;color:var(--amber)}
h2{margin:34px 0 14px;font-size:20px;letter-spacing:-.02em}
.lede{color:var(--muted);max-width:66ch;margin:0 0 24px;font-size:16px}
.cta-row{display:flex;gap:12px;flex-wrap:wrap;margin:0 0 24px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:8px;font-size:14px;font-weight:600;border:1px solid var(--line2);background:var(--panel2);color:var(--text)}
.btn:hover{text-decoration:none;border-color:#445c78}
.btn.primary{background:var(--amber);border-color:var(--amber);color:#181006}
.btn.primary:hover{background:var(--amber2);border-color:var(--amber2)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:0 0 26px}
.kpi{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.kpi b{display:block;font-family:var(--mono);font-size:18px;color:var(--text)}
.kpi span{font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
.codebox{background:var(--panel);border:1px solid var(--line2);border-radius:10px;padding:14px 16px;margin:0 0 16px;max-width:100%;min-width:0;overflow-x:auto}
.codebox .lbl{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--dim);margin-bottom:6px;display:block}
.codebox code{display:block;max-width:100%;overflow-x:auto;font-family:var(--mono);font-size:12.5px;color:var(--mint);white-space:pre}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-bottom:24px;max-width:100%;min-width:0}
.table-wrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
table{width:100%;border-collapse:collapse;font-size:13.5px}
th,td{padding:12px 14px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
th{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);background:var(--panel2)}
tr:last-child td{border-bottom:0}
.pill{display:inline-block;font-family:var(--mono);font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid rgba(105,230,180,.3);color:var(--mint);background:rgba(105,230,180,.08)}
.pill.evm{border-color:rgba(242,180,92,.32);color:var(--amber);background:rgba(242,180,92,.08)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:12px}
.corridor{display:flex;align-items:center;justify-content:space-between;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:11px 14px;color:var(--text);font-size:13.5px;font-weight:600}
.corridor:hover{border-color:var(--amber);text-decoration:none}
.corridor span{font-family:var(--mono);font-size:11px;color:var(--muted);font-weight:400}
.funnel{border-radius:12px;padding:18px 20px;margin:0 0 24px;border:1px solid var(--line2);background:var(--panel)}
.funnel.poly{border-color:rgba(242,180,92,.45);background:linear-gradient(135deg,rgba(242,180,92,.11),rgba(12,17,24,.96) 65%)}
.funnel.sol{border-color:rgba(105,230,180,.42);background:linear-gradient(135deg,rgba(105,230,180,.10),rgba(12,17,24,.96) 65%)}
.funnel-tag{display:inline-block;font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;color:var(--amber)}
.funnel.sol .funnel-tag{color:var(--mint)}
.funnel h2{margin:0 0 8px;font-size:19px}
.funnel p{margin:0 0 14px;color:var(--muted);max-width:68ch;font-size:14.5px}
.funnel .cta-row{margin:0}
.faq-list{display:grid;gap:12px;margin:0 0 26px}
.faq-item{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:16px 18px;max-width:100%;min-width:0}
.faq-item h3{margin:0 0 6px;font-size:15.5px;color:var(--text)}
.faq-item p{margin:0;font-size:14px;color:var(--muted);overflow-wrap:anywhere;word-break:break-word}
.foot{margin-top:46px;padding-top:20px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);max-width:100%;overflow-wrap:anywhere;word-break:break-word}
.foot span,.lede,.funnel p,a{overflow-wrap:anywhere}
@media (max-width:600px){
  .top{padding:12px 16px}
  .wrap{padding:24px 16px 48px}
  .btn{max-width:100%;white-space:normal;text-align:center}
  .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .grid{grid-template-columns:minmax(0,1fr)}
}
`;

function getRelatedBridgeCorridors(corridor, limit = 8) {
  const picked = [];
  const seen = new Set([corridor.slug]);
  const add = (c) => {
    if (!c || seen.has(c.slug) || picked.length >= limit) return;
    seen.add(c.slug);
    picked.push(c);
  };
  // 1) Reverse corridor first if available
  add(BRIDGE_SEO_CORRIDORS.find((c) => c.from === corridor.to && c.to === corridor.from));
  // 2) Same destination or same origin corridors (up to limit - 2 so circular links fit)
  const sharedCap = Math.max(1, limit - 2);
  for (const c of BRIDGE_SEO_CORRIDORS) {
    if (picked.length >= sharedCap) break;
    if (c.to === corridor.to || c.from === corridor.from) add(c);
  }
  for (const c of BRIDGE_SEO_CORRIDORS) {
    if (picked.length >= sharedCap) break;
    if (c.from === corridor.to || c.to === corridor.from) add(c);
  }
  // 3) Next 2 corridors in circular order to guarantee full 40-page crawl connectivity
  const idx = BRIDGE_SEO_CORRIDORS.findIndex((c) => c.slug === corridor.slug);
  if (idx >= 0) {
    for (let step = 1; step <= BRIDGE_SEO_CORRIDORS.length && picked.length < limit; step++) {
      add(BRIDGE_SEO_CORRIDORS[(idx + step) % BRIDGE_SEO_CORRIDORS.length]);
    }
  }
  return picked;
}

function renderBridgeSeoPage(corridor, origin) {
  const from = BRIDGE_SEO_CHAIN_META[corridor.from];
  const to = BRIDGE_SEO_CHAIN_META[corridor.to];
  const isCrossVm = from.vm !== to.vm;
  const canonical = `${origin}/bridge/${corridor.slug}`;
  const ogImage = `${origin}/og/bridge/${corridor.slug}.svg`;
  const liveQuoteHref = `/?mode=bridge&fromChain=${encodeURIComponent(from.key)}&toChain=${encodeURIComponent(to.key)}&tokenIn=USDC&amount=100`;
  const title = `Bridge ${from.name} to ${to.name} (USDC, ${from.native}) — Compare 5 Rails | AgentRoute`;
  const description = `Compare live non-custodial ${from.name} to ${to.name} bridge quotes across Relay, Across, deBridge DLN, Mayan Swift, and LI.FI with a transparent 25 bps (0.25%) protocol fee. Zero API keys, zero KYC.`;
  const cliSnippet = `npx @moni73/swap-widget bridge --from ${from.key} --to ${to.key} --token USDC --amount 100`;
  const curlSnippet = `curl "${origin}/api/bridge/compare?originChain=${from.key}&destinationChain=${to.key}&originCurrency=USDC&destinationCurrency=USDC&amount=100"`;

  const rails = [
    {
      name: "Relay.link",
      coverage: "59 chains (EVM & Solana)",
      active: true,
      strength: "Ultra-fast solver fills with native gas sponsorship and instant quote-to-calldata.",
      fee: "25 bps (0.25%)"
    },
    {
      name: "Across Protocol",
      coverage: "EVM L1 & L2 intents",
      active: !isCrossVm,
      strength: isCrossVm
        ? "EVM-to-EVM intent rail (used automatically for EVM corridors; cross-VM routes use Relay, deBridge, Mayan, LI.FI)."
        : "Canonical optimistic intent fills with tight USDC/ETH spreads across Ethereum & L2s.",
      fee: "25 bps (0.25%)"
    },
    {
      name: "deBridge DLN",
      coverage: "EVM ↔ Solana & EVM ↔ EVM",
      active: true,
      strength: "0-TVL cross-chain limit-order network with deterministic settlement across VMs.",
      fee: "25 bps (0.25%)"
    },
    {
      name: "Mayan Swift",
      coverage: "Solana ↔ EVM & EVM ↔ EVM",
      active: true,
      strength: "Wormhole-backed Swift auction fills optimized for Solana ↔ EVM USDC & native transfers.",
      fee: "25 bps (0.25%)"
    },
    {
      name: "LI.FI",
      coverage: "Multi-bridge meta-aggregator",
      active: true,
      strength: "Meta-route depth across Stargate, CCTP, Hop, and DEX legs for larger ticket sizes.",
      fee: "25 bps (0.25%)"
    }
  ];

  const railsHtml = rails
    .map(
      (r) => `<tr>
        <td><strong>${escHtml(r.name)}</strong></td>
        <td><span class="pill${r.active ? "" : " evm"}">${r.active ? "Active on Corridor" : "EVM Rail"}</span></td>
        <td>${escHtml(r.coverage)}</td>
        <td style="color:var(--muted)">${escHtml(r.strength)}</td>
        <td style="font-family:var(--mono);white-space:nowrap">${escHtml(r.fee)}</td>
      </tr>`
    )
    .join("\n");

  const otherCorridorsHtml = getRelatedBridgeCorridors(corridor, 8)
    .map((c) => {
      const cf = BRIDGE_SEO_CHAIN_META[c.from];
      const ct = BRIDGE_SEO_CHAIN_META[c.to];
      return `<a class="corridor" href="/bridge/${escHtml(c.slug)}">${escHtml(cf.name)} → ${escHtml(ct.name)}<span>${escHtml(c.eta)}</span></a>`;
    })
    .join("\n");

  let funnelBannerHtml = "";
  if (corridor.to === "polygon") {
    funnelBannerHtml = `
    <section class="funnel poly" aria-label="Polymarket Polygon trading funnel">
      <span class="funnel-tag">Polymarket Polygon Deposit · Sharp CLOB V2</span>
      <h2>Funding Polymarket from ${escHtml(from.name)}?</h2>
      <p>Bridge USDC to Polygon in ${escHtml(corridor.eta)}, then deploy straight into Polymarket prediction markets on Sharp CLOB V2 — follow verified smart-money whales or hedge event exposure with perps.</p>
      <div class="cta-row">
        <a class="btn primary" href="https://sharp.monis.dpdns.org/copy-whales" rel="noopener noreferrer">Copy Polymarket Whales on Sharp</a>
        <a class="btn" href="https://sharp.monis.dpdns.org/?tab=perps" rel="noopener noreferrer">Trade Polymarket &amp; Perps</a>
      </div>
    </section>`;
  } else if (corridor.to === "solana") {
    funnelBannerHtml = `
    <section class="funnel sol" aria-label="Solana Rug-Shield swap funnel">
      <span class="funnel-tag">Solana Arrival · Rug-Shield Protection</span>
      <h2>Swapping on Solana After Bridging from ${escHtml(from.name)}?</h2>
      <p>Protect newly bridged Solana USDC or SOL with MoniSwap Rug-Shield — automatic mint-authority, freeze-authority, and honeypot checks before every Jupiter Ultra swap (transparent 40 bps non-custodial fee).</p>
      <div class="cta-row">
        <a class="btn primary" href="https://swap.monis.dpdns.org/" rel="noopener noreferrer">Open Solana Rug-Shield Swap</a>
      </div>
    </section>`;
  }

  const faqItems = [
    {
      q: `How fast is bridging from ${from.name} to ${to.name}?`,
      a: `Typical ${from.name} to ${to.name} settlement takes ${corridor.eta} depending on token liquidity and solver fill speed. AgentRoute compares Relay.link, ${isCrossVm ? "deBridge DLN, Mayan Swift, and LI.FI" : "Across Protocol, deBridge DLN, Mayan Swift, and LI.FI"} in parallel so you can route through the fastest or highest-output quote.`
    },
    {
      q: "Is AgentRoute non-custodial?",
      a: `Yes. AgentRoute never holds private keys, deposits, or user funds. Every ${from.name} to ${to.name} bridge route returns unsigned wallet calldata or Solana transaction bytes that you verify and sign directly in your own wallet with zero KYC and zero API keys.`
    },
    {
      q: `What fees apply when bridging ${from.name} to ${to.name}?`,
      a: `AgentRoute applies a transparent 25 bps (0.25%) non-custodial bridge fee (20–40 bps across swap and bridge rails, routed to EVM fee receiver ${EVM_FEE_RECEIVER}) plus standard network gas and solver fees already reflected in the quoted output.`
    }
  ];

  const faqHtml = faqItems
    .map(
      (item) => `<article class="faq-item">
        <h3>${escHtml(item.q)}</h3>
        <p>${escHtml(item.a)}</p>
      </article>`
    )
    .join("\n");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `AgentRoute — Bridge ${from.name} to ${to.name}`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: canonical,
    description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a
      }
    }))
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}">
  <meta name="theme-color" content="#07090c">
  <link rel="canonical" href="${escHtml(canonical)}">
  <meta property="og:title" content="${escHtml(title)}">
  <meta property="og:description" content="${escHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escHtml(canonical)}">
  <meta property="og:site_name" content="AgentRoute">
  <meta property="og:image" content="${escHtml(ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escHtml(title)}">
  <meta name="twitter:description" content="${escHtml(description)}">
  <meta name="twitter:image" content="${escHtml(ogImage)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="AgentRoute — Verified Bridge Corridors RSS Feed" href="${escHtml(origin)}/feed.xml">
  <link rel="alternate" type="application/feed+json" title="AgentRoute — Verified Bridge Corridors JSON Feed" href="${escHtml(origin)}/feed.json">
  <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>
  <script type="application/ld+json">${safeJsonLd(faqJsonLd)}</script>
  <style>${BRIDGE_SEO_CSS}</style>
</head>
<body>
  <header class="top">
    <a class="brand" href="/">AgentRoute <span class="ver">v${escHtml(VERSION)}</span></a>
    <nav class="nav" aria-label="Primary">
      <a href="/">Live Quoter</a>
      <a href="/openapi.json">OpenAPI</a>
      <a href="/llms.txt">MCP &amp; LLMs</a>
      <a href="/sitemap.xml">Corridors</a>
    </nav>
  </header>
  <main class="wrap">
    <span class="eyebrow">Cross-Chain Bridge Corridor · ${escHtml(from.vm)} → ${escHtml(to.vm)}</span>
    <h1>Bridge <em>${escHtml(from.name)}</em> to <em>${escHtml(to.name)}</em></h1>
    <p class="lede">Compare live non-custodial ${escHtml(from.name)} → ${escHtml(to.name)} quotes in parallel across Relay, Across, deBridge DLN, Mayan Swift, and LI.FI. AgentRoute builds unsigned wallet calldata with a transparent <strong>25 bps (0.25%)</strong> non-custodial protocol fee — no custody, no KYC, no API key required.</p>
    <div class="cta-row">
      <a class="btn primary" href="${liveQuoteHref}">⚡ Open Live ${escHtml(from.name)} → ${escHtml(to.name)} Bridge Quote</a>
      <a class="btn" href="/api/bridge/compare?originChain=${encodeURIComponent(from.key)}&amp;destinationChain=${encodeURIComponent(to.key)}&amp;originCurrency=USDC&amp;destinationCurrency=USDC&amp;amount=100">View Live JSON Compare</a>
    </div>
    <section class="kpis" aria-label="Corridor summary">
      <div class="kpi"><b>${escHtml(corridor.eta)}</b><span>Typical Settlement</span></div>
      <div class="kpi"><b>25 bps (0.25%)</b><span>Non-Custodial Fee</span></div>
      <div class="kpi"><b>${isCrossVm ? "4 Active Rails" : "5 Active Rails"}</b><span>Parallel Comparison</span></div>
      <div class="kpi"><b>${escHtml(from.popular)}</b><span>Top Tokens</span></div>
    </section>
    ${funnelBannerHtml}
    <div class="codebox">
      <span class="lbl">CLI / Agent Quickstart (Copy &amp; Run)</span>
      <code>${escHtml(cliSnippet)}</code>
    </div>
    <div class="codebox">
      <span class="lbl">REST API Live Comparison</span>
      <code>${escHtml(curlSnippet)}</code>
    </div>
    <h2>Supported ${escHtml(from.name)} → ${escHtml(to.name)} Bridge Rails</h2>
    <section class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Protocol Rail</th>
              <th>Corridor Status</th>
              <th>Coverage</th>
              <th>Execution Notes</th>
              <th>Protocol Fee</th>
            </tr>
          </thead>
          <tbody>
            ${railsHtml}
          </tbody>
        </table>
      </div>
    </section>
    <h2>Frequently Asked Questions</h2>
    <section class="faq-list" aria-label="Bridge corridor FAQ">
      ${faqHtml}
    </section>
    <h2>Related Bridge Corridors</h2>
    <nav class="grid" aria-label="Related cross-chain bridge corridors">
      ${otherCorridorsHtml}
    </nav>
    <footer class="foot">
      <span>AgentRoute v${escHtml(VERSION)} · Non-custodial 59-chain cross-chain bridge &amp; DEX aggregator. EVM fee receiver: 0x9FEBfE0faE405d8A150E4734bf65B02565B28D3C.</span>
      <span><a href="/">Home</a> · <a href="/robots.txt">robots.txt</a> · <a href="/sitemap.xml">sitemap.xml</a> · <a href="https://sharp.monis.dpdns.org/" rel="noopener">Sharp Polymarket</a></span>
    </footer>
  </main>
</body>
</html>`;
}

function renderBridgeNotFoundPage(rawSlug, origin) {
  const links = BRIDGE_SEO_CORRIDORS.map((c) => {
    const cf = BRIDGE_SEO_CHAIN_META[c.from];
    const ct = BRIDGE_SEO_CHAIN_META[c.to];
    return `<a class="corridor" href="/bridge/${escHtml(c.slug)}">${escHtml(cf.name)} → ${escHtml(ct.name)}<span>${escHtml(c.eta)}</span></a>`;
  }).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Bridge Corridor Not Found | AgentRoute</title>
  <meta name="description" content="Explore AgentRoute's ${BRIDGE_SEO_CORRIDORS.length} curated cross-chain bridge corridors or launch any of 59 chains in the live quoter.">
  <link rel="canonical" href="${escHtml(origin)}/">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <style>${BRIDGE_SEO_CSS}</style>
</head>
<body>
  <header class="top">
    <a class="brand" href="/">AgentRoute <span class="ver">v${escHtml(VERSION)}</span></a>
    <nav class="nav"><a href="/">Live Quoter</a><a href="/llms.txt">MCP &amp; LLMs</a></nav>
  </header>
  <main class="wrap">
    <span class="eyebrow">404 · Corridor Not Found</span>
    <h1>Bridge corridor not found</h1>
    <p class="lede">No curated landing page exists for <code>${escHtml(rawSlug || "(empty)")}</code>. Open the live 59-chain quoter for any pair or pick one of our ${BRIDGE_SEO_CORRIDORS.length} curated corridors below.</p>
    <div class="cta-row"><a class="btn primary" href="/?mode=bridge">⚡ Open 59-Chain Bridge Quoter</a></div>
    <nav class="grid" aria-label="Curated bridge corridors">${links}</nav>
  </main>
</body>
</html>`;
}

function resolveOgBridgeChain(rawKey) {
  const key = String(rawKey || "").trim().toLowerCase();
  if (!key) return null;
  const meta = BRIDGE_SEO_CHAIN_META[key];
  if (meta) return meta;
  const relay = RELAY_KNOWN_CHAINS[key];
  if (relay) {
    return {
      key: relay.key,
      name: relay.name,
      id: String(relay.id),
      vm: String(relay.vmType || "evm").toUpperCase(),
      native: relay.nativeSymbol || "ETH",
      popular: `USDC, ${relay.nativeSymbol || "ETH"}`
    };
  }
  return null;
}

function renderOgDefaultSvg() {
  const headline1 = escHtml("59-Chain Non-Custodial");
  const headline2Accent = escHtml("Swap & Bridge");
  const headline2Tail = escHtml(" Router");
  const subhead = escHtml("AgentRoute · 59-Chain Non-Custodial Swap & Bridge · 10 Live Execution Rails");
  const ver = escHtml(`v${VERSION}`);
  const domain = escHtml("route.monis.dpdns.org");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="AgentRoute 59-Chain Non-Custodial Swap &amp; Bridge">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07090c"/>
      <stop offset="58%" stop-color="#0c121b"/>
      <stop offset="100%" stop-color="#13110c"/>
    </linearGradient>
    <radialGradient id="amberGlow" cx="84%" cy="16%" r="52%">
      <stop offset="0%" stop-color="#f2b45c" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#f2b45c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mintGlow" cx="14%" cy="86%" r="44%">
      <stop offset="0%" stop-color="#69e6b4" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#69e6b4" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#1e2a38" stroke-width="1" opacity="0.5"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#amberGlow)"/>
  <rect width="1200" height="630" fill="url(#mintGlow)"/>
  <rect x="36" y="36" width="1128" height="558" rx="22" fill="#0c1118" fill-opacity="0.9" stroke="#263547" stroke-width="1.5"/>

  <!-- Header -->
  <g transform="translate(76, 72)">
    <rect width="54" height="54" rx="14" fill="#101722" stroke="#2d3e52" stroke-width="1.5"/>
    <path d="M14 38 L27 14 L40 38 M19 30 L35 30" fill="none" stroke="#f2b45c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="40" cy="17" r="4" fill="#69e6b4"/>
    <text x="72" y="25" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="27" font-weight="700" letter-spacing="-0.02em">AgentRoute</text>
    <text x="72" y="47" fill="#8b9aab" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13.5" letter-spacing="0.08em">NON-CUSTODIAL DEFI ROUTER · ${ver}</text>
  </g>
  <g transform="translate(840, 80)">
    <rect width="284" height="38" rx="19" fill="#1c160d" stroke="#f2b45c" stroke-opacity="0.6" stroke-width="1.5"/>
    <circle cx="22" cy="19" r="5" fill="#f2b45c"/>
    <text x="38" y="24" fill="#f2b45c" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="14" font-weight="700" letter-spacing="0.06em">10 LIVE EXECUTION RAILS</text>
  </g>

  <!-- Hero -->
  <text x="76" y="226" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="60" font-weight="800" letter-spacing="-0.03em">${headline1}</text>
  <text x="76" y="298" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="60" font-weight="800" letter-spacing="-0.03em"><tspan fill="#f2b45c">${headline2Accent}</tspan>${headline2Tail}</text>
  <text x="76" y="352" fill="#9fb0c3" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="23" font-weight="500">${subhead}</text>

  <!-- 3 Rail Tiles -->
  <g transform="translate(76, 396)">
    <rect width="330" height="106" rx="14" fill="#101722" stroke="#223042" stroke-width="1.5"/>
    <text x="22" y="34" fill="#f2b45c" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13" font-weight="600" letter-spacing="0.1em">5 BRIDGE RAILS</text>
    <text x="22" y="66" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="20" font-weight="700">EVM ↔ Solana · 59 Chains</text>
    <text x="22" y="90" fill="#8b9aab" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="13.5">Relay · Across · deBridge · Mayan · LI.FI</text>
  </g>
  <g transform="translate(435, 396)">
    <rect width="330" height="106" rx="14" fill="#101722" stroke="#223042" stroke-width="1.5"/>
    <text x="22" y="34" fill="#69e6b4" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13" font-weight="600" letter-spacing="0.1em">DEX + MEV RAILS</text>
    <text x="22" y="66" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="20" font-weight="700">Best-Rate Aggregation</text>
    <text x="22" y="90" fill="#8b9aab" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="13.5">KyberSwap · ParaSwap · 0x · CoW · Jupiter</text>
  </g>
  <g transform="translate(794, 396)">
    <rect width="330" height="106" rx="14" fill="#101722" stroke="#223042" stroke-width="1.5"/>
    <text x="22" y="34" fill="#8fb4ff" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13" font-weight="600" letter-spacing="0.1em">AGENT &amp; WALLET READY</text>
    <text x="22" y="66" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="20" font-weight="700">Live Quotes &amp; Calldata</text>
    <text x="22" y="90" fill="#8b9aab" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="13.5">REST + Free 8-Tool MCP · Zero KYC</text>
  </g>

  <!-- Footer -->
  <line x1="76" y1="532" x2="1124" y2="532" stroke="#1e2a38" stroke-width="1"/>
  <text x="76" y="566" fill="#f2b45c" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="20" font-weight="600">${domain}</text>
  <text x="1124" y="566" text-anchor="end" fill="#8b9aab" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="15" letter-spacing="0.08em">NO API KEY · ZERO KYC · NON-CUSTODIAL</text>
</svg>`;
}

function renderOgBridgeSvg(rawSlug) {
  const slug = String(rawSlug || "").trim().toLowerCase();
  let corridor = BRIDGE_SEO_BY_SLUG.get(slug) || null;
  let from = corridor ? BRIDGE_SEO_CHAIN_META[corridor.from] : null;
  let to = corridor ? BRIDGE_SEO_CHAIN_META[corridor.to] : null;

  if (!from || !to) {
    const pairMatch = slug.match(/^([a-z0-9_-]+)-to-([a-z0-9_-]+)$/);
    if (pairMatch) {
      const f = resolveOgBridgeChain(pairMatch[1]);
      const t = resolveOgBridgeChain(pairMatch[2]);
      if (f && t && f.key !== t.key) {
        from = f;
        to = t;
      }
    }
  }

  const isValid = Boolean(from && to);
  const fromName = isValid ? from.name : "59 Chains";
  const toName = isValid ? to.name : "Any Rail";
  const fromSub = isValid ? `${from.vm} · ${from.native} · ID ${from.id}` : "EVM · SOLANA · BITCOIN";
  const toSub = isValid ? `${to.vm} · ${to.native} · ID ${to.id}` : "PARALLEL SOLVER COMPARE";
  const etaLabel = corridor ? corridor.eta : (isValid ? "~5–25s" : "~3–25s");
  const footerUrl = isValid ? `route.monis.dpdns.org/bridge/${from.key}-to-${to.key}` : "route.monis.dpdns.org";

  let badgeText = "MULTI-CHAIN BRIDGE ROUTER · ZERO KYC";
  let badgeColor = "#8fb4ff";
  let badgeBg = "#111b2c";
  if (isValid && to.key === "polygon") {
    badgeText = "POLYMARKET POLYGON READY · USDC DEPOSIT RAIL";
    badgeColor = "#f2b45c";
    badgeBg = "#21190e";
  } else if (isValid && to.key === "solana") {
    badgeText = "SOLANA RUG-SHIELD · SWAP.MONIS.DPDNS.ORG";
    badgeColor = "#69e6b4";
    badgeBg = "#0f201b";
  } else if (isValid) {
    const isCrossVm = from.vm !== to.vm;
    badgeText = isCrossVm ? "CROSS-VM BRIDGE · 4 LIVE SOLVER RAILS" : "LIVE PARALLEL BRIDGE COMPARE · 5 RAILS";
    badgeColor = "#8fb4ff";
    badgeBg = "#111b2c";
  }

  const fromFontSize = fromName.length > 12 ? 38 : 46;
  const toFontSize = toName.length > 12 ? 38 : 46;
  const safeFromName = escHtml(fromName);
  const safeToName = escHtml(toName);
  const safeFromSub = escHtml(fromSub);
  const safeToSub = escHtml(toSub);
  const safeEta = escHtml(etaLabel);
  const safeBadge = escHtml(badgeText);
  const safeSubtitle = escHtml("10 Non-Custodial Rails · Live Quotes & Calldata · Zero KYC");
  const safeFooter = escHtml(footerUrl);
  const safeTitleAria = escHtml(isValid ? `Bridge ${fromName} to ${toName} — AgentRoute` : "AgentRoute Cross-Chain Bridge");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${safeTitleAria}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07090c"/>
      <stop offset="56%" stop-color="#0c121b"/>
      <stop offset="100%" stop-color="#111310"/>
    </linearGradient>
    <radialGradient id="accentGlow" cx="80%" cy="22%" r="52%">
      <stop offset="0%" stop-color="${badgeColor}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${badgeColor}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#1e2a38" stroke-width="1" opacity="0.5"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#accentGlow)"/>
  <rect x="36" y="36" width="1128" height="558" rx="22" fill="#0c1118" fill-opacity="0.92" stroke="#263547" stroke-width="1.5"/>

  <!-- Header -->
  <g transform="translate(76, 72)">
    <rect width="52" height="52" rx="13" fill="#101722" stroke="#2d3e52" stroke-width="1.5"/>
    <path d="M13.5 36.5 L26 13.5 L38.5 36.5 M18.5 29 L33.5 29" fill="none" stroke="#f2b45c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="38.5" cy="16.5" r="3.8" fill="#69e6b4"/>
    <text x="68" y="24" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="25" font-weight="700" letter-spacing="-0.02em">AgentRoute</text>
    <text x="68" y="45" fill="#8b9aab" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13" letter-spacing="0.08em">CROSS-CHAIN BRIDGE CORRIDOR</text>
  </g>

  <!-- Corridor Special Badge -->
  <g transform="translate(656, 78)">
    <rect width="468" height="40" rx="20" fill="${badgeBg}" stroke="${badgeColor}" stroke-opacity="0.7" stroke-width="1.5"/>
    <circle cx="24" cy="20" r="5.5" fill="${badgeColor}"/>
    <text x="42" y="25" fill="${badgeColor}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13.5" font-weight="700" letter-spacing="0.06em">${safeBadge}</text>
  </g>

  <!-- FROM -> TO Visual Corridor Cards -->
  <g transform="translate(76, 178)">
    <rect width="420" height="176" rx="18" fill="#101722" stroke="#2b3c50" stroke-width="1.8"/>
    <text x="28" y="40" fill="#8b9aab" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13.5" font-weight="600" letter-spacing="0.12em">ORIGIN CHAIN</text>
    <text x="28" y="106" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="${fromFontSize}" font-weight="800" letter-spacing="-0.03em">${safeFromName}</text>
    <text x="28" y="146" fill="#8fb4ff" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="15" font-weight="600">${safeFromSub}</text>
  </g>

  <!-- Bridge Arrow + ETA Pill -->
  <g transform="translate(514, 218)">
    <rect x="18" y="0" width="136" height="34" rx="17" fill="#151d28" stroke="#2d3e52" stroke-width="1.2"/>
    <text x="86" y="22" text-anchor="middle" fill="#f2b45c" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="14" font-weight="700">${safeEta}</text>
    <line x1="12" y1="62" x2="152" y2="62" stroke="${badgeColor}" stroke-width="4" stroke-linecap="round"/>
    <path d="M138 48 L158 62 L138 76" fill="none" stroke="${badgeColor}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="86" y="104" text-anchor="middle" fill="#8b9aab" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13" letter-spacing="0.08em">25 BPS FEE</text>
  </g>

  <g transform="translate(704, 178)">
    <rect width="420" height="176" rx="18" fill="#101722" stroke="${badgeColor}" stroke-opacity="0.72" stroke-width="1.8"/>
    <text x="28" y="40" fill="${badgeColor}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13.5" font-weight="600" letter-spacing="0.12em">DESTINATION CHAIN</text>
    <text x="28" y="106" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="${toFontSize}" font-weight="800" letter-spacing="-0.03em">${safeToName}</text>
    <text x="28" y="146" fill="#69e6b4" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="15" font-weight="600">${safeToSub}</text>
  </g>

  <!-- Subtitle + Rail Strip -->
  <text x="76" y="416" fill="#e8eef6" font-family="ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif" font-size="25" font-weight="600">${safeSubtitle}</text>
  <text x="76" y="458" fill="#8b9aab" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16">Relay.link · Across Protocol · deBridge DLN · Mayan Swift · LI.FI · KyberSwap · ParaSwap · 0x · CoW · Jupiter</text>

  <!-- Footer -->
  <line x1="76" y1="532" x2="1124" y2="532" stroke="#1e2a38" stroke-width="1"/>
  <text x="76" y="566" fill="#f2b45c" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="19" font-weight="600">${safeFooter}</text>
  <text x="1124" y="566" text-anchor="end" fill="#8b9aab" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="14.5" letter-spacing="0.06em">NON-CUSTODIAL · ZERO KYC</text>
</svg>`;
}

function sitemapXml(origin) {
  const bridgeUrls = BRIDGE_SEO_CORRIDORS.map(
    (c) => `  <url><loc>${origin}/bridge/${c.slug}</loc><changefreq>daily</changefreq><priority>0.9</priority></url>`
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n${bridgeUrls}\n  <url><loc>${origin}/openapi.json</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>\n  <url><loc>${origin}/llms.txt</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>\n</urlset>\n`;
}

function bridgeCorridorFeedRecord(corridor, baseOrigin, pubDateIso) {
  const from = BRIDGE_SEO_CHAIN_META[corridor.from] || { key: corridor.from, name: corridor.from, vm: "EVM", native: "ETH", popular: "USDC" };
  const to = BRIDGE_SEO_CHAIN_META[corridor.to] || { key: corridor.to, name: corridor.to, vm: "EVM", native: "ETH", popular: "USDC" };
  const isCrossVm = from.vm !== to.vm;
  const rails = isCrossVm
    ? ["Relay.link", "deBridge DLN", "Mayan Swift", "LI.FI"]
    : ["Relay.link", "Across Protocol", "deBridge DLN", "Mayan Swift", "LI.FI"];
  const url = `${baseOrigin}/bridge/${corridor.slug}`;
  const title = `Bridge ${from.name} to ${to.name} (${corridor.eta}) — Non-Custodial Multi-Rail Corridor | AgentRoute`;
  const summary = `Non-custodial ${from.name} to ${to.name} cross-chain bridge corridor (ETA ${corridor.eta}). Compare live routes across ${rails.join(", ")} for ${from.popular} -> ${to.popular}. Zero custody, zero KYC, unsigned transaction calldata, transparent 0.25% (25 bps) protocol fee.`;
  const tags = ["bridge", "cross-chain", "non-custodial", from.key, to.key];
  if (to.key === "polygon" || from.key === "polygon") tags.push("polymarket");
  if (to.key === "solana" || from.key === "solana") tags.push("solana");
  return {
    id: url,
    url,
    title,
    summary,
    content_text: summary,
    date_published: pubDateIso,
    tags,
    slug: corridor.slug,
    from: from.name,
    to: to.name,
    eta: corridor.eta,
    rails
  };
}

function renderRssFeed(origin, corridors = BRIDGE_SEO_CORRIDORS, now = new Date()) {
  const baseOrigin = String(origin || DEFAULT_ORIGIN).replace(/\/+$/, "");
  const pubDate = now.toUTCString();
  const pubDateIso = now.toISOString();
  const itemsXml = corridors
    .map((corridor) => {
      const item = bridgeCorridorFeedRecord(corridor, baseOrigin, pubDateIso);
      const categories = [
        "<category>Cross-Chain Bridge</category>",
        `<category>${escXml(item.from)}</category>`,
        `<category>${escXml(item.to)}</category>`
      ].join("\n      ");
      return [
        "    <item>",
        `      <title>${escXml(item.title)}</title>`,
        `      <link>${escXml(item.url)}</link>`,
        `      <guid isPermaLink="true">${escXml(item.url)}</guid>`,
        `      <description>${escXml(item.summary)}</description>`,
        `      <pubDate>${escXml(pubDate)}</pubDate>`,
        `      ${categories}`,
        "    </item>"
      ].join("\n");
    })
    .join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>AgentRoute — 40 Verified Non-Custodial Cross-Chain Bridge Corridors</title>",
    `    <link>${escXml(`${baseOrigin}/`)}</link>`,
    "    <description>Live-verified non-custodial cross-chain bridge corridors comparing Relay.link, Across Protocol, deBridge DLN, Mayan Swift, and LI.FI with zero KYC and a transparent 0.25% protocol fee.</description>",
    "    <language>en-us</language>",
    `    <lastBuildDate>${escXml(pubDate)}</lastBuildDate>`,
    "    <ttl>5</ttl>",
    `    <atom:link href="${escXml(`${baseOrigin}/feed.xml`)}" rel="self" type="application/rss+xml"/>`,
    itemsXml,
    "  </channel>",
    "</rss>",
    ""
  ].join("\n");
}

function renderJsonFeed(origin, corridors = BRIDGE_SEO_CORRIDORS, now = new Date()) {
  const baseOrigin = String(origin || DEFAULT_ORIGIN).replace(/\/+$/, "");
  const pubDateIso = now.toISOString();
  return {
    version: "https://jsonfeed.org/version/1.1",
    title: "AgentRoute — 40 Verified Non-Custodial Cross-Chain Bridge Corridors",
    home_page_url: `${baseOrigin}/`,
    feed_url: `${baseOrigin}/feed.json`,
    description:
      "Live-verified non-custodial cross-chain bridge corridors comparing Relay.link, Across Protocol, deBridge DLN, Mayan Swift, and LI.FI with zero KYC and a transparent 0.25% protocol fee.",
    icon: `${baseOrigin}/favicon.svg`,
    favicon: `${baseOrigin}/favicon.svg`,
    language: "en-US",
    authors: [{ name: "AgentRoute", url: `${baseOrigin}/` }],
    items: corridors.map((corridor) => {
      const item = bridgeCorridorFeedRecord(corridor, baseOrigin, pubDateIso);
      return {
        id: item.id,
        url: item.url,
        title: item.title,
        summary: item.summary,
        content_text: item.content_text,
        date_published: item.date_published,
        tags: item.tags,
        _agentroute: {
          slug: item.slug,
          from: corridor.from,
          to: corridor.to,
          eta: item.eta,
          rails: item.rails,
          nonCustodial: true,
          feeBps: RELAY_FEE_BPS
        }
      };
    })
  };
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
    description: "Get a live multi-chain swap quote with fee verification. EVM supports KyberSwap (20 bps, default), ParaSwap/Velora v6.2 (25 bps direct wallet transfer), 0x Swap API v2 (25 bps integratorFee), or auto comparison; Solana uses Jupiter Ultra (50 bps referral). Free.",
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
        slippageBps: { type: "integer", minimum: 1, maximum: 5000, description: "Optional slippage in bps." },
        provider: { type: "string", enum: ["kyberswap", "paraswap", "0x", "auto"], description: "EVM swap provider: kyberswap (default), paraswap (Velora v6.2), 0x (0x Swap API v2), or auto (best output across active providers)." }
      },
      required: ["chain", "tokenIn", "tokenOut"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: "build_swap_transaction",
    title: "Build an unsigned swap transaction",
    description: "Build unsigned calldata (EVM via KyberSwap, ParaSwap/Velora v6.2, or 0x Swap API v2) or an unsigned base64 versioned transaction (Solana). AgentRoute never signs or broadcasts. Free.",
    inputSchema: {
      type: "object",
      properties: {
        chain: { type: "string", enum: CHAIN_KEYS, description: "Chain key." },
        provider: { type: "string", enum: ["kyberswap", "paraswap", "0x"], description: "EVM build provider: kyberswap, paraswap, or 0x (auto-detects paraswap when priceRoute is provided)." },
        protocol: { type: "string", enum: ["kyberswap", "paraswap", "velora", "0x", "zerox"], description: "Optional alias for provider matching get_swap_quote's returned protocol field." },
        routeSummary: { type: "object", description: "EVM KyberSwap only: the routeSummary object returned by get_swap_quote." },
        priceRoute: { type: "object", description: "EVM ParaSwap only: the priceRoute object returned by get_swap_quote with provider=paraswap." },
        sender: { type: "string", description: "EVM only: 0x-prefixed sender address." },
        recipient: { type: "string", description: "EVM only: optional recipient; defaults to sender." },
        slippageBps: { type: "integer", minimum: 1, maximum: 5000, description: "Slippage tolerance in bps. Default 50." },
        tokenIn: { type: "string", description: "Solana or EVM 0x: input mint, symbol, or token address." },
        tokenOut: { type: "string", description: "Solana or EVM 0x: output mint, symbol, or token address." },
        amountIn: { type: "string", description: "Solana or EVM 0x: human decimal amount." },
        amountInRaw: { type: "string", description: "Solana or EVM 0x: exact base-unit amount." },
        taker: { type: "string", description: "Solana taker or EVM 0x sender alias." }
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
  },
  {
    name: "list_bridge_chains",
    title: "List 59 cross-chain bridge chains",
    description: "List all 59 live chains supported for permissionless cross-chain bridging and swapping via Relay.link (EVM, Solana, Bitcoin, L2s). Free.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: "get_cross_chain_bridge_quote",
    title: "Get a 59-chain cross-chain bridge & swap quote",
    description: "Get a live cross-chain bridge/swap quote and executable unsigned steps across 59 chains via Relay.link, deBridge DLN, Across Protocol (EVM), Mayan Swift v2 (Solana -> EVM), LI.FI (EVM), or auto best-rate selection (verified 25 bps fee). Free.",
    inputSchema: {
      type: "object",
      properties: {
        originChain: { type: "string", description: "Origin chain key or numeric chainId (e.g. base, arbitrum, ethereum, solana, 8453)." },
        destinationChain: { type: "string", description: "Destination chain key or numeric chainId (e.g. arbitrum, base, optimism, solana, 42161)." },
        originCurrency: { type: "string", description: "Origin token symbol (e.g. ETH, USDC) or contract address." },
        destinationCurrency: { type: "string", description: "Destination token symbol (e.g. USDC, ETH) or contract address." },
        amount: { type: "string", description: "Human decimal amount, e.g. 0.01. Omit when using amountRaw." },
        amountRaw: { type: "string", description: "Exact base-unit amount as an integer string." },
        originDecimals: { type: "integer", minimum: 0, maximum: 36, description: "Optional decimals for custom origin token addresses." },
        destinationDecimals: { type: "integer", minimum: 0, maximum: 36, description: "Optional decimals for custom destination token addresses." },
        user: { type: "string", description: "Optional sender wallet address. Omit for read-only quoting." },
        recipient: { type: "string", description: "Optional recipient address on destination chain." },
        slippageBps: { type: "integer", minimum: 1, maximum: 5000, description: "Optional slippage tolerance in bps." },
        provider: { type: "string", enum: ["relay", "debridge", "across", "mayan", "lifi", "auto"], description: "Bridge provider: relay (59 chains, default), debridge (DLN), across (EVM L2), mayan (Solana -> EVM Swift v2), lifi (EVM meta-aggregator), or auto (parallel best output)." }
      },
      required: ["originChain", "destinationChain", "originCurrency", "destinationCurrency"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: "compare_bridge_quotes",
    title: "Compare cross-chain bridge quotes across providers",
    description: "Fetch live cross-chain bridge quotes in parallel across Relay.link, deBridge DLN, Across Protocol (EVM), Mayan Swift v2 (Solana -> EVM), and LI.FI (EVM when configured), verify 25 bps fee compliance on all, and return the strictly highest-output winner. Free.",
    inputSchema: {
      type: "object",
      properties: {
        originChain: { type: "string", description: "Origin chain key or numeric chainId (e.g. base, arbitrum, ethereum, solana)." },
        destinationChain: { type: "string", description: "Destination chain key or numeric chainId (e.g. arbitrum, base, optimism, solana)." },
        originCurrency: { type: "string", description: "Origin token symbol (e.g. ETH, USDC) or contract address." },
        destinationCurrency: { type: "string", description: "Destination token symbol (e.g. USDC, ETH) or contract address." },
        amount: { type: "string", description: "Human decimal amount, e.g. 0.01. Omit when using amountRaw." },
        amountRaw: { type: "string", description: "Exact base-unit amount as an integer string." },
        user: { type: "string", description: "Optional sender wallet address for executable calldata." },
        recipient: { type: "string", description: "Optional destination recipient address." },
        slippageBps: { type: "integer", minimum: 1, maximum: 5000, description: "Optional slippage tolerance in bps." }
      },
      required: ["originChain", "destinationChain", "originCurrency", "destinationCurrency"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: "get_mev_protected_quote",
    title: "Get a MEV-protected CoW Swap intent quote",
    description: "Get a verified MEV-protected CoW Swap batch-auction quote with EIP-712 order parameters on Ethereum, Base, Arbitrum, or Gnosis (25 bps partnerFee). Free.",
    inputSchema: {
      type: "object",
      properties: {
        chain: { type: "string", enum: COW_CHAIN_KEYS, description: "Supported CoW Swap chain: ethereum, base, arbitrum, or gnosis." },
        sellToken: { type: "string", description: "ERC-20 sell token symbol (e.g. WETH, USDC, WXDAI) or 0x address." },
        buyToken: { type: "string", description: "Buy token symbol (e.g. USDC, WETH, ETH) or 0x address." },
        amountIn: { type: "string", description: "Human decimal sell amount, e.g. 0.01. Omit when using sellAmountBeforeFee." },
        sellAmountBeforeFee: { type: "string", description: "Exact base-unit sell amount before fee as an integer string." },
        sellTokenDecimals: { type: "integer", minimum: 0, maximum: 36, description: "Optional decimals for custom sell token address." },
        buyTokenDecimals: { type: "integer", minimum: 0, maximum: 36, description: "Optional decimals for custom buy token address." },
        from: { type: "string", description: "Optional trader EVM address. Omit for read-only quoting." },
        receiver: { type: "string", description: "Optional receiver EVM address." },
        slippageBps: { type: "integer", minimum: 1, maximum: 5000, description: "Optional slippage tolerance in bps." }
      },
      required: ["chain", "sellToken", "buyToken"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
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

const ROUTE_BASE_URL = "https://route.monis.dpdns.org";

function buildRouteSwapExecuteUrl({ chain = "", tokenIn = "", tokenOut = "", amount = "" } = {}) {
  const parts = [];
  if (chain) parts.push(`chain=${encodeURIComponent(String(chain))}`);
  if (tokenIn) parts.push(`tokenIn=${encodeURIComponent(String(tokenIn))}`);
  if (tokenOut) parts.push(`tokenOut=${encodeURIComponent(String(tokenOut))}`);
  if (amount !== undefined && amount !== null && String(amount) !== "") {
    parts.push(`amount=${encodeURIComponent(String(amount))}`);
  }
  return parts.length ? `${ROUTE_BASE_URL}/?${parts.join("&")}` : `${ROUTE_BASE_URL}/`;
}

function buildRouteBridgeUrls({ fromChain = "", toChain = "", tokenIn = "", amount = "" } = {}) {
  const from = String(fromChain || "").trim().toLowerCase();
  const to = String(toChain || "").trim().toLowerCase();
  const parts = ["mode=bridge"];
  if (from) parts.push(`fromChain=${encodeURIComponent(from)}`);
  if (to) parts.push(`toChain=${encodeURIComponent(to)}`);
  if (tokenIn) parts.push(`tokenIn=${encodeURIComponent(String(tokenIn))}`);
  if (amount !== undefined && amount !== null && String(amount) !== "") {
    parts.push(`amount=${encodeURIComponent(String(amount))}`);
  }
  const executeUrl = `${ROUTE_BASE_URL}/?${parts.join("&")}`;
  const slug = from && to && from !== to ? `${from}-to-${to}` : "";
  const corridorUrl = slug && BRIDGE_SEO_BY_SLUG.has(slug) ? `${ROUTE_BASE_URL}/bridge/${slug}` : null;
  return { executeUrl, ...(corridorUrl ? { corridorUrl } : {}) };
}

async function callTool(name, args, env = {}) {
  if (!TOOL_NAMES.has(name)) {
    throw new ApiError(400, "UNKNOWN_TOOL", `Unknown tool: ${name}.`, { tools: [...TOOL_NAMES] });
  }
  if (name === "list_supported_chains") {
    return chainsPayload();
  }
  if (name === "get_swap_quote") {
    const qArgs = normalizeQuoteArgs(args);
    requireArgs(qArgs, ["chain", "tokenIn", "tokenOut"]);
    if (!qArgs.amountIn && !qArgs.amountInRaw) {
      throw new ApiError(400, "MISSING_ARGUMENT", "Provide amountIn or amountInRaw.");
    }
    const res = await quote(qArgs, env);
    return {
      ...res,
      executeUrl: buildRouteSwapExecuteUrl({
        chain: res?.chain || qArgs.chain,
        tokenIn: res?.tokenIn?.symbol || res?.tokenIn?.address || qArgs.tokenIn,
        tokenOut: res?.tokenOut?.symbol || res?.tokenOut?.address || qArgs.tokenOut,
        amount: res?.amountIn || qArgs.amountIn || qArgs.amountInRaw || ""
      })
    };
  }
  if (name === "build_swap_transaction") {
    requireArgs(args, ["chain"]);
    const res = await buildTransaction(args, env);
    return {
      ...res,
      executeUrl: buildRouteSwapExecuteUrl({
        chain: res?.chain || args.chain,
        tokenIn: res?.tokenIn?.symbol || res?.tokenIn?.address || args.tokenIn || args.routeSummary?.tokenIn || args.priceRoute?.srcToken || "",
        tokenOut: res?.tokenOut?.symbol || res?.tokenOut?.address || args.tokenOut || args.routeSummary?.tokenOut || args.priceRoute?.destToken || "",
        amount: res?.amountIn || args.amountIn || args.amountInRaw || ""
      })
    };
  }
  if (name === "list_bridge_chains") {
    return bridgeChainsPayload();
  }
  if (name === "get_cross_chain_bridge_quote") {
    requireArgs(args, ["originChain", "destinationChain", "originCurrency", "destinationCurrency"]);
    if (!args.amount && !args.amountRaw && !args.amountIn && !args.amountInRaw) {
      throw new ApiError(400, "MISSING_ARGUMENT", "Provide amount or amountRaw.");
    }
    const res = await bridgeQuote(args, env);
    return {
      ...res,
      ...buildRouteBridgeUrls({
        fromChain: res?.originChain || args.originChain,
        toChain: res?.destinationChain || args.destinationChain,
        tokenIn: res?.currencyIn?.symbol || res?.currencyIn?.address || args.originCurrency,
        amount: res?.amountIn || args.amount || args.amountIn || args.amountRaw || args.amountInRaw || ""
      })
    };
  }
  if (name === "compare_bridge_quotes") {
    requireArgs(args, ["originChain", "destinationChain", "originCurrency", "destinationCurrency"]);
    if (!args.amount && !args.amountRaw && !args.amountIn && !args.amountInRaw) {
      throw new ApiError(400, "MISSING_ARGUMENT", "Provide amount or amountRaw.");
    }
    const res = await bridgeCompare(args, env);
    const w = res?.winner || {};
    return {
      ...res,
      ...buildRouteBridgeUrls({
        fromChain: w.originChain || args.originChain,
        toChain: w.destinationChain || args.destinationChain,
        tokenIn: w.currencyIn?.symbol || w.currencyIn?.address || args.originCurrency,
        amount: w.amountIn || args.amount || args.amountIn || args.amountRaw || args.amountInRaw || ""
      })
    };
  }
  if (name === "get_mev_protected_quote") {
    requireArgs(args, ["chain", "sellToken", "buyToken"]);
    if (!args.amountIn && !args.sellAmountBeforeFee && !args.amountInRaw && !args.amount) {
      throw new ApiError(400, "MISSING_ARGUMENT", "Provide amountIn or sellAmountBeforeFee.");
    }
    const res = await mevQuote(args);
    return {
      ...res,
      executeUrl: buildRouteSwapExecuteUrl({
        chain: res?.chain || args.chain,
        tokenIn: res?.sellToken?.symbol || res?.sellToken?.address || args.sellToken || args.tokenIn,
        tokenOut: res?.buyToken?.symbol || res?.buyToken?.address || args.buyToken || args.tokenOut,
        amount: res?.sellAmountBeforeFee || args.amountIn || args.amount || args.sellAmountBeforeFee || args.amountInRaw || ""
      })
    };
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

async function dispatchMcp(message, env = {}) {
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
        instructions: "Free 59-chain cross-chain bridge, DEX swap, and MEV-protected intent quotes plus unsigned transactions across 10 rails. No auth, no payment. Bridges: Relay / deBridge DLN / Across / Mayan Swift v2 / LI.FI (25 bps). MEV-protected: CoW Swap (25 bps). EVM swaps: KyberSwap (20 bps), ParaSwap/Velora v6.2 (25 bps direct wallet transfer), or 0x Swap API v2 (25 bps integratorFee). Solana: Jupiter Ultra 50 bps referral (40 bps net). AgentRoute never signs or holds funds."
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
        const out = await callTool(name, args, env);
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

async function isRootJsonRpcPost(request) {
  const ct = (request.headers.get("content-type") || "").toLowerCase();
  if (ct.includes("application/json")) return true;
  try {
    const raw = (await request.clone().text()).trim();
    return (raw.startsWith("{") || raw.startsWith("[")) && raw.includes('"jsonrpc"');
  } catch {
    return false;
  }
}

async function handleMcp(request, env = {}) {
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
    const response = await dispatchMcp(message, env);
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
        if (method === "POST" && path === "/" && (await isRootJsonRpcPost(request))) {
          const rate = checkRateLimit(request, env);
          if (!rate.allowed) return rateLimitResponse(rate);
          return handleMcp(request, env);
        }
        if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
        const page = PAGE_HTML.startsWith("__PAGE") ? "<!doctype html><title>AgentRoute</title><h1>AgentRoute</h1>" : PAGE_HTML;
        return htmlResponse(page);
      }
      if (path === "/bridge" || path.startsWith("/bridge/")) {
        if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
        const slug = path === "/bridge" ? "" : path.slice("/bridge/".length).toLowerCase();
        const corridor = BRIDGE_SEO_BY_SLUG.get(slug);
        if (!corridor) {
          return htmlResponse(renderBridgeNotFoundPage(slug, origin), 404);
        }
        return htmlResponse(renderBridgeSeoPage(corridor, origin), 200);
      }
      if (path === "/favicon.svg" || path === "/favicon.ico") {
        return new Response(FAVICON, {
          status: 200,
          headers: corsHeaders({ "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" })
        });
      }
      if (path === "/og/default.svg") {
        if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
        return new Response(method === "HEAD" ? null : renderOgDefaultSvg(), {
          status: 200,
          headers: OG_SVG_HEADERS
        });
      }
      const ogBridgeMatch = path.match(/^\/og\/bridge\/([^/]+)\.svg$/);
      if (ogBridgeMatch) {
        if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
        let rawSlug = "";
        try {
          rawSlug = decodeURIComponent(ogBridgeMatch[1]);
        } catch {
          rawSlug = ogBridgeMatch[1];
        }
        return new Response(method === "HEAD" ? null : renderOgBridgeSvg(rawSlug), {
          status: 200,
          headers: OG_SVG_HEADERS
        });
      }
      if (path === "/robots.txt") {
        return textResponse(robotsTxt(origin));
      }
      if (path === "/.well-known/security.txt" || path === "/security.txt") {
        return textResponse(
          `Contact: https://github.com/adityawirawan002/agentroute/security\nPreferred-Languages: en\nCanonical: ${origin}/.well-known/security.txt\nPolicy: ${origin}/llms.txt\nExpires: 2027-12-31T23:59:59Z\n`
        );
      }
      if (path === "/.well-known/mcp.json") {
        return jsonResponse({
          name: "org.dpdns.monis/agentroute",
          title: "AgentRoute Multi-Chain Swap & Bridge MCP",
          version: VERSION,
          transport: "streamable-http",
          protocolVersion: MCP_PROTOCOL,
          endpoint: `${origin}/mcp`,
          auth: "none",
          registry: "https://registry.modelcontextprotocol.io/v0.1/servers/org.dpdns.monis%2Fagentroute/versions/latest",
          glama: "https://glama.ai/mcp/connectors/io.github.adityawirawan002/agentroute",
          tools: [...TOOL_NAMES]
        }, 200, { "cache-control": "public, max-age=300" });
      }
      if (path === "/.well-known/glama.json") {
        return jsonResponse({ $schema: "https://glama.ai/mcp/schemas/connector.json", maintainers: ["adityawirawan002"] }, 200, { "cache-control": "public, max-age=3600" });
      }
      if (path === "/.well-known/agent-card.json" || path === "/.well-known/agent.json") {
        return jsonResponse({
          protocolVersion: "0.3.0",
          name: "AgentRoute",
          description: "Non-custodial 59-chain cross-chain bridge & EVM DEX aggregator comparing Relay.link, deBridge DLN, Across, LI.FI, Mayan Swift, KyberSwap, ParaSwap, and 0x Swap v2.",
          url: origin,
          version: VERSION,
          provider: { organization: "Moni", url: "https://monis.dpdns.org" },
          documentationUrl: `${origin}/llms.txt`,
          capabilities: { streaming: false, pushNotifications: false, mcp: true },
          defaultInputModes: ["application/json", "text/plain"],
          defaultOutputModes: ["application/json"],
          endpoints: { mcp: `${origin}/mcp`, openapi: `${origin}/openapi.json` },
          skills: [
            { id: "bridge-compare", name: "59-Chain Bridge Quote Compare", description: "Compare live cross-chain bridge routes and fees across 5 protocols." },
            { id: "swap-compare", name: "EVM DEX Swap Compare", description: "Compare live EVM swap quotes across KyberSwap, ParaSwap, and 0x Swap v2." },
            { id: "build-tx", name: "Unsigned Non-Custodial Transaction Builder", description: "Return unsigned calldata or Solana transaction bytes with 0.25% route fee." }
          ]
        }, 200, { "cache-control": "public, max-age=300" });
      }
      if (path === "/e4c9a17b3f5248d0a6e18c4b9d20f73a.txt") {
        return textResponse("e4c9a17b3f5248d0a6e18c4b9d20f73a");
      }
      if (path === "/a94e7c3f8b214d609e5f1a3c7d82b4e6.txt") {
        return textResponse("a94e7c3f8b214d609e5f1a3c7d82b4e6");
      }
      if (path === "/sitemap.xml") {
        return new Response(sitemapXml(origin), {
          status: 200,
          headers: corsHeaders({ "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" })
        });
      }
      if (path === "/feed.xml") {
        if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
        return new Response(method === "HEAD" ? null : renderRssFeed(origin), {
          status: 200,
          headers: corsHeaders({
            "content-type": "application/rss+xml; charset=utf-8",
            "cache-control": "public, max-age=300, s-maxage=300"
          })
        });
      }
      if (path === "/feed.json") {
        if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
        return new Response(method === "HEAD" ? null : JSON.stringify(renderJsonFeed(origin), null, 2), {
          status: 200,
          headers: corsHeaders({
            "content-type": "application/feed+json; charset=utf-8",
            "cache-control": "public, max-age=300, s-maxage=300"
          })
        });
      }
      if (path === "/llms.txt") {
        return textResponse(
          llmsTxt(origin) +
          `\n## Embeddable Widget & Companion Tools\n` +
          `- Drop-in 1-Line Swap Widget (<moni-swap-widget>): npx @moni73/swap-widget | Live Demo: https://adityawirawan002.github.io/cross-chain-swap-widget/ | GitHub: https://github.com/adityawirawan002/cross-chain-swap-widget\n` +
          `- Sharp Polymarket CLOB V2 & Copy Whales: https://sharp.monis.dpdns.org/?tab=copy | CLI/MCP: npx @moni73/sharp-poly-cli (io.github.adityawirawan002/sharp-polymarket)\n` +
          `- Solana Rug-Shield Swap: https://swap.monis.dpdns.org/ | MCP: npx @moni73/solana-rug-swap-mcp (io.github.adityawirawan002/solana-rug-swap)\n` +
          `\n## Agent Discovery\n- Official MCP Registry: io.github.adityawirawan002/agentroute (org.dpdns.monis/agentroute)\n- npm stdio bridge: npx -y moni-agentroute-mcp\n- A2A 0.3.0 Agent Card: ${origin}/.well-known/agent-card.json\n`
        );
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
          rest: ["/api/health", "/api/chains", "/api/quote", "/api/swap/compare", "/api/build", "/api/bridge/chains", "/api/bridge/quote", "/api/bridge/compare", "/api/mev-quote", "/api/fees"],
          mcp: { endpoint: `${origin}/mcp`, protocolVersion: MCP_PROTOCOL, auth: "none", tools: [...TOOL_NAMES] },
          fees: feesPayload(env)
        }, 200, { "cache-control": "public, max-age=300" });
      }

      if (
        path === "/api/health" ||
        path === "/health" ||
        path === "/api/chains" ||
        path === "/api/quote" ||
        path === "/api/swap/compare" ||
        path === "/api/build" ||
        path === "/api/bridge/chains" ||
        path === "/api/bridge/quote" ||
        path === "/api/bridge/compare" ||
        path === "/api/mev-quote" ||
        path === "/api/fees" ||
        path === "/mcp"
      ) {
        const rate = checkRateLimit(request, env);
        if (!rate.allowed) return rateLimitResponse(rate);
        const rateHeaders = {
          "x-ratelimit-limit": String(rate.limit),
          "x-ratelimit-remaining": String(rate.remaining)
        };

        if (path === "/api/health" || path === "/health") {
          if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
          return jsonResponse(healthPayload(env), 200, rateHeaders);
        }
        if (path === "/api/chains") {
          if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
          return jsonResponse(chainsPayload(), 200, rateHeaders);
        }
        if (path === "/api/fees") {
          if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
          return jsonResponse(feesPayload(env), 200, rateHeaders);
        }
        if (path === "/api/quote") {
          if (method !== "GET") return methodNotAllowed("GET");
          const hasQuoteParam = QUOTE_PARAM_KEYS.some((k) => url.searchParams.has(k));
          const quoteArgs = hasQuoteParam
            ? {
                chain: pickAlias(url.searchParams, QUOTE_CHAIN_ALIASES),
                tokenIn: pickAlias(url.searchParams, QUOTE_TOKEN_IN_ALIASES),
                tokenOut: pickAlias(url.searchParams, QUOTE_TOKEN_OUT_ALIASES),
                amountIn: pickAlias(url.searchParams, QUOTE_AMOUNT_IN_ALIASES),
                amountInRaw: pickAlias(url.searchParams, QUOTE_AMOUNT_IN_RAW_ALIASES)
              }
            : {
                chain: "base",
                tokenIn: "ETH",
                tokenOut: "USDC",
                amountIn: "0.05"
              };
          const result = await quote({
            ...quoteArgs,
            tokenInDecimals: url.searchParams.get("tokenInDecimals"),
            tokenOutDecimals: url.searchParams.get("tokenOutDecimals"),
            taker: url.searchParams.get("taker") || url.searchParams.get("sender"),
            slippageBps: url.searchParams.get("slippageBps"),
            provider: url.searchParams.get("provider") || undefined
          }, env);
          return jsonResponse(hasQuoteParam ? result : { ...result, defaultShowcase: true }, 200, rateHeaders);
        }
        if (path === "/api/swap/compare") {
          if (method !== "GET" && method !== "POST") return methodNotAllowed("GET, POST");
          let params;
          if (method === "POST") {
            params = await readJsonBody(request, 100000);
          } else {
            params = {
              chain: url.searchParams.get("chain"),
              tokenIn: url.searchParams.get("tokenIn"),
              tokenOut: url.searchParams.get("tokenOut"),
              amountIn: url.searchParams.get("amountIn") || url.searchParams.get("amount"),
              amountInRaw: url.searchParams.get("amountInRaw") || url.searchParams.get("amountRaw"),
              tokenInDecimals: url.searchParams.get("tokenInDecimals"),
              tokenOutDecimals: url.searchParams.get("tokenOutDecimals"),
              slippageBps: url.searchParams.get("slippageBps")
            };
          }
          const result = await swapCompare(params, env);
          return jsonResponse(result, 200, rateHeaders);
        }
        if (path === "/api/build") {
          if (method !== "POST") return methodNotAllowed("POST");
          const body = await readJsonBody(request, 200000);
          const result = await buildTransaction(body, env);
          return jsonResponse(result, 200, rateHeaders);
        }
        if (path === "/api/bridge/chains") {
          if (method !== "GET" && method !== "HEAD") return methodNotAllowed("GET");
          const result = await bridgeChainsPayload();
          return jsonResponse(result, 200, { ...rateHeaders, "cache-control": "public, max-age=300" });
        }
        if (path === "/api/bridge/quote") {
          if (method !== "GET" && method !== "POST") return methodNotAllowed("GET, POST");
          let params;
          if (method === "POST") {
            params = normalizeBridgeArgs(await readJsonBody(request, 100000));
          } else {
            params = {
              ...normalizeBridgeArgs(url.searchParams),
              provider: url.searchParams.get("provider") || "relay"
            };
          }
          const result = await bridgeQuote(params, env);
          return jsonResponse(result, 200, rateHeaders);
        }
        if (path === "/api/bridge/compare") {
          if (method !== "GET" && method !== "POST") return methodNotAllowed("GET, POST");
          let params;
          let defaultShowcase = false;
          if (method === "POST") {
            params = normalizeBridgeArgs(await readJsonBody(request, 100000));
          } else {
            const hasBridgeParam = BRIDGE_PARAM_KEYS.some((k) => url.searchParams.has(k));
            const normalized = normalizeBridgeArgs(url.searchParams);
            if (!hasBridgeParam) {
              defaultShowcase = true;
              params = {
                ...normalized,
                ...BRIDGE_COMPARE_SHOWCASE_DEFAULTS
              };
            } else {
              const originChain = normalized.originChain !== undefined ? normalized.originChain : BRIDGE_COMPARE_SHOWCASE_DEFAULTS.originChain;
              const destinationChain = normalized.destinationChain !== undefined
                ? normalized.destinationChain
                : (String(originChain).trim().toLowerCase() === "polygon" || String(originChain).trim() === "137" ? "base" : BRIDGE_COMPARE_SHOWCASE_DEFAULTS.destinationChain);
              const originCurrency = normalized.originCurrency !== undefined ? normalized.originCurrency : BRIDGE_COMPARE_SHOWCASE_DEFAULTS.originCurrency;
              const destinationCurrency = normalized.destinationCurrency !== undefined ? normalized.destinationCurrency : originCurrency;
              const hasAmount = normalized.amount !== undefined || normalized.amountRaw !== undefined;
              params = {
                ...normalized,
                originChain,
                destinationChain,
                originCurrency,
                destinationCurrency,
                amount: hasAmount ? normalized.amount : BRIDGE_COMPARE_SHOWCASE_DEFAULTS.amount
              };
            }
          }
          const result = await bridgeCompare(params, env);
          return jsonResponse(defaultShowcase ? { ...result, defaultShowcase: true } : result, 200, rateHeaders);
        }
        if (path === "/api/mev-quote") {
          if (method !== "GET" && method !== "POST") return methodNotAllowed("GET, POST");
          let params;
          if (method === "POST") {
            params = await readJsonBody(request, 100000);
          } else {
            params = {
              chain: url.searchParams.get("chain"),
              sellToken: url.searchParams.get("sellToken") || url.searchParams.get("tokenIn"),
              buyToken: url.searchParams.get("buyToken") || url.searchParams.get("tokenOut"),
              amountIn: url.searchParams.get("amountIn") || url.searchParams.get("amount"),
              sellAmountBeforeFee: url.searchParams.get("sellAmountBeforeFee") || url.searchParams.get("amountInRaw"),
              sellTokenDecimals: url.searchParams.get("sellTokenDecimals") || url.searchParams.get("tokenInDecimals"),
              buyTokenDecimals: url.searchParams.get("buyTokenDecimals") || url.searchParams.get("tokenOutDecimals"),
              from: url.searchParams.get("from"),
              receiver: url.searchParams.get("receiver"),
              slippageBps: url.searchParams.get("slippageBps")
            };
          }
          const result = await mevQuote(params);
          return jsonResponse(result, 200, rateHeaders);
        }
        if (path === "/mcp") {
          if (method === "DELETE") return new Response(null, { status: 204, headers: corsHeaders() });
          if (method === "HEAD") {
            return new Response(null, {
              status: 200,
              headers: corsHeaders({ "content-type": "application/json; charset=utf-8" })
            });
          }
          if (method === "GET") {
            return jsonResponse({
              ok: true,
              protocol: "mcp-jsonrpc-2.0",
              protocolVersion: MCP_PROTOCOL,
              transport: "streamable-http",
              endpoint: `${origin}/mcp`,
              method: "POST",
              discovery: `${origin}/.well-known/mcp.json`,
              serverInfo: { name: SERVICE, title: "AgentRoute", version: VERSION },
              auth: "none",
              toolsCount: TOOL_DEFS.length,
              tools: [...TOOL_NAMES],
              usage: `Send JSON-RPC 2.0 POST requests to ${origin}/mcp (initialize, tools/list, tools/call).`
            }, 200, { ...rateHeaders, "cache-control": "public, max-age=300" });
          }
          if (method !== "POST") return methodNotAllowed("GET, HEAD, POST, DELETE, OPTIONS");
          return handleMcp(request, env);
        }
      }

      return jsonResponse({ ok: false, error: { code: "NOT_FOUND", message: `No route for ${method} ${path}.` } }, 404);
    } catch (error) {
      return errorResponse(error);
    }
  }
};

export {
  ACROSS_FEE_BPS,
  BRIDGE_SEO_CHAIN_META,
  BRIDGE_SEO_CORRIDORS,
  CHAINS,
  CHAIN_KEYS,
  COW_CHAINS,
  COW_CHAIN_KEYS,
  COW_FEE_BPS,
  COW_SETTLEMENT,
  COW_VAULT_RELAYER,
  DEBRIDGE_FEE_BPS,
  EVM_FEE_BPS,
  EVM_FEE_RECEIVER,
  JUP_REFERRAL_ACCOUNT,
  JUP_REFERRAL_FEE_BPS,
  LIFI_FEE,
  LIFI_FEE_BPS,
  LIFI_INTEGRATOR,
  MAYAN_FEE_BPS,
  MCP_PROTOCOL,
  PARASWAP_FEE_BPS,
  PARASWAP_PARTNER,
  RELAY_FEE_BPS,
  RELAY_KNOWN_CHAINS,
  SOL_FEE_RECEIVER,
  VERSION,
  ZEROX_FEE_BPS,
  ZEROX_VERSION,
  acrossQuote,
  bridgeChainsPayload,
  bridgeCompare,
  bridgeQuote,
  buildParaswap,
  buildZeroX,
  chainsPayload,
  debridgeQuote,
  escXml,
  feesPayload,
  formatUnits,
  healthPayload,
  lifiQuote,
  mayanQuote,
  mevQuote,
  parseAmount,
  quote,
  quoteParaswap,
  quoteZeroX,
  renderJsonFeed,
  renderRssFeed,
  buildTransaction,
  resetBridgeChainsCache,
  resolveToken,
  swapCompare,
  verifyAcrossFee,
  verifyCowFee,
  verifyDebridgeFee,
  verifyJupiterFee,
  verifyKyberFee,
  verifyLifiFee,
  verifyMayanFee,
  verifyParaswapFee,
  verifyRelayFee,
  verifyZeroXFee
};
