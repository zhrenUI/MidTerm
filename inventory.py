from pydantic import BaseModel


class DrugItem(BaseModel):
    id: int
    generic_name: str
    brand_name: str
    strength: str
    formulation: str
    ndc: str
    quantity: int


class DrugItemRequest(BaseModel):
    generic_name: str
    brand_name: str
    strength: str
    formulation: str
    ndc: str
    quantity: int