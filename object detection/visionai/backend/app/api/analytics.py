from collections import Counter
from fastapi import APIRouter

router = APIRouter(tags=["analytics"])
distribution: Counter[str] = Counter()
sessions: list[dict] = []
performance: list[float] = []


def record_detection(class_counts: dict[str, int], inference_ms: float) -> None:
    distribution.update(class_counts)
    performance.append(inference_ms)
    sessions.append({
        "detected": sum(class_counts.values()),
        "classes": class_counts,
        "inference_ms": round(inference_ms, 2),
    })


@router.get("/analytics")
def get_analytics():
    return {
        "detection_totals": sum(distribution.values()),
        "object_distribution": dict(distribution),
        "frequently_detected": distribution.most_common(8),
        "recent_sessions": sessions[-10:],
        "performance": {
            "average_inference_ms": round(sum(performance) / len(performance), 2) if performance else 0,
            "frames_processed": len(performance),
        },
    }
