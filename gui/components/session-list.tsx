"use client";

import {
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Play,
  MoreVertical,
  Trash2,
  Eye,
  RefreshCw,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { ScrapingSession, SessionStatus } from "@/lib/types";
import { useState } from "react";

interface SessionListProps {
  sessions: ScrapingSession[];
  onSelectSession: (session: ScrapingSession) => void;
  onDeleteSession: (id: string) => void;
  selectedSessionId?: string;
}

const statusConfig: Record<
  SessionStatus,
  { icon: typeof Clock; label: string; color: string }
> = {
  idle: { icon: Clock, label: "Idle", color: "text-muted-foreground" },
  pending: { icon: Clock, label: "Pending", color: "text-warning" },
  running: { icon: Loader2, label: "Running", color: "text-primary" },
  completed: { icon: CheckCircle2, label: "Completed", color: "text-success" },
  failed: { icon: XCircle, label: "Failed", color: "text-destructive" },
};

export function SessionList({
  sessions,
  onSelectSession,
  onDeleteSession,
  selectedSessionId,
}: SessionListProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <Play className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          No Scraping Sessions
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Start a new scraping session to see it here. Your sessions will be
          tracked and you can view their progress in real-time.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">
          Scraping Sessions
        </h2>
        <span className="text-sm text-muted-foreground">
          {sessions.length} session{sessions.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="space-y-2">
        {sessions.map((session) => {
          const status = statusConfig[session.status];
          const StatusIcon = status.icon;
          const isSelected = selectedSessionId === session.id;
          const isRunning = session.status === "running";

          return (
            <div
              key={session.id}
              className={cn(
                "relative p-4 rounded-lg border transition-all cursor-pointer",
                isSelected
                  ? "bg-primary/5 border-primary/30"
                  : "bg-card border-border hover:border-primary/20",
                isRunning && "animate-pulse-border"
              )}
              onClick={() => onSelectSession(session)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-foreground truncate">
                      {session.name}
                    </h3>
                    <span
                      className={cn(
                        "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                        status.color,
                        session.status === "running" && "bg-primary/10",
                        session.status === "completed" && "bg-success/10",
                        session.status === "failed" && "bg-destructive/10",
                        session.status === "pending" && "bg-warning/10"
                      )}
                    >
                      <StatusIcon
                        className={cn(
                          "w-3 h-3",
                          isRunning && "animate-spin"
                        )}
                      />
                      {status.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>
                      {session.totalProducts} product
                      {session.totalProducts !== 1 ? "s" : ""}
                    </span>
                    {session.completedProducts > 0 && (
                      <span>
                        {session.completedProducts} done
                        {session.failedProducts > 0 && (
                          <span className="text-destructive">
                            {" "}
                            ({session.failedProducts} failed)
                          </span>
                        )}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(session.createdAt)}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  {(session.status === "running" ||
                    session.status === "completed") && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="text-foreground font-medium">
                          {session.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            session.status === "completed"
                              ? "bg-success"
                              : "bg-primary"
                          )}
                          style={{ width: `${session.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions Menu */}
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(openMenuId === session.id ? null : session.id);
                    }}
                    className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {openMenuId === session.id && (
                    <div className="absolute right-0 top-full mt-1 w-40 py-1 bg-popover border border-border rounded-lg shadow-lg z-10 animate-slide-up">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSession(session);
                          setOpenMenuId(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                      {session.status === "failed" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            // Retry logic would go here
                            setOpenMenuId(null);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Retry Failed
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSession(session.id);
                          setOpenMenuId(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
