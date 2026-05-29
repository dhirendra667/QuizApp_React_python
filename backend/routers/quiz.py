from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from models.quiz import QuizSession, QuestionAttempt
from models.exam import Question
from models.user import User

router = APIRouter()


# ── Get all users (for no-auth user picker) ───────────────────────────────────

@router.get("/users")
async def get_all_users():
    users = await User.find_all().to_list()
    return {
        "users": [
            {"id": str(u.id), "username": u.username, "display_name": u.display_name, "avatar_color": u.avatar_color}
            for u in users
        ]
    }


class StartQuizRequest(BaseModel):
    user_id: str
    exam_id: str
    subject_id: str
    chapter_id: str


class QuestionShownRequest(BaseModel):
    session_id: str
    question_id: str


class SubmitAnswerRequest(BaseModel):
    session_id: str
    question_id: str
    selected_option_id: str
    shown_at: str   # ISO string from frontend
    answered_at: str


# ── Start a new quiz session ───────────────────────────────────────────────────

@router.post("/start")
async def start_quiz(body: StartQuizRequest):
    user = await User.get(body.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # count total questions for this chapter
    total = await Question.find(
        Question.exam_id == body.exam_id,
        Question.subject_id == body.subject_id,
        Question.chapter_id == body.chapter_id
    ).count()

    session = QuizSession(
        user_id=body.user_id,
        exam_id=body.exam_id,
        subject_id=body.subject_id,
        chapter_id=body.chapter_id,
        total_questions=total
    )
    await session.insert()

    # update user last_active
    user.last_active = datetime.utcnow()
    await user.save()

    return {"session_id": str(session.id), "total_questions": total}


# ── Record that a question was shown ──────────────────────────────────────────

@router.post("/question-shown")
async def record_question_shown(body: QuestionShownRequest):
    session = await QuizSession.get(body.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # check if already tracked
    already = any(a.question_id == body.question_id for a in session.attempts)
    if not already:
        attempt = QuestionAttempt(
            question_id=body.question_id,
            shown_at=datetime.utcnow()
        )
        session.attempts.append(attempt)
        await session.save()

    return {"ok": True}


# ── Submit an answer ───────────────────────────────────────────────────────────

@router.post("/submit-answer")
async def submit_answer(body: SubmitAnswerRequest):
    session = await QuizSession.get(body.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    question = await Question.get(body.question_id)
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    is_correct = question.correct_option_id == body.selected_option_id

    shown_at = datetime.fromisoformat(body.shown_at.replace("Z", "+00:00"))
    answered_at = datetime.fromisoformat(body.answered_at.replace("Z", "+00:00"))
    duration_ms = int((answered_at - shown_at).total_seconds() * 1000)

    # update or create attempt
    found = False
    for attempt in session.attempts:
        if attempt.question_id == body.question_id:
            attempt.selected_option_id = body.selected_option_id
            attempt.answered_at = answered_at
            attempt.is_correct = is_correct
            attempt.response_duration_ms = duration_ms
            found = True
            break

    if not found:
        session.attempts.append(QuestionAttempt(
            question_id=body.question_id,
            shown_at=shown_at,
            answered_at=answered_at,
            selected_option_id=body.selected_option_id,
            is_correct=is_correct,
            response_duration_ms=duration_ms
        ))

    session.answered_count = sum(1 for a in session.attempts if a.answered_at is not None)
    session.correct_count = sum(1 for a in session.attempts if a.is_correct)
    await session.save()

    return {
        "is_correct": is_correct,
        "correct_option_id": question.correct_option_id
    }


# ── Complete session ───────────────────────────────────────────────────────────

@router.post("/complete/{session_id}")
async def complete_quiz(session_id: str):
    session = await QuizSession.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.is_completed = True
    session.completed_at = datetime.utcnow()
    if session.total_questions > 0:
        session.score_percent = round((session.correct_count / session.total_questions) * 100, 2)
    await session.save()

    return {
        "score_percent": session.score_percent,
        "correct_count": session.correct_count,
        "total_questions": session.total_questions,
        "answered_count": session.answered_count
    }


# ── Get session result ─────────────────────────────────────────────────────────

@router.get("/session/{session_id}")
async def get_session(session_id: str):
    session = await QuizSession.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session
