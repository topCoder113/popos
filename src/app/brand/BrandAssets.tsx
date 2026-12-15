"use client";

import { useState } from "react";
import BrandMark from "@/components/BrandMark";

const colors = [
  { name: "Deep Obsidian", value: "#0B0F19", usage: "Dark canvas and primary mark" },
  { name: "Crisp Off-White", value: "#FAFAFB", usage: "Light surfaces and dark-mode type" },
  { name: "Electric Indigo", value: "#4F46E5", usage: "Primary brand anchor" },
  { name: "Telemetry Cyan", value: "#06B6D4", usage: "Provenance vector and verified node" },
  { name: "Slate Ink", value: "#0F172A", usage: "Light-mode primary text" },
];

const assets = [
  { label: "Dark monogram", href: "/brand/cliniq-mark-dark.svg", filename: "cliniq-mark-dark.svg" },
  { label: "Light monogram", href: "/brand/cliniq-mark-light.svg", filename: "cliniq-mark-light.svg" },
  { label: "Dark wordmark", href: "/brand/cliniq-wordmark-dark.svg", filename: "cliniq-wordmark-dark.svg" },
  { label: "Light wordmark", href: "/brand/cliniq-wordmark-light.svg", filename: "cliniq-wordmark-light.svg" },
];

export default function BrandAssets() {
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);

  async function copyColor(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedColor(value);
      setCopyError(false);
    } catch {
      setCopiedColor(null);
      setCopyError(true);
    }
  }

  return (
    <div className="bg-[#FAFAFB] text-[#0F172A]">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="logo-assets">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow-label text-slate-500">IDENTITY SYSTEM</p>
            <h2 id="logo-assets" className="heading-section mt-3">Marks &amp; downloadable assets</h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-slate-600">Use the dark lockup on light surfaces and the light lockup on dark surfaces. Keep clear space around the frame and never distort its proportions.</p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#0B0F19] p-8">
            <p className="eyebrow-label text-slate-400">DARK VARIANT</p>
            <div className="mt-8 flex min-h-28 items-center">
              <BrandMark variant="dark" iconSize={56} wordmarkSize={28} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-8">
            <p className="eyebrow-label text-slate-500">LIGHT VARIANT</p>
            <div className="mt-8 flex min-h-28 items-center">
              <BrandMark variant="light" iconSize={56} wordmarkSize={28} />
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {assets.map((asset) => (
            <a
              key={asset.href}
              href={asset.href}
              download={asset.filename}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium transition hover:border-indigo-300 hover:text-[#4F46E5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
            >
              {asset.label}
              <span aria-hidden="true" className="font-mono text-xs text-slate-500">SVG</span>
            </a>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white" aria-labelledby="brand-colors">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="eyebrow-label text-slate-500">COLOR SYSTEM</p>
          <h2 id="brand-colors" className="heading-section mt-3">Color with a clear job</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Each color has a defined role across product surfaces, technical diagrams, and brand assets. Select a swatch to copy its HEX value.</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colors.map((color) => (
              <button
                type="button"
                key={color.value}
                onClick={() => void copyColor(color.value)}
                className="overflow-hidden rounded-xl border border-slate-200 bg-[#FAFAFB] text-left transition hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                aria-label={`Copy ${color.name} color ${color.value}`}
              >
                <span className="block h-20 border-b border-black/5" style={{ backgroundColor: color.value }} />
                <span className="block p-4">
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-medium">{color.name}</span>
                    <span className="font-mono text-xs text-slate-500">{color.value}</span>
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">{color.usage}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="mt-4 min-h-5 text-sm text-slate-600" role="status" aria-live="polite">
            {copyError ? "Could not copy the color code. Check clipboard permissions and try again." : copiedColor ? `${copiedColor} copied to clipboard` : " "}
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <p className="eyebrow-label text-slate-500">TYPOGRAPHY</p>
          <h2 className="heading-section mt-3">One display family, purposeful mono</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">Inter carries the product and brand hierarchy with tight tracking. JetBrains Mono is reserved for technical labels, schema names, identifiers, and code.</p>
          <div className="mt-7 space-y-5 rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <p className="eyebrow-label text-slate-500">DISPLAY / INTER</p>
              <p className="heading-hero mt-2">Systems with evidence</p>
            </div>
            <div>
              <p className="eyebrow-label text-slate-500">SECTION / INTER</p>
              <p className="heading-section mt-2">Built for accountable AI</p>
            </div>
            <div>
              <p className="eyebrow-label text-slate-500">TECHNICAL / JETBRAINS MONO</p>
              <p className="mt-2 font-mono text-sm text-slate-700">FHIR R4 | provenance_id | schema_valid</p>
            </div>
          </div>
        </div>

        <div>
          <p className="eyebrow-label text-slate-500">USAGE RULES</p>
          <h2 className="heading-section mt-3">Keep the identity precise</h2>
          <ul className="mt-7 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-6">
            <li className="py-4 text-sm leading-6"><strong>Write the name as clinIQ</strong> - lowercase &apos;clin&apos; followed by uppercase &apos;IQ&apos;.</li>
            <li className="py-4 text-sm leading-6"><strong>Preserve the geometry</strong> - do not skew, rotate, recolor, or separate the provenance vector from its node.</li>
            <li className="py-4 text-sm leading-6"><strong>Use role-based colors</strong> - Indigo anchors the system; Cyan identifies provenance and verified data flow.</li>
            <li className="py-4 text-sm leading-6"><strong>Keep type intentional</strong> - Inter for display and product copy; JetBrains Mono for technical metadata and code only.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
