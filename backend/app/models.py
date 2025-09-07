from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    anonymous_id: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    email: str
    anonymous_id: str
    is_helper: bool
    created_at: str

class PostCreate(BaseModel):
    title: str
    content: str
    category: str
    anonymous_id: Optional[str] = None

class PostResponse(BaseModel):
    id: str
    title: str
    content: str
    category: str
    anonymous_id: str
    created_at: str
    is_high_risk: bool
    status: str
    view_count: int

class MessageCreate(BaseModel):
    content: str
    sender_id: str
    chat_id: str

class MessageResponse(BaseModel):
    id: str
    content: str
    sender_id: str
    timestamp: str
    is_high_risk: bool

class QuizSubmission(BaseModel):
    user_id: str
    answers: List[int]  # Array of 1-5 ratings

class HelperResponse(BaseModel):
    user_id: str
    score: float
    badge: str
    status: str
    verified_at: str

class ChatStart(BaseModel):
    post_id: str
    helper_id: str
    student_id: str

class ModerationResult(BaseModel):
    is_high_risk: bool
    confidence: float
    method: str
    details: str