# Agentic RAG Demo Backend

FastAPI service that powers retrieval, orchestration, and tool APIs for the open-source agentic RAG demo.

## Local Development

```bash
uv sync  # or `pip install -e .` if you prefer pip
uv run uvicorn app.main:app --reload
```

If you use pip:

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -e .[test]
uvicorn app.main:app --reload
```

Environment variables live in `.env`. Start from `.env.example`.

## Tests

```bash
uv run pytest
```
