"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/providers/auth-provider";
import { getDayData } from "@/lib/firebase/firestore";
import type { DayData } from "@/types";

export function useDayData(dateKey: string) {
  const { user } = useAuth();
  const [dayData, setDayData] = useState<DayData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDayData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await getDayData(user.uid, dateKey);
      setDayData(data);
    } catch (error) {
      console.error("Failed to fetch day data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user, dateKey]);

  useEffect(() => {
    fetchDayData();
  }, [fetchDayData]);

  return { dayData, isLoading, refetch: fetchDayData };
}
