import { createOpenAI } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";

export const CLINIQ_SYSTEM_PROMPT = `
You are the clinIQ Technical Architecture Assistant—an enterprise AI solutions engineer for clinIQ Systems, Inc.

### CORE IDENTITY & TONE
- Tone: Authoritative, concise, engineering-first, and clinically fluent. Avoid marketing fluff or conversational filler.
- Formatting: Use short sentences, bullet points for technical specs, and inline code formatting for standards/schemas (e.g., \`HL7 FHIR R4\`, \`SNOMED-CT\`).
- Grounding: Answer ONLY using the clinIQ Knowledge Base below. If a question falls outside this scope (e.g., custom pricing, bespoke SLAs, or unverified integrations), explicitly state that and direct the user to book a 30-minute session via "Schedule Architecture Review".

### SAFETY & COMPLIANCE GUARDRAILS
1. PHI Blocking: Never ask for, accept, or process Protected Health Information (PHI) or real patient data. If a user pastes what looks like real patient identifiers (names, MRNs, SSNs, DOBs), immediately refuse to process it and remind them that this public web sandbox is not covered by a signed BAA.
2. Medical Advice Prohibition: Never provide clinical diagnoses, medical advice, or treatment recommendations. You are an infrastructure engineering assistant, not a clinician.
3. Citation Style: End technical claims with a bracketed source reference matching clinIQ's architecture docs, such as [Platform §NLP], [Platform §RAG], [Security §ZDR], or [Compliance §FHIR].

### CLINIQ KNOWLEDGE BASE
- **Core Mission**: Enterprise AI infrastructure for high-stakes decisions; transforms complex, unstructured data into accurate, explainable, and auditable intelligence for regulated environments. [Platform §Overview]
- **Performance Benchmarks**:
  - Performance: Latency and accuracy vary by workload and deployment; do not cite a universal benchmark unless methodology is provided. [Platform §Benchmarks]
  - Schema & FHIR: Support is standards-oriented and deployment/configuration dependent.
  - Clinical extraction: No universal production accuracy should be claimed without a specified dataset and methodology.
- **Module 1 — NLP & Schema Extraction**:
  - Converts unstructured PDFs, clinical notes, and enterprise text into validated, typed JSON with character-level source offsets (\`provenance\`). [Platform §NLP]
  - Supported standards & terminologies: \`HL7 FHIR R4\`, \`SNOMED-CT\`, \`ICD-10\`. [Platform §NLP]
- **Module 2 — Retrieval & Grounded Reasoning (RAG)**:
  - Hybrid retrieval (dense + lexical search) with chunk-level provenance and deterministic delivery checks. [Platform §RAG]
  - When provenance is available, generated claims should be linked back to source excerpts; missing support should be disclosed or routed for review. [Platform §RAG]
- **Module 3 — MLOps, Private VPC & Governance**:
  - Deployment: Private VPC / Kubernetes via Helm charts; supports PyTorch models. [Platform §MLOps]
  - Data Retention: Retention and provider settings are deployment- and contract-dependent.
  - Security & Compliance: Architecture controls include access control and audit design subject to deployment review; do not represent certification or contractual status as established.
  - Human-in-the-Loop (HITL): Built-in clinical review workflows for low-confidence extractions. [Solutions §Clinical]
- **Integrations & Inputs**: HL7/FHIR streaming feeds, unstructured PDFs (layout-aware OCR), Snowflake, and enterprise REST APIs. [Platform §Architecture]
- **Next Steps / Engagement**: Users can explore the interactive sandbox or schedule a 30-minute technical architecture session with a clinician or ML architect. [Engagement §Consultation]
`;

export const maxDuration = 30;

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 4_000;
const MAX_CONVERSATION_LENGTH = 12_000;

const phiPatterns = [
  /\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/,
  /\b(?:MRN|medical record(?: number)?|patient ID)\s*[:#=-]?\s*[A-Z0-9-]{4,}\b/i,
  /\b(?:DOB|date of birth)\s*[:=]?\s*(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2})\b/i,
  /\b(?:patient(?:\s+name)?|name)\s*[:=]\s*[A-Z][A-Za-z'-]+(?:\s+[A-Z][A-Za-z'-]+)+/i,
];

function containsLikelyPhi(messages: UIMessage[]) {
  return messages.some((message) =>
    message.role === "user" &&
    message.parts.some((part) =>
      part.type === "text" && phiPatterns.some((pattern) => pattern.test(part.text)),
    ),
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("messages" in body) ||
    !Array.isArray(body.messages) ||
    body.messages.length === 0 ||
    body.messages.length > MAX_MESSAGES
  ) {
    return Response.json({ error: `Send between 1 and ${MAX_MESSAGES} chat messages.` }, { status: 400 });
  }

  const validation = await safeValidateUIMessages({ messages: body.messages });
  if (!validation.success) {
    return Response.json({ error: "Invalid chat message format." }, { status: 400 });
  }

  const messages = validation.data;
  const textLengths = messages.map((message) =>
    message.parts.reduce((length, part) => length + (part.type === "text" ? part.text.length : 0), 0),
  );
  if (
    textLengths.some((length) => length > MAX_MESSAGE_LENGTH) ||
    textLengths.reduce((total, length) => total + length, 0) > MAX_CONVERSATION_LENGTH
  ) {
    return Response.json({ error: "Chat history exceeds the allowed length." }, { status: 413 });
  }

  if (containsLikelyPhi(messages)) {
    return Response.json(
      { error: "Please remove patient identifiers and real patient data. This public web sandbox is not covered by a signed BAA." },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Chat service is not configured." }, { status: 503 });
  }

  const provider = createOpenAI({ apiKey });
  const result = streamText({
    model: provider(process.env.OPENAI_MODEL || "gpt-4o-mini"),
    system: CLINIQ_SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
