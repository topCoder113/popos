"use client";

import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import { MessageSquare } from "lucide-react";

const ClinIQChatWidget = dynamic(() => import("@/components/ClinIQChatWidget"));

export default function ChatWidgetLoader() {
  const [showChat, setShowChat] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (showChat) {
    return <ClinIQChatWidget initialOpen />;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      <button
        type="button"
        disabled={isPending}
        aria-label={isPending ? "Opening clinIQ AI chat" : "Ask clinIQ AI"}
        onClick={() => startTransition(() => setShowChat(true))}
        className="ml-auto flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-blue-950/50 transition hover:bg-blue-500 disabled:cursor-wait"
      >
        <MessageSquare className="h-4 w-4" />
        <span>{isPending ? "Opening..." : "Ask clinIQ AI"}</span>
      </button>
    </div>
  );
}
