'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, ShieldCheck, Sparkles, ArrowUpRight } from 'lucide-react';

const STARTER_PROMPTS = [
  'How does HL7 FHIR R4 extraction work?',
  'Explain deployment-specific retention & VPC options',
  'What are your p95 latency and fidelity metrics?',
];

const initialMessages: UIMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text: 'Welcome to clinIQ Systems. Ask about our `HL7 FHIR R4` extraction pipelines, citation-backed RAG, or private VPC deployment. *(Do not paste real PHI.)*',
      },
    ],
  },
];

export default function ClinIQChatWidget({ initialOpen = false }: { initialOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/contact/chat',
    }),
    messages: initialMessages,
  });
  const [input, setInput] = useState('');
  const isLoading = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {isOpen && (
        <div className="mb-3 flex h-[520px] w-[380px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white">
                  clinIQ Architect AI
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-950/70 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                  <ShieldCheck className="h-3 w-3" />
                  Architecture review
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Grounded in clinIQ Platform & Governance Docs
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-800 bg-slate-900 text-slate-200'
                  }`}
                >
                  <div className="whitespace-pre-wrap">
                    {m.parts.map((part, index) =>
                      part.type === 'text' ? <span key={index}>{part.text}</span> : null,
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
                Retrieving grounded specs...
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-900/50 bg-red-950/40 p-2.5 text-xs text-red-300">
                Connection error. Please verify your API key or try again.
              </div>
            )}

            {/* Starter Prompts (shown only before first user message) */}
            {messages.length === 1 && (
              <div className="pt-2">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Suggested queries
                </p>
                <div className="flex flex-col gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage({ text: prompt })}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-left text-xs text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
                    >
                      <span>{prompt}</span>
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Consultation Banner */}
          <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-900/50 px-4 py-2 text-[11px] text-slate-400">
            <span>Need custom VPC deployment?</span>
            <a
              href="#consultation"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-0.5 font-medium text-blue-400 hover:text-blue-300"
            >
              Schedule Review <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!input.trim() || isLoading) return;
              sendMessage({ text: input });
              setInput('');
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-slate-950 p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about FHIR R4, RAG, VPC..."
              className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="rounded-lg bg-blue-600 p-2 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="ml-auto flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-blue-950/50 transition hover:bg-blue-500"
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-4 w-4" />
            <span>Ask clinIQ AI</span>
          </>
        )}
      </button>
    </div>
  );
}
