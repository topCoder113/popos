"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Search, ShieldX } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";

export default function AuditableRagPage() {
  const [blocked, setBlocked] = useState(false);

  return (
    <>
      <Navbar />
      <main>
        <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] py-16 text-white lg:py-20">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="relative w-full max-w-6xl mx-auto px-5 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow-label text-[#67d8f0]">PLATFORM / AUDITABLE RAG</p>
                <h1 className="heading-hero mt-3">Grounded retrieval with <span className="text-slate-400">provable citations</span></h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">Combine dense and sparse retrieval, verify every claim against source chunks, and block unattributed responses before delivery.</p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton track="Custom AI/ML Infrastructure" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold">Schedule Architecture Review</ArchitectureReviewButton>
                  <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4"><span className="text-slate-400">GROUNDING &amp; CITATION EXAMPLE</span><span className="text-slate-400">VERIFIED</span></div>
                <div className="mt-5 space-y-3">
                  <div className="flex justify-between"><span className="text-slate-400">Hybrid Search</span><span>Dense + BM25</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Top-K Chunks Verified</span><span className="text-emerald-400">4 / 4</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Hallucination Gate</span><span className="text-emerald-400">PASSED (0.992)</span></div>
                </div>
                <div className="mt-5 rounded-lg border border-slate-800 bg-[#0B0F19] p-4">
                  <p className="text-slate-400">VERIFIED CLAIM</p>
                  <p className="mt-2 text-slate-200">Renewal notice requires 60 days.</p>
                  <p className="mt-2 text-[#67d8f0]">Source: Chunk #04 · para_8 · 91-132</p>
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">Source-linked claims</p></div>
              <div><p className="heading-card text-white">Workload-specific retrieval</p></div>
              <div><p className="heading-card text-white">Deployment-defined retention</p></div>
            </div>
          </div>
        </section>

        <section id="walkthrough" className="bg-[#FAFAFB] py-24 text-[#101827] lg:py-32">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <p className="eyebrow-label text-[#4F46E5]">Verified response walkthrough</p>
            <h2 className="heading-section mt-3">Query → retrieve → verify <span className="text-slate-500">→ respond</span></h2>

            <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_28px_1fr_28px_1fr] lg:items-center">
              <div className="rounded-xl border border-slate-200/90 bg-white p-6">
                <div className="flex items-center gap-2 text-sm font-semibold"><Search size={16} className="text-[#4F46E5]" /> Clinical policy query</div>
                <p className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Which documentation requirements apply to the renewal clause?</p>
              </div>
              <ArrowRight className="mx-auto rotate-90 text-slate-300 lg:rotate-0" size={18} />
              <div className="rounded-xl border border-slate-200/90 bg-white p-6">
                <p className="text-xs font-semibold">Hybrid retrieval results</p>
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-700">
                  “The agreement requires 60 days written notice before the renewal date.”
                  <p className="mt-2 font-mono text-[9px] text-emerald-700">Clause 11.2 · MSA.pdf · pp. 14-15</p>
                </div>
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-700">
                  “The term renews automatically unless either party provides written notice.”
                  <p className="mt-2 font-mono text-[9px] text-emerald-700">Clause 8.4 · MSA.pdf · p. 12</p>
                </div>
              </div>
              <ArrowRight className="mx-auto rotate-90 text-slate-300 lg:rotate-0" size={18} />
              <div className="rounded-xl border border-slate-200/90 bg-slate-950 p-6 text-slate-200">
                <div className="flex items-center justify-between"><span className="text-sm font-semibold">Grounding gate</span>{blocked ? <ShieldX size={17} className="text-red-400" /> : <CheckCircle2 size={17} className="text-emerald-400" />}</div>
                <p className="mt-5 text-sm leading-6">{blocked ? "Unsupported claim blocked. Human review required." : "Response approved · 0 unattributed claims."}</p>
                <button type="button" onClick={() => setBlocked((value) => !value)} className="mt-5 h-9 rounded-md border border-white/10 px-3 text-xs font-semibold text-slate-300 hover:border-[#4F46E5]/50">
                  {blocked ? "Restore Grounded Response" : "Test Unsupported Claim"}
                </button>
              </div>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {[
                ["Hybrid Dense + Sparse", "Dense semantics and exact lexical signals reduce both conceptual and identifier misses."],
                ["Chunk-Level Provenance", "Every answer remains linked to document, offset, retrieval rank, and source score."],
                ["Deterministic Grounding", "Unsupported claims fail a policy gate before they reach the user-facing response."],
              ].map(([title, text]) => (
                <article key={title} className="rounded-xl border border-slate-200/90 bg-white p-6">
                  <h3 className="heading-card">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{text}</p>
                </article>
              ))}
            </div>
            <div className="mt-10"><ArchitectureReviewButton track="Custom AI/ML Infrastructure" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white">Design a Grounded RAG System <ArrowRight size={16} /></ArchitectureReviewButton></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
