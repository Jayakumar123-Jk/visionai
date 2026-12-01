import { useEffect, useRef, useState } from 'react'
import { startCamera, stopCamera } from '../services/camera'

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)

  const start = async () => {
    setError('')
    try {
      if (!videoRef.current) return
      streamRef.current = await startCamera(videoRef.current, facingMode)
      setRunning(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Camera access failed')
    }
  }

  const stop = () => {
    stopCamera(streamRef.current)
    streamRef.current = null
    setRunning(false)
  }

  const switchCamera = async () => {
    stop()
    setFacingMode((current) => current === 'environment' ? 'user' : 'environment')
  }

  useEffect(() => () => stopCamera(streamRef.current), [])
  return { videoRef, start, stop, switchCamera, running, error, facingMode }
}
