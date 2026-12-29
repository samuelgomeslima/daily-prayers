import { StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { DATA_CONTROLLER } from '@/constants/contact';
import { PRIVACY_POLICY, PRIVACY_UPDATED_ON } from '@/constants/privacy-policy';

/** The stores link to this page, so it must open for anyone, without an account. */
export default function PrivacyScreen() {
  return (
    <ParallaxScrollView>
      <ThemedText tone="textMuted">Santificai-vos. Atualizada em {PRIVACY_UPDATED_ON}.</ThemedText>
      {PRIVACY_POLICY.map(({ title, paragraphs, items }) => (
        <View key={title} style={styles.section}>
          <ThemedText type="subtitle" accessibilityRole="header">
            {title}
          </ThemedText>
          {paragraphs.map((text) => (
            <ThemedText key={text} selectable style={styles.text}>
              {text}
            </ThemedText>
          ))}
          {items?.map((text) => (
            <View key={text} style={styles.item}>
              <ThemedText style={styles.text}>•</ThemedText>
              <ThemedText selectable style={[styles.text, styles.itemText]}>
                {text}
              </ThemedText>
            </View>
          ))}
        </View>
      ))}
      <View style={styles.section}>
        <ThemedText type="subtitle" accessibilityRole="header">
          Quem responde pelos dados
        </ThemedText>
        <ThemedText selectable style={styles.text}>
          {DATA_CONTROLLER.name} mantém o app e responde pelos dados.
          {DATA_CONTROLLER.email
            ? ` Escreva para ${DATA_CONTROLLER.email} para tirar dúvidas ou exercer seus direitos.`
            : ''}
        </ThemedText>
      </View>
      <Button variant="outline" label="Como excluir a conta" href="/delete-account" />
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  text: { lineHeight: 24 },
  item: { flexDirection: 'row', gap: 10 },
  itemText: { flex: 1 },
});
