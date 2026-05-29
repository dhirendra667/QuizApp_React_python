"""
Run this once to seed dummy data:
  python seed/seed.py
"""
import asyncio
import random
from datetime import datetime, timedelta

import motor.motor_asyncio
from beanie import init_beanie

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.exam import Exam, Subject, Chapter, Question, Option
from models.quiz import QuizSession, QuestionAttempt
from models.user import User

MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "skillbytes_quiz"


SEED_DATA = {
    "exams": [
        {
            "name": "UPSC Civil Services",
            "description": "Union Public Service Commission exam prep",
            "subjects": [
                {
                    "name": "General Studies",
                    "description": "History, Geography, Polity & Economy",
                    "chapters": [
                        {
                            "name": "Modern Indian History",
                            "description": "1857 to Independence",
                            "questions": [
                                {
                                    "text": "Who founded the Indian National Congress in 1885?",
                                    "options": ["A.O. Hume", "Bal Gangadhar Tilak", "Dadabhai Naoroji", "Gopal Krishna Gokhale"],
                                    "correct": 0
                                },
                                {
                                    "text": "The Quit India Movement was launched in which year?",
                                    "options": ["1940", "1942", "1944", "1946"],
                                    "correct": 1
                                },
                                {
                                    "text": "Which act introduced dyarchy in the provinces?",
                                    "options": ["Indian Councils Act 1909", "Government of India Act 1919", "Government of India Act 1935", "Indian Independence Act 1947"],
                                    "correct": 1
                                },
                                {
                                    "text": "The partition of Bengal was done in which year?",
                                    "options": ["1901", "1903", "1905", "1907"],
                                    "correct": 2
                                },
                                {
                                    "text": "Jallianwala Bagh massacre occurred in which city?",
                                    "options": ["Lahore", "Delhi", "Amritsar", "Ludhiana"],
                                    "correct": 2
                                }
                            ]
                        },
                        {
                            "name": "Indian Polity",
                            "description": "Constitution, Parliament & Judiciary",
                            "questions": [
                                {
                                    "text": "Which article of the Indian Constitution deals with Right to Equality?",
                                    "options": ["Article 12", "Article 14", "Article 19", "Article 21"],
                                    "correct": 1
                                },
                                {
                                    "text": "The Preamble of the Indian Constitution was amended by which amendment?",
                                    "options": ["42nd", "44th", "52nd", "73rd"],
                                    "correct": 0
                                },
                                {
                                    "text": "Who is the Chairman of the Rajya Sabha?",
                                    "options": ["President", "Prime Minister", "Speaker", "Vice President"],
                                    "correct": 3
                                },
                                {
                                    "text": "The concept of 'Basic Structure' was propounded in which case?",
                                    "options": ["Golaknath Case", "Kesavananda Bharati Case", "Minerva Mills Case", "Maneka Gandhi Case"],
                                    "correct": 1
                                },
                                {
                                    "text": "How many schedules does the Indian Constitution have?",
                                    "options": ["10", "11", "12", "14"],
                                    "correct": 2
                                }
                            ]
                        }
                    ]
                }
            ]
        },
        {
            "name": "JEE Main",
            "description": "Joint Entrance Examination for engineering colleges",
            "subjects": [
                {
                    "name": "Physics",
                    "description": "Mechanics, Thermodynamics, Optics & Modern Physics",
                    "chapters": [
                        {
                            "name": "Laws of Motion",
                            "description": "Newton's laws, friction and circular motion",
                            "questions": [
                                {
                                    "text": "A body of mass 5 kg is acted upon by two perpendicular forces 8N and 6N. The resultant acceleration is:",
                                    "options": ["1 m/s²", "2 m/s²", "3 m/s²", "4 m/s²"],
                                    "correct": 1
                                },
                                {
                                    "text": "Newton's first law of motion defines:",
                                    "options": ["Energy", "Force", "Inertia", "Momentum"],
                                    "correct": 2
                                },
                                {
                                    "text": "A 10 kg object accelerates at 5 m/s². What is the net force?",
                                    "options": ["2 N", "15 N", "50 N", "100 N"],
                                    "correct": 2
                                },
                                {
                                    "text": "Which of the following is a self-adjusting force?",
                                    "options": ["Static friction", "Kinetic friction", "Rolling friction", "Viscous friction"],
                                    "correct": 0
                                },
                                {
                                    "text": "The principle of conservation of momentum applies when:",
                                    "options": ["Net external force is zero", "Internal forces are zero", "Kinetic energy is conserved", "Potential energy is conserved"],
                                    "correct": 0
                                }
                            ]
                        },
                        {
                            "name": "Thermodynamics",
                            "description": "Laws of thermodynamics and heat engines",
                            "questions": [
                                {
                                    "text": "In an isothermal process, which quantity remains constant?",
                                    "options": ["Pressure", "Volume", "Temperature", "Entropy"],
                                    "correct": 2
                                },
                                {
                                    "text": "The efficiency of a Carnot engine working between 300K and 600K is:",
                                    "options": ["25%", "50%", "75%", "100%"],
                                    "correct": 1
                                },
                                {
                                    "text": "First law of thermodynamics is a statement of conservation of:",
                                    "options": ["Momentum", "Charge", "Energy", "Mass"],
                                    "correct": 2
                                },
                                {
                                    "text": "In an adiabatic process:",
                                    "options": ["No heat exchange occurs", "Temperature is constant", "Pressure is constant", "Volume is constant"],
                                    "correct": 0
                                },
                                {
                                    "text": "The zeroth law of thermodynamics introduces the concept of:",
                                    "options": ["Entropy", "Enthalpy", "Temperature", "Internal energy"],
                                    "correct": 2
                                }
                            ]
                        }
                    ]
                },
                {
                    "name": "Mathematics",
                    "description": "Algebra, Calculus, Coordinate Geometry",
                    "chapters": [
                        {
                            "name": "Limits and Derivatives",
                            "description": "Fundamentals of differential calculus",
                            "questions": [
                                {
                                    "text": "The value of lim(x→0) sin(x)/x is:",
                                    "options": ["0", "1", "∞", "Undefined"],
                                    "correct": 1
                                },
                                {
                                    "text": "Derivative of sin(x) with respect to x is:",
                                    "options": ["cos(x)", "-cos(x)", "sin(x)", "-sin(x)"],
                                    "correct": 0
                                },
                                {
                                    "text": "lim(x→∞) (1 + 1/x)^x equals:",
                                    "options": ["1", "e", "π", "∞"],
                                    "correct": 1
                                },
                                {
                                    "text": "The derivative of e^x is:",
                                    "options": ["xe^(x-1)", "e^x", "e^(x+1)", "1/e^x"],
                                    "correct": 1
                                },
                                {
                                    "text": "If f(x) = x³ + 2x², then f'(x) is:",
                                    "options": ["3x² + 4x", "3x + 4", "x² + 4x", "3x² + 2"],
                                    "correct": 0
                                }
                            ]
                        }
                    ]
                }
            ]
        },
        {
            "name": "GATE CS",
            "description": "Graduate Aptitude Test in Engineering - Computer Science",
            "subjects": [
                {
                    "name": "Data Structures & Algorithms",
                    "description": "Core CS fundamentals for GATE",
                    "chapters": [
                        {
                            "name": "Arrays & Sorting",
                            "description": "Sorting algorithms and array operations",
                            "questions": [
                                {
                                    "text": "What is the time complexity of Merge Sort in the worst case?",
                                    "options": ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
                                    "correct": 1
                                },
                                {
                                    "text": "Which sorting algorithm is stable by default?",
                                    "options": ["Quick Sort", "Heap Sort", "Merge Sort", "Selection Sort"],
                                    "correct": 2
                                },
                                {
                                    "text": "In a binary search, the time complexity is:",
                                    "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
                                    "correct": 1
                                },
                                {
                                    "text": "Which data structure uses LIFO order?",
                                    "options": ["Queue", "Stack", "Deque", "Priority Queue"],
                                    "correct": 1
                                },
                                {
                                    "text": "The worst case time complexity of Quick Sort is:",
                                    "options": ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
                                    "correct": 2
                                }
                            ]
                        },
                        {
                            "name": "Trees & Graphs",
                            "description": "Binary trees, BST, BFS, DFS",
                            "questions": [
                                {
                                    "text": "The height of a complete binary tree with n nodes is:",
                                    "options": ["O(n)", "O(log n)", "O(n²)", "O(1)"],
                                    "correct": 1
                                },
                                {
                                    "text": "In BFS, which data structure is used?",
                                    "options": ["Stack", "Queue", "Heap", "Array"],
                                    "correct": 1
                                },
                                {
                                    "text": "Which traversal of a BST gives elements in sorted order?",
                                    "options": ["Pre-order", "Post-order", "In-order", "Level-order"],
                                    "correct": 2
                                },
                                {
                                    "text": "Dijkstra's algorithm is used for:",
                                    "options": ["Finding MST", "Shortest path", "Topological sort", "Cycle detection"],
                                    "correct": 1
                                },
                                {
                                    "text": "A graph with V vertices has maximum how many edges (undirected)?",
                                    "options": ["V", "V-1", "V(V-1)/2", "V²"],
                                    "correct": 2
                                }
                            ]
                        }
                    ]
                }
            ]
        }
    ]
}

USERNAMES = [
    ("aarav_sharma", "Aarav Sharma", "#6366f1"),
    ("priya_nair", "Priya Nair", "#f59e0b"),
    ("rohan_mehta", "Rohan Mehta", "#10b981"),
    ("sneha_patel", "Sneha Patel", "#ec4899"),
    ("vikram_rao", "Vikram Rao", "#3b82f6"),
    ("anjali_singh", "Anjali Singh", "#8b5cf6"),
    ("karan_gupta", "Karan Gupta", "#ef4444"),
    ("meera_iyer", "Meera Iyer", "#14b8a6"),
    ("arjun_kumar", "Arjun Kumar", "#f97316"),
    ("pooja_mishra", "Pooja Mishra", "#06b6d4"),
]


async def seed():
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
    await init_beanie(
        database=client[DB_NAME],
        document_models=[Exam, Subject, Chapter, Question, QuizSession, User]
    )

    # clear existing
    await Exam.delete_all()
    await Subject.delete_all()
    await Chapter.delete_all()
    await Question.delete_all()
    await QuizSession.delete_all()
    await User.delete_all()

    print("🧹 Cleared existing data")

    # seed users
    users = []
    for uname, dname, color in USERNAMES:
        user = User(username=uname, display_name=dname, avatar_color=color)
        await user.insert()
        users.append(user)
    print(f"👤 Created {len(users)} users")

    # seed exam data
    all_chapters = []
    all_questions = []

    for exam_data in SEED_DATA["exams"]:
        exam = Exam(name=exam_data["name"], description=exam_data["description"])
        await exam.insert()

        for subj_data in exam_data["subjects"]:
            subject = Subject(name=subj_data["name"], description=subj_data["description"], exam_id=str(exam.id))
            await subject.insert()

            for chap_data in subj_data["chapters"]:
                chapter = Chapter(
                    name=chap_data["name"],
                    description=chap_data["description"],
                    exam_id=str(exam.id),
                    subject_id=str(subject.id),
                    question_count=len(chap_data["questions"])
                )
                await chapter.insert()
                all_chapters.append((chapter, str(exam.id), str(subject.id)))

                for q_data in chap_data["questions"]:
                    options = [
                        Option(option_id=chr(65 + i), text=text)
                        for i, text in enumerate(q_data["options"])
                    ]
                    question = Question(
                        question_text=q_data["text"],
                        options=options,
                        correct_option_id=chr(65 + q_data["correct"]),
                        chapter_id=str(chapter.id),
                        subject_id=str(subject.id),
                        exam_id=str(exam.id),
                        difficulty=random.choice(["easy", "medium", "hard"])
                    )
                    await question.insert()
                    all_questions.append(question)

    print(f"📚 Created exams, subjects, chapters, and {len(all_questions)} questions")

    # seed quiz sessions (last 30 days)
    session_count = 0
    for _ in range(80):
        user = random.choice(users)
        chapter, exam_id, subject_id = random.choice(all_chapters)

        chapter_questions = [q for q in all_questions if q.chapter_id == str(chapter.id)]
        if not chapter_questions:
            continue

        days_ago = random.randint(0, 30)
        hour = random.choices(
            range(24),
            weights=[1,1,1,1,1,2,3,5,8,9,10,9,8,7,6,7,8,9,10,9,8,6,4,2],
            k=1
        )[0]
        started_at = datetime.utcnow() - timedelta(days=days_ago, hours=random.randint(0,23)) 
        started_at = started_at.replace(hour=hour, minute=random.randint(0,59))

        is_completed = random.random() > 0.3
        num_answered = len(chapter_questions) if is_completed else random.randint(1, len(chapter_questions))

        attempts = []
        correct_count = 0
        for i, q in enumerate(chapter_questions[:num_answered]):
            shown_at = started_at + timedelta(seconds=i * random.randint(15, 90))
            duration_ms = random.randint(5000, 45000)
            answered_at = shown_at + timedelta(milliseconds=duration_ms)

            selected = random.choice(q.options)
            is_correct = selected.option_id == q.correct_option_id
            if is_correct:
                correct_count += 1

            attempts.append(QuestionAttempt(
                question_id=str(q.id),
                shown_at=shown_at,
                answered_at=answered_at,
                selected_option_id=selected.option_id,
                is_correct=is_correct,
                response_duration_ms=duration_ms
            ))

        completed_at = None
        score_percent = None
        if is_completed:
            completed_at = started_at + timedelta(seconds=num_answered * 40)
            score_percent = round((correct_count / len(chapter_questions)) * 100, 2)

        session = QuizSession(
            user_id=str(user.id),
            exam_id=exam_id,
            subject_id=subject_id,
            chapter_id=str(chapter.id),
            started_at=started_at,
            completed_at=completed_at,
            is_completed=is_completed,
            attempts=attempts,
            total_questions=len(chapter_questions),
            answered_count=num_answered,
            correct_count=correct_count,
            score_percent=score_percent
        )
        await session.insert()
        session_count += 1

    print(f"🎯 Created {session_count} quiz sessions")
    print("✅ Seeding complete!")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
