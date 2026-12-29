import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoBadge } from '@/components/logo-badge';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useLanguage } from '@/contexts/language-context';
import { useIsWide } from '@/hooks/use-is-wide';
import { usePalette } from '@/hooks/use-palette';

type Area = { title: string; icon: Parameters<typeof IconSymbol>[0]['name']; href: string; screen: string };

/** The five areas of the app, by the name of their route group. */
export const AREAS: Record<string, Area> = {
  '(today)': { title: 'Hoje', icon: 'sun.max.fill', href: '/', screen: 'index' },
  '(pray)': { title: 'Rezar', icon: 'hands.sparkles.fill', href: '/pray', screen: 'pray' },
  '(sacraments)': { title: 'Sacramentos', icon: 'building.columns.fill', href: '/sacraments', screen: 'sacraments' },
  '(doctrine)': { title: 'Doutrina', icon: 'book.fill', href: '/doctrine', screen: 'doctrine' },
  '(me)': { title: 'Meu espaço', icon: 'person.crop.circle.fill', href: '/me', screen: 'me' },
};

/** A bar at the bottom of the phone, or a menu at the side of a wide window. */
export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useLanguage();
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const isWide = useIsWide();

  const items = state.routes.map((route, index) => {
    const area = AREAS[route.name];

    if (!area) {
      return null;
    }

    const isFocused = state.index === index;
    const color = isWide
      ? isFocused
        ? palette.onHeaderSelected
        : palette.onHeader
      : isFocused
        ? palette.tint
        : palette.textMuted;

    const press = () => {
      if (Platform.OS === 'ios') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });

      if (!isFocused && !event.defaultPrevented) {
        // An area not opened yet needs the name of its first screen, for the right address on the web.
        navigation.navigate(route.name, route.state ? undefined : { screen: area.screen });
      }
    };

    return (
      <PlatformPressable
        key={route.key}
        href={area.href}
        role="link"
        aria-current={isFocused ? 'page' : undefined}
        aria-label={t(area.title)}
        onPress={press}
        style={StyleSheet.flatten([
          isWide ? styles.sideItem : styles.bottomItem,
          isWide && isFocused && { backgroundColor: palette.headerSelected },
        ])}>
        <IconSymbol name={area.icon} size={isWide ? 22 : 24} color={color} />
        <ThemedText
          numberOfLines={1}
          adjustsFontSizeToFit={!isWide}
          style={[
            isWide ? styles.sideLabel : styles.bottomLabel,
            isFocused && styles.focusedLabel,
            { color },
          ]}>
          {t(area.title)}
        </ThemedText>
      </PlatformPressable>
    );
  });

  if (isWide) {
    return (
      <View
        role="navigation"
        style={[styles.side, { backgroundColor: palette.header, paddingTop: insets.top + 24 }]}>
        <View style={styles.brand}>
          <LogoBadge size={52} />
          <ThemedText style={[styles.brandName, { color: palette.onHeader }]}>Santificai-vos</ThemedText>
        </View>
        {items}
      </View>
    );
  }

  return (
    <View
      role="navigation"
      style={[
        styles.bottom,
        {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}>
      {items}
    </View>
  );
}

const styles = StyleSheet.create({
  bottom: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 6,
  },
  bottomItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 52,
  },
  bottomLabel: {
    // The whole width of the item: Android measures a label on its own too narrow and cuts it.
    alignSelf: 'stretch',
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
  side: {
    width: 236,
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 6,
  },
  sideItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  sideLabel: {
    fontWeight: '600',
  },
  focusedLabel: {
    fontWeight: '800',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 18,
    paddingHorizontal: 4,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '800',
  },
});
