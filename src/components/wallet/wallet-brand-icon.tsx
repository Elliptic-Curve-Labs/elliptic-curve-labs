import Image from "next/image";
import { Wallet } from "@phosphor-icons/react";

export function walletBrandPath(name: string, type: string): string | null {
  const identity = `${name} ${type}`.toLowerCase();
  if (identity.includes("phantom")) return "/brands/phantom.svg";
  if (identity.includes("metamask")) return "/brands/metamask.svg";
  if (identity.includes("coinbase")) return "/brands/coinbase-wallet.svg";
  if (identity.includes("rabby")) return "/brands/rabby-wallet.svg";
  if (identity.includes("trust")) return "/brands/trust-wallet.svg";
  if (identity.includes("okx")) return "/brands/okx-wallet.svg";
  if (identity.includes("rainbow")) return "/brands/rainbow-wallet.svg";
  if (identity.includes("backpack")) return "/brands/backpack.ico";
  if (identity.includes("walletconnect")) return "/brands/walletconnect.svg";
  return null;
}

export function validWalletIcon(icon?: string): string | null {
  if (!icon) return null;
  if (icon.startsWith("data:image/") || icon.startsWith("blob:") || icon.startsWith("https://")) return icon;
  return null;
}

export function WalletBrandIcon({ name, type, icon }: { name: string; type: string; icon?: string }) {
  const localBrand = walletBrandPath(name, type);
  const connectorIcon = localBrand ? null : validWalletIcon(icon);

  return (
    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--background)]">
      {localBrand ? (
        <Image src={localBrand} alt="" width={28} height={28} className="max-h-7 max-w-7 object-contain" unoptimized />
      ) : connectorIcon ? (
        // Runtime wallet icons can be data, blob, or remote URLs and cannot use Next Image's static host allowlist.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={connectorIcon} alt="" width={28} height={28} className="max-h-7 max-w-7 object-contain" referrerPolicy="no-referrer" />
      ) : (
        <Wallet size={22} weight="duotone" className="text-[var(--accent)]" />
      )}
    </span>
  );
}
