const mongoose = require('mongoose')

const password = process.argv[2]
const name     = process.argv[3]
const number   = process.argv[4]

if (!password) {
  console.log('Usage: node mongo.js <password> [name] [number]')
  process.exit(1)
}

const url =
  'mongodb+srv://mohamedelbalahy58_db_user:<db_password>@cluster0.cdicl5x.mongodb.net/?appName=Cluster0'
mongoose.connect(url)
  .catch(err => {
    console.error('Connection error:', err.message)
    process.exit(1)
  })

const personSchema = new mongoose.Schema({
  name:   String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

if (name && number) {
  const person = new Person({ name, number })

  person.save()
    .then(() => {
      console.log(`added ${name} number ${number} to phonebook`)
      mongoose.connection.close()
    })
    .catch(err => {
      console.error('Save error:', err.message)
      mongoose.connection.close()
    })
} else {
  Person.find({})
    .then(persons => {
      console.log('phonebook:')
      persons.forEach(p => {
        console.log(`${p.name} ${p.number}`)
      })
      mongoose.connection.close()
    })
    .catch(err => {
      console.error('Fetch error:', err.message)
      mongoose.connection.close()
    })
}
