import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';

export const unstable_settings = { anchor: 'catechist' };

export default function AssistantLayout() {
  return (
    <AreaStack>
      <Stack.Screen name="catechist" options={{ title: 'Catequista', headerShown: false }} />
      <Stack.Screen
        name="chat"
        options={{ title: 'IA Católica', headerShown: false, animation: 'none' }}
      />
    </AreaStack>
  );
}
