"use client";

import {
  Download,
  FileJson,
  FileText,
  CheckCircle2,
  Package,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { ScrapingSession } from "@/lib/types";

interface ResultsViewProps {
  sessions: ScrapingSession[];
  onExport: (sessionId: string, format: "json" | "csv") => void;
  onExportAll: (format: "json" | "csv") => void;
}

export function ResultsView({
  sessions,
  onExport,
  onExportAll,
}: ResultsViewProps) {
  const completedSessions = sessions.filter(
    (s) =>
      s.status === "completed" &&
      s.results.filter((r) => r.status === "success").length > 0
  );

  const totalProducts = completedSessions.reduce(
    (sum, s) => sum + s.results.filter((r) => r.status === "success").length,
    0
  );

  if (completedSessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <Package className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          No Results Available
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Complete a scraping session to export product data. Results will
          appear here once scraping is finished.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Export Results
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {totalProducts} products from {completedSessions.length} session
            {completedSessions.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Export All */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onExportAll("json")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export All JSON
          </button>
          <button
            onClick={() => onExportAll("csv")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export All CSV
          </button>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-card border-b border-border">
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Session
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Products
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Date
              </th>
              <th className="text-right text-sm font-medium text-muted-foreground px-4 py-3">
                Export
              </th>
            </tr>
          </thead>
          <tbody>
            {completedSessions.map((session) => {
              const successCount = session.results.filter(
                (r) => r.status === "success"
              ).length;

              return (
                <tr
                  key={session.id}
                  className="border-b border-border last:border-0 hover:bg-card/50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      <span className="font-medium text-foreground">
                        {session.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {successCount} product{successCount !== 1 ? "s" : ""}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {formatDate(session.completedAt || session.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onExport(session.id, "json")}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors",
                          "bg-secondary text-foreground hover:bg-secondary/80"
                        )}
                      >
                        <FileJson className="w-3.5 h-3.5" />
                        JSON
                      </button>
                      <button
                        onClick={() => onExport(session.id, "csv")}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors",
                          "bg-secondary text-foreground hover:bg-secondary/80"
                        )}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        CSV
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Format Info */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-2">
            <FileJson className="w-5 h-5 text-primary" />
            <h4 className="font-medium text-foreground">JSON Format</h4>
          </div>
          <p className="text-sm text-muted-foreground">
            Complete product data including all variants, reviews, images, and
            specifications. Best for programmatic use or data analysis.
          </p>
        </div>
        <div className="p-4 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-success" />
            <h4 className="font-medium text-foreground">CSV Format</h4>
          </div>
          <p className="text-sm text-muted-foreground">
            Flattened product data suitable for spreadsheets. Includes core
            fields like title, price, ratings, and store info.
          </p>
        </div>
      </div>
    </div>
  );
}
