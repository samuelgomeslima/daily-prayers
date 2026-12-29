import { Tabs } from 'expo-router';

import { AppTabBar, AREAS } from '@/components/navigation/app-tab-bar';
import { useLanguage } from '@/contexts/language-context';
import { useIsWide } from '@/hooks/use-is-wide';

export default function TabLayout() {
  const { t } = useLanguage();
  const isWide = useIsWide();

  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{ headerShown: false, tabBarPosition: isWide ? 'left' : 'bottom' }}>
      {Object.entries(AREAS).map(([name, { title }]) => (
        <Tabs.Screen key={name} name={name} options={{ title: t(title) }} />
      ))}
    </Tabs>
  );
}
