"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Quote } from "lucide-react";

// Using high-quality Unsplash placeholders for idols to represent the intensity.
// Ideally, we'd use real photos, but these evoke the exact right feeling for sports/discipline.
const ALL_IDOLS = [
  {
    id: "goggins",
    name: "David Goggins",
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop",
    quote: "They don't know me, son! Stay Hard.",
  },
  {
    id: "ronaldo",
    name: "Cristiano Ronaldo",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=800&auto=format&fit=crop",
    quote: "Talent without working hard is nothing.",
  },
  {
    id: "kobe",
    name: "Kobe Bryant",
    image: "https://images.unsplash.com/photo-1519861531473-9200262188bf?q=80&w=800&auto=format&fit=crop",
    quote: "Rest at the end, not in the middle.",
  },
  {
    id: "aurelius",
    name: "Marcus Aurelius",
    image: "https://images.unsplash.com/photo-1565153907400-7e01a9ab25f3?q=80&w=800&auto=format&fit=crop",
    quote: "You have power over your mind - not outside events.",
  },
  {
    id: "bruce_lee",
    name: "Bruce Lee",
    image: "https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=800&auto=format&fit=crop", // martial arts / discipline vibe
    quote: "I fear not the man who has practiced 10,000 kicks once.",
  },
  {
    id: "ali",
    name: "Muhammad Ali",
    image: "https://images.unsplash.com/photo-1506869640319-baa1f38e3e4a?q=80&w=800&auto=format&fit=crop", // boxing ring
    quote: "I hated every minute of training, but I said, 'Don't quit.'",
  },
  {
    id: "seneca",
    name: "Seneca",
    image: "https://images.unsplash.com/photo-1532153259564-a6f23ffbe9e4?q=80&w=800&auto=format&fit=crop", // ancient architecture
    quote: "It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.",
  },
  {
    id: "jordan",
    name: "Michael Jordan",
    image: "https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=800&auto=format&fit=crop", // basketball hoop
    quote: "I can accept failure, everyone fails at something. But I can't accept not trying.",
  },
  {
    id: "churchill",
    name: "Winston Churchill",
    image: "https://images.unsplash.com/photo-1582215286576-92c244c06f12?q=80&w=800&auto=format&fit=crop", // intense storm/leadership
    quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  },
  {
    id: "jobs",
    name: "Steve Jobs",
    image: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?q=80&w=800&auto=format&fit=crop", // dark computer/innovation
    quote: "Your time is limited, so don't waste it living someone else's life.",
  }
];

export function IdolSpotlight() {
  const [dailyIdols, setDailyIdols] = useState<typeof ALL_IDOLS>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // Select exactly 4 quotes for the day, based on the current date
    const dayOfMonth = new Date().getDate(); // 1-31
    const startIndex = dayOfMonth % ALL_IDOLS.length;
    
    const selected = [];
    for (let i = 0; i < 4; i++) {
      selected.push(ALL_IDOLS[(startIndex + i) % ALL_IDOLS.length]);
    }
    setDailyIdols(selected);

    // Rotate idol every 10 seconds
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % 4);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const currentIdol = dailyIdols[currentIndex];

  if (!currentIdol) return null;

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIdol.id}
          className="absolute inset-0 h-full w-full"
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        >
          {/* Background Image with Parallax/Zoom */}
          <motion.div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${currentIdol.image})` }}
            animate={{ scale: 1.15 }}
            transition={{ duration: 10, ease: "linear" }}
          />
          
          {/* Dark Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

          {/* Content */}
          <div className="absolute inset-0 flex flex-col justify-end p-5">
            <Quote className="h-6 w-6 text-accent mb-2 opacity-80" />
            
            {/* Typewriter Quote */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-lg font-bold italic text-white leading-tight mb-3 shadow-black drop-shadow-md"
            >
              "{currentIdol.quote}"
            </motion.p>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.5 }}
              className="text-xs font-semibold uppercase tracking-widest text-accent"
            >
              — {currentIdol.name}
            </motion.p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 h-1 w-full bg-black/50">
        <motion.div
          key={currentIndex}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 10, ease: "linear" }}
          className="h-full bg-accent"
        />
      </div>
    </div>
  );
}
