from fastapi import APIRouter, File, HTTPException, UploadFile
from app.models.schemas import DetectionResponse
from app.services.yolo_service import YoloService
from app.api.analytics import record_detection

router = APIRouter(tags=["detection"])
service = YoloService()


@router.post("/detect", response_model=DetectionResponse)
async def detect_frame(file: UploadFile = File(...), confidence: float = 0.25):
    try:
        content = await file.read()
        result = service.detect(content, confidence=confidence)
        record_detection(result.class_counts, result.inference_time_ms)
        return result
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Detection failed: {exc}") from exc


@router.post("/detect/image", response_model=DetectionResponse)
async def detect_image(file: UploadFile = File(...), confidence: float = 0.25):
    return await detect_frame(file, confidence)


@router.post("/track", response_model=DetectionResponse)
async def track_frame(file: UploadFile = File(...), confidence: float = 0.25):
    try:
        content = await file.read()
        result = service.detect(content, confidence=confidence, track=True)
        record_detection(result.class_counts, result.inference_time_ms)
        return result
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Tracking failed: {exc}") from exc
