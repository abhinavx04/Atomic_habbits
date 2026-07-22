"use client";

import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING_SNAPPY } from "@/animations/springs";

interface HabitCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function HabitCheckbox({
  checked,
  onToggle,
  disabled = false,
}: HabitCheckboxProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      transition={{ type: "spring", ...SPRING_SNAPPY }}
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 transition-colors",
        "focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2",
        checked
          ? "border-accent bg-accent"
          : "border-border hover:border-text-tertiary",
        disabled && "opacity-50 cursor-default",
      )}
      role="checkbox"
      aria-checked={checked}
      aria-label={checked ? "Mark as incomplete" : "Mark as complete"}
    >
      <AnimatePresence>
        {checked ? (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", ...SPRING_SNAPPY }}
          >
            <Check className="h-4 w-4 text-bg" strokeWidth={3} aria-hidden="true" />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
}
