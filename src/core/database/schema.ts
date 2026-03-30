import { getDatabase } from "./database";

export function initializeDatabase(): void {
  const db = getDatabase();

  db.execSync(`
    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      objective TEXT NOT NULL DEFAULT '',
      color_hex TEXT NOT NULL DEFAULT '#00FF41',
      frequency_type TEXT NOT NULL DEFAULT 'daily' CHECK(frequency_type IN ('daily', 'specific_days', 'weekly')),
      frequency_config TEXT NOT NULL DEFAULT '[]',
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS habit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id TEXT NOT NULL,
      log_date TEXT NOT NULL,
      commit_count INTEGER NOT NULL DEFAULT 1,
      UNIQUE(habit_id, log_date),
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
    );
  `);

  db.execSync(`
    CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON habit_logs(log_date);
  `);

  db.execSync(`
    CREATE INDEX IF NOT EXISTS idx_habit_logs_habit ON habit_logs(habit_id);
  `);
}
