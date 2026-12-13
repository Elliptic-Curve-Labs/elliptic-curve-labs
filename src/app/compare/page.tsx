import { CompareClient } from "@/components/compare/compare-client";
import { Footer } from "@/components/layout/footer";

export const metadata = { title: "Model Perspectives", description: "Evaluate inference models side by side by pricing, context and capabilities." };

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ models?: string }> }) {
  const { models } = await searchParams;
  return <><main><CompareClient initial={models?.split(",").filter(Boolean) ?? []} /></main><Footer /></>;
}

