import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Agentic RAG Workbench",
  description: "Vendor-neutral RAG-powered support companion demo"
};

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/chat", label: "Chat" },
  { href: "/ingest", label: "Ingest" },
  { href: "/calculator", label: "Calculator" }
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 font-sans text-slate-100">
        <div className="relative isolate min-h-screen overflow-hidden">
          <div className="pointer-events-none absolute inset-0 opacity-95 bg-[radial-gradient(circle_at_center,_rgba(203,213,225,0.14)_0%,_rgba(148,163,184,0.08)_20%,_rgba(15,23,42,0.85)_55%,_rgba(2,6,23,0.98)_90%),_radial-gradient(circle_at_center,_rgba(132,204,22,0.28)_0%,_rgba(34,197,94,0.05)_45%,_transparent_60%)]" />
          <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-6 p-6">
            <header className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-300">Agentic RAG Demo</p>
                  <h1 className="text-lg font-semibold text-white">Support Workbench</h1>
                </div>
              </div>
              <nav className="flex flex-wrap gap-2 text-sm">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-full border border-white/15 bg-black/30 px-4 py-1.5 text-slate-200 shadow-sm shadow-black/40 transition hover:border-lime-300/60 hover:text-white"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </header>
            <main className="flex flex-1 flex-col gap-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
