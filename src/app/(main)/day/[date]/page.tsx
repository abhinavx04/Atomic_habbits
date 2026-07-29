"use client";

import { useState, useCallback, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Plus } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { useHabits } from "@/hooks/use-habits";
import { useDayData } from "@/hooks/use-day-data";
import { Speedometer } from "@/components/speedometer/speedometer";
import { HabitCard } from "@/components/habits/habit-card";
import { BadHabitCard } from "@/components/habits/bad-habit-card";
import { ReflectionInput } from "@/components/reflection/reflection-input";

import { AddHabitSheet } from "@/components/habits/add-habit-sheet";
import {
  toggleHabitCompletion,
  recordBadHabit,
  saveReflection,
  createHabit,
} from "@/lib/firebase/firestore";
import { formatDayHeader, isToday, isFuture } from "@/lib/date";
import { staggerContainer, staggerItem, slideUp } from "@/animations/variants";
import { LoadingScreen } from "@/components/ui/loading";
import type { HabitSchemaData } from "@/validations/habit-schema";
import type { HabitFormData } from "@/types";

interface DayPageProps {
  params: Promise<{ date: string }>;
}

export default function DayPage({ params }: DayPageProps) {
  const { date } = use(params);
  const router = useRouter();
  const { user, refreshProfile } = useAuth();
  const {
    goodHabits,
    badHabits,
    habits,
    isLoading: habitsLoading,
    refetch: refetchHabits,
  } = useHabits();
  const { dayData, isLoading: dayLoading } = useDayData(date);

  const [momentum, setMomentum] = useState(0);
  const [completedHabits, setCompletedHabits] = useState<string[]>([]);
  const [badOccurrences, setBadOccurrences] = useState<
    Record<string, number>
  >({});
  const [xpAnimations, setXpAnimations] = useState<Record<string, number>>(
    {},
  );
  const [isAddOpen, setIsAddOpen] = useState(false);

  const isDayFuture = isFuture(date);
  const isDayToday = isToday(date);

  // Sync state from Firestore when dayData loads
  useEffect(() => {
    if (dayData) {
      setMomentum(dayData.momentum);
      setCompletedHabits(dayData.completedHabits);
      setBadOccurrences(dayData.badHabitOccurrences);
    }
  }, [dayData]);

  const handleToggleHabit = useCallback(
    async (habitId: string) => {
      if (!user || isDayFuture) return;

      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;

      const isCompleting = !completedHabits.includes(habitId);

      // Optimistic update
      setCompletedHabits((prev) =>
        isCompleting
          ? [...prev, habitId]
          : prev.filter((id) => id !== habitId),
      );

      try {
        const result = await toggleHabitCompletion(
          user.uid,
          date,
          habitId,
          isCompleting,
          habit,
          habits,
        );

        setMomentum(result.newMomentum);

        if (result.xpGained > 0) {
          setXpAnimations((prev) => ({
            ...prev,
            [habitId]: result.xpGained,
          }));
          setTimeout(() => {
            setXpAnimations((prev) => {
              const next = { ...prev };
              delete next[habitId];
              return next;
            });
          }, 1500);
        }

        await refreshProfile();
      } catch (error) {
        console.error("Failed to toggle habit:", error);
        setCompletedHabits((prev) =>
          isCompleting
            ? prev.filter((id) => id !== habitId)
            : [...prev, habitId],
        );
      }
    },
    [user, isDayFuture, completedHabits, habits, date, refreshProfile],
  );

  const handleRecordBad = useCallback(
    async (habitId: string) => {
      if (!user || isDayFuture) return;

      setBadOccurrences((prev) => ({
        ...prev,
        [habitId]: (prev[habitId] ?? 0) + 1,
      }));

      try {
        const newMomentum = await recordBadHabit(
          user.uid,
          date,
          habitId,
          habits,
        );
        setMomentum(newMomentum);
      } catch (error) {
        console.error("Failed to record bad habit:", error);
        setBadOccurrences((prev) => ({
          ...prev,
          [habitId]: Math.max((prev[habitId] ?? 1) - 1, 0),
        }));
      }
    },
    [user, isDayFuture, date, habits],
  );

  const handleSaveReflection = useCallback(
    async (value: string) => {
      if (!user) return;
      try {
        await saveReflection(user.uid, date, value);
        await refreshProfile();
      } catch (error) {
        console.error("Failed to save reflection:", error);
      }
    },
    [user, date, refreshProfile],
  );

  const handleAddHabit = useCallback(
    async (data: HabitSchemaData) => {
      if (!user) return;
      const formData: HabitFormData = {
        title: data.title,
        identity: data.identity,
        reward: data.reward ?? "",
        cue: data.cue ?? "",
        minimumVersion: data.minimumVersion ?? "",
        type: data.type,
      };
      await createHabit(user.uid, formData);
      await refetchHabits();
    },
    [user, refetchHabits],
  );

  const handleDeleteHabit = useCallback(
    async (habitId: string) => {
      if (!user) return;
      try {
        const { deleteHabit } = await import("@/lib/firebase/firestore");
        await deleteHabit(user.uid, habitId);
        await refetchHabits();
      } catch (error) {
        console.error("Failed to delete habit:", error);
      }
    },
    [user, refetchHabits]
  );

  if (habitsLoading || dayLoading) {
    return <LoadingScreen />;
  }

  return (
    <motion.div
      variants={slideUp}
      initial="initial"
      animate="animate"
      className="mx-auto max-w-md px-4 pb-24 pt-4"
    >
      {/* Back + Date Header */}
      <div className="mb-8 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-text-primary">
              {isDayToday ? "Today" : formatDayHeader(date)}
            </h1>
            {isDayToday ? (
              <p className="text-[13px] text-text-tertiary">
                {formatDayHeader(date)}
              </p>
            ) : null}
          </div>
        </div>
        {isDayToday ? (
          <button 
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 rounded-full bg-accent text-bg px-4 py-2 text-sm font-bold shadow-md shadow-accent/20 hover:scale-105 transition-transform"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Habit</span>
            <span className="sm:hidden">Add</span>
          </button>
        ) : null}
      </div>

      {/* Speedometer */}
      <div className="mb-10 flex justify-center">
        <Speedometer momentum={momentum} />
      </div>

      {/* Good Habits */}
      {goodHabits.length > 0 ? (
        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="mb-8"
        >
          <h2 className="mb-3 text-[13px] font-medium uppercase tracking-wider text-text-tertiary">
            Habits
          </h2>
          <div className="flex flex-col gap-2">
            {goodHabits.map((habit) => (
              <motion.div key={habit.id} variants={staggerItem}>
                <HabitCard
                  habit={habit}
                  isCompleted={completedHabits.includes(habit.id)}
                  onToggle={() => handleToggleHabit(habit.id)}
                  onDelete={() => handleDeleteHabit(habit.id)}
                  xpGained={xpAnimations[habit.id]}
                />
              </motion.div>
            ))}
          </div>
        </motion.section>
      ) : null}

      {/* Bad Habits */}
      {badHabits.length > 0 ? (
        <section className="mb-8">
          <h2 className="mb-3 text-[13px] font-medium uppercase tracking-wider text-text-tertiary">
            Tracking
          </h2>
          <div className="flex flex-col gap-2">
            {badHabits.map((habit) => (
              <BadHabitCard
                key={habit.id}
                habit={habit}
                occurrences={badOccurrences[habit.id] ?? 0}
                onRecord={() => handleRecordBad(habit.id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Empty state */}
      {habits.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-text-secondary">No habits yet</p>
          <p className="text-[13px] text-text-tertiary">
            Tap the + button to add your first habit
          </p>
        </div>
      ) : null}

      {/* Reflection */}
      <section className="mb-8">
        <ReflectionInput
          initialValue={dayData?.reflection ?? ""}
          onSave={handleSaveReflection}
        />
      </section>



      {/* Add Habit Sheet */}
      <AddHabitSheet
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddHabit}
      />
    </motion.div>
  );
}
