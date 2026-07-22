import { type ClassValue, clsx } from "clsx";

/**
 * Lightweight class name merger.
 * Uses clsx for conditional classes.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
