import { describe, expect, it } from "vitest";
import { validWalletIcon, walletBrandPath } from "./wallet-brand-icon";

describe("walletBrandPath", () => {
  it.each([
    ["Coinbase Wallet", "coinbaseWallet", "/brands/coinbase-wallet.svg"],
    ["Phantom", "injected", "/brands/phantom.svg"],
    ["MetaMask", "injected", "/brands/metamask.svg"],
    ["WalletConnect", "walletConnect", "/brands/walletconnect.svg"],
  ])("maps %s to its wallet mark", (name, type, expected) => {
    expect(walletBrandPath(name, type)).toBe(expected);
  });

  it("uses the neutral wallet fallback for an unrecognized connector", () => {
    expect(walletBrandPath("Browser wallet", "injected")).toBeNull();
  });
});

describe("validWalletIcon", () => {
  it.each([
    "data:image/svg+xml;base64,PHN2Zy8+",
    "blob:https://example.com/connector-icon",
    "https://wallet.example/icon.svg",
  ])("allows a browser-safe connector icon source", icon => {
    expect(validWalletIcon(icon)).toBe(icon);
  });

  it.each(["javascript:alert(1)", "http://wallet.example/icon.svg", "chrome-extension://wallet/icon.svg"])(
    "rejects unsupported connector icon sources",
    icon => {
      expect(validWalletIcon(icon)).toBeNull();
    },
  );
});
