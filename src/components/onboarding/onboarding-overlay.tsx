"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { useOnboarding } from "@/providers/onboarding-provider";

export function OnboardingOverlay() {
  const { isActive, currentStep, completeStep } = useOnboarding();
  const [mounted, setMounted] = useState(false);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  
  // Re-measure on window resize or step change
  useEffect(() => {
    setMounted(true);
    
    if (!isActive) return;
    
    let targetSelector = "";
    if (currentStep === "GO_TO_TEMPLATES") targetSelector = '[data-onboarding-target="sidebar-templates"]';
    if (currentStep === "SELECT_TEMPLATE") targetSelector = '[data-onboarding-target="template-card-0"]';
    if (currentStep === "ACTIVATE_TEMPLATE") targetSelector = '[data-onboarding-target="activate-btn"]';
    
    if (!targetSelector) {
      setTargetRect(null);
      return;
    }

    const measure = () => {
      const el = document.querySelector(targetSelector);
      if (el) {
        setTargetRect(el.getBoundingClientRect());
      } else {
        // If element not found, retry after a short delay (e.g. if page is transitioning)
        setTimeout(() => {
          const elRetry = document.querySelector(targetSelector);
          if (elRetry) setTargetRect(elRetry.getBoundingClientRect());
        }, 300);
      }
    };

    measure();
    window.addEventListener("resize", measure);
    
    // Also set up an observer to catch layout shifts
    const observer = new MutationObserver(measure);
    observer.observe(document.body, { childList: true, subtree: true });
    
    return () => {
      window.removeEventListener("resize", measure);
      observer.disconnect();
    };
  }, [isActive, currentStep]);

  if (!mounted) return null;

  // Render the portal
  const overlay = (
    <AnimatePresence>
      {isActive && currentStep !== "IDLE" && currentStep !== "CONTRACT" && (
        <motion.div
          key="onboarding-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9000] pointer-events-auto"
          onClick={(e) => {
            // Block all clicks on the darkened backdrop during onboarding
            e.stopPropagation();
            e.preventDefault();
          }}
        >
          {/* Backdrop with a "hole" cut out for the target */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div 
              className="absolute pointer-events-auto cursor-pointer"
              animate={targetRect ? {
                top: targetRect.top - 8,
                left: targetRect.left - 8,
                width: targetRect.width + 16,
                height: targetRect.height + 16,
              } : {
                top: "50%",
                left: "50%",
                width: 0,
                height: 0,
              }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              style={{
                boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.8)",
                borderRadius: "16px",
              }}
              onClick={(e) => {
                e.stopPropagation(); // Don't trigger backdrop click
                
                // When they click the cutout, we complete the step
                completeStep(currentStep);
                
                // Programmatically click the underlying element if possible
                let targetSelector = "";
                if (currentStep === "GO_TO_TEMPLATES") targetSelector = '[data-onboarding-target="sidebar-templates"]';
                if (currentStep === "SELECT_TEMPLATE") targetSelector = '[data-onboarding-target="template-card-0"]';
                if (currentStep === "ACTIVATE_TEMPLATE") targetSelector = '[data-onboarding-target="activate-btn"]';
                
                if (targetSelector) {
                  const el = document.querySelector(targetSelector) as HTMLElement;
                  if (el) el.click();
                }
              }}
            >
              {/* Pulsing ring around the target */}
              <div className="absolute -inset-2 rounded-[20px] border-2 border-accent/50 animate-pulse" />
            </motion.div>
          </div>

          {/* Tooltip text */}
          <motion.div
            className="absolute z-10 w-72 p-6 rounded-2xl bg-surface border border-border/50 text-center shadow-2xl backdrop-blur-xl"
            animate={targetRect ? {
              top: targetRect.bottom + 24 > window.innerHeight - 150 
                ? targetRect.top - 150 
                : targetRect.bottom + 24,
              left: Math.max(24, Math.min(window.innerWidth - 300, targetRect.left + targetRect.width / 2 - 144))
            } : {
              top: "50%",
              left: "50%"
            }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          >
            {currentStep === "GO_TO_TEMPLATES" && (
              <p className="text-text-primary text-[15px] leading-relaxed">
                Atomic relies on Systems, not motivation. <br />
                <span className="text-accent font-medium mt-2 block">Click Templates to find your first system.</span>
              </p>
            )}
            {currentStep === "SELECT_TEMPLATE" && (
              <p className="text-text-primary text-[15px] leading-relaxed">
                Click a system to see the habits it will inject into your life.
              </p>
            )}
            {currentStep === "ACTIVATE_TEMPLATE" && (
              <p className="text-text-primary text-[15px] leading-relaxed">
                Ready to establish your new baseline? <br />
                <span className="text-accent font-medium mt-2 block">Inject this system.</span>
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(overlay, document.body);
}
