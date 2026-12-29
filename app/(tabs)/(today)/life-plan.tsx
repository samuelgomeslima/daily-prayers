import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DayStrip } from '@/components/day-strip';
import { DevotionNotice } from '@/components/devotion-notice';
import { PlanAssistant } from '@/components/plan-assistant';
import { PracticeForm } from '@/components/practice-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  CATEGORY_LABELS,
  EMPTY_PRACTICE,
  SUGGESTED_PRACTICES,
  type PracticeValues,
} from '@/constants/life-plan';
import { Colors } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useDayPlan } from '@/hooks/use-day-plan';
import { usePalette } from '@/hooks/use-palette';
import { createId } from '@/hooks/use-rosary-counter';
import { translate } from '@/utils/i18n';
import { formatDay, LANGUAGES } from '@/utils/languages';
import { describeSchedule, type Practice } from '@/utils/life-plan';
import type { ReviewedChange } from '@/utils/plan-changes';

export default function LifePlanScreen() {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const devotion = useDevotion();
  const { isReady, today, practices } = devotion;
  // Null follows today, also when the day turns with the app open.
  const [pastDay, setPastDay] = useState<string | null>(null);
  const [editing, setEditing] = useState<Practice | 'new' | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const day = pastDay ?? today;

  const plan = useDayPlan(day);
  const { dueToday, thisWeek, thisMonth, otherDays, doneCount, marksOf, toggle } = plan;

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={palette.tint} />
      </View>
    );
  }

  const titles = new Set(practices.map((practice) => practice.title.toLowerCase()));
  // The plan keeps the titles in the language in which they were added.
  const suggestions = SUGGESTED_PRACTICES.filter(({ title }) =>
    LANGUAGES.every(({ value }) => !titles.has(translate(value, title).toLowerCase())),
  ).map((suggestion) => ({ ...suggestion, title: t(suggestion.title) }));

  const add = (values: PracticeValues) =>
    void devotion.savePractice({ ...values, id: createId(), created_at: new Date().toISOString() });

  const save = (values: PracticeValues) => {
    if (editing && editing !== 'new') {
      void devotion.savePractice({ ...editing, ...values });
    } else {
      add(values);
    }

    setEditing(null);
  };

  const applyChanges = (changes: ReviewedChange[]) => {
    for (const change of changes) {
      if (change.action === 'add') {
        add(change.after);
      } else if (change.action === 'edit') {
        void devotion.savePractice(change.after);
      } else {
        void devotion.removePractice(change.before);
      }
    }

    setIsAssistantOpen(false);
  };

  const renderGroup = (title: string, group: Practice[], canMark = true) =>
    group.length > 0 ? (
      <View style={styles.group}>
        <ThemedText type="subtitle" style={styles.groupTitle}>
          {title}
        </ThemedText>
        {group.map((practice) => (
          <PracticeRow
            key={practice.id}
            practice={practice}
            day={day}
            marks={canMark ? marksOf(practice) : []}
            onToggle={canMark ? () => toggle(practice) : undefined}
            onEdit={() => setEditing(practice)}
          />
        ))}
      </View>
    ) : null;

  return (
    <>
      <ScrollView contentContainerStyle={styles.content}>
        <DevotionNotice />

        {practices.length === 0 ? (
          <ThemedText style={styles.intro}>{t('Monte o seu plano: escolha entre as sugestões abaixo, crie as suas próprias orações, leituras e compromissos, ou conte a sua rotina para a IA sugerir um começo.')}</ThemedText>
        ) : (
          <ThemedView
            style={[styles.card, { borderColor: palette.border }]}
            lightColor={Colors.light.surface}
            darkColor={Colors.dark.surface}>
            <DayStrip
              today={today}
              selected={day}
              onSelect={(next) => setPastDay(next === today ? null : next)}
              isMarked={plan.isMarkedOn}
            />
            <ThemedText style={styles.summary}>
              {day === today ? t('Hoje') : formatDay(day, language)}:{' '}
              {dueToday.length === 0
                ? t('nada programado para este dia.')
                : dueToday.length === 1
                  ? t('{done} de {count} cumprida.', { done: doneCount, count: 1 })
                  : t('{done} de {count} cumpridas.', { done: doneCount, count: dueToday.length })}
            </ThemedText>
          </ThemedView>
        )}

        {renderGroup(day === today ? t('Para hoje') : t('Para este dia'), dueToday)}
        {renderGroup(t('Uma vez nesta semana'), thisWeek)}
        {renderGroup(t('Uma vez neste mês'), thisMonth)}
        {renderGroup(t('Em outros dias'), otherDays, false)}

        <Pressable
          accessibilityRole="button"
          onPress={() => setEditing('new')}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: palette.tint },
            pressed && styles.dimmed,
          ]}>
          <ThemedText tone="onTint" style={styles.addButtonLabel}>{t('Adicionar prática')}</ThemedText>
        </Pressable>
        <Button
          variant="outline"
          label={practices.length === 0 ? t('Montar o plano com a IA') : t('Atualizar o plano com a IA')}
          onPress={() => setIsAssistantOpen(true)}
        />

        {suggestions.length > 0 ? (
          <View style={styles.group}>
            <ThemedText type="subtitle" style={styles.groupTitle}>{t('Sugestões')}</ThemedText>
            <ThemedText style={styles.hint}>{t('Toque para incluir no plano. Depois você pode mudar o dia e o horário.')}</ThemedText>
            <View style={styles.suggestions}>
              {suggestions.map((suggestion) => (
                <Pressable
                  key={suggestion.title}
                  accessibilityRole="button"
                  accessibilityLabel={t('Incluir {title}', { title: suggestion.title })}
                  onPress={() => add(suggestion)}
                  style={({ pressed }) => [
                    styles.suggestion,
                    { borderColor: palette.border, backgroundColor: palette.surface },
                    pressed && styles.dimmed,
                  ]}>
                  <ThemedText style={styles.suggestionLabel}>+ {suggestion.title}</ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {isAssistantOpen ? (
        <PlanAssistant
          practices={practices}
          onApply={applyChanges}
          onClose={() => setIsAssistantOpen(false)}
        />
      ) : null}

      {editing ? (
        <PracticeForm
          initial={editing === 'new' ? EMPTY_PRACTICE : editing}
          onSave={save}
          onClose={() => setEditing(null)}
          onRemove={
            editing === 'new'
              ? undefined
              : () => {
                  void devotion.removePractice(editing);
                  setEditing(null);
                }
          }
        />
      ) : null}
    </>
  );
}

type PracticeRowProps = {
  practice: Practice;
  day: string;
  marks: string[];
  onToggle?: () => void;
  onEdit: () => void;
};

function PracticeRow({ practice, day, marks, onToggle, onEdit }: PracticeRowProps) {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const isDone = marks.length > 0;
  const doneOnOtherDay = isDone && !marks.includes(day);
  const details = [
    practice.time_of_day,
    t(CATEGORY_LABELS[practice.category]),
    describeSchedule(practice, language, t),
  ].filter(Boolean);

  const text = (
    <View style={styles.rowText}>
      <ThemedText style={styles.rowTitle}>{practice.title}</ThemedText>
      <ThemedText style={styles.rowDetails}>{details.join(' · ')}</ThemedText>
      {practice.description ? (
        <ThemedText style={styles.rowDetails}>{practice.description}</ThemedText>
      ) : null}
      {doneOnOtherDay ? (
        <ThemedText style={[styles.rowDetails, { color: palette.tint }]}>{t('Cumprida em {day}', { day: formatDay(marks[marks.length - 1], language) })}</ThemedText>
      ) : null}
    </View>
  );

  return (
    <ThemedView
      style={[styles.row, { borderColor: isDone ? palette.tint : palette.border }]}
      lightColor={Colors.light.surface}
      darkColor={Colors.dark.surface}>
      {onToggle ? (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={practice.title}
          aria-checked={isDone}
          onPress={onToggle}
          style={styles.rowMain}>
          <MaterialIcons
            name={isDone ? 'check-circle' : 'radio-button-unchecked'}
            size={28}
            color={isDone ? palette.tint : palette.icon}
          />
          {text}
        </Pressable>
      ) : (
        <View style={[styles.rowMain, styles.dimmed]}>{text}</View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Editar {title}', { title: practice.title })}
        onPress={onEdit}
        style={styles.editButton}>
        <IconSymbol name="square.and.pencil" size={22} color={palette.icon} />
      </Pressable>
    </ThemedView>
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
    maxWidth: 640,
    alignSelf: 'center',
    padding: 20,
    paddingBottom: 48,
    gap: 20,
  },
  intro: {
    lineHeight: 24,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  summary: {
    fontWeight: '600',
    textAlign: 'center',
  },
  group: {
    gap: 10,
  },
  groupTitle: {
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingLeft: 14,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontWeight: '600',
    lineHeight: 22,
  },
  rowDetails: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.8,
  },
  editButton: {
    padding: 14,
  },
  addButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addButtonLabel: {
    fontWeight: '600',
  },
  dimmed: {
    opacity: 0.7,
  },
  hint: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestion: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  suggestionLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
});
