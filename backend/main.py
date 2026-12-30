import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from database import client, ensure_indexes
from services.seed import seed_cases
from routes.auth import router as auth_router
from routes.cases import router as cases_router
from routes.dashboard import router as dashboard_router

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_indexes()
    seed_cases()
    yield


app = FastAPI(title="BLACKBOX Digital Investigation API", lifespan=lifespan)

cors_origins = [
    o.strip()
    for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(cases_router)
app.include_router(dashboard_router)


@app.get("/api/health")
def health():
    client.admin.command("ping")
    return {"status": "online", "database": "connected"}
