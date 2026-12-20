import type { Metadata } from "next";
import { ArrowRight, Braces, CheckCircle2, FileText, Network } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";

export const metadata: Metadata = {
  title: "NLP & Data Extraction",
  description: "Multi-modal document parsing and schema-enforced clinical and enterprise extraction.",
  alternates: { canonical: "/platform/nlp-extraction" },
};

export default function NlpExtractionPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] text-white">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="relative w-full max-w-6xl mx-auto px-5 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow-label text-[#67d8f0]">PLATFORM / NLP EXTRACTION</p>
                <h1 className="heading-hero mt-3 text-white">Unstructured language into <span className="text-slate-400">validated structured data</span></h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">Parse clinical notes, PDFs, scanned tables, HL7 feeds, and enterprise documents with schema-enforced JSON and FHIR R4 outputs.</p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton track="Custom AI/ML Infrastructure" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold">Schedule Architecture Review</ArchitectureReviewButton>
                  <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4"><span className="text-slate-400">SCHEMA ENFORCEMENT &amp; EXTRACTION</span><span className="text-slate-400">EXAMPLE</span></div>
                <div className="mt-5 space-y-3">
                  <div><span className="text-slate-400">Input:</span> Unstructured Clinical Note</div>
                  <div><span className="text-slate-400">Output:</span> <span className="text-[#67d8f0]">HL7 FHIR R4</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Schema handling</span><span className="text-emerald-400">Validated where configured</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Latency</span><span>Workload-dependent</span></div>
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">Schema-aware outputs</p></div>
              <div><p className="heading-card text-white">Workload-specific latency</p></div>
              <div><p className="heading-card text-white">Configurable source provenance</p></div>
            </div>
          </div>
        </section>

        <section id="walkthrough" className="bg-[#FAFAFB] py-24 text-[#101827] lg:py-32">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <p className="eyebrow-label text-[#4F46E5]">Extraction pipeline</p>
            <h2 className="heading-section mt-3 max-w-3xl">Before and after, <span className="text-slate-500">with evidence retained</span></h2>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_72px_1fr] lg:items-stretch">
              <div className="rounded-xl border border-slate-200/90 bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2 text-sm font-semibold"><FileText size={17} className="text-slate-400" /> Unstructured clinical note</div>
                <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-600">
                  Discharge summary: The patient has type 2 diabetes mellitus and persistent hypertension. Continued metformin. No evidence of acute infection.
                </div>
              </div>
              <div className="grid place-items-center">
                <ArrowRight className="rotate-90 text-slate-300 lg:rotate-0" size={20} />
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-slate-950 p-6 sm:p-8">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500"><span>Validated resource</span><span className="text-emerald-400">Schema passed</span></div>
                <pre className="mt-5 overflow-x-auto font-mono text-xs leading-6 text-slate-200">{`{
  "conditions": [
    {"code": "E11.9", "system": "ICD-10-CM"},
    {"code": "44054006", "system": "SNOMED-CT"}
  ],
  "provenance": "discharge_note:paras_1_2",
  "confidence": 0.994
}`}</pre>
              </div>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {[
                { icon: Braces, title: "Strict Schema Enforcement", text: "Pydantic and JSON Schema validation guarantees compatible types and required fields." },
                { icon: Network, title: "Terminology Mapping", text: "ICD-10, SNOMED CT, LOINC, and custom enterprise ontologies with reviewable mappings." },
                { icon: CheckCircle2, title: "Provenance Offsets", text: "Every extracted entity retains document, page, paragraph, and character-level evidence." },
              ].map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-xl border border-slate-200/90 bg-white p-6">
                  <Icon size={18} className="text-[#4F46E5]" />
                  <h3 className="heading-card mt-5">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
