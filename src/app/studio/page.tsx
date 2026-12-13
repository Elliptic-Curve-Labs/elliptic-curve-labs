import { Studio } from "@/components/studio/studio";
export const metadata = {
  title: "Private Compute Studio",
  description: "Generate images and voice with your API key, or explore text and video tools. Review provider usage before generating.",
  alternates: { canonical: "/studio" },
};
export default function StudioPage() { return <Studio />; }

