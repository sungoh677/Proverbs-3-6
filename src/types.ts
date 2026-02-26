export type Importance = 1 | 2 | 3;

export interface Action {
  id: string;
  title: string;
  importance: Importance;
  completed: boolean;
  weeklyCount: number;
  krId?: string; // Relation to KR
  createdAt: number;
}

export interface KR {
  id: string;
  title: string;
  description?: string;
  progress: number;
}

export interface HistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  totalAp: number;
  actions: Action[];
  objective: string;
}

export interface AppState {
  hasCompletedOnboarding: boolean;
  dailyObjective: string;
  isDayEnded: boolean;
}

export interface Verse {
  text: string;
  reference: string;
  category?: string;
}

export interface NightReflection {
  summary: string;
  commentary: string;
  verse: Verse;
}
