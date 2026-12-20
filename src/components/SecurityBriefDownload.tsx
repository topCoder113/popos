"use client";

import { Download } from "lucide-react";

const brief = `# clinIQ Security & Governance Architecture Brief

## Security Summary

- Encryption at rest: AES-256
- Encryption in transit: TLS 1.3
- Customer-managed encryption keys (CMEK): Supported in applicable deployment models
- Identity: SSO/SAML 2.0 and granular role-based access control
- Private networking: Supported in VPC, on-premise, and dedicated cloud deployments

## Deployment-specific retention policy

- Retention, deletion, logging, and provider settings are deployment-specific.
- Customer commitments should be documented in the applicable agreement and deployment review.
- The reference architecture can include ephemeral processing and policy metadata retained for audit.
- No blanket retention or no-training statement should be relied on without a documented deployment scope.

## De-Identification

- Built-in detection and transformation pipelines support Safe Harbor and Expert Determination workflows.
- Direct identifiers, quasi-identifiers, dates, names, and rare-value patterns are reviewed under policy.
- De-identification is a risk-management process and does not replace organizational determination requirements.

## AI Safety

- Input sanitization and PHI redaction
- Strict context boundaries for grounded retrieval
- Constrained schema decoding
- Claim-to-source verification before delivery
- Confidence-calibrated human-in-the-loop routing

## Regulatory and contractual review checklist

- [ ] Applicable HIPAA architecture and responsibilities reviewed
- [ ] Mutual BAA executed when required and authorized before covered-data processing
- [ ] Data flow and system inventory reviewed
- [ ] Minimum necessary access controls configured
- [ ] Encryption and key ownership approved
- [ ] Sub-processors reviewed
- [ ] Retention and deletion rules configured
- [ ] Incident response and breach procedures confirmed
- [ ] Penetration test evidence reviewed
- [ ] Logging and audit scope approved

## Audit and Governance

- Immutable, time-stamped audit events
- Model and configuration version lineage
- Source document and chunk provenance
- Generated output lineage
- Policy and retention class identification

This document is an architecture summary for IT security review, not a certification or compliance determination. Final representations depend on the contracted deployment, controls, and independent assessments.
`;

export default function SecurityBriefDownload() {
  const download = () => {
    const blob = new Blob([brief], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "Security-Governance-Architecture-Brief.md";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={download}
      className="mt-3 inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold transition hover:border-[#4F46E5]/40"
      aria-label="Download Security and Governance Architecture Brief"
    >
      <Download size={15} /> Download Security &amp; Governance Brief
    </button>
  );
}
