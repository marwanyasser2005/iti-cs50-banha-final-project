CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  due_date TEXT,  -- ISO format, e.g., '2025-09-30'
  priority TEXT DEFAULT 'medium',  -- low, medium, high
  done INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Example data
INSERT INTO users (username, password) VALUES ('testuser', '$2a$10$K.0Xz6f8J/3fZ0.9z6f8J/3fZ0.9z6f8J/3fZ0.9z6f8J/3fZ0.9z6');  -- password: 'password'
INSERT INTO todos (user_id, title, due_date, priority, done) VALUES (1, 'مثال مهمة 1', '2025-10-01', 'high', 0);
INSERT INTO todos (user_id, title, due_date, priority, done) VALUES (1, 'مثال مهمة 2', NULL, 'low', 1);