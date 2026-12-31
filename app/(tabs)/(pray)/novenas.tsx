import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DevotionNotice } from '@/components/devotion-notice';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { ReadingSheet } from '@/components/ui/reading-sheet';
import { type NovenaPart, novenaPrayers } from '@/constants/novena-prayers';
import { type Novena, novenaMark, NOVENAS, readNovenaMark } from '@/constants/novenas';
import { findPrayer } from '@/constants/prayers';
import { spacing } from '@/constants/spacing';
import { Fonts } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { formatDay } from '@/utils/languages';
import { nextNovenaDates, NOVENA_LENGTH, novenaDay } from '@/utils/novena-dates';

const DAYS = Array.from({ length: NOVENA_LENGTH }, (_, index) => index + 1);

export default function NovenasScreen() {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const { isReady, today, prayersByDay, setPrayer } = useDevotion();
  const [novena, setNovena] = useState<Novena | null>(null);
  // Null follows the day that comes next for whoever is praying it. A choice lasts until midnight,
  // so that a sheet left open does not offer yesterday's words for today.
  const [chosen, setChosen] = useState<{ day: number; on: string } | null>(null);

  // The reminders open their novena straight away, by its id.
  const { open } = useLocalSearchParams<{ open?: string }>();
  const navigation = useNavigation();

  useEffect(() => {
    const next = NOVENAS.find(({ id }) => id === open);

    if (next) {
      setNovena(next);
      setChosen(null);
      navigation.setParams({ open: undefined } as never);
    }
  }, [open, navigation]);

  const show = (next: Novena) => {
    setNovena(next);
    setChosen(null);
  };

  const list = NOVENAS.map((item) => ({ item, dates: nextNovenaDates(item, today) })).sort((a, b) =>
    a.dates.start.localeCompare(b.dates.start),
  );
  // The page is built ahead of the visit, so what depends on today comes after the first render.
  const groups = isReady
    ? [
        { title: 'Acontecendo agora', list: list.filter(({ dates }) => dates.start <= today) },
        { title: 'Próximas novenas', list: list.filter(({ dates }) => dates.start > today) },
      ].filter((group) => group.list.length > 0)
    : [];

  const marksOn = (other: string) =>
    (prayersByDay[other] ?? []).filter((mark) => readNovenaMark(mark)?.novena === novena);
  const readOn = (other: string) => readNovenaMark(marksOn(other).sort().at(-1) ?? '')?.day;
  const todayMarks = marksOn(today);
  const isPrayedToday = todayMarks.length > 0;
  const nextDay = novena ? novenaDay(novena, readOn, today) : 1;
  const day = chosen?.on === today ? chosen.day : nextDay;
  const words = novena ? novenaPrayers(novena.id, language) : null;
  const parts: NovenaPart[] = words
    ? [...words.before, ...(words.days ? [words.days[day - 1]] : []), ...words.after]
    : [];

  return (
    <ParallaxScrollView>
      <ThemedText tone="textMuted" style={styles.lead}>
        {t(
          'Cada novena começa nove dias antes da festa e termina na véspera, mas você pode rezá-la em qualquer época do ano.',
        )}
      </ThemedText>
      {isReady ? <DevotionNotice /> : null}
      <RowGroup>
        <LinkRow
          title={t('Lembretes de novenas')}
          description={t('Escolha as novenas que quer rezar e saiba quando começam')}
          href="/novena-reminders"
        />
      </RowGroup>

      {groups.map((group) => (
        <RowGroup key={group.title} title={t(group.title)}>
          {group.list.map(({ item, dates }) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={t('Abrir a {title}', { title: t(item.title) })}
              onPress={() => show(item)}
              style={styles.row}>
              <View style={styles.rowText}>
                <ThemedText style={styles.rowTitle}>{t(item.title)}</ThemedText>
                <ThemedText tone="textMuted" style={styles.rowDates}>
                  {t('De {start} a {end}', {
                    start: formatDay(dates.start, language),
                    end: formatDay(dates.end, language),
                  })}
                </ThemedText>
              </View>
              <IconSymbol name="chevron.right" size={20} color={palette.textMuted} />
            </Pressable>
          ))}
        </RowGroup>
      ))}

      <ReadingSheet
        visible={novena !== null}
        title={novena ? t(novena.title) : ''}
        closeLabel={t('Fechar novena')}
        onClose={() => setNovena(null)}
        header={
          <View style={styles.days}>
            {DAYS.map((number) => {
              const isSelected = number === day;

              return (
                <Pressable
                  key={number}
                  accessibilityRole="button"
                  accessibilityLabel={t('Dia {day} de 9', { day: number })}
                  aria-selected={isSelected}
                  onPress={() => setChosen({ day: number, on: today })}
                  style={[
                    styles.day,
                    {
                      borderColor: palette.headerSelected,
                      backgroundColor: isSelected ? palette.headerSelected : 'transparent',
                    },
                  ]}>
                  <ThemedText
                    style={[
                      styles.dayText,
                      { color: isSelected ? palette.onHeaderSelected : palette.onHeader },
                    ]}>
                    {number}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        }
        footer={
          isReady ? (
            <Button
              size="large"
              variant={isPrayedToday ? 'outline' : 'filled'}
              label={isPrayedToday ? t('Desmarcar') : t('Marcar a novena de hoje como rezada')}
              onPress={() => {
                // Unmarking moves the count, and the words on the screen must not change with it.
                setChosen({ day, on: today });

                if (isPrayedToday) {
                  todayMarks.forEach((mark) => void setPrayer(today, mark, false));
                } else if (novena) {
                  void setPrayer(today, novenaMark(novena.id, day), true);
                }
              }}
            />
          ) : null
        }>
        <ScrollView key={`${novena?.id}-${day}`} contentContainerStyle={styles.content}>
          <ThemedText type="subtitle" accessibilityRole="header">
            {t('Dia {day} de 9', { day })}
          </ThemedText>
          {parts.map((part, index) => {
            const prayer = part.prayer ? findPrayer(part.prayer, language) : undefined;
            const title = part.title ?? prayer?.title;

            return (
              <View key={index} style={styles.part}>
                {title ? (
                  <ThemedText accessibilityRole="header" tone="tint" style={styles.partTitle}>
                    {title}
                  </ThemedText>
                ) : null}
                <ThemedText style={styles.prayer}>{part.text ?? prayer?.text}</ThemedText>
              </View>
            );
          })}
          <View style={[styles.source, { borderTopColor: palette.border }]}>
            <ThemedText style={styles.sourceTitle}>{t('De onde vêm os textos')}</ThemedText>
            <ThemedText tone="textMuted" style={styles.sourceText}>
              {words?.source}
            </ThemedText>
          </View>
        </ScrollView>
      </ReadingSheet>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  lead: { lineHeight: 22 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  rowText: { flex: 1, gap: 1 },
  rowTitle: { fontWeight: '800', lineHeight: 22 },
  rowDates: { fontSize: 14, lineHeight: 20 },
  days: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  day: {
    flex: 1,
    maxWidth: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: { fontWeight: '800' },
  content: { padding: spacing.xl, gap: spacing.xxl },
  part: { gap: spacing.sm },
  partTitle: { fontWeight: '800', lineHeight: 22 },
  prayer: { fontSize: 22, lineHeight: 33, fontFamily: Fonts.prayer },
  source: { borderTopWidth: 1, paddingTop: spacing.lg, gap: 4 },
  sourceTitle: { fontWeight: '800', fontSize: 14, lineHeight: 20 },
  sourceText: { fontSize: 14, lineHeight: 20 },
});
