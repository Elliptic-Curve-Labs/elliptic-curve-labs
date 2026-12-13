// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { loadDraft, saveDraft } from "@/lib/private-drafts";
import { usePrivateDraft } from "./use-private-draft";
vi.mock("@/lib/private-drafts", () => ({ loadDraft: vi.fn(), saveDraft: vi.fn() }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

it("does not overwrite typing with a late restored draft", async () => {
  let restore!: (value: { text: string; preview: string }) => void;
  vi.mocked(loadDraft).mockReturnValue(new Promise(resolve => { restore = resolve; }));
  vi.mocked(saveDraft).mockResolvedValue("ciphertext");
  const { result } = renderHook(() => usePrivateDraft("studio"));
  act(() => result.current.update("new input"));
  await act(async () => restore({ text: "old input", preview: "old" }));
  expect(result.current.value).toBe("new input");
  await waitFor(() => expect(result.current.status).toBe("saved"));
});

it("reports storage failures without claiming the text is saved", async () => {
  vi.mocked(loadDraft).mockResolvedValue(null);
  vi.mocked(saveDraft).mockRejectedValue(new Error("Storage denied"));
  const { result } = renderHook(() => usePrivateDraft("studio"));
  await waitFor(() => expect(result.current.status).toBe("ready"));
  act(() => result.current.update("still editable"));
  await waitFor(() => expect(result.current.status).toBe("error"));
  expect(result.current.value).toBe("still editable");
  expect(result.current.preview).toBe("");
});

it("ignores an older save result after clearing", async () => {
  let first!: (value: string) => void;
  vi.mocked(loadDraft).mockResolvedValue(null);
  vi.mocked(saveDraft).mockReturnValueOnce(new Promise(resolve => { first = resolve; })).mockResolvedValueOnce("");
  const { result } = renderHook(() => usePrivateDraft("studio"));
  await waitFor(() => expect(result.current.status).toBe("ready"));
  act(() => result.current.update("remove me"));
  act(() => result.current.clear());
  await waitFor(() => expect(result.current.status).toBe("ready"));
  await act(async () => first("old ciphertext"));
  expect(result.current.value).toBe("");
  expect(result.current.preview).toBe("");
});
