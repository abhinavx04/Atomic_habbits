"use client";

import { motion } from "motion/react";
import { useAuth } from "@/providers/auth-provider";
import { useHabits } from "@/hooks/use-habits";
import { LevelDisplay } from "@/components/profile/level-display";
import { XPBar } from "@/components/profile/xp-bar";
import { StreakDisplay } from "@/components/profile/streak-display";
import { fadeIn, staggerContainer, staggerItem } from "@/animations/variants";
import { Sparkles } from "lucide-react";

export default function ProfilePage() {
  const { profile } = useAuth();
  const { goodHabits } = useHabits();

  if (!profile) return null;

  const identities = goodHabits
    .map((h) => h.identity)
    .filter((identity) => identity.length > 0);

  return (
    <motion.div
      variants={fadeIn}
      initial="initial"
      animate="animate"
      className="mx-auto max-w-md px-4 py-8"
    >
      {/* Name */}
      <div className="mb-8 text-center">
        <h1 className="text-xl font-semibold text-text-primary">
          {profile.displayName}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          {profile.totalXP.toLocaleString()} lifetime XP
        </p>
      </div>

      {/* Level Badge */}
      <div className="mb-8 flex justify-center">
        <LevelDisplay level={profile.currentLevel} />
      </div>

      {/* XP Bar */}
      <div className="mb-8">
        <XPBar totalXP={profile.totalXP} level={profile.currentLevel} />
      </div>

      {/* Streaks */}
      <div className="mb-8">
        <StreakDisplay
          currentStreak={profile.currentStreak}
          longestStreak={profile.longestStreak}
        />
      </div>

      {/* Identity Statements */}
      {identities.length > 0 ? (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Sparkles
              className="h-4 w-4 text-accent"
              aria-hidden="true"
            />
            <h2 className="text-[13px] font-medium uppercase tracking-wider text-text-tertiary">
              Your Identity
            </h2>
          </div>
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="flex flex-col gap-2"
          >
            {identities.map((identity, index) => (
              <motion.div
                key={index}
                variants={staggerItem}
                className="rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3"
              >
                <p className="text-sm text-text-secondary italic">
                  &ldquo;{identity}&rdquo;
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>
      ) : null}
    </motion.div>
  );
}
