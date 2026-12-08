import cors from 'cors'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { analyzeRequest, validateQuotes } from './engine/analyzer.js'

const app = express()
 

app.use(cors({
  origin: process.env.CLIENT_URL || '*'
}))
const PORT = process.env.PORT || 5000
const currentFile = fileURLToPath(import.meta.url)
const currentDirectory = path.dirname(currentFile)
const projectDirectory = path.resolve(currentDirectory, '..')

app.use(express.json({ limit: '100kb' }))

// A small health route makes it easy to check whether the server is running.
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'BriefReady server is running.',
    database: 'not used'
  })
})

// The browser sends the request text here. Analysis happens on the server.
app.post('/api/analyze', (req, res) => {
  const requestText = req.body?.request

  if (typeof requestText !== 'string' || !requestText.trim()) {
    return res.status(400).json({
      message: 'Please enter a project request before creating a brief.'
    })
  }

  if (requestText.length > 10000) {
    return res.status(413).json({
      message: 'The request is too long. Please keep it under 10,000 characters.'
    })
  }

  try {
    const analysis = analyzeRequest(requestText)
    const quotesAreValid = validateQuotes(analysis, requestText)

    return res.json({
      ...analysis,
      quoteValidation: {
        passed: quotesAreValid,
        message: quotesAreValid
          ? 'Every displayed quote was found in the submitted request.'
          : 'Some displayed wording could not be verified.'
      }
    })
  } catch (error) {
    console.error('Request analysis failed:', error)
    return res.status(500).json({
      message: 'BriefReady could not analyse this request. Please try again.'
    })
  }
})

// In production, Express also serves the built React application.
const buildDirectory = path.join(projectDirectory, 'client', 'dist')
app.use(express.static(buildDirectory))

app.get(/.*/, (_req, res, next) => {
  res.sendFile(path.join(buildDirectory, 'index.html'), error => {
    if (error) next()
  })
})

app.listen(PORT, () => {
  console.log(`BriefReady server is listening on http://localhost:${PORT}`)
})
