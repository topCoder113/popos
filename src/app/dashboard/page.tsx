import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import { getDashboardContext } from "@/lib/dashboard";

export const instant = false;

export default async function DashboardPage() {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  const organizationCount = context.memberships.length;

  return (
    <div>
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
          clinIQ dashboard
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Welcome, {context.user.name || "clinIQ user"}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Your authenticated clinIQ account and organization memberships.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Account
          </p>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-xs text-slate-500">Name</dt>
              <dd className="mt-1 text-sm text-slate-200">
                {context.user.name || "Name unavailable"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Email</dt>
              <dd className="mt-1 break-all text-sm text-slate-200">
                {context.user.email || "Email unavailable"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Organizations
          </p>
          <p className="mt-4 text-4xl font-semibold text-white">
            {organizationCount}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {organizationCount === 1
              ? "organization membership"
              : "organization memberships"}
          </p>
        </section>
      </div>

      <section className="mt-8">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Organization memberships
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Organizations linked to your account, including your role and
            membership status.
          </p>
        </div>

        {context.memberships.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-white">
              No organization membership yet
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Ask an organization owner or administrator for an invitation.
              Once your membership is added, the organization and its role will
              appear here.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.09] bg-[#111827]">
            {context.memberships.map((membership) => (
              <article
                key={membership.id}
                className="flex flex-col gap-4 border-b border-white/[0.07] p-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {membership.organization.name}
                  </h3>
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
      </section>
    </div>
  );
}
