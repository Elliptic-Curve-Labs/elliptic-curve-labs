import Link from 'next/link';
import {notFound} from 'next/navigation';
import {CommitmentStudio} from '@/components/primitives/commitment-studio';
import {MerkleBuilder} from '@/components/primitives/merkle-builder';
import {EntropyForge} from '@/components/primitives/entropy-forge';
import {Footer} from '@/components/layout/footer';
const content={commitments:['Commitment Studio','Commit now. Reveal when ready.','Create a salted cryptographic commitment to a message. Share its digest now and reveal the matching text later.'],merkle:['Merkle Proof Builder','One root. Proof for every file.','Bind a collection of files to a single digest. Verify one file’s inclusion without sending the entire collection.'],entropy:['Entropy Forge','Fresh secrets. Generated here.','Generate random passwords, key bytes and tokens on your device. Choose the format, inspect the theoretical entropy and copy only when ready.']} as const;
type Kind=keyof typeof content;
export function generateStaticParams(){return Object.keys(content).map(tool=>({tool}));}
export async function generateMetadata({params}:{params:Promise<{tool:string}>}){const {tool}=await params;return{title:Object.hasOwn(content,tool)?content[tool as Kind][0]:'Cryptographic Primitives'};}
export default async function PrimitivePage({params}:{params:Promise<{tool:string}>}){const {tool}=await params;if(!Object.hasOwn(content,tool))notFound();const [name,title,description]=content[tool as Kind];return <><main className="shell py-8 sm:py-12"><div className="mx-auto max-w-6xl"><p className="eyebrow">Elliptic Curve Labs Primitives · {name}</p><h1 className="mt-3 max-w-4xl text-4xl tracking-tight sm:text-5xl">{title}</h1><p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">{description}</p><nav className="mt-6 flex flex-wrap gap-2" aria-label="Cryptographic primitives">{Object.entries(content).map(([slug,[label]])=><Link href={`/primitives/${slug}`} key={slug} aria-current={slug===tool?'page':undefined} className={slug===tool?'button-primary':'button-secondary'}>{label}</Link>)}</nav>{tool==='commitments'?<CommitmentStudio/>:tool==='merkle'?<MerkleBuilder/>:<EntropyForge/>}</div></main><Footer/></>}
