import {
  ArrowRight,
  Braces,
  CheckCircle2,
  CloudCog,
  Code2,
  Gauge,
  LockKeyhole,
  Network,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import DeploymentTabs from "@/components/DeploymentTabs";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import type { Metadata } from "next";
import ArchitectureFlowVisual from "@/components/ArchitectureFlowVisual";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Core AI & ML Infrastructure",
  description: "Modular intelligence pipelines for production-scale NLP, RAG, fine-tuning, and MLOps.",
  alternates: { canonical: "/platform" },
  openGraph: {
    title: "Core AI & ML Infrastructure",
    description: "Production-scale NLP, auditable RAG, fine-tuning, MLOps, and private deployment.",
    url: "/platform",
  },
};

export default function PlatformPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] py-16 lg:py-20">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="absolute right-[-180px] top-[-220px] size-[620px] rounded-full bg-[#4F46E5]/10 blur-[150px]" />
          <div className="relative w-full max-w-6xl mx-auto px-5 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow-label text-[#67d8f0]">PLATFORM / CORE AI &amp; ML INFRASTRUCTURE</p>
                <h1 className="heading-hero max-w-[760px] text-[#FAFAFB]">
                  Modular Intelligence Pipelines <span className="text-slate-400">Built for Production Scale</span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  From domain-adapted fine-tuning to citation-backed RAG and low-latency inference—deployable in your private VPC or on-premise cluster.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton className="flex h-12 items-center justify-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white">Schedule Architecture Review</ArchitectureReviewButton>
                  <a href="/sandbox" className="flex h-12 items-center justify-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>
              <div className="lg:col-span-6"><ArchitectureFlowVisual /></div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">Schema validation</p></div>
              <div><p className="heading-card text-white">Workload-dependent latency</p></div>
              <div><p className="heading-card text-white">Deployment-defined retention</p></div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200/90 bg-[#FAFAFB] py-16 text-[#101827]">
          <div className="mx-auto grid max-w-[1240px] gap-4 px-5 md:grid-cols-3 lg:px-8">
            {[
              ["/platform/nlp-extraction", "NLP & Data Extraction", "Typed clinical and enterprise records"],
              ["/platform/auditable-rag", "Retrieval & Grounded RAG", "Hybrid retrieval with citation tracing"],
              ["/platform/mlops-deployment", "MLOps & Private Deployment", "LoRA, evaluation, drift, and private topology"],
            ].map(([href, title, text]) => (
              <Link key={href} href={href} className="group rounded-xl border border-slate-200/90 bg-white p-6 transition-colors hover:border-indigo-500/50">
                <h2 className="heading-card pr-8">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">Explore platform <ArrowRight size={13} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section id="nlp-extraction" className="bg-[#F7F8FA] py-20 text-[#101827] lg:py-28 scroll-mt-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
              <div>
                <p className="eyebrow-label text-[#4F46E5]">01 · Unstructured data &amp; NLP extraction</p>
                <h2 className="heading-section mt-3">Turn fragmented sources into <span className="text-slate-500">typed intelligence</span></h2>
                <p className="mt-5 leading-7 text-slate-600">
                  Parse PDFs, HL7 feeds, scanned tables, clinical narratives, and enterprise records with layout-aware extraction.
                </p>
                <div className="mt-7 space-y-3">
                  {["Multi-modal document parsing", "Schema-enforced JSON outputs", "Entity linking and normalization"].map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm text-slate-700">
                      <CheckCircle2 size={16} className="shrink-0 text-[#4F46E5]" /> {item}
                    </div>
                  ))}
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#101827] shadow-[0_18px_50px_rgba(15,23,42,0.10)]">
                <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                  <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-400"><Code2 size={14} /> Extraction schema</span>
                  <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[9px] text-emerald-300">VALIDATED</span>
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-[11px] leading-6 text-slate-300 sm:p-7 sm:text-xs">
{`model ExtractedEntity(BaseModel):
  document_id: str
  entity_type: Literal["person", "diagnosis", "product"]
  normalized_code: str | None
  source:
    page: int
    text_span: tuple[int, int]

pipeline:
  parse: layout_aware
  decode: constrained_json
  validate: extracted_entity_schema`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        <section id="auditable-rag" className="bg-white py-20 text-[#101827] lg:py-28 scroll-mt-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-5 sm:p-7">
                <div className="grid gap-3 sm:grid-cols-[1fr_28px_1fr_28px_1fr] sm:items-center">
                  {[
                    { icon: SearchCheck, title: "Hybrid retrieval", text: "Dense + sparse" },
                    { icon: Network, title: "Citation graph", text: "Chunk provenance" },
                    { icon: ShieldCheck, title: "Delivery gate", text: "Hallucination score" },
                  ].map(({ icon: Icon, title, text }, index) => (
                    <div key={title} className="contents">
                      <div className="rounded-xl border border-slate-200 bg-white px-4 py-5 text-center">
                        <Icon size={20} className="mx-auto text-[#4F46E5]" />
                        <p className="mt-3 text-sm font-semibold">{title}</p>
                        <p className="mt-1 text-[10px] text-slate-500">{text}</p>
                      </div>
                      {index < 2 && <ArrowRight className="mx-auto rotate-90 text-slate-300 sm:rotate-0" size={18} />}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <span className="font-mono text-[10px] text-emerald-700">hallucination_score</span>
                  <span className="font-mono text-xs font-semibold text-emerald-700">0.013 · PASS</span>
                </div>
              </div>
              <div>
                <p className="eyebrow-label text-[#4F46E5]">02 · Auditable RAG &amp; deterministic guardrails</p>
                <h2 className="heading-section mt-3">Every answer remains <span className="text-slate-500">tied to evidence</span></h2>
                <p className="mt-5 leading-7 text-slate-600">
                  Combine dense vector search with sparse lexical retrieval, then trace every claim to source chunks before response delivery.
                </p>
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {["Hybrid dense + sparse retrieval", "Chunk-level citation tracing", "Automated hallucination scoring", "Policy-gated response delivery"].map((item) => (
                    <div key={item} className="rounded-lg border border-slate-200 px-3 py-3 text-xs text-slate-600">{item}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="mlops-deployment" className="bg-[#F7F8FA] py-20 text-[#101827] lg:py-28 scroll-mt-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
              <div>
                <p className="eyebrow-label text-[#4F46E5]">03 · Custom fine-tuning &amp; MLOps</p>
                <h2 className="heading-section mt-3">Adapt models, then <span className="text-slate-500">continuously prove them</span></h2>
                <p className="mt-5 leading-7 text-slate-600">
                  Domain-adapt models through LoRA and QLoRA while automated suites gate releases and continuous telemetry detects drift.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Braces, title: "LoRA / QLoRA", text: "Parameter-efficient domain adaptation" },
                  { icon: Gauge, title: "Regression suites", text: "Automated release gates" },
                  { icon: CloudCog, title: "Drift control", text: "Continuous model monitoring" },
                ].map(({ icon: Icon, title, text }) => (
                  <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
                    <Icon size={20} className="text-[#4F46E5]" />
                    <h3 className="heading-card mt-5">{title}</h3>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="deployment" className="bg-[#0B0F19] py-20 text-white lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <p className="eyebrow-label text-[#67d8f0]">Deployment topology</p>
            <h2 className="heading-section mt-3 max-w-3xl">Run inside the <span className="text-slate-400">boundary you control</span></h2>
            <div className="mt-10"><DeploymentTabs /></div>
          </div>
        </section>

        <section className="bg-[#FAFAFB] py-16 text-[#101827] lg:py-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#4F46E5]">Performance &amp; inference benchmarks</p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                <span>Metric</span><span>Baseline wrapper</span><span className="text-[#4F46E5]">Optimized pipeline</span>
              </div>
              {[
                ["Latency", "Requires baseline", "Workload-specific"],
                ["Schema validity", "Deployment-specific", "Measurement needed"],
                ["Citation precision", "Deployment-specific", "Measurement needed"],
              ].map(([metric, baseline, optimized]) => (
                <div key={metric} className="grid grid-cols-[1fr_1fr_1fr] items-center border-b border-slate-200 px-4 py-5 last:border-b-0 sm:px-6">
                  <p className="text-sm font-semibold">{metric}</p>
                  <p className="font-mono text-xs text-slate-400 sm:text-sm">{baseline}</p>
                  <p className="font-mono text-xs font-semibold text-[#4F46E5] sm:text-sm">{optimized}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">Representative benchmark; production results vary by workload, retrieval corpus, model, and topology.</p>
          </div>
        </section>

        <section id="contact" className="bg-[#FAFAFB] pb-16 text-[#101827] lg:pb-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#4F46E5]/15 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#4F46E5]/10 text-[#4F46E5]"><LockKeyhole size={20} /></div>
                <div>
                  <p className="heading-card">Architect a private AI platform.</p>
                  <p className="mt-2 text-sm text-slate-500">Map workloads, infrastructure constraints, and governance controls to a production topology.</p>
                </div>
              </div>
              <ArchitectureReviewButton className="flex h-12 shrink-0 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb]">
                Schedule Architecture Review <ArrowRight size={16} />
              </ArchitectureReviewButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
