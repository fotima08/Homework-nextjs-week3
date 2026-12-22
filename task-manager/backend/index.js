const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/tasks', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT tasks.id, tasks.title, tasks.is_completed, tasks.category_id, categories.name AS category_name
      FROM tasks
      LEFT JOIN categories ON tasks.category_id = categories.id
      ORDER BY tasks.id ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/tasks', async (req, res) => {
  try {
    const { title, category_id } = req.body;
    const result = await pool.query(
      'INSERT INTO tasks (title, category_id) VALUES ($1, $2) RETURNING *',
      [title, category_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, is_completed, category_id } = req.body;
    const result = await pool.query(
      'UPDATE tasks SET title = COALESCE($1, title), is_completed = COALESCE($2, is_completed), category_id = COALESCE($3, category_id) WHERE id = $4 RETURNING *',
      [title, is_completed, category_id, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});