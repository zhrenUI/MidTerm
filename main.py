from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from inventory_routes import inventory_router

app = FastAPI(title="Drug Inventory Manager", version="1.0.0")


@app.get("/")
async def home():
    return FileResponse("./frontend/index.html")


app.include_router(inventory_router, tags=["Inventory"], prefix="/inventory")
app.mount("/", StaticFiles(directory="frontend"), name="static")