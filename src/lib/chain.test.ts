// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { createConfig, http } from "wagmi";
import { connect, disconnect, getAccount, switchChain } from "wagmi/actions";
import { injected } from "wagmi/connectors";
import type { EIP1193Provider } from "viem";
import { elysiumChain } from "./chain";

function fixture({ rejectConnect = false, rejectSwitch = false, missing = false } = {}) {
  let chainId = "0x1";
  let known = !missing;
  const listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  const address = "0x1111111111111111111111111111111111111111";
  const provider = {
    on(event: string, fn: (...args: unknown[]) => void) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(fn);
    },
    removeListener(event: string, fn: (...args: unknown[]) => void) { listeners.get(event)?.delete(fn); },
    request: vi.fn(async ({ method, params }: { method: string; params?: Array<Record<string, unknown>> }) => {
      if (method === "eth_chainId") return chainId;
      if (method === "eth_requestAccounts" || method === "eth_accounts") {
        if (rejectConnect) throw Object.assign(new Error("User rejected request"), { code: 4001 });
        return [address];
      }
      if (method === "wallet_requestPermissions") return [{ parentCapability: "eth_accounts", caveats: [{ type: "restrictReturnedAccounts", value: [address] }] }];
      if (method === "wallet_revokePermissions") return null;
      if (method === "wallet_addEthereumChain") { known = true; chainId = params![0].chainId as string; listeners.get("chainChanged")?.forEach(fn => fn(chainId)); return null; }
      if (method === "wallet_switchEthereumChain") {
        if (rejectSwitch) throw Object.assign(new Error("User rejected switch"), { code: 4001 });
        if (!known) throw Object.assign(new Error("Unknown chain"), { code: 4902 });
        chainId = params![0].chainId as string;
        listeners.get("chainChanged")?.forEach(fn => fn(chainId));
        return null;
      }
      throw new Error("Unexpected wallet method: " + method);
    }),
  };
  const config = createConfig({
    chains: [elysiumChain],
    connectors: [injected({ target: { id: "test-wallet", name: "Test wallet", provider: provider as unknown as EIP1193Provider } })],
    transports: { [elysiumChain.id]: http() },
    multiInjectedProviderDiscovery: false,
    storage: null,
    ssr: true,
  });
  return { config, provider };
}

describe("Kinetiq Elysium wallet integration", () => {
  it("adds the official testnet with native HYPE and connects on that chain", async () => {
    const { config, provider } = fixture({ missing: true });
    const connection = await connect(config, { connector: config.connectors[0], chainId: elysiumChain.id });
    expect(connection.chainId).toBe(99801);
    const add = provider.request.mock.calls.find(([request]) => request.method === "wallet_addEthereumChain");
    expect(add?.[0].params?.[0]).toMatchObject({
      chainId: "0x185d9",
      nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 },
      rpcUrls: ["https://testnet-rpc.elysium.kinetiq.xyz"],
    });
    expect(getAccount(config).chainId).toBe(99801);
    await disconnect(config);
    expect(getAccount(config).isConnected).toBe(false);
    expect(provider.request.mock.calls.some(([r]) => /sendTransaction|signTypedData/.test(r.method))).toBe(false);
  });

  it("does not report connected when account access is declined", async () => {
    const { config } = fixture({ rejectConnect: true });
    await expect(connect(config, { connector: config.connectors[0], chainId: 99801 })).rejects.toThrow();
    expect(getAccount(config).isConnected).toBe(false);
  });

  it("preserves the actual chain when the user declines a network switch", async () => {
    const { config } = fixture({ rejectSwitch: true });
    await connect(config, { connector: config.connectors[0] });
    await expect(switchChain(config, { chainId: 99801 })).rejects.toThrow();
    expect(getAccount(config).chainId).toBe(1);
    await disconnect(config);
  });
});
