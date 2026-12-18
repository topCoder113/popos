import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import { getDashboardContext } from "@/lib/dashboard";

export const instant = false;

export default async function MembershipsPage() {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  return (
    <div>
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
          Memberships
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          Organization memberships
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Your current organization roles and membership status.
        </p>
      </header>

      {context.memberships.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-white">
            No memberships found
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Ask an organization owner or administrator for an invitation. Your
            membership details will appear here once they are added.
          </p>
        </section>
      ) : (
        <div className="mt-8 overflow-hidden rounded-xl border border-white/[0.09] bg-[#111827]">
          {context.memberships.map((membership) => (
            <article
              key={membership.id}
              className="flex flex-col gap-4 border-b border-white/[0.07] p-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-base font-semibold text-white">
                  {membership.organization.name}
                </h2>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  {membership.organization.slug}
                </p>
              </div>
              <dl className="flex flex-wrap gap-2">
                <div className="rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 px-3 py-1.5">
                  <dt className="sr-only">Role</dt>
                  <dd className="text-xs font-medium text-[#A5B4FC]">
                    {membership.role}
                  </dd>
                </div>
                <div className="rounded-full border border-white/10 px-3 py-1.5">
                  <dt className="sr-only">Status</dt>
                  <dd className="text-xs font-medium text-slate-300">
                    {membership.status}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
