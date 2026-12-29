import createQrCode from 'qrcode-generator';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { PIX_RECEIVER } from '@/constants/donation';
import { spacing } from '@/constants/spacing';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { buildPixCode, isReceiverReady } from '@/utils/pix';

function drawQrCode(text: string): string {
  const qr = createQrCode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr.createDataURL(6, 24);
}

/** Closed, it is one line, so that the prayers of the day stay in sight. */
export function PixDonationCard() {
  const { t } = useLanguage();
  const palette = usePalette();
  const [isOpen, setIsOpen] = useState(false);

  if (!isReceiverReady(PIX_RECEIVER)) {
    return null;
  }

  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={() => setIsOpen(!isOpen)}
        style={styles.row}>
        <View style={[styles.icon, { backgroundColor: palette.surfaceMuted }]}>
          <IconSymbol name="heart.fill" size={22} color={palette.tint} />
        </View>
        <View style={styles.text}>
          <ThemedText style={styles.title}>{t('Ajude a manter o site')}</ThemedText>
          <ThemedText tone="textMuted" style={styles.small}>{t('Doe qualquer valor por Pix')}</ThemedText>
        </View>
        <IconSymbol
          name={isOpen ? 'chevron.up.circle.fill' : 'chevron.down.circle'}
          size={24}
          color={palette.tint}
        />
      </Pressable>
      {isOpen ? <PixDetails /> : null}
    </Card>
  );
}

function PixDetails() {
  const { t } = useLanguage();
  const palette = usePalette();
  const [code] = useState(() => buildPixCode(PIX_RECEIVER));
  const [qrCode] = useState(() => drawQrCode(code));
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle');

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopy('done');
    } catch {
      setCopy('failed');
    }
  };

  return (
    <View style={[styles.details, { borderTopColor: palette.border }]}>
      <Image
        source={{ uri: qrCode }}
        accessibilityLabel={t('QR Code do Pix para doação')}
        style={styles.qrCode}
      />
      <View style={styles.instructions}>
        <ThemedText style={styles.small}>{t('No aplicativo do seu banco, leia o QR Code ou cole o código do Pix. Você escolhe o valor.')}</ThemedText>
        <View>
          <ThemedText tone="textMuted" style={styles.small}>{t('Chave Pix')}</ThemedText>
          <ThemedText selectable style={styles.value}>
            {PIX_RECEIVER.key}
          </ThemedText>
        </View>
        <View>
          <ThemedText tone="textMuted" style={styles.small}>{t('Antes de confirmar, confira se o Pix vai para')}</ThemedText>
          <ThemedText style={styles.value}>{PIX_RECEIVER.name}</ThemedText>
        </View>
        <Button label={t('Copiar código do Pix')} onPress={() => void copyCode()} />
        <ThemedText role="status" style={[styles.small, copy === 'idle' && styles.hidden]}>
          {copy === 'done' ? t('Código copiado. Agora cole no aplicativo do banco.') : null}
          {copy === 'failed' ? t('Não foi possível copiar. Selecione o código abaixo.') : null}
        </ThemedText>
        {copy === 'failed' ? (
          <ThemedText selectable style={styles.small}>
            {code}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 1 },
  title: { fontWeight: '800', lineHeight: 22 },
  small: { fontSize: 14, lineHeight: 20 },
  value: { fontWeight: '700', lineHeight: 22, overflowWrap: 'anywhere' } as object,
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xl,
    padding: spacing.lg,
    borderTopWidth: 1,
  },
  qrCode: { width: 200, height: 200, borderRadius: 12 },
  instructions: { flexGrow: 1, flexShrink: 1, flexBasis: 240, gap: spacing.md },
  hidden: { display: 'none' },
});
