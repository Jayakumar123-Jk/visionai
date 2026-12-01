from pydantic import BaseModel, Field
from typing import Literal


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DetectedObject(BaseModel):
    id: int | None = None
    class_name: str
    confidence: float
    category: str = "Unknown"
    bbox: BoundingBox


class DetectionResponse(BaseModel):
    detections: list[DetectedObject]
    total_count: int
    class_counts: dict[str, int]
    inference_time_ms: float
    fps: float | None = None
    frame_width: int
    frame_height: int


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class SelectedObject(BaseModel):
    name: str
    confidence: float | None = None
    count: int = 1
    category: str | None = None


class AssistantRequest(BaseModel):
    message: str = Field(min_length=1)
    selected_object: SelectedObject | None = None
    history: list[ChatMessage] = []


class AssistantResponse(BaseModel):
    reply: str
    mode: Literal["llm", "local_fallback"]
