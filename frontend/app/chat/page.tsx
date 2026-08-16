import ChatPanel from "../../components/ChatPanel";

export default function ChatPage() {
  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Smart Rep Assistant</h1>
  <p className="text-slate-600">Grounded answers plus citations drawn from your approved policy docs.</p>
      </header>
      <ChatPanel />
    </section>
  );
}
