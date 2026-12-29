export function searchNotes<T extends { title: string; content: string }>(
  notes: T[],
  query: string,
  relatedWords: string[],
): { note: T; words: string[] }[];
