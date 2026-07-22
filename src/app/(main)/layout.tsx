"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { LoadingScreen } from "@/components/ui/loading";
import { Header } from "@/components/layout/header";
import { ROUTES } from "@/config/site";
import { useEffect } from "react";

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
      <main className="flex-1">{children}</main>
    </div>
  );
}
