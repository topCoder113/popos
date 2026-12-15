import { ArchitectureReviewButton } from "@/components/ArchitectureReviewModal";
import BrandMark from "@/components/BrandMark";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#090d16]">
      <div className="mx-auto max-w-[1240px] px-5 py-12 lg:px-8">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="clinIQ home">
              <BrandMark variant="dark" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
              Enterprise AI infrastructure for systems that must be accurate, governed, and ready to scale.
            </p>
          </div>
          <div>
            <h3 className="eyebrow-label text-slate-300">Platform</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-400">
              <a className="block hover:text-white" href="/platform#nlp-extraction">NLP Extraction</a>
              <a className="block hover:text-white" href="/platform#auditable-rag">Auditable RAG</a>
              <a className="block hover:text-white" href="/platform#mlops-deployment">MLOps</a>
            </div>
          </div>
          <div>
            <h3 className="eyebrow-label text-slate-300">Company</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-400">
              <a className="block hover:text-white" href="/governance">Governance</a>
              <Link className="block hover:text-white" href="/about">About</Link>
              <Link className="block hover:text-white" href="/research">Research</Link>
              <Link className="block hover:text-white" href="/docs">Developer Docs</Link>
              <ArchitectureReviewButton className="block text-left hover:text-white">Contact</ArchitectureReviewButton>
            </div>
          </div>
          <div>
            <h3 className="eyebrow-label text-slate-300">Systems</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-400">
              <span className="flex items-center gap-2"><span className="size-1.5 rounded-full border border-slate-400" /> Security controls reviewable</span>
              <a className="block hover:text-white" href="/governance">Security</a>
              <Link className="block hover:text-white" href="/research">Documentation</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 clinIQ Systems, Inc.</span>
          <div className="flex gap-5"><a href="/governance" className="hover:text-slate-300">Privacy</a><a href="/governance" className="hover:text-slate-300">Terms</a></div>
        </div>
      </div>
    </footer>
  );
}
