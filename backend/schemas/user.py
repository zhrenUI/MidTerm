from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr

from backend.models.user import UserRole


class UserAccessUpdate(BaseModel):
    role: Optional[UserRole] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None


class UserPublic(BaseModel):
    id: str
    username: str
    email: EmailStr
    role: UserRole
    first_name: str
    last_name: str
    created_at: datetime
    updated_at: datetime


class UserDeleteResponse(BaseModel):
    detail: str
