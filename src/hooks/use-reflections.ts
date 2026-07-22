"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useAuth } from "@/providers/auth-provider";
import type { DayData } from "@/types";

export function useReflections(limitCount: number = 30) {
  const { user } = useAuth();
  const [reflections, setReflections] = useState<DayData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchReflections() {
      if (!user) return;
      setIsLoading(true);
      try {
        const q = query(
          collection(db, "users", user.uid, "days"),
          orderBy("date", "desc"),
          limit(limitCount)
        );
        const snapshot = await getDocs(q);
        const allDays = snapshot.docs.map((d) => d.data() as DayData);
        // Filter in memory for days that actually have a reflection
        const daysWithReflections = allDays.filter(d => d.reflection && d.reflection.trim() !== "");
        setReflections(daysWithReflections);
      } catch (error) {
        console.error("Error fetching reflections:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchReflections();
  }, [user, limitCount]);

  return { reflections, isLoading };
}
