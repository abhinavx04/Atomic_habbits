"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { SPRING_GENTLE } from "@/animations/springs";
import { Button } from "@/components/ui/button";
import type { Template, ApplyMode, ApplyScope } from "@/types/template";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

interface ApplyTemplateDialogProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
  onApply: (mode: ApplyMode, scope: ApplyScope) => void;
  isLoading?: boolean;
}

const SCOPE_OPTIONS: { value: ApplyScope; label: string; description: string }[] = [
  { value: "today", label: "Apply Today", description: "Inject habits into today's calendar only" },
  { value: "future", label: "Apply to Future Days", description: "All future days will use this template" },
  { value: "both", label: "Today + Future", description: "Start now and continue automatically" },
];

const MODE_OPTIONS: { value: ApplyMode; label: string; description: string }[] = [
  { value: "merge", label: "Merge with Existing", description: "Keep current habits, add new ones, remove duplicates" },
  { value: "replace", label: "Replace Existing", description: "Replace current habits with this template" },
];

export function ApplyTemplateDialog({
  template,
  isOpen,
  onClose,
  onApply,
  isLoading,
}: ApplyTemplateDialogProps) {
  const [scope, setScope] = useState<ApplyScope>("both");
  const [mode, setMode] = useState<ApplyMode>("merge");

  if (!template) return null;

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Apply ${template.name}`}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: "spring", ...SPRING_GENTLE }}
            className="relative z-10 w-full max-w-md rounded-t-[var(--radius-xl)] sm:rounded-[var(--radius-xl)] bg-surface-elevated border border-border p-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-surface text-text-primary">
                <DynamicIcon name={template.icon} className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-text-primary">
                  Activate {template.name}
                </h2>
                <p className="text-[12px] text-text-tertiary">
                  Configure how this system applies to your calendar
                </p>
              </div>
            </div>

            {/* Scope selector */}
            <div className="mb-5">
              <p className="text-[12px] font-semibold text-text-tertiary uppercase tracking-wider mb-2.5">
                When to apply
              </p>
              <div className="flex flex-col gap-2">
                {SCOPE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setScope(option.value)}
                    className={cn(
                      "flex flex-col gap-0.5 rounded-[var(--radius-md)] border px-4 py-3 text-left transition-all",
                      scope === option.value
                        ? "border-accent/30 bg-accent/[0.04]"
                        : "border-border bg-surface hover:bg-surface-hover"
                    )}
                  >
                    <span
                      className={cn(
                        "text-[13px] font-semibold",
                        scope === option.value
                          ? "text-accent"
                          : "text-text-primary"
                      )}
                    >
                      {option.label}
                    </span>
                    <span className="text-[11px] text-text-tertiary">
                      {option.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode selector */}
            <div className="mb-6">
              <p className="text-[12px] font-semibold text-text-tertiary uppercase tracking-wider mb-2.5">
                Conflict handling
              </p>
              <div className="flex gap-2">
                {MODE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setMode(option.value)}
                    className={cn(
                      "flex-1 flex flex-col gap-0.5 rounded-[var(--radius-md)] border px-3 py-2.5 text-left transition-all",
                      mode === option.value
                        ? "border-accent/30 bg-accent/[0.04]"
                        : "border-border bg-surface hover:bg-surface-hover"
                    )}
                  >
                    <span
                      className={cn(
                        "text-[12px] font-semibold",
                        mode === option.value
                          ? "text-accent"
                          : "text-text-primary"
                      )}
                    >
                      {option.label}
                    </span>
                    <span className="text-[11px] text-text-tertiary leading-tight">
                      {option.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="flex-1 font-bold"
                isLoading={isLoading}
                onClick={() => onApply(mode, scope)}
              >
                Activate System
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
