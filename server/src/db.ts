import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(__dirname, '../../db/yt_hub.sqlite');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    title TEXT,
    channel TEXT,
    downloaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    file_path TEXT,
    quality TEXT
  );

  CREATE TABLE IF NOT EXISTS transcripts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    title TEXT,
    channel TEXT,
    language TEXT,
    fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    file_path TEXT
  );
`);

export default db;
