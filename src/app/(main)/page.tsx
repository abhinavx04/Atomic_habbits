"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useAuth } from "@/providers/auth-provider";
import { useCalendarData } from "@/hooks/use-calendar-data";
import { CalendarHeader } from "@/components/calendar/calendar-header";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { StatsBar } from "@/components/calendar/stats-bar";
import { fadeIn } from "@/animations/variants";

import CursorGrid from "@/components/CursorGrid";

export default function HomePage() {
  const { profile } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const { daysData, isLoading } = useCalendarData(year, month);

  function handlePrevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  return (
    <div className="relative min-h-screen">
      {/* Interactive Background */}
      <div className="fixed inset-0 z-0 pointer-events-auto">
        <CursorGrid
          cellSize={50}
          color="#f5a623" // matching the amber accent color hsl(40, 95%, 58%) approx
          radius={120}
          falloff="smooth"
          holdTime={400}
          fadeDuration={800}
          lineWidth={1.2}
          maxOpacity={0.8}
          fillOpacity={0}
          gridOpacity={0}
          cellRadius={0}
          clickPulse
          pulseSpeed={600}
        />
      </div>

      <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        className="relative z-10 mx-auto max-w-md px-4 py-8 pointer-events-none"
      >
        <div className="pointer-events-auto">
          {/* Welcome & Instructions */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              Every day is a level.
            </h1>
            <p className="text-text-secondary text-sm">
              Click on a date in the calendar below to log your habits and level up your identity!
            </p>
          </div>

          {/* Stats */}
          <div className="mb-10">
            <StatsBar
              streak={profile?.currentStreak ?? 0}
              level={profile?.currentLevel ?? 1}
              totalXP={profile?.totalXP ?? 0}
            />
          </div>

          {/* Calendar */}
          <div className="flex flex-col gap-6">
            <CalendarHeader
              year={year}
              month={month}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
            />

            {isLoading ? (
              <div className="flex h-64 items-center justify-center">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
              </div>
            ) : (
              <CalendarGrid year={year} month={month} daysData={daysData} />
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
