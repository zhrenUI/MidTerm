from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

from backend.core.config import settings
from backend.models.inventory import DrugItem
from backend.models.user import User

client = AsyncIOMotorClient(settings.mongodb_url)
db = client[settings.mongodb_db_name]

async def init_database():
    await init_beanie(
        database=db, 
        document_models=[
            User,
            DrugItem
        ]
    )