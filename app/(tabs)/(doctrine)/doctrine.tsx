import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, TextInput, View } from 'react-native';

import { AiConsent } from '@/components/ai-consent';
import { DoctrineAnswerCard } from '@/components/doctrine-answer-card';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { Screen } from '@/components/ui/screen';
import { VoiceInput } from '@/components/voice-input';
import { LINKS } from '@/constants/links';
import { spacing } from '@/constants/spacing';
import { FontFiles } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { SessionExpiredError } from '@/utils/ai-request';
import {
  askDoctrine,
  type DoctrineAnswer,
  type DoctrineDocument,
  loadDoctrineLibrary,
  MAX_QUESTION_LENGTH,
} from '@/utils/doctrine';

type Entry = DoctrineAnswer & { id: number; question: string };

/** The key starts the screen over, so that nobody sees the questions of another account. */
export default function DoctrineScreen() {
  const { user } = useAuth();

  return <DoctrineContent key={user?.id ?? 'signed-out'} />;
}

function DoctrineContent() {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const { token, signOut } = useAuth();
  const [question, setQuestion] = useState('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [documents, setDocuments] = useState<DoctrineDocument[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    // The list is a courtesy: without it the questions still work.
    loadDoctrineLibrary().then(
      (loaded) => isCurrent && setDocuments(loaded),
      () => undefined,
    );
    return () => {
      isCurrent = false;
    };
  }, []);

  const ask = async (text: string) => {
    const trimmed = text.trim();

    if (!trimmed || !token || isAsking) {
      return;
    }

    if (trimmed.length > MAX_QUESTION_LENGTH) {
      setError(t('A pergunta passou de {max} letras. Encurte o texto e toque em Perguntar.', { max: MAX_QUESTION_LENGTH }));
      return;
    }

    setIsAsking(true);
    setError(null);

    try {
      const answer = await askDoctrine(trimmed, token);
      setEntries((previous) => [{ ...answer, id: Date.now(), question: trimmed }, ...previous]);
      setQuestion('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível responder agora.');

      if (failure instanceof SessionExpiredError) {
        await signOut().catch(() => undefined);
      }
    } finally {
      setIsAsking(false);
    }
  };

  const handleVoice = (spoken: string) => {
    setQuestion(spoken);
    void ask(spoken);
  };

  return (
    <Screen title={t('Doutrina')} subtitle={t('Respostas a partir de documentos da Igreja')}>
      <Card style={styles.form}>
        {token ? (
          <AiConsent sends={t('Ela recebe as perguntas que você escreve ou grava aqui.')}>
            <TextInput
              accessibilityLabel={t('Sua pergunta')}
              value={question}
              onChangeText={setQuestion}
              editable={!isAsking && !isRecording}
              multiline
              placeholder={t('O que a Igreja ensina sobre a oração?')}
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                { borderColor: palette.border, color: palette.text, backgroundColor: palette.background },
              ]}
            />
            {isAsking ? (
              <View style={styles.loading} accessibilityLiveRegion="polite">
                <ActivityIndicator color={palette.tint} />
                <ThemedText tone="textMuted">{t('Procurando nos documentos...')}</ThemedText>
              </View>
            ) : (
              <>
                {isRecording ? null : <Button label={t('Perguntar')} onPress={() => void ask(question)} />}
                <VoiceInput
                  label={t('Perguntar por áudio')}
                  maxMinutes={1}
                  onText={handleVoice}
                  onBusyChange={setIsRecording}
                />
              </>
            )}
          </AiConsent>
        ) : (
          <SignInPrompt />
        )}
        {error ? (
          <ThemedText accessibilityRole="alert" style={styles.note}>
            {t(error)}
          </ThemedText>
        ) : null}
        <ThemedText tone="textMuted" style={styles.note}>{t('Uma IA escreve a resposta e pode errar, então confira os trechos citados. Cada pergunta é respondida sozinha, sem lembrar da anterior. Não conte pecados nem dados pessoais: a pergunta é enviada a um serviço externo.')}</ThemedText>
      </Card>

      {entries.map((entry) => (
        <DoctrineAnswerCard key={entry.id} {...entry} />
      ))}

      {documents.length > 0 ? (
        <RowGroup title={t('Documentos da biblioteca')}>
          {documents.map(({ id, title, year, translation, omitted, source }) => (
            <LinkRow
              key={id}
              title={t(title)}
              description={[year && `${year}.`, translation && t(translation), omitted && t(omitted)]
                .filter(Boolean)
                .join(' ')}
              url={source}
            />
          ))}
          <LinkRow
            title={t('Catecismo da Igreja Católica')}
            description={t('O texto atual, no site do Vaticano. Ele não está na biblioteca: confira nele o que vale hoje.')}
            url={LINKS[language].catechism}
          />
        </RowGroup>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { padding: spacing.lg, gap: spacing.md },
  input: {
    minHeight: 88,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    // Below 16, iPhones zoom the page when the field is touched.
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: 'top',
    ...Platform.select({ web: { fontFamily: FontFiles.regular } }),
  },
  loading: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  note: { fontSize: 14, lineHeight: 20 },
});
