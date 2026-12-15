import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SandboxExperience from "@/components/SandboxExperience";

export const metadata: Metadata = {
  title: "AI & Clinical Extraction Playground",
  description: "Explore editable clinical and enterprise sample documents with source-linked structured extraction.",
  alternates: { canonical: "/sandbox" },
};

export default function SandboxPage() {
  return (
    <>
      <Navbar />
      <SandboxExperience />
      <Footer />
    </>
  );
}
