"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadDraft, saveDraft } from "@/lib/private-drafts";

export function usePrivateDraft(id: string, initial = "") {
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<"loading" | "ready" | "saving" | "saved" | "error">("loading");
  const [preview, setPreview] = useState("");
  const revision = useRef(0);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const current = revision.current;
    let active = true;
    void loadDraft(id).then(draft => {
      if (!active || current !== revision.current) return;
      if (draft && !initial) { setValue(draft.text); setPreview(draft.preview); setStatus("saved"); }
      else setStatus("ready");
    }).catch(() => { if (active && current === revision.current) setStatus("error"); });
    return () => { active = false; mounted.current = false; };
  }, [id, initial]);
  const update = useCallback((text: string) => {
    const current = ++revision.current;
    setValue(text); setStatus("saving"); setPreview("");
    void saveDraft(id, text).then(ciphertext => {
      if (!mounted.current || current !== revision.current) return;
      setPreview(ciphertext); setStatus(text ? "saved" : "ready");
    }).catch(() => { if (mounted.current && current === revision.current) setStatus("error"); });
  }, [id]);
  return { value, update, status, preview, clear: () => update("") };
}
