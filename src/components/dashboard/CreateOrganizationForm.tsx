"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  createOrganizationAction,
} from "@/app/dashboard/organizations/actions";
import type { OrganizationActionState } from "@/app/dashboard/organizations/actions";

const initialState: OrganizationActionState = {
  status: "idle",
  message: "",
};

export default function CreateOrganizationForm() {
  const [state, action, pending] = useActionState(
    createOrganizationAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state.status]);

  return (
    <form
      ref={formRef}
      action={action}
      className="rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-white">
          Create an organization
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          A URL-friendly slug is generated automatically from the organization
          name.
        </p>
      </div>

      <div className="mt-5">
        <label
          htmlFor="organization-name"
          className="text-sm font-medium text-slate-200"
        >
          Organization name
        </label>
        <input
          id="organization-name"
          name="name"
          type="text"
          required
          maxLength={80}
          autoComplete="organization"
          aria-invalid={Boolean(state.fieldErrors?.name)}
          aria-describedby={
            state.fieldErrors?.name ? "organization-name-error" : undefined
          }
          className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#0B0F19] px-3 text-sm text-white placeholder:text-slate-600 focus:border-[#06B6D4] focus:outline-none"
          placeholder="Acme Clinical Systems"
        />
        {state.fieldErrors?.name && (
          <p
            id="organization-name-error"
            className="mt-2 text-xs text-rose-300"
          >
            {state.fieldErrors.name}
          </p>
        )}
      </div>

      <div
        aria-live="polite"
        className={`mt-4 text-sm ${
          state.status === "success" ? "text-emerald-300" : "text-rose-300"
        }`}
      >
        {state.status !== "idle" && state.message}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 h-11 w-full rounded-lg bg-[#4F46E5] px-4 text-sm font-semibold text-white transition hover:bg-[#6359eb] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] sm:w-auto"
      >
        {pending ? "Creating..." : "Create organization"}
      </button>
    </form>
  );
}
