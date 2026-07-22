"use client";

import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { SPRING_SNAPPY } from "@/animations/springs";

interface FloatingAddButtonProps {
  onClick: () => void;
}

export function FloatingAddButton({ onClick }: FloatingAddButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", ...SPRING_SNAPPY }}
      onClick={onClick}
      className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-bg shadow-lg shadow-accent/20"
      aria-label="Add new habit"
    >
      <Plus className="h-6 w-6" aria-hidden="true" />
    </motion.button>
  );
}
