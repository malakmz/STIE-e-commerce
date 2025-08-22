// src/lib/utils.ts
import { type ClassValue } from "clsx";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


export function pickImageSrc(
  value: string | string[] | null | undefined,
  fallback = "/images/home/placeholder.png"
): string {
  if (!value) return fallback;

  // If already an array, pick first
  if (Array.isArray(value)) return value[0] ?? fallback;

  // If it's a JSON string of an array, parse then pick first
  const s = value.trim();
  if (s.startsWith("[")) {
    try {
      const arr = JSON.parse(s);
      if (Array.isArray(arr) && arr[0]) return String(arr[0]);
    } catch {/* ignore */}
    return fallback;
  }

  // Otherwise assume it's a single URL/path string
  return s || fallback;
}
