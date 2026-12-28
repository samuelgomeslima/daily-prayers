import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';

// Opening an inner page directly keeps the way back to the area.
export const unstable_settings = { anchor: 'index' };

export default function TodayLayout() {
  return (
    <AreaStack>
      <Stack.Screen name="index" options={{ title: 'Hoje', headerShown: false }} />
      <Stack.Screen name="life-plan" options={{ title: 'Plano de Vida' }} />
    </AreaStack>
  );
}
