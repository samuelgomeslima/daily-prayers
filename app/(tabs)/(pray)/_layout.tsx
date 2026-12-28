import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';

export const unstable_settings = { anchor: 'pray' };

export default function PrayLayout() {
  return (
    <AreaStack>
      <Stack.Screen name="pray" options={{ title: 'Rezar', headerShown: false }} />
      <Stack.Screen name="prayers" options={{ title: 'Orações' }} />
      <Stack.Screen name="rosaries" options={{ title: 'Terços' }} />
    </AreaStack>
  );
}
