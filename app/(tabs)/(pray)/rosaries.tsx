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
import type { Practice } from '@/utils/life-plan';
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
  // The mark that counted the last chaplet, if any, to undo both together.
  const [lastMark, setLastMark] = useState<{ practice: Practice; day: string } | null>(null);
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

  /**
   * Counts a chaplet, prayed here or added by hand. If today's plan still waits for one of its
   * kind, marking that practice is what counts it, so that marking it later does not count twice.
   */
  const record = (chapletId: string) => {
    const waiting = [...plan.dueToday, ...plan.thisWeek, ...plan.thisMonth].filter(
      (other) => plan.marksOf(other).length === 0,
    );
    const fulfilled = practiceFulfilledBy(chapletId, waiting, openedFrom);
    setLastMark(fulfilled ? { practice: fulfilled, day: today } : null);

    return fulfilled
      ? setPracticeMarks(fulfilled, [today], true, chapletId)
      : counter.record(chapletId);
  };

  const undoLast = () => {
    if (!lastMark) {
      return counter.undoLast();
    }

    setLastMark(null);
    return setPracticeMarks(lastMark.practice, [lastMark.day], false);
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

        <RosaryCounterCard counter={{ ...counter, canUndo: counter.canUndo || lastMark !== null, record, undoLast }} />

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
          onRoundCompleted={() => void record(sequence.id)}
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
