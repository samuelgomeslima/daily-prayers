import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DayStrip } from '@/components/day-strip';
import { DevotionNotice } from '@/components/devotion-notice';
import { PracticeForm } from '@/components/practice-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  CATEGORY_LABELS,
  EMPTY_PRACTICE,
  SUGGESTED_PRACTICES,
  type PracticeValues,
} from '@/constants/life-plan';
import { Colors, Fonts } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createId } from '@/hooks/use-rosary-counter';
import {
  comparePractices,
  describeSchedule,
  formatDay,
  isDueOn,
  isFlexible,
  marksInPeriod,
  type Practice,
} from '@/utils/life-plan';

export default function LifePlanScreen() {
  const palette = Colors[useColorScheme() ?? 'light'];
  const router = useRouter();
  const devotion = useDevotion();
  const { isReady, today, practices, marksByPractice, massDays, confessionDays, refresh } =
    devotion;
  // Null follows today, also when the day turns with the app open.
  const [pastDay, setPastDay] = useState<string | null>(null);
  const [editing, setEditing] = useState<Practice | 'new' | null>(null);
  const day = pastDay ?? today;

  // The confession screen writes its dates straight to the account; bring them when coming back.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={palette.tint} />
      </View>
    );
  }

  const sorted = [...practices].sort(comparePractices);
  const doneDays = (practice: Practice) =>
    practice.tracker === 'mass'
      ? massDays
      : practice.tracker === 'confession'
        ? confessionDays
        : (marksByPractice[practice.id] ?? []);
  const marksOf = (practice: Practice, on: string) => marksInPeriod(practice, on, doneDays(practice));

  const dueToday = sorted.filter((practice) => !isFlexible(practice) && isDueOn(practice, day));
  const thisWeek = sorted.filter(
    (practice) => isFlexible(practice) && practice.frequency === 'weekly',
  );
  const thisMonth = sorted.filter((practice) => practice.frequency === 'monthly');
  const otherDays = sorted.filter((practice) => !isDueOn(practice, day));
  const doneCount = dueToday.filter((practice) => marksOf(practice, day).length > 0).length;

  const titles = new Set(practices.map((practice) => practice.title.toLowerCase()));
  const suggestions = SUGGESTED_PRACTICES.filter(({ title }) => !titles.has(title.toLowerCase()));

  const toggle = (practice: Practice) => {
    const marks = marksOf(practice, day);

    if (practice.tracker) {
      const isMass = practice.tracker === 'mass';

      // Only the day on screen: the other days are facts of their own calendar.
      if (marks.length > 0 && !marks.includes(day)) {
        router.push(isMass ? '/mass' : '/confession');
      } else {
        void (isMass ? devotion.setMass : devotion.setConfession)(day, marks.length === 0);
      }
    } else if (marks.length > 0) {
      void devotion.setPracticeMarks(practice.id, marks, false);
    } else {
      void devotion.setPracticeMarks(practice.id, [day], true);
    }
  };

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
            marks={canMark ? marksOf(practice, day) : []}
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
          <ThemedText style={styles.intro}>
            Monte o seu plano: escolha entre as sugestões abaixo ou crie as suas próprias orações,
            leituras e compromissos, com dia e horário.
          </ThemedText>
        ) : (
          <ThemedView
            style={[styles.card, { borderColor: palette.border }]}
            lightColor={Colors.light.surface}
            darkColor={Colors.dark.surface}>
            <DayStrip
              today={today}
              selected={day}
              onSelect={(next) => setPastDay(next === today ? null : next)}
              isMarked={(other) => practices.some((practice) => doneDays(practice).includes(other))}
            />
            <ThemedText style={styles.summary}>
              {day === today ? 'Hoje' : formatDay(day)}:{' '}
              {dueToday.length === 0
                ? 'nada programado para este dia.'
                : `${doneCount} de ${dueToday.length} ${dueToday.length === 1 ? 'cumprida' : 'cumpridas'}.`}
            </ThemedText>
          </ThemedView>
        )}

        {renderGroup(day === today ? 'Para hoje' : 'Para este dia', dueToday)}
        {renderGroup('Uma vez nesta semana', thisWeek)}
        {renderGroup('Uma vez neste mês', thisMonth)}
        {renderGroup('Em outros dias', otherDays, false)}

        <Pressable
          accessibilityRole="button"
          onPress={() => setEditing('new')}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: palette.tint },
            pressed && styles.dimmed,
          ]}>
          <ThemedText style={styles.addButtonLabel}>Adicionar prática</ThemedText>
        </Pressable>

        {suggestions.length > 0 ? (
          <View style={styles.group}>
            <ThemedText type="subtitle" style={styles.groupTitle}>
              Sugestões
            </ThemedText>
            <ThemedText style={styles.hint}>
              Toque para incluir no plano. Depois você pode mudar o dia e o horário.
            </ThemedText>
            <View style={styles.suggestions}>
              {suggestions.map((suggestion) => (
                <Pressable
                  key={suggestion.title}
                  accessibilityRole="button"
                  accessibilityLabel={`Incluir ${suggestion.title}`}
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
  const palette = Colors[useColorScheme() ?? 'light'];
  const isDone = marks.length > 0;
  const doneOnOtherDay = isDone && !marks.includes(day);
  const details = [
    practice.time_of_day,
    CATEGORY_LABELS[practice.category],
    describeSchedule(practice),
  ].filter(Boolean);

  const text = (
    <View style={styles.rowText}>
      <ThemedText style={styles.rowTitle}>{practice.title}</ThemedText>
      <ThemedText style={styles.rowDetails}>{details.join(' · ')}</ThemedText>
      {practice.description ? (
        <ThemedText style={styles.rowDetails}>{practice.description}</ThemedText>
      ) : null}
      {doneOnOtherDay ? (
        <ThemedText style={[styles.rowDetails, { color: palette.tint }]}>
          Cumprida em {formatDay(marks[marks.length - 1])}
        </ThemedText>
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
        accessibilityLabel={`Editar ${practice.title}`}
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
    fontFamily: Fonts.serif,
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
    color: '#ffffff',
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
