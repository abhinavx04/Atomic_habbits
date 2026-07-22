"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/providers/auth-provider";
import { getMonthDays } from "@/lib/firebase/firestore";
import type { DayData } from "@/types";

export function useCalendarData(year: number, month: number) {
  const { user } = useAuth();
  const [daysData, setDaysData] = useState<DayData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await getMonthDays(user.uid, year, month);
      setDaysData(data);
    } catch (error) {
      console.error("Failed to fetch calendar data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user, year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { daysData, isLoading, refetch: fetchData };
}
