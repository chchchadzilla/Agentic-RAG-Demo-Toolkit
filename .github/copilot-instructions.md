# Copilot Instructions

## Project Snapshot
- Build a vendor-neutral agentic Retrieval-Augmented Generation demo: FastAPI backend + LangChain agent + Qdrant + Next.js UI.
- Everything must stay deployable via `docker compose -f infrastructure/docker-compose.yml up`; keep configs in sync.
- Source docs live under `data/sources/*`; never commit proprietary PDFs.

## Backend (Python / FastAPI)
- Entry point is `backend/app/main.py`; add new APIs via routers in `app/api` and schemas in `app/schemas`.
- Settings come from `.env` and `AppSettings` in `app/core/config.py`; prefer adding fields there instead of `os.getenv`.
- Retrieval logic is centralized in `app/services/rag.py`; extend this when swapping vector stores or embedding models.
- Agent orchestration lives in `app/services/agent.py`; keep prompts/tool wiring here so the `/chat` route stays thin.
- The loan calculator is a shared tool (`app/services/loan_calculator.py`) used by both `/loan` and the agent; add deterministic math utilities here.
- Ingestion work belongs in `app/ingestion/`; pipeline should return counts + metadata for observability once implemented.
- Use `uv run pytest` for tests and drop new coverage under `backend/tests` (unit tests for services, integration for routers).

## Frontend (Next.js / TypeScript)
- Uses the App Router inside `frontend/app`; top-level nav is in `app/page.tsx`, feature pages live under `/chat`, `/ingest`, `/calculator`.
- Shared UI goes in `frontend/components`; keep components client/server aware (`"use client"`) and fetch via `NEXT_PUBLIC_API_BASE_URL` env.
- Styling is Tailwind; prefer utility classes over custom CSS. Keep lists accessible (wrap dynamic states in `<li>`).
- Run `npm run dev` locally, `npm run lint/test` in CI-style flows. Vitest config is in `frontend/vitest.config.ts` for component tests.

## Infrastructure & Tooling
- `Makefile` targets (`make install|dev|ingest|test|lint`) are the canonical workflows—update them when adding tooling.
- Dockerfiles for backend/frontend expect deps installed via `uv` and `npm install`; keep lockfiles in sync once generated.
- Never store embeddings under version control; `data/embeddings` and `data/cache` remain gitignored.
- Document meaningful architectural decisions in `docs/architecture.md` so future agents stay aligned with interview talking points.

## Pull Request Expectations
- Explain how changes impact demo-readiness (e.g., safer retrieval, better governance) in PR descriptions.
- Include test references (`pytest`, `npm run test`, or manual QA) and note any TODOs for ingestion/observability upgrades.
