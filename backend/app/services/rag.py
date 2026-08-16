from __future__ import annotations

from typing import Sequence

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.documents import Document
from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels

from app.core.config import get_settings


class RagService:
    """Light wrapper around LangChain-style retrieval so we can swap providers later."""

    def __init__(self) -> None:
        settings = get_settings()
        self._collection_name = settings.qdrant_collection
        self._embeddings = HuggingFaceEmbeddings(model_name=settings.embedding_model)
        self._client = QdrantClient(url=settings.qdrant_url, api_key=settings.qdrant_api_key)

    def retrieve(self, query: str, k: int = 4) -> Sequence[Document]:
        query_vector = self._embeddings.embed_query(query)
        hits = self._client.search(
            collection_name=self._collection_name,
            query_vector=query_vector,
            limit=k,
            search_params=qmodels.SearchParams(hnsw_ef=128, exact=False),
            with_payload=True,
            with_vectors=False,
        )

        documents: list[Document] = []
        for hit in hits:
            payload = hit.payload or {}
            text = payload.get("chunk") or payload.get("text") or ""
            metadata = {k: v for k, v in payload.items() if k not in {"chunk", "text"}}
            metadata["score"] = hit.score
            documents.append(Document(page_content=text, metadata=metadata))

        return documents
