import React from "react";
import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface DynamicIconProps extends React.ComponentProps<"svg"> {
  name: string;
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const Icon = (LucideIcons as unknown as Record<string, LucideIcon>)[name] || LucideIcons.Circle;

  return <Icon {...props} />;
}
