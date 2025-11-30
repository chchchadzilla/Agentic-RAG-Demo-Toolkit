from __future__ import annotations

from pathlib import Path
from typing import List
from textwrap import shorten

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough

from app.core.config import get_settings
from app.schemas.chat import SourceChunk
from app.services.rag import RagService

SYSTEM_PROMPT = """You are a compliance-minded student loan support analyst. Use only the provided sources when answering.
If you don't know, say so. Always cite sources as [S1], [S2], etc."""


class AgentService:
    def __init__(self) -> None:
        settings = get_settings()
        self._rag = RagService()
        self._llm = ChatOpenAI(model="gpt-4o-mini", temperature=0, api_key=settings.openai_api_key)
        self._prompt = ChatPromptTemplate.from_messages(
            [
                ("system", SYSTEM_PROMPT),
                ("human", "Question: {question}\nSources:{context}")
            ]
        )

    def answer(self, question: str) -> tuple[str, List[SourceChunk]]:
        docs = self._rag.retrieve(question)
        context = "\n".join(f"[S{idx+1}] {doc.page_content}" for idx, doc in enumerate(docs))

        chain = (RunnablePassthrough.assign(context=lambda _: context, question=lambda _: question) | self._prompt | self._llm)
        response = chain.invoke({})

        sources = []
        for doc in docs:
            raw_path = doc.metadata.get("source_path") or doc.metadata.get("source", "")
            provider = doc.metadata.get("provider")
            snippet_source = doc.metadata.get("chunk") or doc.page_content
            normalized_snippet = " ".join(snippet_source.split()) if snippet_source else ""
            snippet = shorten(normalized_snippet, width=320, placeholder="…") if normalized_snippet else ""
            title = self._derive_title(doc.metadata, raw_path, provider, normalized_snippet)
            sources.append(
                SourceChunk(
                    title=title,
                    snippet=snippet or "Context excerpt",
                    source=raw_path,
                )
            )
        return response.content, sources

    @staticmethod
    def _derive_title(metadata: dict, raw_path: str, provider: str | None, snippet: str) -> str:
        preferred_fields = ("title", "section", "heading")
        for field in preferred_fields:
            value = metadata.get(field)
            if isinstance(value, str) and value.strip():
                return value.strip()

        if raw_path:
            cleaned = Path(raw_path).stem.replace("_", " ").strip()
            if cleaned:
                cleaned_title = cleaned.title()
                if provider and provider.lower() not in cleaned_title.lower():
                    return f"{provider} · {cleaned_title}"
                return cleaned_title

        if snippet:
            candidate = snippet.split(". ")[0].strip("-•: \t")
            if candidate:
                return shorten(candidate, width=60, placeholder="…")

        if provider:
            return f"{provider} Reference"

        return "Reference"
