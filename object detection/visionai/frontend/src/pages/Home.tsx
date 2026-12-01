import { ArrowRight, Camera, Cpu, MessageSquareText, ScanSearch } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> REAL-TIME AI VISION</div>
          <h1>See the World Through <em>Artificial Intelligence.</em></h1>
          <p>Discover, identify and understand the world around you with real-time AI-powered vision.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/scanner"><Camera size={18} /> Start Scanning <ArrowRight size={17} /></Link>
            <a className="button secondary" href="#features">Explore Features</a>
          </div>
        </div>
        <div className="vision-orb">
          <div className="orb-grid" />
          <div className="scan-reticle"><ScanSearch size={76} /></div>
          <span className="floating-tag tag-one">CAT · 96%</span>
          <span className="floating-tag tag-two">OBJECT TRACKING</span>
        </div>
      </section>
      <section id="features" className="feature-section">
        <div className="section-heading"><span>CAPABILITIES</span><h2>Everything you need to understand your visual world.</h2></div>
        <div className="feature-grid">
          <article><Cpu /><span>01</span><h3>Real YOLO Detection</h3><p>Powered by a genuine pretrained YOLO model with live bounding boxes and confidence.</p></article>
          <article><Camera /><span>02</span><h3>Mobile Camera</h3><p>Use your rear or front camera on any modern desktop or mobile browser.</p></article>
          <article><MessageSquareText /><span>03</span><h3>AI Vision Assistant</h3><p>Ask contextual questions about objects detected in your scene.</p></article>
        </div>
      </section>
    </main>
  )
}
