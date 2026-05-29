from fastapi import APIRouter
from datetime import datetime, timedelta
from database.connection import get_db

router = APIRouter()


def start_of_day(dt: datetime) -> datetime:
    return dt.replace(hour=0, minute=0, second=0, microsecond=0)


# ── Daily Active Users ─────────────────────────────────────────────────────────

@router.get("/daily-active-users")
async def daily_active_users():
    db = get_db()
    today_start = start_of_day(datetime.utcnow())
    today_end = today_start + timedelta(days=1)

    pipeline = [
        {"$match": {"started_at": {"$gte": today_start, "$lt": today_end}}},
        {"$group": {"_id": "$user_id"}},
        {"$count": "count"}
    ]
    result = await db.quiz_sessions.aggregate(pipeline).to_list(length=1)
    return {"daily_active_users": result[0]["count"] if result else 0}


# ── Weekly Active Users ────────────────────────────────────────────────────────

@router.get("/weekly-active-users")
async def weekly_active_users():
    db = get_db()
    week_start = start_of_day(datetime.utcnow()) - timedelta(days=7)

    pipeline = [
        {"$match": {"started_at": {"$gte": week_start}}},
        {"$group": {"_id": "$user_id"}},
        {"$count": "count"}
    ]
    result = await db.quiz_sessions.aggregate(pipeline).to_list(length=1)
    return {"weekly_active_users": result[0]["count"] if result else 0}


# ── Questions Served & Answered ────────────────────────────────────────────────

@router.get("/questions-stats")
async def questions_stats():
    db = get_db()

    pipeline = [
        {"$unwind": "$attempts"},
        {"$group": {
            "_id": None,
            "total_shown": {"$sum": 1},
            "total_answered": {
                "$sum": {"$cond": [{"$ne": ["$attempts.answered_at", None]}, 1, 0]}
            }
        }}
    ]
    result = await db.quiz_sessions.aggregate(pipeline).to_list(length=1)
    if not result:
        return {"questions_served": 0, "questions_answered": 0}
    return {
        "questions_served": result[0]["total_shown"],
        "questions_answered": result[0]["total_answered"]
    }


# ── Average Response Time ──────────────────────────────────────────────────────

@router.get("/avg-response-time")
async def avg_response_time():
    db = get_db()

    pipeline = [
        {"$unwind": "$attempts"},
        {"$match": {"attempts.response_duration_ms": {"$ne": None}}},
        {"$group": {
            "_id": None,
            "avg_ms": {"$avg": "$attempts.response_duration_ms"}
        }}
    ]
    result = await db.quiz_sessions.aggregate(pipeline).to_list(length=1)
    avg_ms = result[0]["avg_ms"] if result else 0
    return {"avg_response_time_ms": round(avg_ms), "avg_response_time_sec": round(avg_ms / 1000, 2)}


# ── Quiz Completion Rate ───────────────────────────────────────────────────────

@router.get("/completion-rate")
async def completion_rate():
    db = get_db()

    total = await db.quiz_sessions.count_documents({})
    completed = await db.quiz_sessions.count_documents({"is_completed": True})
    rate = round((completed / total) * 100, 2) if total > 0 else 0
    return {"total_sessions": total, "completed_sessions": completed, "completion_rate_percent": rate}


# ── Drop-off Analysis ──────────────────────────────────────────────────────────

@router.get("/drop-off")
async def drop_off_analysis():
    db = get_db()

    pipeline = [
        {"$match": {"is_completed": False}},
        {"$project": {
            "drop_at_question": {"$size": "$attempts"},
            "total_questions": 1
        }},
        {"$group": {
            "_id": "$drop_at_question",
            "count": {"$sum": 1}
        }},
        {"$sort": {"_id": 1}}
    ]
    result = await db.quiz_sessions.aggregate(pipeline).to_list(length=50)
    return {"drop_off_points": [{"question_number": r["_id"], "sessions_dropped": r["count"]} for r in result]}


# ── Peak Activity Hours ────────────────────────────────────────────────────────

@router.get("/peak-hours")
async def peak_activity_hours():
    db = get_db()

    pipeline = [
        {"$project": {"hour": {"$hour": "$started_at"}}},
        {"$group": {"_id": "$hour", "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]
    result = await db.quiz_sessions.aggregate(pipeline).to_list(length=24)
    hours = [{"hour": r["_id"], "sessions": r["count"]} for r in result]
    return {"peak_hours": hours}


# ── Average Questions Per Session ──────────────────────────────────────────────

@router.get("/avg-questions-per-session")
async def avg_questions_per_session():
    db = get_db()

    pipeline = [
        {"$project": {"questions_seen": {"$size": "$attempts"}}},
        {"$group": {"_id": None, "avg": {"$avg": "$questions_seen"}}}
    ]
    result = await db.quiz_sessions.aggregate(pipeline).to_list(length=1)
    return {"avg_questions_per_session": round(result[0]["avg"], 2) if result else 0}


# ── Full Dashboard Summary ─────────────────────────────────────────────────────

@router.get("/dashboard")
async def dashboard_summary():
    db = get_db()

    today_start = start_of_day(datetime.utcnow())
    week_start = today_start - timedelta(days=7)

    # DAU
    dau_pipeline = [
        {"$match": {"started_at": {"$gte": today_start}}},
        {"$group": {"_id": "$user_id"}},
        {"$count": "count"}
    ]
    dau_result = await db.quiz_sessions.aggregate(dau_pipeline).to_list(1)
    dau = dau_result[0]["count"] if dau_result else 0

    # WAU
    wau_pipeline = [
        {"$match": {"started_at": {"$gte": week_start}}},
        {"$group": {"_id": "$user_id"}},
        {"$count": "count"}
    ]
    wau_result = await db.quiz_sessions.aggregate(wau_pipeline).to_list(1)
    wau = wau_result[0]["count"] if wau_result else 0

    # Questions stats
    q_pipeline = [
        {"$unwind": "$attempts"},
        {"$group": {
            "_id": None,
            "served": {"$sum": 1},
            "answered": {"$sum": {"$cond": [{"$ne": ["$attempts.answered_at", None]}, 1, 0]}},
            "avg_ms": {"$avg": "$attempts.response_duration_ms"}
        }}
    ]
    q_result = await db.quiz_sessions.aggregate(q_pipeline).to_list(1)
    q_data = q_result[0] if q_result else {}

    # Completion
    total = await db.quiz_sessions.count_documents({})
    completed = await db.quiz_sessions.count_documents({"is_completed": True})

    # Peak hours (last 7 days)
    peak_pipeline = [
        {"$match": {"started_at": {"$gte": week_start}}},
        {"$project": {"hour": {"$hour": "$started_at"}}},
        {"$group": {"_id": "$hour", "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]
    peak_result = await db.quiz_sessions.aggregate(peak_pipeline).to_list(24)

    return {
        "daily_active_users": dau,
        "weekly_active_users": wau,
        "questions_served": q_data.get("served", 0),
        "questions_answered": q_data.get("answered", 0),
        "avg_response_time_sec": round((q_data.get("avg_ms") or 0) / 1000, 2),
        "completion_rate_percent": round((completed / total) * 100, 2) if total > 0 else 0,
        "total_sessions": total,
        "peak_hours": [{"hour": r["_id"], "sessions": r["count"]} for r in peak_result]
    }
