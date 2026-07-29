"use client";

import { motion, AnimatePresence } from "motion/react";
import { X, Clock, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING_GENTLE } from "@/animations/springs";
import { LayerBadge } from "./layer-badge";
import { Button } from "@/components/ui/button";
import type { Template, HabitLayer } from "@/types/template";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

interface TemplateDetailModalProps {
  template: Template | null;
  isOpen: boolean;
  isActive: boolean;
  onClose: () => void;
  onToggleActive: () => void;
  onDuplicate: () => void;
}

export function TemplateDetailModal({
  template,
  isOpen,
  isActive,
  onClose,
  onToggleActive,
  onDuplicate,
}: TemplateDetailModalProps) {
  if (!template) return null;

  const groupedHabits = template.habits.reduce(
    (acc, habit) => {
      if (!acc[habit.layer]) acc[habit.layer] = [];
      acc[habit.layer].push(habit);
      return acc;
    },
    {} as Record<HabitLayer, typeof template.habits>
  );

  const layerOrder: HabitLayer[] = ["core", "exclusive", "personal"];

  const hours = Math.floor(template.estimatedTotalMinutes / 60);
  const minutes = template.estimatedTotalMinutes % 60;
  const timeLabel =
    hours > 0 ? `${hours}h ${minutes > 0 ? `${minutes}m` : ""}` : `${minutes}m`;

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Content */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${template.name} template details`}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: "spring", ...SPRING_GENTLE }}
            className="relative z-10 w-full max-w-lg rounded-t-[var(--radius-xl)] sm:rounded-[var(--radius-xl)] bg-surface-elevated border border-border max-h-[90vh] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="relative px-6 pt-6 pb-4 border-b border-border/50">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface text-text-primary">
                  <DynamicIcon name={template.icon} className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">
                    {template.name}
                  </h2>
                  <p className="text-[13px] text-text-secondary mt-0.5">
                    {template.description}
                  </p>
                </div>
              </div>

              {/* Meta row */}
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-1.5 text-[12px] text-text-tertiary">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{timeLabel} / day</span>
                </div>
                <div className="flex items-center gap-1.5 text-[12px] text-text-tertiary">
                  <span>{template.habits.length} habits</span>
                </div>
                {template.stats.rating > 0 ? (
                  <div className="flex items-center gap-1 text-[12px] text-text-tertiary ml-auto">
                    <Star className="h-3 w-3 fill-accent text-accent" />
                    <span>{template.stats.rating}</span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Habits list */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {layerOrder.map((layer) => {
                const habits = groupedHabits[layer];
                if (!habits || habits.length === 0) return null;

                return (
                  <div key={layer} className="mb-5">
                    <div className="flex items-center gap-2 mb-2.5">
                      <LayerBadge layer={layer} />
                      <span className="text-[11px] text-text-tertiary">
                        {habits.length} habits
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {habits.map((habit) => (
                        <div
                          key={habit.id}
                          className="flex items-center gap-3 rounded-[var(--radius-md)] bg-surface px-3 py-2.5 border border-border/50"
                        >
                          <div className="text-text-secondary shrink-0">
                            <DynamicIcon name={habit.icon} className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-text-primary truncate">
                              {habit.title}
                            </p>
                            {habit.minimumVersion ? (
                              <p className="text-[11px] text-text-tertiary truncate">
                                Min: {habit.minimumVersion}
                              </p>
                            ) : null}
                          </div>
                          <span className="text-[11px] text-text-tertiary shrink-0">
                            {habit.estimatedMinutes}m
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action bar */}
            <div className="px-6 py-4 border-t border-border/50 flex gap-3">
              <Button
                variant="secondary"
                size="md"
                className="flex-1"
                onClick={onDuplicate}
              >
                Duplicate
              </Button>
              <Button
                variant={isActive ? "ghost" : "primary"}
                size="md"
                data-onboarding-target={!isActive ? "activate-btn" : undefined}
                className={cn(
                  "flex-1 font-bold",
                  !isActive && "shadow-md"
                )}
                onClick={onToggleActive}
              >
                {isActive ? "Deactivate" : "Activate System"}
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
