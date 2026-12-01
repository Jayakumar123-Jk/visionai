import time
from collections import Counter

import cv2
import numpy as np
from PIL import Image

from app.config import settings
from app.ml.model_loader import ModelLoader
from app.models.schemas import BoundingBox, DetectedObject, DetectionResponse


def category_for(class_name: str) -> str:
    animals = {
        "cat", "dog", "horse", "sheep", "cow", "elephant", "bear", "zebra", "giraffe",
        "bird", "person",
    }
    vehicles = {"bicycle", "car", "motorcycle", "airplane", "bus", "train", "truck", "boat"}
    electronics = {"cell phone", "laptop", "tv", "keyboard", "mouse", "remote"}
    if class_name in animals:
        return "Animal" if class_name != "person" else "Person"
    if class_name in vehicles:
        return "Vehicle"
    if class_name in electronics:
        return "Electronics"
    return "Object"


class YoloService:
    def decode_image(self, content: bytes) -> np.ndarray:
        image = Image.open(__import__("io").BytesIO(content)).convert("RGB")
        return cv2.cvtColor(np.asarray(image), cv2.COLOR_RGB2BGR)

    def detect(self, content: bytes, confidence: float | None = None, track: bool = False) -> DetectionResponse:
        frame = self.decode_image(content)
        if frame.size == 0:
            raise ValueError("Invalid or empty image")

        frame = cv2.resize(frame, (640, 480), interpolation=cv2.INTER_AREA)
        threshold = confidence if confidence is not None else settings.confidence_threshold
        model = ModelLoader.get()
        started = time.perf_counter()
        results = model.track(
            frame,
            conf=threshold,
            verbose=False,
            persist=True,
            tracker="bytetrack.yaml",
        ) if track else model.predict(frame, conf=threshold, verbose=False)
        inference_ms = (time.perf_counter() - started) * 1000

        detections: list[DetectedObject] = []
        height, width = frame.shape[:2]
        for result in results:
            boxes = result.boxes
            if boxes is None:
                continue
            ids = boxes.id.tolist() if track and boxes.id is not None else [None] * len(boxes)
            for box, object_id in zip(boxes, ids):
                x1, y1, x2, y2 = [float(value) for value in box.xyxy[0].tolist()]
                class_id = int(box.cls[0])
                class_name = str(model.names[class_id])
                detections.append(DetectedObject(
                    id=int(object_id) if object_id is not None else None,
                    class_name=class_name,
                    confidence=round(float(box.conf[0]), 4),
                    category=category_for(class_name),
                    bbox=BoundingBox(x1=x1, y1=y1, x2=x2, y2=y2),
                ))

        counts = Counter(item.class_name for item in detections)
        return DetectionResponse(
            detections=detections,
            total_count=len(detections),
            class_counts=dict(counts),
            inference_time_ms=round(inference_ms, 2),
            fps=round(1000 / inference_ms, 2) if inference_ms > 0 else None,
            frame_width=width,
            frame_height=height,
        )
