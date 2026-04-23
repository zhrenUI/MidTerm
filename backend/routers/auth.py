from fastapi import APIRouter, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi import Depends
from pymongo.errors import DuplicateKeyError

from backend.models.user import User, UserRole
from backend.schemas.auth import RegisterRequest, RegisterResponse, LoginResponse
from backend.core.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=status.HTTP_201_CREATED, response_model=RegisterResponse)
async def register(payload: RegisterRequest):
    existing_username = await User.find_one(User.username == payload.username)
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already exists.")

    existing_email = await User.find_one(User.email == payload.email)
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already exists.")

    user = User(
        username=payload.username,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role=UserRole.BASIC,
        first_name=payload.first_name,
        last_name=payload.last_name,
    )

    try:
        await user.insert()
    except DuplicateKeyError as exc:
        error_text = str(exc).lower()
        if "username" in error_text:
            detail = "Username already exists."
        elif "email" in error_text:
            detail = "Email already exists."
        else:
            detail = "A user with those credentials already exists."
        raise HTTPException(status_code=400, detail=detail) from exc

    return RegisterResponse(
        message="User successfully created.",
        user_id=str(user.id),
        username=user.username,
        role=user.role,
    )


@router.post("/login", response_model=LoginResponse)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await User.find_one(User.username == form_data.username)

    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )

    token = create_access_token(
        subject=user.username,
        )
    return LoginResponse(access_token=token)
