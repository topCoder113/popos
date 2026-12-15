import { ArrowRight, ArrowUpRight, Code2, SearchCheck, ShieldCheck } from "lucide-react";
import Footer from "@/components/Footer";
import IndustryTabs from "@/components/IndustryTabs";
import Navbar from "@/components/Navbar";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import Link from "next/link";
import ArchitectureFlowVisual from "@/components/ArchitectureFlowVisual";
import CitationPreview from "@/components/CitationPreview";
import ComplianceIndicators from "@/components/ComplianceIndicators";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] py-12 lg:py-20">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="telemetry-pill mb-7 text-[#67d8f0]">Enterprise intelligence systems</div>
                <h1 className="heading-hero max-w-[680px] text-[#FAFAFB]">
                  AI infrastructure for <span className="text-slate-400">high-stakes decisions</span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Transform complex, unstructured data into accurate, explainable, and auditable intelligence—built for regulated enterprise environments.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton className="flex h-12 items-center justify-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold transition hover:bg-[#6359eb]">
                    Schedule Architecture Review <ArrowRight size={16} />
                  </ArchitectureReviewButton>
                  <Link href="/sandbox" className="flex h-12 items-center justify-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.05]">
                    Explore Sandbox
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6"><ArchitectureFlowVisual /></div>
            </div>
          </div>
          <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-12 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div><p className="heading-card text-white">&lt;380ms p95 Inference</p></div>
            <div><p className="heading-card text-white">99.4% Schema &amp; FHIR Fidelity</p></div>
            <div><p className="heading-card text-white">Zero-Data-Retention • HIPAA-Ready</p></div>
          </div>
        </section>

        <section id="platform" className="bg-[#F7F8FA] text-[#101827]">
          <div className="mx-auto max-w-[1240px] px-5 py-24 lg:px-8 lg:py-32">
            <div className="max-w-2xl">
              <p className="eyebrow-label text-[#4F46E5]">Core capabilities</p>
              <h2 className="heading-section mt-3">One platform. <span className="text-slate-500">Every stage of AI engineering</span></h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Production infrastructure for clinical and enterprise data pipelines—built for deterministic accuracy, low latency, and strict auditability.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Link
                href="/platform"
                className="group relative rounded-xl border border-slate-200/90 bg-white p-6 transition-colors hover:border-indigo-500/50 sm:p-8 lg:col-span-7"
              >
                <ArrowUpRight size={18} className="absolute right-6 top-6 text-slate-300 transition group-hover:text-[#4F46E5]" />
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#4F46E5]/10 text-[#4F46E5]"><Code2 size={18} /></div>
                <h3 className="heading-card mt-6 pr-8">NLP &amp; Schema Extraction</h3>
                <p className="mt-3 max-w-xl leading-7 text-slate-600">Convert unstructured clinical and enterprise language into typed, traceable records with validated terminology and source offsets.</p>

                <pre className="mt-7 overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-200"><code>{`{
  "resourceType": "Condition",
  "code": { "system": "SNOMED-CT", "code": "44054006" },
  "provenance": "note_section_2:char_142_168",
  "confidence": 0.994
}`}</code></pre>
                <div className="mt-6 text-xs font-semibold text-slate-400">ENTITY LINKING • TAXONOMIES • HL7 FHIR R4</div>
              </Link>

              <Link
                href="/platform"
                className="group relative rounded-xl border border-slate-200/90 bg-white p-6 transition-colors hover:border-indigo-500/50 sm:p-8 lg:col-span-5"
              >
                <ArrowUpRight size={18} className="absolute right-6 top-6 text-slate-300 transition group-hover:text-[#4F46E5]" />
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#06B6D4]/10 text-[#0891B2]"><SearchCheck size={18} /></div>
                <h3 className="heading-card mt-6 pr-8">Retrieval &amp; Grounded Reasoning</h3>
                <p className="mt-3 leading-7 text-slate-600">Ground responses in ranked evidence with chunk-level provenance and deterministic delivery checks.</p>

                <CitationPreview />
                <div className="mt-6 text-xs font-semibold text-slate-400">HYBRID SEARCH • CITATION TRACING • RAG</div>
              </Link>

              <Link
                href="/platform"
                className="group relative flex flex-col justify-between gap-6 rounded-xl border border-slate-200/90 bg-white p-6 transition-colors hover:border-indigo-500/50 sm:p-8 lg:col-span-12 lg:flex-row lg:items-center"
              >
                <ArrowUpRight size={18} className="absolute right-6 top-6 text-slate-300 transition group-hover:text-[#4F46E5]" />
                <div className="max-w-xl pr-8">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-slate-900 text-white"><ShieldCheck size={18} /></div>
                  <h3 className="heading-card mt-6">MLOps, Private VPC &amp; Governance</h3>
                  <p className="mt-3 leading-7 text-slate-600">Deploy, monitor, evaluate, and govern models across private, compliant infrastructure.</p>
                  <div className="mt-5 text-xs font-semibold text-slate-400">OBSERVABILITY • RBAC • SOC 2 &amp; HIPAA READY</div>
                </div>
                <div className="grid w-full gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 font-mono text-xs sm:grid-cols-3 lg:w-[520px]">
                  <div className="bg-slate-50 px-4 py-4"><span className="text-slate-400">p95 Latency</span><p className="mt-1 font-semibold text-slate-800">312ms</p></div>
                  <div className="bg-slate-50 px-4 py-4"><span className="text-slate-400">Retention</span><p className="mt-1 font-semibold text-slate-800">Zero-Data (ZDR)</p></div>
                  <div className="bg-slate-50 px-4 py-4"><span className="text-slate-400">Deployment</span><p className="mt-1 font-semibold text-slate-800">Private VPC / Helm</p></div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        <section id="solutions" className="bg-white text-[#101827]">
          <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8 lg:py-24">
            <p className="eyebrow-label text-[#4F46E5]">Built for your environment</p>
            <h2 className="heading-section mt-3">Industry systems, <span className="text-slate-500">engineered for reality</span></h2>
            <div className="mt-10"><IndustryTabs /></div>
          </div>
        </section>

        <section id="governance" className="border-y border-white/[0.07] bg-[#0B0F19]">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 py-10 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="shrink-0">
              <p className="eyebrow-label text-slate-500">Technology &amp; compliance</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-slate-300">
                <span>PyTorch</span><span>Kubernetes</span>
              </div>
            </div>
            <ComplianceIndicators />
          </div>
        </section>

        <section className="bg-white text-[#101827]">
          <div className="mx-auto max-w-[1240px] px-5 py-20 lg:px-8 lg:py-24">
            <div className="space-y-10">
              <div>
                <p className="eyebrow-label text-[#4F46E5]">Engineering &amp; Clinical Leadership</p>
                <h2 className="heading-section mt-3">Production systems fluency. <span className="text-slate-500">Medical domain depth</span></h2>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <article className="rounded-2xl border border-slate-200 bg-[#FAFAFB] p-6">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">Production AI / ML Engineering</p>
                  <h3 className="heading-card mt-4">Systems built for throughput, traceability, and change</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">Domain fine-tuning, low-latency inference, hybrid retrieval, schema enforcement, and private-cluster MLOps led with reproducible engineering discipline.</p>
                  <div className="mt-5 flex gap-4 text-xs font-semibold text-[#4F46E5]"><a href="#" className="hover:underline">GitHub</a><a href="#" className="hover:underline">LinkedIn</a></div>
                </article>
                <article className="rounded-2xl border border-slate-200 bg-[#FAFAFB] p-6">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">Medical Informatics</p>
                  <h3 className="heading-card mt-4">Clinical fluency across standards and governance</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">HL7 FHIR R4, SNOMED CT, ICD-10, clinical provenance, human review, and regulated data workflows designed with deep domain context.</p>
                  <div className="mt-5 flex gap-4 text-xs font-semibold text-[#4F46E5]"><a href="#" className="hover:underline">LinkedIn</a><Link href="/research" className="hover:underline">Publications / Research</Link></div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="bg-[#F7F8FA] text-[#101827]">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-24">
            <div>
              <p className="eyebrow-label text-[#4F46E5]">Architecture consultation</p>
              <h2 className="heading-section mt-3">Build your <span className="text-slate-500">production AI system</span></h2>
              <p className="mt-5 max-w-md leading-7 text-slate-600">Discuss your data, compliance requirements, and deployment environment with a solutions architect.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8">
              <p className="text-lg font-semibold">Start with a 30-minute technical session.</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">Share your workflow, data sources, deployment constraints, and governance requirements directly with a clinician or ML architect.</p>
              <ArchitectureReviewButton className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb]">
                Request Consultation <ArrowRight size={16} />
              </ArchitectureReviewButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
