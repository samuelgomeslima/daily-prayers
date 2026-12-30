import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';
import { useLanguage } from '@/contexts/language-context';

export const unstable_settings = { anchor: 'me' };

export default function MeLayout() {
  const { t } = useLanguage();
  return (
    <AreaStack>
      <Stack.Screen name="me" options={{ title: t('Meu espaço'), headerShown: false }} />
      <Stack.Screen name="account" options={{ title: t('Minha conta') }} />
      <Stack.Screen name="notes" options={{ title: t('Anotações') }} />
      <Stack.Screen name="month-review" options={{ title: t('Retrospectiva do mês') }} />
      <Stack.Screen name="settings" options={{ title: t('Configurações') }} />
      <Stack.Screen name="siri" options={{ title: t('Registrar pela Siri') }} />
      <Stack.Screen name="privacy" options={{ title: t('Política de privacidade') }} />
      <Stack.Screen name="delete-account" options={{ title: t('Excluir a conta') }} />
      <Stack.Screen name="testers" options={{ title: t('Teste no Android') }} />
    </AreaStack>
  );
}
