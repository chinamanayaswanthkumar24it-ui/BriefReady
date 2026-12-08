import { FileText, ShieldCheck } from 'lucide-react'

export default function Header() {
  return (
    <header className="topbar">
      <a className="brand" href="#" aria-label="BriefReady home">
        <span className="brand-mark"><FileText size={20} /></span>
        <span>BriefReady<span className="brand-period">.</span></span>
      </a>
      <div className="topbar-note"><ShieldCheck size={15} /> Your request is processed by our server</div>
    </header>
  )
}