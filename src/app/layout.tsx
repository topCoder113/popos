import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ArchitectureReviewModal from "@/components/ArchitectureReviewModal";
import { Analytics } from "@vercel/analytics/next";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import AuthSessionProvider from "@/components/AuthSessionProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://cliniq.ai"),
  title: {
    default: "clinIQ — Production-Grade AI & Medical Informatics",
    template: "%s | clinIQ",
  },
  description:
    "Production-grade AI/ML engineering and Medical Informatics infrastructure for clinical, enterprise, and regulated teams.",
  keywords: [
    "AI infrastructure",
    "Medical Informatics",
    "NLP",
    "RAG",
    "MLOps",
    "HL7 FHIR R4",
    "HIPAA",
    "SOC 2",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "clinIQ",
    title: "clinIQ — Production-Grade AI/ML & Medical Informatics",
    description:
      "Production-grade AI/ML engineering, governed RAG, and standards-based Medical Informatics infrastructure.",
  },
  twitter: {
    card: "summary_large_image",
    title: "clinIQ — Production-Grade AI/ML & Medical Informatics",
    description:
      "AI/ML engineering and Medical Informatics infrastructure designed for regulated, high-stakes environments.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ChatWidgetLoader />
        <AuthSessionProvider>{children}</AuthSessionProvider>
        <ArchitectureReviewModal />
        <Analytics />
      </body>
    </html>
  );
}
