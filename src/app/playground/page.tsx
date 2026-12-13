import { Footer } from "@/components/layout/footer";
import { PlaygroundClient } from "@/components/playground/playground-client";

export const metadata = { title: "Private Playground", description: "Compose with prompt recipes, import text, choose response formats, compare runs, and export encrypted sessions in the Elliptic Curve Labs playground." };

export default async function PlaygroundPage({ searchParams }: { searchParams: Promise<{ model?: string }> }) {
  const { model } = await searchParams;
  return <><main><PlaygroundClient initialSlug={model} /></main><Footer /></>;
}



