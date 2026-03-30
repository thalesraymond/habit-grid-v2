import { v4 as uuidv4 } from "uuid";
import { getDatabase } from "./database";
import type { Habit, HabitLog, CommitData } from "@/shared/types";

// ─── Commands ────────────────────────────────────────────────────────

export function insertHabitCommand(habit: Omit<Habit, "id" | "is_archived" | "created_at">): string {
  const db = getDatabase();
  const id = uuidv4();

  db.runSync(
    `INSERT INTO habits (id, title, objective, color_hex, frequency_type, frequency_config)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, habit.title, habit.objective, habit.color_hex, habit.frequency_type, habit.frequency_config]
  );

  return id;
}

export function logHabitCommand(habitId: string, logDate: string): void {
  const db = getDatabase();

  db.runSync(
    `INSERT INTO habit_logs (habit_id, log_date, commit_count)
     VALUES (?, ?, 1)
     ON CONFLICT(habit_id, log_date) DO UPDATE SET commit_count = commit_count + 1`,
    [habitId, logDate]
  );
}

export function unlogHabitCommand(habitId: string, logDate: string): void {
  const db = getDatabase();

  db.runSync(
    `DELETE FROM habit_logs WHERE habit_id = ? AND log_date = ?`,
    [habitId, logDate]
  );
}

export function archiveHabitCommand(habitId: string): void {
  const db = getDatabase();

  db.runSync(
    `UPDATE habits SET is_archived = 1 WHERE id = ?`,
    [habitId]
  );
}

export function unarchiveHabitCommand(habitId: string): void {
  const db = getDatabase();

  db.runSync(
    `UPDATE habits SET is_archived = 0 WHERE id = ?`,
    [habitId]
  );
}

// ─── Queries ─────────────────────────────────────────────────────────

export function getAllActiveHabits(): Habit[] {
  const db = getDatabase();

  return db.getAllSync<Habit>(
    `SELECT * FROM habits WHERE is_archived = 0 ORDER BY created_at ASC`
  );
}

export function getHabitById(habitId: string): Habit | null {
  const db = getDatabase();

  return db.getFirstSync<Habit>(
    `SELECT * FROM habits WHERE id = ?`,
    [habitId]
  ) ?? null;
}

export function getTodayLogs(date: string): HabitLog[] {
  const db = getDatabase();

  return db.getAllSync<HabitLog>(
    `SELECT * FROM habit_logs WHERE log_date = ?`,
    [date]
  );
}

export function getHabitLogs(habitId: string, startDate: string, endDate: string): HabitLog[] {
  const db = getDatabase();

  return db.getAllSync<HabitLog>(
    `SELECT * FROM habit_logs
     WHERE habit_id = ? AND log_date BETWEEN ? AND ?
     ORDER BY log_date ASC`,
    [habitId, startDate, endDate]
  );
}

export function getAggregatedCommits(startDate: string, endDate: string): CommitData[] {
  const db = getDatabase();

  return db.getAllSync<CommitData>(
    `SELECT log_date as date, SUM(commit_count) as count
     FROM habit_logs
     WHERE log_date BETWEEN ? AND ?
     GROUP BY log_date
     ORDER BY log_date ASC`,
    [startDate, endDate]
  );
}

export function getHabitCommits(habitId: string, startDate: string, endDate: string): CommitData[] {
  const db = getDatabase();

  return db.getAllSync<CommitData>(
    `SELECT log_date as date, commit_count as count
     FROM habit_logs
     WHERE habit_id = ? AND log_date BETWEEN ? AND ?
     ORDER BY log_date ASC`,
    [habitId, startDate, endDate]
  );
}

export function getHabitLogDates(habitId: string): string[] {
  const db = getDatabase();

  const rows = db.getAllSync<{ log_date: string }>(
    `SELECT DISTINCT log_date FROM habit_logs
     WHERE habit_id = ?
     ORDER BY log_date DESC`,
    [habitId]
  );

  return rows.map((r) => r.log_date);
}

export function getAllHabitsWithLogs(): Habit[] {
  const db = getDatabase();

  return db.getAllSync<Habit>(
    `SELECT * FROM habits ORDER BY created_at ASC`
  );
}

// ─── Bulk operations (for cloud sync) ────────────────────────────────

export function getAllHabitsForExport(): Habit[] {
  const db = getDatabase();
  return db.getAllSync<Habit>(`SELECT * FROM habits`);
}

export function getAllLogsForExport(): HabitLog[] {
  const db = getDatabase();
  return db.getAllSync<HabitLog>(`SELECT * FROM habit_logs`);
}

export function atomicSyncRestore(habits: Habit[], logs: HabitLog[]): void {
  const db = getDatabase();

  db.withTransactionSync(() => {
    db.runSync(`DELETE FROM habit_logs`);
    db.runSync(`DELETE FROM habits`);

    for (const habit of habits) {
      db.runSync(
        `INSERT INTO habits (id, title, objective, color_hex, frequency_type, frequency_config, is_archived, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [habit.id, habit.title, habit.objective, habit.color_hex, habit.frequency_type, habit.frequency_config, habit.is_archived, habit.created_at]
      );
    }

    for (const log of logs) {
      db.runSync(
        `INSERT INTO habit_logs (habit_id, log_date, commit_count)
         VALUES (?, ?, ?)`,
        [log.habit_id, log.log_date, log.commit_count]
      );
    }
  });
}
