const express = require("express");
const cors = require("cors");
const serverless = require("serverless-http");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

function getDb() {
  const dbPath = path.join("/tmp", "data.db");
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);
  return db;
}

app.post("/api/save", (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Request body must be non-empty JSON" });
  }

  const db = getDb();
  try {
    const stmt = db.prepare("INSERT INTO entries (data) VALUES (?)");
    const result = stmt.run(JSON.stringify(req.body));
    res.status(201).json({ id: result.lastInsertRowid, message: "Saved" });
  } finally {
    db.close();
  }
});

app.get("/api/entries", (req, res) => {
  const db = getDb();
  try {
    const rows = db.prepare("SELECT * FROM entries ORDER BY id DESC").all();
    res.json(rows.map((r) => ({ ...r, data: JSON.parse(r.data) })));
  } finally {
    db.close();
  }
});

module.exports.handler = serverless(app);
