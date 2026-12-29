import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';
import { useLanguage } from '@/contexts/language-context';

// Opening an inner page directly keeps the way back to the area.
export const unstable_settings = { anchor: 'index' };

export default function TodayLayout() {
  const { t } = useLanguage();
  return (
    <AreaStack>
      <Stack.Screen name="index" options={{ title: t('Hoje'), headerShown: false }} />
      <Stack.Screen name="life-plan" options={{ title: t('Plano de Vida') }} />
    </AreaStack>
  );
}
