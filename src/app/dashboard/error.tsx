"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[dashboard] Unexpected dashboard error", error);
  }, [error]);

  return (
    <section className="rounded-2xl border border-white/[0.09] bg-[#111827] p-6 sm:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
        Dashboard error
      </p>
      <h1 className="mt-3 text-2xl font-semibold text-white">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
        The dashboard could not be rendered. Please try again.
      </p>
      <button
        type="button"
        onClick={retry}
        className="mt-6 h-10 rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
      >
        Try again
      </button>
    </section>
  );
}
