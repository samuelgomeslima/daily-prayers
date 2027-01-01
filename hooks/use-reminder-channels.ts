import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { logFailure } from '@/utils/error-report';
import { getSupabase } from '@/utils/supabase';

/** The answer of reminder_channels() in the database. */
type Channels = {
  telegramAvailable: boolean;
  telegramLinked: boolean;
  emailAvailable: boolean;
  emailEnabled: boolean;
};

/** How the monthly confession reminder reaches the signed-in person outside the app. */
export function useReminderChannels() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [data, setData] = useState<{ userId: string; channels: Channels } | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const activeUserRef = useRef(userId);
  const requestRef = useRef(0);

  useEffect(() => {
    activeUserRef.current = userId;
    setHasError(false);
  }, [userId]);

  const reload = useCallback(async () => {
    if (!userId) {
      return;
    }

    const request = ++requestRef.current;
    const { data: channels, error } = await getSupabase().rpc('reminder_channels');

    // An older answer must not replace a newer one, nor reach another person's screen.
    if (request !== requestRef.current || activeUserRef.current !== userId) {
      return;
    }

    if (error) {
      logFailure('Não foi possível carregar os lembretes.', error);
      return;
    }

    setData({ userId, channels: channels as Channels });
  }, [userId]);

  /** Runs one change. Returns its data, or null when it fails or the account changed. */
  const change = async <T,>(
    action: (id: string) => PromiseLike<{ data: T | null; error: unknown }>,
  ): Promise<T | null> => {
    if (!userId) {
      return null;
    }

    setIsBusy(true);
    setHasError(false);

    try {
      const result = await action(userId);

      if (result.error) {
        throw result.error;
      }

      await reload();
      // The link of one account must never show on the screen of another.
      return activeUserRef.current === userId ? result.data : null;
    } catch (caught) {
      logFailure('Não foi possível mudar os lembretes.', caught);

      if (activeUserRef.current === userId) {
        setHasError(true);
      }

      return null;
    } finally {
      setIsBusy(false);
    }
  };

  return {
    channels: data && data.userId === userId ? data.channels : null,
    hasError,
    isBusy,
    reload,
    /** Address that opens the bot, valid for 15 minutes. */
    createTelegramLink: () =>
      change<string>(() => getSupabase().rpc('create_telegram_link')),
    disconnectTelegram: () => change<null>(() => getSupabase().rpc('disconnect_telegram')),
    setEmailEnabled: (enabled: boolean) =>
      change<null>((id) =>
        getSupabase().from('confession_settings').upsert({ user_id: id, email_enabled: enabled }),
      ),
  };
}
