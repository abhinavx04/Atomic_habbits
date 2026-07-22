import type { Timestamp } from "firebase/firestore";

export type HabitType = "good" | "bad";

export interface Habit {
  id: string;
  title: string;
  identity: string;
  reward: string;
  cue: string;
  minimumVersion: string;
  type: HabitType;
  xpReward: number;
  momentumImpact: number;
  order: number;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface HabitFormData {
  title: string;
  identity: string;
  reward: string;
  cue: string;
  minimumVersion: string;
  type: HabitType;
}
