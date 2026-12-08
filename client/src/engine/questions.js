export function buildQuestions(analysis) {
  return analysis.questions || []
}

export function createBriefMarkdown({ request, analysis, checklist }) {
  const lines = [
    '# BriefReady — Project Brief',
    '',
    '> Draft — all open questions must be confirmed by the client before work begins.',
    '',
    '## Original request',
    request,
    '',
    '## Confirmed information'
  ]
  if (analysis.confirmed.length) {
    analysis.confirmed.forEach(item => lines.push(`- **${item.category}:** ${item.statement} Quote: “${item.quote}”`))
  } else lines.push('- No confirmed information detected.')
  lines.push('', '## Unclear wording')
  if (analysis.unclear.length) {
    analysis.unclear.forEach(item => lines.push(`- **${item.wording}:** ${item.explanation} Quote: “${item.quote}”`))
  } else lines.push('- No known vague terms detected.')
  lines.push('', '## Missing decisions')
  if (analysis.missing.length) {
    analysis.missing.forEach(item => lines.push(`- **${item.category}:** ${item.decision}`))
  } else lines.push('- No missing categories detected by the current rules.')
  lines.push('', '## Deliverables checklist')
  checklist.forEach(item => lines.push(`- [${item.done ? 'x' : ' '}] ${item.text} — ${item.status}`))
  lines.push('', '## Questions for the client')
  if (analysis.questions.length) analysis.questions.forEach(question => lines.push(`- ${question}`))
  else lines.push('- No questions generated.')
  return lines.join('\n')
}