export interface ResearchArticle {
  slug: string;
  title: string;
  category: "Medical Informatics" | "ML Systems & RAG" | "Safety & Evaluation";
  publishedAt: string;
  readTime: string;
  authors: string[];
  abstract: string;
  keyMetrics: { label: string; value: string }[];
  sections: {
    heading: string;
    body: string[];
    codeSnippet?: string;
    callout?: string;
  }[];
}

export const researchArticles: ResearchArticle[] = [
  {
    slug: "automated-hl7-fhir-r4-mapping",
    title: "Benchmarking Automated HL7 FHIR R4 Mapping Against Clinician Gold Standards",
    category: "Medical Informatics",
    publishedAt: "2026-12-04",
    readTime: "12 min read",
    authors: ["Clinical NLP Systems", "Medical Informatics Research"],
    abstract: "A multi-site evaluation of standards-based clinical concept extraction, normalization, and resource generation across de-identified longitudinal records.",
    keyMetrics: [
      { label: "FHIR Resource Precision", value: "96.8%" },
      { label: "Clinician Agreement", value: "94.2%" },
      { label: "Mapping Audit Rate", value: "100%" },
    ],
    sections: [
      { heading: "Study Design", body: ["We evaluated narrative-to-resource mapping on de-identified cardiology, oncology, and primary-care notes. An expert panel of three clinicians reviewed each candidate resource against the source text and an established coding guide.", "The pipeline first identifies clinical entities, resolves context and negation, maps concepts to controlled terminologies, and emits FHIR R4 resources with source spans retained in the audit graph."], callout: "Held-out records were excluded from prompt tuning and terminology calibration." },
      { heading: "FHIR R4 Resource Contract", body: ["Constrained decoding limits output to approved profiles and required fields. Resource references are resolved only after a normalized concept passes confidence and provenance checks."], codeSnippet: `{
  "resourceType": "Observation",
  "status": "final",
  "code": {
    "coding": [{
      "system": "http://snomed.info/sct",
      "code": "38341003",
      "display": "Hypertensive disorder"
    }]
  },
  "subject": { "reference": "Patient/example" },
  "sourceSpan": { "start": 1842, "end": 1901 }
}` },
      { heading: "Error Analysis", body: ["The largest residual errors occurred in temporal relationships and differential diagnoses that were not explicitly established as present. These cases were routed to human review rather than emitted with uncertain patient-level assertions.", "Terminology normalization improved resource precision, but evidence provenance remained the dominant reliability signal for clinician acceptance."], callout: "Unknown or conflicting concepts are not silently normalized to the most similar code." },
    ],
  },
  {
    slug: "sub-400ms-schema-extraction",
    title: "Sub-400ms Schema-Enforced Extraction on Multi-Page Financial & Legal PDFs",
    category: "ML Systems & RAG",
    publishedAt: "2026-11-18",
    readTime: "9 min read",
    authors: ["Enterprise ML Systems"],
    abstract: "Benchmarks for layout-aware parsing and constrained decoding across dense tables, contracts, statements, and structured downstream schemas.",
    keyMetrics: [
      { label: "p95 Extraction Latency", value: "380ms" },
      { label: "Schema Validity", value: "99.94%" },
      { label: "Line-Item Accuracy", value: "98.1%" },
    ],
    sections: [
      { heading: "Pipeline and Measurement", body: ["We measured end-to-end extraction on 2,400 multi-page PDFs containing invoices, purchase orders, credit agreements, and legal service statements. Timing begins at OCR/layout ingestion and ends after schema validation.", "The hot path separates document classification, region routing, bounded generation, arithmetic validation, and provenance attachment."], callout: "Latency measurements exclude cold-start model initialization and client network upload." },
      { heading: "Constrained JSON Contract", body: ["A compiled Pydantic schema is converted to a constrained decoding grammar. This prevents invalid field names and incompatible types while preserving fields that require downstream human review."], codeSnippet: `class InvoiceLine(BaseModel):
    sku: str
    quantity: Decimal
    unit_price: Decimal
    line_total: Decimal

class Invoice(BaseModel):
    vendor_name: str
    purchase_order: str | None
    currency: Literal["USD", "EUR", "GBP"]
    line_items: list[InvoiceLine]

# Generation is grammar-constrained to Invoice.
# Arithmetic validation runs after decoding:
# line_total == quantity * unit_price` },
      { heading: "Where Latency Was Recovered", body: ["The largest gains came from region-scoped OCR, cached document embeddings, batched table repair, and early rejection of type-invalid generations. Page-level parallelism reduced variance without replacing document-level validation.", "Post-generation arithmetic and policy checks remained deterministic and did not rely on an additional model call."] },
    ],
  },
  {
    slug: "deterministic-clinical-citation-tracing",
    title: "Deterministic Citation Tracing: Eliminating Unattributed Claims in Clinical NLP",
    category: "Safety & Evaluation",
    publishedAt: "2026-10-29",
    readTime: "10 min read",
    authors: ["AI Safety", "Clinical NLP Systems"],
    abstract: "An evidence-linked generation framework that rejects unsupported claims and maintains chunk-level provenance through final response delivery.",
    keyMetrics: [
      { label: "Citation Precision", value: "98.7%" },
      { label: "Unsupported Claim Rate", value: "0.8%" },
      { label: "Claim Coverage", value: "99.1%" },
    ],
    sections: [
      { heading: "Claim-Level Provenance", body: ["A response is divided into atomic claims and evaluated against only approved source chunks. Each claim must identify a supporting span with compatible clinical context, polarity, temporality, and patient identity.", "Claims without sufficient evidence are rewritten, marked as indeterminate, or sent to a human reviewer."], callout: "The verifier does not infer support from semantic similarity alone." },
      { heading: "Verifier Decision Contract", body: ["The delivery gate emits a deterministic schema before a user-facing response is committed."], codeSnippet: `{
  "claim": "Patient has type 2 diabetes mellitus",
  "status": "supported",
  "source": {
    "documentId": "note-0842",
    "spanStart": 412,
    "spanEnd": 468
  },
  "confidence": 0.982,
  "deliveryAction": "approved"
}` },
      { heading: "Failure Modes and Routing", body: ["The strongest predictor of failure was conflicting evidence across encounters. We therefore separate recency, active/probable status, negation, and historical status before generating a clinical assertion.", "Abstention and human review are treated as valid outcomes rather than reduced-quality fallbacks."] },
    ],
  },
  {
    slug: "phi-deidentification-ehr-cohorts",
    title: "Zero-Data-Retention De-Identification Pipelines for Longitudinal EHR Cohorts",
    category: "Medical Informatics",
    publishedAt: "2026-09-22",
    readTime: "14 min read",
    authors: ["Privacy Engineering", "Medical Informatics Research"],
    abstract: "Safe Harbor and Expert Determination methods for preserving analytical utility while protecting identity in large, linked EHR datasets.",
    keyMetrics: [
      { label: "Direct Identifier Recall", value: "99.6%" },
      { label: "Clinical Token Retention", value: "97.4%" },
      { label: "Cross-Encounter Consistency", value: "98.9%" },
    ],
    sections: [
      { heading: "De-Identification Architecture", body: ["The pipeline identifies direct identifiers, quasi-identifiers, rare phrases, and cross-document references before an external model sees a record. A quarantine stage retains uncertain matches for deterministic policy review.", "Customer tenants may choose Safe Harbor-style transformations or Expert Determination workflows subject to documented organizational procedures."], callout: "De-identification is a risk-management process, not a guarantee inferred from a model score." },
      { heading: "Longitudinal Consistency", body: ["Entity consistency maps are applied inside the trusted processing boundary. Pseudonymized patient and encounter identifiers remain stable across documents while all original identifiers are excluded from inference payloads."], codeSnippet: `{
  "patient": "PAT_7F2A",
  "encounters": ["ENC_4D91", "ENC_9C20"],
  "redactions": [
    {"type": "PERSON", "replacement": "[REDACTED]"},
    {"type": "DATE", "policy": "generalize_to_year"}
  ],
  "retention": "ephemeral"
}` },
      { heading: "Validation", body: ["Performance was measured against clinician-labeled records and adversarial identifier patterns. Residual-risk review included re-identification heuristics, rare-value analysis, and document-level leakage checks.", "No customer PHI is used to train foundation models or persisted beyond the configured ephemeral processing scope."] },
    ],
  },
  {
    slug: "hybrid-retrieval-enterprise-search",
    title: "Hybrid Vector + Lexical Retrieval Architectures for High-Precision Enterprise Search",
    category: "ML Systems & RAG",
    publishedAt: "2026-08-14",
    readTime: "11 min read",
    authors: ["Search Systems", "Enterprise ML Systems"],
    abstract: "A comparative study of dense and sparse retrieval, reranking, and context assembly across legal, operational, and technical corpora.",
    keyMetrics: [
      { label: "Recall@20", value: "96.2%" },
      { label: "Citation Precision", value: "98.7%" },
      { label: "p95 Retrieval", value: "124ms" },
    ],
    sections: [
      { heading: "Retrieval Method", body: ["The baseline and hybrid systems were evaluated over 1.8 million chunks spanning contracts, policies, service records, technical specifications, and internal knowledge articles.", "Hybrid retrieval combines dense semantic candidates with sparse BM25-style matching, then applies a cross-encoder reranker and a document-aware context assembler."], callout: "Lexical retrieval remains important for identifiers, obligations, exact names, and contractual clauses." },
      { heading: "Context Assembly", body: ["Retrieved chunks are deduplicated, grouped by source document, and checked against access-control attributes before ranking. The final context includes chunk IDs and offsets for downstream citation tracing."], codeSnippet: `retrieval:
  dense:
    top_k: 100
  sparse:
    top_k: 100
rerank:
  model: cross_encoder
  top_k: 20
context:
  enforce_access: true
  include_offsets: true
  max_tokens: 12000` },
      { heading: "Observed Tradeoffs", body: ["Dense-only retrieval missed exact obligations and identifiers, while sparse-only retrieval struggled with paraphrased concepts. Hybrid retrieval consistently improved recall without a large increase in reranking cost.", "Access filtering before reranking prevented lower-trust chunks from displacing authorized evidence."] },
    ],
  },
  {
    slug: "confidence-calibrated-human-routing",
    title: "Confidence-Calibrated Routing: Designing Human-in-the-Loop Thresholds",
    category: "Safety & Evaluation",
    publishedAt: "2026-07-08",
    readTime: "8 min read",
    authors: ["AI Safety", "Applied ML Operations"],
    abstract: "Calibrating model uncertainty against cost, SLA, and review capacity to route ambiguous records to the right human reviewer.",
    keyMetrics: [
      { label: "Calibration Error", value: "1.8%" },
      { label: "Auto-Approval Rate", value: "94.2%" },
      { label: "False-Review Reduction", value: "38%" },
    ],
    sections: [
      { heading: "Routing Design", body: ["We decouple raw model confidence from routing confidence by calibrating a held-out model on the final task outcome. Features include schema validity, evidence coverage, contradiction count, field-level uncertainty, and policy risk.", "A route is selected based on operating cost and required SLA rather than a universal confidence threshold."], callout: "Thresholds are frozen in versioned policy bundles and re-evaluated after domain or model changes." },
      { heading: "Routing Contract", body: ["Each result carries machine-readable routing metadata for observability and queue assignment."], codeSnippet: `{
  "schemaValidity": 0.999,
  "evidenceCoverage": 0.973,
  "calibratedConfidence": 0.968,
  "route": "automatic",
  "reviewQueue": null,
  "policyVersion": "routing-v12"
}` },
      { heading: "Human Review Outcomes", body: ["Reviewer decisions feed a closed-loop evaluation set. Only approved labels influence future calibration, and reviewer disagreement is retained as an uncertainty signal.", "The framework reduced unnecessary reviews while preserving a conservative boundary for high-impact fields."] },
    ],
  },
];

export function getResearchArticle(slug: string) {
  return researchArticles.find((article) => article.slug === slug);
}
