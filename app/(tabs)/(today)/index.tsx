import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ConfessionReminderCard } from '@/components/confession-reminder-card';
import { DayStrip } from '@/components/day-strip';
import { DevotionNotice } from '@/components/devotion-notice';
import { NovenaReminderCard } from '@/components/novena-reminder-card';
import { PixDonationCard } from '@/components/pix-donation-card';
import { RecordAssistant } from '@/components/record-assistant';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { Screen } from '@/components/ui/screen';
import { LINKS } from '@/constants/links';
import { spacing } from '@/constants/spacing';
import { getTodayMysterySet, ROSARY_MYSTERY_SETS } from '@/constants/rosary';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useLiturgicalDay } from '@/contexts/liturgical-context';
import { useDayPlan } from '@/hooks/use-day-plan';
import { useIsWide } from '@/hooks/use-is-wide';
import { usePalette } from '@/hooks/use-palette';
import { formatDay, formatLongDay } from '@/utils/languages';
import type { Practice } from '@/utils/life-plan';
import { chapletOfPractice } from '@/utils/rosary-counters';

export default function TodayScreen() {
  const { language, t } = useLanguage();
  const isWide = useIsWide();
  const { isReady, today, practices } = useDevotion();
  const { season, celebration } = useLiturgicalDay();
  // Null follows today, also when the day turns with the app open.
  const [pastDay, setPastDay] = useState<string | null>(null);
  const day = pastDay ?? today;
  const plan = useDayPlan(day);

  return (
    <Screen
      title={t('Hoje')}
      fullWidth
      subtitle={
        // Until the day is known, the lines are empty, but keep their place.
        [isReady ? formatLongDay(today, language) : ' ', celebration && t(celebration), t(season)].filter(Boolean).join('\n')
      }
      accessory={
        isReady && practices.length > 0 ? (
          <DayStrip
            today={today}
            selected={day}
            onSelect={(next) => setPastDay(next === today ? null : next)}
            isMarked={plan.isMarkedOn}
            onHeader={!isWide}
          />
        ) : null
      }>
      <PixDonationCard />
      <View style={isWide ? styles.columns : styles.stack}>
        <View style={isWide ? styles.mainColumn : styles.stack}>
          <ConfessionReminderCard />
          <NovenaReminderCard />
          <RecordAssistant />
          {isReady ? <PlanCard plan={plan} day={day} /> : <ActivityIndicator />}
          <DevotionNotice />
        </View>
        <View style={isWide ? styles.sideColumn : styles.stack}>
          <RowGroup title={t('Para o dia')}>
            <LinkRow
              title={t('Liturgia diária')}
              description={t('Leituras, na {source}', { source: LINKS[language].source })}
              url={LINKS[language].readings}
            />
            <LinkRow
              title={t('Santo do dia')}
              description={LINKS[language].saintSource}
              url={LINKS[language].saint}
            />
            <LinkRow
              title={t('Missas e confissões')}
              description={t('Horários por bairro em Belo Horizonte')}
              leavesArea
              href="/mass-times"
            />
          </RowGroup>
          <RowGroup title={t('Da Igreja')}>
            <LinkRow title={t('Vatican News em português')} url={LINKS[language].vaticanNews} />
            <LinkRow
              title={t('Portal do Vaticano')}
              url={LINKS[language].vatican}
            />
          </RowGroup>
        </View>
      </View>
    </Screen>
  );
}

function PlanCard({ plan, day }: { plan: ReturnType<typeof useDayPlan>; day: string }) {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const { today, practices } = useDevotion();
  const flexible = [...plan.thisWeek, ...plan.thisMonth];

  if (practices.length === 0) {
    return (
      <View style={styles.group}>
        <ThemedText type="subtitle" accessibilityRole="header">{t('Plano de vida')}</ThemedText>
        <Card style={styles.empty}>
          <ThemedText>{t('Escolha as orações, leituras e sacramentos que quer viver a cada dia. Eles aparecem aqui para você marcar.')}</ThemedText>
          <Button label={t('Montar meu plano')} href="/life-plan" />
        </Card>
        <RowGroup>
          <LinkRow
            icon="sparkles"
            title={t('Terço de hoje')}
            description={t(getTodayMysterySet(ROSARY_MYSTERY_SETS)?.title ?? '')}
            leavesArea
            href={{ pathname: '/rosaries', params: { open: 'today' } }}
          />
        </RowGroup>
      </View>
    );
  }

  return (
    <View style={styles.group}>
      <View style={styles.planHeader}>
        <ThemedText type="subtitle" accessibilityRole="header">{t('Plano de vida')}</ThemedText>
        <ThemedText tone="textMuted" style={styles.small}>{day === today ? '' : `${formatDay(day, language)}: `}
          {plan.dueToday.length === 1
            ? t('{done} de {count} cumprida', { done: plan.doneCount, count: 1 })
            : t('{done} de {count} cumpridas', { done: plan.doneCount, count: plan.dueToday.length })}
        </ThemedText>
      </View>
      <Card>
        {[...plan.dueToday, ...flexible].map((practice, index) => (
          <View
            key={practice.id}
            style={index > 0 && { borderTopWidth: 1, borderTopColor: palette.border }}>
            <PlanRow
              practice={practice}
              isToday={day === today}
              isDone={plan.marksOf(practice).length > 0}
              onToggle={() => plan.toggle(practice)}
            />
          </View>
        ))}
        {plan.dueToday.length + flexible.length === 0 ? (
          <ThemedText tone="textMuted" style={styles.empty}>{t('Nada programado para este dia.')}</ThemedText>
        ) : null}
      </Card>
      <Button label={t('Editar plano')} variant="outline" href="/life-plan" />
    </View>
  );
}

type PlanRowProps = {
  practice: Practice;
  isToday: boolean;
  isDone: boolean;
  onToggle: () => void;
};

function PlanRow({ practice, isToday, isDone, onToggle }: PlanRowProps) {
  const { t } = useLanguage();
  const palette = usePalette();
  const chaplet = isToday && !isDone ? chapletOfPractice(practice.title) : null;
  const canPray = chaplet !== null;
  const period =
    practice.frequency === 'monthly'
      ? t('Neste mês')
      : practice.frequency === 'weekly' && practice.weekdays.length === 0
        ? t('Nesta semana')
        : null;
  const details = [
    chaplet === 'today' ? t(getTodayMysterySet(ROSARY_MYSTERY_SETS)?.title ?? '') : null,
    period,
    canPray ? practice.time_of_day : null,
  ].filter(Boolean);

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={practice.title}
        aria-checked={isDone}
        onPress={onToggle}
        style={styles.rowMain}>
        <MaterialIcons
          name={isDone ? 'check-circle' : 'radio-button-unchecked'}
          size={26}
          color={palette.tint}
        />
        <View style={styles.rowText}>
          <ThemedText tone={isDone ? 'textMuted' : 'text'} style={styles.rowTitle}>
            {practice.title}
          </ThemedText>
          {details.length > 0 ? (
            <ThemedText tone="tint" style={styles.small}>
              {details.join(' · ')}
            </ThemedText>
          ) : null}
        </View>
        {!canPray && practice.time_of_day ? (
          <ThemedText tone="textMuted" style={styles.small}>
            {practice.time_of_day}
          </ThemedText>
        ) : null}
      </Pressable>
      {canPray ? (
        <Button
          label={t('Rezar')}
          accessibilityLabel={t('Rezar: {title}', { title: practice.title })}
          leavesArea
          href={{ pathname: '/rosaries', params: { open: chaplet, practice: practice.id } }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xl },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 28 },
  mainColumn: { flex: 3, gap: spacing.xl },
  sideColumn: { flex: 2, gap: spacing.xl },
  group: { gap: 10 },
  planHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  small: { fontSize: 14, lineHeight: 20 },
  empty: { padding: spacing.lg, gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 14 },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 54,
    paddingVertical: 8,
    paddingLeft: 14,
  },
  rowText: { flex: 1 },
  rowTitle: { fontWeight: '700', lineHeight: 22 },
});
