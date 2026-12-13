import { NextResponse } from "next/server";
import { z } from "zod";
export const maxDuration = 60;
const schema = z.object({
  provider: z.enum(["openrouter", "nito"]).default("openrouter"),
  model: z.string().min(1).max(200),
  prompt: z.string().min(1).max(24000),
  apiKey: z.string().min(10).max(512),
  webSearch: z.boolean().default(false),
});
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return NextResponse.json({ error: "Origin mismatch" }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 40000)
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  try {
    const raw = await request.text();
    if (raw.length > 40000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            "Choose a model, enter a prompt and provide the selected Provider API key.",
        },
        { status: 400 },
      );
    const { model, prompt, apiKey, provider, webSearch } = parsed.data;
    if (webSearch && provider !== "openrouter") return NextResponse.json({ error: "Web search requires OpenRouter." }, { status: 400 });
    if (provider === "nito" && (!apiKey.startsWith("z_sk_") || !model.endsWith(":confidential"))) return NextResponse.json({error:"Choose a provider confidential model and a provider API key."},{status:400});
    if (provider !== "nito" && apiKey.startsWith("z_sk_")) return NextResponse.json({error:"Use the confidential console with this key."},{status:400});
    const upstream = await fetch(
      provider === "nito" ? "https://app.trynito.ai/v1/chat/completions" : "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "Elliptic Curve Labs",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 2048,
          stream: false,
          ...(webSearch ? { plugins: [{ id: "web", engine: "exa", max_results: 5 }] } : {}),
        }),
        signal: AbortSignal.timeout(55000),
      },
    );
    if (!upstream.ok)
      return NextResponse.json(
        {
          error:
            upstream.status === 401
              ? "The provider rejected this API key."
              : upstream.status === 402
                ? "Your selected provider account needs credits."
                : upstream.status === 429
                  ? "Provider rate limit reached. Try again shortly."
                  : "This model could not complete the request. Try another model.",
        },
        {
          status:
            upstream.status >= 400 && upstream.status < 500
              ? upstream.status
              : 502,
        },
      );
    const data = await upstream.json();
    const output = data.choices?.[0]?.message?.content;
    if (typeof output !== "string")
      return NextResponse.json(
        { error: "The provider returned no text output." },
        { status: 502 },
      );
    return NextResponse.json(
      { text: output, model: data.model, usage: data.usage, sources: (Array.isArray(data.choices?.[0]?.message?.annotations) ? data.choices[0].message.annotations : []).flatMap((annotation: { type?: string; url_citation?: { url?: string; title?: string } }) => {
        const citation = annotation.url_citation;
        if (annotation.type !== "url_citation" || typeof citation?.url !== "string") return [];
        try { const url = new URL(citation.url); return url.protocol === "https:" || url.protocol === "http:" ? [{ url: url.href, title: typeof citation.title === "string" ? citation.title : url.hostname }] : []; } catch { return []; }
      }).slice(0, 20) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to complete inference. Check your inputs or retry." },
      { status: 502 },
    );
  }
}

