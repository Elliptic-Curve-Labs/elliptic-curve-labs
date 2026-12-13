"use client";
import { LockKey } from "@phosphor-icons/react";
import type { usePrivateDraft } from "@/hooks/use-private-draft";

export function PrivateDraft({ draft }: { draft: ReturnType<typeof usePrivateDraft> }) {
  const labels = { loading: "Opening private draft…", ready: "Encrypted drafts on this device", saving: "Encrypting…", saved: "Draft encrypted on this device", error: "Draft not saved · private storage unavailable" };
  return <div className="private-draft">
    <div className="private-draft__row"><details>
      <summary><LockKey size={12} aria-hidden="true" /><span role="status">{labels[draft.status]}</span></summary>
      <p>AES-256-GCM encrypts saved drafts in this browser. The key stays on this device. Anyone with access to this browser, including site scripts, may access drafts. Submitted prompts are sent as readable text to the selected provider over HTTPS. API keys are never saved.</p>
    </details>{draft.value ? <button type="button" onClick={draft.clear}>Clear draft</button> : null}</div>
    {draft.value && draft.status !== "error" ? <div className="private-draft__cipher" aria-hidden="true"><span>{draft.status === "saved" ? "AES-GCM" : "ENCODING"}</span><code className={draft.status === "saving" ? "is-encoding" : ""}>{draft.preview || "•••• •••• •••• •••• •••• ••••"}</code></div> : null}
  </div>;
}
