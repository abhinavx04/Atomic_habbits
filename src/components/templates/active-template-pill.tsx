"use client";

import { motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

interface ActiveTemplatePillProps {
  icon: string;
  name: string;
  onDeactivate?: () => void;
  className?: string;
}

export function ActiveTemplatePill({
  icon,
  name,
  onDeactivate,
  className,
}: ActiveTemplatePillProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-text-primary transition-colors",
        className
      )}
    >
      <DynamicIcon name={icon} className="h-3.5 w-3.5 text-text-secondary" />
      <span className="truncate max-w-[120px]">{name}</span>
      {onDeactivate ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDeactivate();
          }}
          className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full text-text-tertiary hover:bg-surface-hover hover:text-text-primary transition-colors"
          aria-label={`Deactivate ${name}`}
        >
          <X className="h-3 w-3" />
        </button>
      ) : null}
    </motion.div>
  );
}
