"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/brand/wordmark";
import { ModelSearch } from "@/components/search/model-search";
import { WalletButton } from "@/components/wallet/wallet-button";

const links = [
  ["Curve lab", "/curve"],
  ["Quantum", "/quantum"],
  ["Primitives", "/primitives"],
  ["Toolkit", "/toolkit"],
  ["File Vault", "/vault"],
  ["Capsules", "/capsules"],
  ["Keys", "/keys"],
  ["Signatures", "/signatures"],
  ["Research labs", "/research"],
  ["Inference", "/playground"],
  ["Connections", "/connections"],
  ["Models", "/models"],
  ["Compare", "/compare"],
  ["Architecture", "/about"],
] as const;

export function Navbar() {
  const pathname = usePathname();
  const isActive = (href: string) => href === "/models" ? pathname === href || pathname.startsWith("/model/") : pathname === href || (["/toolkit", "/primitives", "/quantum"].includes(href) && pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgb(6_9_20/0.82)] shadow-[0_12px_40px_rgb(0_4_8/0.18)] backdrop-blur-2xl">
      <div className="shell flex h-[68px] max-sm:h-[60px] items-center gap-3 xl:gap-7">
        <Wordmark />
        <nav aria-label="Primary" className="flex items-center gap-3 text-sm text-[var(--muted)] max-2xl:hidden">
          {links.map(([label, href]) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={`relative whitespace-nowrap py-5 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-[var(--accent)] after:transition-transform ${isActive(href) ? "text-[var(--text)] after:scale-x-100" : "after:scale-x-0 hover:text-[var(--text)]"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {!pathname.startsWith("/studio") ? <ModelSearch /> : null}
          <WalletButton />
        </div>
      </div>
      <nav aria-label="Mobile" className="mobile-navigation shell hidden h-10 items-center gap-5 overflow-x-auto border-t border-[var(--line)] text-xs text-[var(--muted)] max-2xl:flex">
        {links.map(([label, href]) => (
          <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={`relative flex h-full items-center whitespace-nowrap border-b ${isActive(href) ? "border-[var(--accent)] text-[var(--text)]" : "border-transparent hover:text-[var(--text)]"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}


