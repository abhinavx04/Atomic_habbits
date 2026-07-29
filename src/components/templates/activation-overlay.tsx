"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";

/* ─────────────────────────────────────────────
   Identity-shifting quotes — randomised each activation
   ───────────────────────────────────────────── */

const ACTIVATION_QUOTES = [
  "Every action is a vote for the person you wish to become.",
  "You do not rise to your goals. You fall to your systems.",
  "Forging your new identity.",
  "The architecture of your new self is compiling.",
  "Small habits. Atomic impact.",
  "Success is the product of daily habits.",
  "Step into who you are becoming.",
];

function getRandomQuote(): string {
  return ACTIVATION_QUOTES[Math.floor(Math.random() * ACTIVATION_QUOTES.length)];
}

/* ─────────────────────────────────────────────
   Component Props
   ───────────────────────────────────────────── */

interface ActivationOverlayProps {
  isActive: boolean;
  onComplete: () => void;
}

/* ─────────────────────────────────────────────
   The Cinematic Activation Overlay
   
   Phase 1 — Inhale   (0.0s → 0.5s)  Screen darkens
   Phase 2 — Anchor   (0.5s → 2.8s)  Quote slowly emerges, full-width line fires
   Phase 3 — Exhale   (2.8s → 3.8s)  Everything gently dissolves, page fades in
   ───────────────────────────────────────────── */

export function ActivationOverlay({ isActive, onComplete }: ActivationOverlayProps) {
  const [mounted, setMounted] = useState(false);
  const [quote, setQuote] = useState("");
  const [phase, setPhase] = useState<"idle" | "inhale" | "anchor" | "exhale">("idle");

  // Mount portal client-side only
  useEffect(() => {
    setMounted(true);
  }, []);

  // Orchestrate the 3-phase timeline
  useEffect(() => {
    if (!isActive) {
      setPhase("idle");
      return;
    }

    // Lock body scroll
    document.body.style.overflow = "hidden";
    setQuote(getRandomQuote());
    setPhase("inhale");

    // Phase 2: Anchor — quote slowly pops out + full-width line fires
    const anchorTimer = setTimeout(() => {
      setPhase("anchor");
    }, 500);

    // Phase 3: Exhale — slow dissolve into the day page
    const exhaleTimer = setTimeout(() => {
      setPhase("exhale");
    }, 2800);

    // Final: unlock body + fire callback
    const completeTimer = setTimeout(() => {
      document.body.style.overflow = "";
      onComplete();
    }, 3800);

    return () => {
      clearTimeout(anchorTimer);
      clearTimeout(exhaleTimer);
      clearTimeout(completeTimer);
      document.body.style.overflow = "";
    };
  }, [isActive, onComplete]);

  if (!mounted) return null;

  const overlay = (
    <AnimatePresence>
      {isActive && phase !== "idle" ? (
        <motion.div
          key="activation-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: phase === "exhale" ? 1.0 : 0.4,
            ease: [0.25, 0.1, 0.25, 1],
          }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
          style={{ backgroundColor: "hsl(0, 0%, 3%)" }}
        >
          {/* Subtle radial vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse at center, transparent 0%, hsl(0, 0%, 2%) 70%, hsl(0, 0%, 0%) 100%)",
            }}
          />

          {/* Quote — slow pop out */}
          <AnimatePresence>
            {(phase === "anchor" || phase === "exhale") && (
              <motion.p
                key="quote"
                initial={{ opacity: 0, scale: 0.92, y: 10, filter: "blur(12px)" }}
                animate={{
                  opacity: phase === "exhale" ? 0 : 1,
                  scale: phase === "exhale" ? 1.04 : 1,
                  y: phase === "exhale" ? -6 : 0,
                  filter: phase === "exhale" ? "blur(6px)" : "blur(0px)",
                }}
                exit={{ opacity: 0, scale: 1.04, y: -6, filter: "blur(6px)" }}
                transition={{
                  duration: phase === "exhale" ? 0.8 : 1.2,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className="relative z-10 max-w-md px-8 text-center text-[16px] font-light tracking-wide text-text-secondary italic leading-relaxed"
                style={{
                  fontFamily: "var(--font-sans), system-ui, -apple-system, sans-serif",
                }}
              >
                &ldquo;{quote}&rdquo;
              </motion.p>
            )}
          </AnimatePresence>

          {/* Full-width progress line — extreme left to extreme right */}
          <AnimatePresence>
            {(phase === "anchor" || phase === "exhale") && (
              <motion.div
                key="progress-track"
                initial={{ opacity: 0 }}
                animate={{ opacity: phase === "exhale" ? 0 : 0.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: phase === "exhale" ? 0.6 : 0.5 }}
                className="fixed left-0 right-0 top-1/2 z-10 h-[1px] translate-y-8 overflow-hidden"
                style={{ backgroundColor: "hsl(0, 0%, 10%)" }}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 2.0,
                    ease: [0.08, 0.82, 0.17, 1],
                  }}
                  className="absolute inset-0 origin-left"
                  style={{
                    backgroundColor: "var(--color-accent)",
                    boxShadow: "0 0 16px var(--color-accent-glow), 0 0 6px var(--color-accent)",
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return createPortal(overlay, document.body);
}
