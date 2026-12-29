import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { spacing } from '@/constants/spacing';
import { useAuth } from '@/contexts/auth-context';
import { useConfessions } from '@/hooks/use-confessions';
import { usePalette } from '@/hooks/use-palette';

const LABEL = 'Confissão mensal por e-mail';
// Only the web version paints the active thumb with a color of its own.
const WEB_SWITCH_PROPS = Platform.OS === 'web' ? { activeThumbColor: '#ffffff' } : {};

export function EmailReminderSettings() {
  const { user } = useAuth();
  const { isSignedIn, dates, emailEnabled, error, isBusy, reload, setEmailEnabled } =
    useConfessions();
  const palette = usePalette();

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  if (!isSignedIn) {
    return (
      <RowGroup title="Lembretes">
        <LinkRow title={LABEL} description="Entre na sua conta para ativar." href="/account" />
      </RowGroup>
    );
  }

  return (
    <RowGroup title="Lembretes">
      <View style={styles.row}>
        <View style={styles.text}>
          <ThemedText style={styles.label}>{LABEL}</ThemedText>
          <ThemedText tone="textMuted" style={styles.description}>
            {`Um e-mail para ${user?.email ?? 'você'} quando completar um mês da sua última confissão.`}
          </ThemedText>
          {error ? (
            <ThemedText accessibilityRole="alert" tone="danger" style={styles.description}>
              {error}
            </ThemedText>
          ) : null}
        </View>
        <Switch
          accessibilityLabel={LABEL}
          value={emailEnabled}
          disabled={isBusy || !dates}
          onValueChange={(value) => void setEmailEnabled(value)}
          trackColor={{ true: palette.tint }}
          thumbColor="#ffffff"
          {...WEB_SWITCH_PROPS}
        />
      </View>
      {dates?.length === 0 ? (
        <LinkRow
          title="Registrar minha última confissão"
          description="O lembrete é contado a partir dela."
          href="/confession"
          leavesArea
        />
      ) : null}
    </RowGroup>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  text: { flex: 1, gap: 1 },
  label: { fontWeight: '600', lineHeight: 22 },
  description: { fontSize: 14, lineHeight: 20 },
});
