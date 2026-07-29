"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Trash2, ListPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING_GENTLE, SPRING_SNAPPY } from "@/animations/springs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TemplateFormData } from "@/types/template";
import { DEFAULT_HABIT_XP, DEFAULT_GOOD_MOMENTUM_IMPACT } from "@/constants/xp";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

interface CreateTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TemplateFormData) => Promise<void>;
}

export function CreateTemplateModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateTemplateModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [habits, setHabits] = useState<{ title: string; icon: string }[]>([]);
  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const addHabit = () => {
    if (!newHabitTitle.trim()) return;
    setHabits((prev) => [...prev, { title: newHabitTitle.trim(), icon: "Circle" }]);
    setNewHabitTitle("");
  };

  const removeHabit = (index: number) => {
    setHabits((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!name.trim() || habits.length === 0) return;
    setIsSubmitting(true);
    try {
      const formData: TemplateFormData = {
        name: name.trim(),
        description: description.trim() || `My custom ${name.trim()} system`,
        icon: "ListPlus", // Default icon for custom templates
        color: "hsl(160, 84%, 39%)", // Accent Emerald
        category: "custom",
        habits: habits.map((h, i) => ({
          title: h.title,
          identity: "",
          reward: "",
          cue: "",
          minimumVersion: "",
          type: "good" as const,
          layer: "exclusive" as const,
          estimatedMinutes: 15,
          xpReward: DEFAULT_HABIT_XP,
          momentumImpact: DEFAULT_GOOD_MOMENTUM_IMPACT,
          icon: h.icon,
          color: "",
          isOptional: false,
          order: i,
        })),
      };
      await onSubmit(formData);
      // Reset state
      setName("");
      setDescription("");
      setHabits([]);
      setStep(1);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Create custom template"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", ...SPRING_GENTLE }}
            className="relative z-10 w-full max-w-md rounded-t-[var(--radius-xl)] sm:rounded-[var(--radius-xl)] bg-surface-elevated border border-border p-6 max-h-[85vh] overflow-y-auto"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-lg font-bold text-text-primary mb-1">
              Create Template
            </h2>
            <p className="text-[13px] text-text-tertiary mb-6">
              Build your own lifestyle system in under a minute.
            </p>

            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col gap-5"
                >
                  <Input
                    label="Template Name"
                    placeholder="e.g., My Focus Stack"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />

                  <Input
                    label="Description (optional)"
                    placeholder="A short sentence about this system"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />

                  <Button
                    variant="primary"
                    onClick={() => setStep(2)}
                    disabled={!name.trim()}
                    className="mt-2 font-bold"
                  >
                    Next — Add Habits
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex flex-col gap-4"
                >
                  {/* Preview header */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-surface text-text-primary">
                      <ListPlus className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[15px] font-semibold text-text-primary">
                        {name}
                      </p>
                      <p className="text-[11px] text-text-tertiary">
                        {habits.length} habits added
                      </p>
                    </div>
                  </div>

                  {/* Habits list */}
                  <div className="flex flex-col gap-1.5 max-h-[200px] overflow-y-auto">
                    <AnimatePresence>
                      {habits.map((habit, idx) => (
                        <motion.div
                          key={`${habit.title}-${idx}`}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ type: "spring", ...SPRING_SNAPPY }}
                          className="flex items-center gap-3 rounded-[var(--radius-md)] bg-surface border border-border/50 px-3 py-2.5"
                        >
                          <DynamicIcon name={habit.icon} className="h-4 w-4 text-text-secondary" />
                          <span className="flex-1 text-[13px] font-medium text-text-primary truncate">
                            {habit.title}
                          </span>
                          <button
                            onClick={() => removeHabit(idx)}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-text-tertiary hover:text-danger hover:bg-danger-dim transition-colors"
                            aria-label={`Remove ${habit.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Add habit input */}
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a habit..."
                      value={newHabitTitle}
                      onChange={(e) => setNewHabitTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addHabit();
                        }
                      }}
                    />
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={addHabit}
                      disabled={!newHabitTitle.trim()}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 mt-2">
                    <Button
                      variant="ghost"
                      className="flex-1"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </Button>
                    <Button
                      variant="primary"
                      className="flex-1 font-bold"
                      disabled={habits.length === 0}
                      isLoading={isSubmitting}
                      onClick={handleSubmit}
                    >
                      Create System
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
