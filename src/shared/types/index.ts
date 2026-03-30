export interface Habit {
  id: string;
  title: string;
  objective: string;
  color_hex: string;
  frequency_type: "daily" | "specific_days" | "weekly";
  frequency_config: string; // JSON string: e.g., "[]" for daily, "[1,3,5]" for specific days, "3" for weekly target
  is_archived: number; // 0 or 1
  created_at: string; // ISO 8601
}

export interface HabitLog {
  id: number;
  habit_id: string;
  log_date: string; // YYYY-MM-DD
  commit_count: number;
}

export interface HabitWithStreak extends Habit {
  streak: number;
  completedToday: boolean;
}

export interface CommitData {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface InsightData {
  habitId: string;
  habitTitle: string;
  colorHex: string;
  totalCommits: number;
  percentage: number;
}
