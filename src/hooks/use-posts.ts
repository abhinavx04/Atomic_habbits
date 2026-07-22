"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import type { Post } from "@/types";

export function usePosts(maxPosts: number = 50) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "posts"),
      orderBy("createdAt", "desc"),
      limit(maxPosts)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Post[];
      
      setPosts(postsData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching live posts:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [maxPosts]);

  return { posts, isLoading };
}
