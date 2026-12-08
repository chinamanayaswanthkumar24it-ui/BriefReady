import { useMemo, useState } from 'react'
import { Check, ClipboardList, ShieldCheck, WandSparkles } from 'lucide-react'
import Header from './components/Header.jsx'
import RequestInput from './components/RequestInput.jsx'
import Results from './components/Results.jsx'
import { analyseProjectRequest } from './api.js'

const SAMPLE_REQUEST = 'Build a modern portfolio website for a photographer. I need a home page and gallery. I will send the photos and text. Please launch it by 15 January. It should have a contact form.'
import { createBriefMarkdown } from './engine/questions.js'

export default function App() {
  const [request, setRequest] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [checklist, setChecklist] = useState([])
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const quoteCheck = analysis ? analysis.quoteValidation?.passed ?? true : true

  async function generate(text = request) {
    if (!text.trim()) return

    setLoading(true)
    setError('')

    try {
      const result = await analyseProjectRequest(text)
      setAnalysis(result)
      setChecklist(result.checklist)
      setRequest(text)
    } catch (requestError) {
      setError(requestError.message || 'Something went wrong while creating the brief.')
    } finally {
      setLoading(false)
    }
  }

  function showToast(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  function briefText() {
    return createBriefMarkdown({ request, analysis, checklist })
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(briefText())
      showToast('Your brief has been copied.')
    } catch {
      showToast('Clipboard access was unavailable. You can select the brief and copy it manually.')
    }
  }

  function downloadBrief() {
    const blob = new Blob([briefText()], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'briefready-project-brief.md'
    anchor.click()
    URL.revokeObjectURL(url)
    showToast('Your Markdown brief is ready.')
  }

  function reanalyse() {
    const reply = window.prompt('Paste the client’s reply. BriefReady will check it along with the original request.')
    if (reply && reply.trim()) generate(`${request}\n\nClient reply: ${reply.trim()}`)
  }

  function updateQuestion(index, value) {
    setAnalysis(old => ({ ...old, questions: old.questions.map((q, i) => i === index ? value : q) }))
  }

  function addQuestion() {
    setAnalysis(old => ({ ...old, questions: [...old.questions, ''] }))
  }

  function removeQuestion(index) {
    setAnalysis(old => ({ ...old, questions: old.questions.filter((_, i) => i !== index) }))
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <section className="hero">
          <div className="hero-eyebrow"><WandSparkles size={15}/> MAKE PROJECT REQUIREMENTS EASIER TO UNDERSTAND</div>
          <h1>Turn an unclear request<br/><span>into a brief everyone can review.</span></h1>
          <p>Add the client’s message to see which details are stated, which could use clarification, and which decisions are still open. The app keeps those gaps visible instead of filling them with guesses.</p>
          <div className="hero-points"><span><Check size={15}/> Findings linked to the original wording</span><span><Check size={15}/> A brief you can edit</span><span><Check size={15}/> No account needed</span></div>
        </section>

        <div className="workspace">
          <div className="left-column">
            <RequestInput value={request} onChange={setRequest} onGenerate={() => generate()} onSample={() => { setRequest(SAMPLE_REQUEST); generate(SAMPLE_REQUEST) }} loading={loading}/>
            {error && <div className="validation-note invalid" role="alert">{error}</div>}
            <div className="privacy-card"><ShieldCheck size={18}/><div><strong>Your request stays on this device</strong><p>Your request is sent to the BriefReady server for rule-based analysis. It is not saved in a database or sent to an external AI service.</p></div></div>
          </div>
          <div className="right-column">
            <Results analysis={analysis} checklist={checklist} setChecklist={setChecklist} onCopy={copyBrief} onDownload={downloadBrief} onReanalyse={reanalyse} onAddQuestion={addQuestion} onQuestionChange={updateQuestion} onRemoveQuestion={removeQuestion}/>
            {analysis && <div className={`validation-note ${quoteCheck ? 'valid' : 'invalid'}`}><ClipboardList size={16}/>{quoteCheck ? 'Quote check passed: each displayed quote appears in the submitted request.' : 'The quote check did not pass. Please compare the results with the submitted request before sharing.'}</div>}
          </div>
        </div>
      </main>
      <footer className="footer"><span>BriefReady © 2026</span><span>A planning aid · Confirm the details with the client before treating this as an agreed scope</span></footer>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}