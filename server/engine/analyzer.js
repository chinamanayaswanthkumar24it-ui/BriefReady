const categories = [
  {
    id: 'pages', label: 'Pages and structure',
    patterns: [/\b(?:pages?|screens?|sections?|home page|landing page|portfolio page|gallery)\b/gi],
    question: 'Which pages or sections should the project include?'
  },
  {
    id: 'features', label: 'Features and functionality',
    patterns: [/\b(?:features?|functionality|contact form|forms?|payment|payments|checkout|login|sign[\s-]?in|search|booking|cart|dashboard|gallery|filter|upload)\b/gi],
    question: 'What should users be able to do in the product?'
  },
  {
    id: 'content', label: 'Content and assets',
    patterns: [/\b(?:content|text|copy|images?|photos?|videos?|logo|assets?)\b/gi, /\b(?:i|we|client)\s+(?:will|shall)\s+(?:send|provide|supply)\b/gi],
    question: 'Who will provide the text, images, logo and other content?'
  },
  {
    id: 'audience', label: 'Target audience',
    patterns: [/\b(?:for|targeting|target audience|users?|customers?|visitors?|students?|photographers?|business owners?)\b/gi],
    question: 'Who is the intended audience or primary user?'
  },
  {
    id: 'design', label: 'Design and style',
    patterns: [/\b(?:design|style|colour|color|theme|layout|branding|modern|simple|clean|minimal|minimalist|professional|user[\s-]?friendly|responsive)\b/gi],
    question: 'Can you share a reference website or describe the preferred visual style?'
  },
  {
    id: 'deadline', label: 'Deadline and schedule',
    patterns: [/\b(?:by|before|on|within)\s+(?:\d{1,2}\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{4})?\b/gi, /\b(?:deadline|launch|deliver|complete|finish|due|quickly|soon|urgent|days?|weeks?|months?)\b/gi, /\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/g],
    question: 'What is the exact target date, and are there any milestones?'
  },
  {
    id: 'budget', label: 'Budget',
    patterns: [/(?:₹|rs\.?|inr|\$|€|£)\s?\d[\d,]*(?:\.\d{1,2})?/gi, /\b(?:budget|cost|price|pricing|quote|quotation|payment|payments)\b/gi],
    question: 'What is the budget or expected price range?'
  },
  {
    id: 'done', label: 'Definition of done',
    patterns: [/\b(?:acceptance criteria|definition of done|done means|completed when|complete when|finished when|must pass|must work|success criteria|deliverables?)\b/gi],
    question: 'What must be delivered or tested for you to consider the project complete?'
  },
  {
    id: 'platform', label: 'Platform and hosting',
    patterns: [/\b(?:website|web app|web application|mobile app|android|ios|hosting|domain|server|wordpress|shopify|react|application|app)\b/gi],
    question: 'Where should the project run, and who will arrange the domain and hosting?'
  }
]

const vagueTerms = [
  'modern', 'quickly', 'soon', 'simple', 'clean', 'professional',
  'user-friendly', 'easy to use', 'attractive', 'beautiful', 'high quality',
  'fast', 'cheap', 'affordable', 'responsive', 'secure', 'good'
]

function uniqueMatches(text, patterns) {
  const matches = []
  for (const pattern of patterns) {
    const regex = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g')
    let match
    while ((match = regex.exec(text)) !== null) {
      const quote = match[0].trim()
      if (quote && !matches.some(item => item.toLowerCase() === quote.toLowerCase())) matches.push(quote)
      if (match[0].length === 0) regex.lastIndex++
    }
  }
  return matches
}

function sentenceFor(text, quote) {
  const index = text.toLowerCase().indexOf(quote.toLowerCase())
  if (index < 0) return quote
  const start = Math.max(text.lastIndexOf('.', index), text.lastIndexOf('\n', index), text.lastIndexOf('!', index), text.lastIndexOf('?', index)) + 1
  const ends = ['.', '\n', '!', '?'].map(char => text.indexOf(char, index + quote.length)).filter(pos => pos >= 0)
  const end = ends.length ? Math.min(...ends) + 1 : text.length
  return text.slice(start, end).trim() || quote
}

export function analyzeRequest(input) {
  const text = input.trim()
  const confirmed = []
  const missing = []
  const unclear = []

  if (!text) return { confirmed, unclear, missing, checklist: [], questions: [], sourceText: text }

  for (const category of categories) {
    const matches = uniqueMatches(text, category.patterns)
    if (matches.length) {
      const quote = matches[0]
      const evidence = sentenceFor(text, quote)
      // Keep the quote exactly as it appears in the request.
      if (text.includes(quote)) {
        confirmed.push({
          id: category.id, category: category.label,
          statement: `${category.label} information is mentioned.`,
          quote, evidence, editable: true
        })
      }
    } else {
      missing.push({
        id: category.id, category: category.label,
        decision: `No information about ${category.label.toLowerCase()} was found.`,
        question: category.question, editable: true
      })
    }
  }

  const foundVague = uniqueMatches(text, vagueTerms.map(term => new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')))
  for (const term of foundVague) {
    const evidence = sentenceFor(text, term)
    if (text.includes(term)) {
      unclear.push({
        id: `vague-${term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        wording: term,
        explanation: `“${term}” can mean different things. Ask the client to define it.`,
        quote: term,
        evidence,
        editable: true
      })
    }
  }

  // Final check: only keep quotes and evidence that appear exactly in the original text.
  const validConfirmed = confirmed.filter(item => text.includes(item.quote) && text.includes(item.evidence))
  const validUnclear = unclear.filter(item => text.includes(item.quote) && text.includes(item.evidence))

  const checklist = [
    ...categories.map(category => {
      const found = validConfirmed.some(item => item.id === category.id)
      return { id: `check-${category.id}`, text: category.label, status: found ? 'mentioned' : 'pending', done: false }
    })
  ]

  const questions = [
    ...missing.map(item => item.question),
    ...validUnclear.map(item => `What exactly do you mean by “${item.wording}”?`)
  ].filter((question, index, array) => array.indexOf(question) === index)

  return { confirmed: validConfirmed, unclear: validUnclear, missing, checklist, questions, sourceText: text }
}

export function validateQuotes(result, sourceText) {
  const all = [...result.confirmed, ...result.unclear]
  return all.every(item => sourceText.includes(item.quote) && sourceText.includes(item.evidence))
}

export const SAMPLE_REQUEST = 'Build a modern portfolio website for a photographer. I need a home page and gallery. I will send the photos and text. Please launch it by 15 January. It should have a contact form.'
