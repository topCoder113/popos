import { auth } from "@/auth";
import AcceptInvitationForm, {
  InvitationSignInButton,
} from "@/components/dashboard/InvitationAcceptance";
import {
  hashInvitationToken,
  isValidInvitationToken,
  normalizeInvitationEmail,
} from "@/lib/invitations";
import { prisma } from "@/lib/prisma";

export const instant = false;

function InvitationState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-white/[0.09] bg-[#111827] p-6 sm:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
        Invitation
      </p>
      <h1 className="mt-3 text-2xl font-semibold text-white">{title}</h1>
      <p className="mt-3 text-sm leading-6 text-slate-400">
        {description}
      </p>
      {action}
    </section>
  );
}

export default async function InvitationAcceptancePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token || !isValidInvitationToken(token)) {
    return (
      <InvitationState
        title="Invalid invitation link"
        description="This invitation link is missing or invalid. Ask an organization administrator to create a new invitation."
      />
    );
  }

  const invitation =
    await prisma.organizationInvitation.findUnique({
      where: {
        tokenHash: hashInvitationToken(token),
      },
      select: {
        email: true,
        status: true,
        expiresAt: true,
        organization: {
          select: {
            name: true,
          },
        },
      },
    });

  if (!invitation) {
    return (
      <InvitationState
        title="Invalid invitation link"
        description="This invitation link is missing or invalid. Ask an organization administrator to create a new invitation."
      />
    );
  }

  if (invitation.status === "REVOKED") {
    return (
      <InvitationState
        title="Invitation revoked"
        description="This invitation has been revoked. Ask an organization administrator for a new invitation."
      />
    );
  }

  if (invitation.status === "ACCEPTED") {
    return (
      <InvitationState
        title="Invitation already accepted"
        description="This invitation has already been used. Sign in to access your organization."
      />
    );
  }

  if (invitation.expiresAt.getTime() <= Date.now()) {
    return (
      <InvitationState
        title="Invitation expired"
        description="This invitation has expired. Ask an organization administrator to create a new invitation."
      />
    );
  }

  const session = await auth();
  const sessionEmail = session?.user?.email;

  if (!sessionEmail) {
    const callbackUrl = `/dashboard/invitations/accept?token=${encodeURIComponent(token)}`;
    return (
      <InvitationState
        title="Sign in to accept"
        description="Sign in with the Google account that received this invitation."
        action={<InvitationSignInButton callbackUrl={callbackUrl} />}
      />
    );
  }

  if (
    normalizeInvitationEmail(sessionEmail) !==
    normalizeInvitationEmail(invitation.email)
  ) {
    return (
      <InvitationState
        title="Different email address"
        description="This invitation is for a different email address. Sign out and sign in with the invited account."
      />
    );
  }

  const user = await prisma.user.findFirst({
    where: {
      email: {
        equals: normalizeInvitationEmail(sessionEmail),
        mode: "insensitive",
      },
    },
    select: {
      id: true,
    },
  });

  if (!user) {
    return (
      <InvitationState
        title="Account unavailable"
        description="We could not find a clinIQ account for this session. Sign out and sign in again."
      />
    );
  }

  return (
    <InvitationState
      title="Accept organization invitation"
      description=""
      action={
        <AcceptInvitationForm
          token={token}
          organizationName={invitation.organization.name}
        />
      }
    />
  );
}
