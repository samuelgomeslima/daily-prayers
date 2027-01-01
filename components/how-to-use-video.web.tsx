import Head from 'expo-router/head';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { HOW_TO_USE_VIDEO } from '@/constants/how-to-use-video';
import { spacing } from '@/constants/spacing';
import { useLanguage } from '@/contexts/language-context';
import { logFailure } from '@/utils/error-report';

const { pageUrl, path, poster, previewUrl, fileName } = HOW_TO_USE_VIDEO;

type Status = 'idle' | 'preparing' | 'ready' | 'failed' | 'copied' | 'copyFailed';

const STATUS_TEXT: Record<Exclude<Status, 'idle'>, string> = {
  preparing: 'Preparando o vídeo...',
  ready: 'O vídeo está pronto. Toque de novo no botão para enviá-lo.',
  failed: 'Não foi possível preparar o vídeo. Tente de novo ou baixe-o.',
  copied: 'Link copiado. Agora cole na conversa.',
  copyFailed: 'Não foi possível copiar. Selecione o link abaixo.',
};

/** On a phone, the text below the buttons may be out of sight. */
const SHARE_LABEL: Partial<Record<Status, string>> = {
  preparing: 'Preparando o vídeo...',
  ready: 'Toque para enviar',
};

const isNamed = (error: unknown, name: string) => error instanceof Error && error.name === name;

function canShareVideo() {
  const sample = new File([''], fileName, { type: 'video/mp4' });
  return navigator.canShare?.({ files: [sample] }) ?? false;
}

function download() {
  const link = document.createElement('a');
  link.href = path;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
}

export function HowToUseVideo() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<Status>('idle');
  const [canShare, setCanShare] = useState(false);
  const video = useRef<File | null>(null);

  // Only the browser knows, and the page is built ahead of it.
  useEffect(() => setCanShare(canShareVideo()), []);

  const shareVideo = async () => {
    try {
      if (!video.current) {
        setStatus('preparing');
        const response = await fetch(path);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        video.current = new File([await response.blob()], fileName, { type: 'video/mp4' });
      }
    } catch (error) {
      logFailure('Erro ao preparar o vídeo:', error);
      setStatus('failed');
      return;
    }

    try {
      await navigator.share({ files: [video.current] });
      setStatus('idle');
    } catch (error) {
      // The browser only shares right after a tap, and the download may take longer than that.
      if (isNamed(error, 'NotAllowedError')) {
        setStatus('ready');
      } else if (isNamed(error, 'AbortError')) {
        setStatus('idle');
      } else {
        logFailure('Erro ao compartilhar o vídeo:', error);
        setStatus('failed');
      }
    }
  };

  const sendLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: t('Como usar o Santificai-vos'), url: pageUrl });
        return;
      } catch (error) {
        if (isNamed(error, 'AbortError')) {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(pageUrl);
      setStatus('copied');
    } catch {
      setStatus('copyFailed');
    }
  };

  return (
    <View style={styles.page}>
      <Head>
        <title>Como usar o Santificai-vos</title>
        <meta property="og:title" content="Como usar o Santificai-vos" />
        <meta property="og:description" content="Veja em 39 segundos como organizar sua vida de oração." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={previewUrl} />
      </Head>
      <ThemedText style={styles.text}>{t('Veja em 39 segundos como organizar sua vida de oração.')}</ThemedText>
      <video
        src={path}
        poster={poster}
        controls
        playsInline
        preload="metadata"
        aria-label={t('Vídeo que mostra as telas do app')}
        style={VIDEO_STYLE}
      />
      <View style={styles.buttons}>
        <Button label={t('Baixar o vídeo')} onPress={download} />
        {canShare ? (
          <Button
            variant="outline"
            label={t(SHARE_LABEL[status] ?? 'Compartilhar o vídeo')}
            onPress={() => {
              if (status !== 'preparing') {
                void shareVideo();
              }
            }}
          />
        ) : null}
        <Button variant="outline" label={t(status === 'copied' ? 'Link copiado' : 'Enviar o link')} onPress={() => void sendLink()} />
      </View>
      <ThemedText role="status" style={[styles.text, status === 'idle' && styles.hidden]}>
        {status === 'idle' ? null : t(STATUS_TEXT[status])}
      </ThemedText>
      {status === 'copyFailed' ? <ThemedText selectable>{pageUrl}</ThemedText> : null}
      {canShare ? (
        <ThemedText tone="textMuted" style={styles.small}>
          {t('No iPhone, o vídeo baixado vai para o app Arquivos. Para guardá-lo em Fotos, toque em Compartilhar o vídeo e em Salvar Vídeo. Para publicá-lo em uma rede social, toque em Compartilhar o vídeo e escolha o aplicativo dela.')}
        </ThemedText>
      ) : null}
    </View>
  );
}

// An element of the page, and not of React Native. The height leaves the buttons in sight.
const VIDEO_STYLE = {
  display: 'block',
  aspectRatio: '9 / 16',
  height: 'min(48vh, 640px)',
  maxWidth: '100%',
  margin: '0 auto',
  borderRadius: 20,
  backgroundColor: '#173A63',
} as const;

const styles = StyleSheet.create({
  page: { gap: spacing.xl },
  text: { lineHeight: 24, textAlign: 'center' },
  small: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.md },
  hidden: { display: 'none' },
});
