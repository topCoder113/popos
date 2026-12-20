"use client";

import { useState } from "react";
import { CheckCircle2, ClipboardCopy, Pencil, ShieldCheck } from "lucide-react";

type ExtractedField = {
  id: string;
  path: string;
  label: string;
  value: string | null;
  sourceText: string | null;
};

type ExtractionResult = {
  fields: ExtractedField[];
  payload: Record<string, unknown>;
  isValid: boolean;
};

type Scenario = {
  id: string;
  label: string;
  inputTitle: string;
  outputTitle: string;
  initialDocument: string;
  extract: (document: string) => ExtractionResult;
};

function extractField(
  document: string,
  id: string,
  path: string,
  label: string,
  pattern: RegExp,
): ExtractedField {
  const match = pattern.exec(document);
  const value = match?.[1]?.trim() ?? null;

  return {
    id,
    path,
    label,
    value,
    sourceText: match?.[0] ?? null,
  };
}

function createResult(
  fields: ExtractedField[],
  payload: Record<string, unknown>,
): ExtractionResult {
  const isBundle =
    payload.resourceType === "Bundle" &&
    payload.type === "collection" &&
    Array.isArray(payload.entry) &&
    payload.entry.length > 0 &&
    payload.entry.every((entry) => {
      if (typeof entry !== "object" || entry === null || !("resource" in entry)) return false;
      const resource = entry.resource;
      return typeof resource === "object" && resource !== null &&
        "resourceType" in resource && typeof resource.resourceType === "string";
    });
  const isContract =
    payload.contract_type === "master_services_agreement" &&
    typeof payload.vendor_name === "string" &&
    typeof payload.renewal_term === "string" &&
    typeof payload.notice_period_days === "number" &&
    typeof payload.data_residency === "string" &&
    typeof payload.liability_cap === "string";

  return {
    fields,
    payload,
    isValid:
      fields.length > 0 &&
      fields.every((field) => Boolean(field.value && field.sourceText)) &&
      (isBundle || isContract),
  };
}

const scenarios: Scenario[] = [
  {
    id: "cardiology",
    label: "Cardiology Discharge Note (FHIR R4)",
    inputTitle: "CARDIOLOGY DISCHARGE SUMMARY",
    outputTitle: "FHIR R4 BUNDLE",
    initialDocument: `Discharge summary — Cardiology
Admitting diagnosis: Acute decompensated heart failure with preserved ejection fraction.
Medication at discharge: Lisinopril 10 mg once daily.
Follow-up plan: Repeat basic metabolic panel in 14 days.`,
    extract(document) {
      const fields = [
        extractField(document, "diagnosis", "entry[0].resource.code.text", "condition", /Admitting diagnosis:\s*([^\n.]+)/i),
        extractField(document, "medication", "entry[1].resource.medicationCodeableConcept.text", "medication", /Medication at discharge:\s*([^\n.]+)/i),
        extractField(document, "follow-up", "entry[2].resource.note[0].text", "follow_up", /Follow-up plan:\s*([^\n.]+)/i),
      ];
      const value = (id: string) => fields.find((field) => field.id === id)?.value ?? null;

      return createResult(fields, {
        resourceType: "Bundle",
        type: "collection",
        entry: [
          {
            resource: {
              resourceType: "Condition",
              clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
              code: { text: value("diagnosis") },
              subject: { reference: "Patient/sample" },
            },
          },
          {
            resource: {
              resourceType: "MedicationRequest",
              status: "active",
              intent: "order",
              medicationCodeableConcept: { text: value("medication") },
              subject: { reference: "Patient/sample" },
              dosageInstruction: [{ text: value("medication") }],
            },
          },
          {
            resource: {
              resourceType: "CarePlan",
              status: "active",
              intent: "plan",
              subject: { reference: "Patient/sample" },
              note: [{ text: value("follow-up") }],
            },
          },
        ],
      });
    },
  },
  {
    id: "oncology",
    label: "Oncology Pathology Report (SNOMED-CT)",
    inputTitle: "SURGICAL PATHOLOGY REPORT",
    outputTitle: "FHIR R4 / SNOMED CT",
    initialDocument: `Specimen: Left breast core biopsy.
Diagnosis: Ductal carcinoma in situ, nuclear grade 2.
Estrogen receptor: Positive (95%).
HER2 receptor: Negative (0).`,
    extract(document) {
      const fields = [
        extractField(document, "diagnosis", "entry[0].resource.code.coding[0]", "diagnosis", /Diagnosis:\s*([^\n.]+)/i),
        extractField(document, "er", "entry[1].resource.component[0].value", "estrogen_receptor", /Estrogen receptor:\s*([^\n.]+)/i),
        extractField(document, "her2", "entry[1].resource.component[1].value", "her2_receptor", /HER2 receptor:\s*([^\n.]+)/i),
      ];
      const value = (id: string) => fields.find((field) => field.id === id)?.value ?? null;

      return createResult(fields, {
        resourceType: "Bundle",
        type: "collection",
        entry: [
          {
            resource: {
              resourceType: "Condition",
              clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
              code: {
                coding: [{ system: "http://snomed.info/sct", code: "399646007", display: value("diagnosis") }],
                text: value("diagnosis"),
              },
              subject: { reference: "Patient/sample" },
            },
          },
          {
            resource: {
              resourceType: "Observation",
              status: "final",
              code: { text: "Tumor receptor status" },
              subject: { reference: "Patient/sample" },
              component: [
                { code: { text: "Estrogen receptor" }, valueString: value("er") },
                { code: { text: "HER2 receptor" }, valueString: value("her2") },
              ],
            },
          },
        ],
      });
    },
  },
  {
    id: "vendor-msa",
    label: "Enterprise Vendor MSA (Contract JSON)",
    inputTitle: "MASTER SERVICES AGREEMENT",
    outputTitle: "CONTRACT JSON",
    initialDocument: `Vendor: Northstar Analytics Inc.
Renewal: Automatic for successive 12-month terms unless either party gives 60 days' notice.
Data residency: United States.
Liability cap: Fees paid in the preceding 12 months.`,
    extract(document) {
      const fields = [
        extractField(document, "vendor", "vendor_name", "vendor_name", /Vendor:\s*([^\n.]+)/i),
        extractField(document, "renewal", "renewal_term", "renewal_term", /Renewal:\s*([^\n.]+)/i),
        extractField(document, "residency", "data_residency", "data_residency", /Data residency:\s*([^\n.]+)/i),
        extractField(document, "liability", "liability_cap", "liability_cap", /Liability cap:\s*([^\n.]+)/i),
      ];
      const value = (id: string) => fields.find((field) => field.id === id)?.value ?? null;
      const notice = extractField(document, "notice", "notice_period_days", "notice_period_days", /(\d+)\s+days' notice/i);
      fields.splice(1, 0, notice);

      return createResult(fields, {
        contract_type: "master_services_agreement",
        vendor_name: value("vendor"),
        renewal_term: value("renewal"),
        notice_period_days: notice.value ? Number(notice.value) : null,
        data_residency: value("residency"),
        liability_cap: value("liability"),
      });
    },
  },
];

function renderHighlightedText(document: string, match: string | null) {
  if (!match) return document;

  const start = document.indexOf(match);
  if (start < 0) return document;

  const end = start + match.length;
  return (
    <>
      {document.slice(0, start)}
      <mark className="rounded bg-cyan-200 px-0.5 text-slate-950 ring-1 ring-cyan-400/70">
        {document.slice(start, end)}
      </mark>
      {document.slice(end)}
    </>
  );
}

type ClinicalSandboxProps = {
  initialScenarioId: string;
  onScenarioChange: (scenarioId: string) => void;
};

export default function ClinicalSandbox({ initialScenarioId, onScenarioChange }: ClinicalSandboxProps) {
  const [activeId, setActiveId] = useState(initialScenarioId);
  const [documentText, setDocumentText] = useState(
    () => scenarios.find((scenario) => scenario.id === initialScenarioId)?.initialDocument ?? scenarios[0].initialDocument,
  );
  const [isEditing, setIsEditing] = useState(false);
  const [hoveredFieldId, setHoveredFieldId] = useState<string | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");

  const activeScenario = scenarios.find((scenario) => scenario.id === activeId) ?? scenarios[0];
  const extraction = activeScenario.extract(documentText);
  const activeFieldId = hoveredFieldId ?? selectedFieldId;
  const activeField = extraction.fields.find((field) => field.id === activeFieldId);
  const extractedCount = extraction.fields.filter((field) => Boolean(field.value && field.sourceText)).length;

  function chooseScenario(scenario: Scenario) {
    setActiveId(scenario.id);
    onScenarioChange(scenario.id);
    setDocumentText(scenario.initialDocument);
    setIsEditing(false);
    setHoveredFieldId(null);
    setSelectedFieldId(null);
    setCopyStatus("");
  }

  async function copyPayload() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(extraction.payload, null, 2));
      setCopyStatus("JSON payload copied");
    } catch {
      setCopyStatus("Clipboard access unavailable — select and copy the JSON above");
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
      <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow-label text-slate-500">Preset scenarios</p>
            <p className="mt-2 text-sm text-slate-600">Synthetic examples only. Text stays in your browser.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Extraction scenarios">
            {scenarios.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                role="tab"
                aria-selected={activeId === scenario.id}
                onClick={() => chooseScenario(scenario)}
                className={`rounded-md border px-3 py-2.5 text-left text-xs font-semibold transition ${
                  activeId === scenario.id
                    ? "border-[#4F46E5]/30 bg-[#4F46E5]/[0.06] text-[#4F46E5]"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                {scenario.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2">
        <section className="border-b border-slate-200 p-5 sm:p-7 lg:border-b-0 lg:border-r" aria-labelledby="source-pane-title">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 id="source-pane-title" className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-700">
                {activeScenario.inputTitle}
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">Unstructured source document</p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing((editing) => !editing)}
              className="flex shrink-0 items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              aria-pressed={isEditing}
            >
              <Pencil size={13} />
              {isEditing ? "Preview source" : "Edit source"}
            </button>
          </div>

          <div className="min-h-[340px] rounded-xl border border-slate-200 bg-[#FAFAFB] p-5">
            {isEditing ? (
              <textarea
                aria-label="Edit unstructured source document"
                value={documentText}
                onChange={(event) => {
                  setDocumentText(event.target.value);
                  setCopyStatus("");
                }}
                className="min-h-[300px] w-full resize-y bg-transparent font-mono text-sm leading-7 text-slate-700 outline-none"
                spellCheck={false}
              />
            ) : (
              <div className="whitespace-pre-wrap font-mono text-sm leading-7 text-slate-700">
                {renderHighlightedText(documentText, activeField?.sourceText ?? null)}
              </div>
            )}
          </div>
          {isEditing && activeField?.sourceText && (
            <p className="mt-3 text-xs leading-6 text-slate-500">
              Selected source span:{" "}
              <mark className="rounded bg-cyan-100 px-1 text-slate-900">{activeField.sourceText}</mark>
            </p>
          )}
        </section>

        <section className="p-5 sm:p-7" aria-labelledby="output-pane-title">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 id="output-pane-title" className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-700">
                {activeScenario.outputTitle}
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">Structured extraction output</p>
            </div>
            <ShieldCheck size={18} className={extraction.isValid ? "text-emerald-600" : "text-amber-600"} />
          </div>

          <pre className="max-h-[340px] min-h-[220px] overflow-auto rounded-xl bg-[#0B0F19] p-5 font-mono text-[11px] leading-6 text-slate-200">
            <code>{JSON.stringify(extraction.payload, null, 2)}</code>
          </pre>

          <div className="mt-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
              Select an extracted field to trace its source
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {extraction.fields.map((field) => (
                <button
                  key={field.id}
                  type="button"
                  disabled={!field.sourceText}
                  aria-pressed={selectedFieldId === field.id}
                  onMouseEnter={() => setHoveredFieldId(field.id)}
                  onMouseLeave={() => setHoveredFieldId(null)}
                  onFocus={() => setHoveredFieldId(field.id)}
                  onBlur={() => setHoveredFieldId(null)}
                  onClick={() => setSelectedFieldId((current) => current === field.id ? null : field.id)}
                  className={`rounded-lg border px-3 py-2.5 text-left font-mono text-[11px] transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    activeFieldId === field.id
                      ? "border-cyan-300 bg-cyan-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span className="block text-[#4F46E5]">{field.label}</span>
                  <span className="mt-1 block break-words text-slate-600">{field.value ?? "Not found in source"}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 border-t border-slate-200 bg-[#FAFAFB] px-5 py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:px-7">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <CheckCircle2 size={16} className={extraction.isValid ? "text-emerald-600" : "text-amber-600"} />
            Demonstration shape check: {extraction.isValid ? "PASSED" : "REVIEW REQUIRED"}
          </p>
          <p className="text-sm text-slate-500">Extracted Entities: <span className="font-semibold text-slate-800">{extractedCount}</span></p>
        </div>
        <p className="text-xs text-slate-500" role="status" aria-live="polite">{copyStatus}</p>
        <button
          type="button"
          onClick={copyPayload}
          className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#4F46E5] px-4 text-xs font-semibold text-white transition hover:bg-indigo-700"
        >
          <ClipboardCopy size={14} /> Copy JSON Payload
        </button>
      </div>
    </div>
  );
}
