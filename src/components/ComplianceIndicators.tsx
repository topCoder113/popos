const indicators = [
  "Security architecture review",
  "Deployment-dependent controls",
  "HL7 FHIR R4",
  "Standards-based workflows",
];

export default function ComplianceIndicators() {
  return (
    <ul aria-label="Compliance and interoperability indicators" className="flex flex-wrap gap-2.5">
      {indicators.map((indicator) => (
        <li
          key={indicator}
          className="rounded-full border border-slate-700/80 bg-white/[0.03] px-3.5 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-slate-300 sm:text-xs"
        >
          {indicator}
        </li>
      ))}
    </ul>
  );
}
