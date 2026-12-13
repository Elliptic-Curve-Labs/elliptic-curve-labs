import { NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "node:crypto";
export const maxDuration = 60;
const input = z.object({ prompt: z.string().trim().min(1).max(2000), webSearch: z.boolean().default(false) });
// Best-effort instance-local burst protection; platform/account quotas remain authoritative.
const bursts = new Map<string, { count: number; expires: number }>();
function allowed(request: Request) {
  const now = Date.now();
  for (const [id, entry] of bursts) if (entry.expires <= now) bursts.delete(id);
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for") ?? "unknown" : "local";
  const id = createHash("sha256").update(ip).digest("hex");
  const entry = bursts.get(id) ?? { count: 0, expires: now + 60000 };
  if (entry.count >= 6 || bursts.size >= 10000) return false;
  entry.count++; bursts.set(id, entry); return true;
}
function reply(body: unknown, status = 200) { return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...(status === 429 ? { "Retry-After": "60" } : {}) } }); }
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply({ error: "Origin mismatch" }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > 12000) return reply({ error: "Question is too long." }, 413);
  try {
    const raw = await request.text();
    if (raw.length > 12000) return reply({ error: "Question is too long." }, 413);
    let body: unknown; try { body = JSON.parse(raw); } catch { return reply({ error: "Enter a valid question." }, 400); }
    const parsed = input.safeParse(body);
    if (!parsed.success) return reply({ error: "Enter a question of up to 2,000 characters." }, 400);
    const credential = process.env.AI_GATEWAY_API_KEY || (process.env.VERCEL === "1" ? request.headers.get("x-vercel-oidc-token") : null) || process.env.VERCEL_OIDC_TOKEN;
    if (!credential) return reply({ error: "AI is not connected yet. Please try again shortly." }, 503);
    if (!allowed(request)) return reply({ error: "Please wait a minute before asking again." }, 429);
    const { prompt, webSearch } = parsed.data;
    const model = webSearch ? "perplexity/sonar" : "openai/gpt-4.1-mini";
    const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST", redirect: "error", cache: "no-store",
      headers: { Authorization: `Bearer ${credential}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages: [{ role: "system", content: "You are Elliptic Curve Labs, a helpful assistant. Answer clearly and concisely. Do not invent current facts, prices or sources. For financial topics, distinguish general information from personalized advice. Cite sources when available." }, { role: "user", content: prompt }], max_tokens: 1200, stream: false }),
      signal: AbortSignal.timeout(50000),
    });
    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      const code = failure.error?.type ?? failure.error?.code;
      const reason = ["customer_verification_required", "insufficient_funds", "quota_for_entity_exceeded"].includes(code) ? code : "upstream_unavailable";
      return reply({ error: response.status === 429 ? "AI is busy. Please try again in a minute." : response.status === 402 || response.status === 403 ? "AI service capacity is temporarily unavailable. Please try again later." : "AI could not answer right now. Please retry.", reason }, response.status === 429 ? 429 : 503);
    }
    const data = await response.json();
    const message = data.choices?.[0]?.message;
    if (typeof message?.content !== "string" || !message.content.trim()) return reply({ error: "No answer was returned. Please retry." }, 502);
    const sources: {url: string; title: string}[] = [];
    function add(url: unknown, title?: unknown) {
      if (typeof url !== "string") return;
      try { const parsed = new URL(url); if (!["https:", "http:"].includes(parsed.protocol) || sources.some(s => s.url === parsed.href)) return; sources.push({ url: parsed.href, title: typeof title === "string" ? title : parsed.hostname }); } catch {}
    }
    if (Array.isArray(message.annotations)) for (const item of message.annotations) if (item?.type === "url_citation") add(item.url_citation?.url, item.url_citation?.title);
    if (Array.isArray(data.citations)) for (const url of data.citations) add(url);
    if (Array.isArray(data.search_results)) for (const item of data.search_results) add(item?.url, item?.title);
    return reply({ text: message.content, model: data.model ?? model, sources: sources.slice(0, 20) });
  } catch { return reply({ error: "The request could not finish. Please try again." }, 502); }
}
