"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, FileText, Scale, Headphones, ArrowRight } from "lucide-react";
import { useState } from "react";

const pipelines = [
  {
    id: "invoice",
    label: "Invoice & PO",
    icon: FileText,
    confidence: "99.8%",
    sourceTitle: "VENDOR INVOICE · INV-20481",
    sourceLines: [
      { id: "vendor", text: "Vendor: Northstar Industrial Supplies" },
      { id: "po", text: "Reference PO: PO-88319" },
      { id: "line1", text: "Precision bearings, 40 units @ $82.50 = $3,300.00" },
      { id: "total", text: "Subtotal $5,340.00 · Tax $427.20 · Total $5,767.20" },
    ],
    outputTitle: "ERP-ready JSON",
    fields: [
      { id: "vendor", label: "vendor_name", value: "\"Northstar Industrial Supplies\"" },
      { id: "po", label: "purchase_order", value: "\"PO-88319\"" },
      { id: "line1", label: "line_items[0].total", value: "3300.00" },
      { id: "total", label: "invoice_total", value: "5767.20" },
    ],
  },
  {
    id: "contract",
    label: "Contract & MSA",
    icon: Scale,
    confidence: "97.4%",
    sourceTitle: "MSA · SECTION 8.4 / 11.2",
    sourceLines: [
      { id: "indemnity", text: "Supplier shall indemnify Customer against third-party claims arising from negligent acts." },
      { id: "renewal", text: "The agreement renews automatically for successive twelve-month terms unless terminated." },
      { id: "notice", text: "Either party must provide 60 days written notice before the renewal date." },
      { id: "renewal-date", text: "Current term expires December 31, 2026." },
    ],
    outputTitle: "Risk summary JSON",
    fields: [
      { id: "indemnity", label: "indemnification", value: "\"uncapped_vendor_liability\"" },
      { id: "renewal", label: "renewal_type", value: "\"automatic\"" },
      { id: "notice", label: "termination_notice_days", value: "60" },
      { id: "renewal-date", label: "renewal_date", value: "\"2026-12-31\"" },
    ],
  },
  {
    id: "support",
    label: "Ops Triage",
    icon: Headphones,
    confidence: "96.9%",
    sourceTitle: "ESCALATION LOG · INC-7412",
    sourceLines: [
      { id: "issue", text: "EU production customers receive intermittent 503 errors during batch exports." },
      { id: "impact", text: "About 18 enterprise accounts are affected; finance month-end jobs are blocked." },
      { id: "cause", text: "API gateway reports connection pool saturation after the 14:00 deployment." },
      { id: "owner", text: "Escalated to Platform Infra and assigned P1 incident response." },
    ],
    outputTitle: "Ticket payload",
    fields: [
      { id: "issue", label: "root_cause_tag", value: "\"connection_pool_saturation\"" },
      { id: "impact", label: "severity", value: "\"P1\"" },
      { id: "owner", label: "assignment_group", value: "\"Platform_Infra\"" },
      { id: "issue", label: "jira_issue_type", value: "\"Production Incident\"" },
    ],
  },
];

export default function EnterpriseSandbox() {
  const [activeId, setActiveId] = useState("invoice");
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const active = pipelines.find((pipeline) => pipeline.id === activeId) ?? pipelines[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.10)]">
      <div className="flex overflow-x-auto border-b border-slate-200" role="tablist" aria-label="Enterprise workflow examples">
        {pipelines.map((pipeline) => {
          const Icon = pipeline.icon;
          return (
            <button
              type="button"
              key={pipeline.id}
              onClick={() => {
                setActiveId(pipeline.id);
                setHighlightId(null);
              }}
              role="tab"
              aria-selected={activeId === pipeline.id}
              aria-label={pipeline.label}
              className={`flex min-w-[190px] items-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition sm:min-w-0 sm:flex-1 sm:justify-center ${
                activeId === pipeline.id
                  ? "border-[#4F46E5] bg-[#4F46E5]/[0.03] text-[#4F46E5]"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon size={15} /> {pipeline.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="grid lg:grid-cols-2"
        >
          <div className="border-b border-slate-200 p-5 sm:p-7 lg:border-b-0 lg:border-r">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">Source document</span>
              <span className="rounded-full border border-slate-200 px-2 py-1 font-mono text-[9px] text-slate-400">SOURCE SAMPLE</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{active.sourceTitle}</p>
              <div className="mt-5 space-y-3">
                {active.sourceLines.map((line) => (
                  <p
                    key={line.id}
                    className={`rounded px-2 py-1.5 text-sm leading-6 text-slate-600 transition ${
                      highlightId === line.id
                        ? "bg-[#06B6D4]/15 text-slate-950 outline outline-1 outline-[#06B6D4]/25"
                        : ""
                    }`}
                  >
                    {line.text}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">{active.outputTitle}</span>
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                <CheckCircle2 size={11} /> Validated output
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#101827] p-5">
              <div className="mb-4 flex items-center gap-2 border-b border-white/[0.07] pb-3">
                <span className="size-2 rounded-full bg-emerald-400" />
                <span className="font-mono text-[10px] text-slate-400">schema.validation = passed</span>
              </div>
              <div className="space-y-2">
                {active.fields.map((field) => (
                  <button
                    type="button"
                    key={`${field.label}-${field.value}`}
                    onMouseEnter={() => setHighlightId(field.id)}
                    onMouseLeave={() => setHighlightId(null)}
                    onFocus={() => setHighlightId(field.id)}
                    onBlur={() => setHighlightId(null)}
                    onClick={() => setHighlightId(highlightId === field.id ? null : field.id)}
                    className={`grid w-full grid-cols-[minmax(120px,1fr)_minmax(120px,1.15fr)] gap-2 rounded-md px-3 py-2 text-left font-mono text-[11px] transition sm:text-xs ${
                      highlightId === field.id ? "bg-[#06B6D4]/10" : "hover:bg-white/[0.035]"
                    }`}
                  >
                    <span className="text-[#67d8f0]">{field.label}</span>
                    <span className="break-words text-slate-300">{field.value}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                <span className="font-mono text-[9px] text-slate-500">math_check / policy_check / provenance</span>
                <ArrowRight size={14} className="text-emerald-400" />
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
