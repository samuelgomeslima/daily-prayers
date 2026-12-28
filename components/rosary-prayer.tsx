import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ReadingSheet } from '@/components/ui/reading-sheet';
import { bilingualPrayers } from '@/constants/bilingual-prayers';
import type { PrayerBead, PrayerSequence } from '@/constants/rosary-sequences';
import { spacing } from '@/constants/spacing';
import { Fonts } from '@/constants/theme';
import { usePalette } from '@/hooks/use-palette';

export type RosaryProgress = {
  /** Beads already prayed. Equal to the number of beads when the rosary is over. */
  position: number;
  rounds: number;
  goal: number;
};

export const NEW_ROSARY: RosaryProgress = { position: 0, rounds: 0, goal: 1 };

/** The names of the beads that are one of the app's prayers. */
const PRAYER_IDS: Record<string, string> = {
  'Credo dos Apóstolos': 'credo',
  Creio: 'credo',
  'Pai-Nosso': 'pater-noster',
  'Ave-Maria': 'ave-maria',
  'Glória ao Pai': 'gloria-patri',
  'Vinde, Espírito Santo': 'vem-espirito-santo',
  'Vinde Espírito Santo': 'vem-espirito-santo',
  'Salve Rainha': 'salve-rainha',
  'Oração a São José': 'oracao-sao-jose',
  Magnificat: 'magnificat',
  Ângelus: 'angelus',
};

function textOf(bead: PrayerBead) {
  // "Ave-Maria 3" and "Ave-Maria (Fé)" are the same prayer.
  const id = PRAYER_IDS[bead.label.replace(/ (\d+|\(.*\))$/, '')];
  return bead.text ?? bilingualPrayers.find((prayer) => prayer.id === id)?.portuguese;
}

type RosaryPrayerProps = {
  sequence: PrayerSequence;
  progress: RosaryProgress;
  onChange: (progress: RosaryProgress) => void;
  onRoundCompleted: () => void;
  onClose: () => void;
};

/** One bead at a time, with the prayer to read and a large button to go on. */
export function RosaryPrayer({
  sequence,
  progress,
  onChange,
  onRoundCompleted,
  onClose,
}: RosaryPrayerProps) {
  const palette = usePalette();
  const scrollRef = useRef<ScrollView>(null);
  const { position, rounds, goal } = progress;

  const total = sequence.sections.reduce((sum, section) => sum + section.beads.length, 0);
  const isOver = position >= total;
  const starts: number[] = [];
  sequence.sections.reduce((start, section) => {
    starts.push(start);
    return start + section.beads.length;
  }, 0);
  const sectionIndex = starts.findLastIndex((start) => start <= Math.min(position, total - 1));
  const section = sequence.sections[sectionIndex];
  const bead = section.beads[Math.min(position, total - 1) - starts[sectionIndex]];
  const text = textOf(bead);

  const goTo = (next: number) => onChange({ ...progress, position: next });

  // A long meditation may leave the page scrolled down.
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [position]);

  return (
    <ReadingSheet
      visible
      title={sequence.name}
      closeLabel="Fechar contador do terço"
      onClose={onClose}
      header={
        <View style={styles.progress}>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Contas rezadas"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={position}
            style={[styles.track, { backgroundColor: `${palette.onHeader}40` }]}>
            <View
              style={[
                styles.fill,
                { backgroundColor: palette.onHeader, width: `${(position / total) * 100}%` },
              ]}
            />
          </View>
          <ThemedText style={[styles.count, { color: palette.onHeaderMuted }]}>
            {position} de {total}
          </ThemedText>
        </View>
      }
      footer={
        <View style={styles.buttons}>
          {position > 0 ? (
            <View style={styles.back}>
              <Button
                variant="outline"
                size="large"
                label="Voltar"
                accessibilityLabel="Voltar uma conta"
                onPress={() => goTo(position - 1)}
              />
            </View>
          ) : null}
          {isOver ? null : (
            <View style={styles.next}>
              <Button
                size="large"
                label={position === 0 ? 'Começar' : position === total - 1 ? 'Terminar' : 'Próxima'}
                accessibilityLabel="Avançar para a próxima conta"
                onPress={() => goTo(position + 1)}
              />
            </View>
          )}
        </View>
      }>
      {isOver ? (
        <View style={styles.over}>
          <ThemedText type="title" style={styles.center}>
            Você chegou ao fim
          </ThemedText>
          <ThemedText tone="textMuted" style={styles.center}>
            {rounds + 1 >= goal
              ? 'Registre para concluir este terço.'
              : `Este é o ${rounds + 1}º de ${goal}. Registre para começar o próximo.`}
          </ThemedText>
          <Button
            size="large"
            label="Registrar terço concluído"
            onPress={() => {
              onRoundCompleted();
              onChange({ position: 0, rounds: rounds + 1, goal: Math.max(goal, rounds + 1) });
            }}
          />
        </View>
      ) : (
        <>
          <View style={styles.sectionRow}>
            <SectionArrow
              label="Parte anterior"
              flipped
              disabled={sectionIndex === 0}
              onPress={() => goTo(starts[sectionIndex - 1])}
            />
            <View style={styles.sectionText}>
              <ThemedText tone="tint" style={[styles.sectionTitle, styles.center]}>
                {section.title}
              </ThemedText>
              {section.subtitle ? (
                <ThemedText style={[styles.sectionSubtitle, styles.center]}>
                  {section.subtitle}
                </ThemedText>
              ) : null}
            </View>
            <SectionArrow
              label="Próxima parte"
              disabled={sectionIndex === starts.length - 1}
              onPress={() => goTo(starts[sectionIndex + 1])}
            />
          </View>

          <View style={styles.beads}>
            {section.beads.map((other, index) => {
              const at = starts[sectionIndex] + index;
              const isCurrent = at === position;
              const size = other.type === 'small' ? 14 : 20;
              return (
                <Pressable
                  key={other.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Ir para ${other.label}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onPress={() => goTo(at)}
                  style={styles.beadTarget}>
                  <View
                    style={{
                      width: size,
                      height: size,
                      borderRadius: size / 2,
                      borderWidth: isCurrent ? 4 : 2,
                      borderColor: at <= position ? palette.tint : palette.textMuted,
                      backgroundColor: at < position ? palette.tint : palette.surface,
                    }}
                  />
                </Pressable>
              );
            })}
          </View>

          <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={styles.content}>
            <ThemedText type="title" accessibilityLiveRegion="polite">
              {bead.label}
            </ThemedText>
            {text ? <ThemedText style={styles.prayer}>{text}</ThemedText> : null}
            {section.description ? (
              <ThemedText
                tone={text ? 'textMuted' : 'text'}
                style={text ? styles.description : undefined}>
                {section.description}
              </ThemedText>
            ) : null}

            {position === 0 ? (
              <View style={[styles.goal, { borderTopColor: palette.border }]}>
                <View style={styles.goalText}>
                  <ThemedText style={styles.goalTitle}>
                    {goal === 1 ? 'Rezar 1 terço' : `Rezar ${goal} terços`}
                  </ThemedText>
                  <ThemedText tone="textMuted" style={styles.description}>
                    {rounds === 0
                      ? 'Escolha quantos quer rezar em seguida.'
                      : rounds >= goal
                        ? `Meta alcançada. Rezados nesta sessão: ${rounds}.`
                        : `Rezados nesta sessão: ${rounds}.`}
                  </ThemedText>
                </View>
                <GoalButton
                  sign="−"
                  label="Diminuir meta de terços"
                  disabled={goal <= Math.max(1, rounds)}
                  onPress={() => onChange({ ...progress, goal: goal - 1 })}
                />
                <GoalButton
                  sign="+"
                  label="Aumentar meta de terços"
                  onPress={() => onChange({ ...progress, goal: goal + 1 })}
                />
              </View>
            ) : (
              <Pressable accessibilityRole="button" onPress={() => goTo(0)} style={styles.restart}>
                <ThemedText tone="tint" style={styles.goalTitle}>
                  Recomeçar do início
                </ThemedText>
              </Pressable>
            )}
          </ScrollView>
        </>
      )}
    </ReadingSheet>
  );
}

type SectionArrowProps = {
  label: string;
  flipped?: boolean;
  disabled: boolean;
  onPress: () => void;
};

function SectionArrow({ label, flipped, disabled, onPress }: SectionArrowProps) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.square, flipped && styles.flipped, disabled && styles.disabled]}>
      <IconSymbol name="chevron.right" size={28} color={palette.tint} />
    </Pressable>
  );
}

type GoalButtonProps = { sign: string; label: string; disabled?: boolean; onPress: () => void };

function GoalButton({ sign, label, disabled, onPress }: GoalButtonProps) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.square,
        styles.goalButton,
        { backgroundColor: palette.surfaceMuted },
        disabled && styles.disabled,
      ]}>
      <ThemedText tone="tint" type="subtitle">
        {sign}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  progress: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%' },
  count: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  buttons: { flexDirection: 'row', gap: spacing.md },
  back: { flex: 1 },
  next: { flex: 2 },
  over: { flex: 1, justifyContent: 'center', padding: spacing.xxl, gap: spacing.lg },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.lg,
  },
  sectionText: { flex: 1, gap: 2 },
  sectionTitle: { fontSize: 14, lineHeight: 20, fontWeight: '800' },
  sectionSubtitle: { lineHeight: 22, fontWeight: '600' },
  square: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  flipped: { transform: [{ scaleX: -1 }] },
  disabled: { opacity: 0.3 },
  beads: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  beadTarget: { width: 26, height: 40, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.lg },
  prayer: { fontFamily: Fonts.prayer, fontSize: 22, lineHeight: 33 },
  description: { fontSize: 14, lineHeight: 20 },
  goal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderTopWidth: 1,
    paddingTop: spacing.lg,
  },
  goalText: { flex: 1 },
  goalTitle: { fontSize: 15, lineHeight: 22, fontWeight: '800' },
  goalButton: { borderRadius: 22 },
  restart: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
