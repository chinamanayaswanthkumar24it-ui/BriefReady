import { Sparkles, RotateCcw } from 'lucide-react'

export default function RequestInput({ value, onChange, onGenerate, onSample, loading }) {
  return (
    <section className="panel input-panel">
      <div className="section-heading">
        <div><span className="step">01</span><h2>Add the client’s project request</h2></div>
        <button className="text-button" onClick={onSample}>Try an example</button>
      </div>
      <p className="muted">Use the client’s original message if you can. BriefReady will look for details that are already there and point out anything that may need a follow-up.</p>
      <label className="sr-only" htmlFor="request">Client’s project request</label>
      <textarea id="request" value={value} onChange={e => onChange(e.target.value)} placeholder={'For example: “I need a website with a home page and a gallery. I’ll share the photos soon...”'} rows={7} maxLength={10000} />
      <div className="input-footer">
        <span className="muted small">{value.length.toLocaleString()} / 10,000 characters</span>
        <div className="button-row">
          <button className="button button-secondary" onClick={() => onChange('')} disabled={!value}><RotateCcw size={16}/> Clear text</button>
          <button className="button button-primary" onClick={onGenerate} disabled={!value.trim() || loading}><Sparkles size={16}/> {loading ? 'Checking…' : 'Create brief'}</button>
        </div>
      </div>
    </section>
  )
}