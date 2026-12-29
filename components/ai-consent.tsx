import { type ReactNode, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { spacing } from '@/constants/spacing';
import { useAiConsent } from '@/contexts/ai-consent-context';
import { useLanguage } from '@/contexts/language-context';
import { resolveApiBaseUrl } from '@/utils/api-endpoint';

// Opens apart, because the question may be over a window that covers the other screens.
const POLICY_URL = Platform.OS === 'web' ? '/privacy' : `${resolveApiBaseUrl()}/privacy`;

type AiConsentProps = {
  /** What is sent to the AI by the feature inside. */
  sends: string;
  /** Shows only a button with this label until it is pressed. */
  label?: string;
  children: ReactNode;
};

/** Everything that sends something to the AI goes inside, and appears once the person agrees. */
export function AiConsent({ sends, label, children }: AiConsentProps) {
  const { t } = useLanguage();
  const { hasConsent, allow } = useAiConsent();
  const [isOpen, setIsOpen] = useState(false);

  if (hasConsent) {
    return children;
  }

  if (label && !isOpen) {
    return <Button variant="outline" label={label} onPress={() => setIsOpen(true)} />;
  }

  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>{t('Permitir o uso da IA?')}</ThemedText>
      <ThemedText style={styles.text}>{t('A IA é da Groq, uma empresa dos Estados Unidos. {sends} O app não envia seu nome nem seu e-mail. Você pode mudar de ideia em Configurações.', { sends })}</ThemedText>
      <ExternalLink href={POLICY_URL as '/privacy'} accessibilityRole="link">
        <ThemedText type="link">{t('Ler a política de privacidade')}</ThemedText>
      </ExternalLink>
      <Button label={t('Permitir')} onPress={allow} />
      {label ? <Button variant="outline" label={t('Agora não')} onPress={() => setIsOpen(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  title: { fontWeight: '700' },
  text: { fontSize: 15, lineHeight: 22 },
});
