import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import { notFound } from "next/navigation";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import CopySnippet from "@/components/CopySnippet";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getResearchArticle, researchArticles } from "@/data/researchArticles";

export const instant = false;

export function generateStaticParams() {
  return researchArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getResearchArticle(slug);
  if (!article) return { title: "Research — clinIQ" };

  return {
    title: `${article.title} — clinIQ Research`,
    description: article.abstract,
    alternates: { canonical: `/research/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.abstract,
      url: `/research/${article.slug}`,
      publishedTime: `${article.publishedAt}T12:00:00Z`,
      authors: article.authors,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.abstract,
    },
  };
}

export default async function ResearchArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getResearchArticle(slug);
  if (!article) notFound();

  const date = new Date(`${article.publishedAt}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <>
      <Navbar />
      <main className="bg-white text-[#101827]">
        <header className="border-b border-slate-200 bg-[#FAFAFB]">
          <div className="mx-auto max-w-[1240px] px-5 py-10 lg:px-8 lg:py-16">
            <Link href="/research" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-[#4F46E5]">
              <ArrowLeft size={14} /> Back to Research Hub
            </Link>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[#4F46E5]/20 bg-[#4F46E5]/[0.05] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#4F46E5]">
                Illustrative technical note
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays size={13} /> {date}</span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={13} /> {article.readTime}</span>
            </div>
            <h1 className="heading-hero mt-5 max-w-5xl">
              {article.title}
            </h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-slate-600">{article.abstract}</p>
            <p className="mt-6 text-xs font-medium text-slate-400">
              {article.authors.join(" · ")}
            </p>
          </div>
        </header>

        {article.keyMetrics.length > 0 && (
          <section className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
              <div className="grid border-x border-slate-200 sm:grid-cols-3">
                {article.keyMetrics.map((metric) => (
                  <div key={metric.label} className="border-b border-slate-200 px-5 py-7 text-center last:border-b-0 sm:border-b-0 sm:border-r sm:px-6 sm:last:border-r-0">
                    <p className="heading-section text-[#4F46E5]">{metric.value}</p>
                    <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-slate-400">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <article className="mx-auto max-w-3xl px-5 py-16 lg:px-0 lg:py-20">
          {article.sections.map((section) => (
            <section key={section.heading} className="mb-14 last:mb-0">
              <h2 className="heading-section">{section.heading}</h2>
              <div className="mt-5 space-y-5">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-[17px] leading-8 text-slate-700">{paragraph}</p>
                ))}
              </div>

              {section.codeSnippet && (
                <div className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-[#101827]">
                  <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">JSON / FHIR schema</span>
                    <CopySnippet text={section.codeSnippet} />
                  </div>
                  <pre className="overflow-x-auto p-5 font-mono text-[12px] leading-6 text-slate-300 sm:p-6">
                    <code>{section.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {section.callout && (
                <aside className="mt-7 border-l-2 border-[#06B6D4] bg-[#06B6D4]/[0.05] px-5 py-4 text-sm leading-7 text-slate-600">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#0891B2]">Research note</span>
                  <p className="mt-1">{section.callout}</p>
                </aside>
              )}
            </section>
          ))}

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#4F46E5]/15 bg-[#F7F8FA] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="heading-card">Discuss This Architecture With Our Team</p>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                Review methodology, deployment constraints, or benchmark replication with our ML and Medical Informatics leads.
              </p>
            </div>
            <ArchitectureReviewButton track={article.category === "Medical Informatics" ? "Medical Informatics / Healthcare" : "Custom AI/ML Infrastructure"} className="flex h-12 shrink-0 items-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb]">
              Start a Discussion <ArrowRight size={16} />
            </ArchitectureReviewButton>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
