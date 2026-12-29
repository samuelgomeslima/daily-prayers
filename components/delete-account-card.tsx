import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { spacing } from '@/constants/spacing';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';

/** Asks once more before deleting, because nothing can be recovered afterwards. */
export function DeleteAccountCard({ onDeleted }: { onDeleted: () => void }) {
  const { t } = useLanguage();
  const { deleteAccount } = useAuth();
  const [step, setStep] = useState<'closed' | 'confirming' | 'deleting'>('closed');
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setError(null);
    setStep('deleting');

    try {
      await deleteAccount();
      onDeleted();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível excluir a conta.');
      setStep('confirming');
    }
  };

  return (
    <Card style={styles.card}>
      <ThemedText type="subtitle" accessibilityRole="header">{t('Excluir a conta')}</ThemedText>
      <ThemedText tone="textMuted" style={styles.text}>{t('Apaga a conta, as anotações, os terços, o plano de vida, as missas, as datas de confissão e o exame de consciência deste aparelho. Não há como recuperar.')}</ThemedText>
      {step === 'closed' ? (
        <Button
          variant="outline"
          label={t('Excluir minha conta')}
          onPress={() => setStep('confirming')}
        />
      ) : null}
      {step === 'confirming' ? (
        <>
          <ThemedText style={styles.question}>{t('Quer mesmo apagar tudo, para sempre?')}</ThemedText>
          <Button label={t('Sim, excluir para sempre')} onPress={() => void confirm()} />
          <Button variant="outline" label={t('Manter minha conta')} onPress={() => setStep('closed')} />
        </>
      ) : null}
      {step === 'deleting' ? <ThemedText>{t('Excluindo a conta...')}</ThemedText> : null}
      {error ? (
        <ThemedText accessibilityRole="alert" tone="danger" style={styles.text}>
          {t(error)}
        </ThemedText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 420, borderRadius: 24, padding: spacing.xl, gap: spacing.md },
  text: { fontSize: 14, lineHeight: 20 },
  question: { fontWeight: '700' },
});
