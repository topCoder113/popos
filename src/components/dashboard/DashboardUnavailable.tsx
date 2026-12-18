import Link from "next/link";

export default function DashboardUnavailable({
  kind,
}: {
  kind: "missing-user" | "database-error";
}) {
  const missingUser = kind === "missing-user";

  return (
    <section className="rounded-2xl border border-white/[0.09] bg-[#111827] p-6 sm:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
        Dashboard account
      </p>
      <h1 className="mt-3 text-2xl font-semibold text-white">
        {missingUser ? "Account record not found" : "Dashboard unavailable"}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
        {missingUser
          ? "We could not find a clinIQ user record for this session. Sign out and sign in again."
          : "We could not load your account data. Please try again."}
      </p>
      <Link
        href={missingUser ? "/" : "/dashboard"}
        className="mt-6 inline-flex h-10 items-center rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
      >
        {missingUser ? "Return to clinIQ" : "Try again"}
      </Link>
    </section>
  );
}
