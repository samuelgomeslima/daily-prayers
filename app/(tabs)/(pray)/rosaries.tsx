import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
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
  CHAPLETS,
  createMysterySetSequence,
  rosarySequence,
  type PrayerSequence,
} from '@/constants/rosary-sequences';
import { spacing } from '@/constants/spacing';
import { usePalette } from '@/hooks/use-palette';
import { useRosaryCounter } from '@/hooks/use-rosary-counter';

export default function RosariesScreen() {
  const palette = usePalette();
  const counter = useRosaryCounter();
  const [sequence, setSequence] = useState<PrayerSequence | null>(null);
  const [progress, setProgress] = useState<Record<string, RosaryProgress>>({});

  // The links to pray today's rosary open it straight away.
  const { open } = useLocalSearchParams<{ open?: string }>();
  const navigation = useNavigation();

  useEffect(() => {
    const set = open === 'today' ? getTodayMysterySet(ROSARY_MYSTERY_SETS) : undefined;

    if (set) {
      setSequence(createMysterySetSequence(set));
      navigation.setParams({ open: undefined } as never);
    }
  }, [open, navigation]);

  return (
    <>
      <ParallaxScrollView>
        <View style={styles.group}>
          <ThemedText type="subtitle" accessibilityRole="header">
            Santo Terço
          </ThemedText>
          <RosaryMysteryTracker
            sets={ROSARY_MYSTERY_SETS}
            onSelectSet={(set) => setSequence(createMysterySetSequence(set))}
          />
        </View>

        <RosaryCounterCard counter={counter} />

        <RowGroup title="Rosário e outros terços">
          {CHAPLETS.map((chaplet) => (
            <Pressable
              key={chaplet.id}
              accessibilityRole="button"
              accessibilityLabel={`Abrir o ${chaplet.name}`}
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
          onRoundCompleted={() => {
            // The full Rosary covers the four sets of mysteries.
            const quantity = sequence.id === rosarySequence.id ? ROSARY_MYSTERY_SETS.length : 1;
            void counter.record(sequence.id, quantity);
          }}
          onClose={() => setSequence(null)}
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
