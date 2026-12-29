import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { CONTENT_WIDTH, spacing } from '@/constants/spacing';
import { getSupabase } from '@/utils/supabase';

/**
 * Opened from the link in the reminder e-mails, with or without a session. It asks for a tap
 * because some e-mail services open every link of a message by themselves.
 */
export default function UnsubscribeScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  const stop = async () => {
    if (status === 'busy') {
      return;
    }

    setStatus('busy');

    try {
      const { error } = await getSupabase().rpc('stop_confession_emails', { p_id: id });
      setStatus(error ? 'error' : 'done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Lembretes por e-mail' }} />
      <ThemedText type="subtitle" accessibilityRole="header">
        Parar de receber o lembrete mensal?
      </ThemedText>
      {status === 'done' ? (
        <ThemedText accessibilityLiveRegion="polite">
          Pronto, você não vai mais receber esses e-mails. Para voltar a receber, ative a opção em
          Configurações.
        </ThemedText>
      ) : (
        <>
          <ThemedText>Suas datas de confissão continuam salvas na sua conta.</ThemedText>
          {status === 'error' ? (
            <ThemedText accessibilityRole="alert" tone="danger">
              Não foi possível cancelar. Abra o link do e-mail de novo ou desative a opção em
              Configurações.
            </ThemedText>
          ) : null}
          <Button
            label={status === 'busy' ? 'Cancelando…' : 'Parar os e-mails'}
            onPress={() => void stop()}
          />
        </>
      )}
      <Link href="/">
        <ThemedText type="link">Ir para o app</ThemedText>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
});
