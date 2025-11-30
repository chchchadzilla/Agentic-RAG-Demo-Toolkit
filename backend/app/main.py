from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import chat, ingest, loan, health
from app.core.config import get_settings

app = FastAPI(title="Agentic RAG Demo API")

settings = get_settings()

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(chat.router)
app.include_router(ingest.router)
app.include_router(loan.router)


@app.get("/")
async def root() -> dict[str, str]:
    return {"message": "Agentic RAG demo ready"}
