from typing import Annotated

from fastapi import APIRouter, HTTPException, Path, status

from inventory import DrugItem, DrugItemRequest


inventory_router = APIRouter()

drug_list = []
global_id = 0


@inventory_router.get("")
async def get_all_drugs() -> list[DrugItem]:
    return drug_list


@inventory_router.post("", status_code=201)
async def create_new_drug(drug: DrugItemRequest) -> DrugItem:
    global global_id
    global_id += 1

    new_drug = DrugItem(
        id=global_id,
        generic_name=drug.generic_name,
        brand_name=drug.brand_name,
        strength=drug.strength,
        formulation=drug.formulation,
        ndc=drug.ndc,
        quantity=drug.quantity,
    )

    drug_list.append(new_drug)
    return new_drug


@inventory_router.put("/{id}")
async def edit_drug_by_id(
    id: Annotated[int, Path(gt=0, le=1000)], drug: DrugItemRequest
) -> DrugItem:
    for item in drug_list:
        if item.id == id:
            item.generic_name = drug.generic_name
            item.brand_name = drug.brand_name
            item.strength = drug.strength
            item.formulation = drug.formulation
            item.ndc = drug.ndc
            item.quantity = drug.quantity
            return item

    raise HTTPException(status_code=404, detail=f"Item with ID={id} is not found.")


@inventory_router.get("/{id}")
async def get_drug_by_id(id: Annotated[int, Path(gt=0, le=1000)]) -> DrugItem:
    for item in drug_list:
        if item.id == id:
            return item

    raise HTTPException(status_code=404, detail=f"Item with ID={id} is not found.")


@inventory_router.delete("/{id}")
async def delete_drug_by_id(
    id: Annotated[
        int,
        Path(
            gt=0,
            le=1000,
            title="This is the ID for the desired drug item to be deleted",
        ),
    ],
) -> dict:
    for i in range(len(drug_list)):
        item = drug_list[i]
        if item.id == id:
            drug_list.pop(i)
            return {"msg": f"The drug item with ID={id} is deleted."}

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Item with ID={id} is not found.",
    )