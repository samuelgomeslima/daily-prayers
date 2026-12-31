import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Switch, TextInput, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { type Novena, NOVENAS } from '@/constants/novenas';
import { spacing } from '@/constants/spacing';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useNovenaReminders } from '@/hooks/use-novena-reminders';
import { usePalette } from '@/hooks/use-palette';
import { useReminderChannels } from '@/hooks/use-reminder-channels';
import { createId } from '@/utils/create-id';
import {
  customNovenaId,
  describeNovena,
  isCustomNovena,
  maskMonthDay,
  MAX_TITLE_LENGTH,
  parseMonthDay,
  sortByStart,
} from '@/utils/novena-reminders';

// Only the web version paints the active thumb with a color of its own.
const WEB_SWITCH_PROPS = Platform.OS === 'web' ? { activeThumbColor: '#ffffff' } : {};

export default function NovenaRemindersScreen() {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const { isReady, today } = useDevotion();
  const reminders = useNovenaReminders();
  const { channels, reload: reloadChannels } = useReminderChannels();
  const { reload, novenas, isSignedIn, isBusy, error } = reminders;

  useFocusEffect(
    useCallback(() => {
      void reload();
      void reloadChannels();
    }, [reload, reloadChannels]),
  );

  // The page is built ahead of the visit, so the dates come after the first render.
  if (!isReady) {
    return (
      <ParallaxScrollView>
        <ActivityIndicator color={palette.tint} />
      </ParallaxScrollView>
    );
  }

  const chosenIds = new Set(novenas?.map(({ id }) => id));
  const custom = sortByStart((novenas ?? []).filter(isCustomNovena), today);

  return (
    <ParallaxScrollView>
      <ThemedText tone="textMuted">{t('Escolha as novenas que quer rezar. O app calcula as datas de cada ano e avisa na tela Hoje, da véspera ao último dia.')}</ThemedText>

      {isSignedIn ? null : (
        <SignInPrompt text={t('Entre na sua conta para receber os lembretes.')} />
      )}

      {isSignedIn && channels?.telegramAvailable ? (
        <RowGroup>
          <LinkRow
            title={'Telegram'}
            description={
              channels.telegramLinked
                ? t('Conectado. Você também recebe uma mensagem na manhã do primeiro dia.')
                : t('Conecte para receber também uma mensagem na manhã do primeiro dia.')
            }
            leavesArea
            href="/settings"
          />
        </RowGroup>
      ) : null}

      {error ? (
        <ThemedText accessibilityRole="alert" tone="danger">{t(error)}</ThemedText>
      ) : null}

      <RowGroup title={t('Novenas do ano')}>
        {sortByStart(NOVENAS, today).map((novena) => (
          <View key={novena.id} style={styles.row}>
            <View style={styles.text}>
              <ThemedText style={styles.title}>{t(novena.title)}</ThemedText>
              <ThemedText tone="textMuted" style={styles.description}>
                {describeNovena(novena, today, language, t)}
              </ThemedText>
            </View>
            {isSignedIn ? (
              <Switch
                accessibilityLabel={t('Lembrar: {title}', { title: t(novena.title) })}
                value={chosenIds.has(novena.id)}
                disabled={isBusy || !novenas}
                onValueChange={(value) =>
                  void (value ? reminders.add(novena) : reminders.remove(novena.id))
                }
                trackColor={{ true: palette.tint }}
                thumbColor="#ffffff"
                {...WEB_SWITCH_PROPS}
              />
            ) : null}
          </View>
        ))}
      </RowGroup>

      {custom.length > 0 ? (
        <RowGroup title={t('Outras novenas suas')}>
          {custom.map((novena) => (
            <View key={novena.id} style={styles.row}>
              <View style={styles.text}>
                <ThemedText style={styles.title}>{novena.title}</ThemedText>
                <ThemedText tone="textMuted" style={styles.description}>
                  {describeNovena(novena, today, language, t)}
                </ThemedText>
              </View>
              <Button
                variant="outline"
                label={t('Remover')}
                accessibilityLabel={t('Remover o lembrete: {title}', { title: novena.title })}
                onPress={() => {
                  if (!isBusy) {
                    void reminders.remove(novena.id);
                  }
                }}
              />
            </View>
          ))}
        </RowGroup>
      ) : null}

      {isSignedIn && novenas ? <CustomNovenaForm isBusy={isBusy} onAdd={reminders.add} /> : null}
    </ParallaxScrollView>
  );
}

type FormProps = { isBusy: boolean; onAdd: (novena: Novena) => Promise<boolean> };

/** For a saint who is not in the list. */
function CustomNovenaForm({ isBusy, onAdd }: FormProps) {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const add = async () => {
    if (isBusy) {
      return;
    }

    const feast = parseMonthDay(date, language);

    if (!title.trim() || !feast) {
      setMessage('Escreva o nome da novena e o dia da festa, como 22/05.');
      return;
    }

    setMessage(null);

    if (await onAdd({ id: customNovenaId(createId()), title: title.trim(), feast })) {
      setTitle('');
      setDate('');
    }
  };

  const inputStyle = [styles.input, { borderColor: palette.border, color: palette.text }];

  return (
    <View style={styles.group}>
      <ThemedText type="subtitle" accessibilityRole="header">{t('Adicionar outra novena')}</ThemedText>
      <Card style={styles.form}>
        <TextInput
          accessibilityLabel={t('Nome da novena')}
          placeholder={t('Nome, como Novena a Santa Rita')}
          placeholderTextColor={palette.textMuted}
          value={title}
          onChangeText={setTitle}
          maxLength={MAX_TITLE_LENGTH}
          style={inputStyle}
        />
        <TextInput
          accessibilityLabel={t('Dia da festa')}
          placeholder={t('Dia da festa: DD/MM')}
          placeholderTextColor={palette.textMuted}
          value={date}
          onChangeText={(value) => setDate(maskMonthDay(value))}
          onSubmitEditing={() => void add()}
          keyboardType="number-pad"
          style={inputStyle}
        />
        <ThemedText tone="textMuted" style={styles.description}>{t('A novena começa nove dias antes da festa e termina na véspera. O lembrete se repete todo ano.')}</ThemedText>
        {message ? (
          <ThemedText accessibilityRole="alert" tone="danger" style={styles.description}>
            {t(message)}
          </ThemedText>
        ) : null}
        <Button label={t('Adicionar lembrete')} onPress={() => void add()} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  form: { gap: spacing.md, padding: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  text: { flex: 1, gap: 1 },
  title: { fontWeight: '600', lineHeight: 22 },
  description: { fontSize: 14, lineHeight: 20 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 16 },
});
