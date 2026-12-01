import { NavLink } from 'react-router-dom'
import { ScanLine, Settings } from 'lucide-react'

export default function Navbar() {
  return (
    <header className="navbar">
      <NavLink className="brand" to="/"><span className="brand-mark"><ScanLine size={20} /></span>VISIONAI</NavLink>
      <nav className="nav-links">
        <NavLink to="/scanner">Scanner</NavLink>
        <NavLink to="/assistant">Assistant</NavLink>
        <NavLink to="/analytics">Analytics</NavLink>
      </nav>
      <NavLink className="icon-button" to="/settings" aria-label="Settings"><Settings size={19} /></NavLink>
    </header>
  )
}
