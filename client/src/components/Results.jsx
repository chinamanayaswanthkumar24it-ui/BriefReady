import { CheckCircle2, CircleHelp, CircleAlert, Copy, Download, Plus, Trash2, RefreshCw } from 'lucide-react'

function SectionTitle({ icon: Icon, title, count, tone }) {
  return <div className={`result-title ${tone}`}><div className="result-title-left"><Icon size={19}/><h3>{title}</h3></div><span className="count">{count}</span></div>
}

export default function Results({ analysis, checklist, setChecklist, onCopy, onDownload, onReanalyse, onAddQuestion, onQuestionChange, onRemoveQuestion }) {
  if (!analysis) return (
    <section className="panel empty-state">
      <div className="empty-icon"><FilePlaceholder /></div>
      <h2>Your brief will show up here</h2>
      <p className="muted">Add a client request and choose <strong>Create brief</strong>. The results will show the details found, wording that may need explaining, open decisions, and suggested questions.</p>
    </section>
  )

  return (
    <section className="results-wrap">
      <div className="results-header">
        <div><span className="step">02</span><h2>What the request tells us</h2><p className="muted small">Take a moment to check these results before sharing the draft.</p></div>
        <div className="button-row">
          <button className="button button-secondary" onClick={onCopy}><Copy size={15}/> Copy</button>
          <button className="button button-primary" onClick={onDownload}><Download size={15}/> Download</button>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card confirmed-card"><span>Confirmed</span><strong>{analysis.confirmed.length}</strong><small>Details found</small></div>
        <div className="summary-card unclear-card"><span>Unclear</span><strong>{analysis.unclear.length}</strong><small>Could use clarification</small></div>
        <div className="summary-card missing-card"><span>Missing</span><strong>{analysis.missing.length}</strong><small>Still to decide</small></div>
      </div>

      <div className="panel result-panel">
        <SectionTitle icon={CheckCircle2} title="Confirmed requirements" count={analysis.confirmed.length} tone="tone-confirmed"/>
        <p className="muted small">The request includes wording that matches these categories. Check that the meaning has been understood correctly with the client.</p>
        {analysis.confirmed.length ? analysis.confirmed.map(item => <article className="finding" key={item.id}>
          <div className="finding-heading"><strong>{item.category}</strong><span className="status status-confirmed">Found in request</span></div>
          <p contentEditable suppressContentEditableWarning onBlur={e => item.statement = e.currentTarget.textContent}>{item.statement}</p>
          <blockquote>“{item.quote}”</blockquote>
          <small className="muted">From the request: {item.evidence}</small>
        </article>) : <p className="empty-note">No matching details were found for these categories. You may want to add more context to the request.</p>}
      </div>

      <div className="panel result-panel">
        <SectionTitle icon={CircleHelp} title="Unclear wording" count={analysis.unclear.length} tone="tone-unclear"/>
        <p className="muted small">These words are in the request, but people may understand them in different ways.</p>
        {analysis.unclear.length ? analysis.unclear.map(item => <article className="finding" key={item.id}>
          <div className="finding-heading"><strong>“{item.wording}”</strong><span className="status status-unclear">Worth clarifying</span></div>
          <p>{item.explanation}</p><blockquote>“{item.quote}”</blockquote>
          <small className="muted">From the request: {item.evidence}</small>
        </article>) : <p className="empty-note">The current list did not find any of the terms it checks for.</p>}
      </div>

      <div className="panel result-panel">
        <SectionTitle icon={CircleAlert} title="Missing decisions" count={analysis.missing.length} tone="tone-missing"/>
        <p className="muted small">The app could not find matching wording for these categories. That does not necessarily mean the client left them out, so check the original message before treating them as unanswered.</p>
        <div className="missing-list">{analysis.missing.map(item => <div className="missing-item" key={item.id}><strong>{item.category}</strong><span>{item.decision}</span></div>)}</div>
      </div>

      <div className="panel result-panel">
        <div className="section-heading"><div><span className="step">03</span><h3>Work and deliverables checklist</h3></div><span className="muted small">{checklist.filter(i => i.done).length}/{checklist.length} completed</span></div>
        <div className="checklist">{checklist.map(item => <label className="check-row" key={item.id}><input type="checkbox" checked={item.done} onChange={e => setChecklist(old => old.map(x => x.id === item.id ? {...x, done: e.target.checked} : x))}/><span>{item.text}</span><span className={`status ${item.status === 'mentioned' ? 'status-confirmed' : 'status-missing'}`}>{item.status === 'mentioned' ? 'In the request' : 'To review'}</span></label>)}</div>
      </div>

      <div className="panel result-panel">
        <div className="section-heading"><div><span className="step">04</span><h3>Things to ask the client</h3></div><button className="text-button" onClick={onAddQuestion}><Plus size={15}/> Add a question</button></div>
        <ol className="questions-list">{analysis.questions.map((question, index) => <li key={`${index}-${question}`}><input aria-label={`Client question ${index + 1}`} value={question} onChange={e => onQuestionChange(index, e.target.value)}/><button className="icon-button" aria-label="Remove this question" onClick={() => onRemoveQuestion(index)}><Trash2 size={15}/></button></li>)}</ol>
        <button className="button button-secondary full-button" onClick={onReanalyse}><RefreshCw size={15}/> Check again with client’s reply</button>
      </div>
      <div className="draft-notice">This is a working draft. Ask the client to confirm the open questions before starting the work.</div>
    </section>
  )
}

function FilePlaceholder() {
  return <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>
}