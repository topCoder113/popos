"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

const claims = [
  {
    id: "medication",
    label: "Medication Order",
    summary: "Continue lisinopril 10 mg once daily.",
    source: "Continue lisinopril 10 mg once daily; monitor blood pressure at the next visit.",
  },
  {
    id: "follow-up",
    label: "Follow-Up Plan",
    summary: "Repeat BMP within 14 days.",
    source: "Repeat BMP within 14 days after discharge to assess renal function and potassium.",
  },
];

export default function CitationPreview() {
  const [activeId, setActiveId] = useState("medication");
  const active = claims.find((claim) => claim.id === activeId) ?? claims[0];

  return (
    <div className="mt-7 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Citation claims">
        {claims.map((claim) => (
          <button
            type="button"
            key={claim.id}
            role="tab"
            aria-selected={activeId === claim.id}
            onClick={() => setActiveId(claim.id)}
            className={`rounded-md border px-3 py-2 text-xs font-semibold transition ${
              activeId === claim.id
                ? "border-[#4F46E5] bg-white text-[#4F46E5]"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
            }`}
          >
            {claim.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-slate-200 bg-white p-3">
          <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">Source excerpt · Discharge note</p>
          <p className="mt-2 text-xs leading-6 text-slate-700">
            Patient discharged with hypertension plan.{" "}
            <mark className="rounded bg-[#06B6D4]/15 px-1 text-slate-950">{active.source}</mark>
          </p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-3">
          <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">Generated summary</p>
          <p className="mt-2 flex items-start gap-2 text-xs leading-6 text-slate-800">
            <CheckCircle2 size={14} className="mt-1 shrink-0 text-emerald-600" /> {active.summary}
          </p>
          <p className="mt-3 font-mono text-[9px] text-slate-400">Cited from source note §3 · verified</p>
        </div>
      </div>
    </div>
  );
}
