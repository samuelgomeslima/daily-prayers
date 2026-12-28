import { Stack } from 'expo-router';

import { AreaStack } from '@/components/navigation/area-stack';

export const unstable_settings = { anchor: 'sacraments' };

export default function SacramentsLayout() {
  return (
    <AreaStack>
      <Stack.Screen name="sacraments" options={{ title: 'Sacramentos', headerShown: false }} />
      <Stack.Screen name="mass-times" options={{ title: 'Missas e Confissões' }} />
      <Stack.Screen name="mass" options={{ title: 'Minhas missas' }} />
      <Stack.Screen name="confession" options={{ title: 'Confissão' }} />
    </AreaStack>
  );
}
