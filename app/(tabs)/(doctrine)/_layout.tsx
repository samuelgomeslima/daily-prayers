import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';

export const unstable_settings = { anchor: 'doctrine' };

export default function DoctrineLayout() {
  return (
    <AreaStack>
      <Stack.Screen name="doctrine" options={{ title: 'Doutrina', headerShown: false }} />
    </AreaStack>
  );
}
