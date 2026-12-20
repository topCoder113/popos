"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ResearchArticle } from "@/data/researchArticles";

const categories = ["All", "Medical Informatics", "ML Systems & RAG", "Safety & Evaluation"];

export default function ResearchLibrary({ publications }: { publications: ResearchArticle[] }) {
  const [category, setCategory] = useState("All");
  const filtered =
    category === "All" ? publications : publications.filter((publication) => publication.category === category);

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Research categories">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            onClick={() => setCategory(item)}
            role="tab"
            aria-selected={category === item}
            className={`min-w-fit rounded-full border px-4 py-2 text-xs font-semibold transition ${
              category === item
                ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <motion.div layout className="mt-8 grid gap-4 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((publication) => (
            <motion.article
              layout
              key={publication.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="group min-h-72"
            >
              <Link
                href={`/research/${publication.slug}`}
                className="block h-full rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#4F46E5]/40 hover:shadow-[0_18px_50px_rgba(15,23,42,0.07)] sm:p-7"
              >
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span className="text-[#4F46E5]">{publication.category}</span>
                <span>·</span>
                <span>{new Date(`${publication.publishedAt}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                <span>·</span>
                <span>{publication.readTime}</span>
              </div>
              <div className="mt-5 flex items-start justify-between gap-5">
                <h3 className="heading-card max-w-xl text-[#101827]">
                  {publication.title}
                </h3>
                <ArrowUpRight size={18} className="mt-1 shrink-0 text-slate-300 transition group-hover:text-[#4F46E5]" />
              </div>
              <p className="mt-5 text-sm leading-7 text-slate-600">{publication.abstract}</p>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                Read Illustrative Technical Note <ArrowUpRight size={14} />
              </div>
              </Link>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
