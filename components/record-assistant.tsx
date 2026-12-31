import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, TextInput, View } from 'react-native';

import { AiConsent } from '@/components/ai-consent';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { prayersIn } from '@/constants/prayers';
import { spacing } from '@/constants/spacing';
import { FontFiles } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { postToAi, SessionExpiredError } from '@/utils/ai-request';
import { createId } from '@/utils/create-id';
import { formatDay } from '@/utils/languages';
import { describeSchedule, type Practice } from '@/utils/life-plan';
import {
  planRecords,
  type RecordAction,
  type RecordAnswer,
  recordOptions,
  type RecordResult,
} from '@/utils/record-request';

/** Keep in step with api/src/lib/record.js. */
const MAX_TEXT_LENGTH = 500;

/** "added" is the practice put in the plan by this line, which undoing takes away. */
type Line = RecordResult & { id: string; isUndone?: boolean; added?: Practice };

/** The key starts it over, so that nobody sees what another account recorded. */
export function RecordAssistant() {
  const { user } = useAuth();

  return <RecordAssistantCard key={user?.id ?? 'signed-out'} />;
}

/**
 * Records what the person writes that they prayed or did. The AI only tells which practices they
 * are: the marks are the same of the screens, and each one can be undone.
 */
function RecordAssistantCard() {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const { token, signOut } = useAuth();
  const devotion = useDevotion();
  const [text, setText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);

  // The answer takes a while, and must be compared with what is marked when it arrives.
  const latestRef = useRef<typeof devotion | null>(devotion);

  useEffect(() => {
    latestRef.current = devotion;
    return () => {
      latestRef.current = null;
    };
  }, [devotion]);

  const apply = (action: RecordAction, done: boolean) => {
    if (action.kind === 'practice') {
      void devotion.setPracticeMarks(action.practice, [action.day], done, action.chapletId);
    } else if (action.kind === 'chaplet') {
      void devotion.setChaplet(action.row, done);
    } else if (action.kind === 'prayer') {
      void devotion.setPrayer(action.day, action.prayerId, done);
    } else {
      void (action.kind === 'mass' ? devotion.setMass : devotion.setConfession)(action.day, done);
    }
  };

  const record = async () => {
    const request = text.trim();

    if (!request || !token || isThinking) {
      return;
    }

    setIsThinking(true);
    setError(null);
    setNotice(null);
    setLines([]);

    try {
      const options = recordOptions(devotion.practices, prayersIn(language), language);
      const answer = await postToAi<RecordAnswer>('record', token, {
        text: request,
        today: devotion.today,
        options: options.map(({ title, group, target }) =>
          target.kind === 'practice'
            ? { title, group, frequency: target.practice.frequency, weekdays: target.practice.weekdays }
            : { title, group },
        ),
      });
      const current = latestRef.current;

      // Signed out meanwhile: nothing goes to an account that is no longer on the screen.
      if (!current) {
        return;
      }

      const results = planRecords(answer.items, options, current, new Date(), createId);
      results.flatMap(({ actions }) => actions).forEach((action) => apply(action, true));
      setLines(results.map((result) => ({ ...result, id: createId() })));

      if (answer.help) {
        setNotice(answer.help);
      } else if (results.length === 0) {
        setNotice(t('Não encontrei nada para registrar. Diga o que você já rezou ou fez, por exemplo: “rezei o terço ontem”.'));
      } else if (answer.notUnderstood) {
        setNotice(t('Não registrei uma parte do pedido. Confira a lista e, se faltar algo, escreva de outro jeito.'));
      }

      if (results.length > 0) {
        setText('');
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível responder agora.');

      if (failure instanceof SessionExpiredError) {
        await signOut().catch(() => undefined);
      }
    } finally {
      setIsThinking(false);
    }
  };

  const change = (id: string, values: Partial<Line>) =>
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...values } : line)));

  const undo = (line: Line) => {
    // Removing a practice erases all of its marks, so it stays if another day was marked too.
    const marks = line.added ? (devotion.marksByPractice[line.added.id] ?? []) : [];

    if (line.added && marks.every((day) => day === line.day)) {
      void devotion.removePractice(line.added);
    } else {
      line.actions.forEach((action) => apply(action, false));
    }

    change(line.id, { isUndone: true });
  };

  const addToPlan = (line: Line) => {
    if (!line.values) {
      return;
    }

    const { values } = line;
    // Another line of the same request, about another day, may have added it already.
    const known = devotion.practices.find(({ title }) => title === values.title);
    const practice: Practice = known ?? {
      ...values,
      id: createId(),
      created_at: new Date().toISOString(),
    };
    const action: RecordAction = { kind: 'practice', practice, day: line.day };

    if (!known) {
      void devotion.savePractice(practice);
    }

    apply(action, true);
    change(line.id, { status: 'saved', actions: [action], added: known ? undefined : practice });
  };

  const describe = (line: Line) => {
    if (line.isUndone) {
      return t('Registro desfeito.');
    }

    if (line.status === 'already') {
      return t('Já estava registrado.');
    }

    if (line.status === 'notDue') {
      return t('Não registrei: não está no seu plano para este dia.');
    }

    if (line.status === 'missing') {
      return t('Ainda não registrei: não está no seu plano de vida.');
    }

    if (line.added) {
      return t('Incluído no plano ({schedule}) e registrado.', {
        schedule: describeSchedule(line.added, language, t),
      });
    }

    if (line.isExtra) {
      return t('Contado como mais um: no plano, já estava marcado.');
    }

    return line.actions.some(({ kind }) => kind === 'practice')
      ? t('Registrado e marcado no plano de vida.')
      : t('Registrado.');
  };

  return (
    <Card style={styles.card}>
      <ThemedText type="subtitle" accessibilityRole="header">{t('Assistente')}</ThemedText>
      {token ? (
        <AiConsent
          label={t('Registrar com a IA')}
          sends={t('Ela recebe o que você escrever aqui e os nomes e os dias das práticas do seu plano.')}>
          <TextInput
            accessibilityLabel={t('O que você rezou ou fez')}
            placeholder={t('Ex.: rezei o terço e a oração da manhã')}
            placeholderTextColor={palette.textMuted}
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => void record()}
            editable={!isThinking && devotion.isReady}
            maxLength={MAX_TEXT_LENGTH}
            returnKeyType="send"
            style={[
              styles.input,
              { borderColor: palette.border, color: palette.text, backgroundColor: palette.background },
            ]}
          />
          {isThinking ? (
            <View style={styles.loading} accessibilityLiveRegion="polite">
              <ActivityIndicator color={palette.tint} />
              <ThemedText tone="textMuted">{t('Registrando...')}</ThemedText>
            </View>
          ) : (
            <Button label={t('Registrar')} onPress={() => void record()} />
          )}
        </AiConsent>
      ) : (
        <SignInPrompt text={t('Entre na sua conta para registrar suas orações escrevendo.')} />
      )}
      {error ? (
        <ThemedText accessibilityRole="alert" tone="danger">{t(error)}</ThemedText>
      ) : null}
      {lines.map((line) => (
        <View key={line.id} style={[styles.line, { borderTopColor: palette.border }]}>
          <View style={styles.lineText} accessibilityLiveRegion="polite">
            <ThemedText style={styles.title}>
              {line.times > 1 ? `${line.title} (${line.times}×)` : line.title}
            </ThemedText>
            <ThemedText tone="textMuted" style={styles.note}>
              {line.day === devotion.today ? t('Hoje') : formatDay(line.day, language)}
              {' · '}
              {describe(line)}
            </ThemedText>
          </View>
          {line.isUndone ? null : line.status === 'saved' ? (
            <Button
              variant="outline"
              label={t('Desfazer')}
              accessibilityLabel={t('Desfazer: {title}', { title: line.title })}
              onPress={() => undo(line)}
            />
          ) : line.status === 'missing' ? (
            <Button
              variant="outline"
              label={t('Incluir e registrar')}
              accessibilityLabel={t('Incluir no plano e registrar: {title}', { title: line.title })}
              onPress={() => addToPlan(line)}
            />
          ) : null}
        </View>
      ))}
      {notice ? <ThemedText accessibilityRole="alert" style={styles.notice}>{notice}</ThemedText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    // Below 16, iPhones zoom the page when the field is touched.
    fontSize: 16,
    ...Platform.select({ web: { fontFamily: FontFiles.regular } }),
  },
  loading: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderTopWidth: 1,
    paddingTop: spacing.md,
  },
  lineText: { flex: 1, gap: 2 },
  title: { fontWeight: '700', lineHeight: 22 },
  note: { fontSize: 14, lineHeight: 20 },
  notice: { fontSize: 15, lineHeight: 22 },
});
