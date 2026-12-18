import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import { getDashboardContext } from "@/lib/dashboard";

export const instant = false;

export default async function OrganizationsPage() {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  const organizations = context.memberships.map(
    (membership) => membership.organization,
  );

  return (
    <div>
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
          Organizations
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          Your organizations
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Organizations linked to your account through your current memberships.
        </p>
      </header>

      {organizations.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-white">
            No organizations linked yet
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Ask an organization owner or administrator for an invitation. Your
            organization will appear here when a membership is added.
          </p>
        </section>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {organizations.map((organization) => (
            <article
              key={organization.id}
              className="rounded-xl border border-white/[0.09] bg-[#111827] p-5"
            >
              <h2 className="text-lg font-semibold text-white">
                {organization.name}
              </h2>
              <p className="mt-2 font-mono text-xs text-slate-500">
                {organization.slug}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
