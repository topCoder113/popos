import type { Metadata } from "next";
import { Activity, Boxes, GitBranch, Server } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import DeploymentTabs from "@/components/DeploymentTabs";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";

export const metadata: Metadata = {
  title: "MLOps & Private Deployment",
  description: "Domain-adapted fine-tuning, evaluation suites, drift monitoring, and private deployment.",
  alternates: { canonical: "/platform/mlops-deployment" },
};

export default function MLOpsDeploymentPage() {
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
                <p className="eyebrow-label text-[#67d8f0]">PLATFORM / MLOPS &amp; DEPLOYMENT</p>
                <h1 className="heading-hero mt-3">Domain-adapted models with <span className="text-slate-400">continuous proof</span></h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">Fine-tune with LoRA/QLoRA, gate releases through regression suites, monitor drift, and deploy where your data policy requires.</p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton track="Custom AI/ML Infrastructure" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold">Schedule Architecture Review</ArchitectureReviewButton>
                  <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4"><span className="text-slate-400">CLUSTER &amp; VPC TOPOLOGY</span><span className="text-emerald-400">NOMINAL</span></div>
                <div className="mt-5 space-y-3">
                  <div className="flex justify-between"><span className="text-slate-400">Deployment</span><span>Single-Tenant Private VPC</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Encryption</span><span>Deployment-specific</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Drift Baseline</span><span>Policy version 2026.12</span></div>
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">LoRA / QLoRA</p></div>
              <div><p className="heading-card text-white">Automated Regression Gates</p></div>
              <div><p className="heading-card text-white">Private VPC / Helm</p></div>
            </div>
          </div>
        </section>

        <section id="walkthrough" className="bg-[#FAFAFB] py-24 text-[#101827] lg:py-32">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <p className="eyebrow-label text-[#4F46E5]">Model lifecycle</p>
            <h2 className="heading-section mt-3">Fine-tune, evaluate, release, <span className="text-slate-500">and observe</span></h2>
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {[
                { icon: Boxes, title: "LoRA / QLoRA Adaptation", text: "Parameter-efficient domain adaptation for terminology, schema, and workflow behavior." },
                { icon: GitBranch, title: "Regression Evaluation Suites", text: "Held-out task benchmarks, schema validity gates, citation precision, and policy test matrices." },
                { icon: Activity, title: "Continuous Drift Monitoring", text: "Detect distribution, confidence, provenance, and performance drift before release impact." },
              ].map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-xl border border-slate-200/90 bg-white p-6">
                  <Icon size={18} className="text-[#4F46E5]" />
                  <h3 className="heading-card mt-5">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{text}</p>
                </article>
              ))}
            </div>

            <div className="mt-16">
              <p className="eyebrow-label text-[#4F46E5]">Deployment topologies</p>
              <h2 className="heading-section mt-3">Run inside the <span className="text-slate-500">boundary you control</span></h2>
              <div className="mt-8"><DeploymentTabs /></div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-xl border border-slate-200/90 bg-white p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3"><Server size={18} className="text-[#4F46E5]" /><p className="text-sm text-slate-600">Architecture review for GPU capacity, private networking, identity, and observability.</p></div>
              <ArchitectureReviewButton track="Custom AI/ML Infrastructure" className="flex h-11 items-center gap-2 rounded-md bg-[#4F46E5] px-4 text-sm font-semibold text-white">Plan Deployment</ArchitectureReviewButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
