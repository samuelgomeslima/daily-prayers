import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AiConsent } from '@/components/ai-consent';
import { ReportAnswer } from '@/components/report-answer';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { VoiceInput } from '@/components/voice-input';
import { CATEGORY_LABELS, type PracticeValues } from '@/constants/life-plan';
import { spacing } from '@/constants/spacing';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { postToAi } from '@/utils/ai-request';
import { describeSchedule, type Practice } from '@/utils/life-plan';
import { reviewChanges, type PlanProposal, type ReviewedChange } from '@/utils/plan-changes';

/** Keep in step with api/src/lib/life-plan.js. */
const MAX_TEXT_LENGTH = 5000;

type PlanAssistantProps = {
  practices: Practice[];
  onApply: (changes: ReviewedChange[]) => void;
  onClose: () => void;
};

const ACTION_LABELS = { add: 'Incluir', edit: 'Mudar', remove: 'Remover' };

/**
 * Creates or changes the life plan from what the person says or writes. The AI only suggests:
 * nothing is saved before the person sees the changes and agrees. Mount it only while it is open.
 */
export function PlanAssistant({ practices, onApply, onClose }: PlanAssistantProps) {
  const { language, t } = useLanguage();

  const describe = (values: PracticeValues) =>
    [
      values.time_of_day ?? t('sem horário'),
      describeSchedule(values, language, t),
      t(CATEGORY_LABELS[values.category]),
      values.description,
    ]
      .filter(Boolean)
      .join(' · ');

  const palette = usePalette();
  const { token } = useAuth();
  const isNewPlan = practices.length === 0;
  const [isRoutine, setIsRoutine] = useState(isNewPlan);
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [changes, setChanges] = useState<ReviewedChange[] | null>(null);
  const [skipped, setSkipped] = useState<number[]>([]);

  const propose = async (request: string) => {
    if (!token || !request.trim()) {
      return;
    }

    setIsThinking(true);
    setError(null);

    try {
      const proposal = await postToAi<PlanProposal>('life-plan', token, {
        text: request.trim(),
        isRoutine,
        practices: practices.map(({ title, description, frequency, weekdays, time_of_day }) => ({
          title,
          description,
          frequency,
          weekdays,
          time_of_day,
        })),
      });
      setChanges(reviewChanges(proposal.changes, practices));
      setMessage(proposal.message);
      setSkipped([]);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível montar as mudanças.');
    } finally {
      setIsThinking(false);
    }
  };

  const handleVoice = (spoken: string) => {
    const request = [text.trim(), spoken].filter(Boolean).join('\n');
    setText(request);
    void propose(request);
  };

  const chosen = changes?.filter((_, index) => !skipped.includes(index)) ?? [];

  const renderRequest = () => (
    <>
      {isNewPlan ? (
        <View style={styles.modes}>
          {[
            { label: t('Quero uma sugestão'), value: true },
            { label: t('Já sei o que quero'), value: false },
          ].map(({ label, value }) => (
            <Pressable
              key={label}
              accessibilityRole="radio"
              aria-checked={isRoutine === value}
              disabled={isThinking || isRecording}
              onPress={() => setIsRoutine(value)}
              style={[
                styles.mode,
                {
                  borderColor: isRoutine === value ? palette.tint : palette.border,
                  backgroundColor: isRoutine === value ? palette.tint : 'transparent',
                },
              ]}>
              <ThemedText tone={isRoutine === value ? 'onTint' : 'text'} style={styles.action}>
                {label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      ) : null}
      <ThemedText>
        {isRoutine
          ? t('Conte como é a sua rotina, e a IA sugere um plano que caiba nela. Por exemplo: "Acordo às seis, trabalho das oito às cinco e vou de ônibus. À noite cuido dos filhos. Hoje só rezo antes de dormir."')
          : isNewPlan
            ? t('Conte como quer que seja o seu plano. Por exemplo: "Quero rezar o terço todo dia às sete da noite e ler a Bíblia aos sábados."')
            : t('Diga o que quer mudar. Por exemplo: "Passe o terço para as oito da noite e inclua a leitura da Bíblia aos sábados."')}
      </ThemedText>
      {token ? (
        <AiConsent sends={t('Ela recebe o que você disser ou escrever aqui e as práticas do seu plano.')}>
          {isThinking ? null : (
            <VoiceInput
              label={t('Gravar áudio')}
              maxMinutes={5}
              onText={handleVoice}
              onBusyChange={setIsRecording}
            />
          )}
          <TextInput
            accessibilityLabel={isRoutine ? t('Como é a sua rotina') : t('O que você quer no plano')}
            placeholder={t('Se preferir, escreva aqui')}
            placeholderTextColor={palette.textMuted}
            value={text}
            onChangeText={setText}
            editable={!isThinking && !isRecording}
            maxLength={MAX_TEXT_LENGTH}
            multiline
            style={[
              styles.input,
              {
                borderColor: palette.border,
                backgroundColor: palette.surfaceMuted,
                color: palette.text,
              },
            ]}
          />
          {isThinking ? (
            <View style={styles.loading} accessibilityLiveRegion="polite">
              <ActivityIndicator color={palette.tint} />
              <ThemedText tone="textMuted">{isRoutine ? t('Montando a sugestão...') : t('Montando as mudanças...')}</ThemedText>
            </View>
          ) : text.trim() && !isRecording ? (
            <Button
              label={isRoutine ? t('Ver a sugestão') : t('Ver as mudanças')}
              onPress={() => void propose(text)}
            />
          ) : null}
          <ThemedText tone="textMuted" style={styles.note}>{t('O texto e as práticas do seu plano são enviados à IA. Nada muda antes de você confirmar.')}</ThemedText>
        </AiConsent>
      ) : (
        <SignInPrompt text={t('Entre na sua conta para usar a IA no plano.')} />
      )}
      {error ? (
        <ThemedText accessibilityRole="alert" tone="danger">
          {t(error)}
        </ThemedText>
      ) : null}
    </>
  );

  const renderReview = (reviewed: ReviewedChange[]) => (
    <>
      <ThemedText tone="textMuted">{t('Você disse: “{text}”', { text: text.trim() })}</ThemedText>
      {message ? <ThemedText accessibilityRole="alert">{t(message)}</ThemedText> : null}
      {reviewed.length === 0 ? (
        <ThemedText>{t('Nenhuma mudança para fazer no plano.')}</ThemedText>
      ) : (
        <ThemedText>
          {isRoutine
            ? t('É só um ponto de partida: desmarque o que não quiser e ajuste os horários depois. Se puder, converse sobre o plano com um sacerdote ou diretor espiritual.')
            : t('Confira e desmarque o que não quiser.')}
        </ThemedText>
      )}
      {reviewed.map((change, index) => {
        const isChosen = !skipped.includes(index);
        const title = change.action === 'remove' ? change.before.title : change.after.title;
        const isRenamed = change.action === 'edit' && change.before.title !== title;

        return (
          <Pressable
            key={index}
            accessibilityRole="checkbox"
            accessibilityLabel={`${t(ACTION_LABELS[change.action])}: ${title}`}
            aria-checked={isChosen}
            onPress={() =>
              setSkipped(isChosen ? [...skipped, index] : skipped.filter((other) => other !== index))
            }
            style={[styles.change, { borderColor: isChosen ? palette.tint : palette.border }]}>
            <MaterialIcons
              name={isChosen ? 'check-box' : 'check-box-outline-blank'}
              size={26}
              color={isChosen ? palette.tint : palette.icon}
            />
            <View style={styles.changeText}>
              <ThemedText
                tone={change.action === 'remove' ? 'danger' : 'tint'}
                style={styles.action}>
                {t(ACTION_LABELS[change.action])}
              </ThemedText>
              <ThemedText style={styles.changeTitle}>{title}</ThemedText>
              {change.action === 'edit' ? (
                <ThemedText tone="textMuted" style={styles.note}>{t('Antes: {practice}', {
                    practice: `${isRenamed ? `${change.before.title} · ` : ''}${describe(change.before)}`,
                  })}</ThemedText>
              ) : null}
              <ThemedText style={styles.note}>
                {change.action === 'remove'
                  ? t('As marcações desta prática também serão apagadas.')
                  : change.action === 'edit'
                    ? t('Depois: {practice}', { practice: describe(change.after) })
                    : describe(change.after)}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
      {chosen.length > 0 ? (
        <Button
          label={chosen.length === 1 ? t('Salvar 1 mudança') : t('Salvar {count} mudanças', { count: chosen.length })}
          onPress={() => onApply(chosen)}
        />
      ) : null}
      {message || reviewed.length > 0 ? (
        <ReportAnswer
          feature="life-plan"
          answer={[
            message,
            ...reviewed.map((change) =>
              change.action === 'remove'
                ? `${t(ACTION_LABELS.remove)}: ${change.before.title}`
                : `${t(ACTION_LABELS[change.action])}: ${change.after.title} · ${describe(change.after)}`,
            ),
          ]
            .filter(Boolean)
            .join('\n')}
        />
      ) : null}
      <Button variant="outline" label={t('Corrigir o que eu disse')} onPress={() => setChanges(null)} />
    </>
  );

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
            <ThemedText type="subtitle">
              {isNewPlan ? t('Montar o plano com a IA') : t('Atualizar o plano com a IA')}
            </ThemedText>
            {changes ? renderReview(changes) : renderRequest()}
            <Button variant="outline" label={t('Cancelar')} onPress={onClose} />
          </ScrollView>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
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
  content: { padding: 20, gap: spacing.md },
  input: {
    minHeight: 88,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: 'top',
  },
  loading: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  mode: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  note: { fontSize: 13, lineHeight: 18 },
  change: {
    flexDirection: 'row',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: 14,
    padding: spacing.md,
  },
  changeText: { flex: 1, gap: 2 },
  action: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  changeTitle: { fontWeight: '600' },
});
