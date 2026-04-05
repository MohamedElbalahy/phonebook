// ─────────────────────────────────────────────
//  Phonebook Backend  (steps 3.1 – 3.6)
// ─────────────────────────────────────────────

const express = require('express')
const app = express()

// ── Middleware ────────────────────────────────
// express.json() lets Express read JSON bodies
// from incoming POST requests automatically.
app.use(express.json())

// ── Data (step 3.1) ───────────────────────────
// Hardcoded list of phonebook entries.
// We use `let` so we can add/remove entries later.
let persons = [
  { id: '1', name: 'Arto Hellas',       number: '040-123456'   },
  { id: '2', name: 'Ada Lovelace',      number: '39-44-5323523' },
  { id: '3', name: 'Dan Abramov',       number: '12-43-234345'  },
  { id: '4', name: 'Mary Poppendieck', number: '39-23-6423122' },
]

// ── Helper: generate a random id (step 3.5) ───
// Math.random() * 1_000_000 gives a large number,
// Math.floor() removes the decimal part,
// toString() turns it into a string.
const generateId = () => Math.floor(Math.random() * 1_000_000).toString()

// ─────────────────────────────────────────────
// STEP 3.1 – GET all persons
// ─────────────────────────────────────────────
// Visiting http://localhost:3001/api/persons
// will return the full list as JSON.
app.get('/api/persons', (request, response) => {
  response.json(persons)
})

// ─────────────────────────────────────────────
// STEP 3.2 – Info page
// ─────────────────────────────────────────────
// http://localhost:3001/info  shows:
//   • How many entries are in the phonebook
//   • The exact time the request was received
app.get('/info', (request, response) => {
  const time = new Date()           // current date & time
  const count = persons.length      // number of entries right now

  // We send back plain HTML so it looks like a real page in the browser.
  response.send(`
    <p>Phonebook has info for ${count} people</p>
    <p>${time}</p>
  `)
})

// ─────────────────────────────────────────────
// STEP 3.3 – GET a single person by id
// ─────────────────────────────────────────────
// :id is a URL parameter, e.g. /api/persons/2
// request.params.id will be the string "2".
app.get('/api/persons/:id', (request, response) => {
  const id = request.params.id

  // Array.find() returns the first match, or undefined if not found.
  const person = persons.find(p => p.id === id)

  if (person) {
    response.json(person)
  } else {
    // 404 = "Not Found" – the standard status code when a resource doesn't exist.
    response.status(404).json({ error: 'person not found' })
  }
})

// ─────────────────────────────────────────────
// STEP 3.4 – DELETE a single person by id
// ─────────────────────────────────────────────
// HTTP DELETE is the standard verb for removing a resource.
app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id

  // Keep everyone EXCEPT the person with this id.
  const originalLength = persons.length
  persons = persons.filter(p => p.id !== id)

  if (persons.length === originalLength) {
    // Nothing was removed → id didn't exist
    return response.status(404).json({ error: 'person not found' })
  }

  // 204 = "No Content" – success, but nothing to send back in the body.
  response.status(204).end()
})

// ─────────────────────────────────────────────
// STEP 3.5 – POST a new person
// ─────────────────────────────────────────────
// The client sends JSON like { "name": "Alice", "number": "123" }
// in the request body.
app.post('/api/persons', (request, response) => {
  const body = request.body   // parsed automatically by express.json()

  // ── STEP 3.6 – Validation ──────────────────
  // Rule 1: name and number must both be present.
  if (!body.name || !body.number) {
    // 400 = "Bad Request" – the client sent invalid data.
    return response.status(400).json({ error: 'name or number is missing' })
  }

  // Rule 2: name must be unique (case-insensitive check).
  const nameExists = persons.some(
    p => p.name.toLowerCase() === body.name.toLowerCase()
  )
  if (nameExists) {
    return response.status(400).json({ error: 'name must be unique' })
  }

  // Build the new entry and push it into the list.
  const newPerson = {
    id:     generateId(),   // random id
    name:   body.name,
    number: body.number,
  }

  persons = persons.concat(newPerson)  // concat returns a NEW array (immutable style)

  // 201 = "Created" – new resource was successfully created.
  response.status(201).json(newPerson)
})

// ─────────────────────────────────────────────
// Start the server
// ─────────────────────────────────────────────
const PORT = 3001
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
