import Link from "next/link";

const tiles = [
  { href: "/chat", title: "Smart Rep Chat", description: "Latency-tuned agent that cites approved policy sources." },
  { href: "/ingest", title: "Ingestion Ops", description: "Kick off doc loads and watch observability counters roll." },
  { href: "/calculator", title: "Loan Calculator", description: "Crunch amortization alongside the conversation." }
];

export default function HomePage() {
  return (
    <section className="space-y-8 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-900/40 backdrop-blur">
      <header className="space-y-3">
        <p className="text-xs uppercase tracking-[0.4em] text-lime-300">Agentic rag toolkit</p>
        <h1 className="text-3xl font-bold text-white">Try-before-you-build demo lab</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-200">
          Grounded answers + deterministic tooling: the workbench pairs retrieval with calc utilities and an ingestion switchboard
          so operators can demo a complete governance story in under two minutes.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {tiles.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="group rounded-2xl border border-white/10 bg-slate-900/40 p-5 text-white shadow-lg transition hover:border-lime-200/40 hover:bg-slate-900/70"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.4em] text-slate-400">
              <span>Module</span>
              <span className="text-lime-300">Go →</span>
            </div>
            <h2 className="mt-3 text-xl font-semibold">{tile.title}</h2>
            <p className="mt-2 text-sm text-slate-200">{tile.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
