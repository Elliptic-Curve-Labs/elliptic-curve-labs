import { defineChain } from "viem";
import {
  ELYSIUM_CHAIN_ID,
  ELYSIUM_EXPLORER_URL,
  ELYSIUM_RPC_URL,
} from "@/lib/constants";

export const elysiumChain = defineChain({
  id: ELYSIUM_CHAIN_ID,
  name: "Elysium Testnet",
  testnet: true,
  nativeCurrency: {
    name: "HYPE",
    symbol: "HYPE",
    decimals: 18,
  },
  rpcUrls: {
    default: { http: [ELYSIUM_RPC_URL] },
  },
  blockExplorers: {
    default: {
      name: "Elysium Explorer",
      url: ELYSIUM_EXPLORER_URL,
    },
  },
});
