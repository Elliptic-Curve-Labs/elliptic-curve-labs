// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CipherWidget } from "./cipher-widget";
vi.mock("@/hooks/use-private-draft", () => ({ usePrivateDraft: () => ({ value:"private research input", update:vi.fn(), clear:vi.fn(), status:"idle" }) }));
vi.mock("@/components/privacy/private-draft", () => ({ PrivateDraft: () => null }));
vi.mock("@/lib/cipher", () => ({ cipherRoundTrip:vi.fn(async (text:string) => ({ciphertext:"encrypted-payload",decoded:text})) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it("keeps the local encryption action independent of provider requests", async () => {
 const fetcher=vi.fn(); vi.stubGlobal("fetch",fetcher);
 render(<CipherWidget/>);
 fireEvent.click(screen.getByText("Encrypt & verify"));
 await waitFor(()=>expect(screen.getByText("encrypted-payload")).toBeTruthy());
 expect(screen.getByText("Recovered input")).toBeTruthy();
 expect(fetcher).not.toHaveBeenCalled();
});
it("screen shield conceals the local plaintext recovery panel", () => {
 render(<CipherWidget/>);
 fireEvent.click(screen.getByRole("button",{name:"Screen shield off"}));
 expect(screen.queryByText("Test local encryption")).toBeNull();
 fireEvent.click(screen.getByRole("button",{name:"Screen shield on"}));
 expect(screen.getByText("Test local encryption")).toBeTruthy();
});
