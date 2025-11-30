from fastapi import APIRouter, Depends

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.agent import AgentService

router = APIRouter(prefix="/chat", tags=["chat"])


def get_agent_service() -> AgentService:
    return AgentService()


@router.post("", response_model=ChatResponse)
async def chat(req: ChatRequest, agent: AgentService = Depends(get_agent_service)) -> ChatResponse:
    answer, sources = agent.answer(req.question)
    return ChatResponse(answer=answer, sources=sources)
