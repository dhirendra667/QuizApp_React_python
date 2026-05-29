from beanie import Document
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class QuestionAttempt(BaseModel):
    question_id: str
    shown_at: datetime
    answered_at: Optional[datetime] = None
    selected_option_id: Optional[str] = None
    is_correct: Optional[bool] = None
    response_duration_ms: Optional[int] = None  # milliseconds


class QuizSession(Document):
    user_id: str
    exam_id: str
    subject_id: str
    chapter_id: str
    started_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    is_completed: bool = False
    attempts: List[QuestionAttempt] = []
    total_questions: int = 0
    answered_count: int = 0
    correct_count: int = 0
    score_percent: Optional[float] = None

    class Settings:
        name = "quiz_sessions"
