import type { Language } from '@/utils/languages';

export function searchNotes<T extends { title: string; content: string }>(
  notes: T[],
  query: string,
  relatedWords: string[],
  language?: Language,
): { note: T; words: string[] }[];
