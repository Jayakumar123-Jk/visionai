export interface BoundingBox {
  x1: number
  y1: number
  x2: number
  y2: number
}

export interface DetectedObject {
  id?: number
  class_name: string
  confidence: number
  category: string
  bbox: BoundingBox
}

export interface DetectionResponse {
  detections: DetectedObject[]
  total_count: number
  class_counts: Record<string, number>
  inference_time_ms: number
  fps?: number
  frame_width: number
  frame_height: number
}
