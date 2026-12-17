const express = require('express')
const { Pool } = require('pg')

const app = express()
app.use(express.json())

// postgres connection
const db = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  database: process.env.DB_NAME     || 'notesdb',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  port:     5432,
  ssl:      process.env.DB_HOST ? { rejectUnauthorized: false } : false,
})

db.query(`
  CREATE TABLE IF NOT EXISTS notes (
    id         SERIAL PRIMARY KEY,
    title      TEXT NOT NULL,
    body       TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
  )
`).then(() => console.log('DB ready')).catch(err => console.error('DB error:', err.message))

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.get('/notes', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM notes ORDER BY id DESC')
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/notes', async (req, res) => {
  try {
    const { title, body } = req.body
    if (!title || !body) return res.status(400).json({ error: 'title and body are required' })
    const { rows } = await db.query(
      'INSERT INTO notes (title, body) VALUES ($1, $2) RETURNING *',
      [title, body]
    )
    res.status(201).json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/notes/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM notes WHERE id = $1', [req.params.id])
    res.json({ message: 'deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

if (require.main === module) {
  app.listen(process.env.PORT || 3000, () => {
    console.log('Server started on port', process.env.PORT || 3000)
  })
}

module.exports = { app, db }
