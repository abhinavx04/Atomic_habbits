"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/providers/auth-provider";
import {
  getActiveTemplates,
  activateTemplate,
  deactivateTemplate,
} from "@/lib/firebase/templates";
import type { ActiveTemplateState } from "@/types/template";
import type { Template } from "@/types/template";

export function useActiveTemplates() {
  const { user } = useAuth();
  const [activeTemplates, setActiveTemplates] = useState<
    ActiveTemplateState[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchActive = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await getActiveTemplates(user.uid);
      setActiveTemplates(data);
    } catch (error) {
      console.error("Failed to fetch active templates:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchActive();
  }, [fetchActive]);

  const activate = useCallback(
    async (template: Template, mode: "merge" | "replace", scope: "today" | "future" | "both") => {
      if (!user) return;
      await activateTemplate(user.uid, template, mode, scope);
      await fetchActive();
    },
    [user, fetchActive]
  );

  const deactivate = useCallback(
    async (templateId: string) => {
      if (!user) return;
      await deactivateTemplate(user.uid, templateId);
      await fetchActive();
    },
    [user, fetchActive]
  );

  const isActive = useCallback(
    (templateId: string) =>
      activeTemplates.some((at) => at.templateId === templateId),
    [activeTemplates]
  );

  return {
    activeTemplates,
    isLoading,
    activate,
    deactivate,
    isActive,
    refetch: fetchActive,
  };
}
