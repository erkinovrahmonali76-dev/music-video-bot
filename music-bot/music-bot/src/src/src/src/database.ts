import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { config } from "./config";

mkdirSync(config.dataDir, { recursive: true });
export const db = new Database(join(config.dataDir, "bot.sqlite"), { create: true });
db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  user_id INTEGER PRIMARY KEY,
  username TEXT,
  first_name TEXT NOT NULL DEFAULT '',
  first_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS saved_audio (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  file_id TEXT NOT NULL,
  file_unique_id TEXT,
  title TEXT,
  performer TEXT,
  file_name TEXT,
  saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(user_id)
);`);

const upsertUser = db.prepare(`INSERT INTO users(user_id, username, first_name, last_seen)
VALUES(?, ?, ?, CURRENT_TIMESTAMP)
ON CONFLICT(user_id) DO UPDATE SET username=excluded.username, first_name=excluded.first_name, last_seen=CURRENT_TIMESTAMP`);
export function registerUser(id: number, username: string | undefined, firstName: string) {
  upsertUser.run(id, username ?? null, firstName);
}
export function userCount(): number {
  return Number((db.query("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n);
}
export function audioCount(): number {
  return Number((db.query("SELECT COUNT(*) AS n FROM saved_audio").get() as { n: number }).n);
}
export function saveAudio(userId: number, fileId: string, uniqueId: string, title?: string, performer?: string, fileName?: string) {
  db.query(`INSERT INTO saved_audio(user_id, file_id, file_unique_id, title, performer, file_name)
    VALUES (?, ?, ?, ?, ?, ?)`).run(userId, fileId, uniqueId, title ?? null, performer ?? null, fileName ?? null);
}
export function getRecentAudio(userId: number, limit = 10) {
  return db.query(`SELECT id, file_id, title, performer, file_name, saved_at FROM saved_audio
    WHERE user_id = ? ORDER BY id DESC LIMIT ?`).all(userId, limit) as Array<{
      id: number; file_id: string; title: string | null; performer: string | null; file_name: string | null; saved_at: string;
    }>;
}
export function getAudioById(userId: number, id: number) {
  return db.query(`SELECT id, file_id, title, performer, file_name FROM saved_audio WHERE user_id = ? AND id = ?`)
    .get(userId, id) as { id: number; file_id: string; title: string | null; performer: string | null; file_name: string | null } | null;
}
