import {
  ArrowRight,
  BadgeCheck,
  Braces,
  CheckCircle2,
  Fingerprint,
  Gauge,
  GitBranch,
  Route,
  ShieldCheck,
} from "lucide-react";
import EnterpriseSandbox from "@/components/EnterpriseSandbox";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Enterprise Data & Workflow Automation",
  description: "Deterministic document and data workflows for finance, legal, and operations.",
  alternates: { canonical: "/solutions/enterprise-automation" },
  openGraph: {
    title: "Enterprise Data & Workflow Automation",
    description: "Deterministic NLP extraction and schema-enforced workflows for enterprise operations.",
    url: "/solutions/enterprise-automation",
  },
};

export default function EnterpriseAutomationPage() {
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
                <p className="eyebrow-label text-[#67d8f0]">SOLUTIONS / ENTERPRISE AUTOMATION</p>
                <h1 className="heading-hero max-w-[760px] text-[#FAFAFB]">
                  Automate Complex Document &amp; Data Workflows <span className="text-slate-400">Without Hallucination Risk</span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Deploy deterministic NLP extraction, schema-enforced LLM pipelines, and human-in-the-loop guardrails across finance, legal, and operations.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton track="Enterprise Automation" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white">Schedule Architecture Review</ArchitectureReviewButton>
                  <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Pipeline telemetry</span>
                  <span className="font-mono text-[10px] text-slate-400">Schema example</span>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {[
                    ["Schema", "Contract checks"],
                    ["Latency", "Workload-dependent"],
                    ["Routing", "Policy-defined"],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                      <p className="heading-card text-white">{value}</p>
                      <p className="mt-2 text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="text-[10px] font-mono text-slate-500">VALIDATED PAYLOAD</p>
                <pre className="mt-3 overflow-x-auto text-[10px] leading-5 text-slate-300">{`{"invoice_total":5767.20,"currency":"USD","math_check":"passed"}`}</pre>
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">85% Manual Review Reduction</p></div>
              <div><p className="heading-card text-white">10x Faster SLA Turnaround</p></div>
              <div><p className="heading-card text-white">Private deployment options</p></div>
            </div>
          </div>
        </section>

        <section id="sandbox" className="bg-[#F7F8FA] py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow-label text-[#4F46E5]">Enterprise workflow sandbox</p>
              <h2 className="heading-section mt-3">See the source, schema, <span className="text-slate-500">and decision together</span></h2>
              <p className="mt-5 max-w-2xl leading-7 text-slate-600">
                Switch workflows, then hover or focus an extracted field to trace its exact source evidence.
              </p>
            </div>
            <div className="mt-10"><EnterpriseSandbox /></div>
          </div>
        </section>

        <section className="border-b border-slate-200/90 bg-white py-24 text-[#101827] lg:py-32">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8">
            <div>
              <p className="eyebrow-label text-[#4F46E5]">Infrastructure context</p>
              <h2 className="heading-section mt-3">Designed for the systems your teams already operate</h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">Connect source systems, governed processing, and downstream action without replacing the enterprise stack.</p>
            </div>
            <figure className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <Image
                src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=88"
                alt="Bright modern architectural workspace supporting enterprise engineering"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-slate-200 bg-white/95 px-4 py-3 text-xs font-mono text-slate-600 backdrop-blur-sm">
                <span>DEPLOYMENT TOPOLOGY • PRIVATE VPC &amp; ON-PREM</span>
                <span className="hidden sm:inline">ZERO INFRASTRUCTURE RIP-AND-REPLACE</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="bg-[#FAFAFB] py-20 text-[#101827] lg:py-24">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <p className="eyebrow-label text-[#4F46E5]">Deterministic guardrails</p>
            <h2 className="heading-section mt-3">Accuracy by architecture, <span className="text-slate-500">not prompt luck</span></h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {[
                { icon: Route, title: "Confidence-Based Routing", text: "Automatically push high-confidence records to production APIs while routing ambiguous edge cases to a lightweight human review queue." },
                { icon: Braces, title: "Strict JSON & Type Enforcement", text: "Constrained decoding is designed to ensure every output matches your Pydantic or TypeScript schemas and downstream pipeline contracts." },
                { icon: Fingerprint, title: "Bounding-Box & Text Provenance", text: "Every extracted value links directly back to its source page, paragraph, or cell for instant auditability." },
              ].map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)] sm:p-7">
                  <div className="grid size-11 place-items-center rounded-xl bg-[#4F46E5]/10 text-[#4F46E5]"><Icon size={20} /></div>
                  <h3 className="heading-card mt-7">{title}</h3>
                  <p className="mt-3 leading-7 text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <p className="eyebrow-label text-[#4F46E5]">Enterprise integration architecture</p>
            <h2 className="heading-section mt-3">From source data <span className="text-slate-500">to governed action</span></h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_28px_1fr_28px_1fr] lg:items-stretch">
              {[
                { icon: GitBranch, step: "01", title: "Ingest", items: "Snowflake · AWS S3 · SharePoint · Gmail/Exchange · Kafka", tone: "border-slate-200" },
                { icon: ShieldCheck, step: "02", title: "Process & Guardrail", items: "Custom Fine-Tuned Models · Auditable RAG · PII Redaction", tone: "border-[#4F46E5]/25 bg-[#4F46E5]/[0.025]" },
                { icon: BadgeCheck, step: "03", title: "Downstream Action", items: "SAP · NetSuite · Salesforce · PostgreSQL · Webhooks", tone: "border-slate-200" },
              ].map(({ icon: Icon, step, title, items, tone }, index) => (
                <div key={step} className="contents">
                  <article className={`min-h-52 rounded-2xl border ${tone} p-6`}>
                    <div className="flex items-center justify-between">
                      <div className="grid size-10 place-items-center rounded-lg bg-slate-900 text-white"><Icon size={18} /></div>
                      <span className="font-mono text-xs text-slate-400">{step}</span>
                    </div>
                    <h3 className="heading-card mt-7">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-500">{items}</p>
                  </article>
                  {index < 2 && <ArrowRight className="mx-auto rotate-90 self-center text-slate-300 lg:rotate-0" size={18} />}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.07] bg-[#0B0F19] text-white">
          <div className="mx-auto grid max-w-[1240px] px-5 sm:grid-cols-3 lg:px-8">
            {[
              ["Review", "Policy & exception based"],
              ["SLA", "Workload dependent"],
              ["Deployment", "Private options"],
            ].map(([value, label], index) => (
              <div key={label} className={`py-10 text-center sm:px-6 ${index < 2 ? "border-b border-white/[0.07] sm:border-b-0 sm:border-r" : ""}`}>
                <p className="heading-hero text-[#FAFAFB]">{value}</p>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="bg-[#F7F8FA] py-16 text-[#101827] lg:py-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-7 rounded-2xl border border-[#4F46E5]/15 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#4F46E5]/10 text-[#4F46E5]"><Gauge size={20} /></div>
                <div>
                  <p className="heading-card">Book a 30-minute workflow architecture session.</p>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Join technical and operations leaders to scope a custom PoC around your documents, systems, and review policies.</p>
                </div>
              </div>
              <ArchitectureReviewButton track="Enterprise Automation" className="flex h-12 shrink-0 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb]">
                Schedule the Session <CheckCircle2 size={15} />
              </ArchitectureReviewButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
