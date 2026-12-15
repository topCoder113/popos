import type { Metadata } from "next";
import BrandAssets from "@/app/brand/BrandAssets";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Brand Guidelines & Assets | clinIQ",
  description: "The clinIQ identity system, downloadable SVG marks, colors, typography, and usage guidelines.",
};

export default function BrandPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="bg-[#0B0F19] px-4 py-16 text-[#FAFAFB] sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-6xl">
            <p className="eyebrow-label text-cyan-300">CLINIQ / BRAND SYSTEM</p>
            <h1 className="heading-hero mt-5 max-w-4xl">Brand guidelines &amp; assets</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              A precise identity for AI and medical informatics systems built on architectural clarity, deterministic provenance, and enterprise trust.
            </p>
          </div>
        </section>
        <BrandAssets />
      </main>
      <Footer />
    </>
  );
}
