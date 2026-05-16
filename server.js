const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, "data.db");
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

app.post("/api/save", (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Request body must be non-empty JSON" });
  }
  const stmt = db.prepare("INSERT INTO entries (data) VALUES (?)");
  const result = stmt.run(JSON.stringify(req.body));
  res.status(201).json({ id: result.lastInsertRowid, message: "Saved" });
});

app.get("/api/save", (req, res) => {
  const data = req.query.data;
  if (!data) {
    return res.status(400).json({ error: "Missing 'data' query param" });
  }
  const stmt = db.prepare("INSERT INTO entries (data) VALUES (?)");
  const result = stmt.run(JSON.stringify(data));
  res.status(201).json({ id: result.lastInsertRowid, message: "Saved" });
});

app.get("/api/clear", (req, res) => {
  const result = db.prepare("DELETE FROM entries").run();
  res.json({ message: "Cleared", deleted: result.changes });
});

app.get("/api/entries", (req, res) => {
  const rows = db.prepare("SELECT * FROM entries ORDER BY id DESC").all();
  res.json(rows.map((r) => ({ ...r, data: JSON.parse(r.data) })));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
