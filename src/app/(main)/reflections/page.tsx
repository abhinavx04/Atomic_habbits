"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { fadeIn, staggerContainer } from "@/animations/variants";
import { SPRING_SNAPPY } from "@/animations/springs";
import { BookOpen, CheckCircle, ChevronRight, History } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { useReflections } from "@/hooks/use-reflections";
import { saveReflection } from "@/lib/firebase/firestore";
import { getTodayKey, parseDateKey } from "@/lib/date";

const JOURNAL_PROMPTS = [
  "What was your biggest win today?",
  "What caused friction or slowed you down?",
  "What is your single main focus for tomorrow?"
];

export default function ReflectionsPage() {
  const { user } = useAuth();
  const { reflections, isLoading } = useReflections(30);
  
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompletedToday, setIsCompletedToday] = useState(false);

  // Check if today already has a reflection
  useEffect(() => {
    const today = getTodayKey();
    if (reflections.length > 0 && reflections[0].date === today) {
      setIsCompletedToday(true);
    }
  }, [reflections]);

  const handleNext = async () => {
    if (currentPromptIndex < JOURNAL_PROMPTS.length - 1) {
      setCurrentPromptIndex((prev) => prev + 1);
    } else {
      // Submit
      if (!user) return;
      setIsSubmitting(true);
      
      const compiledReflection = `Win: ${answers[0]}\nFriction: ${answers[1]}\nFocus: ${answers[2]}`;
      
      try {
        await saveReflection(user.uid, getTodayKey(), compiledReflection);
        setIsCompletedToday(true);
      } catch (error) {
        console.error("Failed to save reflection", error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="pointer-events-auto flex w-full flex-col gap-12 pb-12"
    >
      <motion.div variants={fadeIn}>
        <h1 className="text-3xl font-bold text-text-primary mb-2 flex items-center gap-2">
          <BookOpen className="w-8 h-8 text-accent" />
          Reflections
        </h1>
        <p className="text-text-secondary text-sm">
          A two-minute daily checkout to anchor your identity.
        </p>
      </motion.div>

      {/* The Journal */}
      <motion.section variants={fadeIn} className="flex justify-center relative min-h-[300px]">
        {isCompletedToday ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-surface border border-accent/30 p-10 rounded-[var(--radius-lg)] shadow-lg flex flex-col items-center justify-center text-center"
          >
            <CheckCircle className="w-16 h-16 text-success mb-4" />
            <h2 className="text-2xl font-bold text-text-primary mb-2">Journal Complete</h2>
            <p className="text-text-secondary">You have secured your thoughts for today. Check the Time Machine below to see your past logs.</p>
          </motion.div>
        ) : (
          <div className="w-full max-w-lg relative">
            {/* Background stacked cards for visual effect */}
            <div className="absolute inset-0 bg-surface border border-border rounded-[var(--radius-lg)] translate-y-3 scale-95 opacity-50 z-0" />
            <div className="absolute inset-0 bg-surface border border-border rounded-[var(--radius-lg)] translate-y-6 scale-90 opacity-20 z-0" />
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPromptIndex}
                initial={{ opacity: 0, x: 50, rotate: 2 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, x: -50, rotate: -2 }}
                transition={{ type: "spring", ...SPRING_SNAPPY }}
                className="relative z-10 w-full bg-surface border-2 border-border p-8 rounded-[var(--radius-lg)] shadow-xl flex flex-col min-h-[300px]"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-bold text-text-tertiary tracking-widest uppercase">
                    Question {currentPromptIndex + 1} of {JOURNAL_PROMPTS.length}
                  </span>
                  <div className="flex gap-1.5">
                    {JOURNAL_PROMPTS.map((_, i) => (
                      <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === currentPromptIndex ? 'w-6 bg-accent' : i < currentPromptIndex ? 'w-2 bg-success' : 'w-2 bg-border'}`} />
                    ))}
                  </div>
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-text-primary mb-6 leading-tight">
                  {JOURNAL_PROMPTS[currentPromptIndex]}
                </h2>

                <textarea
                  autoFocus
                  placeholder="Type your answer..."
                  value={answers[currentPromptIndex]}
                  onChange={(e) => {
                    const newAnswers = [...answers];
                    newAnswers[currentPromptIndex] = e.target.value;
                    setAnswers(newAnswers);
                  }}
                  className="flex-1 w-full bg-bg border border-border/50 rounded-[var(--radius-md)] p-4 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all resize-none mb-6"
                />

                <div className="flex justify-end mt-auto">
                  <button
                    onClick={handleNext}
                    disabled={isSubmitting || !answers[currentPromptIndex].trim()}
                    className="flex items-center gap-2 px-6 py-3 bg-accent text-bg hover:bg-accent-glow disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-[var(--radius-md)] font-bold shadow-md shadow-accent/20"
                  >
                    {isSubmitting ? "Saving..." : currentPromptIndex === JOURNAL_PROMPTS.length - 1 ? "Finish Journal" : "Next Question"}
                    {!isSubmitting && <ChevronRight className="w-5 h-5" />}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </motion.section>

      {/* The Time Machine (Timeline) */}
      <motion.section variants={fadeIn} className="flex flex-col gap-6 max-w-3xl mx-auto w-full">
        <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2 mb-4">
          <History className="w-6 h-6 text-text-tertiary" />
          The Time Machine
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-10">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
        ) : reflections.length === 0 ? (
          <div className="text-center py-10 text-text-tertiary border-2 border-dashed border-border/50 rounded-[var(--radius-lg)]">
            Your time machine is empty. Complete today's journal to start tracking your thoughts.
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-10 before:content-[''] before:absolute before:left-[11px] sm:before:left-[19px] before:top-4 before:bottom-4 before:w-[2px] before:bg-border/50 flex flex-col gap-8">
            {reflections.map((day, idx) => {
              // Parse the compiled string back into 3 parts (Win, Friction, Focus)
              const parts = day.reflection?.split('\n') || [];
              const dateObj = parseDateKey(day.date);
              
              return (
                <div key={day.date} className="relative">
                  {/* Timeline Dot */}
                  <div className="absolute -left-[32px] sm:-left-[40px] top-6 w-4 h-4 rounded-full border-2 border-surface bg-accent shadow-[0_0_8px_var(--color-accent)]" />
                  
                  <div className="bg-surface border border-border p-6 rounded-[var(--radius-lg)] shadow-sm hover:border-border-hover transition-colors">
                    <span className="text-xs font-bold text-text-tertiary uppercase tracking-wider block mb-4">
                      {dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                    </span>
                    
                    <div className="flex flex-col gap-4">
                      {parts.map((part, i) => {
                        const [label, ...textParts] = part.split(': ');
                        const text = textParts.join(': ');
                        if (!text) return <p key={i} className="text-text-secondary text-sm">{part}</p>;
                        return (
                          <div key={i} className="bg-bg/50 p-3 rounded-[var(--radius-md)] border border-border/30">
                            <span className="text-xs font-bold text-accent uppercase tracking-wider block mb-1">{label}</span>
                            <span className="text-sm text-text-secondary">{text}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}
