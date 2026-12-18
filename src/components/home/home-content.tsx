"use client";

import { CurveCheck } from "./curve-check";
import { ResearchConsole } from "@/components/research/console";
import { ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import { PrivacyTools } from "@/components/privacy/privacy-tools";
import { CipherWidget } from "./cipher-widget";

import { Footer } from "@/components/layout/footer";
import { Ecosystem, InfrastructureStrip, ModelsEcosystem } from "./ecosystem";

export function HomeContent() {
  return (
    <>
      <main>
        <section className="page-hero home-hero relative overflow-hidden border-b border-[var(--line)]">
          <div aria-hidden="true" className="technical-grid absolute inset-0 opacity-70" />
          <div aria-hidden="true" className="absolute left-1/2 top-[18%] h-[35rem] w-[55rem] -translate-x-1/2 rounded-full bg-[rgb(35_183_174/0.15)] blur-[130px]" />
          <div className="shell relative home-hero__content">
            <div>
              <div className="home-hero__intro mx-auto max-w-4xl text-center">
                <p className="eyebrow mb-6">Solana · Ed25519 · Post-quantum research</p>
                <h1 className="hero-title">Elliptic Curves<br />on Solana.</h1>
                <p className="mx-auto mt-7 max-w-[64ch] text-base leading-7 text-[var(--muted)] max-sm:text-base max-sm:leading-7">One bit can invalidate a Solana signature. Explore the math behind Ed25519 and test what changes when the same message is signed with post-quantum ML-DSA.</p>
                <InfrastructureStrip /><div className="home-hero__actions flex flex-wrap items-center justify-center gap-3">
                  <Link href="/curve" className="button-primary">Open curve lab <ArrowRight size={16} /></Link>

                  <Link href="/quantum/rescue" className="button-secondary">File Rescue <ArrowRight size={16} /></Link>
                  <Link href="/quantum/drift" className="button-secondary">File Drift <ArrowRight size={16} /></Link>
                  <Link href="/quantum/relay" className="button-secondary">Proof Relay <ArrowRight size={16} /></Link>
                  <Link href="/quantum/reveal" className="button-secondary">Selective Reveal <ArrowRight size={16} /></Link>
                  <Link href="/quantum/seal" className="button-secondary">Batch Seal <ArrowRight size={16} /></Link>
                  <Link href="#research-lab" className="button-secondary">Launch research lab <ArrowRight size={16} /></Link>
                  <Link href="/toolkit" className="button-secondary">Cryptographic Toolkit <ArrowRight size={16} /></Link>
                  <Link href="/quantum/rotation" className="button-secondary">Quantum Key Rotation <ArrowRight size={16} /></Link>
                  <Link href="#curve-check" className="button-secondary">Check address <ArrowRight size={16} /></Link>
                </div>
              </div>
            </div>
            <div className="w-full max-w-[1040px]"><div className="home-hero__cipher relative w-full"><CurveCheck /><CipherWidget /></div></div>
          </div>
        </section>


        <ModelsEcosystem />
        <ResearchConsole />
        <PrivacyTools />
        <Ecosystem />
        <section className="content-auto border-y border-[var(--line)] bg-[var(--surface)] py-20 max-sm:py-14">
          <div className="shell grid grid-cols-[0.72fr_1.28fr] gap-16 max-lg:grid-cols-1">
            <div><p className="eyebrow">Cryptographic trust architecture</p><h2 className="text-balance mt-4 text-4xl font-normal tracking-[-0.05em]">Trust boundaries outside the model.</h2><p className="mt-4 max-w-md text-sm leading-6 text-[var(--muted)]">Beyond Constitutional AI: Cryptographically Enforced Trust Boundaries in Autonomous Reasoning Systems. Investigate external permission enforcement and cryptographic verification alongside learned alignment.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">{[["Cryptographic architecture", "Isolated execution", "Signed capabilities constrain the fixed tools available to an execution worker."], ["Cryptographic architecture", "Proof-carrying inference", "A constrained circuit binds a public output to a specified mathematical model."]].map(([title,value,detail]) => <div key={value} className="glass-panel rounded-lg p-6"><p className="eyebrow">{title}</p><h3 className="mt-4 text-2xl">{value}</h3><p className="mt-3 text-sm text-[var(--muted)]">{detail}</p><span className="mt-5 inline-block rounded-full border border-[var(--line-strong)] px-2.5 py-1 text-[10px] text-[var(--muted)]">Architecture overview</span></div>)}</div>
          </div>
        </section>

        <section className="shell py-14" aria-label="Elliptic Curve Labs workspace">
          <p className="eyebrow">Execution workspaces</p><h2 className="mt-3 text-3xl">From private input to verifiable output.</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
            ["Cipher lab", "Encrypt and decode your own words with AES-256-GCM in this browser.", "/#cipher-lab"],
            ["Recipient Keys", "Create a public key card and receive private messages without sharing passwords.", "/keys"],
            ["Prompt workspace", "Inspect provider inference separately from homomorphic encryption.", "/playground"],
            ["Signature Studio", "Sign messages locally, detect tampering and check signer fingerprints.", "/signatures"],
          ].map(([title, copy, url]) => <Link key={title} href={url} className="glass-panel rounded-xl p-6"><h3 className="text-lg">{title}</h3><p className="mt-3 text-sm leading-6 text-[var(--muted)]">{copy}</p><span className="mt-5 inline-flex items-center gap-2 text-xs text-[var(--accent)]">Open workspace <ArrowRight size={14}/></span></Link>)}</div>
        </section>

        <section className="content-auto shell py-20 max-sm:py-14">
          <div className="request-flow__heading"><div><p className="eyebrow">Inference workspace</p><h2 className="mt-2 text-2xl">Provider inference. Explicit trust assumptions.</h2></div><span className="text-xs text-[var(--muted)]">Your API key. Five steps.</span></div>
          <ol className="request-flow" aria-label="Inference workflow">
            {["Select a model", "Add your API key", "Review pricing", "Confirm request", "Get your response"].map((label, index) => <li key={label}><span className="request-flow__number">{String(index + 1).padStart(2, "0")}</span><span>{label}</span>{index < 4 ? <ArrowRight size={13} aria-hidden="true" className="request-flow__arrow" /> : null}</li>)}
          </ol>
          <div className="glass-panel mt-14 flex flex-wrap items-center justify-between gap-6 rounded-[12px] px-7 py-8">
            <div><p className="text-sm text-[var(--muted)]">Cryptographic permissions. Encrypted state. Cryptographic verification.</p><h2 className="mt-2 text-3xl font-medium tracking-[-0.045em]">Define permissions. Verify every execution.</h2></div>
            <Link href="/playground" className="button-primary">Open console <ArrowRight size={16} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}






