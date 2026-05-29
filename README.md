# SkillBytes Quiz App

quiz platform built with React, FastAPI, and MongoDB.

## Stack

| Layer    | Tech                                      |
|----------|-------------------------------------------|
| Frontend | React 18, Vite, Redux Toolkit, Tailwind   |
| Backend  | FastAPI, Beanie (ODM), Motor (async)      |
| Database | MongoDB                                   |

## Flow

```
Pick User → Exam → Subject → Chapter → Quiz (one question at a time) → Result
```

## Quick Start

### 1. MongoDB
Make sure MongoDB is running on `localhost:27017`.

### 2. Backend

```bash
cd backend
pip install -r requirements.txt

# Seed dummy data (run once)
python seed/seed.py

# Start server
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at: http://localhost:5173

## Project Structure

```
backend/
├── main.py                  # FastAPI app + CORS + lifespan
├── database/
│   └── connection.py        # Motor + Beanie init
├── models/
│   ├── exam.py              # Exam, Subject, Chapter, Question
│   ├── quiz.py              # QuizSession, QuestionAttempt
│   └── user.py              # User
├── routers/
│   ├── exam.py              # Exam/Subject/Chapter/Question endpoints
│   ├── quiz.py              # Session start, answer submit, complete
│   └── analytics.py         # 8 analytics endpoints + dashboard
└── seed/
    └── seed.py              # Dummy data: 3 exams, 10 users, 80 sessions

frontend/src/
├── App.jsx                  # Routes
├── config/axiosInstance.js  # Axios base config
├── redux/
│   ├── store.js
│   └── slices/
│       ├── examSlice.js     # Exams, subjects, chapters, questions
│       ├── quizSlice.js     # Session, answers, timestamps
│       └── analyticsSlice.js
├── components/
│   ├── Navbar.jsx
│   ├── Layout.jsx
│   ├── Loader.jsx
│   └── UserPickerModal.jsx  # No-auth user selection
└── pages/
    ├── Home.jsx
    ├── Quiz/
    │   ├── ExamSelect.jsx
    │   ├── SubjectSelect.jsx
    │   ├── ChapterSelect.jsx
    │   ├── QuizPlay.jsx     # Main quiz screen
    │   └── QuizResult.jsx
    └── Analytics/
        └── Analytics.jsx    # Dashboard with 4 charts
```

## Analytics Endpoints

| Endpoint                          | Metric                        |
|-----------------------------------|-------------------------------|
| `GET /analytics/dashboard`        | Full dashboard summary        |
| `GET /analytics/daily-active-users` | DAU                         |
| `GET /analytics/weekly-active-users` | WAU                        |
| `GET /analytics/questions-stats`  | Served & answered counts      |
| `GET /analytics/avg-response-time` | Avg ms per question          |
| `GET /analytics/completion-rate`  | Completion %                  |
| `GET /analytics/drop-off`         | Drop-off by question number   |
| `GET /analytics/peak-hours`       | Sessions by hour of day       |
| `GET /analytics/avg-questions-per-session` | Avg depth per session |

## Data Model

- **QuizSession** stores `shown_at`, `answered_at`, and `response_duration_ms` per question attempt
- Questions are never exposed with `correct_option_id` — validation happens server-side
- No negative marking, single correct answer per question
- Sessions track `is_completed` and `score_percent`
