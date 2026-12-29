import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';
import { useLanguage } from '@/contexts/language-context';

export const unstable_settings = { anchor: 'doctrine' };

export default function DoctrineLayout() {
  const { t } = useLanguage();
  return (
    <AreaStack>
      <Stack.Screen name="doctrine" options={{ title: t('Doutrina'), headerShown: false }} />
    </AreaStack>
  );
}
