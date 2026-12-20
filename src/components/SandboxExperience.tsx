"use client";

import { useState } from "react";
import { Activity, ArrowDown, Braces, FileJson2 } from "lucide-react";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import ClinicalSandbox from "@/components/ClinicalSandbox";

const schemaModes = [
  {
    id: "cardiology",
    title: "HL7 FHIR R4 Bundle",
    detail: "Clinical note → typed FHIR resources",
    icon: Activity,
  },
  {
    id: "oncology",
    title: "SNOMED-CT / ICD-10 Coding",
    detail: "Pathology report → terminology-linked concepts",
    icon: Braces,
  },
  {
    id: "vendor-msa",
    title: "Enterprise Contract JSON",
    detail: "Vendor MSA → structured contract fields",
    icon: FileJson2,
  },
];

export default function SandboxExperience() {
  const [activeScenarioId, setActiveScenarioId] = useState(schemaModes[0].id);

  function launchWorkbench(scenarioId?: string) {
    if (scenarioId) setActiveScenarioId(scenarioId);
    document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main>
      <section className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] py-12 text-[#FAFAFB] lg:py-20">
        <div className="bg-arch-grid absolute inset-0" />
        <div className="hero-spotlight absolute inset-0" />

        <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="eyebrow-label text-[#67d8f0]">INTERACTIVE SANDBOX</p>
              <h1 className="heading-hero mt-4 max-w-3xl">
                Test deterministic extraction on live schemas
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Edit sample documents, inspect schema-shaped output, and trace each extracted field to its source.
                This clinical workbench runs browser-side regex and shape checks on synthetic examples; it is not a production clinical AI service or complete FHIR validator.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => launchWorkbench()}
                  className="flex h-12 items-center justify-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Launch Workbench <ArrowDown size={16} />
                </button>
                <ArchitectureReviewButton className="flex h-12 items-center justify-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/[0.05]">
                  Schedule Architecture Review
                </ArchitectureReviewButton>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 font-mono text-xs sm:p-6 lg:col-span-6">
              <div className="mb-4 border-b border-slate-800 pb-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Supported Schemas &amp; Pipelines
                </p>
                <p className="mt-2 text-xs text-slate-500">Choose a mode to jump into its sample</p>
              </div>
              <div className="space-y-2">
                {schemaModes.map(({ id, title, detail, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={activeScenarioId === id}
                    onClick={() => launchWorkbench(id)}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition sm:p-4 ${
                      activeScenarioId === id
                        ? "border-[#4F46E5]/50 bg-[#4F46E5]/[0.09]"
                        : "border-slate-800 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-950/80"
                    }`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-md border border-slate-700 bg-slate-900 text-[#67d8f0]">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-100">{title}</span>
                      <span className="mt-1 block text-[11px] leading-5 text-slate-400">{detail}</span>
                    </span>
                    <ArrowDown size={14} className="shrink-0 -rotate-45 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto mt-12 grid w-full max-w-6xl grid-cols-1 gap-8 border-t border-slate-800/80 px-4 pt-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-slate-300">Browser-side extraction demonstration</p>
          <p className="text-sm font-medium text-slate-300">Structured output shape checks</p>
          <p className="text-sm font-medium text-slate-300">Synthetic source tracing</p>
        </div>
      </section>

      <section id="workbench" className="scroll-mt-24 bg-[#FAFAFB] py-12 text-[#101827] sm:py-16 lg:py-20">
        <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
          <div className="mb-8 max-w-3xl">
            <p className="eyebrow-label text-[#4F46E5]">Extraction workbench</p>
            <h2 className="heading-section mt-3">Inspect source-linked output</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Select a preset, edit its source, or hover an extracted field to follow its provenance.
            </p>
          </div>
          <ClinicalSandbox
            key={activeScenarioId}
            initialScenarioId={activeScenarioId}
            onScenarioChange={setActiveScenarioId}
          />
        </div>
      </section>
    </main>
  );
}
