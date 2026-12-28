import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import type { RosaryCounter } from '@/hooks/use-rosary-counter';
import { useThemeColor } from '@/hooks/use-theme-color';

export function RosaryCounterCard({ counter }: { counter: RosaryCounter }) {
  const { isInitializing } = useAuth();
  const [isBusy, setIsBusy] = useState(false);
  const accentColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const { stats, pendingCount } = counter;

  const perform = async (action: () => Promise<void>) => {
    setIsBusy(true);

    try {
      await action();
    } finally {
      setIsBusy(false);
    }
  };

  // Rosaries still waiting for the internet already count on this device.
  const show = (value: number | undefined) =>
    value === undefined ? '–' : String(value + pendingCount);

  return (
    <ThemedView
      style={[styles.card, { borderColor }]}
      lightColor={Colors.light.surface}
      darkColor={Colors.dark.surface}>
      <ThemedText type="subtitle" style={styles.title}>
        Meus terços
      </ThemedText>

      {isInitializing ? null : !counter.isSignedIn ? (
        <>
          <ThemedText style={styles.text}>
            Entre na sua conta para guardar cada terço rezado e acompanhar o seu total.
          </ThemedText>
          <Link href="/account" asChild>
            <Pressable
              accessibilityRole="button"
              style={StyleSheet.flatten([styles.button, { backgroundColor: accentColor }])}>
              <ThemedText style={styles.buttonLabel}>Entrar ou criar conta</ThemedText>
            </Pressable>
          </Link>
        </>
      ) : (
        <>
          <View style={styles.stats}>
            <Stat label="Hoje" value={show(stats?.today)} color={accentColor} />
            <Stat label="Este mês" value={show(stats?.thisMonth)} color={accentColor} />
            <Stat label="Total" value={show(stats?.total)} color={accentColor} />
          </View>

          {counter.hasError ? (
            <View style={styles.row}>
              <ThemedText accessibilityRole="alert" style={[styles.text, styles.flex]}>
                {pendingCount > 0
                  ? 'Sem conexão. Seus terços estão guardados neste aparelho e serão enviados depois.'
                  : 'Não foi possível atualizar o contador.'}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                disabled={isBusy}
                onPress={() => perform(() => counter.retry())}>
                <ThemedText style={[styles.link, { color: accentColor }]}>Tentar de novo</ThemedText>
              </Pressable>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={isBusy}
            onPress={() => perform(() => counter.record('manual'))}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: accentColor },
              (pressed || isBusy) && styles.dimmed,
            ]}>
            <ThemedText style={styles.buttonLabel}>Registrar um terço</ThemedText>
          </Pressable>

          {counter.canUndo ? (
            <Pressable
              accessibilityRole="button"
              disabled={isBusy}
              onPress={() => perform(counter.undoLast)}>
              <ThemedText style={[styles.link, styles.center, { color: accentColor }]}>
                Desfazer último registro
              </ThemedText>
            </Pressable>
          ) : null}

          <ThemedText style={styles.hint}>
            Os terços concluídos nos contadores abaixo entram aqui sozinhos. O Santo Rosário completo
            vale quatro terços.
          </ThemedText>
        </>
      )}
    </ThemedView>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <ThemedText style={[styles.statValue, { color }]}>{value}</ThemedText>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  title: {
    fontFamily: Fonts.serif,
  },
  text: {
    lineHeight: 22,
  },
  flex: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
    fontFamily: Fonts.rounded,
  },
  statLabel: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.75,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  buttonLabel: {
    color: '#ffffff',
    fontWeight: '600',
  },
  link: {
    fontWeight: '600',
  },
  center: {
    textAlign: 'center',
  },
  dimmed: {
    opacity: 0.7,
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.7,
  },
});
