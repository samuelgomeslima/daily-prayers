import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { getSupabase } from '@/utils/supabase';

type ConfessionData = {
  userId: string;
  /** "YYYY-MM-DD", most recent first. */
  dates: string[];
  reminderEnabled: boolean;
  emailEnabled: boolean;
};

async function fetchConfessions(userId: string): Promise<ConfessionData> {
  const supabase = getSupabase();
  const [confessions, settings] = await Promise.all([
    supabase
      .from('confessions')
      .select('confessed_on')
      .order('confessed_on', { ascending: false }),
    supabase.from('confession_settings').select('reminder_enabled, email_enabled').maybeSingle(),
  ]);
  const error = confessions.error ?? settings.error;

  if (error) {
    throw error;
  }

  return {
    userId,
    dates: (confessions.data ?? []).map((row) => row.confessed_on as string),
    reminderEnabled: settings.data?.reminder_enabled ?? true,
    emailEnabled: settings.data?.email_enabled ?? false,
  };
}

/** Confession dates and monthly reminder of the signed-in person. Call `reload` to fetch them. */
export function useConfessions() {
  const { user, isInitializing } = useAuth();
  const userId = user?.id ?? null;
  const [data, setData] = useState<ConfessionData | null>(null);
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
    // An older answer must not replace a newer one, nor reach another person's screen.
    const isCurrent = () => request === requestRef.current && activeUserRef.current === userId;

    try {
      const next = await fetchConfessions(userId);

      if (isCurrent()) {
        setData(next);
        setError(null);
      }
    } catch (caught) {
      console.warn('Não foi possível carregar as confissões.', caught);

      if (isCurrent()) {
        setError('Não foi possível carregar suas confissões. Verifique sua internet.');
      }
    }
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
      console.warn('Não foi possível salvar a alteração.', caught);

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

  const current = data?.userId === userId ? data : null;

  return {
    isInitializing,
    isSignedIn: Boolean(userId),
    dates: current?.dates ?? null,
    reminderEnabled: current?.reminderEnabled ?? true,
    emailEnabled: current?.emailEnabled ?? false,
    error,
    isBusy,
    reload,
    record: (date: string) =>
      change((id) =>
        getSupabase()
          .from('confessions')
          .upsert(
            { user_id: id, confessed_on: date },
            { onConflict: 'user_id,confessed_on', ignoreDuplicates: true },
          ),
      ),
    remove: (date: string) =>
      change((id) =>
        getSupabase().from('confessions').delete().eq('user_id', id).eq('confessed_on', date),
      ),
    setReminderEnabled: (enabled: boolean) =>
      change((id) =>
        getSupabase().from('confession_settings').upsert({ user_id: id, reminder_enabled: enabled }),
      ),
    setEmailEnabled: (enabled: boolean) =>
      change((id) =>
        getSupabase().from('confession_settings').upsert({ user_id: id, email_enabled: enabled }),
      ),
  };
}

export type Confessions = ReturnType<typeof useConfessions>;
