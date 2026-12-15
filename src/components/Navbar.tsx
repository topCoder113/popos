"use client";

import { ChevronDown, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import BrandMark from "@/components/BrandMark";

const platformItems = [
  ["NLP & Data Extraction", "Convert unstructured data into governed intelligence", "/platform/nlp-extraction"],
  ["Retrieval & Grounded RAG", "Ground every answer in traceable evidence", "/platform/auditable-rag"],
  ["MLOps & Private Deployment", "Deploy, monitor, and improve models at scale", "/platform/mlops-deployment"],
];

const solutionItems = [
  ["Medical Informatics", "Clinical data systems built for trust", "/solutions/medical-informatics"],
  ["Enterprise Automation", "Secure AI workflows across operations", "/solutions/enterprise-automation"],
];

export default function Navbar() {
  const pathname = usePathname();
  return <NavbarShell key={pathname} />;
}

function NavbarShell() {
  const pathname = usePathname();
  const [platformOpen, setPlatformOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const navLinkClass = (href: string) =>
    `rounded-md px-3 py-2.5 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] ${
      isActive(href) ? "bg-white/[0.07] text-white" : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0B0F19]/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-18 max-w-[1240px] items-center justify-between px-5 lg:px-8" aria-label="Main navigation">
        <Link href="/" aria-label="clinIQ home">
          <BrandMark variant="dark" />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          <div className="nav-group relative">
            <div className="flex items-center">
              <Link href="/platform" aria-current={pathname === "/platform" ? "page" : undefined} className={`flex h-10 items-center rounded-md px-3 text-sm transition hover:bg-white/[0.04] hover:text-white ${isActive("/platform") ? "bg-white/[0.07] text-white" : "text-slate-300"}`}>
                Platform
              </Link>
              <button
                type="button"
                aria-label="Toggle Platform menu"
                aria-haspopup="true"
                aria-expanded={platformOpen}
                onClick={() => setPlatformOpen((value) => !value)}
                className="grid size-8 place-items-center rounded-md text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                <ChevronDown size={14} className={platformOpen ? "rotate-180" : ""} />
              </button>
            </div>
            <div className={`${platformOpen ? "visible translate-y-0 opacity-100" : ""} nav-dropdown absolute left-1/2 top-12 w-[340px] -translate-x-1/2 rounded-xl border border-white/[0.09] bg-[#111827] p-2 shadow-2xl shadow-black/40`}>
              {platformItems.map(([title, description, href]) => (
                <Link key={title} href={href} onClick={() => setPlatformOpen(false)} aria-current={pathname === href ? "page" : undefined} className={`block rounded-lg px-3 py-3 transition hover:bg-white/[0.05] ${pathname === href ? "bg-white/[0.05]" : ""}`}>
                  <span className="block text-sm font-medium text-white">{title}</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-400">{description}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="nav-group relative">
            <button type="button" aria-haspopup="true" aria-expanded={solutionsOpen} onClick={() => setSolutionsOpen((value) => !value)} className={`flex h-10 items-center gap-1.5 rounded-md px-3 text-sm transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] ${pathname.startsWith("/solutions/") ? "bg-white/[0.07] text-white" : "text-slate-300"}`}>
              Solutions <ChevronDown size={14} className={solutionsOpen ? "rotate-180" : ""} />
            </button>
            <div className={`${solutionsOpen ? "visible translate-y-0 opacity-100" : ""} nav-dropdown absolute left-1/2 top-12 w-[320px] -translate-x-1/2 rounded-xl border border-white/[0.09] bg-[#111827] p-2 shadow-2xl shadow-black/40`}>
              {solutionItems.map(([title, description, href]) => (
                <Link key={title} href={href} aria-current={pathname === href ? "page" : undefined} className={`block rounded-lg px-3 py-3 transition hover:bg-white/[0.05] ${pathname === href ? "bg-white/[0.05]" : ""}`}>
                  <span className="block text-sm font-medium text-white">{title}</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-400">{description}</span>
                </Link>
              ))}
            </div>
          </div>

          <Link href="/governance" aria-current={pathname === "/governance" ? "page" : undefined} className={navLinkClass("/governance")}>Governance</Link>
          <Link href="/research" aria-current={pathname === "/research" ? "page" : undefined} className={navLinkClass("/research")}>Research</Link>
          <Link href="/docs" aria-current={pathname === "/docs" ? "page" : undefined} className={navLinkClass("/docs")}>Docs</Link>
          <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined} className={navLinkClass("/about")}>About</Link>
        </div>

        <ArchitectureReviewButton className="hidden h-10 items-center rounded-md bg-[#4F46E5] px-4 text-sm font-semibold text-white shadow-[0_0_24px_rgba(79,70,229,0.18)] transition hover:bg-[#6359eb] sm:flex">
          Schedule Architecture Review
        </ArchitectureReviewButton>

        <details className="relative lg:hidden">
          <summary aria-label="Open navigation menu" className="grid size-10 cursor-pointer list-none place-items-center rounded-md border border-white/10 text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]">
            <Menu size={20} />
          </summary>
          <div className="absolute right-0 top-12 w-[min(320px,calc(100vw-40px))] rounded-xl border border-white/[0.09] bg-[#111827] p-3 shadow-2xl">
            <Link href="/platform" aria-current={pathname === "/platform" ? "page" : undefined} className={`block ${navLinkClass("/platform")}`}>Platform</Link>
            <div className="mb-1 ml-3 border-l border-white/10 pl-2">
              <Link href="/platform/nlp-extraction" aria-current={pathname === "/platform/nlp-extraction" ? "page" : undefined} className={`block rounded-md px-3 py-2 text-sm ${pathname === "/platform/nlp-extraction" ? "text-white" : "text-slate-400 hover:text-white"}`}>NLP &amp; Data Extraction</Link>
              <Link href="/platform/auditable-rag" aria-current={pathname === "/platform/auditable-rag" ? "page" : undefined} className={`block rounded-md px-3 py-2 text-sm ${pathname === "/platform/auditable-rag" ? "text-white" : "text-slate-400 hover:text-white"}`}>Retrieval &amp; Grounded RAG</Link>
              <Link href="/platform/mlops-deployment" aria-current={pathname === "/platform/mlops-deployment" ? "page" : undefined} className={`block rounded-md px-3 py-2 text-sm ${pathname === "/platform/mlops-deployment" ? "text-white" : "text-slate-400 hover:text-white"}`}>MLOps &amp; Private Deployment</Link>
            </div>
            <details className="group">
              <summary className={`flex cursor-pointer list-none items-center justify-between ${navLinkClass("/solutions")}`}>
                Solutions <ChevronDown size={14} className="transition group-open:rotate-180" />
              </summary>
              <div className="mb-1 ml-3 border-l border-white/10 pl-2">
                <Link href="/solutions/medical-informatics" aria-current={pathname === "/solutions/medical-informatics" ? "page" : undefined} className={`block rounded-md px-3 py-2 text-sm ${pathname === "/solutions/medical-informatics" ? "text-white" : "text-slate-400 hover:text-white"}`}>Medical Informatics</Link>
                <Link href="/solutions/enterprise-automation" aria-current={pathname === "/solutions/enterprise-automation" ? "page" : undefined} className={`block rounded-md px-3 py-2 text-sm ${pathname === "/solutions/enterprise-automation" ? "text-white" : "text-slate-400 hover:text-white"}`}>Enterprise Automation</Link>
              </div>
            </details>
            <Link href="/governance" aria-current={pathname === "/governance" ? "page" : undefined} className={`block ${navLinkClass("/governance")}`}>Governance</Link>
            <Link href="/research" aria-current={pathname === "/research" ? "page" : undefined} className={`block ${navLinkClass("/research")}`}>Research</Link>
            <Link href="/docs" aria-current={pathname === "/docs" ? "page" : undefined} className={`block ${navLinkClass("/docs")}`}>Docs</Link>
            <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined} className={`block ${navLinkClass("/about")}`}>About</Link>
            <ArchitectureReviewButton className="mt-2 block h-10 w-full rounded-md bg-[#4F46E5] px-3 text-center text-sm font-semibold">Schedule Architecture Review</ArchitectureReviewButton>
          </div>
        </details>
      </nav>
    </header>
  );
}
