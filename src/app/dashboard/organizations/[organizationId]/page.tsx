import { notFound } from "next/navigation";
import Link from "next/link";
import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import OrganizationSettingsForm from "@/components/dashboard/OrganizationSettingsForm";
import { getDashboardContext } from "@/lib/dashboard";

export const instant = false;

export default async function OrganizationDetailsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  const membership = context.memberships.find(
    (item) =>
      item.organizationId === organizationId && item.status === "ACTIVE",
  );

  if (!membership) {
    notFound();
  }

  const organization = membership.organization;
  const isOwner = membership.role === "OWNER";
  const createdAt = organization.createdAt.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div>
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
          Organization details
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {organization.name}
        </h1>
        <p className="mt-3 font-mono text-xs text-slate-500">
          {organization.slug}
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
        <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            Organization information
          </h2>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                Name
              </dt>
              <dd className="mt-2 text-sm text-slate-200">
                {organization.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                URL slug
              </dt>
              <dd className="mt-2 font-mono text-sm text-slate-200">
                {organization.slug}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                Your role
              </dt>
              <dd className="mt-2 text-sm text-slate-200">
                {membership.role}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                Membership status
              </dt>
              <dd className="mt-2 text-sm text-slate-200">
                {membership.status}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                Created
              </dt>
              <dd className="mt-2 text-sm text-slate-200">{createdAt}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            Organization settings
          </h2>
          {isOwner ? (
            <div className="mt-6">
              <OrganizationSettingsForm
                organizationId={organization.id}
                name={organization.name}
                slug={organization.slug}
              />
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Only an organization owner can update its name or URL slug.
            </p>
          )}
        </section>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/dashboard/organizations/${encodeURIComponent(organization.id)}/documents`}
          className="inline-flex h-11 items-center rounded-lg bg-[#4F46E5] px-5 text-sm font-medium text-white transition hover:bg-[#4338CA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          Documents
        </Link>
        <Link
          href={`/dashboard/organizations/${encodeURIComponent(organization.id)}/team`}
          className="inline-flex h-11 items-center rounded-lg border border-white/10 px-5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          Manage team
        </Link>
      </div>
    </div>
  );
}
