"use client";

import { useState, type ChangeEvent } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

type LoanResponse = {
  monthly_payment: number;
  total_paid: number;
  total_interest: number;
};

export default function LoanCalculatorForm() {
  const [principal, setPrincipal] = useState(15000);
  const [rate, setRate] = useState(6.2);
  const [term, setTerm] = useState(10);
  const [result, setResult] = useState<LoanResponse | null>(null);

  async function calculate() {
    const resp = await fetch(`${API_BASE}/loan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ principal, annual_interest_rate: rate, term_years: term })
    });
    const data = (await resp.json()) as LoanResponse;
    setResult(data);
  }

  return (
    <div className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-xl shadow-slate-900/50">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="text-xs uppercase tracking-[0.3em] text-slate-400">
          Principal ($)
          <input
            type="number"
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white focus:border-lime-300/60 focus:outline-none focus:ring-2 focus:ring-lime-300/30"
            value={principal}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setPrincipal(Number(event.target.value))}
          />
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-slate-400">
          Annual rate (%)
          <input
            type="number"
            step="0.1"
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white focus:border-lime-300/60 focus:outline-none focus:ring-2 focus:ring-lime-300/30"
            value={rate}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setRate(Number(event.target.value))}
          />
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-slate-400">
          Term (years)
          <input
            type="number"
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white focus:border-lime-300/60 focus:outline-none focus:ring-2 focus:ring-lime-300/30"
            value={term}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setTerm(Number(event.target.value))}
          />
        </label>
      </div>
      <button
        className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
        onClick={calculate}
      >
        Calculate payment
      </button>
      {result && (
        <div className="grid gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-slate-100 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Monthly payment</p>
            <p className="text-2xl font-bold text-white">${result.monthly_payment.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Total paid</p>
            <p className="text-2xl font-bold text-white">${result.total_paid.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Total interest</p>
            <p className="text-2xl font-bold text-white">${result.total_interest.toFixed(2)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
