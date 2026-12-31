import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { spacing } from '@/constants/spacing';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { useReminderChannels } from '@/hooks/use-reminder-channels';

// A little less than the 15 minutes that create_telegram_link() gives.
const TELEGRAM_LINK_MS = 14 * 60 * 1000;
const TITLE = 'Lembretes fora do app';
// Only the web version paints the active thumb with a color of its own.
const WEB_SWITCH_PROPS = Platform.OS === 'web' ? { activeThumbColor: '#ffffff' } : {};

/** Reminders that arrive outside the app. Shows only the channels that are already working. */
export function ReminderSettings() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { channels, hasError, isBusy, reload, createTelegramLink, disconnectTelegram, setEmailEnabled } =
    useReminderChannels();
  const [telegramUrl, setTelegramUrl] = useState<string | null>(null);
  const palette = usePalette();
  const isLinked = channels?.telegramLinked ?? false;

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  // The person connects in Telegram and comes back.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void reload();
      }
    });

    return () => subscription.remove();
  }, [reload]);

  // The address works once, and belongs to one account.
  useEffect(() => setTelegramUrl(null), [isLinked, user?.id]);

  // An expired address gives way to the button that makes another one.
  useEffect(() => {
    if (!telegramUrl) {
      return;
    }

    const timer = setTimeout(() => setTelegramUrl(null), TELEGRAM_LINK_MS);
    return () => clearTimeout(timer);
  }, [telegramUrl]);

  if (!user) {
    return (
      <RowGroup title={t(TITLE)}>
        <LinkRow
          title={t('Receber fora do app')}
          description={t('Entre na sua conta para ativar.')}
          href="/account"
        />
      </RowGroup>
    );
  }

  if (!channels || !(channels.telegramAvailable || channels.emailAvailable)) {
    return null;
  }

  const connect = async () => {
    if (!isBusy) {
      setTelegramUrl(await createTelegramLink());
    }
  };

  const disconnect = () => {
    if (!isBusy) {
      void disconnectTelegram();
    }
  };

  return (
    <View style={styles.section}>
      <RowGroup title={t(TITLE)}>
        {channels.telegramAvailable ? (
          <View style={styles.telegram}>
            <View style={styles.text}>
              <ThemedText style={styles.label}>{'Telegram'}</ThemedText>
              <ThemedText
                tone="textMuted"
                accessibilityLiveRegion="polite"
                style={styles.description}>
                {isLinked
                  ? t('Conectado. Os lembretes chegam na conversa com o bot.')
                  : telegramUrl
                    ? t('Abra o Telegram, toque em Iniciar na conversa e volte para cá.')
                    : t('Receba os lembretes de confissão e de novenas em uma mensagem do bot do app.')}
              </ThemedText>
            </View>
            {isLinked ? (
              <Button variant="outline" label={t('Desconectar')} onPress={disconnect} />
            ) : telegramUrl ? (
              // A second tap, because browsers block a page opened after waiting for the server.
              <Button label={t('Abrir o Telegram')} onPress={() => void Linking.openURL(telegramUrl)} />
            ) : (
              <Button label={t('Conectar Telegram')} onPress={() => void connect()} />
            )}
          </View>
        ) : null}
        {channels.emailAvailable ? (
          <View style={styles.row}>
            <View style={styles.text}>
              <ThemedText style={styles.label}>{t('E-mail')}</ThemedText>
              <ThemedText tone="textMuted" style={styles.description}>
                {t('Receba em {email}.', { email: user.email })}
              </ThemedText>
            </View>
            <Switch
              accessibilityLabel={t('Receber o lembrete por e-mail')}
              value={channels.emailEnabled}
              disabled={isBusy}
              onValueChange={(value) => void setEmailEnabled(value)}
              trackColor={{ true: palette.tint }}
              thumbColor="#ffffff"
              {...WEB_SWITCH_PROPS}
            />
          </View>
        ) : null}
        <LinkRow
          title={t('Minhas confissões')}
          description={t('O lembrete chega um mês depois da última que você registrou.')}
          href="/confession"
          leavesArea
        />
        <LinkRow
          title={t('Minhas novenas')}
          description={t('O lembrete chega na manhã do primeiro dia de cada novena que você escolheu.')}
          href="/novena-reminders"
          leavesArea
        />
      </RowGroup>
      {hasError ? (
        <ThemedText accessibilityRole="alert" tone="danger" style={styles.description}>{t('Não foi possível salvar. Verifique sua internet e tente novamente.')}</ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  telegram: { gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  text: { flexShrink: 1, flexGrow: 1, gap: 1 },
  label: { fontWeight: '600', lineHeight: 22 },
  description: { fontSize: 14, lineHeight: 20 },
});
