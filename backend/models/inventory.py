from beanie import Document


class DrugItem(Document):
    generic_name: str
    brand_name: str
    strength: str
    formulation: str
    ndc: str
    quantity: int

    class Settings:
        name = "drug_items"