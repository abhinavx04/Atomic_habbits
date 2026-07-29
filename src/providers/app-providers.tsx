"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "./auth-provider";
import { OnboardingProvider } from "./onboarding-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <OnboardingProvider>{children}</OnboardingProvider>
    </AuthProvider>
  );
}
