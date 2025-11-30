from pydantic import BaseModel, Field


class IngestJobRequest(BaseModel):
    source_path: str = Field(..., description="Directory or file to ingest")


class IngestJobResponse(BaseModel):
    message: str
    files_processed: int
    chunks_indexed: int
    files_skipped: int
