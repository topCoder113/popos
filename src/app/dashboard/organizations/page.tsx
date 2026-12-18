import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import CreateOrganizationForm from "@/components/dashboard/CreateOrganizationForm";
import { getDashboardContext } from "@/lib/dashboard";

export const instant = false;

export default async function OrganizationsPage() {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  const activeMemberships = context.memberships.filter(
    (membership) => membership.status === "ACTIVE",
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

      <div className="mt-8">
        <CreateOrganizationForm />
      </div>

      {activeMemberships.length === 0 ? (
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
          {activeMemberships.map((membership) => (
            <article
              key={membership.id}
              className="rounded-xl border border-white/[0.09] bg-[#111827] p-5"
            >
              <a
                href={`/dashboard/organizations/${membership.organization.id}`}
                className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
              >
                <h2 className="text-lg font-semibold text-white">
                  {membership.organization.name}
                </h2>
                <p className="mt-2 font-mono text-xs text-slate-500">
                  {membership.organization.slug}
                </p>
                <dl className="mt-5 flex flex-wrap gap-2">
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
                <p className="mt-4 text-xs text-slate-500">
                  Created{" "}
                  {membership.organization.createdAt.toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  )}
                </p>
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
