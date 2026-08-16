"use client";

import { useState, type ChangeEvent, KeyboardEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface SourceChunk {
  title: string;
  snippet: string;
  source: string;
}

export default function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sources, setSources] = useState<SourceChunk[]>([]);
  const [loading, setLoading] = useState(false);

  async function askAgent() {
    if (!input.trim()) return;
    const nextMessages = [...messages, { role: "user" as const, content: input }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    const resp = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: input })
    });
    const data = await resp.json();
    setMessages([...nextMessages, { role: "assistant", content: data.answer }]);
    setSources(data.sources ?? []);
    setLoading(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void askAgent();
    }
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
      <div className="relative grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="relative flex flex-col gap-4">
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-300">
            <span>Conversation</span>
            <span className="text-slate-400">Latency tuned</span>
          </div>
          <div className="flex h-[28rem] flex-col gap-3 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/40 p-4 text-sm shadow-inner">
            {!messages.length && !loading && (
              <p className="text-center text-slate-400">
                To test if model is pulling accurate info, first goto the igestion tab and ensure all documents have been ingested, then ask about a line from one of the docs...
              </p>
            )}
            {messages.map((msg: Message, idx: number) => (
              <div
                key={idx}
                className={`max-w-[92%] rounded-2xl px-4 py-3 shadow-lg ring-1 transition-all ${
                  msg.role === "user"
                    ? "self-end bg-sky-600/90 text-white ring-white/20"
                    : "self-start bg-white/10 text-white ring-white/5"
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
                  {msg.role === "user" ? "You" : "Agent"}
                </p>
                {msg.role === "assistant" ? (
                  <div className="markdown-body text-sm text-slate-100">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ node, ...props }) => <p className="leading-relaxed" {...props} />,
                        ul: ({ node, ...props }) => <ul className="ml-4 list-disc space-y-1" {...props} />,
                        ol: ({ node, ...props }) => <ol className="ml-4 list-decimal space-y-1" {...props} />,
                        strong: ({ node, ...props }) => <strong className="font-semibold text-white" {...props} />
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="leading-relaxed">{msg.content}</p>
                )}
              </div>
            ))}
            {loading && <p className="text-center text-slate-400">Agent thinking…</p>}
          </div>
            <div className="relative z-10 flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/30 p-4 shadow-lg shadow-slate-900/40">
            <label htmlFor="chat-input" className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Prompt the agent
            </label>
            <div className="flex flex-col gap-3 md:flex-row">
              <textarea
                id="chat-input"
                rows={input.split("\n").length < 3 ? input.split("\n").length || 1 : 3}
                className="flex-1 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-base text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 md:min-h-[3.25rem]"
                placeholder="Ask about your documents/files the model has ingested..."
                value={input}
                onKeyDown={handleKeyDown}
                onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setInput(event.target.value)}
                disabled={loading}
              />
              <button
                className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-sky-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={askAgent}
                disabled={loading}
              >
                {loading ? "Thinking…" : "Send"}
              </button>
            </div>
          </div>
          </div>
        </div>
        <aside className="rounded-3xl border border-white/10 bg-slate-900/40 p-4 shadow-lg">
          <h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">Citations</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {sources.map((source, idx) => (
              <li key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-sm">
                <p className="text-xs uppercase tracking-[0.4em] text-slate-400">S{idx + 1}</p>
                <p className="font-semibold text-white">{source.title || `Source ${idx + 1}`}</p>
                <p className="text-slate-300">{source.snippet}</p>
                {source.source && (
                  <p className="text-xs text-slate-400">{source.source}</p>
                )}
              </li>
            ))}
            {!sources.length && (
              <li className="rounded-2xl border border-dashed border-white/10 bg-white/0 p-3 text-slate-400">
                Ask a question to see retrieved context.
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
