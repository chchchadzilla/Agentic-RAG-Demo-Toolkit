from __future__ import annotations

import logging
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable, List

from langchain_community.document_loaders import PyPDFLoader, TextLoader, BSHTMLLoader
from langchain_core.documents import Document
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels

from app.core.config import get_settings


logger = logging.getLogger(__name__)


SUPPORTED_SUFFIXES = {".pdf", ".txt", ".md", ".html", ".htm"}


@dataclass
class IngestStats:
    files_processed: int = 0
    chunks_indexed: int = 0
    files_skipped: int = 0


def ingest_path(source_path: str | None = None) -> IngestStats:
    """Load documents from disk, chunk, embed, and upsert into Qdrant."""

    settings = get_settings()
    base_dir = Path(source_path or settings.doc_source_dir)
    if not base_dir.exists():
        logger.warning("Ingest path %s does not exist", base_dir)
        return IngestStats()

    all_files = [path for path in base_dir.rglob("*") if path.is_file()]
    logger.info("Starting ingestion for %s (%d files)", base_dir, len(all_files))

    embedder = HuggingFaceEmbeddings(model_name=settings.embedding_model)
    collection_name = settings.qdrant_collection
    qdrant = _init_qdrant_client(settings.qdrant_url, settings.qdrant_api_key, embedder, collection_name)

    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
    stats = IngestStats()
    root_dir = Path(settings.doc_source_dir).resolve()

    for file_path in all_files:
        provider = _derive_provider(file_path, root_dir, base_dir)
        docs = _load_file(file_path, provider)
        if not docs:
            stats.files_skipped += 1
            continue
        stats.files_processed += 1
        chunks = splitter.split_documents(docs)
    stats.chunks_indexed += _upsert_chunks(qdrant, embedder, chunks, collection_name)

    logger.info(
        "Finished ingestion: processed=%d skipped=%d chunks=%d",
        stats.files_processed,
        stats.files_skipped,
        stats.chunks_indexed,
    )
    return stats


def _load_file(path: Path, provider: str) -> List[Document]:
    suffix = path.suffix.lower()
    if suffix not in SUPPORTED_SUFFIXES:
        logger.debug("Skipping unsupported file type: %s", path)
        return []

    loader = None
    if suffix == ".pdf":
        loader = PyPDFLoader(str(path))
    elif suffix in {".txt", ".md"}:
        loader = TextLoader(str(path), encoding="utf-8")
    elif suffix in {".html", ".htm"}:
        loader = BSHTMLLoader(str(path), open_encoding="utf-8")

    if loader is None:
        return []

    docs = loader.load()
    for doc in docs:
        doc.metadata.update(
            {
                "source_path": str(path),
                "provider": provider,
                "title": path.stem,
            }
        )
    return docs


def _derive_provider(file_path: Path, root_dir: Path, base_dir: Path) -> str:
    resolved = file_path.resolve()
    try:
        relative = resolved.relative_to(root_dir)
        return relative.parts[0]
    except ValueError:
        return base_dir.name


def _init_qdrant_client(
    url: str,
    api_key: str | None,
    embedder: HuggingFaceEmbeddings,
    collection_name: str,
) -> QdrantClient:
    client_args = {"url": url}
    if api_key:
        client_args["api_key"] = api_key
    client = QdrantClient(**client_args)
    vector_size = len(embedder.embed_query("dimension probe"))
    if not client.collection_exists(collection_name):
        client.create_collection(
            collection_name=collection_name,
            vectors_config=qmodels.VectorParams(size=vector_size, distance=qmodels.Distance.COSINE),
        )
    return client


def _upsert_chunks(
    client: QdrantClient,
    embedder: HuggingFaceEmbeddings,
    chunks: Iterable[Document],
    batch_size: int = 32,
    collection_name: str | None = None,
) -> int:
    chunk_list = list(chunks)
    if not chunk_list:
        return 0

    total = 0
    for start in range(0, len(chunk_list), batch_size):
        batch = chunk_list[start : start + batch_size]
        vectors = embedder.embed_documents([doc.page_content for doc in batch])
        points = [
            qmodels.PointStruct(
                id=str(uuid.uuid4()),
                vector=vector,
                payload={
                    **doc.metadata,
                    "chunk": doc.page_content,
                },
            )
            for vector, doc in zip(vectors, batch, strict=True)
        ]
        client.upsert(collection_name=collection_name or get_settings().qdrant_collection, points=points)
        total += len(batch)

    return total


if __name__ == "__main__":
    from argparse import ArgumentParser

    parser = ArgumentParser(description="Ingest approved documents into Qdrant")
    parser.add_argument("--path", type=str, default=None, help="Override root path (defaults to settings.doc_source_dir)")
    cli_args = parser.parse_args()

    stats = ingest_path(cli_args.path)
    print(
        f"Ingestion complete: files={stats.files_processed} chunks={stats.chunks_indexed} skipped={stats.files_skipped}",
        flush=True,
    )
