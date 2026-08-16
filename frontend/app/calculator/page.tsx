import LoanCalculatorForm from "../../components/LoanCalculatorForm";

export default function CalculatorPage() {
  return (
    <section className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-900/40 backdrop-blur">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-[0.4em] text-lime-300">Finance tools</p>
        <h1 className="text-3xl font-semibold text-white">Loan Calculator</h1>
        <p className="text-sm text-slate-200">
          Keep borrowers grounded with deterministic math: adjust principal, rate, or term and walk through repayment in real time.
        </p>
      </header>
      <LoanCalculatorForm />
    </section>
  );
}
