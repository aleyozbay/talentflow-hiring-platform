// This file is for shared utility functions.
// Example:
// export const formatCurrency = (amount: number) => { ... }; 

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
} 