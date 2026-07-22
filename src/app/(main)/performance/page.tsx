"use client";

import { motion } from "motion/react";
import { fadeIn, staggerContainer } from "@/animations/variants";
import { Flame, Medal, Target, Zap, Activity } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

export default function PerformancePage() {
  const { profile } = useAuth();

  // TODO: Fetch actual past 365 days from Firestore via a useYearData hook
  // For now, it accurately reflects 0 activity for past days since we haven't fetched them.
  const heatmapData = Array.from({ length: 364 }).map(() => 0);

  // Real stats from the user's profile
  const totalXP = profile?.totalXP ?? 0;
  const longestStreak = profile?.longestStreak ?? 0;
  
  // Real trophy conditions
  const trophies = [
    { name: "First Step", desc: "Gain your first XP", unlocked: totalXP > 0 },
    { name: "Iron Will", desc: "7 day streak", unlocked: longestStreak >= 7 },
    { name: "Unbreakable", desc: "30 day streak", unlocked: longestStreak >= 30 },
    { name: "Legend", desc: "100 day streak", unlocked: longestStreak >= 100 },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="pointer-events-auto flex w-full flex-col gap-10 pb-12"
    >
      {/* Header */}
      <motion.div variants={fadeIn}>
        <h1 className="text-3xl font-bold text-text-primary mb-2">Performance</h1>
        <p className="text-text-secondary text-sm">
          Track your real consistency and watch your identity level up.
        </p>
      </motion.div>

      {/* The Chain (Heatmap) */}
      <motion.section variants={fadeIn} className="bg-surface border border-border p-6 rounded-[var(--radius-lg)] shadow-sm overflow-hidden">
        <h2 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
          <Flame className="w-5 h-5 text-accent" />
          The Chain (Past Year)
        </h2>
        
        {/* Heatmap Grid */}
        <div className="flex gap-1 overflow-x-auto pb-4 scrollbar-thin">
          <div className="grid grid-rows-7 grid-flow-col gap-1.5 min-w-max">
            {heatmapData.map((level, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (i % 7) * 0.01 + Math.floor(i / 7) * 0.005 }}
                className={`w-3.5 h-3.5 rounded-[3px] transition-colors hover:border-accent hover:border ${
                  level === 0 ? "bg-bg" : "bg-accent shadow-[0_0_8px_var(--color-accent)] shadow-accent/50"
                }`}
                title={level === 0 ? "No activity" : `Level ${level}`}
              />
            ))}
          </div>
        </div>
        <p className="text-xs text-text-tertiary mt-2 text-right">Data sync for past year coming soon.</p>
      </motion.section>

      {/* Identity Radar & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Identity Radar (Locked/Empty State) */}
        <motion.section variants={fadeIn} className="bg-surface border border-border p-6 rounded-[var(--radius-lg)] shadow-sm flex flex-col items-center justify-center min-h-[300px] text-center">
          <Target className="w-12 h-12 text-text-tertiary mb-4 opacity-50" />
          <h2 className="text-lg font-bold text-text-primary mb-2">
            Identity Radar
          </h2>
          <p className="text-sm text-text-secondary max-w-xs">
            Tag your habits with categories (e.g. Athlete, Scholar) to unlock your Identity Radar.
          </p>
          <div className="mt-6 px-4 py-2 rounded-full bg-bg border border-border/50 text-xs font-semibold text-text-tertiary">
            Feature Locked
          </div>
        </motion.section>

        {/* Quick Stats */}
        <motion.section variants={fadeIn} className="flex flex-col gap-6">
          <div className="bg-surface border border-border p-6 rounded-[var(--radius-lg)] shadow-sm flex-1 flex flex-col justify-center">
             <div className="flex items-center justify-between mb-4">
                <span className="text-text-secondary font-medium">Total Experience</span>
                <span className="text-3xl font-black text-text-primary">{totalXP} XP</span>
             </div>
             <div className="h-3 w-full bg-bg rounded-full overflow-hidden shadow-inner relative">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${Math.min((totalXP % 100), 100)}%` }} 
                  transition={{ duration: 1.5, delay: 0.2, ease: "easeOut" }} 
                  className="h-full bg-success relative"
                >
                  <div className="absolute inset-0 bg-white/20" />
                </motion.div>
             </div>
             <p className="text-xs text-text-tertiary mt-3 text-right">Progress to next level</p>
          </div>
          <div className="bg-surface border border-border p-6 rounded-[var(--radius-lg)] shadow-sm flex-1 flex flex-col justify-center relative overflow-hidden group">
             <motion.div 
               animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }}
               transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
               className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity"
             >
                <Zap className="w-32 h-32 text-accent" />
             </motion.div>
             <div className="flex flex-col relative z-10">
                <span className="text-text-secondary font-medium">Longest Streak</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-5xl font-black text-text-primary">{longestStreak}</span>
                  <span className="text-sm font-bold text-text-tertiary uppercase tracking-widest">Days</span>
                </div>
             </div>
          </div>
        </motion.section>
      </div>

      {/* Trophy Cabinet */}
      <motion.section variants={fadeIn} className="bg-surface border border-border p-6 rounded-[var(--radius-lg)] shadow-sm">
        <h2 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
          <Medal className="w-5 h-5 text-accent" />
          Trophy Cabinet
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {trophies.map((trophy, i) => (
            <motion.div 
              key={i}
              whileHover={trophy.unlocked ? { scale: 1.05, y: -5 } : {}}
              className={`p-5 rounded-[var(--radius-md)] flex flex-col items-center text-center gap-3 transition-all ${
                trophy.unlocked 
                  ? "bg-accent/5 border border-accent/20 cursor-pointer hover:bg-accent/10 hover:border-accent/40 hover:shadow-[0_8px_16px_rgba(245,166,35,0.1)]" 
                  : "bg-bg border border-border/50 grayscale opacity-50 cursor-not-allowed"
              }`}
            >
              <div className={`w-14 h-14 rounded-full flex items-center justify-center ${trophy.unlocked ? "bg-accent/20 text-accent shadow-inner" : "bg-surface text-text-tertiary"}`}>
                <Medal className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-bold text-text-primary">{trophy.name}</p>
                <p className="text-xs text-text-secondary mt-1">{trophy.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
}
