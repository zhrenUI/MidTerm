from pydantic import BaseModel


class DrugItemCreateRequest(BaseModel):
    generic_name: str
    brand_name: str
    strength: str
    formulation: str
    ndc: str
    quantity: int


class DrugItemUpdateRequest(BaseModel):
    generic_name: str | None = None
    brand_name: str | None = None
    strength: str | None = None
    formulation: str | None = None
    ndc: str | None = None
    quantity: int | None = None


class DrugItemResponse(BaseModel):
    id: str
    generic_name: str
    brand_name: str
    strength: str
    formulation: str
    ndc: str
    quantity: int


class DrugItemDeleteResponse(BaseModel):
    message: str
