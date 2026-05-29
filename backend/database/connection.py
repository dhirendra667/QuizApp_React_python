import motor.motor_asyncio
from beanie import init_beanie

from models.exam import Exam, Subject, Chapter, Question
from models.quiz import QuizSession
from models.user import User

MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "skillbytes_quiz"

client = None


async def connect_db():
    global client
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
    await init_beanie(
        database=client[DB_NAME],
        document_models=[Exam, Subject, Chapter, Question, QuizSession, User]
    )
    print("✅ Connected to MongoDB")


async def disconnect_db():
    if client:
        client.close()
        print("🔌 Disconnected from MongoDB")


def get_db():
    return client[DB_NAME]
