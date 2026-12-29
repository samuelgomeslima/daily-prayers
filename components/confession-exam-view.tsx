import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { EXAM_GUIDANCE, EXAM_SECTIONS, type ExamSection } from '@/constants/confession-exam';
import { findPrayer } from '@/constants/prayers';
import { Colors, Fonts } from '@/constants/theme';
import { useLanguage } from '@/contexts/language-context';
import type { ConfessionExam } from '@/hooks/use-confession-exam';
import { useThemeColor } from '@/hooks/use-theme-color';

export function ConfessionExamView({ exam }: { exam: ConfessionExam }) {
  const { language, t } = useLanguage();
  const holySpiritPrayer = findPrayer('vem-espirito-santo', language);
  const [openId, setOpenId] = useState<string | null>(null);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const accentColor = useThemeColor({}, 'tint');
  const dangerColor = useThemeColor({}, 'danger');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textMuted');

  const marked = new Set(exam.marked);
  const summary = EXAM_SECTIONS.flatMap((section) =>
    section.questions.filter((question) => marked.has(question.id)),
  );
  const hasAnything = summary.length > 0 || exam.note !== '';

  return (
    <>
      <Card title={t('Prepare o coração')}>
        {EXAM_GUIDANCE.map((text) => (
          <ThemedText key={text} style={styles.text}>
            {t(text)}
          </ThemedText>
        ))}
        {holySpiritPrayer ? (
          <ThemedText style={[styles.prayer, { borderLeftColor: accentColor }]}>
            {holySpiritPrayer.text}
          </ThemedText>
        ) : null}
      </Card>

      <ThemedText style={styles.hint}>{t('O que você marca e escreve aqui fica somente neste aparelho e não vai para a sua conta. Em um aparelho compartilhado, apague ao terminar.')}</ThemedText>

      {EXAM_SECTIONS.map((section) => (
        <SectionCard
          key={section.id}
          section={section}
          marked={marked}
          isOpen={openId === section.id}
          onToggleOpen={() => setOpenId(openId === section.id ? null : section.id)}
          onToggleQuestion={exam.toggle}
          isDisabled={!exam.isReady}
        />
      ))}

      <Card title={t('Minha lista para a confissão')}>
        {summary.length === 0 ? (
          <ThemedText style={styles.text}>{t('O que você marcar no exame aparece aqui.')}</ThemedText>
        ) : (
          summary.map((question) => (
            <ThemedText key={question.id} style={styles.text}>
              • {t(question.text)}
            </ThemedText>
          ))
        )}
        <TextInput
          accessibilityLabel={t('Outras coisas que quero confessar')}
          placeholder={t('Outras coisas que quero confessar')}
          placeholderTextColor={placeholderColor}
          value={exam.note}
          onChangeText={exam.setNote}
          editable={exam.isReady}
          multiline
          autoComplete="off"
          style={[styles.input, { borderColor, color: textColor }]}
        />
        {exam.hasError ? (
          <ThemedText accessibilityRole="alert" style={styles.text}>{t('Não foi possível guardar o exame neste aparelho. Ele pode se perder ao fechar o app.')}</ThemedText>
        ) : null}
        {!hasAnything ? null : isConfirmingClear ? (
          <View style={styles.row}>
            <ThemedText style={styles.flex}>{t('Apagar tudo?')}</ThemedText>
            <TextButton label={t('Cancelar')} color={accentColor} onPress={() => setIsConfirmingClear(false)} />
            <TextButton
              label={t('Apagar')}
              color={dangerColor}
              onPress={() => {
                exam.clear();
                setIsConfirmingClear(false);
              }}
            />
          </View>
        ) : (
          <TextButton
            label={t('Apagar meu exame')}
            color={accentColor}
            onPress={() => setIsConfirmingClear(true)}
          />
        )}
      </Card>
    </>
  );
}

type SectionCardProps = {
  section: ExamSection;
  marked: Set<string>;
  isOpen: boolean;
  isDisabled: boolean;
  onToggleOpen: () => void;
  onToggleQuestion: (id: string) => void;
};

function SectionCard(props: SectionCardProps) {
  const { t } = useLanguage();
  const { section, marked, isOpen, isDisabled, onToggleOpen, onToggleQuestion } = props;
  const accentColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const count = section.questions.filter((question) => marked.has(question.id)).length;

  return (
    <ThemedView
      style={[styles.card, { borderColor }]}
      lightColor={Colors.light.surface}
      darkColor={Colors.dark.surface}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={onToggleOpen}
        style={styles.row}>
        <View style={styles.flex}>
          <ThemedText type="defaultSemiBold">{t(section.title)}</ThemedText>
          <ThemedText style={styles.hint}>{t(section.subtitle)}</ThemedText>
        </View>
        {count > 0 ? (
          <ThemedText style={{ color: accentColor }}>
            {count === 1 ? '1 marcada' : t('{count} marcadas', { count })}
          </ThemedText>
        ) : null}
        <IconSymbol
          name={isOpen ? 'chevron.up.circle.fill' : 'chevron.down.circle'}
          size={24}
          color={accentColor}
        />
      </Pressable>
      {isOpen
        ? section.questions.map((question) => {
            const isMarked = marked.has(question.id);

            return (
              <Pressable
                key={question.id}
                accessibilityRole="checkbox"
                aria-checked={isMarked}
                disabled={isDisabled}
                onPress={() => onToggleQuestion(question.id)}
                style={styles.question}>
                <View
                  style={[
                    styles.box,
                    { borderColor: accentColor },
                    isMarked && { backgroundColor: accentColor },
                  ]}>
                  {isMarked ? <ThemedText tone="onTint" style={styles.check}>✓</ThemedText> : null}
                </View>
                <ThemedText style={[styles.text, styles.flex]}>{t(question.text)}</ThemedText>
              </Pressable>
            );
          })
        : null}
    </ThemedView>
  );
}

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  const borderColor = useThemeColor({}, 'border');

  return (
    <ThemedView
      style={[styles.card, { borderColor }]}
      lightColor={Colors.light.surface}
      darkColor={Colors.dark.surface}>
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      {children}
    </ThemedView>
  );
}

type TextButtonProps = { label: string; color: string; onPress: () => void; disabled?: boolean; hint?: string };

export function TextButton({ label, color, onPress, disabled, hint }: TextButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint ?? label}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}>
      <ThemedText style={[styles.link, { color }]}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 14 },
  title: {},
  text: { lineHeight: 23 },
  hint: { fontSize: 13, lineHeight: 19, opacity: 0.8 },
  prayer: { borderLeftWidth: 3, paddingLeft: 12, lineHeight: 24, fontFamily: Fonts.prayer },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  question: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { fontWeight: '700', fontSize: 15, lineHeight: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 96,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  link: { fontWeight: '600' },
});
