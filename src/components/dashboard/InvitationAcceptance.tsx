"use client";

import { useActionState } from "react";
import { signIn } from "next-auth/react";
import {
  acceptInvitationAction,
  type InvitationAcceptanceActionState,
} from "@/app/dashboard/invitations/accept/actions";

const initialState: InvitationAcceptanceActionState = {
  status: "idle",
  message: "",
};

export function InvitationSignInButton({
  callbackUrl,
}: {
  callbackUrl: string;
}) {
  return (
    <button
      type="button"
      onClick={() => void signIn("google", { redirectTo: callbackUrl })}
      className="mt-6 h-11 rounded-lg bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
    >
      Sign in with Google
    </button>
  );
}

export default function AcceptInvitationForm({
  token,
  organizationName,
}: {
  token: string;
  organizationName: string;
}) {
  const [state, action, pending] = useActionState(
    acceptInvitationAction.bind(null, token),
    initialState,
  );

  return (
    <form action={action}>
      <p className="mt-3 text-sm leading-6 text-slate-400">
        Accept the invitation to join{" "}
        <span className="font-medium text-slate-200">
          {organizationName}
        </span>
        .
      </p>

      <div
        aria-live="polite"
        className="mt-5 text-sm text-rose-300"
      >
        {state.status === "error" && state.message}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 h-11 rounded-lg bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
      >
        {pending ? "Accepting..." : "Accept invitation"}
      </button>
    </form>
  );
}
