"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cloud, LockKeyhole, Server } from "lucide-react";
import { useState } from "react";

const deployments = [
  {
    id: "vpc",
    label: "Single-Tenant Private VPC",
    icon: LockKeyhole,
    badge: "Customer perimeter",
    title: "AWS · GCP · Azure",
    text: "Run isolated inference, retrieval, and fine-tuning inside a dedicated tenant account. Data never leaves the customer perimeter.",
    specs: ["Private networking", "Customer-managed keys", "SAML / OIDC", "Dedicated compute"],
  },
  {
    id: "airgap",
    label: "Air-Gapped / On-Premise",
    icon: Server,
    badge: "Fully isolated",
    title: "Kubernetes · Helm",
    text: "Deploy the complete platform through signed Helm charts for hospital systems and regulated, disconnected environments.",
    specs: ["Helm deployment", "Local GPU nodes", "Offline model packages", "Private registries"],
  },
  {
    id: "managed",
    label: "Managed Dedicated Cloud",
    icon: Cloud,
    badge: "Fully managed",
    title: "Deployment-specific managed tenant",
    text: "Dedicated hosted endpoints may support governed operations and contracted controls. Certification status, BAA availability, hosting scope, and responsibility boundaries require deployment review.",
    specs: ["Control mapping", "Contract review", "Managed patching", "Dedicated endpoints"],
  },
];

export default function DeploymentTabs() {
  const [activeId, setActiveId] = useState("vpc");
  const active = deployments.find((item) => item.id === activeId) ?? deployments[0];
  const Icon = active.icon;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101827]">
      <div className="flex overflow-x-auto border-b border-white/[0.07]" role="tablist" aria-label="Deployment models">
        {deployments.map((item) => {
          const TabIcon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              role="tab"
              aria-selected={activeId === item.id}
              aria-label={item.label}
              className={`flex min-w-[210px] items-center justify-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition sm:min-w-0 sm:flex-1 ${
                activeId === item.id
                  ? "border-[#06B6D4] bg-[#06B6D4]/[0.05] text-white"
                  : "border-transparent text-slate-500 hover:text-slate-200"
              }`}
            >
              <TabIcon size={15} /> {item.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -7 }}
          transition={{ duration: 0.18 }}
          className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[0.72fr_1.28fr] lg:items-center"
        >
          <div>
            <div className="flex items-center gap-2">
              <div className="grid size-10 place-items-center rounded-lg border border-[#06B6D4]/20 bg-[#06B6D4]/[0.07] text-[#67d8f0]">
                <Icon size={18} />
              </div>
              <span className="rounded-full border border-emerald-400/15 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
                {active.badge}
              </span>
            </div>
            <h3 className="heading-card mt-5">{active.title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-400">{active.text}</p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0B0F19] p-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">Reference topology</span>
              <span className="size-2 rounded-full bg-emerald-400" />
            </div>
            <div className="mt-5 grid items-stretch gap-3 sm:grid-cols-3">
              {[
                ["01", "Ingress", active.id === "airgap" ? "Private network" : "Customer endpoint"],
                ["02", "clinIQ runtime", active.id === "managed" ? "Dedicated tenant" : "Private cluster"],
                ["03", "Data plane", active.id === "vpc" ? "Customer account" : "Customer boundary"],
              ].map(([number, title, subtitle], index) => (
                <div key={title} className="relative rounded-lg border border-white/[0.08] bg-white/[0.025] p-4 text-center">
                  <span className="font-mono text-[9px] text-[#67d8f0]">{number}</span>
                  <p className="mt-3 text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-[10px] text-slate-500">{subtitle}</p>
                  {index < 2 && <span className="absolute right-[-12px] top-1/2 z-10 hidden -translate-y-1/2 text-slate-600 sm:block">→</span>}
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {active.specs.map((spec) => (
                <div key={spec} className="rounded-md border border-white/[0.06] px-2 py-2 text-center text-[9px] text-slate-400">
                  {spec}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
