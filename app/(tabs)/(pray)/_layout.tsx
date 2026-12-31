import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';
import { useLanguage } from '@/contexts/language-context';

export const unstable_settings = { anchor: 'pray' };

export default function PrayLayout() {
  const { t } = useLanguage();
  return (
    <AreaStack>
      <Stack.Screen name="pray" options={{ title: t('Rezar'), headerShown: false }} />
      <Stack.Screen name="prayers" options={{ title: t('Orações') }} />
      <Stack.Screen name="novena-reminders" options={{ title: t('Lembretes de novenas') }} />
      <Stack.Screen name="novenas" options={{ title: t('Novenas') }} />
      <Stack.Screen name="rosaries" options={{ title: t('Terços') }} />
    </AreaStack>
  );
}
