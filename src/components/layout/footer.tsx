import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--muted)]">
            Explore elliptic curve signatures on Solana, post-quantum cryptography and verifiable computation.
          </p>
          <Link href="/curve" className="button-secondary mt-3">Solana curve lab ↗</Link>
          

        </div>
        <div>
          <p className="mb-4 text-sm">Explore</p>
          <div className="grid gap-3 text-sm text-[var(--muted)]">
            <Link href="/models">Models</Link>
            <Link href="/compare">Compare</Link>
            <Link href="/research">Cryptographic research</Link>
            <Link href="/playground">Console</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-sm">Networks</p>
          <div className="grid gap-3 text-sm text-[var(--muted)]">
            {[
              ["Solana", "https://solana.com"],
              ["Phantom", "https://phantom.com"],
              ["Solflare", "https://solflare.com"],
            ].map(([n, u]) => (
              <a key={n} href={u} target="_blank" rel="noreferrer">
                {n} ↗
              </a>
            ))}
            <Link href="/about">Confidential AI</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-sm">Developer resources</p>
          <div className="grid gap-3 text-sm text-[var(--muted)]">
            {[
              ["Solana docs", "https://solana.com/docs", "solana.svg"],
              ["Solana AI", "https://solana.com/solutions/ai", "solana.svg"],
            ].map(([n, u, i]) => (
              <a
                className="flex items-center gap-3"
                key={n}
                href={u}
                target="_blank"
                rel="noreferrer"
              >
                <img src={`/brands/${i}`} width={24} height={24} alt="" />
                {n} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
      <section className="shell border-t border-[var(--line)] py-6" aria-labelledby="footer-research">
        <h2 id="footer-research" className="text-sm font-normal">Research sources &amp; inspiration</h2>
        <div className="mt-3 grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Anthropic · Formal Math / Lattices", "https://github.com/anthropics/formal-math/tree/main/lattices"],
            ["Google Research · CaMeL", "https://github.com/google-research/camel-prompt-injection"],
            ["Zama · Concrete ML", "https://github.com/zama-ai/concrete-ml"],
            ["EZKL · Verifiable inference", "https://github.com/zkonduit/ezkl"],
            ["Microsoft · SEAL", "https://github.com/microsoft/SEAL"],
            ["iden3 · snarkjs", "https://github.com/iden3/snarkjs"],
          ].map(([name, href]) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-between gap-3 border-b border-[var(--line)] py-2 text-xs text-[var(--muted)] hover:text-[var(--accent)]">
              <span>{name}</span><span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
        <p className="mt-3 text-xs leading-6 text-[var(--faint)]">Independent research references and open-source foundations. Inclusion does not imply affiliation or endorsement. <Link href="/research" className="text-[var(--muted)] hover:text-[var(--accent)]">Explore methodology and attribution ↗</Link></p>
      </section>
      <div className="shell flex flex-wrap justify-between gap-3 border-t border-[var(--line)] py-5 text-xs text-[var(--faint)]">
        <span>© {new Date().getFullYear()} Elliptic Curve Labs</span>
        <a href="https://x.com/ellipticlabssol" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--accent)]" aria-label="Follow @ellipticlabssol on X (opens in a new tab)"><span aria-hidden="true">𝕏</span> @ellipticlabssol <span aria-hidden="true">↗</span></a>
        <span>Ed25519 · Solana · Post-quantum research</span>
      </div>
    </footer>
  );
}

