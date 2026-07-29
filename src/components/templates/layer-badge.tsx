"use client";

import { cn } from "@/lib/utils";
import type { HabitLayer } from "@/types/template";

const LAYER_CONFIG: Record<
  HabitLayer,
  { label: string; bg: string; text: string; dot: string }
> = {
  core: {
    label: "Core",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    dot: "bg-emerald-400",
  },
  exclusive: {
    label: "Exclusive",
    bg: "bg-violet-500/10",
    text: "text-violet-400",
    dot: "bg-violet-400",
  },
  personal: {
    label: "Personal",
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    dot: "bg-sky-400",
  },
};

interface LayerBadgeProps {
  layer: HabitLayer;
  className?: string;
}

export function LayerBadge({ layer, className }: LayerBadgeProps) {
  const config = LAYER_CONFIG[layer];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase",
        config.bg,
        config.text,
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", config.dot)}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
}
