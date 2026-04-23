from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.db.database import init_database
from backend.routers.auth import router as auth_router
from backend.routers.users import router as users_router
from backend.routers.inventory import router as inventory_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_database()
    yield


app = FastAPI(title="Drug Inventory Manager", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="frontend"), name="static")

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(inventory_router)


@app.get("/")
async def root():
    return {"message": "Welcome to the Drug Inventory Manager API!"}