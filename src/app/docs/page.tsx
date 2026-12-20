import type { Metadata } from "next";
import { Box, Braces, LockKeyhole } from "lucide-react";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import CopySnippet from "@/components/CopySnippet";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Developer Documentation",
  description: "clinIQ API guides for HL7 FHIR R4 extraction and schema-enforced enterprise document workflows.",
  alternates: { canonical: "/docs" },
};

const illustrativeNotice =
  "Illustrative API contract: these endpoints and SDK examples describe a conceptual integration and are not confirmed as available production services.";

const fhirCurl = `curl -X POST https://api.cliniq.ai/v1/clinical/extract-fhir \\
  -H "Authorization: Bearer $CLINIQ_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "document": "Patient has hypertensive disorder and type 2 diabetes mellitus.",
    "context": {"encounter_id":"ENC-0842","terminologies":["SNOMED CT","ICD-10-CM"]},
    "options": {"return_provenance":true}
  }'`;

const fhirPython = `from cliniq import clinIQClient

client = clinIQClient(api_key=os.environ["CLINIQ_API_KEY"])
result = client.clinical.extract_fhir(
    document="Patient has hypertensive disorder and type 2 diabetes mellitus.",
    context={"encounter_id": "ENC-0842", "terminologies": ["SNOMED CT", "ICD-10-CM"]},
    return_provenance=True,
)

print(result.resource_bundle)`;

const schemaCurl = `curl -X POST https://api.cliniq.ai/v1/enterprise/extract-schema \\
  -H "Authorization: Bearer $CLINIQ_API_KEY" \\
  -F "file=@vendor_msa.pdf" \\
  -F 'schema={"type":"object","properties":{"renewal_date":{"type":"string"},"indemnification":{"type":"string"},"confidence":{"type":"number"}}}'`;

const schemaPython = `from cliniq import clinIQClient

client = clinIQClient(api_key=os.environ["CLINIQ_API_KEY"])
result = client.enterprise.extract_schema(
    file="vendor_msa.pdf",
    schema={
        "type": "object",
        "properties": {
            "renewal_date": {"type": "string"},
            "indemnification": {"type": "string"},
            "confidence": {"type": "number"},
        },
    },
)`;

export default function DocsPage() {
  return (
    <>
      <Navbar />
      <main className="bg-[#FAFAFB] text-[#101827]">
        <div className="border-b border-amber-300/40 bg-amber-50 px-5 py-3 text-center text-sm text-amber-900">
          Illustrative documentation — confirm endpoint availability and SDK support before integration.
        </div>
        <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden border-b border-slate-800/80 bg-[#0B0F19] py-16 text-white lg:py-20">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="relative w-full max-w-6xl mx-auto px-5 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow-label text-[#67d8f0]">DEVELOPER / API DOCUMENTATION</p>
                <h1 className="heading-hero mt-3">Structured extraction for <span className="text-slate-400">regulated workloads</span></h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">Schema-constrained, provenance-traced endpoints for clinical resources and enterprise documents.</p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ArchitectureReviewButton track="Custom AI/ML Infrastructure" className="flex h-12 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold">Schedule Architecture Review</ArchitectureReviewButton>
                  <a href="/sandbox" className="flex h-12 items-center rounded-md border border-slate-700 px-5 text-sm font-semibold text-slate-200">Explore Sandbox</a>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 font-mono text-xs lg:col-span-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4"><span className="text-slate-400">API EXAMPLES</span><span className="text-amber-300">ILLUSTRATIVE</span></div>
                <div className="mt-5 space-y-3">
                  <div className="flex justify-between"><span className="text-slate-400">Clinical Endpoint</span><span>/v1/clinical/extract-fhir</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Enterprise Endpoint</span><span>/v1/enterprise/extract-schema</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Production Status</span><span className="text-amber-300">Confirm availability</span></div>
                </div>
                <div className="mt-5 flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F19] p-4 text-slate-300"><LockKeyhole size={14} className="text-[#67d8f0]" /> Private VPC keys available</div>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 mt-14 border-t border-slate-800/80">
              <div><p className="heading-card text-white">FHIR R4 examples</p></div>
              <div><p className="heading-card text-white">JSON schema examples</p></div>
              <div><p className="heading-card text-white">Deployment-dependent access</p></div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid min-w-0 max-w-[1240px] overflow-x-hidden lg:grid-cols-[220px_minmax(0,680px)_280px]">
          <aside className="hidden border-r border-slate-200 px-5 py-10 lg:block">
            <nav aria-label="Documentation navigation" className="sticky top-24 space-y-7">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">Get started</p>
                <div className="mt-3 space-y-2 text-sm">
                  <a href="#overview" className="block font-medium text-[#4F46E5]">Overview</a>
                  <a href="#authentication" className="block text-slate-500 hover:text-slate-900">Authentication</a>
                </div>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">Extraction APIs</p>
                <div className="mt-3 space-y-2 text-sm">
                  <a href="#fhir" className="block text-slate-500 hover:text-slate-900">Clinical → FHIR R4</a>
                  <a href="#schema" className="block text-slate-500 hover:text-slate-900">Enterprise → Schema</a>
                </div>
              </div>
            </nav>
          </aside>

          <article className="min-w-0 px-5 py-12 sm:px-8 lg:py-16">
            <section id="overview">
              <p className="eyebrow-label text-[#4F46E5]">clinIQ API</p>
              <p className="mt-4 rounded-lg border border-amber-300/50 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">{illustrativeNotice}</p>
              <p className="mt-5 leading-7 text-slate-600">Use schema-constrained, provenance-traced endpoints for clinical resources and enterprise documents. Every response is designed to validate before it reaches a downstream system.</p>
            </section>

            <section id="authentication" className="mt-12 border-t border-slate-200 pt-10">
              <h2 className="heading-section">Authentication</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">Send a bearer token issued for your approved sandbox or private deployment. Keys are scoped to one or more API resources and environments.</p>
            </section>

            <section id="fhir" className="mt-12 border-t border-slate-200 pt-10">
              <div className="flex items-center gap-2"><Box size={17} className="text-[#4F46E5]" /><h2 className="heading-section">POST /v1/clinical/extract-fhir</h2></div>
              <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">Illustrative contract only; availability and SDK support are not confirmed.</p>
              <p className="mt-4 text-sm leading-7 text-slate-600">Transform an unstructured clinical note into a validated HL7 FHIR R4 Bundle with SNOMED CT / ICD-10-CM provenance offsets.</p>
              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold">Example response fields</p>
                <code className="mt-3 block font-mono text-[11px] leading-6 text-slate-600">resourceBundle · validatedProfiles · terminologyMappings · provenanceOffsets · confidence</code>
              </div>
            </section>

            <section id="schema" className="mt-12 border-t border-slate-200 pt-10">
              <div className="flex items-center gap-2"><Braces size={17} className="text-[#4F46E5]" /><h2 className="heading-section">POST /v1/enterprise/extract-schema</h2></div>
              <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">Illustrative contract only; availability and SDK support are not confirmed.</p>
              <p className="mt-4 text-sm leading-7 text-slate-600">Extract from PDF, DOCX, or contract text into a strict JSON Schema result with field-level confidence and source provenance.</p>
            </section>
          </article>

          <aside className="min-w-0 border-t border-slate-200 px-5 py-8 lg:border-l lg:border-t-0 lg:px-6">
            <div className="sticky top-24 space-y-6">
              <CodePanel title="Illustrative cURL · FHIR" code={fhirCurl} />
              <CodePanel title="Illustrative Python · FHIR" code={fhirPython} />
              <CodePanel title="Illustrative cURL · JSON Schema" code={schemaCurl} />
              <CodePanel title="Illustrative Python · JSON Schema" code={schemaPython} />
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

function CodePanel({ title, code }: { title: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#101827]">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-3 py-2.5">
        <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">{title}</span>
        <CopySnippet text={code} />
      </div>
      <pre className="max-h-72 max-w-full overflow-x-auto whitespace-pre p-3 font-mono text-[10px] leading-5 text-slate-300"><code>{code}</code></pre>
    </div>
  );
}
