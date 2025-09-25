const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getDb } = require('./models');

const router = express.Router();
const JWT_SECRET = 'your-secret-key';  // غير هذا في الإنتاج!

// Middleware للتحقق من التصديق
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.userId;
    next();
  });
}

// User routes
router.post('/api/users/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  const hashedPassword = await bcrypt.hash(password, 10);
  const db = getDb();
  db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword], function(err) {
    db.close();
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'User registered' });
  });
});

router.post('/api/users/login', (req, res) => {
  const { username, password } = req.body;
  const db = getDb();
  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err || !user) {
      db.close();
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      db.close();
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });
    db.close();
    res.json({ token });
  });
});

// Todo routes (protected)
router.get('/api/todos', authenticate, (req, res) => {
  const db = getDb();
  const query = req.query.search || '';
  const sql = `SELECT * FROM todos WHERE user_id = ? AND title LIKE ? ORDER BY created_at DESC`;
  db.all(sql, [req.userId, `%${query}%`], (err, rows) => {
    db.close();
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/api/todos', authenticate, (req, res) => {
  const { title, due_date, priority } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const db = getDb();
  db.run('INSERT INTO todos (user_id, title, due_date, priority) VALUES (?, ?, ?, ?)', 
    [req.userId, title, due_date, priority || 'medium'], function(err) {
    if (err) {
      db.close();
      return res.status(500).json({ error: err.message });
    }
    const id = this.lastID;
    db.get('SELECT * FROM todos WHERE id = ?', [id], (err2, row) => {
      db.close();
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(row);
    });
  });
});

router.put('/api/todos/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const { title, due_date, priority, done } = req.body;
  const db = getDb();
  db.run(`UPDATE todos SET title = COALESCE(?, title), due_date = COALESCE(?, due_date), 
    priority = COALESCE(?, priority), done = COALESCE(?, done) WHERE id = ? AND user_id = ?`, 
    [title, due_date, priority, done, id, req.userId], function(err) {
    if (err || this.changes === 0) {
      db.close();
      return res.status(404).json({ error: 'Todo not found or unauthorized' });
    }
    db.get('SELECT * FROM todos WHERE id = ?', [id], (err2, row) => {
      db.close();
      if (err2) return res.status(500).json({ error: err2.message });
      res.json(row);
    });
  });
});

router.delete('/api/todos/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.run('DELETE FROM todos WHERE id = ? AND user_id = ?', [id, req.userId], function(err) {
    db.close();
    if (err || this.changes === 0) return res.status(404).json({ error: 'Todo not found or unauthorized' });
    res.status(204).send();
  });
});

module.exports = router;