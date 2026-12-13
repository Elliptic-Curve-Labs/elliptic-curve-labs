import { ResearchExplorer } from "@/components/research/console";
import Link from "next/link";
import { CipherWidget } from "@/components/home/cipher-widget";
import { Footer } from "@/components/layout/footer";
export const metadata = {
  title: "Encryption Architecture",
  description: "Explore homomorphic encryption, authenticated ciphertext and isolated encryption keys with Elliptic Curve Labs.",
};
export default function About() {
  return <><main>
    <section className="page-hero border-b border-[var(--line)]"><div className="shell py-16">
      <p className="eyebrow">Encryption, explained</p>
      <h1 className="mt-5 max-w-4xl text-5xl sm:text-7xl">Outside the model.<br/><span className="text-[var(--accent)]">Enforced by cryptography.</span></h1>
      <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)]">Inspect the separation between learned alignment, execution permissions, homomorphic encryption and proof verification.</p>
      <Link href="#cipher-lab" className="button-primary mt-7">Enter the cipher lab</Link>
    </div></section>
    <div className="shell py-12"><ResearchExplorer/></div><section id="compute-stack" className="shell scroll-mt-28 grid gap-5 py-12 md:grid-cols-3">{[
      ["01", "Authenticated encryption", "AES-256-GCM protects message confidentiality and detects changes to encrypted payloads.", "Ciphertext integrity"],
      ["02", "Encrypted inference", "Encryption transforms readable messages into ciphertext, recoverable with the correct key.", "Message protection"],
      ["03", "Isolated encryption keys", "Session-bound keys separate agent memory and can be revoked to prevent further access.", "Key isolation"],
    ].map(([number,title,copy,label]) => <article key={number} className="glass-panel rounded-lg p-7"><span className="data text-sm text-[var(--accent)]">{number}</span><h2 className="mt-6 text-2xl">{title}</h2><p className="mt-4 text-sm leading-7 text-[var(--muted)]">{copy}</p><p className="mt-6 text-xs text-[var(--accent)]">{label}</p></article>)}</section>
    <section className="shell grid gap-12 border-t border-[var(--line)] py-12 md:grid-cols-2">
      <div><p className="eyebrow">This workspace</p><h2 className="mt-4 text-3xl">Inspect, encrypt, verify.</h2><p className="mt-5 text-sm leading-7 text-[var(--muted)]">Use the cipher lab for browser AES-256-GCM encryption. Connect a provider key for confidential text in Console or Studio. OpenRouter text and OpenAI image/voice remain separate provider options.</p><Link href="/playground" className="button-secondary mt-5">Open inference workspace</Link></div>
      <div><p className="eyebrow">Solana ecosystem</p><h2 className="mt-4 text-3xl">Connected to your next build.</h2><p className="mt-5 text-sm leading-7 text-[var(--muted)]">Connect Phantom, Solflare, or Backpack. Explore Solana’s AI tooling and discover how encrypted state and cryptographic verification fit into agent and application design.</p><Link href="/models" className="button-secondary mt-5">Explore models</Link></div>
    </section>
  <div className="shell max-w-5xl py-10"><CipherWidget/></div></main><Footer/></>;
}
