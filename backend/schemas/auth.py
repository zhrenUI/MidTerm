from pydantic import BaseModel, EmailStr, Field

from backend.models.user import UserRole


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8)
    first_name: str
    last_name: str


class RegisterResponse(BaseModel):
    message: str
    user_id: str
    username: str
    role: UserRole


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
