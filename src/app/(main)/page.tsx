"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useAuth } from "@/providers/auth-provider";
import { useCalendarData } from "@/hooks/use-calendar-data";
import { CalendarHeader } from "@/components/calendar/calendar-header";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { StatsBar } from "@/components/calendar/stats-bar";
import { fadeIn } from "@/animations/variants";
import { LeftSidebar } from "@/components/layout/left-sidebar";
import { RightSidebar } from "@/components/layout/right-sidebar";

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
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-start gap-8 px-4 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_280px] 2xl:grid-cols-[260px_1fr_320px] lg:px-8 xl:px-12 py-8">
        
        {/* Left Sidebar */}
        <LeftSidebar />

        {/* Center Column: Calendar & Stats */}
        <motion.div
          variants={fadeIn}
          initial="initial"
          animate="animate"
          className="relative z-10 w-full max-w-xl mx-auto"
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

        {/* Right Sidebar */}
        <RightSidebar />
        
      </div>
    </div>
  );
}
