"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trash2 } from "lucide-react";
import { HabitCheckbox } from "./habit-checkbox";
import { cn } from "@/lib/utils";
import type { Habit } from "@/types";
import { SPRING_SNAPPY } from "@/animations/springs";

import { useAuth } from "@/providers/auth-provider";

interface HabitCardProps {
  habit: Habit;
  isCompleted: boolean;
  onToggle: () => void;
  onDelete?: () => void;
  xpGained?: number;
}

export function HabitCard({
  habit,
  isCompleted,
  onToggle,
  onDelete,
  xpGained,
}: HabitCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { profile } = useAuth();
  const isHardcore = profile?.settings?.hardcoreMode ?? true;

  const handleToggleClick = () => {
    if (!isCompleted) {
      if (isHardcore) {
        // Trigger hardcore mode confirmation when trying to complete
        setShowConfirm(true);
      } else {
        // Instant completion if hardcore mode is off
        onToggle();
      }
    } else {
      // Unchecking instantly revokes completion and XP
      onToggle();
    }
  };

  const confirmCompletion = () => {
    setShowConfirm(false);
    onToggle();
  };

  const cancelCompletion = () => {
    setShowConfirm(false);
  };

  return (
    <div className="relative">
      <motion.div
        layout
        whileTap={showConfirm ? {} : { scale: 0.98 }}
        transition={{ type: "spring", ...SPRING_SNAPPY }}
        className={cn(
          "group relative flex items-center gap-4 rounded-[var(--radius-lg)] border p-4 transition-colors",
          isCompleted
            ? "border-accent/20 bg-accent/[0.04]"
            : "border-border bg-surface hover:bg-surface-hover",
        )}
      >
        <HabitCheckbox checked={isCompleted} onToggle={handleToggleClick} />

        <div className="flex-1 min-w-0">
          <p
            className={cn(
              "text-[15px] font-medium transition-colors",
              isCompleted ? "text-accent" : "text-text-primary",
            )}
          >
            {habit.title}
          </p>
          {habit.minimumVersion ? (
            <p className="mt-0.5 text-[13px] text-text-tertiary truncate">
              Min: {habit.minimumVersion}
            </p>
          ) : null}
        </div>

        {/* XP float animation */}
        <AnimatePresence>
          {xpGained && xpGained > 0 && !showConfirm ? (
            <motion.span
              key="xp"
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: -30 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute right-4 top-1 text-[11px] font-bold text-accent-glow"
            >
              +{xpGained} XP
            </motion.span>
          ) : null}
        </AnimatePresence>

        {/* Delete Button */}
        {onDelete && !isCompleted ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-tertiary sm:opacity-0 sm:group-hover:opacity-100 opacity-100 hover:bg-danger-dim hover:text-danger transition-all focus:opacity-100"
            aria-label={`Delete ${habit.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : null}
      </motion.div>

      {/* Accountability Modal overlay */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", ...SPRING_SNAPPY }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center p-3 bg-surface/95 backdrop-blur-sm border-2 border-accent rounded-[var(--radius-lg)] overflow-hidden shadow-lg"
          >
            <p className="text-[13px] font-bold text-text-primary text-center mb-2 leading-tight">
              Lying to yourself is a bad habit. Are you sure you completed this task?
            </p>
            <div className="flex items-center gap-3 w-full">
              <button 
                onClick={confirmCompletion}
                className="flex-1 bg-accent text-bg font-bold py-1.5 rounded-[var(--radius-md)] text-sm transition-colors hover:bg-accent-glow"
              >
                YES
              </button>
              <button 
                onClick={cancelCompletion}
                className="flex-1 bg-bg border border-border text-text-secondary font-bold py-1.5 rounded-[var(--radius-md)] text-sm transition-colors hover:text-text-primary hover:border-text-tertiary"
              >
                NO
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
