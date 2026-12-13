import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/server/catalog";

export const runtime = "nodejs";

export async function GET() {
  const report = await getCatalog();
  return NextResponse.json({ providers: report.sources });
}
