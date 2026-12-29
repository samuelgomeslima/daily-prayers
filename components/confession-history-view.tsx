import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import { Card, TextButton } from '@/components/confession-exam-view';
import { ThemedText } from '@/components/themed-text';
import { useLanguage } from '@/contexts/language-context';
import type { Confessions } from '@/hooks/use-confessions';
import { useThemeColor } from '@/hooks/use-theme-color';
import {
  buildCalendarFile,
  buildGoogleCalendarUrl,
  describeReminder,
  getCalendarStart,
  getReminder,
  maskDate,
  parseDate,
  toDateKey,
} from '@/utils/confession-dates';
import { formatDate } from '@/utils/languages';

// Only the web version paints the active thumb with a color of its own.
const WEB_SWITCH_PROPS = Platform.OS === 'web' ? { activeThumbColor: '#ffffff' } : {};

type Props = {
  confessions: Confessions;
  onRecorded: (date: string) => void;
};

export function ConfessionHistoryView({ confessions, onRecorded }: Props) {
  const { language, t } = useLanguage();
  const { dates, error, isBusy } = confessions;
  const [text, setText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const accentColor = useThemeColor({}, 'tint');
  const dangerColor = useThemeColor({}, 'danger');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textMuted');

  if (!confessions.isSignedIn) {
    return confessions.isInitializing ? (
      <ActivityIndicator color={accentColor} />
    ) : (
      <Card title={t('Minhas confissões')}>
        <ThemedText style={styles.text}>{t('Entre na sua conta para guardar as datas das suas confissões e receber o lembrete mensal. O exame de consciência funciona sem conta.')}</ThemedText>
        <Link withAnchor href="/account" asChild>
          <Pressable
            accessibilityRole="button"
            style={StyleSheet.flatten([styles.button, { backgroundColor: accentColor }])}>
            <ThemedText tone="onTint" style={styles.buttonLabel}>{t('Entrar ou criar conta')}</ThemedText>
          </Pressable>
        </Link>
      </Card>
    );
  }

  const today = toDateKey(new Date());
  const reminder = getReminder(dates?.[0] ?? null, today);

  const record = async (date: string | null) => {
    if (!date) {
      setMessage('Informe uma data válida, até hoje, no formato DD/MM/AAAA.');
      return;
    }

    setMessage(null);

    if (await confessions.record(date)) {
      setText('');
      setMessage(t('Confissão de {date} registrada.', { date: formatDate(date, language) }));
      onRecorded(date);
    }
  };

  const remove = async (date: string) => {
    setMessage(null);

    if (await confessions.remove(date)) {
      setRemoving(null);
    }
  };

  const calendarStart = getCalendarStart(reminder?.dueOn ?? null, today);

  return (
    <>
      <Card title={t('Registrar confissão')}>
        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={() => record(today)}
          style={[styles.button, { backgroundColor: accentColor }, isBusy && styles.dimmed]}>
          <ThemedText tone="onTint" style={styles.buttonLabel}>{t('Eu me confessei hoje')}</ThemedText>
        </Pressable>
        <View style={styles.row}>
          <TextInput
            accessibilityLabel={t('Data de outra confissão')}
            placeholder={t('Outra data: DD/MM/AAAA')}
            placeholderTextColor={placeholderColor}
            value={text}
            onChangeText={(value) => setText(maskDate(value))}
            onSubmitEditing={() => record(parseDate(text, today, language))}
            keyboardType="number-pad"
            style={[styles.input, { borderColor, color: textColor }]}
          />
          <TextButton
            label={t('Registrar')}
            color={accentColor}
            disabled={isBusy}
            onPress={() => record(parseDate(text, today, language))}
          />
        </View>
        {message ? (
          <ThemedText accessibilityLiveRegion="polite" style={styles.text}>
            {t(message)}
          </ThemedText>
        ) : null}
        {error ? (
          <View style={styles.row}>
            <ThemedText accessibilityRole="alert" style={[styles.text, styles.flex]}>
              {t(error)}
            </ThemedText>
            <TextButton label={t('Atualizar')} color={accentColor} onPress={() => void confessions.reload()} />
          </View>
        ) : null}
        <ThemedText style={styles.hint}>{t('Só a data é salva na sua conta. Ao registrar, o exame que você já tinha preparado para essa confissão é apagado deste aparelho.')}</ThemedText>
      </Card>

      <Card title={t('Lembrete mensal')}>
        <View style={styles.row}>
          <ThemedText style={styles.flex}>{t('Lembrar na tela inicial do app')}</ThemedText>
          <Switch
            accessibilityLabel={t('Lembrar na tela inicial do app')}
            value={confessions.reminderEnabled}
            disabled={isBusy || !dates}
            onValueChange={(value) => void confessions.setReminderEnabled(value)}
            trackColor={{ true: accentColor }}
            thumbColor="#ffffff"
            {...WEB_SWITCH_PROPS}
          />
        </View>
        {dates ? (
          <ThemedText style={styles.text}>
            {reminder
              ? describeReminder(reminder, language, t)
              : t('Registre sua última confissão para o app calcular a próxima.')}
          </ThemedText>
        ) : null}
        <ThemedText style={styles.hint}>{t('Para ser avisado mesmo com o app fechado, crie um evento mensal na sua agenda, a partir de {date}.', { date: formatDate(calendarStart, language) })}</ThemedText>
        <Link href="/settings" withAnchor>
          <ThemedText type="link">{t('Ver outras formas de receber o lembrete')}</ThemedText>
        </Link>
        <TextButton
          label={t('Adicionar ao Google Agenda')}
          color={accentColor}
          onPress={() => void Linking.openURL(buildGoogleCalendarUrl(calendarStart, t))}
        />
        {Platform.OS === 'web' ? (
          <TextButton
            label={t('Baixar para Apple, Outlook e outras agendas')}
            color={accentColor}
            onPress={() => downloadCalendar(buildCalendarFile(calendarStart, new Date(), t))}
          />
        ) : null}
      </Card>

      <Card title={t('Minhas confissões')}>
        {!dates ? (
          error ? null : <ActivityIndicator color={accentColor} />
        ) : dates.length === 0 ? (
          <ThemedText style={styles.text}>{t('Nenhuma confissão registrada ainda.')}</ThemedText>
        ) : (
          dates.map((date) => (
            <View key={date} style={styles.row}>
              <ThemedText style={styles.flex}>{formatDate(date, language)}</ThemedText>
              {removing === date ? (
                <>
                  <TextButton label={t('Cancelar')} color={accentColor} onPress={() => setRemoving(null)} />
                  <TextButton
                    label={t('Excluir')}
                    color={dangerColor}
                    disabled={isBusy}
                    onPress={() => void remove(date)}
                  />
                </>
              ) : (
                <TextButton
                  label={t('Remover')}
                  hint={t('Remover a confissão de {date}', { date: formatDate(date, language) })}
                  color={accentColor}
                  onPress={() => setRemoving(date)}
                />
              )}
            </View>
          ))
        )}
      </Card>
    </>
  );
}

function downloadCalendar(content: string) {
  const file = new Blob([content], { type: 'text/calendar' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'confissao-mensal.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const styles = StyleSheet.create({
  text: { lineHeight: 23 },
  hint: { fontSize: 13, lineHeight: 19, opacity: 0.8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  flex: { flex: 1 },
  button: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  buttonLabel: { fontWeight: '600' },
  dimmed: { opacity: 0.7 },
  input: { flex: 1, minWidth: 0, borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 16 },
});
