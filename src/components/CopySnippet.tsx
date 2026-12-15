"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export default function CopySnippet({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="flex h-8 items-center gap-1.5 rounded-md border border-white/10 px-2.5 text-[10px] font-medium text-slate-400 transition hover:border-white/20 hover:text-white"
      aria-label="Copy code snippet"
    >
      {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
