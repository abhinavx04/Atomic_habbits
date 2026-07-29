import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";
import type {
  Template,
  ActiveTemplateState,
  TemplateFormData,
  TemplateHabit,
} from "@/types/template";
import { SYSTEM_TEMPLATES } from "@/constants/templates";
import { DEFAULT_HABIT_XP, DEFAULT_GOOD_MOMENTUM_IMPACT } from "@/constants/xp";

/* ─────────────────────────────────────────────
   Get All Templates (System + Custom)
   ───────────────────────────────────────────── */

export function getSystemTemplates(): Template[] {
  return SYSTEM_TEMPLATES.map((t) => ({
    ...t,
    createdAt: null,
    updatedAt: null,
  }));
}

export async function getCustomTemplates(
  userId: string
): Promise<Template[]> {
  const ref = collection(db, "users", userId, "customTemplates");
  const snapshot = await getDocs(ref);
  return snapshot.docs.map(
    (d) => ({ id: d.id, ...d.data() }) as Template
  );
}

export async function getAllTemplates(
  userId: string
): Promise<Template[]> {
  const system = getSystemTemplates();
  const custom = await getCustomTemplates(userId);
  return [...system, ...custom];
}

/* ─────────────────────────────────────────────
   Custom Template CRUD
   ───────────────────────────────────────────── */

export async function createCustomTemplate(
  userId: string,
  data: TemplateFormData
): Promise<string> {
  const ref = collection(db, "users", userId, "customTemplates");
  const id = `custom-${Date.now()}`;
  const docRef = doc(ref, id);

  const habits: TemplateHabit[] = data.habits.map((h, i) => ({
    ...h,
    id: `${id}-habit-${i}`,
  }));

  const totalMinutes = habits.reduce(
    (sum, h) => sum + h.estimatedMinutes,
    0
  );

  const template: Omit<Template, "id"> = {
    name: data.name,
    slug: data.name.toLowerCase().replace(/\s+/g, "-"),
    description: data.description,
    icon: data.icon,
    color: data.color,
    category: data.category,
    isSystem: false,
    creatorId: userId,
    isArchived: false,
    isFavorite: false,
    estimatedTotalMinutes: totalMinutes,
    habits,
    stats: { activeUsersCount: 0, rating: 0 },
    createdAt: serverTimestamp() as never,
    updatedAt: serverTimestamp() as never,
  };

  await setDoc(docRef, template);
  return id;
}

export async function deleteCustomTemplate(
  userId: string,
  templateId: string
): Promise<void> {
  await deleteDoc(
    doc(db, "users", userId, "customTemplates", templateId)
  );
}

export async function duplicateTemplate(
  userId: string,
  template: Template
): Promise<string> {
  return createCustomTemplate(userId, {
    name: `${template.name} (Copy)`,
    description: template.description,
    icon: template.icon,
    color: template.color,
    category: "custom",
    habits: template.habits.map(({ id: _id, ...rest }) => rest),
  });
}

/* ─────────────────────────────────────────────
   Active Template Management
   ───────────────────────────────────────────── */

export async function getActiveTemplates(
  userId: string
): Promise<ActiveTemplateState[]> {
  const ref = collection(db, "users", userId, "activeTemplates");
  const snapshot = await getDocs(ref);
  return snapshot.docs.map(
    (d) => ({ templateId: d.id, ...d.data() }) as ActiveTemplateState
  );
}

export async function activateTemplate(
  userId: string,
  template: Template,
  mode: "merge" | "replace" = "merge",
  scope: "today" | "future" | "both" = "both"
): Promise<void> {
  const { writeBatch, collection, getDocs, doc, serverTimestamp, query, where } = await import("firebase/firestore");
  const { db } = await import("./config");
  const batch = writeBatch(db);

  // 1. Record the active template state
  const stateRef = doc(db, "users", userId, "activeTemplates", template.id);
  batch.set(stateRef, {
    templateName: template.name,
    templateIcon: template.icon,
    templateColor: template.color,
    activatedAt: serverTimestamp() as never,
    personalHabits: [],
    applyToFuture: scope !== "today",
  });

  // 2. Fetch existing active habits if replacing
  const habitsRef = collection(db, "users", userId, "habits");
  let nextOrder = 0;

  if (mode === "replace") {
    const q = query(habitsRef, where("isActive", "==", true));
    const snapshot = await getDocs(q);
    snapshot.forEach((d) => {
      batch.update(d.ref, { isActive: false, updatedAt: serverTimestamp() });
    });
  } else {
    // Merge mode: find next order
    const q = query(habitsRef, where("isActive", "==", true));
    const snapshot = await getDocs(q);
    nextOrder = snapshot.size;
  }

  // 3. Inject new habits from template
  template.habits.forEach((habit, i) => {
    const newHabitRef = doc(collection(db, "users", userId, "habits"));
    batch.set(newHabitRef, {
      title: habit.title,
      identity: habit.identity || "",
      reward: habit.reward || "",
      cue: habit.cue || "",
      minimumVersion: habit.minimumVersion || "",
      type: habit.type,
      xpReward: habit.xpReward,
      momentumImpact: habit.momentumImpact,
      order: nextOrder + i,
      isActive: true,
      sourceTemplateId: template.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  await batch.commit();
}

export async function deactivateTemplate(
  userId: string,
  templateId: string
): Promise<void> {
  const { writeBatch, collection, getDocs, doc, query, where } = await import("firebase/firestore");
  const { db } = await import("./config");
  const batch = writeBatch(db);

  // 1. Remove active template record
  const stateRef = doc(db, "users", userId, "activeTemplates", templateId);
  batch.delete(stateRef);

  // 2. Remove all habits injected by this template
  const habitsRef = collection(db, "users", userId, "habits");
  const q = query(habitsRef, where("sourceTemplateId", "==", templateId));
  const snapshot = await getDocs(q);
  
  snapshot.forEach((d) => {
    batch.delete(d.ref);
  });

  await batch.commit();
}

export async function isTemplateActive(
  userId: string,
  templateId: string
): Promise<boolean> {
  const docRef = doc(
    db,
    "users",
    userId,
    "activeTemplates",
    templateId
  );
  const snapshot = await getDoc(docRef);
  return snapshot.exists();
}

/* ─────────────────────────────────────────────
   Favorite Management
   ───────────────────────────────────────────── */

export async function toggleFavorite(
  userId: string,
  templateId: string,
  isFavorite: boolean
): Promise<void> {
  // For custom templates stored in Firestore
  const docRef = doc(
    db,
    "users",
    userId,
    "customTemplates",
    templateId
  );
  const snapshot = await getDoc(docRef);
  if (snapshot.exists()) {
    await updateDoc(docRef, { isFavorite });
  }
  // For system templates, persist favorites in user preferences
  // (future: store in users/{userId}/templatePreferences/{templateId})
}

/* ─────────────────────────────────────────────
   Template Injection — Generate habits for a day
   ───────────────────────────────────────────── */

export function mergeTemplateHabits(
  activeTemplates: ActiveTemplateState[],
  allTemplates: Template[]
): TemplateHabit[] {
  const seen = new Map<string, TemplateHabit>();

  for (const active of activeTemplates) {
    const template = allTemplates.find(
      (t) => t.id === active.templateId
    );
    if (!template) continue;

    for (const habit of template.habits) {
      const key = habit.title.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.set(key, habit);
      }
    }

    // Append personal habits from the active state
    for (const personal of active.personalHabits) {
      const key = personal.title.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.set(key, personal);
      }
    }
  }

  // Sort: core first, then exclusive, then personal
  const layerOrder: Record<string, number> = {
    core: 0,
    exclusive: 1,
    personal: 2,
  };

  return Array.from(seen.values()).sort(
    (a, b) =>
      (layerOrder[a.layer] ?? 2) - (layerOrder[b.layer] ?? 2) ||
      a.order - b.order
  );
}
