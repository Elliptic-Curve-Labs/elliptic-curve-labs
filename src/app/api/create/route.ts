import { NextResponse } from "next/server";
import { z } from "zod";
export const maxDuration = 60;
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return NextResponse.json({ error: "Origin mismatch" }, { status: 403 });
  try {
    const raw = await request.text();
    if (raw.length > 30000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const parsed = z
      .object({
        mode: z.enum(["image", "voice"]),
        prompt: z.string().min(1).max(4000),
        apiKey: z.string().min(10).max(512),
      })
      .safeParse(JSON.parse(raw));
    if (!parsed.success)
      return NextResponse.json(
        { error: "Enter your prompt and OpenAI API key." },
        { status: 400 },
      );
    const { mode, prompt, apiKey } = parsed.data;
    if(apiKey.startsWith("z_sk_")) return NextResponse.json({error:"Use your provider key in the Text workspace. Image and voice require an OpenAI key."},{status:400});
    const response = await fetch(
      `https://api.openai.com/v1/${mode === "image" ? "images/generations" : "audio/speech"}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          mode === "image"
            ? {
                model: "gpt-image-1",
                prompt,
                n: 1,
                size: "1024x1024",
                quality: "low",
              }
            : {
                model: "tts-1",
                input: prompt,
                voice: "alloy",
                response_format: "mp3",
              },
        ),
        signal: AbortSignal.timeout(55000),
      },
    );
    if (!response.ok)
      return NextResponse.json(
        {
          error:
            response.status === 401
              ? "The provider rejected this API key."
              : "The provider could not generate this output. Check your account credits and model access.",
        },
        { status: response.status === 401 ? 401 : 502 },
      );
    if (mode === "voice")
      return new Response(await response.arrayBuffer(), {
        headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
      });
    const data = await response.json();
    if (!data.data?.[0]?.b64_json) throw new Error("No output");
    return NextResponse.json(
      { image: data.data[0].b64_json },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Generation did not complete. Please retry." },
      { status: 502 },
    );
  }
}

