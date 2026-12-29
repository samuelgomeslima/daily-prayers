import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DevotionNotice } from '@/components/devotion-notice';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useThemeColor } from '@/hooks/use-theme-color';
import { capitalize, formatDate, formatDay, formatMonth, WEEKDAY_LETTERS } from '@/utils/languages';
import { fromDayKey, monthWeeks } from '@/utils/life-plan';

export default function MassScreen() {
  const { language, t } = useLanguage();
  const { isReady, today, massDays, setMass } = useDevotion();
  const accentColor = useThemeColor({}, 'tint');
  const onTintColor = useThemeColor({}, 'onTint');
  const borderColor = useThemeColor({}, 'border');
  // How many months before the current one is on screen.
  const [monthsBack, setMonthsBack] = useState(0);

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={accentColor} />
      </View>
    );
  }

  const now = fromDayKey(today);
  const shown = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1, 12);
  const attended = new Set(massDays);
  const wentToday = attended.has(today);
  const lastDay = massDays.filter((day) => day <= today).at(-1);
  const countSince = (prefix: string) => massDays.filter((day) => day.startsWith(prefix)).length;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DevotionNotice />

      <ThemedView
        style={[styles.card, { borderColor }]}
        lightColor={Colors.light.surface}
        darkColor={Colors.dark.surface}>
        <View style={styles.stats}>
          <Stat label={t('Este mês')} value={countSince(today.slice(0, 7))} color={accentColor} />
          <Stat label={t('Este ano')} value={countSince(today.slice(0, 4))} color={accentColor} />
          <Stat label={t('Total')} value={massDays.length} color={accentColor} />
        </View>
        <ThemedText style={styles.center}>
          {lastDay
            ? t('Última missa: {day}', {
                day:
                  lastDay === today
                    ? t('hoje')
                    : lastDay.slice(0, 4) === today.slice(0, 4)
                      ? formatDay(lastDay, language)
                      : formatDate(lastDay, language),
              })
            : t('Nenhuma missa marcada ainda.')}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={() => void setMass(today, !wentToday)}
          style={({ pressed }) => [
            styles.button,
            { borderColor: accentColor },
            !wentToday && { backgroundColor: accentColor },
            pressed && styles.dimmed,
          ]}>
          <ThemedText style={[styles.buttonLabel, { color: wentToday ? accentColor : onTintColor }]}>
            {wentToday ? t('Desmarcar a missa de hoje') : t('Fui à missa hoje')}
          </ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView
        style={[styles.card, { borderColor }]}
        lightColor={Colors.light.surface}
        darkColor={Colors.dark.surface}>
        <View style={styles.monthHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Mês anterior')}
            hitSlop={8}
            onPress={() => setMonthsBack(monthsBack + 1)}
            style={styles.monthButton}>
            <IconSymbol
              name="chevron.right"
              size={24}
              color={accentColor}
              style={{ transform: [{ rotate: '180deg' }] }}
            />
          </Pressable>
          <ThemedText type="subtitle" style={styles.monthTitle}>{capitalize(formatMonth(shown.getFullYear(), shown.getMonth(), language))}</ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Próximo mês')}
            hitSlop={8}
            disabled={monthsBack === 0}
            onPress={() => setMonthsBack(monthsBack - 1)}
            style={StyleSheet.flatten([styles.monthButton, monthsBack === 0 && styles.disabled])}>
            <IconSymbol name="chevron.right" size={24} color={accentColor} />
          </Pressable>
        </View>

        <View style={styles.week}>
          {WEEKDAY_LETTERS[language].map((letter, weekday) => (
            <ThemedText
              key={weekday}
              style={[styles.weekday, weekday === 0 && styles.sunday]}>
              {letter}
            </ThemedText>
          ))}
        </View>
        {monthWeeks(shown.getFullYear(), shown.getMonth()).map((week, index) => (
          <View key={index} style={styles.week}>
            {week.map((day, weekday) => {
              if (!day) {
                return <View key={weekday} style={styles.cell} />;
              }

              const went = attended.has(day);
              const isFuture = day > today;

              return (
                <View key={weekday} style={styles.cell}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityLabel={formatDay(day, language)}
                    aria-checked={went}
                    disabled={isFuture}
                    onPress={() => void setMass(day, !went)}
                    style={StyleSheet.flatten([
                      styles.day,
                      day === today && { borderColor: accentColor },
                      went && { backgroundColor: accentColor },
                      isFuture && styles.disabled,
                    ])}>
                    <ThemedText
                      style={[
                        styles.dayText,
                        weekday === 0 && styles.sunday,
                        went && [styles.wentText, { color: onTintColor }],
                      ]}>
                      {fromDayKey(day).getDate()}
                    </ThemedText>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
        <ThemedText style={styles.hint}>{t('Toque em um dia para marcar ou desmarcar a missa.')}</ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <ThemedText style={[styles.statValue, { color }]}>{value}</ThemedText>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: 20,
    paddingBottom: 48,
    gap: 16,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  center: {
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.75,
  },
  button: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  buttonLabel: {
    fontWeight: '600',
  },
  dimmed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.35,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthButton: {
    padding: 8,
  },
  monthTitle: {
    flex: 1,
    textAlign: 'center',
  },
  week: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    opacity: 0.75,
  },
  sunday: {
    fontWeight: '700',
    opacity: 1,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
  },
  day: {
    width: 42,
    height: 42,
    maxWidth: '100%',
    borderRadius: 21,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 16,
    lineHeight: 22,
  },
  wentText: {
    fontWeight: '700',
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.7,
    textAlign: 'center',
  },
});
