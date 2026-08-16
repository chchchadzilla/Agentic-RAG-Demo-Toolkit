from pydantic import BaseModel, Field
from typing import List


class SourceChunk(BaseModel):
    title: str
    snippet: str
    source: str


class ChatRequest(BaseModel):
    question: str = Field(..., description="End-user natural language question")
    conversation_id: str | None = Field(None, description="Optional conversation/thread identifier")


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceChunk] = Field(default_factory=list)
