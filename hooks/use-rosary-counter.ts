import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/contexts/auth-context';
import { saveOnDevice } from '@/utils/device-data';
import { countRosaries, type PrayedChaplet, quantityOf } from '@/utils/rosary-counters';
import { getSupabase } from '@/utils/supabase';

type Completion = PrayedChaplet;

// Only identifies a row, so that sending the same rosary twice does not count it twice.
export function createId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    return (char === 'x' ? random : (random % 4) + 8).toString(16);
  });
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

const PAGE_SIZE = 1000;

/**
 * Each rosary, or only those since the given moment, after sending the ones that waited on the
 * device. Supabase returns at most 1000 rows per request, so longer lists come in pages.
 */
export async function fetchRosaries(userId: string, since?: Date): Promise<Completion[]> {
  await sendPending(userId);

  const rosaries: Completion[] = [];

  for (;;) {
    let query = getSupabase()
      .from('rosary_completions')
      .select('id, chaplet_id, quantity, prayed_at')
      .eq('user_id', userId);

    if (since) {
      query = query.gte('prayed_at', since.toISOString());
    }

    const { data, error } = await query
      .order('prayed_at', { ascending: false })
      .order('id')
      .range(rosaries.length, rosaries.length + PAGE_SIZE - 1);

    if (error) {
      throw error;
    }

    rosaries.push(...(data as Completion[]));

    if (data.length < PAGE_SIZE) {
      return rosaries;
    }
  }
}

/**
 * Rosaries prayed by the signed-in person. Each one is kept on the device until the database
 * confirms it, so a rosary prayed without internet is sent the next time the counter loads.
 */
export function useRosaryCounter() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [synced, setSynced] = useState<Completion[] | null>(null);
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
        let fetched: Completion[] | null = null;
        const known = await readPending(userId);

        // Shows what the device already knows; the network may take long to answer or fail.
        if (activeUserRef.current === userId) {
          setPending(known);
        }

        try {
          await change?.(userId);
          fetched = await fetchRosaries(userId);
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

        if (fetched) {
          setSynced(fetched);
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
    async (chapletId: string) => {
      if (!userId) {
        return;
      }

      const completion: Completion = {
        id: createId(),
        chaplet_id: chapletId,
        quantity: quantityOf(chapletId),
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
    () => (synced ? countRosaries([...synced, ...pending], new Date()) : null),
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
