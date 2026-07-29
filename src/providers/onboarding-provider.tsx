"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useAuth } from "./auth-provider";
import { usePathname, useRouter } from "next/navigation";

export type OnboardingStep = 
  | "IDLE" 
  | "GO_TO_TEMPLATES" 
  | "SELECT_TEMPLATE" 
  | "ACTIVATE_TEMPLATE"
  | "CONTRACT";

interface OnboardingContextType {
  currentStep: OnboardingStep;
  isActive: boolean;
  completeStep: (step: OnboardingStep) => void;
  finishOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextType>({
  currentStep: "IDLE",
  isActive: false,
  completeStep: () => {},
  finishOnboarding: async () => {},
});

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("IDLE");
  const [isInitializing, setIsInitializing] = useState(true);

  // Initialize onboarding state
  useEffect(() => {
    if (!profile) return;
    
    // If they haven't completed onboarding, and they are on a main app page, start it.
    if (profile.settings.hasCompletedOnboarding === false && !pathname.includes("/login") && !pathname.includes("/signup")) {
      // Determine step based on route
      if (pathname === "/templates") {
        setCurrentStep("SELECT_TEMPLATE");
      } else if (currentStep === "IDLE") {
        setCurrentStep("GO_TO_TEMPLATES");
      }
    } else {
      setCurrentStep("IDLE");
    }
    
    setIsInitializing(false);
  }, [profile, pathname]);

  const completeStep = (step: OnboardingStep) => {
    if (step === "GO_TO_TEMPLATES") {
      setCurrentStep("SELECT_TEMPLATE");
      router.push("/templates");
    } else if (step === "SELECT_TEMPLATE") {
      setCurrentStep("ACTIVATE_TEMPLATE");
    } else if (step === "ACTIVATE_TEMPLATE") {
      setCurrentStep("CONTRACT");
    }
  };

  const finishOnboarding = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        "settings.hasCompletedOnboarding": true,
      });
      setCurrentStep("IDLE");
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
    }
  };

  const isActive = currentStep !== "IDLE" && !isInitializing;

  return (
    <OnboardingContext.Provider value={{ currentStep, isActive, completeStep, finishOnboarding }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  return useContext(OnboardingContext);
}
