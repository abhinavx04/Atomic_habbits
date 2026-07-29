"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING_GENTLE } from "@/animations/springs";
import { Button } from "@/components/ui/button";

interface CommitmentContractModalProps {
  isOpen: boolean;
  onSign: () => void;
  isLoading?: boolean;
}

export function CommitmentContractModal({
  isOpen,
  onSign,
  isLoading,
}: CommitmentContractModalProps) {
  const [hasAgreed, setHasAgreed] = useState(false);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Commitment Contract"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: "spring", ...SPRING_GENTLE }}
            className="relative z-10 w-full max-w-sm rounded-[var(--radius-xl)] bg-surface-elevated border border-border p-8 shadow-2xl"
          >
            <div className="text-center mb-8">
              <h2 className="text-xl font-semibold text-text-primary mb-3">
                The Commitment
              </h2>
              <p className="text-text-secondary text-[15px] leading-relaxed italic">
                "Every action is a vote for the person you wish to become."
              </p>
            </div>

            <div 
              className={cn(
                "flex items-center gap-4 p-4 rounded-[var(--radius-md)] border cursor-pointer transition-all mb-8",
                hasAgreed 
                  ? "bg-accent/10 border-accent text-accent" 
                  : "bg-surface border-border hover:border-border-subtle text-text-secondary hover:text-text-primary"
              )}
              onClick={() => setHasAgreed(!hasAgreed)}
            >
              <div className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                hasAgreed 
                  ? "bg-accent border-accent text-bg" 
                  : "border-text-tertiary text-transparent"
              )}>
                <Check className="h-4 w-4" strokeWidth={3} />
              </div>
              <span className="text-[14px] font-medium select-none">
                I commit to trusting the system.
              </span>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full font-bold shadow-lg"
              disabled={!hasAgreed || isLoading}
              onClick={onSign}
              isLoading={isLoading}
            >
              Sign & Inject System
            </Button>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
