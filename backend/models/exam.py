from beanie import Document
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class Option(BaseModel):
    option_id: str
    text: str


class Question(Document):
    question_text: str
    options: List[Option]
    correct_option_id: str
    chapter_id: str
    subject_id: str
    exam_id: str
    difficulty: str = "medium"  # easy / medium / hard
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "questions"


class Chapter(Document):
    name: str
    subject_id: str
    exam_id: str
    description: Optional[str] = None
    question_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "chapters"


class Subject(Document):
    name: str
    exam_id: str
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "subjects"


class Exam(Document):
    name: str
    description: Optional[str] = None
    total_questions: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "exams"
