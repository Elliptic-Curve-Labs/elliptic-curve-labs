export const walletOptions = [
  { id: "metaMask", name: "MetaMask", rdns: "io.metamask", download: "https://metamask.io/download/" },
  { id: "rabby", name: "Rabby", rdns: "io.rabby", download: "https://rabby.io/" },
  { id: "phantom", name: "Phantom", rdns: "app.phantom", download: "https://phantom.com/download" },
  { id: "coinbaseWalletSDK", name: "Coinbase Wallet", rdns: "com.coinbase.wallet", download: "https://www.coinbase.com/wallet/downloads" },
  { id: "trust", name: "Trust Wallet", rdns: "com.trustwallet.app", download: "https://trustwallet.com/download" },
  { id: "okxWallet", name: "OKX Wallet", rdns: "com.okex.wallet", download: "https://web3.okx.com/download" },
  { id: "rainbow", name: "Rainbow", rdns: "me.rainbow", download: "https://rainbow.me/download" },
  { id: "backpack", name: "Backpack", rdns: "app.backpack", download: "https://backpack.app/download" },
] as const;

export function walletOptionFor(connector: { id: string; name: string }) {
  return walletOptions.find(wallet => wallet.id === connector.id || wallet.rdns === connector.id || wallet.name.toLowerCase() === connector.name.toLowerCase());
}

// Prefer an EIP-6963 provider over its legacy injected fallback; show each wallet once.
export function uniqueWalletConnectors<T extends { id: string; name: string }>(connectors: readonly T[]): T[] {
  const result = new Map<string, T>();
  for (const connector of connectors) {
    const wallet = walletOptionFor(connector);
    const key = wallet?.id ?? connector.id;
    if (!result.has(key) || connector.id === wallet?.rdns) result.set(key, connector);
  }
  return [...result.values()];
}
