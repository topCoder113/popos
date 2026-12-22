import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import DocumentManagement from "@/components/dashboard/DocumentManagement";
import { getDashboardContext } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function OrganizationDocumentsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  const membership = await prisma.membership.findUnique({
    where: {
      userId_organizationId: {
        userId: context.user.id,
        organizationId,
      },
    },
  });

  if (!membership || membership.status !== "ACTIVE") {
    notFound();
  }

  const organization =
    await prisma.organization.findUnique({
      where: { id: organizationId },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

  if (!organization) {
    notFound();
  }

  return (
    <div>
      <Link
        href={`/dashboard/organizations/${encodeURIComponent(organization.id)}`}
        className="mb-5 inline-flex h-9 items-center gap-2 rounded-lg text-sm font-medium text-slate-400 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to organization overview
      </Link>
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
          Organization documents
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {organization.name}
        </h1>
        <p className="mt-3 font-mono text-xs text-slate-500">
          {organization.slug}
        </p>
      </header>

      <DocumentManagement
        organizationId={organization.id}
      />
    </div>
  );
}
