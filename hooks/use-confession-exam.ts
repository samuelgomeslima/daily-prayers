import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { saveOnDevice } from '@/utils/device-data';
import { toDateKey } from '@/utils/confession-dates';
import { logFailure } from '@/utils/error-report';

type Exam = {
  marked: string[];
  note: string;
  /** Day of the last change, "YYYY-MM-DD". */
  updatedOn: string;
};

const EMPTY: Exam = { marked: [], note: '', updatedOn: '' };

const GUEST = 'guest';

const examKey = (owner: string) => `@daily-prayers/confession-exam/${owner}`;

async function readExam(owner: string): Promise<Exam> {
  try {
    const raw = await AsyncStorage.getItem(examKey(owner));
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Exam>) } : EMPTY;
  } catch (error) {
    logFailure('Não foi possível ler o exame.', error);
    return EMPTY;
  }
}

/**
 * Reads the exam of the owner. One prepared before signing in follows the person into the
 * account, so that it is still there for the confession and is really erased afterwards.
 */
async function openExam(owner: string): Promise<Exam> {
  const own = await readExam(owner);

  if (owner === GUEST) {
    return own;
  }

  const guest = await readExam(GUEST);

  if (guest === EMPTY) {
    return own;
  }

  const merged: Exam = {
    marked: [...new Set([...own.marked, ...guest.marked])],
    note: [own.note, guest.note].filter(Boolean).join('\n'),
    updatedOn: own.updatedOn > guest.updatedOn ? own.updatedOn : guest.updatedOn,
  };

  await saveOnDevice(examKey(owner), JSON.stringify(merged));
  await AsyncStorage.removeItem(examKey(GUEST));
  return merged;
}

// Everything that touches the saved exams, in order, so that a slow write never brings back
// what was erased.
let storageQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = storageQueue.then(task);
  storageQueue = result.catch(() => undefined);
  return result;
}

/**
 * Examination of conscience in progress. It is kept on this device only and must never be sent
 * to the database, the AI assistants or logs.
 */
export function useConfessionExam() {
  const { user, isInitializing } = useAuth();
  const owner = user?.id ?? (isInitializing ? null : GUEST);
  const [loaded, setLoaded] = useState<{ owner: string; exam: Exam } | null>(null);
  const [hasError, setHasError] = useState(false);
  const examRef = useRef<{ owner: string; exam: Exam } | null>(null);

  useEffect(() => {
    let isActive = true;
    examRef.current = null;

    if (owner) {
      enqueue(() => openExam(owner))
        .then((exam) => {
          if (isActive) {
            examRef.current = { owner, exam };
            setLoaded(examRef.current);
          }
        })
        .catch(() => {
          if (isActive) {
            setHasError(true);
          }
        });
    }

    return () => {
      isActive = false;
    };
  }, [owner]);

  const save = useCallback((change: (exam: Exam) => Exam) => {
    const current = examRef.current;

    if (!current) {
      return;
    }

    const next = { owner: current.owner, exam: change(current.exam) };
    examRef.current = next;
    setLoaded(next);

    const key = examKey(next.owner);
    const isEmpty = next.exam.marked.length === 0 && next.exam.note === '';

    enqueue(() =>
      isEmpty ? AsyncStorage.removeItem(key) : saveOnDevice(key, JSON.stringify(next.exam)),
    )
      .then(() => setHasError(false))
      .catch(() => setHasError(true));
  }, []);

  const toggle = useCallback(
    (id: string) =>
      save((exam) => ({
        ...exam,
        marked: exam.marked.includes(id)
          ? exam.marked.filter((item) => item !== id)
          : [...exam.marked, id],
        updatedOn: toDateKey(new Date()),
      })),
    [save],
  );

  const setNote = useCallback(
    (note: string) => save((exam) => ({ ...exam, note, updatedOn: toDateKey(new Date()) })),
    [save],
  );

  const clear = useCallback(() => save(() => EMPTY), [save]);

  /** Erases the exam once confessed, but keeps one started after that confession. */
  const clearIfConfessedOn = useCallback(
    (date: string) => save((exam) => (date >= exam.updatedOn ? EMPTY : exam)),
    [save],
  );

  const exam = loaded?.owner === owner ? loaded.exam : EMPTY;

  return {
    isReady: loaded !== null && loaded.owner === owner,
    marked: exam.marked,
    note: exam.note,
    hasError,
    toggle,
    setNote,
    clear,
    clearIfConfessedOn,
  };
}

export type ConfessionExam = ReturnType<typeof useConfessionExam>;
