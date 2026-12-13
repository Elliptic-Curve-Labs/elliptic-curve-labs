"use client";
import { useEffect, useState } from "react";
import { cipherRoundTrip } from "@/lib/cipher";
export function CipherDisplay({ text, label }: { text: string; label: string }) {
  const [result, setResult] = useState<{ source: string; cipher: string }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void cipherRoundTrip(text).then(value => { if (active) { setResult({source:text,cipher:value.ciphertext}); setFailed(false); } }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [text]);
  return <div className="nito-cipher" aria-label={label}><span>{label} · AES-256-GCM</span><code>{failed ? "Encryption unavailable. Text stays hidden." : result?.source === text ? result.cipher : "Encrypting…"}</code></div>;
}
