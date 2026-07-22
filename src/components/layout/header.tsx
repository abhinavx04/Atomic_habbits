"use client";

import Link from "next/link";
import { useAuth } from "@/providers/auth-provider";
import { signOut } from "@/lib/firebase/auth";
import { ROUTES, SITE_CONFIG } from "@/config/site";
import { LogOut, User } from "lucide-react";

export function Header() {
  const { profile } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        {/* Logo */}
        <Link
          href={ROUTES.home}
          className="text-[15px] font-semibold tracking-tight text-text-primary"
        >
          {SITE_CONFIG.name}
        </Link>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Profile */}
          <Link
            href={ROUTES.profile}
            className="flex items-center gap-2 rounded-[var(--radius-full)] px-3 py-1.5 text-[13px] text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
            aria-label="View profile"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-dim">
              <User className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            </div>
            <span className="hidden sm:inline">
              {profile?.displayName ?? "Explorer"}
            </span>
          </Link>

          {/* Sign out */}
          <button
            onClick={() => signOut()}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-text-tertiary hover:text-text-primary hover:bg-surface-hover transition-colors"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
