"use client";

import { useState } from "react";
import { ArrowRight, Check, FileJson, FileText, Network, Search } from "lucide-react";

const modes = {
  fhir: {
    source: "Unstructured Clinical Note",
    target: "HL7 FHIR R4 JSON",
    sourceIcon: FileText,
    targetIcon: FileJson,
  },
  rag: {
    source: "Enterprise Docs",
    target: "Citation-Backed RAG",
    sourceIcon: Search,
    targetIcon: Network,
  },
};

export default function PipelineVisualizer() {
  const [active, setActive] = useState<keyof typeof modes>("fhir");
  const [sample, setSample] = useState("Cardiology Discharge Note");
  const mode = modes[active];
  const SourceIcon = mode.sourceIcon;
  const TargetIcon = mode.targetIcon;

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0D1320]/95 shadow-[0_24px_80px_rgba(0,0,0,0.38)]">
      <div className="flex flex-col gap-3 border-b border-white/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Sample case</span>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pipeline sample cases">
          {["Cardiology Discharge Note", "Oncology Pathology Report", "Enterprise Vendor MSA"].map((item) => (
            <button key={item} type="button" role="tab" aria-selected={sample === item} onClick={() => setSample(item)} className={`rounded-md border px-2 py-1.5 text-[10px] ${sample === item ? "border-[#06B6D4]/40 bg-[#06B6D4]/10 text-[#67d8f0]" : "border-white/10 text-slate-400"}`}>
              {item.replace("Discharge Note", "Note").replace("Pathology Report", "Pathology").replace("Enterprise Vendor MSA", "Vendor MSA")}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 border-b border-white/[0.07]" role="tablist" aria-label="Pipeline examples">
        <button
          type="button"
          onClick={() => setActive("fhir")}
          role="tab"
          aria-selected={active === "fhir"}
          aria-label="Clinical note to HL7 FHIR R4 pipeline"
          className={`border-b-2 px-3 py-4 text-left text-xs font-medium transition ${
            active === "fhir" ? "border-[#06B6D4] bg-[#06B6D4]/[0.05] text-white" : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          Clinical → FHIR
        </button>
        <button
          type="button"
          onClick={() => setActive("rag")}
          role="tab"
          aria-selected={active === "rag"}
          aria-label="Enterprise documents to citation-backed RAG pipeline"
          className={`border-b-2 px-3 py-4 text-left text-xs font-medium transition ${
            active === "rag" ? "border-[#4F46E5] bg-[#4F46E5]/[0.08] text-white" : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          Docs → RAG
        </button>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Complete sample pipeline</span>
          <span className="rounded-full border border-slate-700 px-2 py-1 font-mono text-[9px] text-slate-400">SCHEMA EXAMPLE</span>
        </div>

        <div className="grid items-center gap-3 sm:grid-cols-[1fr_28px_1fr]">
          <div className="min-h-32 rounded-lg border border-white/[0.08] bg-[#111827] p-4">
            <SourceIcon size={18} className={active === "fhir" ? "text-[#06B6D4]" : "text-[#8B83F6]"} />
            <p className="mt-5 text-[10px] uppercase tracking-[0.14em] text-slate-500">Input</p>
            <p className="mt-1 text-sm font-medium text-slate-200">{mode.source}</p>
            {active === "fhir" ? (
              <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-500">“Patient reports persistent fatigue and…</p>
            ) : (
              <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-500">Policy.pdf · Contract.docx · SOP_42.md</p>
            )}
          </div>

          <div className="flex items-center justify-center">
            <ArrowRight size={18} className="rotate-90 text-slate-600 sm:rotate-0" />
          </div>

          <div className="min-h-32 rounded-lg border border-white/[0.08] bg-[#111827] p-4">
            <TargetIcon size={18} className="text-[#06B6D4]" />
            <p className="mt-5 text-[10px] uppercase tracking-[0.14em] text-slate-500">Output</p>
            <p className="mt-1 text-sm font-medium text-slate-200">{mode.target}</p>
            {active === "fhir" ? (
              <div className="mt-3 space-y-1 font-mono text-[10px] text-slate-500">
                <p><span className="text-[#06B6D4]">“resourceType”</span>: “Observation”</p>
                <p><span className="text-[#06B6D4]">“status”</span>: “final”</p>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <Check size={12} className="text-emerald-400" /> 3 sources verified
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-md border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
          <span className="font-mono text-[10px] text-slate-500">{sample} · {active === "fhir" ? "FHIR R4 validated" : "Citations verified"}</span>
          <span className="font-mono text-xs text-emerald-300">{active === "fhir" ? "0.982" : "0.947"}</span>
        </div>
      </div>
    </div>
  );
}
