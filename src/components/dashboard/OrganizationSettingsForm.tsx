"use client";

import { useActionState } from "react";
import {
  updateOrganizationAction,
} from "@/app/dashboard/organizations/actions";
import type { OrganizationActionState } from "@/app/dashboard/organizations/actions";

const initialState: OrganizationActionState = {
  status: "idle",
  message: "",
};

export default function OrganizationSettingsForm({
  organizationId,
  name,
  slug,
}: {
  organizationId: string;
  name: string;
  slug: string;
}) {
  const [state, action, pending] = useActionState(
    updateOrganizationAction.bind(null, organizationId),
    initialState,
  );

  return (
    <form action={action}>
      <div>
        <label
          htmlFor="organization-settings-name"
          className="text-sm font-medium text-slate-200"
        >
          Organization name
        </label>
        <input
          id="organization-settings-name"
          name="name"
          type="text"
          required
          maxLength={80}
          defaultValue={name}
          aria-invalid={Boolean(state.fieldErrors?.name)}
          aria-describedby={
            state.fieldErrors?.name
              ? "organization-settings-name-error"
              : undefined
          }
          className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#0B0F19] px-3 text-sm text-white focus:border-[#06B6D4] focus:outline-none"
        />
        {state.fieldErrors?.name && (
          <p
            id="organization-settings-name-error"
            className="mt-2 text-xs text-rose-300"
          >
            {state.fieldErrors.name}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label
          htmlFor="organization-settings-slug"
          className="text-sm font-medium text-slate-200"
        >
          URL slug
        </label>
        <input
          id="organization-settings-slug"
          name="slug"
          type="text"
          required
          maxLength={60}
          defaultValue={slug}
          aria-invalid={Boolean(state.fieldErrors?.slug)}
          aria-describedby={
            state.fieldErrors?.slug
              ? "organization-settings-slug-error"
              : "organization-settings-slug-help"
          }
          className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#0B0F19] px-3 font-mono text-sm text-white focus:border-[#06B6D4] focus:outline-none"
        />
        {state.fieldErrors?.slug ? (
          <p
            id="organization-settings-slug-error"
            className="mt-2 text-xs text-rose-300"
          >
            {state.fieldErrors.slug}
          </p>
        ) : (
          <p
            id="organization-settings-slug-help"
            className="mt-2 text-xs text-slate-500"
          >
            Lowercase letters, numbers, and single hyphens only.
          </p>
        )}
      </div>

      <div
        aria-live="polite"
        className={`mt-5 text-sm ${
          state.status === "success" ? "text-emerald-300" : "text-rose-300"
        }`}
      >
        {state.status !== "idle" && state.message}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 h-11 rounded-lg bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
      >
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
