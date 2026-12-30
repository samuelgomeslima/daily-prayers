import { buildApiUrl } from '@/utils/api-endpoint';
import type { Language } from '@/utils/languages';

/** The id of a kind of chaplet or of a practice of the plan. */
export type SiriTarget = { chaplet: string } | { practice: string };

/** The address that a shortcut opens to record something, or null if the app has no server set. */
export function siriLink(key: string, target: SiriTarget, language: Language): string | null {
  const base = buildApiUrl('/siri');
  // The key goes last, so that the start of the link tells one from another.
  return base && `${base}?${new URLSearchParams({ ...target, lang: language, key })}`;
}
