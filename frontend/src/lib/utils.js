import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utilitaire pour combiner facilement les classes Tailwind conditionnelles
 */
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
