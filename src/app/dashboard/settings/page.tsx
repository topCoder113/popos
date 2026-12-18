import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import { getDashboardContext } from "@/lib/dashboard";

export const instant = false;

export default async function SettingsPage() {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  return (
    <div>
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
          Account settings
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          Account details
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Your current profile information from the clinIQ account database.
        </p>
      </header>

      <section className="mt-8 max-w-3xl rounded-2xl border border-white/[0.09] bg-[#111827] p-6 sm:p-8">
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Name
            </dt>
            <dd className="mt-2 text-sm text-slate-200">
              {context.user.name || "Name unavailable"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Email
            </dt>
            <dd className="mt-2 break-all text-sm text-slate-200">
              {context.user.email || "Email unavailable"}
            </dd>
          </div>
        </dl>
        <p className="mt-8 border-t border-white/[0.08] pt-6 text-sm leading-6 text-slate-400">
          Account editing and organization management are not available in this
          dashboard milestone.
        </p>
      </section>
    </div>
  );
}
