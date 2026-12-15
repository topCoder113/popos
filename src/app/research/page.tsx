import { BarChart3, BookOpen } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ResearchLibrary from "@/components/ResearchLibrary";
import { researchArticles } from "@/data/researchArticles";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Research & Benchmarks",
  description: "Empirical research across clinical and enterprise AI systems.",
  alternates: { canonical: "/research" },
  openGraph: {
    title: "clinIQ Research & Benchmarks",
    description: "Empirical ML, RAG, clinical NLP, safety, and evaluation research.",
    url: "/research",
  },
};

export default function ResearchPage() {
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
                <p className="eyebrow-label text-[#67d8f0]">RESEARCH &amp; BENCHMARKS</p>
                <h1 className="heading-hero max-w-[900px] text-[#FAFAFB]">
                  Empirical Validation Across <span className="text-slate-400">Clinical &amp; Enterprise Domains</span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Peer-reviewed methodologies, domain-specific evaluation benchmarks, and architectural deep dives from our ML and Medical Informatics teams.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a href="#publications" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold">Browse Publications</a>
                  <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4"><span className="text-slate-400">BENCHMARK TELEMETRY</span><span className="text-emerald-400">HOLDOUT SET</span></div>
                <div className="mt-5 space-y-3">
                  <div className="flex justify-between"><span className="text-slate-400">Clinical Coding Precision</span><span>94.0%</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Enterprise JSON Recall</span><span>94.0%</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Citation Precision</span><span className="text-emerald-400">98.7%</span></div>
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">94.2% Clinician Agreement</p></div>
              <div><p className="heading-card text-white">98.7% Citation Precision</p></div>
              <div><p className="heading-card text-white">6 Technical Reports</p></div>
            </div>
          </div>
        </section>

        <section id="publications" className="bg-[#FAFAFB] py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow-label text-[#4F46E5]">Technical publications</p>
                <h2 className="heading-section mt-3">Research <span className="text-slate-500">library</span></h2>
              </div>
              <BookOpen size={22} className="mb-1 hidden text-slate-300 sm:block" />
            </div>
            <div className="mt-8"><ResearchLibrary publications={researchArticles} /></div>
          </div>
        </section>

        <section className="border-y border-slate-200/90 bg-[#0B0F19] py-24 text-white lg:py-32">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:px-8">
            <figure className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <Image
                src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=88"
                alt="Bright modern engineering workspace for technical research"
                fill
                sizes="(max-width: 1024px) 100vw, 52vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 px-4 py-3 text-[10px] font-mono uppercase tracking-[0.12em] text-slate-600 backdrop-blur-sm">
                Evaluation environment
              </figcaption>
            </figure>
            <div>
              <p className="eyebrow-label text-[#67d8f0]">Evidence before claims</p>
              <h2 className="heading-section mt-3">Benchmarks designed to survive <span className="text-slate-400">production scrutiny</span></h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-400">Held-out corpora, expert review, and deployment-level metrics inform every research release.</p>
            </div>
          </div>
        </section>

        <section id="featured-benchmark" className="bg-white py-20 text-[#101827] lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FAFAFB]">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#4F46E5]">Featured benchmark</p>
                  <h2 className="heading-card mt-2">Precision &amp; recall gains across domain tasks</h2>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-medium text-slate-500">
                  <span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-[#4F46E5]" /> Domain-adapted + guardrails</span>
                  <span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-slate-300" /> Zero-shot frontier LLM</span>
                </div>
              </div>

              <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[1fr_1fr]">
                {[
                  {
                    title: "Clinical Coding",
                    subtitle: "ICD-10 / SNOMED CT",
                    baselinePrecision: 68,
                    baselineRecall: 61,
                    optimizedPrecision: 94,
                    optimizedRecall: 91,
                  },
                  {
                    title: "Enterprise JSON",
                    subtitle: "Financial / legal extraction",
                    baselinePrecision: 72,
                    baselineRecall: 66,
                    optimizedPrecision: 97,
                    optimizedRecall: 94,
                  },
                ].map((benchmark) => (
                  <div key={benchmark.title} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="heading-card">{benchmark.title}</h3>
                        <p className="mt-1 text-xs text-slate-400">{benchmark.subtitle}</p>
                      </div>
                      <BarChart3 size={18} className="text-slate-300" />
                    </div>

                    <div className="mt-7 space-y-5">
                      {[
                        ["Precision", benchmark.baselinePrecision, benchmark.optimizedPrecision],
                        ["Recall", benchmark.baselineRecall, benchmark.optimizedRecall],
                      ].map(([label, baseline, optimized]) => (
                        <div key={String(label)}>
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-600">{label}</span>
                            <span className="font-mono text-xs font-semibold text-[#4F46E5]">{optimized}%</span>
                          </div>
                          <div className="space-y-1.5">
                            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full bg-[#4F46E5]" style={{ width: `${optimized}%` }} />
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full bg-slate-300" style={{ width: `${baseline}%` }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="border-t border-slate-200 px-5 py-4 text-[10px] leading-5 text-slate-400 sm:px-7">
                Evaluations use held-out, expert-reviewed corpora. Precision and recall vary by schema, terminology version, and deployment configuration.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
