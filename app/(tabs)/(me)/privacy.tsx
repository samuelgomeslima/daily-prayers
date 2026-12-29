import { StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { DATA_CONTROLLER } from '@/constants/contact';
import { PRIVACY_POLICY, PRIVACY_UPDATED_ON } from '@/constants/privacy-policy';
import { useLanguage } from '@/contexts/language-context';
import { formatFullDate } from '@/utils/languages';

/** The stores link to this page, so it must open for anyone, without an account. */
export default function PrivacyScreen() {
  const { language, t } = useLanguage();
  return (
    <ParallaxScrollView>
      <ThemedText tone="textMuted">{t('Santificai-vos. Atualizada em {date}.', { date: formatFullDate(PRIVACY_UPDATED_ON, language) })}</ThemedText>
      {PRIVACY_POLICY.map(({ title, paragraphs, items }) => (
        <View key={title} style={styles.section}>
          <ThemedText type="subtitle" accessibilityRole="header">
            {t(title)}
          </ThemedText>
          {paragraphs.map((text) => (
            <ThemedText key={text} selectable style={styles.text}>
              {t(text)}
            </ThemedText>
          ))}
          {items?.map((text) => (
            <View key={text} style={styles.item}>
              <ThemedText style={styles.text}>•</ThemedText>
              <ThemedText selectable style={[styles.text, styles.itemText]}>
                {t(text)}
              </ThemedText>
            </View>
          ))}
        </View>
      ))}
      <View style={styles.section}>
        <ThemedText type="subtitle" accessibilityRole="header">{t('Quem responde pelos dados')}</ThemedText>
        <ThemedText selectable style={styles.text}>{t('{name} mantém o app e responde pelos dados.', { name: DATA_CONTROLLER.name })}
          {DATA_CONTROLLER.email
            ? ` ${t('Escreva para {email} para tirar dúvidas ou exercer seus direitos.', { email: DATA_CONTROLLER.email })}`
            : ''}
        </ThemedText>
      </View>
      <Button variant="outline" label={t('Como excluir a conta')} href="/delete-account" />
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  text: { lineHeight: 24 },
  item: { flexDirection: 'row', gap: 10 },
  itemText: { flex: 1 },
});
