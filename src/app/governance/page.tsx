import {
  ArrowRight,
  EyeOff,
  FileCheck2,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  SearchCheck,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SecurityFaq from "@/components/SecurityFaq";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import SecurityBriefDownload from "@/components/SecurityBriefDownload";
import ComplianceIndicators from "@/components/ComplianceIndicators";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Security, Privacy & AI Governance",
  description: "Zero-trust AI architecture for regulated data and high-stakes enterprise systems.",
  alternates: { canonical: "/governance" },
  openGraph: {
    title: "clinIQ Security & AI Governance",
    description: "Zero-data retention, de-identification, encryption, and deterministic AI governance controls.",
    url: "/governance",
  },
};

export default function GovernancePage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] py-16 lg:py-20">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="absolute right-[-180px] top-[-220px] size-[620px] rounded-full bg-[#06B6D4]/10 blur-[150px]" />
          <div className="relative w-full max-w-6xl mx-auto px-5 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
              <p className="eyebrow-label text-slate-400">SECURITY, PRIVACY &amp; AI GOVERNANCE</p>
              <h1 className="heading-hero max-w-[980px] text-[#FAFAFB]">
                Zero-Trust AI Architecture <span className="text-slate-400">for Regulated Data</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Architecture patterns for regulated data workflows, deployment-specific retention, access controls, and auditable AI operations. Certification and contractual status must be assessed for the selected deployment.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ArchitectureReviewButton track="Security & Governance Review" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold">Schedule Architecture Review</ArchitectureReviewButton>
                <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
              </div>
            </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4"><span className="text-slate-400">DATA &amp; MODEL CONTROLS</span><span className="text-slate-300">ALIGNED</span></div>
                <div className="mt-5 space-y-3">
                  <div className="flex justify-between"><span className="text-slate-400">Encryption</span><span>Deployment-specific</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Retention</span><span className="text-slate-300">Deployment-defined</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Identity</span><span>SSO / SAML 2.0 / RBAC</span></div>
                </div>
                <div className="mt-5 rounded-lg border border-slate-800 bg-[#0B0F19] p-4 text-slate-300">Audit lineage: input → chunk → model → output</div>
              </div>
            </div>
            <div className="mt-14 w-full border-t border-slate-800/80 pt-8">
              <ComplianceIndicators />
            </div>
          </div>
        </section>

        <section className="bg-[#FAFAFB] py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div>
              <p className="eyebrow-label text-[#4F46E5]">Security &amp; privacy controls</p>
              <h2 className="heading-section mt-3 max-w-3xl">Controls that extend <span className="text-slate-500">across the full AI lifecycle</span></h2>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              {[
                {
                  icon: Trash2,
                  title: "Retention and data-handling controls",
                  text: "Retention, deletion, logging, provider, and training settings should be defined for each contracted deployment and workflow.",
                  tags: "EPHEMERAL PROCESSING · NO TRAINING",
                },
                {
                  icon: Fingerprint,
                  title: "Automated PHI / PII De-Identification",
                  text: "Built-in Safe Harbor and Expert Determination scrubbing pipelines operate before external model inference.",
                  tags: "SAFE HARBOR · EXPERT DETERMINATION",
                },
                {
                  icon: KeyRound,
                  title: "End-to-End Encryption & RBAC",
                  text: "Customer-managed encryption keys (CMEK), SSO/SAML 2.0 integration, and granular role-based access control.",
                  tags: "CMEK · SSO/SAML 2.0 · RBAC",
                },
                {
                  icon: FileCheck2,
                  title: "Immutable Audit Logs",
                  text: "Complete lineage tracking of every input document, model version, retrieved context chunk, and generated output.",
                  tags: "DOCUMENT · MODEL · CONTEXT · OUTPUT",
                },
              ].map(({ icon: Icon, title, text, tags }) => (
                <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)] sm:p-8">
                  <div className="grid size-11 place-items-center rounded-xl bg-[#4F46E5]/10 text-[#4F46E5]"><Icon size={20} /></div>
                  <h3 className="heading-card mt-7">{title}</h3>
                  <p className="mt-3 max-w-xl leading-7 text-slate-600">{text}</p>
                  <p className="mt-7 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">{tags}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="security-pipeline" className="bg-white py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="max-w-3xl">
              <p className="eyebrow-label text-[#4F46E5]">AI safety pipeline</p>
              <h2 className="heading-section mt-3">Mitigation is enforced <span className="text-slate-500">before and after generation</span></h2>
            </div>
            <div className="mt-10 grid gap-3 lg:grid-cols-[1fr_28px_1fr_28px_1fr_28px_1fr] lg:items-stretch">
              {[
                { icon: EyeOff, step: "Step 1", title: "Input Sanitization & PHI Redaction", text: "Detect and remove sensitive identifiers before inference." },
                { icon: SearchCheck, step: "Step 2", title: "Grounded Retrieval", text: "Retrieve evidence within a strict, approved context boundary." },
                { icon: LockKeyhole, step: "Step 3", title: "Constrained Schema Decoding", text: "Enforce typed, predictable output structures." },
                { icon: ShieldCheck, step: "Step 4", title: "Claim-to-Source Verification", text: "Verify claims, provenance, and confidence before delivery." },
              ].map(({ icon: Icon, step, title, text }, index) => (
                <div key={step} className="contents">
                  <article className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-5">
                    <div className="flex items-center justify-between">
                      <div className="grid size-9 place-items-center rounded-lg bg-[#4F46E5]/10 text-[#4F46E5]"><Icon size={17} /></div>
                      <span className="font-mono text-[9px] uppercase text-slate-400">{step}</span>
                    </div>
                    <h3 className="heading-card mt-5 min-h-12">{title}</h3>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{text}</p>
                  </article>
                  {index < 3 && <ArrowRight className="mx-auto rotate-90 self-center text-slate-300 lg:rotate-0" size={17} />}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#F7F8FA] py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <p className="eyebrow-label text-[#4F46E5]">Security FAQ</p>
                <h2 className="heading-section mt-3">Due diligence, <span className="text-slate-500">answered</span></h2>
                <p className="mt-5 max-w-md leading-7 text-slate-600">
                  Direct answers for security, clinical, legal, and infrastructure reviewers.
                </p>
                <ArchitectureReviewButton track="Security & Governance Review" className="mt-7 inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold transition hover:border-[#4F46E5]/40">
                  Request the Security Packet <ArrowRight size={15} />
                </ArchitectureReviewButton>
                <div><SecurityBriefDownload /></div>
              </div>
              <SecurityFaq />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
