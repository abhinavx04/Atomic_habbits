"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { LoadingScreen } from "@/components/ui/loading";
import { Header } from "@/components/layout/header";
import { ROUTES } from "@/config/site";
import { useEffect } from "react";

import { LeftSidebar } from "@/components/layout/left-sidebar";
import { RightSidebar } from "@/components/layout/right-sidebar";
import { OnboardingOverlay } from "@/components/onboarding/onboarding-overlay";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { state } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (state === "unauthenticated") {
      router.replace(ROUTES.login);
    }
  }, [state, router]);

  if (state === "loading") {
    return <LoadingScreen />;
  }

  if (state === "unauthenticated") {
    return <LoadingScreen />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Header />
      <div className="relative flex-1">
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-start gap-8 px-4 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_280px] 2xl:grid-cols-[260px_1fr_320px] lg:px-8 xl:px-12 py-8">
          <LeftSidebar />
          <main className="relative z-10 w-full max-w-3xl mx-auto flex-1">{children}</main>
          <RightSidebar />
        </div>
      </div>
      <OnboardingOverlay />
    </div>
  );
}
