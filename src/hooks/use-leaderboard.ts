"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export interface LeaderboardUser {
  id: string;
  displayName: string;
  totalXP: number;
  currentLevel: number;
}

export function useLeaderboard(limitCount: number = 100) {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "users"),
      orderBy("totalXP", "desc"),
      limit(limitCount)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map((doc) => ({
        id: doc.id,
        displayName: doc.data().displayName || "Unknown Explorer",
        totalXP: doc.data().totalXP || 0,
        currentLevel: doc.data().currentLevel || 1,
      })) as LeaderboardUser[];
      
      setUsers(usersData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching leaderboard:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [limitCount]);

  return { users, isLoading };
}
