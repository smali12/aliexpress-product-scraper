"use client";

import { useState } from "react";
import {
  Link2,
  Plus,
  Trash2,
  Play,
  Settings2,
  FileJson,
  FileText,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn, extractProductId } from "@/lib/utils";
import type { ScrapingSettings } from "@/lib/types";

interface NewScrapeFormProps {
  onStartScraping: (
    productIds: string[],
    settings: ScrapingSettings,
    sessionName: string
  ) => Promise<void>;
  isLoading: boolean;
}

const defaultSettings: ScrapingSettings = {
  reviewsCount: 20,
  filterReviewsBy: "all",
  outputFormat: "json",
  timeout: 60000,
};

export function NewScrapeForm({ onStartScraping, isLoading }: NewScrapeFormProps) {
  const [urls, setUrls] = useState<string[]>([""]);
  const [sessionName, setSessionName] = useState("");
  const [settings, setSettings] = useState<ScrapingSettings>(defaultSettings);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const addUrl = () => {
    setUrls([...urls, ""]);
  };

  const removeUrl = (index: number) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
    }
  };

  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const handleSubmit = async () => {
    setErrors([]);
    const validationErrors: string[] = [];
    const productIds: string[] = [];

    urls.forEach((url, index) => {
      if (!url.trim()) {
        if (urls.length > 1) return; // Skip empty fields if multiple
        validationErrors.push(`Field ${index + 1}: Please enter a URL or product ID`);
        return;
      }

      const productId = extractProductId(url);
      if (!productId) {
        validationErrors.push(
          `Field ${index + 1}: Invalid URL or product ID format`
        );
      } else {
        productIds.push(productId);
      }
    });

    if (productIds.length === 0) {
      validationErrors.push("Please enter at least one valid product URL or ID");
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    const name = sessionName.trim() || `Scrape ${new Date().toLocaleDateString()}`;
    await onStartScraping(productIds, settings, name);
    
    // Reset form after successful submission
    setUrls([""]);
    setSessionName("");
    setErrors([]);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-foreground">
          Start New Scraping Session
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Enter AliExpress product URLs or IDs to extract product data
        </p>
      </div>

      {/* Session Name */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">
          Session Name (Optional)
        </label>
        <input
          type="text"
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
          placeholder="My Product Research"
          className="w-full px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
        />
      </div>

      {/* Product URLs */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">
          Product URLs or IDs
        </label>
        <div className="space-y-3">
          {urls.map((url, index) => (
            <div key={index} className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={url}
                  onChange={(e) => updateUrl(index, e.target.value)}
                  placeholder="https://aliexpress.com/item/1234567890.html or 1234567890"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-mono text-sm"
                />
              </div>
              {urls.length > 1 && (
                <button
                  onClick={() => removeUrl(index)}
                  className="p-2.5 rounded-lg bg-secondary border border-border text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={addUrl}
          className="mt-3 flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Another Product
        </button>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
            <div className="space-y-1">
              {errors.map((error, i) => (
                <p key={i} className="text-sm text-destructive">
                  {error}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Advanced Settings */}
      <div className="mb-6">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Settings2 className="w-4 h-4" />
          Advanced Settings
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showAdvanced && (
          <div className="mt-4 p-4 rounded-lg bg-card border border-border space-y-4 animate-slide-up">
            {/* Reviews Count */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Reviews to Fetch
              </label>
              <input
                type="number"
                value={settings.reviewsCount}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    reviewsCount: parseInt(e.target.value) || 0,
                  })
                }
                min={0}
                max={100}
                className="w-32 px-4 py-2 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Maximum number of reviews to extract (0-100)
              </p>
            </div>

            {/* Filter Reviews */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Filter Reviews
              </label>
              <select
                value={settings.filterReviewsBy}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    filterReviewsBy: e.target.value as ScrapingSettings["filterReviewsBy"],
                  })
                }
                className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              >
                <option value="all">All Reviews</option>
                <option value="withPictures">With Pictures Only</option>
                <option value="withText">With Text Content</option>
              </select>
            </div>

            {/* Output Format */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Output Format
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setSettings({ ...settings, outputFormat: "json" })
                  }
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg border transition-all",
                    settings.outputFormat === "json"
                      ? "bg-primary/10 border-primary/50 text-primary"
                      : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  <FileJson className="w-4 h-4" />
                  JSON
                </button>
                <button
                  onClick={() =>
                    setSettings({ ...settings, outputFormat: "csv" })
                  }
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg border transition-all",
                    settings.outputFormat === "csv"
                      ? "bg-primary/10 border-primary/50 text-primary"
                      : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  <FileText className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>

            {/* Timeout */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Timeout (seconds)
              </label>
              <input
                type="number"
                value={settings.timeout / 1000}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    timeout: (parseInt(e.target.value) || 60) * 1000,
                  })
                }
                min={30}
                max={300}
                className="w-32 px-4 py-2 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Maximum time to wait for each product (30-300s)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={isLoading}
        className={cn(
          "w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all",
          isLoading
            ? "bg-primary/50 text-primary-foreground cursor-not-allowed"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        )}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Creating Session...
          </>
        ) : (
          <>
            <Play className="w-5 h-5" />
            Start Scraping
          </>
        )}
      </button>
    </div>
  );
}
