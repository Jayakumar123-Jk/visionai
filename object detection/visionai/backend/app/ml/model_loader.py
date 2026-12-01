from pathlib import Path
from ultralytics import YOLO
from app.config import settings


class ModelLoader:
    _model = None

    @classmethod
    def get(cls):
        if cls._model is None:
            weights_dir = Path(__file__).resolve().parents[2] / "weights"
            weights_dir.mkdir(parents=True, exist_ok=True)
            cls._model = YOLO(settings.model_name)
        return cls._model
