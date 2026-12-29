import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';

export const unstable_settings = { anchor: 'me' };

export default function MeLayout() {
  return (
    <AreaStack>
      <Stack.Screen name="me" options={{ title: 'Meu espaço', headerShown: false }} />
      <Stack.Screen name="account" options={{ title: 'Minha conta' }} />
      <Stack.Screen name="notes" options={{ title: 'Anotações' }} />
      <Stack.Screen name="month-review" options={{ title: 'Retrospectiva do mês' }} />
      <Stack.Screen name="settings" options={{ title: 'Configurações' }} />
      <Stack.Screen name="privacy" options={{ title: 'Política de privacidade' }} />
      <Stack.Screen name="delete-account" options={{ title: 'Excluir a conta' }} />
      <Stack.Screen name="testers" options={{ title: 'Teste no Android' }} />
    </AreaStack>
  );
}
