import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { DevotionNotice } from '@/components/devotion-notice';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { spacing } from '@/constants/spacing';
import { useAuth } from '@/contexts/auth-context';
import { useDevotion } from '@/contexts/devotion-context';
import { useMonthReview } from '@/hooks/use-month-review';
import { usePalette } from '@/hooks/use-palette';
import { MONTH_NAMES } from '@/utils/life-plan';
import { hasRecords, reviewMonths } from '@/utils/month-review';

/** In the first days of a month, the one to look back on is the month that just ended. */
const FIRST_DAYS = 7;

const monthName = (month: string) => MONTH_NAMES[Number(month.slice(5)) - 1];

/** The key starts the screen over, so that nobody sees the review of another account. */
export default function MonthReviewScreen() {
  const { user, token } = useAuth();

  return (
    <ParallaxScrollView>
      {token ? (
        <MonthReview key={user?.id} />
      ) : (
        <Card style={styles.card}>
          <SignInPrompt purpose="ver a retrospectiva do mês" />
        </Card>
      )}
    </ParallaxScrollView>
  );
}

function MonthReview() {
  const palette = usePalette();
  const { today } = useDevotion();
  const [current, previous] = reviewMonths(today);
  const [chosen, setChosen] = useState<string | null>(null);
  const month = chosen ?? (Number(today.slice(8)) <= FIRST_DAYS ? previous : current);
  const review = useMonthReview(month);
  const { facts, text, error } = review;

  return (
    <>
      <DevotionNotice />

      <View style={styles.months}>
        {[previous, current].map((option) => (
          <View key={option} style={styles.month}>
            <Button
              label={`${monthName(option)[0].toUpperCase()}${monthName(option).slice(1)}`}
              accessibilityLabel={`Ver ${monthName(option)}${option === month ? ', selecionado' : ''}`}
              variant={option === month ? 'filled' : 'outline'}
              onPress={() => setChosen(option)}
            />
          </View>
        ))}
      </View>

      <Card style={styles.card}>
        <ThemedText type="subtitle" accessibilityRole="header">
          {month === current ? 'O mês até agora' : 'O mês que passou'}
        </ThemedText>

        {!facts ? (
          review.hasLoadError ? (
            <>
              <ThemedText accessibilityRole="alert">
                Não foi possível ler seus registros. Verifique sua internet.
              </ThemedText>
              <Button label="Tentar de novo" variant="outline" onPress={() => void review.retry()} />
            </>
          ) : (
            <ActivityIndicator color={palette.tint} />
          )
        ) : (
          <>
            <View style={styles.stats}>
              <Stat label="Dias de oração" value={facts.prayerDays} />
              <Stat label="Terços" value={facts.rosaries} />
              <Stat label="Missas" value={facts.masses} />
            </View>

            {text ? <ThemedText selectable>{text}</ThemedText> : null}

            {!hasRecords(facts) ? (
              <ThemedText tone="textMuted">
                Nada registrado em {monthName(month)}. O que você marcar nas orações, nos terços e
                nas missas aparece aqui.
              </ThemedText>
            ) : review.isWriting ? (
              <View style={styles.loading} accessibilityLiveRegion="polite">
                <ActivityIndicator color={palette.tint} />
                <ThemedText tone="textMuted">Escrevendo...</ThemedText>
              </View>
            ) : review.isBusy ? null : !text ? (
              <Button label="Escrever a retrospectiva" onPress={() => void review.write()} />
            ) : review.isOutdated ? (
              <>
                <ThemedText tone="textMuted" style={styles.note}>
                  Seus registros mudaram depois deste texto.
                </ThemedText>
                <Button
                  label="Escrever de novo"
                  variant="outline"
                  onPress={() => void review.write()}
                />
              </>
            ) : null}
          </>
        )}

        {error ? (
          <ThemedText accessibilityRole="alert" style={styles.note}>
            {error}
          </ThemedText>
        ) : null}
      </Card>

      <ThemedText tone="textMuted" style={styles.note}>
        Uma IA escreve o texto e pode errar; os números acima vêm dos seus registros. Um serviço
        externo recebe só as quantidades e os nomes das orações e dos terços do aplicativo.
        Anotações, confissões e exame de consciência não são enviados.
      </ThemedText>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <ThemedText tone="tint" style={styles.statValue}>
        {value}
      </ThemedText>
      <ThemedText tone="textMuted" style={styles.statLabel}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  months: { flexDirection: 'row', gap: spacing.md },
  month: { flex: 1 },
  card: { padding: spacing.lg, gap: spacing.md },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 34, lineHeight: 42, fontWeight: '800' },
  statLabel: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  loading: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  note: { fontSize: 14, lineHeight: 20 },
});
