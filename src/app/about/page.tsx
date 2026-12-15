import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import ComplianceIndicators from "@/components/ComplianceIndicators";

const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/topdev-labs/30min";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how clinIQ bridges clinical informatics rigor with production AI systems for regulated healthcare and enterprise environments.",
  alternates: { canonical: "/about" },
};

const principles = [
  {
    number: "01",
    title: "Provenance Over Black-Box Fluency",
    description:
      "Every generated insight or structured record must trace directly back to verifiable source evidence.",
  },
  {
    number: "02",
    title: "Standards-Native Interoperability",
    description:
      "Built around HL7 FHIR R4, SNOMED CT, ICD-10, and strict JSON schemas rather than fragile prompt wrappers.",
  },
  {
    number: "03",
    title: "Zero-Trust Data Stewardship",
    description:
      "Private VPC execution, automated PHI de-identification, and zero model training on client data by default.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-center overflow-hidden border-b border-slate-800 bg-[#0B0F19] py-16 lg:py-20">
          <div className="bg-arch-grid absolute inset-0" />
          <div className="hero-spotlight absolute inset-0" />
          <div className="relative mx-auto w-full max-w-6xl px-5 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow-label text-[#67D8F0]">ABOUT CLINIQ</p>
                <h1 className="heading-hero mt-5 text-[#FAFAFB]">
                  Bridging clinical informatics rigor with production AI systems
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Founded to close the gap between experimental machine learning and deterministic, auditable deployment in regulated healthcare and enterprise environments.
                </p>
              </div>

              <figure className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 lg:col-span-6">
                <div className="relative aspect-[16/10]">
                  <Image
                    src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=88"
                    alt="People-free view of modern glass architecture in daylight"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                    priority
                  />
                </div>
                <figcaption className="border-t border-slate-800 bg-[#0B0F19]/95 px-4 py-3 font-mono text-xs text-slate-300">
                  SYSTEMS ENGINEERING • CLINICAL INFORMATICS
                </figcaption>
              </figure>
            </div>
            <div className="mt-10 border-t border-slate-800/80 pt-6">
              <ComplianceIndicators />
            </div>
          </div>
        </section>

        <section className="bg-[#FAFAFB] py-20 text-[#0F172A] lg:py-24">
          <div className="mx-auto max-w-6xl px-5 lg:px-8">
            <p className="eyebrow-label text-[#4F46E5]">CORE ENGINEERING PRINCIPLES</p>
            <h2 className="heading-section mt-3 max-w-3xl">The standards behind every system we build</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {principles.map((principle) => (
                <article key={principle.number} className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
                  <p className="font-mono text-sm text-[#4F46E5]">{principle.number} / PRINCIPLE</p>
                  <h3 className="heading-card mt-6">{principle.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{principle.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white py-20 text-[#0F172A] lg:py-24">
          <div className="mx-auto max-w-6xl px-5 lg:px-8">
            <p className="eyebrow-label text-[#4F46E5]">LEADERSHIP &amp; TECHNICAL PEDIGREE</p>
            <h2 className="heading-section mt-3 max-w-3xl">One team across infrastructure and informatics</h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              clinIQ brings together dual specialization in AI/ML infrastructure engineering and medical informatics to move high-stakes systems from experimentation into governed production.
            </p>

            <div className="mt-9 grid gap-5 md:grid-cols-2">
              <article className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-6 sm:p-8">
                <p className="font-mono text-xs text-[#4F46E5]">01 / SYSTEMS</p>
                <h3 className="heading-card mt-5">AI/ML Infrastructure Engineering</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Production inference, retrieval and evaluation pipelines, private deployment topologies, and observable model operations.
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-6 sm:p-8">
                <p className="font-mono text-xs text-[#4F46E5]">02 / DOMAIN</p>
                <h3 className="heading-card mt-5">Medical Informatics</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Clinical data standards, terminology mapping, workflow-aware extraction, and evidence traceability for regulated environments.
                </p>
              </article>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
              <a href="https://github.com/" target="_blank" rel="noopener noreferrer" className="text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-[#4F46E5]">GitHub</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" className="text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-[#4F46E5]">LinkedIn</a>
              <Link href="/research" className="text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-[#4F46E5]">Research Publications</Link>
              <ArchitectureReviewButton
                track="Custom AI/ML Infrastructure"
                className="flex h-11 items-center rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb]"
              >
                Schedule Architecture Review
              </ArchitectureReviewButton>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 pt-6 text-sm">
              <span className="font-medium text-slate-500">Technical inquiries</span>
              <a href="mailto:jamescarter94113@gmail.com" className="break-all font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 transition hover:text-[#4F46E5]">
                jamescarter94113@gmail.com
              </a>
              <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 transition hover:text-[#4F46E5]">
                Schedule via Calendly
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
