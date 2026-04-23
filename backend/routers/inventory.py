from typing import Annotated
from fastapi import APIRouter, HTTPException, Path, status, Depends
from pydantic import ValidationError
from backend.models.inventory import DrugItem
from backend.schemas.inventory import (
    DrugItemCreateRequest,
    DrugItemDeleteResponse,
    DrugItemResponse,
    DrugItemUpdateRequest,
)
from backend.core.dependencies import get_current_user
from backend.models.user import User


router = APIRouter(prefix="/inventory", tags=["inventory"])


def to_drug_public(drug: DrugItem) -> DrugItemResponse:
    payload = drug.model_dump(mode="json")
    payload["id"] = str(drug.id)
    payload.pop("_id", None)
    return DrugItemResponse(**payload)


async def get_drug_or_400(drug_id: str) -> DrugItem | None:
    try:
        return await DrugItem.get(drug_id)
    except ValidationError:
        raise HTTPException(status_code=400, detail="Invalid drug item ID format.")


@router.post("", status_code=status.HTTP_201_CREATED, response_model=DrugItemResponse)
async def create_drug_item(payload: DrugItemCreateRequest, current_user: User = Depends(get_current_user)):
    drug_item = DrugItem(**payload.model_dump())
    await drug_item.insert()
    return to_drug_public(drug_item)


@router.get("", response_model=list[DrugItemResponse])
async def get_drugs(current_user: User = Depends(get_current_user)):
    drugs = await DrugItem.find_all().to_list()
    return [to_drug_public(drug) for drug in drugs]


@router.get("/{drug_id}", response_model=DrugItemResponse)
async def get_drug(
    drug_id: Annotated[str, Path(description="The ID of the drug item to retrieve")],
    current_user: User = Depends(get_current_user)
):
    drug_item = await get_drug_or_400(drug_id)
    if not drug_item:
        raise HTTPException(status_code=404, detail="Drug item not found.")
    return to_drug_public(drug_item)


@router.put("/{drug_id}", response_model=DrugItemResponse)
async def update_drug(
    drug_id: Annotated[str, Path(description="The ID of the drug item to update")],
    payload: DrugItemUpdateRequest,
    current_user: User = Depends(get_current_user)
):
    drug_item = await get_drug_or_400(drug_id)
    if not drug_item:
        raise HTTPException(status_code=404, detail="Drug item not found.")
    
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(drug_item, key, value)
    
    await drug_item.save()
    return to_drug_public(drug_item)


@router.delete("/{drug_id}", response_model=DrugItemDeleteResponse)
async def delete_drug(
    drug_id: Annotated[str, Path(description="The ID of the drug item to delete")],
    current_user: User = Depends(get_current_user)
):
    drug_item = await get_drug_or_400(drug_id)
    if not drug_item:
        raise HTTPException(status_code=404, detail="Drug item not found.")
    
    await drug_item.delete()
    return DrugItemDeleteResponse(message="Drug item deleted successfully.")
