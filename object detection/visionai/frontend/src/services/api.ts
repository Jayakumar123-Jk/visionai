import type { DetectionResponse } from '../types/detection'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function detectFrame(blob: Blob, confidence = 0.25): Promise<DetectionResponse> {
  const form = new FormData()
  form.append('file', blob, 'frame.jpg')
  const response = await fetch(`${API_URL}/api/track?confidence=${confidence}`, {
    method: 'POST',
    body: form,
  })
  if (!response.ok) throw new Error(`Detection failed (${response.status})`)
  return response.json()
}

export async function sendChat(message: string, selectedObject: unknown, history: unknown[]) {
  const response = await fetch(`${API_URL}/api/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, selected_object: selectedObject, history }),
  })
  if (!response.ok) throw new Error(`Assistant request failed (${response.status})`)
  return response.json()
}

export async function getAnalytics() {
  const response = await fetch(`${API_URL}/api/analytics`)
  if (!response.ok) throw new Error('Analytics unavailable')
  return response.json()
}
