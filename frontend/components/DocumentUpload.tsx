"use client";

import { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

interface IngestResponse {
  message: string;
  files_processed: number;
  chunks_indexed: number;
  files_skipped: number;
}

export default function DocumentUpload() {
  const [path, setPath] = useState("../data/sources/demo-docs");
  const [result, setResult] = useState<IngestResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitPath() {
    setLoading(true);
    const resp = await fetch(`${API_BASE}/ingest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source_path: path })
    });
    const data = (await resp.json()) as IngestResponse;
    setResult(data);
    setLoading(false);
  }

  return (
    <div className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-xl shadow-slate-900/50">
      <div className="space-y-1">
        <label className="text-xs uppercase tracking-[0.3em] text-slate-400" htmlFor="path">
          Source directory
        </label>
        <input
          id="path"
          className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-lime-300/60 focus:outline-none focus:ring-2 focus:ring-lime-300/40"
          value={path}
          onChange={(event) => setPath(((event.target as unknown) as { value: string }).value)}
        />
      </div>
      <button
        className="w-full rounded-2xl bg-gradient-to-r from-lime-400/90 to-emerald-500/90 px-6 py-3 text-base font-semibold text-slate-950 shadow-lg shadow-lime-500/40 transition hover:brightness-110 disabled:opacity-50"
        onClick={submitPath}
        disabled={loading}
      >
        {loading ? "Streaming chunks…" : "Run ingestion"}
      </button>
      {result && (
        <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-slate-100">
          <p className="font-semibold text-white">{result.message}</p>
          <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs uppercase tracking-[0.25em] text-slate-400">
            <div>
              <p className="text-2xl font-bold text-white">{result.files_processed}</p>
              <p>processed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{result.chunks_indexed}</p>
              <p>chunks</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{result.files_skipped}</p>
              <p>skipped</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
