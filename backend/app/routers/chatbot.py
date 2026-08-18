import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
from pydantic import BaseModel, Field

from app.database import get_db
from app.models.user_models import User
from app.services.auth_service import get_current_user
from app.services.gemini_service import gemini_service

logger = logging.getLogger("pillsync.chatbot")

router = APIRouter(prefix="/chat", tags=["Medication Assistant Chatbot"])

class ChatMessage(BaseModel):
    role: str # "user" or "assistant" / "model"
    content: str

class ChatRequest(BaseModel):
    message: str = Field(..., max_length=1000, description="User message, limited to 1000 characters for protection")
    history: Optional[List[ChatMessage]] = []

class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    sources: List[str]

@router.post("/", response_model=ChatResponse)
async def chat_endpoint(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Production-quality context-aware local chatbot API.
    Identifies the authenticated user via JWT, restricts contexts, and runs queries.
    """
    message = payload.message.strip()
    if not message:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message content cannot be empty."
        )

    try:
        # Call gemini_service with safe data query layers
        response_text = await gemini_service.generate_chat_response(
            message=message,
            history=payload.history,
            current_user=current_user,
            db=db
        )

        # Generate sources dynamically
        sources = ["General Safety Guidelines"]
        if current_user.role.name == "patient":
            sources.append("Medication Roster")
            sources.append("Adherence Log")
            sources.append("Refill Predictions")
        elif current_user.role.name == "caregiver":
            sources.append("Assigned Patient Profiles")
            sources.append("Emergency Medical Cards")

        return ChatResponse(
            response=response_text,
            conversation_id="local-session",
            sources=sources
        )

    except Exception as e:
        logger.error(f"[Chatbot Endpoint Error] {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unexpected error occurred during chatbot query execution."
        )
