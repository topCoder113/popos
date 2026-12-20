"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, LockKeyhole, X } from "lucide-react";
import { FormEvent, ReactNode, useEffect, useState } from "react";

export function openArchitectureReview(track?: string) {
  window.dispatchEvent(new CustomEvent("architecture-review-open", { detail: { track } }));
}

export function ArchitectureReviewButton({
  children,
  className,
  track,
}: {
  children: ReactNode;
  className?: string;
  track?: string;
}) {
  return (
    <button type="button" className={className} onClick={() => openArchitectureReview(track)}>
      {children}
    </button>
  );
}

const tracks = [
  "Medical Informatics / Healthcare",
  "Enterprise Automation",
  "Custom AI/ML Infrastructure",
  "Security & Governance Review",
];

const deployments = ["Private VPC", "On-Premise", "Managed Cloud", "Unsure"];

function getCalendlyUrl(fullName: string, workEmail: string) {
  const url = new URL(process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/topdev-labs/30min");
  if (fullName.trim()) url.searchParams.set("name", fullName.trim());
  if (workEmail.trim()) url.searchParams.set("email", workEmail.trim());
  return url.toString();
}

export default function ArchitectureReviewModal() {
  const [open, setOpen] = useState(false);
  const [track, setTrack] = useState(tracks[0]);
  const [deployment, setDeployment] = useState(deployments[0]);
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [submission, setSubmission] = useState<{
    fullName: string;
    workEmail: string;
    track: string;
    deployment: string;
    notes: string;
  } | null>(null);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const customEvent = event as CustomEvent<{ track?: string }>;
      if (customEvent.detail?.track) setTrack(customEvent.detail.track);
      setSubmitted(false);
      setLoading(false);
      setError("");
      setSubmission(null);
      setFullName("");
      setWorkEmail("");
      setOpen(true);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("architecture-review-open", handleOpen);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("architecture-review-open", handleOpen);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      fullName: String(form.get("name") ?? "").trim(),
      workEmail: String(form.get("email") ?? "").trim(),
      track,
      deployment,
      notes: String(form.get("notes") ?? "").trim(),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to submit your request.");
      }
      setSubmission(payload);
      setSubmitted(true);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to submit your request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#05070c]/75 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Architecture review"
          tabIndex={-1}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="max-h-[94vh] w-full overflow-y-auto rounded-t-2xl border border-white/[0.09] bg-[#0D1320] shadow-2xl sm:max-w-[960px] sm:rounded-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-white/10 bg-[#0D1320] text-slate-400 transition hover:text-white"
              aria-label="Close architecture review"
            >
              <X size={17} />
            </button>

            {submitted ? (
              <div className="grid min-h-[560px] place-items-center px-6 py-16 text-center">
                <div className="max-w-md">
                  <div className="mx-auto grid size-14 place-items-center rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300">
                    <CheckCircle2 size={26} />
                  </div>
                  <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">Request received</p>
                  <h2 className="heading-section mt-3 text-white">Your architecture brief is on file</h2>
                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    A solutions architect will follow up by email. You can also choose a time directly on Calendly.
                  </p>
                  {submission && (
                    <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left">
                      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">Submission summary</p>
                      <dl className="mt-3 grid gap-2 text-xs text-slate-300">
                        <div className="flex justify-between gap-4"><dt className="text-slate-500">Name</dt><dd>{submission.fullName}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-slate-500">Email</dt><dd className="break-all">{submission.workEmail}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-slate-500">Track</dt><dd className="text-right">{submission.track}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-slate-500">Deployment</dt><dd>{submission.deployment}</dd></div>
                      </dl>
                    </div>
                  )}
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    {submission && (
                      <a
                        href={getCalendlyUrl(submission.fullName, submission.workEmail)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-11 items-center justify-center gap-2 rounded-md bg-[#4F46E5] px-5 text-sm font-semibold text-white transition hover:bg-[#6359eb]"
                      >
                        Book Directly on Calendly <ArrowRight size={15} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="h-11 rounded-md border border-white/10 px-5 text-sm font-semibold text-slate-300 transition hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                <div className="border-b border-white/[0.07] px-6 py-8 sm:px-8 lg:border-b-0 lg:border-r lg:py-10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#67d8f0]">
                    <LockKeyhole size={15} /> Architecture review
                  </div>
                  <h2 className="heading-section mt-6 max-w-sm text-white">
                    30-Minute Technical Architecture &amp; Data Pipeline Review
                  </h2>
                  <p className="mt-5 text-sm leading-7 text-slate-400">
                    No slideware—direct session with our ML &amp; Informatics leads.
                  </p>
                  <div className="mt-8 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.04] p-4">
                    <p className="text-xs font-medium text-emerald-300">Confidentiality and contractual terms, including any BAA, require review and agreement for the applicable scope.</p>
                  </div>
                </div>

                <form onSubmit={submit} className="p-6 sm:p-8">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-medium text-slate-300">
                      Full Name
                      <input required name="name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-white/10 bg-white/[0.035] px-3 text-sm text-white outline-none transition focus:border-[#4F46E5]" />
                    </label>
                    <label className="text-xs font-medium text-slate-300">
                      Work Email
                      <input required name="email" type="email" value={workEmail} onChange={(event) => setWorkEmail(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-white/10 bg-white/[0.035] px-3 text-sm text-white outline-none transition focus:border-[#4F46E5]" />
                    </label>
                  </div>

                  <fieldset className="mt-5">
                    <legend className="text-xs font-medium text-slate-300">Primary Track</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {tracks.map((item) => (
                        <button
                          type="button"
                          key={item}
                          onClick={() => setTrack(item)}
                          aria-pressed={track === item}
                          className={`rounded-full border px-3 py-2 text-[10px] font-medium transition ${
                            track === item ? "border-[#4F46E5] bg-[#4F46E5]/20 text-white" : "border-white/10 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="mt-5">
                    <legend className="text-xs font-medium text-slate-300">Preferred Deployment</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {deployments.map((item) => (
                        <button
                          type="button"
                          key={item}
                          onClick={() => setDeployment(item)}
                          aria-pressed={deployment === item}
                          className={`rounded-full border px-3 py-2 text-[10px] font-medium transition ${
                            deployment === item ? "border-[#06B6D4]/50 bg-[#06B6D4]/10 text-[#67d8f0]" : "border-white/10 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <label className="mt-5 block text-xs font-medium text-slate-300">
                    Brief Data / Workflow Notes
                    <textarea
                      name="notes"
                      rows={4}
                      placeholder="Source systems, data types, scale, review policy..."
                      className="mt-2 w-full resize-none rounded-md border border-white/10 bg-white/[0.035] px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#4F46E5]"
                    />
                  </label>

                  <input type="hidden" name="track" value={track} />
                  <input type="hidden" name="deployment" value={deployment} />
                  <div className="mt-6 border-t border-white/[0.08] pt-5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">Option A / Instant booking</p>
                    <a
                      href={getCalendlyUrl(fullName, workEmail)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#4F46E5] px-4 text-sm font-semibold text-white transition hover:bg-[#6359eb]"
                    >
                      Book Directly on Calendly <ArrowRight size={16} />
                    </a>
                  </div>
                  <div className="mt-5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">Option B / Submit an architecture brief</p>
                    <p className="mt-2 text-xs leading-5 text-slate-400">Share your workflow notes and receive a direct scheduling link by email.</p>
                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-white/[0.03] px-4 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/[0.07] disabled:cursor-wait disabled:opacity-70"
                    >
                      {loading ? (
                        <>
                          <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Sending Brief
                        </>
                      ) : (
                        <>Submit Architecture Brief <ArrowRight size={16} /></>
                      )}
                    </button>
                  </div>
                  {error && (
                    <p role="alert" className="mt-3 rounded-md border border-red-400/20 bg-red-400/[0.06] px-3 py-2 text-xs text-red-300">
                      {error}
                    </p>
                  )}
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
