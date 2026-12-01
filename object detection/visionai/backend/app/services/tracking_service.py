class TrackingService:
    def unique_ids(self, detections: list) -> set[int]:
        return {item.id for item in detections if item.id is not None}
