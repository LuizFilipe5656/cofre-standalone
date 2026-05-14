/**
 * Utilitários compartilhados.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina classes do Tailwind de forma inteligente:
 *  - aceita strings, objetos condicionais e arrays (clsx);
 *  - resolve conflitos entre utilitários (twMerge), p. ex. "p-2 p-4" -> "p-4".
 *
 * Use sempre que precisar montar `className` dinamicamente.
 *
 * @example
 *   cn("p-2", isActive && "bg-primary", className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
