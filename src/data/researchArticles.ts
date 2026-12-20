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
    title: "Illustrative Architecture: HL7 FHIR R4 Mapping",
    category: "Medical Informatics",
    publishedAt: "2026-12-04",
    readTime: "12 min read",
    authors: ["Illustrative technical note"],
    abstract: "A conceptual overview of source-linked clinical concept mapping. It is not a published study or production benchmark.",
    keyMetrics: [],
    sections: [
      { heading: "Illustrative scope", body: ["This note describes an architecture pattern, not a completed multi-site evaluation or independently validated result.", "The source, terminology mapping, resource contract, and human-review boundaries should be established for each deployment."], callout: "No accuracy, agreement, or audit-completeness result is claimed here." },
      { heading: "FHIR R4 Resource Contract", body: ["A practical implementation should define approved profiles, required fields, terminology systems, and source-span handling. Resource references and provenance should be validated in the target environment."], codeSnippet: `{"resourceType":"Observation","status":"example","code":{"text":"Illustrative resource"},"subject":{"reference":"Patient/example"}}` },
    ],
  },
  {
    slug: "sub-400ms-schema-extraction",
    title: "Illustrative Architecture: Schema-Enforced Document Extraction",
    category: "ML Systems & RAG",
    publishedAt: "2026-11-18",
    readTime: "9 min read",
    authors: ["Illustrative technical note"],
    abstract: "A conceptual overview of layout-aware parsing and constrained decoding. No production latency or accuracy claim is made.",
    keyMetrics: [],
    sections: [
      { heading: "Illustrative scope", body: ["Performance depends on document structure, OCR, model, hardware, concurrency, network, and deployment. Benchmark results require a stated workload and environment."], callout: "No latency or accuracy result is claimed on this page." },
      { heading: "Constrained JSON Contract", body: ["A schema can be used to validate types and required fields while preserving ambiguous values for downstream review."], codeSnippet: `{"vendor_name":"Illustrative","renewal_term":"Illustrative","requires_review":true}` },
    ],
  },
  {
    slug: "deterministic-clinical-citation-tracing",
    title: "Illustrative Architecture: Source-Linked Claim Review",
    category: "Safety & Evaluation",
    publishedAt: "2026-10-29",
    readTime: "10 min read",
    authors: ["Illustrative technical note"],
    abstract: "A conceptual evidence-linking workflow. It does not claim a measured clinical production result.",
    keyMetrics: [],
    sections: [
      { heading: "Illustrative scope", body: ["Claims can be separated from evidence and routed for review when support is insufficient or context is conflicting."], callout: "This note does not claim elimination of unsupported claims or a measured clinical result." },
      { heading: "Verifier Concept", body: ["A deployment may record claim status, source identifiers, offsets, and a routing action. The exact policy and evidence threshold should be defined separately."], codeSnippet: `{"claim":"Illustrative claim","status":"requires_review","source":null,"route":"human_review"}` },
    ],
  },
  {
    slug: "phi-deidentification-ehr-cohorts",
    title: "Illustrative Architecture: De-Identification for Longitudinal Records",
    category: "Medical Informatics",
    publishedAt: "2026-09-22",
    readTime: "14 min read",
    authors: ["Illustrative technical note"],
    abstract: "A conceptual review of de-identification and retention boundaries. It does not establish a compliance determination or measured result.",
    keyMetrics: [],
    sections: [
      { heading: "Illustrative scope", body: ["Safe Harbor, Expert Determination, provider settings, retention, logging, and contractual obligations require deployment-specific review. De-identification is a risk-management process, not an automatic guarantee."], callout: "No compliance determination or retained-data guarantee is claimed." },
      { heading: "Control boundaries", body: ["An implementation should document identifier handling, quarantine behavior, pseudonym stability, deletion, access control, provider boundaries, and residual-risk review."], codeSnippet: `{"patient":"Illustrative pseudonym","redactions":["identifier"],"retention":"deployment_defined"}` },
    ],
  },
  {
    slug: "hybrid-retrieval-enterprise-search",
    title: "Illustrative Architecture: Hybrid Enterprise Retrieval",
    category: "ML Systems & RAG",
    publishedAt: "2026-08-14",
    readTime: "11 min read",
    authors: ["Illustrative technical note"],
    abstract: "A conceptual overview of dense, sparse, reranking, and access-control considerations. No production benchmark is claimed.",
    keyMetrics: [],
    sections: [
      { heading: "Illustrative scope", body: ["Dense and sparse retrieval can be combined for different query patterns. Corpus, hardware, access controls, and evaluation criteria determine deployment behavior."], callout: "No recall or latency result is claimed." },
      { heading: "Context Assembly", body: ["Retrieved chunks should be deduplicated, access-filtered, ordered, and associated with source identifiers and offsets for downstream review."], codeSnippet: `{"retrieval":"illustrative","access_filter":"required","include_offsets":true}` },
    ],
  },
  {
    slug: "confidence-calibrated-human-routing",
    title: "Illustrative Architecture: Human-in-the-Loop Routing",
    category: "Safety & Evaluation",
    publishedAt: "2026-07-08",
    readTime: "8 min read",
    authors: ["Illustrative technical note"],
    abstract: "A conceptual routing workflow based on policy, evidence coverage, and review capacity.",
    keyMetrics: [],
    sections: [
      { heading: "Illustrative scope", body: ["Routing thresholds should be defined from the task, risk, operating cost, and review capacity. A universal threshold is not assumed."], callout: "No calibration or auto-approval result is claimed." },
      { heading: "Routing Contract", body: ["An implementation can carry policy version, evidence status, validation status, and a review route."], codeSnippet: `{"route":"human_review","policy_version":"deployment_defined","reason":"illustrative"}` },
    ],
  },
];

export function getResearchArticle(slug: string) {
  return researchArticles.find((article) => article.slug === slug);
}
