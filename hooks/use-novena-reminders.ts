import { useCallback, useEffect, useRef, useState } from 'react';

import type { Novena } from '@/constants/novenas';
import { useAuth } from '@/contexts/auth-context';
import { logFailure } from '@/utils/error-report';
import { fromRow, type NovenaReminderRow, toRow } from '@/utils/novena-reminders';
import { getSupabase } from '@/utils/supabase';

/** The novenas of which the signed-in person wants a reminder. Call `reload` to fetch them. */
export function useNovenaReminders() {
  const { user, isInitializing } = useAuth();
  const userId = user?.id ?? null;
  const [data, setData] = useState<{ userId: string; novenas: Novena[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const activeUserRef = useRef(userId);
  const requestRef = useRef(0);

  useEffect(() => {
    activeUserRef.current = userId;
    setError(null);
    setIsBusy(false);
  }, [userId]);

  const reload = useCallback(async () => {
    if (!userId) {
      return;
    }

    const request = ++requestRef.current;
    const { data: rows, error: failure } = await getSupabase()
      .from('novena_reminders')
      .select('novena_id, title, feast_month, feast_day, easter_offset');

    // An older answer must not replace a newer one, nor reach another person's screen.
    if (request !== requestRef.current || activeUserRef.current !== userId) {
      return;
    }

    if (failure) {
      logFailure('Não foi possível carregar os lembretes de novenas.', failure);
      setError('Não foi possível carregar seus lembretes. Verifique sua internet.');
      return;
    }

    setData({ userId, novenas: (rows as NovenaReminderRow[]).map(fromRow) });
    setError(null);
  }, [userId]);

  const change = async (action: (id: string) => PromiseLike<{ error: unknown }>) => {
    if (!userId) {
      return false;
    }

    setIsBusy(true);
    setError(null);

    try {
      const result = await action(userId);

      if (result.error) {
        throw result.error;
      }

      await reload();
      return true;
    } catch (caught) {
      logFailure('Não foi possível salvar o lembrete.', caught);

      if (activeUserRef.current === userId) {
        setError('Não foi possível salvar. Verifique sua internet e tente novamente.');
      }

      return false;
    } finally {
      if (activeUserRef.current === userId) {
        setIsBusy(false);
      }
    }
  };

  return {
    isInitializing,
    isSignedIn: Boolean(userId),
    /** Null until they arrive. */
    novenas: data && data.userId === userId ? data.novenas : null,
    error,
    isBusy,
    reload,
    add: (novena: Novena) =>
      change((id) =>
        getSupabase()
          .from('novena_reminders')
          .upsert(
            { ...toRow(novena), user_id: id },
            { onConflict: 'user_id,novena_id', ignoreDuplicates: true },
          ),
      ),
    remove: (novenaId: string) =>
      change((id) =>
        getSupabase()
          .from('novena_reminders')
          .delete()
          .eq('user_id', id)
          .eq('novena_id', novenaId),
      ),
  };
}
