from beanie import Document
from pydantic import Field
from datetime import datetime


class User(Document):
    username: str
    display_name: str
    avatar_color: str = "#22c55e"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
