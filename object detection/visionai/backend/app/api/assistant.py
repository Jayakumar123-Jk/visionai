from fastapi import APIRouter
from app.models.schemas import AssistantRequest, AssistantResponse
from app.services.assistant_service import AssistantService

router = APIRouter(tags=["assistant"])
service = AssistantService()


@router.post("/assistant/chat", response_model=AssistantResponse)
def chat(request: AssistantRequest):
    return service.chat(request)
