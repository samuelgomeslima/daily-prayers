import { Tabs } from 'expo-router';

import { usePalette } from '@/hooks/use-palette';

export const unstable_settings = { anchor: 'catechist' };

/** Tabs, and not a stack, so that each conversation stays there while the other is open. */
export default function AssistantLayout() {
  const palette = usePalette();

  return (
    <Tabs
      backBehavior="history"
      // AssistantSwitch, at the top of both screens, takes the place of the bar.
      tabBar={() => null}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: palette.background } }}>
      <Tabs.Screen name="catechist" options={{ title: 'Catequista' }} />
      <Tabs.Screen name="chat" options={{ title: 'IA Católica' }} />
    </Tabs>
  );
}
