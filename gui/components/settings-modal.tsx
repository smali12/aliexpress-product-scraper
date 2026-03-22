"use client";

import { X, Moon, Monitor, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Theme */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Appearance
            </h3>
            <div className="flex gap-2">
              <button
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all",
                  "bg-primary/10 border-primary/50 text-primary"
                )}
              >
                <Moon className="w-4 h-4" />
                Dark
              </button>
              <button
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all",
                  "bg-secondary border-border text-muted-foreground hover:text-foreground"
                )}
                disabled
              >
                <Monitor className="w-4 h-4" />
                Light (Coming Soon)
              </button>
            </div>
          </div>

          {/* About */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">About</h3>
            <div className="p-4 rounded-lg bg-secondary/50 border border-border">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-foreground mb-2">
                    AliExpress Product Scraper GUI v1.0.0
                  </p>
                  <p className="text-xs text-muted-foreground">
                    A graphical interface for the aliexpress-product-scraper
                    library. Built with Next.js and Tailwind CSS.
                  </p>
                  <a
                    href="https://github.com/smali12/aliexpress-product-scraper"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-xs text-primary hover:underline"
                  >
                    View on GitHub
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Usage Notice */}
          <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
            <p className="text-sm text-warning">
              <strong>Note:</strong> This tool is for educational and research
              purposes. Please ensure your use complies with AliExpress terms of
              service and applicable laws.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
