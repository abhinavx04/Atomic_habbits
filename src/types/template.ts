import type { Timestamp } from "firebase/firestore";
import type { HabitType } from "./habit";

/* ─────────────────────────────────────────────
   Template Categories & Habit Layers
   ───────────────────────────────────────────── */

export type TemplateCategory =
  | "lifestyle"
  | "productivity"
  | "fitness"
  | "learning"
  | "mindfulness"
  | "custom";

export type HabitLayer = "core" | "exclusive" | "personal";

/* ─────────────────────────────────────────────
   Template Habit — single habit within a template
   ───────────────────────────────────────────── */

export interface TemplateHabit {
  id: string;
  title: string;
  identity: string;
  reward: string;
  cue: string;
  minimumVersion: string;
  type: HabitType;
  layer: HabitLayer;
  estimatedMinutes: number;
  xpReward: number;
  momentumImpact: number;
  icon: string;
  color: string;
  isOptional: boolean;
  order: number;
}

/* ─────────────────────────────────────────────
   Template — the full lifestyle system definition
   ───────────────────────────────────────────── */

export interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  category: TemplateCategory;
  isSystem: boolean;
  creatorId?: string;
  isArchived: boolean;
  isFavorite: boolean;
  estimatedTotalMinutes: number;
  habits: TemplateHabit[];
  stats: {
    activeUsersCount: number;
    rating: number;
  };
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

/* ─────────────────────────────────────────────
   Active Template — user's activation state
   ───────────────────────────────────────────── */

export interface ActiveTemplateState {
  templateId: string;
  templateName: string;
  templateIcon: string;
  templateColor: string;
  activatedAt: Timestamp | null;
  personalHabits: TemplateHabit[];
  applyToFuture: boolean;
}

/* ─────────────────────────────────────────────
   Template Form Data — for creating custom templates
   ───────────────────────────────────────────── */

export interface TemplateFormData {
  name: string;
  description: string;
  icon: string;
  color: string;
  category: TemplateCategory;
  habits: Omit<TemplateHabit, "id">[];
}

/* ─────────────────────────────────────────────
   Apply Options
   ───────────────────────────────────────────── */

export type ApplyMode = "merge" | "replace";
export type ApplyScope = "today" | "future" | "both";

export interface ApplyTemplateOptions {
  mode: ApplyMode;
  scope: ApplyScope;
}
