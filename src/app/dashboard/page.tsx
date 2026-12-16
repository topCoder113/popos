import { auth, signOut } from "@/auth";
import BrandMark from "@/components/BrandMark";
import Link from "next/link";
import { redirect } from "next/navigation";

export const instant = false;

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <main className="min-h-screen bg-[#0B0F19] px-5 py-8 text-slate-100 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between border-b border-white/[0.07] pb-6">
          <Link href="/" aria-label="clinIQ home">
            <BrandMark variant="dark" />
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex h-10 items-center rounded-md border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
            >
              Sign out
            </button>
          </form>
        </header>

        <section className="mt-12 max-w-3xl rounded-2xl border border-white/[0.09] bg-[#111827] p-6 shadow-2xl shadow-black/20 sm:p-9">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
            clinIQ dashboard
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Welcome, {session.user.name || "clinIQ user"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            You’re signed in to your clinIQ account.
          </p>
          <dl className="mt-8 grid gap-4 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Name
              </dt>
              <dd className="mt-2 text-sm text-slate-200">
                {session.user.name || "Name unavailable"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Email
              </dt>
              <dd className="mt-2 break-all text-sm text-slate-200">
                {session.user.email || "Email unavailable"}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
