import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/server/catalog";

export const runtime = "nodejs";

export async function GET() {
  const report = await getCatalog();
  const available = report.models.filter(model => model.uptimeState === "available").length;
  return NextResponse.json({
    status: available > 0 ? "available" : "degraded",
    availableResources: available,
    totalResources: report.models.length,
    sources: report.sources,
    checkedAt: new Date().toISOString(),
  });
}
