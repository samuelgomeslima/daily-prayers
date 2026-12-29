import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { postToAi, SessionExpiredError } from '@/utils/ai-request';
import { searchNotes } from '@/utils/notes-search';

export const MAX_SEARCH_LENGTH = 200;

type RelatedWords = {
  /** Whose search this is, and for what. It stops counting as soon as either changes. */
  userId: string;
  query: string;
  terms: string[];
  notice: string | null;
};

/**
 * Searches the notes by meaning. Only the search goes to the AI, which answers with related
 * words. The notes are compared with them here, on the device.
 */
export function useNotesSearch<T extends { title: string; content: string }>(
  notes: T[],
  searchTerm: string,
) {
  const { token, user, signOut } = useAuth();
  const { t, language } = useLanguage();
  const userId = user?.id;
  const query = searchTerm.trim();
  const [related, setRelated] = useState<RelatedWords | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const current = related && related.userId === userId && related.query === query ? related : null;

  const results = useMemo(
    () => (current ? searchNotes(notes, current.query, current.terms, language) : null),
    [current, language, notes],
  );

  const search = useCallback(async () => {
    if (!query || !userId || isSearching) {
      return;
    }

    if (!token) {
      setRelated({
        userId,
        query,
        terms: [],
        notice: t('Sem conexão com sua conta agora. Estas anotações têm as palavras da sua busca.'),
      });
      return;
    }

    setIsSearching(true);

    try {
      const answer = await postToAi<{ terms: string[]; help?: string }>('notes-search', token, { query });
      setRelated({ userId, query, terms: answer.terms, notice: answer.help ?? null });
    } catch (error) {
      if (error instanceof SessionExpiredError) {
        await signOut().catch(() => undefined);
        return;
      }

      const reason = error instanceof Error ? error.message : 'A IA não respondeu agora.';
      setRelated({
        userId,
        query,
        terms: [],
        notice: `${t(reason)} ${t('Por enquanto, a busca usou só as palavras que você escreveu.')}`,
      });
    } finally {
      setIsSearching(false);
    }
  }, [isSearching, query, signOut, t, token, userId]);

  return { results, notice: current?.notice ?? null, isSearching, search };
}
