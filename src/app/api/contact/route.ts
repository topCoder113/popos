import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

type ContactPayload = {
  fullName: string;
  workEmail: string;
  track: string;
  deployment: string;
  notes: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: NextRequest) {
  let body: Partial<ContactPayload>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const workEmail = typeof body.workEmail === "string" ? body.workEmail.trim() : "";
  const track = typeof body.track === "string" ? body.track.trim() : "";
  const deployment = typeof body.deployment === "string" ? body.deployment.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";

  if (!fullName || !workEmail || !track || !deployment) {
    return NextResponse.json(
      { error: "Full name, work email, primary track, and preferred deployment are required." },
      { status: 400 },
    );
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(workEmail)) {
    return NextResponse.json({ error: "Please provide a valid work email address." }, { status: 400 });
  }

  const payload: ContactPayload = { fullName, workEmail, track, deployment, notes };
  const resendApiKey = process.env.RESEND_API_KEY;
  const receiver = process.env.CONTACT_RECEIVER_EMAIL || "jamescarter94113@gmail.com";

  if (!resendApiKey) {
    console.log("[Architecture Review] Resend not configured; submission received:", JSON.stringify(payload));
    return NextResponse.json({ ok: true, mode: "development" }, { status: 200 });
  }

  const calendlyUrl = new URL(process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/topdev-labs/30min");
  calendlyUrl.searchParams.set("name", fullName);
  calendlyUrl.searchParams.set("email", workEmail);

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(workEmail);
  const safeTrack = escapeHtml(track);
  const safeDeployment = escapeHtml(deployment);
  const safeNotes = escapeHtml(notes || "No workflow notes provided.");
  const safeCalendlyUrl = escapeHtml(calendlyUrl.toString());

  const text = [
    "New architecture review request",
    "",
    `Full name: ${fullName}`,
    `Work email: ${workEmail}`,
    `Primary track: ${track}`,
    `Preferred deployment: ${deployment}`,
    "",
    "Brief data / workflow notes:",
    notes || "No workflow notes provided.",
    "",
    `Schedule via Calendly: ${calendlyUrl.toString()}`,
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;color:#101827">
      <h1 style="font-size:22px">New Architecture Review Request</h1>
      <table style="width:100%;border-collapse:collapse">
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb"><strong>Full name</strong></td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${safeName}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb"><strong>Work email</strong></td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${safeEmail}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb"><strong>Primary track</strong></td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${safeTrack}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb"><strong>Deployment</strong></td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${safeDeployment}</td></tr>
      </table>
      <h2 style="font-size:16px;margin-top:24px">Brief Data / Workflow Notes</h2>
      <p style="white-space:pre-wrap;line-height:1.6">${safeNotes}</p>
      <p style="margin-top:24px"><a href="${safeCalendlyUrl}" style="color:#4F46E5;font-weight:600">Schedule via Calendly</a></p>
    </div>
  `;

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: "clinIQ Architecture <onboarding@resend.dev>",
      to: [receiver],
      replyTo: workEmail,
      subject: `[Architecture Review] ${track} — ${fullName}`,
      html,
      text,
    });

    if (error) {
      console.error("[Architecture Review] Resend delivery failed:", error);
      return NextResponse.json({ error: "Your request could not be delivered. Please try again." }, { status: 502 });
    }

    return NextResponse.json({ ok: true, mode: "email" }, { status: 200 });
  } catch (error) {
    console.error("[Architecture Review] Unexpected email error:", error);
    return NextResponse.json({ error: "Your request could not be delivered. Please try again." }, { status: 500 });
  }
}
