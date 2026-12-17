"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";

export default function AuthActions({ mobile = false }: { mobile?: boolean }) {
  const { data: session, status } = useSession();
  const containerClass = mobile
    ? "mt-2 grid gap-2"
    : "hidden items-center gap-2 sm:flex";
  const secondaryButtonClass = mobile
    ? "flex h-10 w-full items-center justify-center rounded-md border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] disabled:opacity-60"
    : "flex h-10 items-center justify-center rounded-md px-3 text-sm font-medium text-slate-300 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] disabled:opacity-60";
  const primaryButtonClass =
    "flex h-10 items-center justify-center rounded-md bg-[#4F46E5] px-4 text-sm font-semibold text-white shadow-[0_0_24px_rgba(79,70,229,0.18)] transition hover:bg-[#6359eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] disabled:opacity-60";
  const accountButtonClass = mobile
    ? "flex h-10 w-full items-center justify-center rounded-md border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
    : "flex h-10 items-center justify-center rounded-md px-3 text-sm font-medium text-slate-300 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]";
  const isLoading = status === "loading";

  if (session?.user) {
    return (
      <div className={containerClass}>
        <Link href="/dashboard" className={accountButtonClass}>
          Dashboard
        </Link>
        <button
          type="button"
          onClick={() => signOut({ redirectTo: "/" })}
          className={accountButtonClass}
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className={containerClass} aria-busy={isLoading}>
      <button
        type="button"
        disabled={isLoading}
        onClick={() => signIn("google", { redirectTo: "/dashboard" })}
        className={secondaryButtonClass}
      >
        Sign in
      </button>
      <button
        type="button"
        disabled={isLoading}
        onClick={() => signIn("google", { redirectTo: "/dashboard" })}
        className={primaryButtonClass}
      >
        Get started
      </button>
    </div>
  );
}
