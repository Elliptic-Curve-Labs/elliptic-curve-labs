import { NextResponse } from "next/server";
import { z } from "zod";
import { routeModels } from "@/lib/router";
import { getCatalog } from "@/lib/server/catalog";

export const runtime = "nodejs";

const requestSchema = z.object({
  prompt: z.string().max(8_000).default(""),
  task: z.enum(["auto", "coding", "reasoning", "research", "vision", "chat"]).default("auto"),
  budgetUsdg: z.number().positive().max(100).nullable().default(null),
  mode: z.enum(["auto", "cheapest", "fastest", "best", "balanced"]).default("auto"),
  requiredContext: z.number().int().positive().nullable().default(null),
  requiredCapabilities: z.array(z.string().min(1)).max(10).default([]),
});

export async function POST(request: Request) {
  try {
    const body = requestSchema.parse(await request.json());
    const report = await getCatalog();
    return NextResponse.json(routeModels(report.models, body));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid route request" },
      { status: 400 },
    );
  }
}
