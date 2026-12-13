import { ArrowRight, Key, LockKey } from "@phosphor-icons/react";
import Link from "next/link";
const infrastructure = [
  ["Elliptic Curve Labs", "Elliptic Curve Labs", "Cipher workspace", "/brand/orbit.svg?v=8", "/#cipher-lab"],
  ["solana", "Solana", "Network ecosystem", "/brands/solana.svg", "/about#compute-stack"],
  ["phantom", "Phantom", "Solana wallet", "/brands/phantom.svg", "/#curve-check"],
  ["solflare", "Solflare", "Solana wallet", "/brands/solflare.png", "/#curve-check"],
  ["anthropic", "Anthropic", "Alignment research", "/brands/anthropic.svg", "https://www.anthropic.com/research"],
  ["google", "Google / DeepMind", "CaMeL research", "/brands/google.svg", "https://github.com/google-research/camel-prompt-injection"],
  ["seal", "Microsoft SEAL", "Homomorphic evaluation", "/brands/microsoft.png", "https://github.com/microsoft/SEAL"],
  ["zama", "Zama", "Concrete ML research", "/brands/zama-concrete.png", "https://github.com/zama-ai/concrete-ml"],
] as const;
const experiences = [
  { title: "Lock a private note", detail: "Export an encrypted note and reopen it with your passphrase.", label: "Encrypted export", href: "/#privacy-tools", icon: LockKey },
  { title: "Generate a secret", detail: "Create a fresh random passphrase on your own device.", label: "128-bit random", href: "/#privacy-tools", icon: Key },
  { title: "Explore encryption architecture", detail: "Explore authenticated encryption, key isolation and ciphertext integrity.", label: "Architecture guide", href: "/about#compute-stack", icon: LockKey },

] as const;
export function InfrastructureStrip() {
  return <div className="hero-stack mt-7"><p className="mb-3 text-[10px] uppercase tracking-[.22em] text-[var(--faint)]">Research & technology references</p><div className="flex flex-wrap justify-center gap-2">{infrastructure.map(([id,name,,src,href]) => <Link key={id} href={href} className="network-chip"><img src={src} alt=""/>{name}</Link>)}</div></div>;
}
export function ModelsEcosystem() {
  return (
    <>
      <section
        id="infrastructure-stack"
        className="shell ecosystem-compact scroll-mt-28 border-b border-[var(--line)]"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Research & technology references</p>
            <h2 className="mt-3 text-3xl">Cryptographic foundations. Independent research.</h2>
          </div>
          <p className="max-w-md text-xs leading-6 text-[var(--muted)]">
            Referenced technologies and research organizations. Logos identify sources, not partnerships or endorsements.
          </p>
        </div>
        <div className="ecosystem-compact__grid">
          {infrastructure.map(([id, name, detail, src, href]) => (
            <a
              key={id}
              href={href}
              className="ecosystem-compact__item"
            >
              <img src={src} alt={name} />
              <span className="mt-2 text-sm font-medium">{name}</span>
              <span className="text-[10px] text-[var(--muted)]">{detail}</span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
export function Ecosystem() {
  return (<>
      <section className="shell privacy-explorer" id="private-ai" aria-labelledby="private-ai-title">
        <div className="privacy-explorer__heading">
          <div><p className="eyebrow">Explore private AI</p><h2 id="private-ai-title">Confidential state. Explicit permissions.</h2></div>
          <p>Explore authenticated encryption, bounded capabilities and reproducible security experiments.</p>
        </div>
        <div className="privacy-explorer__list">
          {experiences.map(({ title, detail, label, href, icon: Icon }) => (
            <Link key={title} href={href} className="privacy-explorer__item">
              <Icon size={21} weight="light" aria-hidden="true" />
              <span className="privacy-explorer__copy"><span className="privacy-explorer__title">{title}</span><span className="privacy-explorer__detail">{detail}</span></span>
              <span className="privacy-explorer__label">{label}</span><ArrowRight size={15} weight="light" aria-hidden="true" />
            </Link>
          ))}
        </div>
        <div className="privacy-explorer__foot"><span>Encryption runs locally. AI sessions send your prompt to your selected provider.</span><Link href="/models">Model library <ArrowRight size={12} aria-hidden="true" /></Link></div>
      </section>
    </>
  );
}



