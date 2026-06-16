import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const truncateWords = (text: string, maxWords: number) => {
  const words = text.trim().split(/\s+/);

  if (words.length <= maxWords) {
    return text;
  }

  return `${words.slice(0, maxWords).join(" ")}...`;
};

export function formatScopeSummary(text: string): string[] {
  if (!text) return [];

  // Split on known section separators: ALL CAPS labels followed by dash or period
  // e.g. "FIRE PUMP -", "WATER TANK -", "PLUMBING AND MANIFOLD SYSTEM -"
  const sectionPattern = /(?=[A-Z][A-Z\s&]{3,}-\s)/g;
  let parts = text
    .split(sectionPattern)
    .map((p) => p.trim())
    .filter(Boolean);

  // If no section breaks found, fall back to splitting on "; " or ". " into chunks
  if (parts.length <= 1) {
    parts = text
      .split(/(?<=\.)\s+(?=[A-Z])|;\s*(?=[A-Z])/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  // If still one big blob, chunk every ~300 chars at a sentence boundary
  if (parts.length <= 1) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks: string[] = [];
    let current = "";
    for (const s of sentences) {
      if ((current + s).length > 300 && current.length > 0) {
        chunks.push(current.trim());
        current = s;
      } else {
        current += " " + s;
      }
    }
    if (current.trim()) chunks.push(current.trim());
    return chunks;
  }

  return parts;
}
