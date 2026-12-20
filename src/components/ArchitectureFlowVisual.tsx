"use client";

import { motion } from "framer-motion";
import { useState } from "react";

const nodes = [
  { id: "hl7", x: 55, y: 72, w: 150, h: 58, title: "HL7 / FHIR", detail: "Streaming feeds", spec: "FHIR R4 · AES-256" },
  { id: "pdf", x: 55, y: 166, w: 150, h: 58, title: "Unstructured PDFs", detail: "Layout + OCR", spec: "Workload-dependent" },
  { id: "db", x: 55, y: 260, w: 150, h: 58, title: "Enterprise DBs", detail: "Snowflake · APIs", spec: "Private networking" },
  { id: "guard", x: 285, y: 166, w: 190, h: 78, title: "De-ID & Guardrails", detail: "Policy Engine", spec: "Zero-Retention" },
  { id: "json", x: 555, y: 72, w: 160, h: 58, title: "Validated JSON", detail: "Typed schemas", spec: "Schema validation" },
  { id: "rag", x: 555, y: 166, w: 160, h: 58, title: "Citation-Backed RAG", detail: "Hybrid retrieval", spec: "Chunk provenance" },
  { id: "audit", x: 555, y: 260, w: 160, h: 58, title: "Immutable Audit", detail: "Model + source lineage", spec: "Append-only logs" },
];

export default function ArchitectureFlowVisual() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0D1320]/95 ring-1 ring-inset ring-white/[0.04] shadow-[0_24px_80px_rgba(0,0,0,0.38)]">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Reference architecture</span>
        <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-emerald-300"><span className="size-1.5 rounded-full bg-emerald-400" /> Policy gate active</span>
      </div>
      <div className="bg-dot-matrix p-3">
        <svg viewBox="0 0 770 390" className="h-auto w-full" role="img" aria-label="Data pipeline architecture from source systems through guardrails to validated outputs">
          <g fill="none" stroke="rgba(148,163,184,.16)" strokeWidth="1.5">
            <motion.path d="M205 101 C240 101 240 205 285 205" initial={{ pathLength: 0.2 }} animate={{ pathLength: 1 }} />
            <motion.path d="M205 195 C240 195 250 205 285 205" initial={{ pathLength: 0.2 }} animate={{ pathLength: 1 }} />
            <motion.path d="M205 289 C240 289 240 205 285 205" initial={{ pathLength: 0.2 }} animate={{ pathLength: 1 }} />
            <motion.path d="M475 205 C510 205 510 101 555 101" />
            <motion.path d="M475 205 C515 205 515 195 555 195" />
            <motion.path d="M475 205 C510 205 510 289 555 289" />
          </g>
          {[0, 1, 2, 3, 4, 5].map((pulse) => (
            <motion.circle
              key={pulse}
              r="3"
              fill={pulse > 2 ? "#06B6D4" : "#818CF8"}
              initial={{ offsetDistance: "0%" }}
              animate={{ offsetDistance: "100%" }}
              transition={{ duration: 3.4, repeat: Infinity, delay: pulse * 0.55, ease: "linear" }}
              style={{ offsetPath: `path('${pulse < 3 ? "M205 195 C240 195 250 205 285 205" : pulse === 3 ? "M475 205 C510 205 510 101 555 101" : pulse === 4 ? "M475 205 C515 205 515 195 555 195" : "M475 205 C510 205 510 289 555 289"}')` }}
            />
          ))}
          {nodes.map((node) => (
            <g
              key={node.id}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(node.id)}
              onBlur={() => setHovered(null)}
              tabIndex={0}
              role="button"
              aria-label={`${node.title}: ${node.spec}`}
              style={{ cursor: "pointer", outline: "none" }}
            >
              <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="10" fill={hovered === node.id ? "#161E31" : "#111827"} stroke={hovered === node.id ? "#4F46E5" : "rgba(148,163,184,.16)"} strokeWidth="1" />
              <rect x={node.x + 10} y={node.y + 10} width={4} height={node.h - 20} rx="2" fill={node.id === "guard" ? "#06B6D4" : "#4F46E5"} />
              <text x={node.x + 24} y={node.y + 26} fill="#FAFAFB" fontSize="12" fontWeight="600" fontFamily="Inter, sans-serif">{node.title}</text>
              <text x={node.x + 24} y={node.y + 44} fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">{node.detail}</text>
              {hovered === node.id && (
                <g>
                  <rect x={node.x + node.w / 2 - 70} y={node.y - 40} width="140" height="28" rx="7" fill="#05070C" stroke="rgba(6,182,212,.35)" />
                  <text x={node.x + node.w / 2} y={node.y - 22} textAnchor="middle" fill="#67D8F0" fontSize="9" fontFamily="JetBrains Mono, monospace">{node.spec}</text>
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
