import { createHash, randomBytes } from "node:crypto";

export const INVITATION_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000;

export class InvitationUrlConfigurationError extends Error {}

export function normalizeInvitationEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidInvitationEmail(email: string) {
  return (
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}

export function createInvitationToken() {
  return randomBytes(32).toString("base64url");
}

export function isValidInvitationToken(token: string) {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

export function hashInvitationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function buildInvitationUrl(token: string) {
  const rawBaseUrl = process.env.NEXT_PUBLIC_SITE_URL;

  let baseUrl: URL;
  try {
    baseUrl = new URL(rawBaseUrl || "https://cliniq.ai");
  } catch {
    throw new InvitationUrlConfigurationError();
  }

  if (
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.search ||
    baseUrl.hash ||
    baseUrl.pathname !== "/"
  ) {
    throw new InvitationUrlConfigurationError();
  }

  if (
    baseUrl.protocol === "http:" &&
    (process.env.NODE_ENV !== "development" || !rawBaseUrl)
  ) {
    throw new InvitationUrlConfigurationError();
  }

  if (
    baseUrl.protocol !== "https:" &&
    baseUrl.protocol !== "http:"
  ) {
    throw new InvitationUrlConfigurationError();
  }

  const invitationUrl = new URL(
    "/dashboard/invitations/accept",
    baseUrl.origin,
  );
  invitationUrl.searchParams.set("token", token);
  return invitationUrl.toString();
}
