import { CipherWidget } from "@/components/home/cipher-widget";
import { Footer } from "@/components/layout/footer";
export const metadata = { title: "Ask Elliptic Curve Labs", description: "Ask AI, search the web, and keep drafts encrypted in your browser." };
export default function AskPage() { return <><main className="shell py-10"><div className="mx-auto max-w-[1040px]"><CipherWidget /></div></main><Footer /></>; }
