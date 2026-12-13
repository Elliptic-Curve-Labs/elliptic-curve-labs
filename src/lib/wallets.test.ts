import { describe, expect, it } from "vitest";
import { uniqueWalletConnectors } from "./wallets";

describe("wallet discovery", () => {
  it("prefers the discovered provider without duplicating the fallback", () => {
    const legacy = { id: "rabby", name: "Rabby" };
    const discovered = { id: "io.rabby", name: "Rabby Wallet" };
    const other = { id: "example.wallet", name: "Another wallet" };
    expect(uniqueWalletConnectors([legacy, other, discovered])).toEqual([discovered, other]);
    expect(uniqueWalletConnectors([discovered, legacy])).toEqual([discovered]);
  });
});
