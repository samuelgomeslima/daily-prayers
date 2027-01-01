import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { spacing } from '@/constants/spacing';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { logFailure } from '@/utils/error-report';
import { getSupabase } from '@/utils/supabase';

/** Keep in step with the table ai_reports. */
const MAX_ANSWER_LENGTH = 10000;
const MAX_COMMENT_LENGTH = 1000;

type ReportAnswerProps = {
  feature: 'doctrine' | 'life-plan' | 'month-review';
  /** Only for the doctrine: the other requests are about the life of the person. */
  question?: string;
  answer: string;
};

/** Tells who maintains the app about a bad answer of the AI. Google Play requires this. */
export function ReportAnswer({ feature, question = '', answer }: ReportAnswerProps) {
  const { t } = useLanguage();
  const palette = usePalette();
  const [step, setStep] = useState<'closed' | 'open' | 'sending' | 'sent'>('closed');
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setStep('sending');
    setError(null);

    const { error: failure } = await getSupabase()
      .from('ai_reports')
      .insert({
        feature,
        question,
        answer: answer.slice(0, MAX_ANSWER_LENGTH),
        comment: comment.trim(),
      });

    if (failure) {
      logFailure('Não foi possível enviar a denúncia.', failure);
      setError('Não foi possível enviar. Verifique sua internet e tente novamente.');
      setStep('open');
    } else {
      setStep('sent');
    }
  };

  if (step === 'sent') {
    return (
      <ThemedText accessibilityRole="alert" tone="textMuted" style={styles.note}>{t('Denúncia enviada. Obrigado por avisar.')}</ThemedText>
    );
  }

  if (step === 'closed') {
    return (
      <ThemedText
        accessibilityRole="button"
        tone="textMuted"
        onPress={() => setStep('open')}
        style={styles.open}>{t('Denunciar esta resposta')}</ThemedText>
    );
  }

  return (
    <View style={styles.form}>
      <ThemedText style={styles.note}>
        {question
          ? t('A pergunta e a resposta serão enviadas a quem mantém o app, para corrigir o problema.')
          : t('O texto da IA será enviado a quem mantém o app, para corrigir o problema.')}
      </ThemedText>
      <TextInput
        accessibilityLabel={t('O que há de errado')}
        placeholder={t('O que há de errado? (opcional)')}
        placeholderTextColor={palette.textMuted}
        value={comment}
        onChangeText={setComment}
        maxLength={MAX_COMMENT_LENGTH}
        multiline
        style={[
          styles.input,
          { borderColor: palette.border, color: palette.text, backgroundColor: palette.background },
        ]}
      />
      {error ? (
        <ThemedText accessibilityRole="alert" tone="danger" style={styles.note}>
          {t(error)}
        </ThemedText>
      ) : null}
      {step === 'sending' ? (
        <ThemedText tone="textMuted">{t('Enviando...')}</ThemedText>
      ) : (
        <>
          <Button label={t('Enviar denúncia')} onPress={() => void send()} />
          <Button variant="outline" label={t('Voltar')} onPress={() => setStep('closed')} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  note: { fontSize: 14, lineHeight: 20 },
  open: { fontSize: 14, lineHeight: 20, paddingVertical: spacing.md, textDecorationLine: 'underline' },
  input: {
    minHeight: 72,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: 'top',
  },
});
