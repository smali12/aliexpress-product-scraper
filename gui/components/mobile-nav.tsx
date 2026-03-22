"use client";

import { PlayCircle, ListChecks, FileJson } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "new" | "sessions" | "results";

interface MobileNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  sessionCount: number;
}

const navItems = [
  { id: "new" as Tab, label: "New", icon: PlayCircle },
  { id: "sessions" as Tab, label: "Sessions", icon: ListChecks },
  { id: "results" as Tab, label: "Results", icon: FileJson },
];

export function MobileNav({
  activeTab,
  onTabChange,
  sessionCount,
}: MobileNavProps) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40 safe-area-pb">
      <div className="flex justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showBadge = item.id === "sessions" && sessionCount > 0;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-2 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {showBadge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center text-[10px] font-bold bg-primary text-primary-foreground rounded-full">
                    {sessionCount > 9 ? "9+" : sessionCount}
                  </span>
                )}
              </div>
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
