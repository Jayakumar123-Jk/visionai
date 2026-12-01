import { useState } from 'react'

export default function Settings() {
  const [confidence, setConfidence] = useState(25)
  const [voice, setVoice] = useState(true)
  return (
    <main className="simple-page">
      <div className="page-heading"><span>PREFERENCES</span><h1>Settings</h1></div>
      <section className="settings-card">
        <div className="setting-row"><div><h3>Detection confidence</h3><p>Minimum confidence for displayed detections</p></div><input type="range" min="10" max="90" value={confidence} onChange={(event) => setConfidence(Number(event.target.value))} /><b>{confidence}%</b></div>
        <div className="setting-row"><div><h3>Voice identification</h3><p>Announce meaningful detection changes</p></div><button className={voice ? 'toggle active' : 'toggle'} onClick={() => setVoice(!voice)}><span /></button></div>
        <div className="setting-row"><div><h3>Model</h3><p>Pretrained Ultralytics YOLO detection model</p></div><b>YOLO11n</b></div>
        <div className="setting-row"><div><h3>Camera</h3><p>Rear camera preferred on mobile devices</p></div><b>environment</b></div>
      </section>
    </main>
  )
}
