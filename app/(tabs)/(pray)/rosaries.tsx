import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { RosaryCounterCard } from '@/components/rosary-counter-card';
import { RosaryMysteryTracker } from '@/components/rosary-mystery-tracker';
import { NEW_ROSARY, RosaryPrayer, type RosaryProgress } from '@/components/rosary-prayer';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { RowGroup } from '@/components/ui/link-row';
import { getTodayMysterySet, ROSARY_MYSTERY_SETS } from '@/constants/rosary';
import {
  createChaplets,
  createMysterySetSequence,
  type PrayerSequence,
} from '@/constants/rosary-sequences';
import { spacing } from '@/constants/spacing';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useDayPlan } from '@/hooks/use-day-plan';
import { usePalette } from '@/hooks/use-palette';
import { useRosaryCounter } from '@/hooks/use-rosary-counter';
import { practiceFulfilledBy } from '@/utils/rosary-counters';

export default function RosariesScreen() {
  const { language, t } = useLanguage();
  const chaplets = useMemo(() => createChaplets(language), [language]);
  const palette = usePalette();
  const counter = useRosaryCounter();
  const { today, setPracticeMarks } = useDevotion();
  const plan = useDayPlan(today);
  // The practice of the life plan from which the open chaplet came, if any.
  const [openedFrom, setOpenedFrom] = useState<string | undefined>();
  // The mark made along with the last chaplet counted, to undo both together.
  const [lastMark, setLastMark] = useState<{ practiceId: string; day: string } | null>(null);
  const [sequence, setSequence] = useState<PrayerSequence | null>(null);
  const [progress, setProgress] = useState<Record<string, RosaryProgress>>({});

  // The links to pray open the chaplet straight away: "today" or the id of one of the chaplets.
  const { open, practice } = useLocalSearchParams<{ open?: string; practice?: string }>();
  const navigation = useNavigation();

  useEffect(() => {
    const set = open === 'today' ? getTodayMysterySet(ROSARY_MYSTERY_SETS) : undefined;
    const next = set
      ? createMysterySetSequence(set, language)
      : chaplets.find((chaplet) => chaplet.id === open);

    if (next) {
      setSequence(next);
      setOpenedFrom(practice);
      navigation.setParams({ open: undefined, practice: undefined } as never);
    }
  }, [chaplets, language, open, practice, navigation]);

  /** Counts a chaplet prayed here and marks the practice of today's plan that asks for it. */
  const complete = (chapletId: string) => {
    void counter.record(chapletId);
    const waiting = [...plan.dueToday, ...plan.thisWeek, ...plan.thisMonth].filter(
      (other) => plan.marksOf(other).length === 0,
    );
    const fulfilled = practiceFulfilledBy(chapletId, waiting, openedFrom);
    setLastMark(fulfilled ? { practiceId: fulfilled.id, day: today } : null);

    if (fulfilled) {
      void setPracticeMarks(fulfilled.id, [today], true);
    }
  };

  const undoLast = async () => {
    if (lastMark) {
      void setPracticeMarks(lastMark.practiceId, [lastMark.day], false);
      setLastMark(null);
    }

    await counter.undoLast();
  };

  // Those added by hand were prayed outside the app and leave the plan as it is.
  const recordByHand = (chapletId: string) => {
    setLastMark(null);
    return counter.record(chapletId);
  };

  return (
    <>
      <ParallaxScrollView>
        <View style={styles.group}>
          <ThemedText type="subtitle" accessibilityRole="header">{t('Santo Terço')}</ThemedText>
          <RosaryMysteryTracker
            sets={ROSARY_MYSTERY_SETS}
            onSelectSet={(set) => setSequence(createMysterySetSequence(set, language))}
          />
        </View>

        <RosaryCounterCard counter={{ ...counter, record: recordByHand, undoLast }} />

        <RowGroup title={t('Rosário e outros terços')}>
          {chaplets.map((chaplet) => (
            <Pressable
              key={chaplet.id}
              accessibilityRole="button"
              accessibilityLabel={t('Abrir o {name}', { name: chaplet.name })}
              onPress={() => setSequence(chaplet)}
              style={styles.row}>
              <View style={styles.rowText}>
                <ThemedText style={styles.rowTitle}>{chaplet.name}</ThemedText>
                <ThemedText tone="textMuted" style={styles.rowDescription}>
                  {chaplet.description}
                </ThemedText>
              </View>
              <IconSymbol name="chevron.right" size={20} color={palette.textMuted} />
            </Pressable>
          ))}
        </RowGroup>
      </ParallaxScrollView>

      {sequence ? (
        <RosaryPrayer
          sequence={sequence}
          progress={progress[sequence.id] ?? NEW_ROSARY}
          onChange={(next) => setProgress((current) => ({ ...current, [sequence.id]: next }))}
          onRoundCompleted={() => complete(sequence.id)}
          onClose={() => {
            setSequence(null);
            setOpenedFrom(undefined);
          }}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontWeight: '800', lineHeight: 22 },
  rowDescription: { fontSize: 14, lineHeight: 20 },
});
