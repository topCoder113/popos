"use client";

import { useState } from "react";
import { Activity, Building2, CloudCog } from "lucide-react";
import Image from "next/image";

const industries = [
  {
    id: "health",
    label: "Medical Informatics & Health AI",
    short: "Health AI",
    icon: Activity,
    eyebrow: "Clinically grounded",
    title: "Turn patient data into actionable, standards-based intelligence",
    text: "Normalize unstructured clinical information into FHIR resources, surface evidence, and keep every output reviewable.",
    image: {
      src: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1200&q=85",
      alt: "Bright, empty clinical ward with patient beds and medical equipment",
      caption: ["CLINICAL SYSTEMS • FHIR R4", "SOURCE-LINKED EXTRACTION"],
    },
    metrics: [["98.2%", "Extraction confidence"], ["FHIR R4", "Standards-native"], ["Human-in-loop", "Clinical review"]],
  },
  {
    id: "enterprise",
    label: "Enterprise Data & Automation",
    short: "Enterprise",
    icon: Building2,
    eyebrow: "Enterprise precise",
    title: "Automate complex enterprise workflows with trusted context",
    text: "Connect policy, contracts, records, and knowledge bases through retrieval systems with clear source lineage.",
    image: {
      src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
      alt: "Bright modern enterprise workspace with glass architecture",
      caption: ["ENTERPRISE SYSTEMS • MODERN WORKSPACE", "AUDITABLE AUTOMATION"],
    },
    metrics: [["24/7", "Workflow execution"], ["<300ms", "Vector retrieval"], ["Full trace", "Decision lineage"]],
  },
  {
    id: "mlops",
    label: "Private VPC MLOps",
    short: "VPC MLOps",
    icon: CloudCog,
    eyebrow: "Deployment controlled",
    title: "Train, deploy, and evaluate models inside your cloud boundary",
    text: "Run private inference, continuous evaluation, observability, and governed model release across Kubernetes.",
    image: {
      src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=88",
      alt: "People-free geometric view of modern glass architecture",
      caption: ["ISOLATED EXECUTION • SINGLE-TENANT VPC & HELM", "CMEK ENCRYPTION • ZERO EGRESS"],
    },
    metrics: [["Private", "VPC deployment"], ["Zero trust", "Identity controls"], ["24/7", "Model monitoring"]],
  },
];

export default function IndustryTabs() {
  const [activeId, setActiveId] = useState("health");
  const active = industries.find((industry) => industry.id === activeId) ?? industries[0];
  const Icon = active.icon;

  return (
    <div>
      <div className="flex overflow-x-auto border-b border-slate-200" role="tablist" aria-label="Industry solutions">
        {industries.map((industry) => (
          <button
            key={industry.id}
            type="button"
            onClick={() => setActiveId(industry.id)}
            role="tab"
            aria-selected={activeId === industry.id}
            aria-label={industry.label}
            className={`min-w-fit border-b-2 px-4 py-4 text-sm font-medium transition sm:px-6 ${
              activeId === industry.id
                ? "border-[#4F46E5] text-[#4F46E5]"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <span className="hidden sm:inline">{industry.label}</span>
            <span className="sm:hidden">{industry.short}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-8 px-2 py-8 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:py-12">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
            <Icon size={16} /> {active.eyebrow}
          </div>
          <h3 className="heading-section mt-3 max-w-xl text-[#101827]">
            {active.title}
          </h3>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">{active.text}</p>
        </div>
        <div className="space-y-5">
          <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="relative aspect-[16/10] bg-slate-100">
              <Image
                src={active.image.src}
                alt={active.image.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <figcaption className="flex min-h-12 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 font-mono text-[10px] text-slate-600 sm:text-xs">
              <span className="min-w-0">{active.image.caption[0]}</span>
              <span className="hidden shrink-0 sm:inline">{active.image.caption[1]}</span>
            </figcaption>
          </figure>
          <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {active.metrics.map(([value, label]) => (
              <div key={label} className="border-r border-slate-200 px-3 py-5 text-center last:border-r-0 sm:px-5 sm:py-7">
                <p className="heading-card text-[#101827]">{value}</p>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-slate-400 sm:text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
