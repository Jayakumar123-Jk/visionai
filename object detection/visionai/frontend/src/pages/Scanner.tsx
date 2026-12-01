import { useEffect, useRef, useState } from 'react'
import { Camera, ImagePlus, RefreshCw, Square, Volume2, VolumeX } from 'lucide-react'
import { useCamera } from '../hooks/useCamera'
import { detectFrame } from '../services/api'
import { speak } from '../services/speech'
import type { DetectedObject, DetectionResponse } from '../types/detection'

export default function Scanner() {
  const { videoRef, start, stop, switchCamera, running, error } = useCamera()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const intervalRef = useRef<number | null>(null)
  const lastVoiceRef = useRef('')
  const [result, setResult] = useState<DetectionResponse | null>(null)
  const [selected, setSelected] = useState<DetectedObject | null>(null)
  const [voice, setVoice] = useState(true)
  const [confidence, setConfidence] = useState(0.25)
  const [status, setStatus] = useState('Camera inactive')

  const runInference = async () => {
    const video = videoRef.current
    if (!video || video.readyState < 2) return
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 480
    const context = canvas.getContext('2d')
    if (!context) return
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(async (blob) => {
      if (!blob) return
      try {
        setStatus('Analyzing...')
        const data = await detectFrame(blob, confidence)
        setResult(data)
        setStatus(`${data.total_count} objects detected`)
        drawBoxes(data)
        const signature = data.detections.map((item) => item.class_name).sort().join(',')
        if (voice && signature && signature !== lastVoiceRef.current) {
          const phrase = data.detections.length === 1
            ? `I detected one ${data.detections[0].class_name}.`
            : `I detected ${data.total_count} objects.`
          speak(phrase)
          lastVoiceRef.current = signature
        }
      } catch (err) {
        setStatus(err instanceof Error ? err.message : 'Detection unavailable')
      }
    }, 'image/jpeg', 0.75)
  }

  const drawBoxes = (data: DetectionResponse) => {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video) return
    const rect = video.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const scaleX = canvas.width / data.frame_width
    const scaleY = canvas.height / data.frame_height
    data.detections.forEach((item) => {
      const x = item.bbox.x1 * scaleX
      const y = item.bbox.y1 * scaleY
      const width = (item.bbox.x2 - item.bbox.x1) * scaleX
      const height = (item.bbox.y2 - item.bbox.y1) * scaleY
      ctx.strokeStyle = '#22C55E'
      ctx.lineWidth = 3
      ctx.strokeRect(x, y, width, height)
      ctx.fillStyle = '#22C55E'
      ctx.fillRect(x, Math.max(0, y - 25), Math.max(width, 110), 25)
      ctx.fillStyle = '#080D18'
      ctx.font = '600 12px Inter, sans-serif'
      ctx.fillText(`${item.class_name} ${Math.round(item.confidence * 100)}%`, x + 6, y - 7)
    })
  }

  useEffect(() => {
    if (running) intervalRef.current = window.setInterval(runInference, 900)
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [running, confidence, voice])

  useEffect(() => () => stop(), [])

  const uploadImage = async (file: File) => {
    try {
      const data = await detectFrame(file, confidence)
      setResult(data)
      setStatus(`${data.total_count} objects detected`)
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Upload failed')
    }
  }

  return (
    <main className="workspace">
      <section className="camera-column">
        <div className="camera-header"><div><span className="live-dot" /> LIVE SCANNER</div><span>{status}</span></div>
        <div className="camera-stage">
          <video ref={videoRef} muted playsInline />
          <canvas ref={canvasRef} />
          {!running && <div className="camera-placeholder"><Camera size={42} /><p>Camera is ready</p></div>}
          {error && <div className="camera-error">{error}</div>}
        </div>
        <div className="camera-controls">
          {!running ? <button className="button primary" onClick={start}><Camera size={18} /> Start Scanner</button> : <button className="button danger" onClick={stop}><Square size={16} /> Stop</button>}
          <label className="confidence-control"><span>{Math.round(confidence * 100)}%</span><input aria-label="Confidence threshold" type="range" min="10" max="90" value={confidence * 100} onChange={(event) => setConfidence(Number(event.target.value) / 100)} /></label>
          <button className="icon-button" onClick={switchCamera} title="Switch camera"><RefreshCw size={18} /></button>
          <label className="icon-button upload-button" title="Upload image"><ImagePlus size={18} /><input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && uploadImage(event.target.files[0])} /></label>
        </div>
      </section>
      <aside className="detection-panel">
        <div className="panel-title"><div><span>DETECTION PANEL</span><h2>Live Objects</h2></div><button className="icon-button" onClick={() => setVoice((value) => !value)}>{voice ? <Volume2 size={18} /> : <VolumeX size={18} />}</button></div>
        <div className="stats-grid">
          <div><span>Total objects</span><strong>{result?.total_count ?? 0}</strong></div>
          <div><span>Inference</span><strong>{result?.inference_time_ms ? `${Math.round(result.inference_time_ms)}ms` : '--'}</strong></div>
          <div><span>FPS</span><strong>{result?.fps ? Math.round(result.fps) : '--'}</strong></div>
        </div>
        <div className="object-list">
          {result?.detections.map((item, index) => (
            <button key={`${item.class_name}-${item.id ?? index}`} className={selected === item ? 'object-row selected' : 'object-row'} onClick={() => setSelected(item)}>
              <span className="object-icon">{item.class_name.slice(0, 1).toUpperCase()}</span>
              <div><strong>{item.class_name}</strong><small>{item.category}</small></div>
              <b>{Math.round(item.confidence * 100)}%</b>
            </button>
          ))}
          {!result?.detections.length && <div className="empty-state">No objects detected yet.</div>}
        </div>
        {selected && <a className="button primary full" href={`/assistant?object=${encodeURIComponent(selected.class_name)}&confidence=${selected.confidence}`}>Ask AI about {selected.class_name}</a>}
      </aside>
    </main>
  )
}
