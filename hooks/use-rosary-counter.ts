import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/contexts/auth-context';
import { saveOnDevice } from '@/utils/device-data';
import { getSupabase } from '@/utils/supabase';

type RosaryStats = {
  total: number;
  today: number;
  thisMonth: number;
};

type Completion = {
  id: string;
  chaplet_id: string;
  quantity: number;
  prayed_at: string;
};

// Only identifies a row, so that sending the same rosary twice does not count it twice.
export function createId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    return (char === 'x' ? random : (random % 4) + 8).toString(16);
  });
}

function deviceTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
}

const pendingKey = (userId: string) => `@daily-prayers/pending-rosaries/${userId}`;

async function readPending(userId: string): Promise<Completion[]> {
  try {
    const raw = await AsyncStorage.getItem(pendingKey(userId));
    return raw ? (JSON.parse(raw) as Completion[]) : [];
  } catch (error) {
    console.warn('Não foi possível ler os terços pendentes.', error);
    return [];
  }
}

let storageQueue: Promise<unknown> = Promise.resolve();

// Changes the list kept on the device, one at a time. It never waits for the network, so a
// rosary is safe as soon as it is prayed, even while an earlier request is still running.
function updatePending(userId: string, change: (pending: Completion[]) => Completion[]) {
  const task = storageQueue.then(async () => {
    const pending = change(await readPending(userId));

    if (pending.length > 0) {
      await saveOnDevice(pendingKey(userId), JSON.stringify(pending));
    } else {
      await AsyncStorage.removeItem(pendingKey(userId));
    }

    return pending;
  });

  storageQueue = task.catch(() => undefined);
  return task;
}

const sumQuantity = (items: Completion[]) => items.reduce((sum, item) => sum + item.quantity, 0);

const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const isSameDay = (a: Date, b: Date) => isSameMonth(a, b) && a.getDate() === b.getDate();

/**
 * Adds the rosaries still waiting for the internet to the last numbers from the database.
 * Both are placed by date, because the day or month may turn while the phone is offline.
 */
function combineStats(stats: RosaryStats, fetchedAt: Date, pending: Completion[]): RosaryStats {
  const now = new Date();
  const prayedAt = (item: Completion) => new Date(item.prayed_at);

  return {
    total: stats.total + sumQuantity(pending),
    today:
      (isSameDay(fetchedAt, now) ? stats.today : 0) +
      sumQuantity(pending.filter((item) => isSameDay(prayedAt(item), now))),
    thisMonth:
      (isSameMonth(fetchedAt, now) ? stats.thisMonth : 0) +
      sumQuantity(pending.filter((item) => isSameMonth(prayedAt(item), now))),
  };
}

async function sendPending(userId: string) {
  const pending = await readPending(userId);

  if (pending.length === 0) {
    return;
  }

  const { error } = await getSupabase()
    .from('rosary_completions')
    .upsert(
      pending.map((item) => ({ ...item, user_id: userId })),
      { onConflict: 'id', ignoreDuplicates: true },
    );

  if (error) {
    throw error;
  }

  const sentIds = new Set(pending.map((item) => item.id));
  await updatePending(userId, (current) => current.filter((item) => !sentIds.has(item.id)));
}

/** Each rosary since the given moment, after sending the ones that waited on the device. */
export async function fetchRosariesSince(userId: string, since: Date) {
  await sendPending(userId);

  const { data, error } = await getSupabase()
    .from('rosary_completions')
    .select('chaplet_id, quantity, prayed_at')
    .eq('user_id', userId)
    .gte('prayed_at', since.toISOString())
    .order('prayed_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data as Omit<Completion, 'id'>[];
}

async function fetchStats(): Promise<RosaryStats> {
  const { data, error } = await getSupabase()
    .rpc('rosary_stats', { p_timezone: deviceTimeZone() })
    .single<{ total: number; today: number; this_month: number }>();

  if (error) {
    throw error;
  }

  return { total: data.total, today: data.today, thisMonth: data.this_month };
}

/**
 * Rosaries prayed by the signed-in person. Each one is kept on the device until the database
 * confirms it, so a rosary prayed without internet is sent the next time the counter loads.
 */
export function useRosaryCounter() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [synced, setSynced] = useState<{ stats: RosaryStats; fetchedAt: Date } | null>(null);
  const [pending, setPending] = useState<Completion[]>([]);
  const [hasError, setHasError] = useState(false);
  const [lastId, setLastId] = useState<string | null>(null);
  const activeUserRef = useRef<string | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  // Talks to the database one step at a time and then refreshes the numbers shown on screen.
  const run = useCallback(
    (change?: (id: string) => Promise<void>) => {
      if (!userId) {
        return Promise.resolve();
      }

      const task = queueRef.current.then(async () => {
        let failed = false;
        let nextStats: RosaryStats | null = null;
        const known = await readPending(userId);

        // Shows what the device already knows; the network may take long to answer or fail.
        if (activeUserRef.current === userId) {
          setPending(known);
        }

        try {
          await change?.(userId);
          await sendPending(userId);
          nextStats = await fetchStats();
        } catch (error) {
          failed = true;
          console.warn('Não foi possível sincronizar os terços.', error);
        }

        const stillPending = await readPending(userId);

        if (activeUserRef.current !== userId) {
          return;
        }

        setHasError(failed);
        setPending(stillPending);

        if (nextStats) {
          setSynced({ stats: nextStats, fetchedAt: new Date() });
        }
      });

      queueRef.current = task;
      return task;
    },
    [userId],
  );

  useEffect(() => {
    activeUserRef.current = userId;
    setSynced(null);
    setPending([]);
    setHasError(false);
    setLastId(null);
    void run();
  }, [run, userId]);

  // Coming back to the app may mean a new day, or that the internet is back.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void run();
      }
    });

    return () => subscription.remove();
  }, [run]);

  const record = useCallback(
    async (chapletId: string, quantity = 1) => {
      if (!userId) {
        return;
      }

      const completion: Completion = {
        id: createId(),
        chaplet_id: chapletId,
        quantity,
        prayed_at: new Date().toISOString(),
      };

      let nextPending: Completion[];

      try {
        nextPending = await updatePending(userId, (current) => [...current, completion]);
      } catch (error) {
        console.warn('Não foi possível guardar o terço neste aparelho.', error);
        setHasError(true);
        return;
      }

      if (activeUserRef.current === userId) {
        setPending(nextPending);
        setLastId(completion.id);
      }

      // The rosary is safe on the device; sending it must not hold the screen.
      void run();
    },
    [run, userId],
  );

  const undoLast = useCallback(() => {
    if (!lastId) {
      return Promise.resolve();
    }

    return run(async (id) => {
      await updatePending(id, (current) => current.filter((item) => item.id !== lastId));

      const { error } = await getSupabase().from('rosary_completions').delete().eq('id', lastId);

      if (error) {
        throw error;
      }

      setLastId(null);
    });
  }, [lastId, run]);

  const stats = useMemo(
    () => (synced ? combineStats(synced.stats, synced.fetchedAt, pending) : null),
    [pending, synced],
  );

  return {
    isSignedIn: Boolean(userId),
    stats,
    hasPending: pending.length > 0,
    hasError,
    canUndo: lastId !== null,
    record,
    undoLast,
    retry: run as () => Promise<void>,
  };
}

export type RosaryCounter = ReturnType<typeof useRosaryCounter>;
