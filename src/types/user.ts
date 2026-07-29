import type { Timestamp } from "firebase/firestore";

export interface UserProfile {
  displayName: string;
  email: string;
  photoURL: string | null;
  totalXP: number;
  currentLevel: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  createdAt: Timestamp;
  settings: UserSettings;
}

export interface UserSettings {
  reducedMotion: boolean;
  hardcoreMode?: boolean;
  hasCompletedOnboarding?: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  reducedMotion: false,
  hardcoreMode: true,
  hasCompletedOnboarding: false,
};
