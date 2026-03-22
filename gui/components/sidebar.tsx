"use client";

import {
  LayoutDashboard,
  PlayCircle,
  ListChecks,
  FileJson,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "new" | "sessions" | "results";

interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  sessionCount: number;
  activeSessionCount: number;
}

const navItems = [
  {
    id: "new" as Tab,
    label: "New Scrape",
    icon: PlayCircle,
    description: "Start new scraping",
  },
  {
    id: "sessions" as Tab,
    label: "Sessions",
    icon: ListChecks,
    description: "View all sessions",
  },
  {
    id: "results" as Tab,
    label: "Results",
    icon: FileJson,
    description: "Export data",
  },
];

export function Sidebar({
  activeTab,
  onTabChange,
  sessionCount,
  activeSessionCount,
}: SidebarProps) {
  return (
    <aside className="w-64 border-r border-border bg-card/30 flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LayoutDashboard className="w-4 h-4" />
          <span>Navigation</span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showBadge = item.id === "sessions" && sessionCount > 0;
          const showActiveBadge =
            item.id === "sessions" && activeSessionCount > 0;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all",
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{item.label}</span>
                  {showBadge && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 text-xs rounded-full",
                        showActiveBadge
                          ? "bg-success/20 text-success"
                          : "bg-secondary text-muted-foreground"
                      )}
                    >
                      {showActiveBadge ? activeSessionCount : sessionCount}
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground truncate block">
                  {item.description}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>v4.0.0</span>
        </div>
      </div>
    </aside>
  );
}
