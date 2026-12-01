from ultralytics import YOLO


def evaluate(weights: str, dataset: str):
    model = YOLO(weights)
    metrics = model.val(data=dataset)
    box = metrics.box
    return {
        "precision": float(box.mp),
        "recall": float(box.mr),
        "map50": float(box.map50),
        "map50_95": float(box.map),
    }
