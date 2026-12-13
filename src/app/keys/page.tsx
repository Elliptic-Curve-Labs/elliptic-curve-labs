import Link from "next/link";
import { RecipientKeys } from '@/components/keys/recipient-keys';
import { Footer } from '@/components/layout/footer';
export const metadata={title:'Recipient Keys',description:'Create local encryption keys, share a public key card and unlock recipient-specific message capsules with Elliptic Curve Labs.'};
export default function KeysPage(){return <><main className="shell py-8 sm:py-12"><div className="mx-auto max-w-6xl"><p className="eyebrow">Recipient Keys · Local encryption</p><h1 className="mt-3 text-4xl tracking-tight sm:text-5xl">A public address<br/>for private messages.</h1><p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">Share your public key. Keep your private key. Receive encrypted messages and files without arranging a shared password. Everything is encrypted and unlocked in your browser.</p><Link href="/signatures" className="button-secondary mt-5">Sign and verify messages ↗</Link><RecipientKeys/></div></main><Footer/></>}
