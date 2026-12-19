"use client";

import { useActionState, useState } from "react";
import {
  createInvitationAction,
  revokeInvitationAction,
  type InvitationActionState,
  type RevokeInvitationActionState,
} from "@/app/dashboard/organizations/[organizationId]/team/actions";

type PendingInvitation = {
  id: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  expiresAt: string;
};

type ExpiredInvitation = PendingInvitation;

type Member = {
  id: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  status: "ACTIVE" | "INVITED" | "SUSPENDED";
  user: {
    name: string | null;
    email: string | null;
  };
};

const createInitialState: InvitationActionState = {
  status: "idle",
  message: "",
};

const revokeInitialState: RevokeInvitationActionState = {
  status: "idle",
  message: "",
};

function CopyInvitationUrl({ url }: { url: string }) {
  const [copyStatus, setCopyStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }

      await navigator.clipboard.writeText(url);
      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <div className="mt-5 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.05] p-4">
      <p className="text-sm font-medium text-emerald-200">
        Invitation link created
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-400">
        Copy this link now. It will not be displayed again.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          readOnly
          value={url}
          aria-label="Invitation URL"
          className="h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0B0F19] px-3 font-mono text-xs text-slate-300"
        />
        <button
          type="button"
          onClick={() => void copy()}
          className="h-10 rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          {copyStatus === "success" ? "Copied" : "Copy link"}
        </button>
      </div>
      <p
        aria-live="polite"
        className={`mt-3 text-xs ${
          copyStatus === "success"
            ? "text-emerald-300"
            : "text-rose-300"
        }`}
      >
        {copyStatus === "success"
          ? "Invitation link copied."
          : copyStatus === "error"
            ? "The invitation link could not be copied. Select it and copy manually."
            : ""}
      </p>
    </div>
  );
}

function RevokeInvitation({
  organizationId,
  invitationId,
}: {
  organizationId: string;
  invitationId: string;
}) {
  const [state, action, pending] = useActionState(
    revokeInvitationAction.bind(
      null,
      organizationId,
      invitationId,
    ),
    revokeInitialState,
  );

  return (
    <div>
      <form action={action}>
        <button
          type="submit"
          disabled={pending}
          className="h-9 rounded-lg border border-rose-400/20 px-3 text-xs font-medium text-rose-300 transition hover:bg-rose-400/[0.08] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          {pending ? "Revoking..." : "Revoke"}
        </button>
      </form>
      {state.status !== "idle" && (
        <p
          aria-live="polite"
          className={`mt-2 text-xs ${
            state.status === "success"
              ? "text-emerald-300"
              : "text-rose-300"
          }`}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}

export default function TeamManagement({
  organizationId,
  actorRole,
  members,
  pendingInvitations,
  expiredInvitations,
}: {
  organizationId: string;
  actorRole: "OWNER" | "ADMIN" | "MEMBER";
  members: Member[];
  pendingInvitations: PendingInvitation[];
  expiredInvitations: ExpiredInvitation[];
}) {
  const [state, action, pending] = useActionState(
    createInvitationAction.bind(null, organizationId),
    createInitialState,
  );
  const canInvite = actorRole === "OWNER" || actorRole === "ADMIN";

  return (
    <div className="space-y-8">
      {canInvite && (
        <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            Invite a team member
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Invitations expire after seven days. The link is shown once.
          </p>

          <form action={action} className="mt-5">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
              <div>
                <label
                  htmlFor="invitation-email"
                  className="text-sm font-medium text-slate-200"
                >
                  Email address
                </label>
                <input
                  id="invitation-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  aria-invalid={Boolean(state.fieldErrors?.email)}
                  className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#0B0F19] px-3 text-sm text-white focus:border-[#06B6D4] focus:outline-none"
                  placeholder="teammate@example.com"
                />
                {state.fieldErrors?.email && (
                  <p className="mt-2 text-xs text-rose-300">
                    {state.fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="invitation-role"
                  className="text-sm font-medium text-slate-200"
                >
                  Role
                </label>
                <select
                  id="invitation-role"
                  name="role"
                  required
                  defaultValue="MEMBER"
                  aria-invalid={Boolean(state.fieldErrors?.role)}
                  className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#0B0F19] px-3 text-sm text-white focus:border-[#06B6D4] focus:outline-none"
                >
                  {actorRole === "OWNER" && <option value="ADMIN">ADMIN</option>}
                  <option value="MEMBER">MEMBER</option>
                </select>
                {state.fieldErrors?.role && (
                  <p className="mt-2 text-xs text-rose-300">
                    {state.fieldErrors.role}
                  </p>
                )}
              </div>
            </div>

            <div
              aria-live="polite"
              className={`mt-4 text-sm ${
                state.status === "success"
                  ? "text-emerald-300"
                  : "text-rose-300"
              }`}
            >
              {state.status !== "idle" && state.message}
            </div>

            <button
              type="submit"
              disabled={pending}
              className="mt-5 h-11 rounded-lg bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
            >
              {pending ? "Creating..." : "Create invitation"}
            </button>
          </form>

          {state.status === "success" && state.invitationUrl && (
            <CopyInvitationUrl url={state.invitationUrl} />
          )}
        </section>

      )}

      <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-white">
          Expired invitations
        </h2>
        {expiredInvitations.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            No expired invitations.
          </p>
        ) : (
          <div className="mt-5 divide-y divide-white/[0.07]">
            {expiredInvitations.map((invitation) => (
              <article
                key={invitation.id}
                className="py-4 first:pt-0 last:pb-0"
              >
                <p className="text-sm font-medium text-slate-200">
                  {invitation.email}
                </p>
                <p className="mt-1 text-xs text-rose-300">
                  {invitation.role} · Expired{" "}
                  {new Date(invitation.expiresAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  )}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-white">Members</h2>
        <div className="mt-5 divide-y divide-white/[0.07]">
          {members.map((member) => (
            <article
              key={member.id}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-medium text-slate-200">
                  {member.user.name || member.user.email || "Unknown member"}
                </p>
                {member.user.email && (
                  <p className="mt-1 text-xs text-slate-500">
                    {member.user.email}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <span className="rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 px-3 py-1.5 text-xs text-[#A5B4FC]">
                  {member.role}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300">
                  {member.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-white">
          Pending invitations
        </h2>
        {pendingInvitations.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            No pending invitations.
          </p>
        ) : (
          <div className="mt-5 divide-y divide-white/[0.07]">
            {pendingInvitations.map((invitation) => {
              const canRevoke =
                actorRole === "OWNER" ||
                (actorRole === "ADMIN" &&
                  invitation.role === "MEMBER");

              return (
                <article
                  key={invitation.id}
                  className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {invitation.email}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {invitation.role} · Expires{" "}
                      {new Date(invitation.expiresAt).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                  {canRevoke && (
                    <RevokeInvitation
                      organizationId={organizationId}
                      invitationId={invitation.id}
                    />
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
