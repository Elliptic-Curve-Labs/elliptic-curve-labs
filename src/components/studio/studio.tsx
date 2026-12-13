"use client";
import { NitoSession } from "@/components/nito/session";
import { usePrivateDraft } from "@/hooks/use-private-draft";
import { PrivateDraft } from "@/components/privacy/private-draft";
import { useEffect, useRef, useState } from "react";
import {
  ImageSquare,
  Waveform,
  TextT,
  ArrowRight,
  DownloadSimple,
  SpinnerGap,
} from "@phosphor-icons/react";
import Link from "next/link";
const modes = [
  ["image", "Image", ImageSquare],
  ["voice", "Voice", Waveform],
  ["text", "Text", TextT],
] as const;
export function Studio() {
  const [mode, setMode] = useState("text");
  const privateDraft = usePrivateDraft("studio", "");
  const { value: prompt, update: setPrompt } = privateDraft;
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(false);
  const [error, setError] = useState("");
  const [output, setOutput] = useState<{ url: string; kind: string } | null>(
    null,
  );
  const flight = useRef(false);
  const objectUrl = useRef("");
  useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    [],
  );
  async function generate() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setReview(false);
    setError("");
    try {
      const r = await fetch("/api/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, prompt, apiKey: key }),
      });
      if (!r.ok) throw new Error((await r.json()).error);
      const blob =
        mode === "voice"
          ? await r.blob()
          : await fetch(`data:image/png;base64,${(await r.json()).image}`).then(
              (r) => r.blob(),
            );
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(blob);
      setOutput({ url: objectUrl.current, kind: mode });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  return (
    <main className="shell py-8">
      <div className="mb-6">
        <p className="eyebrow">Private compute studio</p>
        <h1 className="mt-3 text-4xl sm:text-6xl">Private thoughts. Powerful outputs.</h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)]">
          Connect inference provider for confidential text inference. Keep drafts encrypted on this device, then choose text, image, or voice for your next creation.
        </p>
      </div>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(280px,340px)_minmax(0,1fr)]">
        <section className="glass-panel rounded-xl p-6">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1">
            {modes.map(([id, label, Icon]) => (
              <button
                disabled={busy}
                key={id}
                onClick={() => {
                  setMode(id);
                  setReview(false);
                }}
                className={`flex flex-col items-center gap-2 rounded-lg px-1 py-3 text-xs ${mode === id ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "text-[var(--muted)]"}`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>
          <h2 className="mt-7 text-xl">
            {mode === "image"
              ? "Imagine in detail."
              : mode === "voice"
                ? "Give your words a voice."
                : mode === "text"
                  ? "Intelligence, in writing."
                  : "Motion starts with an idea."}
          </h2>
          {mode === "text" ? (
            <p className="mt-5 text-sm leading-7 text-[var(--muted)]">Confidential text · session-only API key · encrypted local drafts. Connect and run in the workspace alongside.</p>
          ) : (
            <>
              <label className="mt-6 block text-xs">
                {mode === "voice" ? "Voice script" : "Image prompt"}
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  maxLength={4000}
                  rows={6}
                  className="control mt-2 w-full p-3 text-sm leading-6"
                  placeholder={
                    mode === "voice"
                      ? "Write something to say…"
                      : "Describe the image you want to create…"
                  }
                />
              </label>
              <PrivateDraft draft={privateDraft} />
              <label className="mt-4 block text-xs">
                OpenAI API key
                <input
                  type="password"
                  autoComplete="off"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  className="control mt-2 w-full px-3"
                  placeholder="sk-…"
                />
              </label>
              <p className="mt-2 text-[11px] leading-5 text-[var(--faint)]">
                Never saved. Image prompt goes to OpenAI for generation.
              </p>
              <button
                disabled={busy || !prompt.trim() || !key.trim()}
                onClick={() => setReview(true)}
                className="button-primary mt-5 w-full"
              >
                {busy ? <SpinnerGap className="animate-spin" /> : null}
                {busy ? "Creating…" : "Review request"}
              </button>
            </>
          )}
        </section>
        <section className="glass-panel flex min-h-[420px] min-w-0 flex-col rounded-xl p-6 sm:p-8">
          <p className="eyebrow">Preview</p>
          {mode === "text" ? <NitoSession/> : review ? (
            <div className="modal-glass my-auto rounded-lg p-6">
              <h2 className="text-2xl">Review usage</h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                Generate with{" "}
                {mode === "image"
                  ? "gpt-image-1, low quality, 1024 × 1024"
                  : "tts-1, Alloy voice"}
                . OpenAI bills your API account at its current rates.
              </p>
              <a
                href="https://openai.com/api/pricing/"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm text-[var(--accent)]"
              >
                View provider pricing ↗
              </a>
              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setReview(false)}
                  className="button-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => void generate()}
                  className="button-primary"
                >
                  Confirm & generate
                </button>
              </div>
            </div>
          ) : output ? (
            <div className="my-auto py-6">
              {output.kind === "image" ? (
                <img
                  src={output.url}
                  alt="Your generated image"
                  className="mx-auto max-h-[560px] rounded-xl"
                />
              ) : (
                <audio src={output.url} controls className="w-full" />
              )}
              <a
                href={output.url}
                download={`Elliptic-Curve-Labs-${output.kind}.${output.kind === "image" ? "png" : "mp3"}`}
                className="button-secondary mt-6"
              >
                <DownloadSimple />
                Download creation
              </a>
            </div>
          ) : (
            <div className="my-auto py-14 text-center">
              <ImageSquare
                size={48}
                weight="thin"
                className="mx-auto text-[var(--accent)]"
              />
              <h2 className="mt-6 text-2xl">A space for your next creation.</h2>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[var(--muted)]">
                Choose a medium, describe your idea, and review the request.
              </p>
            </div>
          )}
          {error ? (
            <p role="alert" className="mt-4 text-sm text-[var(--danger)]">
              {error}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}


