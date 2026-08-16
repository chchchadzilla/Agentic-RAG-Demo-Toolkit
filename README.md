![Agentic RAG Demo Toolkit](https://raw.githubusercontent.com/chchchadzilla/Agentic-RAG-Demo-Toolkit/master/banner.png)

<p align="center">
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-5eead4.svg?style=for-the-badge" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/Python-3.11+-3776ab.svg?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688.svg?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Next.js-15-000000.svg?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/LangChain-0.3-1c3c3c.svg?style=for-the-badge" alt="LangChain">
  <img src="https://img.shields.io/badge/Qdrant-vector%20DB-dc244c.svg?style=for-the-badge" alt="Qdrant">
  <br>
  <a href="https://github.com/chchchadzilla/Agentic-RAG-Demo-Toolkit/stargazers"><img src="https://img.shields.io/github/stars/chchchadzilla/Agentic-RAG-Demo-Toolkit?style=for-the-badge&color=8b5cf6" alt="Stars"></a>
  <a href="https://github.com/chchchadzilla/Agentic-RAG-Demo-Toolkit/network/members"><img src="https://img.shields.io/github/forks/chchchadzilla/Agentic-RAG-Demo-Toolkit?style=for-the-badge&color=8b5cf6" alt="Forks"></a>
  <a href="https://github.com/chchchadzilla/Agentic-RAG-Demo-Toolkit/issues"><img src="https://img.shields.io/github/issues/chchchadzilla/Agentic-RAG-Demo-Toolkit?style=for-the-badge&color=8b5cf6" alt="Issues"></a>
  <a href="https://github.com/chchchadzilla/Agentic-RAG-Demo-Toolkit/pulls"><img src="https://img.shields.io/badge/PRs-welcome-8b5cf6.svg?style=for-the-badge" alt="PRs Welcome"></a>
  <a href="https://buymeacoffee.com/chadpkeith"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00.svg?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me A Coffee"></a>
</p>

# Agentic RAG Demo Toolkit

**Try-before-you-build retrieval-augmented generation.** A production-shaped reference stack for grounded chat over your own documents — FastAPI + LangChain agents, Qdrant vector search, and a Next.js 15 frontend with a deterministic calculator tool wired in.

Answers are always cited. Math never touches the LLM. If it's not in your corpus, the model says so.

---

## Why this repo exists

- **Interview / demo ready** — spin up a full LangChain + FastAPI + Next.js stack in minutes to prove you can ship end-to-end agentic workflows.
- **Reference implementation** — shows how ingestion, retrieval, agent tooling, and a deterministic calculator can live behind one clean API.
- **Jump-off point** — the docs call out what's intentionally simple (auth, observability, guardrails) so contributors can extend it responsibly.

## What you get out of the box

- **FastAPI backend** with LangChain agents, ingestion pipeline, and a deterministic calculator API.
- **Qdrant** vector search for grounded retrieval.
- **Next.js 15 frontend** with chat, ingestion console, and a calculator tool.
- **Citation-first UX** — every response links back to file, page, and highlighted sentence.
- **Corpus-only answers** — if the answer isn't in your documents, the model declines instead of guessing.

If you've never installed a Python or Node project before, follow the steps below exactly — every command is provided.

## Repository layout

```text
backend/         FastAPI app, LangChain services, ingestion scripts, tests
frontend/        Next.js App Router UI (chat, ingestion, calculator)
infrastructure/  Docker Compose + deployment helpers
data/            Local document sources + embeddings cache (gitignored)
docs/            Architecture notes and reference material
scripts/         Convenience scripts for bootstrapping on macOS/Linux/Windows
```

## Quick start

### Fast path

```bash
# macOS / Linux
./scripts/bootstrap.sh
make dev
```

```powershell
# Windows PowerShell
pwsh -File scripts/bootstrap.ps1
docker compose -f infrastructure/docker-compose.yml up --build
```

The bootstrap script installs both dependency stacks and copies `.env` templates so you only have to fill in secrets once. `make dev` (or the docker compose command) brings up Qdrant, the FastAPI backend, and the Next.js frontend in a single process.

### Manual setup

1. **Clone and pick a shell**

```bash
   git clone https://github.com/chchchadzilla/Agentic-RAG-Demo-Toolkit.git
   cd Agentic-RAG-Demo-Toolkit
```

2. **Install backend dependencies**

```bash
   cd backend
   uv sync                 # installs everything declared in pyproject
   cp .env.example .env    # then add your keys (see below)
```

   > No `uv` yet? Install it with `pip install uv` or grab it from <https://github.com/astral-sh/uv>.

3. **Install frontend dependencies**

```bash
   cd ../frontend
   npm install
   cp .env.example .env.local   # create if it doesn't exist
```

   Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` inside `.env.local` for local dev.

4. **Start the stack** (two terminals if running outside docker compose)

   Backend + Qdrant:
```bash
   cd backend
   docker compose -f ../infrastructure/docker-compose.yml up -d qdrant
   uv run uvicorn app.main:app --reload
```

   Frontend:
```bash
   cd frontend
   npm run dev
```

   Visit `http://localhost:3000` for the UI and `http://localhost:8000/docs` for the FastAPI Swagger docs.

5. **Chat + ingest**
   - Navigate to **Chat** to ask questions; responses include citations like `[S1]`.
   - Go to **Ingest** to point at any folder under `data/sources/` and stream chunk/embedding counts.
   - Open **Calculator** to generate deterministic numbers during demos.

## Environment variables

Create `backend/.env` using the provided template:

```env
OPENAI_API_KEY=sk-...
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=                 # leave blank for local docker
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
FRONTEND_ORIGINS=http://localhost:3000
```

Frontend needs `NEXT_PUBLIC_API_BASE_URL`, optionally pointing to a deployed backend.

### Bring your own data + keys

- No documents are shipped with the repo — drop redacted PDFs/HTML under `data/sources/` before ingesting.
- Secrets live in `.env` / `.env.local`. Never commit them.
- The stack intentionally skips auth / rate-limiting / secrets management. Add a gateway (API keys, NextAuth, Clerk) before exposing it beyond trusted users.

## How the "no hallucination math" works

RAG systems are notoriously bad at arithmetic — LLMs will happily invent numbers that look plausible. This toolkit sidesteps that:

1. When a user asks a math-flavored question, the agent extracts the raw values from retrieved documents.
2. Values get exported to a CSV and passed to a **deterministic calculator** (pure Python, no model in the loop).
3. Calculator returns verified results.
4. The LLM resumes generation using those verified numbers, and cites them back to the source documents.

Combined with a strict "answer only from corpus" system prompt and mandatory citations on every claim, the model has no room to freestyle numbers.

## Manual workflow (if Make is unavailable)

```bash
# 1. Start Qdrant
docker compose -f infrastructure/docker-compose.yml up -d qdrant

# 2. Run FastAPI with hot reload
cd backend
uv run uvicorn app.main:app --reload

# 3. Run Next.js dev server
cd ../frontend
npm run dev
```

`make dev` wraps those commands if GNU Make is available.

## Production caveats

- **Security & auth** — demo only. No authentication, authorization, or rate limiting. Wrap the FastAPI / Next.js surfaces in your own identity solution before real users touch it.
- **Guardrails** — responses are unfiltered beyond the RAG context. Add Pydantic / Guardrails or LangChain validation before using this in regulated flows.
- **Observability** — logs are local. Instrument LangSmith, Prometheus, OpenTelemetry, etc. if you need traces/metrics.
- **Costs / quotas** — you own the OpenAI/Azure usage. Mirror `.env.example` for whichever model provider you prefer.

## Share your local demo (free tunnels)

You can keep everything running on your own machine and still hand out a public URL:

1. **Expose the backend with ngrok**

```bash
   ngrok http http://localhost:8000
```

   Copy the `https://*.ngrok-free.app` URL and update `frontend/.env.local` so `NEXT_PUBLIC_API_BASE_URL` points to it.

2. **Expose the frontend with Localtonet**

```powershell
   localtonet http --port 3000
```

   (Free account at <https://localtonet.com/> gives you one HTTP tunnel.)

3. **Allow cross-origin requests** — in `backend/.env`, append your Localtonet hostname to `FRONTEND_ORIGINS`:

```env
   FRONTEND_ORIGINS=http://localhost:3000,https://glowing-owl.localtonet.com
```

Full remote-friendly demo at zero cost.

## Roadmap / good first issues

1. **LangGraph agent planner** — replace the single-step LangChain chain with a graph-based retrieval/decision loop.
2. **Guardrails & evals** — wire in Pydantic/Guardrails validation plus RAGAS-style evaluation notebooks.
3. **Telemetry & analytics** — stream LangChain callbacks to LangSmith or Prometheus and plot ingestion/chat metrics.
4. **Auth & rate limits** — API key middleware on FastAPI, NextAuth/Clerk on the frontend.
5. **Frontend tests** — extend Vitest beyond the smoke test (ChatPanel, DocumentUpload, Calculator).
6. **Ingestion observability** — persist chunk/file counts and timestamps so the UI can show ingestion history.

## Ingestion CLI

Ingest documents from the terminal; the UI calls the same pipeline.

```bash
cd backend

# Default: uses data/sources directory
uv run python -m app.ingestion.loader

# Target a specific folder
uv run python -m app.ingestion.loader --path ../data/sources/demo-docs
```

The job logs how many files were processed, skipped, and how many chunks were written to Qdrant.

## Testing & linting

- **Backend tests:** `cd backend && uv run pytest`
- **Frontend tests:** `cd frontend && npm run test`
- **Frontend lint:** `cd frontend && npm run lint`

## Troubleshooting

- **"Module not found" in frontend** → ensure `npm install` ran inside the `frontend` folder and restart `npm run dev`.
- **FastAPI cannot reach Qdrant** → confirm the container is running: `docker ps | grep qdrant`. Update `QDRANT_URL` if using a remote instance.
- **Permission errors on ingestion path (Windows)** → use absolute paths (e.g., `E:\AI\rag-demo\...`) or keep documents under the provided `data/sources` hierarchy.
- **Citations missing file names** → rerun ingestion after updating PDFs/HTML so the new metadata is stored in Qdrant.

## Additional reading

- `docs/architecture.md` — system diagram, component responsibilities, future roadmap.

---

## Support

If this project helps you, you can support my work here: **<https://buymeacoffee.com/chadpkeith>**

## License

[MIT](LICENSE.md) — do whatever you want with it.
