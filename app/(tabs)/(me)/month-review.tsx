import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AiConsent } from '@/components/ai-consent';
import { DevotionNotice } from '@/components/devotion-notice';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ReportAnswer } from '@/components/report-answer';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { spacing } from '@/constants/spacing';
import { useAuth } from '@/contexts/auth-context';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useMonthReview } from '@/hooks/use-month-review';
import { usePalette } from '@/hooks/use-palette';
import { capitalize, MONTHS } from '@/utils/languages';
import { hasRecords, reviewMonths } from '@/utils/month-review';

/** In the first days of a month, the one to look back on is the month that just ended. */
const FIRST_DAYS = 7;

const SENT_TO_AI =
  'Ela recebe só as quantidades e os nomes das orações e dos terços do aplicativo.';


/** The key starts the screen over, so that nobody sees the review of another account. */
export default function MonthReviewScreen() {
  const { t } = useLanguage();
  const { user, token } = useAuth();

  return (
    <ParallaxScrollView>
      {token ? (
        <MonthReview key={user?.id} />
      ) : (
        <Card style={styles.card}>
          <SignInPrompt text={t('Entre na sua conta para ver a retrospectiva do mês.')} />
        </Card>
      )}
    </ParallaxScrollView>
  );
}

function MonthReview() {
  const { language, t } = useLanguage();
  const monthName = (month: string) => MONTHS[language][Number(month.slice(5)) - 1];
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
              label={capitalize(monthName(option))}
              accessibilityLabel={option === month
                  ? t('Ver {month}, selecionado', { month: monthName(option) })
                  : t('Ver {month}', { month: monthName(option) })}
              variant={option === month ? 'filled' : 'outline'}
              onPress={() => setChosen(option)}
            />
          </View>
        ))}
      </View>

      <Card style={styles.card}>
        <ThemedText type="subtitle" accessibilityRole="header">
          {month === current ? t('O mês até agora') : t('O mês que passou')}
        </ThemedText>

        {facts ? (
          <View style={styles.stats}>
            <Stat label={t('Dias de oração')} value={facts.prayerDays} />
            <Stat label={t('Terços')} value={facts.rosaries} />
            <Stat label={t('Missas')} value={facts.masses} />
          </View>
        ) : null}

        {/* The saved text needs no internet, unlike the numbers. */}
        {text ? (
          <>
            <ThemedText selectable>{text}</ThemedText>
            <ReportAnswer key={text} feature="month-review" answer={text} />
          </>
        ) : null}

        {!facts ? (
          review.hasLoadError ? (
            <>
              <ThemedText accessibilityRole="alert">{t('Não foi possível ler seus registros. Verifique sua internet.')}</ThemedText>
              <Button label={t('Tentar de novo')} variant="outline" onPress={() => void review.retry()} />
            </>
          ) : (
            <ActivityIndicator color={palette.tint} />
          )
        ) : !hasRecords(facts) ? (
          <ThemedText tone="textMuted">{t('Nada registrado em {month}. O que você marcar nas orações, nos terços e nas missas aparece aqui.', { month: monthName(month) })}</ThemedText>
        ) : review.isWriting ? (
          <View style={styles.loading} accessibilityLiveRegion="polite">
            <ActivityIndicator color={palette.tint} />
            <ThemedText tone="textMuted">{t('Escrevendo...')}</ThemedText>
          </View>
        ) : review.isBusy || !review.canWrite ? null : !text ? (
          <AiConsent label={t('Escrever a retrospectiva')} sends={t(SENT_TO_AI)}>
            <Button label={t('Escrever a retrospectiva')} onPress={() => void review.write()} />
          </AiConsent>
        ) : review.isOutdated ? (
          <>
            <ThemedText tone="textMuted" style={styles.note}>
              {review.isInOtherLanguage
                ? t('Este texto foi escrito em outro idioma.')
                : t('Seus registros mudaram depois deste texto.')}
            </ThemedText>
            <AiConsent label={t('Escrever de novo')} sends={t(SENT_TO_AI)}>
              <Button
                label={t('Escrever de novo')}
                variant="outline"
                onPress={() => void review.write()}
              />
            </AiConsent>
          </>
        ) : null}

        {error ? (
          <ThemedText accessibilityRole="alert" style={styles.note}>
            {t(error)}
          </ThemedText>
        ) : null}
      </Card>

      <ThemedText tone="textMuted" style={styles.note}>{t('Uma IA escreve o texto e pode errar; os números acima vêm dos seus registros. Um serviço externo recebe só as quantidades e os nomes das orações e dos terços do aplicativo. Anotações, confissões e exame de consciência não são enviados.')}</ThemedText>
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
