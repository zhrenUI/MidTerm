from datetime import datetime, UTC

from fastapi import APIRouter, HTTPException, Depends
from starlette import status

from backend.core.dependencies import get_current_user
from backend.core.authz import require_admin, require_authenticated_user
from backend.models.user import User
from backend.schemas.user import UserAccessUpdate, UserDeleteResponse, UserPublic

router = APIRouter(prefix="/users", tags=["users"])


def to_user_public(user: User) -> UserPublic:
    return UserPublic(
        id=str(user.id),
        username=user.username,
        email=user.email,
        role=user.role,
        first_name=user.first_name,
        last_name=user.last_name,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@router.get("/me", response_model=UserPublic)
async def read_current_user(current_user: User = Depends(get_current_user)):
    require_authenticated_user(current_user)
    return to_user_public(current_user)


@router.put("/me", response_model=UserPublic)
async def update_current_user(
    user_update: UserAccessUpdate,
    current_user: User = Depends(get_current_user),
):
    require_authenticated_user(current_user)
    if user_update.role is not None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Users cannot change their own role.",    
        )
    
    update_data = user_update.model_dump(exclude_unset=True)
    if 'first_name' in update_data:
        current_user.first_name = update_data['first_name']
    if 'last_name' in update_data:
        current_user.last_name = update_data['last_name']

    current_user.updated_at = datetime.now(UTC)
    await current_user.save()
    return to_user_public(current_user)


@router.delete("/me", response_model=UserDeleteResponse)
async def delete_current_user(
    current_user: User = Depends(get_current_user),
):
    require_authenticated_user(current_user)
    await current_user.delete()
    return UserDeleteResponse(detail="User account deleted successfully.")


@router.get("", response_model=list[UserPublic])
async def list_users(current_user: User = Depends(get_current_user)):
    require_authenticated_user(current_user)
    require_admin(current_user)

    users = await User.find_all().to_list()
    return [to_user_public(user) for user in users]


@router.get("/{user_id}", response_model=UserPublic)
async def read_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    require_authenticated_user(current_user)
    require_admin(current_user)
    user = await User.get(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return to_user_public(user)


@router.put("/{user_id}", response_model=UserPublic)
async def update_user(
    user_id: str,
    user_update: UserAccessUpdate,
    current_user: User = Depends(get_current_user),
):
    require_authenticated_user(current_user)
    require_admin(current_user)
    user = await User.get(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    
    update_data = user_update.model_dump(exclude_unset=True)
    if user_update.role is not None:
        user.role = user_update.role
    if 'first_name' in update_data:
        user.first_name = update_data['first_name']
    if 'last_name' in update_data:
        user.last_name = update_data['last_name']
    
    user.updated_at = datetime.now(UTC)
    await user.save()
    return to_user_public(user)
