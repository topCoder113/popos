"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "Will clinIQ execute a BAA?",
    answer: "A Business Associate Agreement may be available for an approved deployment and covered-data scope. Availability and terms require contractual authorization and review; no BAA should be assumed until executed.",
  },
  {
    question: "Where can I review your sub-processors?",
    answer: "Sub-processors are documented with service purpose, hosting region, data categories, and contractual safeguards. Customer-specific lists are available through the security review process.",
  },
  {
    question: "How often do you conduct penetration testing?",
    answer: "Testing cadence and scope depend on the deployment and contractual arrangement. Requests for current security review evidence should identify the relevant environment and report date.",
  },
  {
    question: "Where are models hosted?",
    answer: "Workloads can run in a customer-owned VPC, an air-gapped on-premise Kubernetes cluster, or a dedicated managed cloud tenant. Hosting regions and model locations are defined in the deployment architecture.",
  },
];

export default function SecurityFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {faqs.map((faq, index) => {
        const open = openIndex === index;
        return (
          <div key={faq.question} className="border-b border-slate-200 last:border-b-0">
            <button
              type="button"
              onClick={() => setOpenIndex(open ? null : index)}
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-7"
              aria-expanded={open}
              aria-controls={`security-faq-answer-${index}`}
            >
              <span className="text-sm font-semibold text-[#101827] sm:text-base">{faq.question}</span>
              <ChevronDown
                size={18}
                className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180 text-[#4F46E5]" : ""}`}
              />
            </button>
            {open && (
              <div id={`security-faq-answer-${index}`} className="px-5 pb-5 sm:px-7">
                <p className="max-w-3xl text-sm leading-7 text-slate-600">{faq.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
