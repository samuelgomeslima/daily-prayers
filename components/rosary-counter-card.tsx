import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ROSARY_COUNTERS } from '@/constants/rosary-sequences';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import type { RosaryCounter } from '@/hooks/use-rosary-counter';
import { useThemeColor } from '@/hooks/use-theme-color';
import { type RosaryCount, UNKNOWN_CHAPLET } from '@/utils/rosary-counters';

export function RosaryCounterCard({ counter }: { counter: RosaryCounter }) {
  const { t } = useLanguage();
  const { isInitializing } = useAuth();
  const [isBusy, setIsBusy] = useState(false);
  const accentColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const { stats } = counter;

  const perform = async (action: () => Promise<void>) => {
    setIsBusy(true);

    try {
      await action();
    } finally {
      setIsBusy(false);
    }
  };

  const show = (value: number | undefined) => (value === undefined ? '–' : String(value));

  return (
    <ThemedView
      style={[styles.card, { borderColor }]}
      lightColor={Colors.light.surface}
      darkColor={Colors.dark.surface}>
      <ThemedText type="subtitle" style={styles.title}>{t('Meus terços')}</ThemedText>

      {isInitializing && !counter.isSignedIn ? null : !counter.isSignedIn ? (
        <>
          <ThemedText style={styles.text}>{t('Entre na sua conta para guardar cada terço rezado e acompanhar o seu total.')}</ThemedText>
          <Link withAnchor href="/account" asChild>
            <Pressable
              accessibilityRole="button"
              style={StyleSheet.flatten([styles.button, { backgroundColor: accentColor }])}>
              <ThemedText tone="onTint" style={styles.buttonLabel}>{t('Entrar ou criar conta')}</ThemedText>
            </Pressable>
          </Link>
        </>
      ) : (
        <>
          <View style={styles.stats}>
            <Stat label={t('Hoje')} value={show(stats?.all.today)} color={accentColor} />
            <Stat label={t('Este mês')} value={show(stats?.all.thisMonth)} color={accentColor} />
            <Stat label={t('Total')} value={show(stats?.all.total)} color={accentColor} />
          </View>

          {counter.hasError ? (
            <View style={styles.row}>
              <ThemedText accessibilityRole="alert" style={[styles.text, styles.flex]}>
                {counter.hasPending
                  ? t('Sem conexão. Seus terços estão guardados neste aparelho e serão enviados depois.')
                  : t('Não foi possível atualizar o contador.')}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                disabled={isBusy}
                onPress={() => perform(() => counter.retry())}>
                <ThemedText style={[styles.link, { color: accentColor }]}>{t('Tentar de novo')}</ThemedText>
              </Pressable>
            </View>
          ) : null}

          <View>
            {ROSARY_COUNTERS.map(({ id, name }) => (
              <CounterRow
                key={id}
                name={t(name)}
                count={stats ? (stats.byCounter[id] ?? NO_COUNT) : null}
                disabled={isBusy}
                onAdd={() => perform(() => counter.record(id))}
              />
            ))}
            {stats?.byCounter[UNKNOWN_CHAPLET] ? (
              <CounterRow name={t('Sem tipo informado')} count={stats.byCounter[UNKNOWN_CHAPLET]} />
            ) : null}
          </View>

          {counter.canUndo ? (
            <Pressable
              accessibilityRole="button"
              disabled={isBusy}
              onPress={() => perform(counter.undoLast)}>
              <ThemedText style={[styles.link, styles.center, { color: accentColor }]}>{t('Desfazer último registro')}</ThemedText>
            </Pressable>
          ) : null}

          <ThemedText style={styles.hint}>{t('O contador e o plano de vida andam juntos: o terço marcado no plano entra aqui sozinho, e o que você conclui no app ou soma no + marca a prática de hoje. No total de cima, cada Santo Rosário vale quatro terços.')}</ThemedText>
        </>
      )}
    </ThemedView>
  );
}

const NO_COUNT: RosaryCount = { today: 0, thisMonth: 0, total: 0 };

type CounterRowProps = {
  name: string;
  /** Null until the numbers arrive. */
  count: RosaryCount | null;
  disabled?: boolean;
  onAdd?: () => void;
};

/** The counter of one kind of chaplet, with a button to add one prayed outside the app. */
function CounterRow({ name, count, disabled, onAdd }: CounterRowProps) {
  const { t } = useLanguage();
  const accentColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const details = count ? t('Hoje {today} · Este mês {thisMonth}', { today: count.today, thisMonth: count.thisMonth }) : ' ';

  return (
    <View style={[styles.counter, { borderTopColor: borderColor }]}>
      <View
        accessible
        accessibilityLabel={count ? t('{name}: {details} · Total {total}', { name, details, total: count.total }) : name}
        style={styles.counterMain}>
        <View style={styles.flex}>
          <ThemedText style={styles.counterName}>{name}</ThemedText>
          <ThemedText style={styles.statLabel}>{details}</ThemedText>
        </View>
        <ThemedText style={[styles.counterTotal, { color: accentColor }]}>
          {count ? count.total : '–'}
        </ThemedText>
      </View>
      {onAdd ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Registrar: {name}', { name })}
          disabled={disabled}
          onPress={onAdd}
          style={({ pressed }) => [
            styles.add,
            { borderColor: accentColor },
            (pressed || disabled) && styles.dimmed,
          ]}>
          <ThemedText style={[styles.addLabel, { color: accentColor }]}>+</ThemedText>
        </Pressable>
      ) : (
        <View style={styles.addSpace} />
      )}
    </View>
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
  },
  statLabel: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.75,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  counterMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  counterName: {
    fontWeight: '700',
    lineHeight: 22,
  },
  counterTotal: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '600',
  },
  addSpace: {
    width: 44,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  buttonLabel: {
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
