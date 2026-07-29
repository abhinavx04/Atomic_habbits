"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/providers/auth-provider";
import {
  getSystemTemplates,
  getCustomTemplates,
} from "@/lib/firebase/templates";
import type { Template } from "@/types/template";

export function useTemplates() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTemplates = useCallback(async () => {
    setIsLoading(true);
    try {
      const system = getSystemTemplates();
      const custom = user ? await getCustomTemplates(user.uid) : [];
      setTemplates([...system, ...custom]);
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const systemTemplates = templates.filter((t) => t.isSystem);
  const customTemplates = templates.filter((t) => !t.isSystem);
  const favoriteTemplates = templates.filter((t) => t.isFavorite);

  return {
    templates,
    systemTemplates,
    customTemplates,
    favoriteTemplates,
    isLoading,
    refetch: fetchTemplates,
  };
}
