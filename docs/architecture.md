# Agentic RAG Demo Architecture

## High-Level Flow

1. **Document ingestion**: PDFs or HTML handbooks drop into `data/sources/*`. FastAPI job chunks them (LangChain RecursiveCharacterTextSplitter), embeds via Sentence Transformers, and stores vectors + metadata in Qdrant.
2. **Agent runtime**: FastAPI exposes `/chat`, which calls `AgentService` (LangChain `ChatOpenAI` + tool wrapper). It retrieves contextual passages using `RagService`, injects them into a grounded prompt, and returns citations.
3. **Frontend UX**: Next.js app router renders chat, ingestion, and loan calculator surfaces. React Query (coming soon) will cache chat traces and ingestion jobs. Loan calculator hits `/loan` for quick amortization numbers that the agent can also call.

## Key Modules

- `app/services/rag.py`: Centralizes embedding + vectorstore wiring so we can swap to Pinecone/Azure AI Search if needed.
- `app/services/agent.py`: Houses the orchestration prompt and exposes a simple `.answer()` method. Future work: upgrade to LangGraph for multi-step reasoning and tool routing.
- `app/services/loan_calculator.py`: Deterministic math utility for compliance-friendly repayment estimates; doubled as an agent tool.
- `app/ingestion/loader.py`: Handles pipeline end-to-end (LangChain loaders for PDF/TXT/HTML -> Recursive splitter -> HuggingFace embeddings -> Qdrant upsert) and feeds stats back to the `/ingest` API.

## Environment Strategy

- `.env` lives in `backend/`, loaded via `pydantic-settings`.
- Frontend uses `NEXT_PUBLIC_API_BASE_URL` for API routing so the demo can run on Render/Zeet easily.
- Docker Compose spins up Qdrant + backend + frontend for parity with interview demos.

## Roadmap

- **LangGraph upgrade**: convert `AgentService` to a graph planner with explicit states (Retrieve -> Decide -> Tool -> Respond) and Observability nodes.
- **Guardrails**: integrate output validation (Guardrails AI or Pydantic) before returning responses.
- **Analytics**: pipe LangChain callbacks to LangSmith + Prometheus for latency/task-success dashboards.
- **Authentication**: add Clerk/NextAuth placeholder plus API key gating on FastAPI for multi-tenant demos.
