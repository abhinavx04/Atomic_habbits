"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { signOut } from "@/lib/firebase/auth";
import { ROUTES, SITE_CONFIG } from "@/config/site";
import { LogOut, User, Menu, X, Home, Layers, TrendingUp, Users, BookOpen, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";

const NAV_ITEMS = [
  { label: "Home", href: ROUTES.dashboard, icon: Home },
  { label: "Templates", href: ROUTES.templates, icon: Layers },
  { label: "Performance", href: "/performance", icon: TrendingUp },
  { label: "Community", href: "/community", icon: Users },
  { label: "Reflections", href: "/reflections", icon: BookOpen },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Header() {
  const { profile } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/50 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-[1600px] items-center justify-between px-4 lg:px-8 xl:px-12">
          
          {/* Left section: Hamburger (Mobile) + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-text-secondary hover:bg-surface-hover hover:text-text-primary lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href={ROUTES.dashboard}
              className="flex items-center gap-2 group"
            >
              <div className="w-7 h-7 rounded-[6px] flex items-center justify-center overflow-hidden border border-border group-hover:border-accent/50 transition-colors">
                <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <span className="text-[15px] font-semibold tracking-tight text-text-primary hidden sm:inline">Atomic Habits</span>
            </Link>
          </div>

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

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[80vw] border-r border-border bg-bg p-6 shadow-2xl lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-lg font-bold text-text-primary">{SITE_CONFIG.name}</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-4 rounded-[var(--radius-md)] px-4 py-3 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-accent/10 text-accent"
                          : "text-text-secondary hover:bg-surface hover:text-text-primary"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
