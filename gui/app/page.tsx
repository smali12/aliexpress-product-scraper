"use client";

import { useState, useCallback, useEffect } from "react";
import useSWR, { mutate } from "swr";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { NewScrapeForm } from "@/components/new-scrape-form";
import { SessionList } from "@/components/session-list";
import { SessionDetails } from "@/components/session-details";
import { ResultsView } from "@/components/results-view";
import { SettingsModal } from "@/components/settings-modal";
import type { ScrapingSession, ScrapingSettings } from "@/lib/types";

type Tab = "new" | "sessions" | "results";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("new");
  const [selectedSession, setSelectedSession] = useState<ScrapingSession | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Fetch sessions with SWR
  const { data: sessions = [] } = useSWR<ScrapingSession[]>(
    "/api/sessions",
    fetcher,
    {
      refreshInterval: 2000, // Poll every 2 seconds for updates
      revalidateOnFocus: true,
    }
  );

  // Convert dates back from JSON
  const parsedSessions: ScrapingSession[] = sessions.map((s) => ({
    ...s,
    createdAt: new Date(s.createdAt),
    startedAt: s.startedAt ? new Date(s.startedAt) : undefined,
    completedAt: s.completedAt ? new Date(s.completedAt) : undefined,
    results: s.results.map((r) => ({
      ...r,
      scrapedAt: new Date(r.scrapedAt),
    })),
    errors: s.errors.map((e) => ({
      ...e,
      timestamp: new Date(e.timestamp),
    })),
  }));

  // Count active sessions
  const activeSessionCount = parsedSessions.filter(
    (s) => s.status === "running" || s.status === "pending"
  ).length;

  // Update selected session when sessions refresh
  useEffect(() => {
    if (selectedSession) {
      const updated = parsedSessions.find((s) => s.id === selectedSession.id);
      if (updated) {
        setSelectedSession(updated);
      }
    }
  }, [parsedSessions, selectedSession]);

  // Handle starting a new scraping session
  const handleStartScraping = useCallback(
    async (
      productIds: string[],
      settings: ScrapingSettings,
      sessionName: string
    ) => {
      setIsCreating(true);
      try {
        // Create session
        const createRes = await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productIds, settings, name: sessionName }),
        });

        if (!createRes.ok) {
          throw new Error("Failed to create session");
        }

        const session = await createRes.json();

        // Start scraping
        await fetch(`/api/sessions/${session.id}/scrape`, {
          method: "POST",
        });

        // Refresh sessions and switch to sessions tab
        mutate("/api/sessions");
        setActiveTab("sessions");
      } catch (error) {
        console.error("Error starting scrape:", error);
      } finally {
        setIsCreating(false);
      }
    },
    []
  );

  // Handle selecting a session
  const handleSelectSession = useCallback((session: ScrapingSession) => {
    setSelectedSession(session);
  }, []);

  // Handle going back from session details
  const handleBackFromDetails = useCallback(() => {
    setSelectedSession(null);
  }, []);

  // Handle deleting a session
  const handleDeleteSession = useCallback(async (id: string) => {
    await fetch(`/api/sessions?id=${id}`, { method: "DELETE" });
    mutate("/api/sessions");
    if (selectedSession?.id === id) {
      setSelectedSession(null);
    }
  }, [selectedSession]);

  // Handle exporting data
  const handleExport = useCallback(
    async (sessionId: string, format: "json" | "csv") => {
      const url = `/api/sessions/${sessionId}/export?format=${format}`;
      const res = await fetch(url);
      const blob = await res.blob();

      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `aliexpress-products.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
    },
    []
  );

  // Handle exporting all data
  const handleExportAll = useCallback(async (format: "json" | "csv") => {
    const url = `/api/sessions/all/export?format=${format}&all=true`;
    const res = await fetch(url);
    const blob = await res.blob();

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aliexpress-products-all.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }, []);

  // Render main content based on active tab and selected session
  const renderContent = () => {
    // If viewing session details
    if (selectedSession && activeTab === "sessions") {
      return (
        <SessionDetails
          session={selectedSession}
          onBack={handleBackFromDetails}
          onExport={handleExport}
        />
      );
    }

    // Otherwise render based on tab
    switch (activeTab) {
      case "new":
        return (
          <div className="p-6">
            <NewScrapeForm
              onStartScraping={handleStartScraping}
              isLoading={isCreating}
            />
          </div>
        );
      case "sessions":
        return (
          <div className="p-6">
            <SessionList
              sessions={parsedSessions}
              onSelectSession={handleSelectSession}
              onDeleteSession={handleDeleteSession}
              selectedSessionId={selectedSession?.id}
            />
          </div>
        );
      case "results":
        return (
          <div className="p-6">
            <ResultsView
              sessions={parsedSessions}
              onExport={handleExport}
              onExportAll={handleExportAll}
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header onSettingsClick={() => setShowSettings(true)} />

      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <Sidebar
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setSelectedSession(null);
            }}
            sessionCount={parsedSessions.length}
            activeSessionCount={activeSessionCount}
          />
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40">
          <div className="flex justify-around py-2">
            {(["new", "sessions", "results"] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setSelectedSession(null);
                }}
                className={`flex flex-col items-center gap-1 px-4 py-2 text-xs ${
                  activeTab === tab
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {tab === "new" && "New"}
                {tab === "sessions" && `Sessions (${parsedSessions.length})`}
                {tab === "results" && "Results"}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto pb-16 md:pb-0">
          {renderContent()}
        </main>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}
