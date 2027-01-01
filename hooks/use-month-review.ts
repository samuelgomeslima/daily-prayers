import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { readNovenaMark } from '@/constants/novenas';
import { findPrayer } from '@/constants/prayers';
import { ROSARY_COUNTERS } from '@/constants/rosary-sequences';
import { useAuth } from '@/contexts/auth-context';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { fetchRosaries } from '@/hooks/use-rosary-counter';
import { postToAi, SessionExpiredError } from '@/utils/ai-request';
import { saveOnDevice } from '@/utils/device-data';
import { logFailure } from '@/utils/error-report';
import { fromDayKey, toDayKey } from '@/utils/life-plan';
import { type Language, SOURCE_LANGUAGE } from '@/utils/languages';
import { buildMonthFacts, type MonthFacts, reviewMonths, reviewsKey } from '@/utils/month-review';
import { counterOf } from '@/utils/rosary-counters';

/** Those written before the app had other languages do not say theirs: it is Portuguese. */
type Review = { facts: MonthFacts; text: string; language?: Language };
type Reviews = Record<string, Review>;
type Rosaries = Parameters<typeof buildMonthFacts>[2]['rosaries'];

/** What was recorded in one month and the text that the AI wrote about it. */
export function useMonthReview(month: string) {
  const { language, t } = useLanguage();
  const { user, token, signOut } = useAuth();
  const { isReady, today, prayersByDay, practices, marksByPractice, massDays, problem, refresh } =
    useDevotion();
  const userId = user?.id ?? null;
  const [rosaries, setRosaries] = useState<Rosaries | null>(null);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [reviews, setReviews] = useState<Reviews>({});
  const [writing, setWriting] = useState<string | null>(null);
  const [error, setError] = useState<{ month: string; message: string } | null>(null);
  const isMounted = useRef(true);
  const firstDay = `${reviewMonths(today)[1]}-01`;

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  /** The marks come first: with the rosaries alone, the numbers would look complete too soon. */
  const load = useCallback(async () => {
    if (!userId || !token) {
      return;
    }

    await refresh();

    try {
      const start = fromDayKey(firstDay);
      start.setHours(0, 0, 0, 0);
      const rows = await fetchRosaries(userId, start);

      if (isMounted.current) {
        setHasLoadError(false);
        setRosaries(
          rows.map((row) => ({
            day: toDayKey(new Date(row.prayed_at)),
            chapletId: row.chaplet_id,
            quantity: row.quantity,
          })),
        );
      }
    } catch (failure) {
      logFailure('Não foi possível ler os terços do mês.', failure);

      if (isMounted.current) {
        setHasLoadError(true);
      }
    }
  }, [firstDay, refresh, token, userId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    if (!userId) {
      return;
    }

    AsyncStorage.getItem(reviewsKey(userId)).then(
      (raw) => {
        if (raw && isMounted.current) {
          const saved = JSON.parse(raw) as Reviews;
          setReviews((current) => ({ ...saved, ...current }));
        }
      },
      (failure) => logFailure('Não foi possível ler as retrospectivas.', failure),
    );
  }, [userId]);

  const facts = useMemo(
    () =>
      isReady && rosaries
        ? buildMonthFacts(
            month,
            today,
            { prayersByDay, practices, marksByPractice, massDays, rosaries },
            {
              prayer: (id) => {
                const novena = readNovenaMark(id)?.novena;
                return novena ? t(novena.title) : findPrayer(id, language)?.title;
              },
              // The other ones were added by hand before the counter asked which chaplet it was.
              chaplet: (id) =>
                t(ROSARY_COUNTERS.find((counter) => counter.id === counterOf(id))?.name ?? 'Terço'),
            },
          )
        : null,
    [isReady, language, marksByPractice, massDays, month, practices, prayersByDay, rosaries, t, today],
  );

  // Offline, this device may be missing marks made on another one.
  const canWrite = facts !== null && problem !== 'offline';

  const write = async () => {
    if (!facts || !canWrite || !token || !userId || writing) {
      return;
    }

    setWriting(month);
    setError(null);

    try {
      const { text } = await postToAi<{ text: string }>('month-review', token, facts);

      // Signing out or changing the account meanwhile already cleared this device.
      if (!isMounted.current) {
        return;
      }

      const next = Object.fromEntries(
        Object.entries({ ...reviews, [month]: { facts, text, language } }).filter(([key]) =>
          reviewMonths(today).includes(key),
        ),
      );
      setReviews(next);
      await saveOnDevice(reviewsKey(userId), JSON.stringify(next)).catch((failure) =>
        logFailure('Não foi possível guardar a retrospectiva.', failure),
      );
    } catch (failure) {
      if (isMounted.current) {
        setError({
          month,
          message: failure instanceof Error ? failure.message : 'Não foi possível escrever agora.',
        });

        if (failure instanceof SessionExpiredError) {
          await signOut().catch(() => undefined);
        }
      }
    } finally {
      if (isMounted.current) {
        setWriting(null);
      }
    }
  };

  const review = reviews[month];
  const isInOtherLanguage = review ? (review.language ?? SOURCE_LANGUAGE) !== language : false;

  return {
    facts,
    hasLoadError,
    canWrite,
    text: review?.text ?? null,
    isInOtherLanguage,
    /** Something was recorded, or the month ended, after the text was written. */
    isOutdated: Boolean(
      review &&
        facts &&
        (isInOtherLanguage || JSON.stringify(review.facts) !== JSON.stringify(facts)),
    ),
    isWriting: writing === month,
    isBusy: writing !== null,
    error: error?.month === month ? error.message : null,
    write,
    retry: load,
  };
}
