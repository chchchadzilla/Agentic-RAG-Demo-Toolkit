from fastapi import APIRouter

from app.schemas.ingest import IngestJobRequest, IngestJobResponse
from app.ingestion.loader import ingest_path

router = APIRouter(prefix="/ingest", tags=["ingest"])


@router.post("", response_model=IngestJobResponse)
async def ingest(req: IngestJobRequest) -> IngestJobResponse:
    stats = ingest_path(req.source_path)
    return IngestJobResponse(
        message="Ingestion completed",
        files_processed=stats.files_processed,
        chunks_indexed=stats.chunks_indexed,
        files_skipped=stats.files_skipped,
    )
