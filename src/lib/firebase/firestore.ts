import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  orderBy,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "./config";
import type { UserProfile, Habit, DayData } from "@/types";
import {
  DEFAULT_HABIT_XP,
  DEFAULT_GOOD_MOMENTUM_IMPACT,
} from "@/constants/xp";
import type { HabitFormData } from "@/types";
import { DEFAULT_USER_SETTINGS } from "@/types";
import { calculateLevel } from "@/constants/xp";
import { getTodayKey } from "@/lib/date";

/* ─────────────────────────────────────────────
   User Operations
   ───────────────────────────────────────────── */

export async function getUserProfile(
  userId: string,
): Promise<UserProfile | null> {
  const docRef = doc(db, "users", userId);
  const snapshot = await getDoc(docRef);
  return snapshot.exists() ? (snapshot.data() as UserProfile) : null;
}

export async function createUserProfile(
  userId: string,
  data: { displayName: string; email: string; photoURL: string | null },
): Promise<void> {
  const docRef = doc(db, "users", userId);
  const profile: Omit<UserProfile, "createdAt"> & { createdAt: ReturnType<typeof serverTimestamp> } = {
    ...data,
    totalXP: 0,
    currentLevel: 1,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: "",
    createdAt: serverTimestamp(),
    settings: DEFAULT_USER_SETTINGS,
  };
  await setDoc(docRef, profile);
}

export async function updateUserXP(
  userId: string,
  xpToAdd: number,
  newStreak: number,
): Promise<void> {
  const profile = await getUserProfile(userId);
  if (!profile) return;

  const newTotalXP = profile.totalXP + xpToAdd;
  const newLevel = calculateLevel(newTotalXP);
  const newLongestStreak = Math.max(profile.longestStreak, newStreak);

  await updateDoc(doc(db, "users", userId), {
    totalXP: newTotalXP,
    currentLevel: newLevel,
    currentStreak: newStreak,
    longestStreak: newLongestStreak,
    lastActiveDate: getTodayKey(),
  });
}

export async function updateUserSettings(
  userId: string,
  settings: Partial<UserProfile["settings"]>
): Promise<void> {
  const profile = await getUserProfile(userId);
  if (!profile) return;
  
  await updateDoc(doc(db, "users", userId), {
    settings: {
      ...profile.settings,
      ...settings,
    }
  });
}

/* ─────────────────────────────────────────────
   Habit Operations
   ───────────────────────────────────────────── */

export async function getHabits(userId: string): Promise<Habit[]> {
  const habitsRef = collection(db, "users", userId, "habits");
  const q = query(habitsRef, where("isActive", "==", true));
  const snapshot = await getDocs(q);
  const habits = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Habit);
  return habits.sort((a, b) => a.order - b.order);
}

export async function createHabit(
  userId: string,
  data: HabitFormData,
): Promise<string> {
  const habitsRef = collection(db, "users", userId, "habits");
  const existingHabits = await getHabits(userId);
  const nextOrder = existingHabits.length;

  const habitData = {
    ...data,
    xpReward: DEFAULT_HABIT_XP,
    momentumImpact: DEFAULT_GOOD_MOMENTUM_IMPACT,
    order: nextOrder,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(habitsRef, habitData);
  return docRef.id;
}

export async function deleteHabit(
  userId: string,
  habitId: string,
): Promise<void> {
  await updateDoc(doc(db, "users", userId, "habits", habitId), {
    isActive: false,
    updatedAt: serverTimestamp(),
  });
}

/* ─────────────────────────────────────────────
   Day Operations
   ───────────────────────────────────────────── */

export async function getDayData(
  userId: string,
  dateKey: string,
): Promise<DayData | null> {
  const docRef = doc(db, "users", userId, "days", dateKey);
  const snapshot = await getDoc(docRef);
  return snapshot.exists() ? (snapshot.data() as DayData) : null;
}

export async function saveDayData(
  userId: string,
  dateKey: string,
  data: Partial<DayData>,
): Promise<void> {
  const docRef = doc(db, "users", userId, "days", dateKey);
  const existing = await getDayData(userId, dateKey);

  if (existing) {
    await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
  } else {
    await setDoc(docRef, {
      date: dateKey,
      momentum: 0,
      xpEarned: 0,
      completedHabits: [],
      badHabitOccurrences: {},
      reflection: "",
      updatedAt: serverTimestamp(),
      ...data,
    });
  }
}

export async function getMonthDays(
  userId: string,
  year: number,
  month: number,
): Promise<DayData[]> {
  const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const endDay = new Date(year, month + 1, 0).getDate();
  const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(endDay).padStart(2, "0")}`;

  const daysRef = collection(db, "users", userId, "days");
  const q = query(
    daysRef,
    where("date", ">=", startDate),
    where("date", "<=", endDate),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as DayData);
}

/* ─────────────────────────────────────────────
   Batch: Complete/Uncomplete Habit
   ───────────────────────────────────────────── */

export async function toggleHabitCompletion(
  userId: string,
  dateKey: string,
  habitId: string,
  isCompleting: boolean,
  habit: Habit,
  allHabits: Habit[],
): Promise<{ xpGained: number; newMomentum: number }> {
  const dayData = await getDayData(userId, dateKey);
  const completedHabits = dayData?.completedHabits ?? [];
  const badOccurrences = dayData?.badHabitOccurrences ?? {};

  let newCompleted: string[];
  if (isCompleting) {
    newCompleted = [...completedHabits, habitId];
  } else {
    newCompleted = completedHabits.filter((id) => id !== habitId);
  }

  const goodHabits = allHabits.filter((h) => h.type === "good");
  const completedGoodCount = newCompleted.filter((id) =>
    goodHabits.some((h) => h.id === id),
  ).length;

  const totalBadOccurrences = Object.values(badOccurrences).reduce(
    (sum, count) => sum + count,
    0,
  );

  const { calculateMomentum } = await import("@/constants/momentum");
  const newMomentum = calculateMomentum(
    completedGoodCount,
    goodHabits.length,
    totalBadOccurrences,
  );

  let xpDelta = 0;
  if (isCompleting) {
    xpDelta = habit.xpReward;
    if (completedGoodCount === goodHabits.length && goodHabits.length > 0) {
      const { XP_ALL_HABITS_BONUS } = await import("@/constants/xp");
      xpDelta += XP_ALL_HABITS_BONUS;
    }
  } else {
    xpDelta = -habit.xpReward;
    // If they were at full completion and unchecking this habit broke the combo, revoke the bonus
    if (completedGoodCount === goodHabits.length - 1 && goodHabits.length > 0) {
      const { XP_ALL_HABITS_BONUS } = await import("@/constants/xp");
      xpDelta -= XP_ALL_HABITS_BONUS;
    }
  }

  const totalXpEarned = Math.max(0, (dayData?.xpEarned ?? 0) + xpDelta);

  const batch = writeBatch(db);
  const dayRef = doc(db, "users", userId, "days", dateKey);

  if (dayData) {
    batch.update(dayRef, {
      completedHabits: newCompleted,
      momentum: newMomentum,
      xpEarned: totalXpEarned,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(dayRef, {
      date: dateKey,
      completedHabits: newCompleted,
      badHabitOccurrences: {},
      momentum: newMomentum,
      xpEarned: totalXpEarned,
      reflection: "",
      updatedAt: serverTimestamp(),
    });
  }

  // Ensure we don't drop XP below 0
  const userRef = doc(db, "users", userId);
  const profile = await getUserProfile(userId);
  if (profile) {
    const newTotalXP = Math.max(0, profile.totalXP + xpDelta);
    batch.update(userRef, {
      totalXP: newTotalXP,
      currentLevel: calculateLevel(newTotalXP),
      lastActiveDate: dateKey,
    });
  }

  await batch.commit();

  return { xpGained: xpDelta, newMomentum };
}

export async function recordBadHabit(
  userId: string,
  dateKey: string,
  habitId: string,
  allHabits: Habit[],
): Promise<number> {
  const dayData = await getDayData(userId, dateKey);
  const badOccurrences = { ...(dayData?.badHabitOccurrences ?? {}) };
  badOccurrences[habitId] = (badOccurrences[habitId] ?? 0) + 1;

  const completedHabits = dayData?.completedHabits ?? [];
  const goodHabits = allHabits.filter((h) => h.type === "good");
  const completedGoodCount = completedHabits.filter((id) =>
    goodHabits.some((h) => h.id === id),
  ).length;
  const totalBadOccurrences = Object.values(badOccurrences).reduce(
    (sum, count) => sum + count,
    0,
  );

  const { calculateMomentum } = await import("@/constants/momentum");
  const newMomentum = calculateMomentum(
    completedGoodCount,
    goodHabits.length,
    totalBadOccurrences,
  );

  await saveDayData(userId, dateKey, {
    badHabitOccurrences: badOccurrences,
    momentum: newMomentum,
  });

  return newMomentum;
}

export async function saveReflection(
  userId: string,
  dateKey: string,
  reflection: string,
): Promise<void> {
  await saveDayData(userId, dateKey, { reflection });

  if (reflection.trim().length > 0) {
    const { XP_REFLECTION } = await import("@/constants/xp");
    const profile = await getUserProfile(userId);
    if (profile) {
      const newTotalXP = profile.totalXP + XP_REFLECTION;
      await updateDoc(doc(db, "users", userId), {
        totalXP: newTotalXP,
        currentLevel: calculateLevel(newTotalXP),
      });
    }
  }
}
