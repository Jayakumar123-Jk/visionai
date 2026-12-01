import { useEffect, useState } from 'react'
import { BarChart3, Gauge, ScanLine } from 'lucide-react'
import { getAnalytics } from '../services/api'

export default function Analytics() {
  const [data, setData] = useState<any>(null)
  useEffect(() => { getAnalytics().then(setData).catch(() => setData(null)) }, [])
  const distribution = data?.object_distribution ? Object.entries(data.object_distribution) : []

  return (
    <main className="simple-page">
      <div className="page-heading"><span>PERFORMANCE</span><h1>Analytics</h1><p>Real detection activity and backend performance.</p></div>
      <div className="stats-grid wide">
        <div><ScanLine /><span>Detection totals</span><strong>{data?.detection_totals ?? 0}</strong></div>
        <div><Gauge /><span>Avg inference</span><strong>{data?.performance?.average_inference_ms ? `${data.performance.average_inference_ms}ms` : '--'}</strong></div>
        <div><BarChart3 /><span>Frames processed</span><strong>{data?.performance?.frames_processed ?? 0}</strong></div>
      </div>
      <section className="content-card"><h2>Object Distribution</h2>{distribution.length ? distribution.map(([name, count]) => <div className="distribution-row" key={name}><span>{name}</span><div><i style={{ width: `${Math.min(100, Number(count) * 12)}%` }} /></div><b>{String(count)}</b></div>) : <p className="muted">No detections recorded yet.</p>}</section>
    </main>
  )
}
