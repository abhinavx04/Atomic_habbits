"use client";

import { motion } from "motion/react";
import { Clock, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING_SNAPPY } from "@/animations/springs";
import type { Template } from "@/types/template";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

interface TemplateCardProps {
  template: Template;
  isActive: boolean;
  onSelect: () => void;
  onToggleActive: () => void;
}

export function TemplateCard({
  template,
  isActive,
  onSelect,
  onToggleActive,
}: TemplateCardProps) {
  const totalHabits = template.habits.length;
  const hours = Math.floor(template.estimatedTotalMinutes / 60);
  const minutes = template.estimatedTotalMinutes % 60;
  const timeLabel =
    hours > 0 ? `${hours}h ${minutes > 0 ? `${minutes}m` : ""}` : `${minutes}m`;

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", ...SPRING_SNAPPY }}
      className={cn(
        "group relative flex flex-col justify-between h-[160px] rounded-[var(--radius-xl)] border p-5 cursor-pointer transition-colors",
        isActive
          ? "border-accent/30 bg-accent/[0.02]"
          : "border-border bg-surface hover:bg-surface-hover hover:border-border"
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-surface text-text-primary border border-border">
            <DynamicIcon name={template.icon} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-text-primary truncate">
              {template.name}
            </h3>
            <p className="text-[13px] text-text-tertiary mt-0.5 truncate">
              {template.description}
            </p>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation();
            onToggleActive();
          }}
          className={cn(
            "shrink-0 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors",
            isActive
              ? "bg-surface border border-border text-text-secondary hover:text-text-primary"
              : "bg-accent text-bg hover:opacity-90"
          )}
          aria-label={isActive ? `Deactivate ${template.name}` : `Activate ${template.name}`}
        >
          {isActive ? "Active" : "Activate"}
        </motion.button>
      </div>

      <div className="flex items-center gap-4 mt-auto">
        <div className="flex items-center gap-1.5 text-[12px] text-text-tertiary font-medium">
          <DynamicIcon name="Target" className="h-3.5 w-3.5" />
          <span>{totalHabits} habits</span>
        </div>
        <div className="flex items-center gap-1.5 text-[12px] text-text-tertiary font-medium">
          <Clock className="h-3.5 w-3.5" />
          <span>{timeLabel} / day</span>
        </div>
        {template.stats.activeUsersCount > 0 ? (
          <div className="flex items-center gap-1.5 text-[12px] text-text-tertiary font-medium ml-auto">
            <Users className="h-3.5 w-3.5" />
            <span>{template.stats.activeUsersCount.toLocaleString()}</span>
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
