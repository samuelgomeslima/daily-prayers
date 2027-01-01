import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/contexts/auth-context';
import { createId } from '@/utils/create-id';
import { saveOnDevice } from '@/utils/device-data';
import {
  addChanges,
  currentRows,
  emptyData,
  emptySnapshot,
  fetchSnapshot,
  sendChanges,
  settleChanges,
  type Change,
  type DevotionData,
} from '@/utils/devotion-sync';
import { logFailure } from '@/utils/error-report';
import { readLegacyLifePlan, removeLegacyLifePlan } from '@/utils/legacy-life-plan';
import { addDays, toDayKey, type Practice } from '@/utils/life-plan';
import { reviewsKey } from '@/utils/month-review';
import { planChaplet, planChapletId, type PrayedChaplet } from '@/utils/rosary-counters';
import { getSupabase } from '@/utils/supabase';

/** Who the marks belong to while nobody is signed in. They move to the next account to enter. */
const GUEST = 'guest';
const HISTORY_DAYS = 62;
const RETRY_INTERVAL = 30_000;

const storageKey = (owner: string) => `@daily-prayers/devotion/${owner}`;

async function readData(owner: string): Promise<DevotionData> {
  const raw = await AsyncStorage.getItem(storageKey(owner));
  return raw ? (JSON.parse(raw) as DevotionData) : emptyData();
}

let storageQueue: Promise<unknown> = Promise.resolve();

// Runs one storage task at a time. None of them waits for the network.
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = storageQueue.then(task);
  storageQueue = result.catch(() => undefined);
  return result;
}

function updateData(owner: string, change: (data: DevotionData) => DevotionData) {
  return enqueue(async () => {
    const data = change(await readData(owner));
    await saveOnDevice(storageKey(owner), JSON.stringify(data));
    return data;
  });
}

/** Reads what the device has, bringing along what was marked before signing in. */
function loadData(owner: string) {
  return enqueue(async () => {
    let data = await readData(owner);
    let legacy: Change[] = [];

    try {
      legacy = await readLegacyLifePlan();
    } catch (error) {
      logFailure('Não foi possível ler o plano de vida antigo.', error);
    }

    const guestData = owner === GUEST ? emptyData() : await readData(GUEST);
    // What a guest unmarked was never in the account, so it must not erase anything there.
    const guest = Object.values(guestData.pending).filter((change) => !change.remove);

    if (guest.length + legacy.length > 0) {
      data = addChanges(data, [...guest, ...legacy]);
      await saveOnDevice(storageKey(owner), JSON.stringify(data));

      if (guest.length > 0) {
        await AsyncStorage.removeItem(storageKey(GUEST));
      }

      await removeLegacyLifePlan();
    }

    return data;
  });
}

/** After signing out, only what the account has not received yet stays on the device. */
function forgetData(owner: string) {
  return enqueue(async () => {
    await AsyncStorage.removeItem(reviewsKey(owner));
    const { pending } = await readData(owner);

    if (Object.keys(pending).length > 0) {
      const data: DevotionData = { rows: emptySnapshot(), pending };
      await saveOnDevice(storageKey(owner), JSON.stringify(data));
    } else {
      await AsyncStorage.removeItem(storageKey(owner));
    }
  });
}

function useToday() {
  const [today, setToday] = useState(() => toDayKey(new Date()));

  useEffect(() => {
    const update = () => setToday(toDayKey(new Date()));
    const timer = setInterval(update, 60_000);
    const subscription = AppState.addEventListener('change', update);

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return today;
}

function useDevotionState() {
  const { user, isInitializing } = useAuth();
  const userId = user?.id ?? null;
  const owner = userId ?? (isInitializing ? null : GUEST);
  const today = useToday();

  const [loaded, setLoaded] = useState<{ owner: string; data: DevotionData } | null>(null);
  const [problem, setProblem] = useState<'offline' | 'storage' | null>(null);
  const ownerRef = useRef<string | null>(null);
  const syncRef = useRef<Promise<void>>(Promise.resolve());

  const show = useCallback((from: string, data: DevotionData) => {
    if (ownerRef.current === from) {
      setLoaded({ owner: from, data });
    }
  }, []);

  /** Sends what is waiting and, when asked, brings what other devices saved. */
  const sync = useCallback(
    (refresh: boolean) => {
      if (!userId) {
        return Promise.resolve();
      }

      const task = syncRef.current.then(async () => {
        let failure: unknown = null;

        try {
          const waiting = Object.values((await enqueue(() => readData(userId))).pending);

          if (waiting.length > 0) {
            const { sent, rejected, error } = await sendChanges(getSupabase(), userId, waiting);
            const settled = await updateData(userId, (data) => {
              const next = settleChanges(data, sent, rejected);
              return ownerRef.current === userId ? next : { ...next, rows: emptySnapshot() };
            });
            show(userId, settled);
            failure = error;
          }

          if (refresh && !failure) {
            const since = addDays(toDayKey(new Date()), -HISTORY_DAYS);
            const rows = await fetchSnapshot(getSupabase(), userId, since);

            // Signing out meanwhile already cleared this device; do not fill it again.
            if (ownerRef.current === userId) {
              show(userId, await updateData(userId, (data) => ({ ...data, rows })));
            }
          }
        } catch (error) {
          failure = error;
        }

        if (failure) {
          logFailure('Não foi possível sincronizar as marcações.', failure);
        }

        if (ownerRef.current === userId) {
          setProblem(failure ? 'offline' : null);
        }
      });

      syncRef.current = task;
      return task;
    },
    [show, userId],
  );

  useEffect(() => {
    const previous = ownerRef.current;
    ownerRef.current = owner;
    setProblem(null);

    if (!owner) {
      return;
    }

    if (previous && previous !== GUEST && previous !== owner) {
      forgetData(previous).catch((error) =>
        logFailure('Não foi possível limpar as marcações deste aparelho.', error),
      );
    }

    loadData(owner)
      .catch((error) => {
        logFailure('Não foi possível ler as marcações deste aparelho.', error);
        return emptyData();
      })
      .then((data) => {
        show(owner, data);
        void sync(true);
      });
  }, [owner, show, sync]);

  // Coming back to the app may mean that the internet is back or that another device was used.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void sync(true);
      }
    });

    return () => subscription.remove();
  }, [sync]);

  // The internet may also come back with the app open, so keep trying while something waits.
  useEffect(() => {
    if (problem !== 'offline') {
      return;
    }

    const timer = setInterval(() => void sync(true), RETRY_INTERVAL);
    return () => clearInterval(timer);
  }, [problem, sync]);

  const save = useCallback(
    async (changes: Change[]) => {
      if (!owner || changes.length === 0) {
        return;
      }

      // The screen answers at once; the device is the one that has to keep up.
      setLoaded((current) =>
        current?.owner === owner
          ? { owner, data: addChanges(current.data, changes) }
          : current,
      );

      try {
        await updateData(owner, (data) => addChanges(data, changes));
      } catch (error) {
        logFailure('Não foi possível guardar a marcação neste aparelho.', error);

        if (ownerRef.current === owner) {
          setProblem('storage');
        }
        return;
      }

      void sync(false);
    },
    [owner, sync],
  );

  const data = loaded && loaded.owner === owner ? loaded.data : null;
  const rows = useMemo(() => (data ? currentRows(data) : emptySnapshot()), [data]);
  const massDays = useMemo(() => Object.keys(rows.mass_attendances).sort(), [rows]);
  const confessionDays = useMemo(() => Object.keys(rows.confessions).sort(), [rows]);

  const marksByPractice = useMemo(() => {
    const result: Record<string, string[]> = {};

    for (const mark of Object.values(rows.life_plan_marks)) {
      (result[mark.practice_id] ??= []).push(mark.done_on);
    }

    return result;
  }, [rows]);

  const prayersByDay = useMemo(() => {
    const result: Record<string, string[]> = {};

    for (const mark of Object.values(rows.prayer_marks)) {
      (result[mark.prayed_on] ??= []).push(mark.prayer_id);
    }

    return result;
  }, [rows]);

  const practices = useMemo(() => Object.values(rows.life_plan_practices), [rows]);

  const setMass = useCallback(
    (day: string, attended: boolean) =>
      save([
        { id: createId(), table: 'mass_attendances', row: { attended_on: day }, remove: !attended },
      ]),
    [save],
  );

  const setConfession = useCallback(
    (day: string, confessed: boolean) =>
      save([
        { id: createId(), table: 'confessions', row: { confessed_on: day }, remove: !confessed },
      ]),
    [save],
  );

  /** What marking the plan adds to the rosary counter, or removes from it, and is not sent yet. */
  const chapletChanges = useMemo(
    () =>
      Object.values(data?.pending ?? {}).filter(
        (change): change is Change<'rosary_completions'> => change.table === 'rosary_completions',
      ),
    [data],
  );

  /** Adds a chaplet that is in no practice of the plan to the rosary counter, or removes it. */
  const setChaplet = useCallback(
    (chaplet: PrayedChaplet, prayed: boolean) =>
      save([{ id: createId(), table: 'rosary_completions', row: chaplet, remove: !prayed }]),
    [save],
  );

  const setPrayer = useCallback(
    (day: string, prayerId: string, prayed: boolean) =>
      save([
        {
          id: createId(),
          table: 'prayer_marks',
          row: { prayed_on: day, prayer_id: prayerId },
          remove: !prayed,
        },
      ]),
    [save],
  );

  /** Marks or unmarks a practice. When it is a chaplet, the rosary counter follows. */
  const setPracticeMarks = useCallback(
    (practice: Practice, days: string[], done: boolean, prayedChaplet?: string) =>
      save(
        days.flatMap((day): Change[] => {
          const now = new Date();
          const mark: Change = {
            id: createId(),
            table: 'life_plan_marks',
            row: { practice_id: practice.id, done_on: day },
            remove: !done,
          };
          // The title may have changed since it was marked, so unmarking does not depend on it.
          const chaplet = done
            ? planChaplet(practice, day, now, prayedChaplet)
            : {
                id: planChapletId(practice.id, day),
                chaplet_id: '',
                quantity: 1,
                prayed_at: now.toISOString(),
              };

          return chaplet
            ? [mark, { id: createId(), table: 'rosary_completions', row: chaplet, remove: !done }]
            : [mark];
        }),
      ),
    [save],
  );

  const savePractice = useCallback(
    (practice: Practice) =>
      save([{ id: createId(), table: 'life_plan_practices', row: practice, remove: false }]),
    [save],
  );

  const removePractice = useCallback(
    (practice: Practice) =>
      save([{ id: createId(), table: 'life_plan_practices', row: practice, remove: true }]),
    [save],
  );

  const refresh = useCallback(() => sync(true), [sync]);

  return {
    /** False until the marks on the device are read, and always while rendering on the server. */
    isReady: data !== null,
    isSignedIn: Boolean(userId),
    problem,
    today,
    massDays,
    confessionDays,
    prayersByDay,
    practices,
    marksByPractice,
    chapletChanges,
    setMass,
    setConfession,
    setChaplet,
    setPrayer,
    setPracticeMarks,
    savePractice,
    removePractice,
    refresh,
  };
}

type DevotionValue = ReturnType<typeof useDevotionState>;

const DevotionContext = createContext<DevotionValue | undefined>(undefined);

export function DevotionProvider({ children }: { children: ReactNode }) {
  return <DevotionContext.Provider value={useDevotionState()}>{children}</DevotionContext.Provider>;
}

export function useDevotion() {
  const context = useContext(DevotionContext);

  if (!context) {
    throw new Error('useDevotion deve ser usado dentro de um DevotionProvider.');
  }

  return context;
}
