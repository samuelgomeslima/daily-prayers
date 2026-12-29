import { Link, useFocusEffect, useSegments } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useLanguage } from '@/contexts/language-context';
import { useConfessions } from '@/hooks/use-confessions';
import { useThemeColor } from '@/hooks/use-theme-color';
import { describeReminder, getReminder, toDateKey } from '@/utils/confession-dates';

/** Appears only when the monthly confession is near or late. */
export function ConfessionReminderCard() {
  const { language, t } = useLanguage();
  const { dates, reminderEnabled, reload } = useConfessions();
  const isInSacraments = (useSegments() as string[]).includes('(sacraments)');
  const accentColor = useThemeColor({}, 'tint');

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const reminder = dates ? getReminder(dates[0] ?? null, toDateKey(new Date())) : null;

  if (!reminder || !reminderEnabled || reminder.status === 'ok') {
    return null;
  }

  return (
    <ThemedView
      style={[styles.card, { borderColor: accentColor }]}
      lightColor={Colors.light.surface}
      darkColor={Colors.dark.surface}>
      <ThemedText type="subtitle" style={styles.title}>{t('Hora de se confessar')}</ThemedText>
      <ThemedText>{describeReminder(reminder, language, t)}</ThemedText>
      <Link href="/confession" withAnchor={!isInSacraments} asChild>
        <Pressable
          accessibilityRole="button"
          style={StyleSheet.flatten([styles.button, { backgroundColor: accentColor }])}>
          <ThemedText tone="onTint" style={styles.buttonLabel}>{t('Preparar minha confissão')}</ThemedText>
        </Pressable>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  title: {},
  button: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  buttonLabel: { fontWeight: '600' },
});
