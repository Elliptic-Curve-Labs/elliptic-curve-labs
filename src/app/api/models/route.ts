import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/server/catalog";

export const runtime = "nodejs";

export async function GET() {
  const report = await getCatalog();
  return NextResponse.json(report, {
    headers: {
      "cache-control": "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
