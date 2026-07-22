"use client";

import { motion } from "motion/react";
import { IdolSpotlight } from "@/components/motivation/idol-spotlight";
import { Flame, Trophy, Target } from "lucide-react";

export function RightSidebar() {
  return (
    <aside className="flex flex-col gap-6 xl:pl-4 2xl:pl-8 xl:sticky xl:top-24 xl:h-[calc(100vh-6rem)]">
      
      {/* 1. Idol Spotlight */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-1">
          Daily Inspiration
        </p>
        <IdolSpotlight />
      </div>

      {/* 2. Motivational Widgets (Interactive SVGs) */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        
        {/* Momentum Flame */}
        <motion.div 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-surface border border-border p-4 rounded-[var(--radius-md)] flex flex-col items-center justify-center gap-2 cursor-pointer relative overflow-hidden group"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.8, 1, 0.8]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-accent/5 blur-xl group-hover:bg-accent/10 transition-colors"
          />
          <Flame className="w-8 h-8 text-accent mb-1" />
          <p className="text-xs font-bold text-text-primary text-center">STAY HARD</p>
        </motion.div>

        {/* Victory Trophy */}
        <motion.div 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-surface border border-border p-4 rounded-[var(--radius-md)] flex flex-col items-center justify-center gap-2 cursor-pointer relative overflow-hidden group"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Trophy className="w-8 h-8 text-yellow-500 mb-1" />
          </motion.div>
          <p className="text-xs font-bold text-text-primary text-center">CHAMPION</p>
        </motion.div>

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
