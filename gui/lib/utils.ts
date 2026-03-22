import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function extractProductId(input: string): string | null {
  // Clean up the input
  const trimmed = input.trim();

  // If it's already just a numeric ID
  if (/^\d+$/.test(trimmed)) {
    return trimmed;
  }

  // Try to extract from various AliExpress URL formats
  // Format: https://www.aliexpress.com/item/1234567890.html
  // Format: https://aliexpress.com/item/1234567890.html
  // Format: https://www.aliexpress.us/item/1234567890.html
  const urlMatch = trimmed.match(/aliexpress\.(?:com|us)\/item\/(\d+)\.html/i);
  if (urlMatch) {
    return urlMatch[1];
  }

  // Try alternate format with /i/ instead of /item/
  const altMatch = trimmed.match(/aliexpress\.(?:com|us)\/i\/(\d+)/i);
  if (altMatch) {
    return altMatch[1];
  }

  return null;
}

export function formatCurrency(value: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(value);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}
