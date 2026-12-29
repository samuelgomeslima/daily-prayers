import { StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { DATA_CONTROLLER } from '@/constants/contact';
import { useLanguage } from '@/contexts/language-context';

/** Google Play links to this page, for whoever wants to delete the account without the app. */
export default function DeleteAccountScreen() {
  const { t } = useLanguage();
  return (
    <ParallaxScrollView>
      <ThemedText type="subtitle" accessibilityRole="header">{t('Como excluir sua conta no Santificai-vos')}</ThemedText>
      <ThemedText style={styles.text}>{t('1. Abra Minha conta, aqui no site ou no aplicativo, e entre com seu e-mail e sua senha.')}</ThemedText>
      <ThemedText style={styles.text}>{t('2. Toque em Excluir minha conta.')}</ThemedText>
      <ThemedText style={styles.text}>{t('3. Confirme. A exclusão é feita na hora.')}</ThemedText>
      <Button label={t('Abrir Minha conta')} href="/account" />
      {DATA_CONTROLLER.email ? (
        <ThemedText style={styles.text}>{t('Se você não consegue entrar, peça a exclusão pelo e-mail {email}, escrevendo do mesmo endereço da conta.', { email: DATA_CONTROLLER.email })}</ThemedText>
      ) : null}
      <ThemedText type="subtitle" accessibilityRole="header">{t('O que é apagado')}</ThemedText>
      <ThemedText style={styles.text}>{t('O e-mail e a senha, as anotações, os terços, as orações marcadas, o plano de vida, as missas, as datas de confissão e a contagem de uso da IA. O exame de consciência fica só no aparelho e é apagado naquele em que você excluir a conta.')}</ThemedText>
      <ThemedText style={styles.text}>{t('Não há como recuperar esses dados depois. Registros técnicos dos serviços que hospedam o app podem durar mais algum tempo, como explica a política de privacidade.')}</ThemedText>
      <Button variant="outline" label={t('Ler a política de privacidade')} href="/privacy" />
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  text: { lineHeight: 24 },
});
