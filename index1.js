require('dotenv').config()
const express = require('express')
const Person = require('./models/person')

const app = express()

app.use(express.json())

// 3.13 & 3.18 – GET all persons from database
app.get('/api/persons', (request, response, next) => {
  Person.find({})
    .then(persons => response.json(persons))
    .catch(err => next(err))
})

// 3.18 – GET /info using database count
app.get('/info', (request, response, next) => {
  Person.countDocuments({})
    .then(count => {
      response.send(`
        <p>Phonebook has info for ${count} people</p>
        <p>${new Date()}</p>
      `)
    })
    .catch(err => next(err))
})

// 3.18 – GET single person from database
app.get('/api/persons/:id', (request, response, next) => {
  Person.findById(request.params.id)
    .then(person => {
      if (person) {
        response.json(person)
      } else {
        response.status(404).json({ error: 'person not found' })
      }
    })
    .catch(err => next(err))
})

// 3.15 – DELETE from database
app.delete('/api/persons/:id', (request, response, next) => {
  Person.findByIdAndDelete(request.params.id)
    .then(deleted => {
      if (deleted) {
        response.status(204).end()
      } else {
        response.status(404).json({ error: 'person not found' })
      }
    })
    .catch(err => next(err))
})

// 3.14 – POST: save new person to database
// 3.17 – if name exists, update number instead (PUT behaviour on POST)
app.post('/api/persons', (request, response, next) => {
  const { name, number } = request.body

  if (!name || !number) {
    return response.status(400).json({ error: 'name or number is missing' })
  }

  // 3.17 – check if name already exists
  Person.findOne({ name })
    .then(existing => {
      if (existing) {
        // update the existing entry's number
        return Person.findByIdAndUpdate(
          existing._id,
          { number },
          { new: true }
        )
          .then(updated => response.json(updated))
      }

      // name is new – create a fresh entry
      const person = new Person({ name, number })
      return person.save()
        .then(saved => response.status(201).json(saved))
    })
    .catch(err => next(err))
})

// 3.17 – PUT: update number by id directly
app.put('/api/persons/:id', (request, response, next) => {
  const { number } = request.body

  Person.findByIdAndUpdate(
    request.params.id,
    { number },
    { new: true }
  )
    .then(updated => {
      if (updated) {
        response.json(updated)
      } else {
        response.status(404).json({ error: 'person not found' })
      }
    })
    .catch(err => next(err))
})

// 3.16 – Error handler middleware
// Must have 4 parameters so Express recognises it as an error handler
const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'malformatted id' })
  }

  next(error)
}

app.use(errorHandler)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
