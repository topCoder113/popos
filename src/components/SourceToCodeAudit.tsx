"use client";

import { useState } from "react";
import { CheckCircle2, FileText } from "lucide-react";

const samples = {
  "Cardiology Discharge Note": [
    { id: "hf", system: "ICD-10-CM", code: "I50.9", label: "Heart failure, unspecified", sentence: "History of congestive heart failure with preserved ejection fraction." },
    { id: "dm", system: "ICD-10-CM", code: "E11.9", label: "Type 2 diabetes mellitus", sentence: "The patient has type 2 diabetes mellitus, managed with metformin." },
    { id: "htn", system: "SNOMED CT", code: "38341003", label: "Hypertensive disorder", sentence: "Blood pressure remains elevated despite twice-daily antihypertensive therapy." },
  ],
  "Oncology Pathology Report": [
    { id: "hist", system: "SNOMED CT", code: "399646007", label: "Ductal carcinoma in situ", sentence: "Sections show ductal carcinoma in situ, nuclear grade 2, involving 8 mm." },
    { id: "margin", system: "SNOMED CT", code: "405738005", label: "Tumor-free margin", sentence: "Ink-negative margins are present, with the closest margin 3 mm from the lesion." },
  ],
  "Enterprise Vendor MSA": [
    { id: "renewal", system: "Contract field", code: "renewal_date", label: "Automatic renewal date", sentence: "The agreement renews automatically for twelve-month terms unless notice is given 60 days before the renewal date." },
    { id: "indemnity", system: "Contract field", code: "indemnification", label: "Mutual indemnification", sentence: "Each party indemnifies the other against third-party claims arising from its negligent acts or omissions." },
  ],
};

export default function SourceToCodeAudit() {
  const [activeId, setActiveId] = useState<string | null>("hf");
  const [sample, setSample] = useState("Cardiology Discharge Note");
  const codes = samples[sample as keyof typeof samples];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.10)]">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Sample Case</span>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Clinical audit samples">
          {Object.keys(samples).map((item) => (
            <button key={item} type="button" role="tab" aria-selected={sample === item} onClick={() => { setSample(item); setActiveId(samples[item as keyof typeof samples][0].id); }} className={`rounded-md border px-3 py-2 text-[10px] font-semibold ${sample === item ? "border-[#4F46E5] bg-[#4F46E5]/5 text-[#4F46E5]" : "border-slate-200 text-slate-500"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="grid border-b border-slate-200 sm:grid-cols-2">
        <div className="border-b border-slate-200 px-5 py-4 sm:border-b-0 sm:border-r">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">01 · Source note</span>
        </div>
        <div className="px-5 py-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">02 · Extracted clinical concepts</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2">
        <div className="min-h-[330px] border-b border-slate-200 p-5 sm:border-b-0 sm:border-r sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <FileText size={16} className="text-[#4F46E5]" /> Progress note
            </div>
            <span className="font-mono text-[10px] text-slate-400">SHARED DOC 0842</span>
          </div>
          <div className="space-y-4 text-sm leading-7 text-slate-600">
            {codes.map((item) => (
              <p
                key={item.id}
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(item.id)}
                tabIndex={0}
                className={`rounded px-1 transition ${
                  activeId === item.id
                    ? "bg-[#4F46E5]/10 text-slate-950 outline outline-1 outline-[#4F46E5]/20"
                    : ""
                }`}
              >
                {item.sentence}
              </p>
            ))}
          </div>
        </div>

        <div className="min-h-[330px] p-5 sm:p-6">
          <div className="mb-3 flex justify-end">
            <span className="font-mono text-[9px] text-slate-400">
              {codes.length} verified source concepts
            </span>
          </div>
          <div className="space-y-3">
            {codes.map((item) => (
              <button
                type="button"
                key={item.id}
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(item.id)}
                onClick={() => setActiveId(activeId === item.id ? null : item.id)}
                className={`w-full rounded-lg border p-4 text-left transition ${
                  activeId === item.id
                    ? "border-[#4F46E5]/35 bg-[#4F46E5]/[0.05]"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#4F46E5]">{item.code}</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">{item.label}</p>
                  </div>
                  <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                    <CheckCircle2 size={11} /> Source-linked
                  </span>
                </div>
                <p className="mt-3 text-[10px] uppercase tracking-[0.12em] text-slate-400">{item.system}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
