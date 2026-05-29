from fastapi import APIRouter, HTTPException
from beanie import PydanticObjectId
from typing import List

from models.exam import Exam, Subject, Chapter, Question

router = APIRouter()


# ── Exams ──────────────────────────────────────────────────────────────────────

@router.get("/")
async def get_all_exams():
    exams = await Exam.find_all().to_list()
    return {"exams": [{"id": str(e.id), "name": e.name, "description": e.description, "total_questions": e.total_questions} for e in exams]}


@router.get("/{exam_id}/subjects")
async def get_subjects(exam_id: str):
    subjects = await Subject.find(Subject.exam_id == exam_id).to_list()
    if not subjects:
        raise HTTPException(status_code=404, detail="No subjects found for this exam")
    return {"subjects": [{"id": str(s.id), "name": s.name, "description": s.description} for s in subjects]}


@router.get("/{exam_id}/subjects/{subject_id}/chapters")
async def get_chapters(exam_id: str, subject_id: str):
    chapters = await Chapter.find(
        Chapter.exam_id == exam_id,
        Chapter.subject_id == subject_id
    ).to_list()
    if not chapters:
        raise HTTPException(status_code=404, detail="No chapters found")
    return {"chapters": [{"id": str(c.id), "name": c.name, "description": c.description, "question_count": c.question_count} for c in chapters]}


@router.get("/{exam_id}/subjects/{subject_id}/chapters/{chapter_id}/questions")
async def get_questions(exam_id: str, subject_id: str, chapter_id: str):
    questions = await Question.find(
        Question.exam_id == exam_id,
        Question.subject_id == subject_id,
        Question.chapter_id == chapter_id
    ).to_list()
    if not questions:
        raise HTTPException(status_code=404, detail="No questions found")

    # never send correct_option_id to frontend during quiz
    result = []
    for q in questions:
        result.append({
            "id": str(q.id),
            "question_text": q.question_text,
            "options": [{"option_id": o.option_id, "text": o.text} for o in q.options],
            "difficulty": q.difficulty
        })
    return {"questions": result}
