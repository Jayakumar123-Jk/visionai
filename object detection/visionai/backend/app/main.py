from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import analytics, assistant, detection
from app.config import settings
from app.ml.model_loader import ModelLoader


@asynccontextmanager
async def lifespan(app: FastAPI):
    ModelLoader.get()
    yield


app = FastAPI(title="VISIONAI API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "healthy", "model": settings.model_name, "service": "VISIONAI"}


@app.get("/api/models/info")
def model_info():
    model = ModelLoader.get()
    return {
        "name": settings.model_name,
        "framework": "Ultralytics YOLO",
        "classes": len(model.names),
        "status": "loaded",
    }


app.include_router(detection.router, prefix="/api")
app.include_router(assistant.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
