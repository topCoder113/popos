import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileJson,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SourceToCodeAudit from "@/components/SourceToCodeAudit";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Medical Informatics & Health AI",
  description: "Standards-based clinical data engineering for CMIOs and clinical data architects.",
  alternates: { canonical: "/solutions/medical-informatics" },
  openGraph: {
    title: "Medical Informatics & Health AI",
    description: "Standards-based clinical NLP, HL7 FHIR R4 mapping, and auditable clinical data systems.",
    url: "/solutions/medical-informatics",
  },
};

export default function MedicalInformaticsPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] py-16 lg:py-20">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="absolute right-[-180px] top-[-220px] size-[600px] rounded-full bg-[#4F46E5]/10 blur-[150px]" />
          <div className="relative w-full max-w-6xl mx-auto px-5 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow-label text-[#67d8f0]">SOLUTIONS / MEDICAL INFORMATICS</p>
                <h1 className="heading-hero max-w-[700px] text-[#FAFAFB]">
                  Clinical intelligence with the <span className="text-slate-400">evidence attached</span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Transform narratives, notes, and legacy records into standards-based, reviewable clinical data for CMIO-led programs.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton track="Medical Informatics / Healthcare" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white">Schedule Architecture Review</ArchitectureReviewButton>
                  <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>

              <div className="rounded-xl border border-slate-700/80 bg-slate-800/60 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Clinical pipeline status</span>
                  <span className="text-xs text-slate-300">EHR Integration Example</span>
                </div>
                <div className="mt-6 grid grid-cols-3 items-center gap-2">
                  {["EHR", "FHIR R4", "Warehouse"].map((label, index) => (
                    <div key={label} className="contents">
                      <div className="rounded-lg border border-slate-700/80 bg-slate-800/60 px-2 py-5 text-center">
                        <p className="font-mono text-[11px] text-slate-300">{label}</p>
                      </div>
                      {index < 2 && <ArrowRight className="absolute hidden" size={14} />}
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {["Epic / Oracle", "Validated", "Provenance"].map((item, index) => (
                    <div key={item} className={`rounded-md px-2 py-3 text-center text-[10px] ${index === 1 ? "bg-[#06B6D4]/10 text-[#67d8f0]" : "bg-slate-800/60 text-slate-200"}`}>{item}</div>
                  ))}
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">98.2% Concept Extraction</p></div>
              <div><p className="heading-card text-white">HL7 FHIR R4 Native</p></div>
              <div><p className="heading-card text-white">HIPAA-Ready &amp; BAA</p></div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200/90 bg-white py-24 text-[#101827] lg:py-32">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:px-8">
            <figure className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <Image
                src="https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1400&q=88"
                alt="Bright, empty clinical ward with patient beds and medical equipment"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-4 left-4 rounded-md border border-white/20 bg-[#0B0F19]/85 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
                Clinical workflow context
              </figcaption>
            </figure>
            <div>
              <p className="eyebrow-label text-[#4F46E5]">Clinical operating view</p>
              <h2 className="heading-section mt-3">Grounded in the realities of care delivery</h2>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {[
                  ["98.2%", "Concept extraction"],
                  ["FHIR R4", "Standards output"],
                  ["99.1%", "Source provenance"],
                  ["Human", "Review boundary"],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-xl border border-slate-200/90 bg-[#FAFAFB] p-4">
                    <p className="heading-card">{value}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="audit" className="bg-[#F7F8FA] py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow-label text-[#4F46E5]">Source-to-code audit</p>
              <h2 className="heading-section mt-3">Every code maps back <span className="text-slate-500">to the chart</span></h2>
              <p className="mt-5 max-w-2xl leading-7 text-slate-600">
                Hover or focus an extracted concept to identify the exact supporting sentence in the source note.
              </p>
            </div>
            <div className="mt-10"><SourceToCodeAudit /></div>
          </div>
        </section>

        <section id="integration" className="bg-white py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
              <div>
                <p className="eyebrow-label text-[#4F46E5]">EHR integration blueprint</p>
                <h2 className="heading-section mt-3">Engineered for <span className="text-slate-500">standards-first interoperability</span></h2>
                <p className="mt-5 leading-7 text-slate-600">
                  Connect clinical sources, normalize to FHIR R4, and deliver governed features to the enterprise warehouse without disrupting clinical workflows.
                </p>
              </div>

              <div className="grid items-center gap-3 rounded-2xl border border-slate-200 bg-[#F7F8FA] p-5 sm:grid-cols-[1fr_28px_1fr_28px_1fr] sm:p-7">
                <div className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                  <div className="mx-auto grid size-10 place-items-center rounded-lg bg-[#4F46E5]/10 text-[#4F46E5]"><ClipboardCheck size={19} /></div>
                  <p className="mt-4 text-sm font-semibold">Epic / Oracle Health</p>
                  <p className="mt-1 text-xs text-slate-500">EHR source systems</p>
                </div>
                <ArrowRight className="mx-auto rotate-90 text-slate-300 sm:rotate-0" size={18} />
                <div className="rounded-xl border border-[#06B6D4]/25 bg-[#06B6D4]/[0.04] p-5 text-center shadow-sm">
                  <div className="mx-auto grid size-10 place-items-center rounded-lg bg-[#06B6D4]/10 text-[#0891B2]"><FileJson size={19} /></div>
                  <p className="mt-4 text-sm font-semibold">HL7 FHIR R4</p>
                  <p className="mt-1 text-xs text-slate-500">Normalized resources</p>
                </div>
                <ArrowRight className="mx-auto rotate-90 text-slate-300 sm:rotate-0" size={18} />
                <div className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                  <div className="mx-auto grid size-10 place-items-center rounded-lg bg-slate-900 text-white"><Database size={19} /></div>
                  <p className="mt-4 text-sm font-semibold">Clinical Warehouse</p>
                  <p className="mt-1 text-xs text-slate-500">Analytics & products</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F8FA] py-20 text-[#101827] lg:py-24">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#4F46E5]">Clinical accuracy benchmarks</p>
                <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
                  {[
                    ["98.2%", "Concept extraction"],
                    ["96.7%", "Terminology normalization"],
                    ["99.1%", "Source provenance"],
                    ["<1 sec", "FHIR resource generation"],
                  ].map(([value, label]) => (
                    <div key={label} className="bg-white px-3 py-6 text-center">
                      <p className="heading-card">{value}</p>
                      <p className="mt-2 text-[10px] uppercase leading-5 tracking-wider text-slate-400">{label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-xs leading-5 text-slate-400">Representative internal benchmark; validate performance on your corpus before deployment.</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#101827] p-6 text-white sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-lg bg-[#06B6D4]/10 text-[#67d8f0]"><ShieldCheck size={20} /></div>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-400">Readiness highlights</p>
                </div>
                <div className="mt-7 space-y-4">
                  {["HIPAA-aligned deployment controls", "Business Associate Agreement process", "Encrypted data and private networking", "Role-based clinical access"].map((item) => (
                    <div key={item} className="flex items-center gap-3 border-b border-white/[0.07] pb-4 text-sm text-slate-300 last:border-b-0">
                      <CheckCircle2 size={16} className="shrink-0 text-emerald-400" /> {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#4F46E5]/15 bg-[#4F46E5]/[0.05] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="text-lg font-semibold">Plan a clinical data architecture review.</p>
                <p className="mt-2 text-sm text-slate-500">Align extraction, terminology, and FHIR delivery with your governance model.</p>
              </div>
              <ArchitectureReviewButton track="Medical Informatics / Healthcare" className="flex h-12 shrink-0 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb]">
                Talk to a Clinical Architect <LockKeyhole size={15} />
              </ArchitectureReviewButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
