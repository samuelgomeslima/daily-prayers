import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { getSupabase } from '@/utils/supabase';

const deviceTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The key that lets the Siri shortcuts of the signed-in person record in their account. */
export function useSiriKey() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [data, setData] = useState<{ userId: string; key: string | null } | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const activeUserRef = useRef(userId);

  const run = useCallback(
    async (action: () => PromiseLike<{ data: string | null; error: unknown }>) => {
      if (!userId) {
        return;
      }

      setIsBusy(true);
      setHasError(false);

      const { data: key, error } = await action();

      // The key of one account must never show on the screen of another.
      if (activeUserRef.current !== userId) {
        return;
      }

      setIsBusy(false);

      if (error) {
        console.warn('Não foi possível acessar a chave da Siri.', error);
        setHasError(true);
      } else {
        setData({ userId, key });
      }
    },
    [userId],
  );

  const reload = useCallback(() => run(() => getSupabase().rpc('siri_key')), [run]);

  useEffect(() => {
    activeUserRef.current = userId;
    void reload();
  }, [reload, userId]);

  return {
    /** Undefined until it is known, and null when there is none. */
    key: data && data.userId === userId ? data.key : undefined,
    hasError,
    isBusy,
    reload,
    /** Also replaces the key in use, whose links stop working. */
    create: () =>
      run(() => getSupabase().rpc('create_siri_key', { p_timezone: deviceTimezone() })),
    remove: () => run(() => getSupabase().rpc('remove_siri_key')),
  };
}
