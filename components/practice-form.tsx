import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CATEGORY_LABELS, FREQUENCY_LABELS, type PracticeValues } from '@/constants/life-plan';
import { Colors } from '@/constants/theme';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { SHORT_WEEKDAYS } from '@/utils/languages';
import {
  parseTime,
  type PracticeCategory,
  type PracticeFrequency,
} from '@/utils/life-plan';

type PracticeFormProps = {
  initial: PracticeValues;
  onSave: (values: PracticeValues) => void;
  onClose: () => void;
  /** Only when the practice already exists. */
  onRemove?: () => void;
};

/** Creates or edits a practice of the life plan. Mount it only while it is open. */
export function PracticeForm({ initial, onSave, onClose, onRemove }: PracticeFormProps) {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const [values, setValues] = useState(initial);
  const [time, setTime] = useState(initial.time_of_day ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false);

  const change = (next: Partial<PracticeValues>) => {
    setValues({ ...values, ...next });
    setError(null);
  };

  const submit = () => {
    const title = values.title.trim();
    const timeOfDay = time.trim() ? parseTime(time) : null;

    if (!title) {
      setError('Dê um nome para a prática.');
      return;
    }

    if (time.trim() && !timeOfDay) {
      setError('Escreva o horário como 7:30 ou 19:00.');
      return;
    }

    onSave({
      ...values,
      title,
      description: values.description.trim(),
      weekdays: values.frequency === 'weekly' ? [...values.weekdays].sort() : [],
      time_of_day: timeOfDay,
      // The calendars of Masses and confessions only make sense for a sacrament.
      tracker: values.category === 'sacrament' ? values.tracker : null,
    });
  };

  const inputStyle = [
    styles.input,
    { borderColor: palette.border, backgroundColor: palette.surfaceMuted, color: palette.text },
  ];
  const placeholderColor = `${palette.text}80`;

  return (
    <Modal animationType="slide" transparent visible onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <ThemedView
          style={styles.sheet}
          lightColor={Colors.light.surface}
          darkColor={Colors.dark.surface}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <ThemedText type="subtitle" style={styles.title}>
              {onRemove ? t('Editar prática') : t('Nova prática')}
            </ThemedText>

            <TextInput
              accessibilityLabel={t('Nome da prática')}
              placeholder={t('Ex.: Ler Imitação de Cristo')}
              placeholderTextColor={placeholderColor}
              maxLength={120}
              value={values.title}
              onChangeText={(title) => change({ title })}
              style={inputStyle}
            />
            <TextInput
              accessibilityLabel={t('Detalhes')}
              placeholder={t('Detalhes (opcional)')}
              placeholderTextColor={placeholderColor}
              maxLength={500}
              multiline
              value={values.description}
              onChangeText={(description) => change({ description })}
              style={[inputStyle, styles.textarea]}
            />

            <ThemedText style={styles.label}>{t('Tipo')}</ThemedText>
            <View style={styles.chips}>
              {(Object.keys(CATEGORY_LABELS) as PracticeCategory[]).map((category) => (
                <Chip
                  key={category}
                  label={t(CATEGORY_LABELS[category])}
                  role="radio"
                  selected={values.category === category}
                  onPress={() => change({ category })}
                />
              ))}
            </View>
            {values.category === 'sacrament' ? (
              <>
                <Chip
                  label={t('É a Santa Missa: usar o calendário de missas')}
                  role="checkbox"
                  selected={values.tracker === 'mass'}
                  onPress={() => change({ tracker: values.tracker === 'mass' ? null : 'mass' })}
                />
                <Chip
                  label={t('É a confissão: usar as minhas datas')}
                  role="checkbox"
                  selected={values.tracker === 'confession'}
                  onPress={() =>
                    change({ tracker: values.tracker === 'confession' ? null : 'confession' })
                  }
                />
              </>
            ) : null}

            <ThemedText style={styles.label}>{t('Quando')}</ThemedText>
            <View style={styles.chips}>
              {(Object.keys(FREQUENCY_LABELS) as PracticeFrequency[]).map((frequency) => (
                <Chip
                  key={frequency}
                  label={t(FREQUENCY_LABELS[frequency])}
                  role="radio"
                  selected={values.frequency === frequency}
                  onPress={() => change({ frequency })}
                />
              ))}
            </View>
            {values.frequency === 'weekly' ? (
              <>
                <View style={styles.chips}>
                  {SHORT_WEEKDAYS[language].map((name, weekday) => {
                    const selected = values.weekdays.includes(weekday);
                    return (
                      <Chip
                        key={name}
                        label={name}
                        role="checkbox"
                        selected={selected}
                        onPress={() =>
                          change({
                            weekdays: selected
                              ? values.weekdays.filter((other) => other !== weekday)
                              : [...values.weekdays, weekday],
                          })
                        }
                      />
                    );
                  })}
                </View>
                <ThemedText style={styles.hint}>{t('Sem escolher dias, basta cumprir uma vez em qualquer dia da semana.')}</ThemedText>
              </>
            ) : null}

            <TextInput
              accessibilityLabel={t('Horário')}
              placeholder={t('Horário (opcional), ex.: 7:30')}
              placeholderTextColor={placeholderColor}
              maxLength={5}
              value={time}
              onChangeText={(text) => {
                setTime(text);
                setError(null);
              }}
              style={inputStyle}
            />

            {error ? (
              <ThemedText accessibilityRole="alert" tone="danger" style={styles.error}>
                {t(error)}
              </ThemedText>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={submit}
              style={[styles.button, { backgroundColor: palette.tint, borderColor: palette.tint }]}>
              <ThemedText tone="onTint" style={styles.buttonLabel}>{t('Salvar')}</ThemedText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={[styles.button, { borderColor: palette.border }]}>
              <ThemedText style={styles.buttonLabel}>{t('Cancelar')}</ThemedText>
            </Pressable>
            {onRemove ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => (isConfirmingRemoval ? onRemove() : setIsConfirmingRemoval(true))}
                style={styles.remove}>
                <ThemedText tone="danger" style={[styles.buttonLabel, styles.error]}>
                  {isConfirmingRemoval
                    ? t('Toque de novo para remover a prática e as marcações dela')
                    : t('Remover do plano')}
                </ThemedText>
              </Pressable>
            ) : null}
          </ScrollView>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type ChipProps = {
  label: string;
  role: 'radio' | 'checkbox';
  selected: boolean;
  onPress: () => void;
};

function Chip({ label, role, selected, onPress }: ChipProps) {
  const palette = usePalette();

  return (
    <Pressable
      accessibilityRole={role}
      aria-checked={selected}
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: selected ? palette.tint : palette.border },
        selected && { backgroundColor: palette.overlay },
      ]}>
      <ThemedText style={[styles.chipLabel, selected && { color: palette.tint }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '92%',
    borderRadius: 24,
    overflow: 'hidden',
  },
  content: {
    padding: 20,
    gap: 12,
  },
  title: {
  },
  label: {
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  textarea: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.75,
  },
  error: {
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonLabel: {
    fontWeight: '600',
    textAlign: 'center',
  },
  remove: {
    paddingVertical: 8,
  },
});
