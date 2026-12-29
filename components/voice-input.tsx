import { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { AiConsent } from '@/components/ai-consent';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { spacing } from '@/constants/spacing';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { useVoiceRecorder } from '@/hooks/use-voice-recorder';

type VoiceInputProps = {
  label: string;
  maxMinutes: number;
  onText: (text: string) => void;
  /** True from the moment the recording starts until its text arrives or it is discarded. */
  onBusyChange?: (isBusy: boolean) => void;
};

const formatSeconds = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Records a voice message and hands over its text. Only in the browser, for now. */
export function VoiceInput(props: VoiceInputProps) {
  const { t } = useLanguage();
  return Platform.OS === 'web' ? (
    <AiConsent label={props.label} sends={t('Ela recebe a gravação, para virar texto.')}>
      <BrowserVoiceInput {...props} />
    </AiConsent>
  ) : null;
}

function BrowserVoiceInput({ label, maxMinutes, onText, onBusyChange }: VoiceInputProps) {
  const { t } = useLanguage();
  const palette = usePalette();
  const { status, seconds, progress, error, start, stop, retry, discard } = useVoiceRecorder(
    maxMinutes * 60,
    onText,
  );
  const isBusy = status !== 'idle';

  useEffect(() => {
    onBusyChange?.(isBusy);
    // Withdrawing the permission removes the recorder, and its audio, while the screen stays open.
    return () => onBusyChange?.(false);
  }, [isBusy, onBusyChange]);

  return (
    <View style={styles.container}>
      {error ? (
        <ThemedText accessibilityRole="alert" tone="danger" style={styles.note}>
          {t(error)}
        </ThemedText>
      ) : null}

      {status === 'idle' ? (
        <Button variant="outline" label={label} onPress={() => void start()} />
      ) : status === 'recording' ? (
        <>
          <View style={styles.line}>
            <View style={[styles.dot, { backgroundColor: palette.danger }]} />
            <ThemedText accessibilityLabel={t('Gravando')}>{t('Gravando: {time} de {limit}', { time: formatSeconds(seconds), limit: formatSeconds(maxMinutes * 60) })}</ThemedText>
          </View>
          <Button label={t('Parar e transcrever')} onPress={stop} />
          <Button variant="outline" label={t('Descartar')} onPress={discard} />
        </>
      ) : status === 'failed' ? (
        <>
          <Button label={t('Transcrever o áudio')} onPress={() => void retry()} />
          <Button variant="outline" label={t('Descartar áudio')} onPress={discard} />
        </>
      ) : (
        <View style={styles.line} accessibilityLiveRegion="polite">
          <ActivityIndicator color={palette.tint} />
          <ThemedText tone="textMuted">
            {status === 'starting'
              ? t('Abrindo o microfone...')
              : progress.total > 1
                ? t('Transcrevendo a parte {part} de {total}...', { part: progress.part, total: progress.total })
                : t('Transcrevendo...')}
          </ThemedText>
        </View>
      )}

      <ThemedText tone="textMuted" style={styles.note}>
        {maxMinutes === 1
          ? t('Até 1 minuto por áudio.')
          : t('Até {count} minutos por áudio.', { count: maxMinutes })}{' '}
        {t('Uma IA externa, no Groq, faz a transcrição e pode errar. O app não guarda o áudio.')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  line: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  note: { fontSize: 13, lineHeight: 18 },
});
