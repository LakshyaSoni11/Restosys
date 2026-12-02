'use client';

export interface TasteProfile {
  heat: number;
  allergies: string[];
}

export const ALLERGENS = [
  'Peanut',
  'Tree nut',
  'Dairy',
  'Gluten',
  'Shellfish',
  'Egg',
  'Soy',
  'Fish',
  'Sesame',
] as const;

export const DEFAULT_TASTE: TasteProfile = { heat: 3, allergies: [] };

const STORAGE_KEY = 'the-pass:taste';

export function readTasteProfile(): TasteProfile {
  if (typeof window === 'undefined') return DEFAULT_TASTE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TASTE;
    const parsed = JSON.parse(raw) as Partial<TasteProfile>;
    return {
      heat: Math.max(0, Math.min(5, Number(parsed.heat ?? DEFAULT_TASTE.heat))),
      allergies: Array.isArray(parsed.allergies)
        ? parsed.allergies.filter((value): value is string => typeof value === 'string')
        : [],
    };
  } catch {
    return DEFAULT_TASTE;
  }
}

export function saveTasteProfile(profile: TasteProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new Event('the-pass:taste'));
  } catch {
    return;
  }
}
