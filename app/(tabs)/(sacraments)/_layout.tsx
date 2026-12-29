import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';
import { useLanguage } from '@/contexts/language-context';

export const unstable_settings = { anchor: 'sacraments' };

export default function SacramentsLayout() {
  const { t } = useLanguage();
  return (
    <AreaStack>
      <Stack.Screen name="sacraments" options={{ title: t('Sacramentos'), headerShown: false }} />
      <Stack.Screen name="mass-times" options={{ title: t('Missas e Confissões') }} />
      <Stack.Screen name="mass" options={{ title: t('Minhas missas') }} />
      <Stack.Screen name="confession" options={{ title: t('Confissão') }} />
    </AreaStack>
  );
}
