"use client";

import { motion } from "motion/react";
import { IdolSpotlight } from "@/components/motivation/idol-spotlight";
import { Flame, Trophy, Target, Zap } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

export function RightSidebar() {
  const { profile } = useAuth();

  return (
    <aside className="flex flex-col gap-6 xl:pl-4 2xl:pl-8 xl:sticky xl:top-24 xl:h-[calc(100vh-6rem)]">
      
      {/* 1. Idol Spotlight */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-1">
          Daily Inspiration
        </p>
        <IdolSpotlight />
      </div>

      {/* 2. User Stats */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        
        {/* Streak */}
        <div className="bg-surface border border-border p-4 rounded-xl flex flex-col items-center justify-center gap-1 shadow-sm">
          <Flame className="w-6 h-6 text-accent mb-1" />
          <span className="text-xl font-black text-text-primary tabular-nums">
            {profile?.currentStreak ?? 0}
          </span>
          <span className="text-[10px] font-bold text-text-tertiary uppercase tracking-wider">Streak</span>
        </div>

        {/* Level */}
        <div className="bg-surface border border-border p-4 rounded-xl flex flex-col items-center justify-center gap-1 shadow-sm">
          <Trophy className="w-6 h-6 text-yellow-500 mb-1" />
          <span className="text-xl font-black text-text-primary tabular-nums">
            {profile?.currentLevel ?? 1}
          </span>
          <span className="text-[10px] font-bold text-text-tertiary uppercase tracking-wider">Level</span>
        </div>

        {/* XP */}
        <div className="bg-surface border border-border p-4 rounded-xl flex flex-col items-center justify-center gap-1 shadow-sm col-span-2">
          <Zap className="w-6 h-6 text-blue-500 mb-1" />
          <span className="text-xl font-black text-text-primary tabular-nums">
            {(profile?.totalXP ?? 0).toLocaleString()}
          </span>
          <span className="text-[10px] font-bold text-text-tertiary uppercase tracking-wider">Total XP</span>
        </div>
      </div>

      {/* 3. The "No Excuses" Flash */}
      <div className="mt-auto bg-danger-dim/30 border border-danger/20 rounded-[var(--radius-md)] p-5 text-center relative overflow-hidden">
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-danger/10"
        />
        <Target className="w-6 h-6 text-danger mx-auto mb-2" />
        <h3 className="text-sm font-bold text-danger uppercase tracking-widest">No Excuses</h3>
        <p className="text-xs text-danger/80 mt-1">Discipline equals freedom.</p>
      </div>

    </aside>
  );
}
