// @vitest-environment jsdom
import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { WalletButton } from "./wallet-button";
afterEach(() => { cleanup(); delete (window as unknown as {phantom?: unknown}).phantom; });
it("connects a Solana account and disconnects without requesting transactions", async () => {
 const address = "So11111111111111111111111111111111111111112";
 const provider = {connect: vi.fn().mockResolvedValue({publicKey: {toString: () => address}}), disconnect: vi.fn().mockResolvedValue(undefined), on: vi.fn(), removeListener: vi.fn()};
 Object.assign(window, {phantom: {solana: provider}});
 render(<WalletButton/>);
 fireEvent.click(screen.getByLabelText("Connect Solana wallet"));
 fireEvent.click(screen.getByRole("button", {name: "Phantom"}));
 await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
 fireEvent.click(screen.getByLabelText("Connect Solana wallet"));
 expect(screen.getByText(address)).toBeTruthy();
 fireEvent.click(screen.getByRole("button", {name: "Disconnect"}));
 await waitFor(() => expect(provider.disconnect).toHaveBeenCalledOnce());
});
it("keeps rejected connections disconnected and reports the wallet error", async () => {
 Object.assign(window, {phantom: {solana: {connect: vi.fn().mockRejectedValue(new Error("Request rejected"))}}});
 render(<WalletButton/>);fireEvent.click(screen.getByLabelText("Connect Solana wallet"));fireEvent.click(screen.getByRole("button", {name: "Phantom"}));
 await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Request rejected"));
 expect(screen.queryByText("View Solana account ↗")).toBeNull();
});
