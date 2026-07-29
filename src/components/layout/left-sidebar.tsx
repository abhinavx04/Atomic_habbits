"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, Layers, TrendingUp, Users, BookOpen, Settings } from "lucide-react";
import { ROUTES } from "@/config/site";

const NAV_ITEMS = [
  { label: "Home", href: ROUTES.dashboard, icon: Home },
  { label: "Templates", href: ROUTES.templates, icon: Layers },
  { label: "Performance", href: "/performance", icon: TrendingUp },
  { label: "Community", href: "/community", icon: Users },
  { label: "Reflections", href: "/reflections", icon: BookOpen },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function LeftSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col gap-8 lg:pr-4 xl:pr-8 lg:sticky lg:top-24 lg:h-[calc(100vh-6rem)]">
      <div className="flex flex-col gap-2">
        <p className="px-4 text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">
          Dashboard
        </p>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                data-onboarding-target={item.label === "Templates" ? "sidebar-templates" : undefined}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-[var(--radius-md)] text-sm font-medium transition-all",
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
      </div>
    </aside>
  );
}
