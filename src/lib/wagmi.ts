"use client";

import { createConfig, http } from "wagmi";
import { coinbaseWallet, injected } from "wagmi/connectors";
import { elysiumChain } from "@/lib/chain";
import { ELYSIUM_RPC_URL } from "@/lib/constants";

export const wagmiConfig = createConfig({
  chains: [elysiumChain],
  connectors: [
    injected({ target: "metaMask", shimDisconnect: true }),
    injected({ target: { id: "rabby", name: "Rabby", provider: "isRabby" }, shimDisconnect: true }),
    injected({ target: "phantom", shimDisconnect: true }),
    coinbaseWallet({ appName: "Elysiumapi", preference: { options: "eoaOnly" } }),
    injected({ target: { id: "trust", name: "Trust Wallet", provider: "isTrust" }, shimDisconnect: true }),
    injected({ target: { id: "okxWallet", name: "OKX Wallet", provider: "isOkxWallet" }, shimDisconnect: true }),
    injected({ target: { id: "rainbow", name: "Rainbow", provider: "isRainbow" }, shimDisconnect: true }),
    injected({ target: { id: "backpack", name: "Backpack", provider: "isBackpack" }, shimDisconnect: true }),
    injected({ shimDisconnect: true }),
  ],
  transports: {
    [elysiumChain.id]: http(ELYSIUM_RPC_URL),
  },
  ssr: true,
});

