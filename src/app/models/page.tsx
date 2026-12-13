import type { Metadata } from "next";
import { ModelsExplorer } from "@/components/models/models-explorer";

export const metadata: Metadata = {
  title: "Intelligence Library",
  description: "Browse inference models by provider, token pricing, context and availability.",
};

export default function ModelsPage() {
  return <ModelsExplorer />;
}

