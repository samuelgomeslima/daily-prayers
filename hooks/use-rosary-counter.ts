import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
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
function createId() {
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
      await AsyncStorage.setItem(pendingKey(userId), JSON.stringify(pending));
    } else {
      await AsyncStorage.removeItem(pendingKey(userId));
    }

    return pending;
  });

  storageQueue = task.catch(() => undefined);
  return task;
}

const sumQuantity = (items: Completion[]) => items.reduce((sum, item) => sum + item.quantity, 0);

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
  const [stats, setStats] = useState<RosaryStats | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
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

        try {
          await change?.(userId);
          await sendPending(userId);
          nextStats = await fetchStats();
        } catch (error) {
          failed = true;
          console.warn('Não foi possível sincronizar os terços.', error);
        }

        const pending = await readPending(userId);

        if (activeUserRef.current !== userId) {
          return;
        }

        setHasError(failed);
        setPendingCount(sumQuantity(pending));

        if (nextStats) {
          setStats(nextStats);
        }
      });

      queueRef.current = task;
      return task;
    },
    [userId],
  );

  useEffect(() => {
    activeUserRef.current = userId;
    setStats(null);
    setPendingCount(0);
    setHasError(false);
    setLastId(null);
    void run();
  }, [run, userId]);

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

      try {
        await updatePending(userId, (pending) => [...pending, completion]);
      } catch (error) {
        console.warn('Não foi possível guardar o terço neste aparelho.', error);
        setHasError(true);
        return;
      }

      if (activeUserRef.current === userId) {
        setPendingCount((count) => count + quantity);
        setLastId(completion.id);
      }

      await run();
    },
    [run, userId],
  );

  const undoLast = useCallback(() => {
    if (!lastId) {
      return Promise.resolve();
    }

    return run(async (id) => {
      await updatePending(id, (pending) => pending.filter((item) => item.id !== lastId));

      const { error } = await getSupabase().from('rosary_completions').delete().eq('id', lastId);

      if (error) {
        throw error;
      }

      setLastId(null);
    });
  }, [lastId, run]);

  return {
    isSignedIn: Boolean(userId),
    stats,
    pendingCount,
    hasError,
    canUndo: lastId !== null,
    record,
    undoLast,
    retry: run as () => Promise<void>,
  };
}

export type RosaryCounter = ReturnType<typeof useRosaryCounter>;
