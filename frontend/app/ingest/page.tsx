import DocumentUpload from "../../components/DocumentUpload";

export default function IngestPage() {
  return (
    <section className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-900/40 backdrop-blur">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-[0.4em] text-lime-300">Pipeline ops</p>
        <h1 className="text-3xl font-semibold text-white">Document Ingestion</h1>
        <p className="text-sm text-slate-200">
          Point at any approved document drop folder; the backend will chunk, embed, and stream counts so demo viewers see the
          observability story.
        </p>
      </header>
      <DocumentUpload />
    </section>
  );
}
