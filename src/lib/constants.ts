// Kinetiq's official configuration, verified with eth_chainId on 2026-11-06.
// Mainnet settings are not yet published; HyperEVM is a different network.
export const ELYSIUM_CHAIN_ID = 99801;
export const ELYSIUM_RPC_URL =
  process.env.NEXT_PUBLIC_ELYSIUM_RPC_URL ?? "https://testnet-rpc.elysium.kinetiq.xyz";
export const ELYSIUM_EXPLORER_URL = "https://elysium.kinetiq.xyz/testnet-explorer";
export const ELYSIUM_SITE_URL = "https://elysium.kinetiq.xyz";
export const AGENT402_BASE_URL =
  process.env.AGENT402_BASE_URL ?? "https://agent402.tools";

export const REQUEST_TIMEOUT_MS = 20_000;
export const INFERENCE_TIMEOUT_MS = 75_000;
export const MAX_PROXY_REQUEST_BYTES = 32_000;
export const MAX_PROXY_RESPONSE_BYTES = 1_500_000;
