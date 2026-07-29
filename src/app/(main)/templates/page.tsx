"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Search, Sparkles } from "lucide-react";
import { useTemplates } from "@/hooks/use-templates";
import { useActiveTemplates } from "@/hooks/use-active-templates";
import { TemplateCard } from "@/components/templates/template-card";
import { TemplateDetailModal } from "@/components/templates/template-detail-modal";
import { ApplyTemplateDialog } from "@/components/templates/apply-template-dialog";
import { CreateTemplateModal } from "@/components/templates/create-template-modal";
import { ActiveTemplatePill } from "@/components/templates/active-template-pill";
import { ActivationOverlay } from "@/components/templates/activation-overlay";
import { CommitmentContractModal } from "@/components/onboarding/commitment-contract-modal";
import {
  createCustomTemplate,
  duplicateTemplate,
} from "@/lib/firebase/templates";
import { useAuth } from "@/providers/auth-provider";
import { useOnboarding } from "@/providers/onboarding-provider";
import { fadeIn, staggerContainer, staggerItem } from "@/animations/variants";
import { getTodayKey } from "@/lib/date";
import { ROUTES } from "@/config/site";
import type { Template, TemplateFormData, ApplyMode, ApplyScope, TemplateCategory } from "@/types/template";

type FilterTab = "all" | "active" | "custom" | "favorites" | TemplateCategory;

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "productivity", label: "Productivity" },
  { value: "fitness", label: "Fitness" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "mindfulness", label: "Mindfulness" },
  { value: "learning", label: "Learning" },
  { value: "custom", label: "My Templates" },
];

export default function TemplatesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { currentStep, completeStep, finishOnboarding } = useOnboarding();
  const { templates, isLoading, refetch } = useTemplates();
  const {
    activeTemplates,
    activate,
    deactivate,
    isActive,
  } = useActiveTemplates();

  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isActivationPlaying, setIsActivationPlaying] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Store activation params if intercepted by onboarding contract
  const [pendingActivation, setPendingActivation] = useState<{ mode: ApplyMode; scope: ApplyScope } | null>(null);

  const handleSelectTemplate = useCallback((template: Template) => {
    setSelectedTemplate(template);
    setIsDetailOpen(true);
  }, []);

  const handleToggleActive = useCallback(
    async (template: Template) => {
      if (isActive(template.id)) {
        await deactivate(template.id);
      } else {
        setSelectedTemplate(template);
        
        // If we are in onboarding, skip the Apply Dialog and go straight to the Contract
        if (currentStep === "ACTIVATE_TEMPLATE" || currentStep === "CONTRACT") {
          setPendingActivation({ mode: "replace", scope: "both" });
          setIsDetailOpen(false);
          // completeStep is handled by the overlay click
        } else {
          setIsApplyOpen(true);
        }
      }
    },
    [isActive, deactivate, currentStep]
  );

  const handleApply = useCallback(
    async (mode: ApplyMode, scope: ApplyScope) => {
      if (!selectedTemplate) return;
      
      // If we are in the middle of onboarding, intercept!
      if (currentStep === "ACTIVATE_TEMPLATE") {
        setPendingActivation({ mode, scope });
        setIsApplyOpen(false);
        setIsDetailOpen(false);
        completeStep("ACTIVATE_TEMPLATE"); // Move to CONTRACT
        return;
      }

      setIsApplying(true);
      try {
        // Fire backend + close modals simultaneously
        await activate(selectedTemplate, mode, scope);
        setIsApplyOpen(false);
        setIsDetailOpen(false);

        // Pre-fetch today's route while animation plays
        const todayRoute = ROUTES.day(getTodayKey());
        router.prefetch(todayRoute);

        // Trigger cinematic overlay
        setIsActivationPlaying(true);
      } finally {
        setIsApplying(false);
      }
    },
    [selectedTemplate, activate, router, currentStep, completeStep]
  );

  const handleSignContract = useCallback(async () => {
    if (!selectedTemplate || !pendingActivation) return;
    setIsApplying(true);
    try {
      await activate(selectedTemplate, pendingActivation.mode, pendingActivation.scope);
      setPendingActivation(null);
      
      const todayRoute = ROUTES.day(getTodayKey());
      router.prefetch(todayRoute);
      
      // We trigger the cinematic overlay, but we don't finish onboarding UNTIL it completes.
      setIsActivationPlaying(true);
    } catch (error: any) {
      console.error(error);
    } finally {
      setIsApplying(false);
    }
  }, [selectedTemplate, pendingActivation, activate, router]);

  const handleActivationComplete = useCallback(() => {
    setIsActivationPlaying(false);
    if (currentStep === "CONTRACT") {
      finishOnboarding();
    }
    const todayRoute = ROUTES.day(getTodayKey());
    router.push(todayRoute);
  }, [router, currentStep, finishOnboarding]);

  const handleDuplicate = useCallback(
    async () => {
      if (!user || !selectedTemplate) return;
      await duplicateTemplate(user.uid, selectedTemplate);
      await refetch();
      setIsDetailOpen(false);
    },
    [user, selectedTemplate, refetch]
  );

  const handleCreateTemplate = useCallback(
    async (data: TemplateFormData) => {
      if (!user) return;
      await createCustomTemplate(user.uid, data);
      await refetch();
    },
    [user, refetch]
  );

  // Filter & search
  const filteredTemplates = templates.filter((t) => {
    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !t.name.toLowerCase().includes(q) &&
        !t.description.toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    // Filter tab
    switch (activeFilter) {
      case "all":
        return true;
      case "active":
        return isActive(t.id);
      case "custom":
        return !t.isSystem;
      case "favorites":
        return t.isFavorite;
      default:
        return t.category === activeFilter;
    }
  });

  return (
    <motion.div
      variants={fadeIn}
      initial="initial"
      animate="animate"
      className="w-full pb-24"
    >
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">
              Templates
            </h1>
            <p className="text-[13px] text-text-secondary mt-1">
              Activate a lifestyle system. Never build from scratch.
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 rounded-full bg-accent text-bg px-4 py-2 text-sm font-bold shadow-md shadow-accent/20 hover:bg-accent-glow transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Create</span>
          </motion.button>
        </div>

        {/* Active templates pills */}
        {activeTemplates.length > 0 ? (
          <div className="mt-4">
            <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-2">
              Active Systems
            </p>
            <div className="flex flex-wrap gap-2">
              <AnimatePresence>
                {activeTemplates.map((at) => (
                  <ActiveTemplatePill
                    key={at.templateId}
                    icon={at.templateIcon}
                    name={at.templateName}
                    onDeactivate={() => deactivate(at.templateId)}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-[var(--radius-md)] bg-surface border border-border/50 px-4 py-3">
            <Sparkles className="h-4 w-4 text-text-tertiary shrink-0" />
            <p className="text-[13px] text-text-tertiary">
              No active systems. Activate a template to auto-populate your daily calendar.
            </p>
          </div>
        )}
      </div>

      {/* Search bar */}
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary pointer-events-none" />
        <input
          type="text"
          placeholder="Search templates..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-[var(--radius-md)] border border-border bg-surface py-2.5 pl-10 pr-4 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-colors"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 mb-6 scrollbar-hide">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveFilter(tab.value)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
              activeFilter === tab.value
                ? "bg-accent/15 text-accent border border-accent/30"
                : "bg-surface border border-border text-text-secondary hover:text-text-primary hover:bg-surface-hover"
            }`}
          >
            {tab.label}
            {tab.value === "active" && activeTemplates.length > 0
              ? ` (${activeTemplates.length})`
              : ""}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-text-secondary text-[15px] font-medium mb-1">
            No templates found
          </p>
          <p className="text-[13px] text-text-tertiary">
            {searchQuery
              ? "Try a different search term"
              : "Create your own template to get started"}
          </p>
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {filteredTemplates.map((template, index) => (
            <motion.div 
              key={template.id} 
              variants={staggerItem}
              data-onboarding-target={index === 0 ? "template-card-0" : undefined}
              onClick={() => handleSelectTemplate(template)}
            >
              <TemplateCard
                template={template}
                isActive={isActive(template.id)}
                onSelect={() => handleSelectTemplate(template)}
                onToggleActive={() => handleToggleActive(template)}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Detail Modal */}
      <TemplateDetailModal
        template={selectedTemplate}
        isOpen={isDetailOpen}
        isActive={selectedTemplate ? isActive(selectedTemplate.id) : false}
        onClose={() => setIsDetailOpen(false)}
        onToggleActive={() =>
          selectedTemplate && handleToggleActive(selectedTemplate)
        }
        onDuplicate={handleDuplicate}
      />

      {/* Apply Dialog */}
      <ApplyTemplateDialog
        template={selectedTemplate}
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        onApply={handleApply}
        isLoading={isApplying}
      />

      {/* Create Template Modal */}
      <CreateTemplateModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateTemplate}
      />

      {/* Cinematic Activation Overlay */}
      <ActivationOverlay
        isActive={isActivationPlaying}
        onComplete={handleActivationComplete}
      />

      {/* Commitment Contract (Onboarding Only) */}
      <CommitmentContractModal
        isOpen={currentStep === "CONTRACT" && !isActivationPlaying}
        onSign={handleSignContract}
        isLoading={isApplying}
      />
    </motion.div>
  );
}
