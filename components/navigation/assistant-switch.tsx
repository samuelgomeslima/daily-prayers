import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useIsWide } from '@/hooks/use-is-wide';
import { usePalette } from '@/hooks/use-palette';

const OPTIONS = [
  { id: 'catechist', label: 'Catequista', href: '/catechist' },
  { id: 'chat', label: 'IA Católica', href: '/chat' },
] as const;

/** The two assistants, side by side at the top of both conversations. */
export function AssistantSwitch({ current }: { current: (typeof OPTIONS)[number]['id'] }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const isWide = useIsWide();
  const colors = isWide
    ? { band: palette.surface, text: palette.text, selected: palette.tint, onSelected: palette.onTint }
    : {
        band: palette.header,
        text: palette.onHeader,
        selected: palette.headerSelected,
        onSelected: palette.onHeaderSelected,
      };

  return (
    <View style={[styles.band, { backgroundColor: colors.band, paddingTop: insets.top + 10 }]}>
      {OPTIONS.map(({ id, label, href }) => {
        const isCurrent = id === current;
        return (
          <Link key={id} href={href} replace asChild>
            <Pressable
              aria-current={isCurrent ? 'page' : undefined}
              style={StyleSheet.flatten([
                styles.option,
                isCurrent && { backgroundColor: colors.selected },
              ])}>
              <ThemedText
                style={[styles.label, { color: isCurrent ? colors.onSelected : colors.text }]}>
                {label}
              </ThemedText>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  option: {
    flex: 1,
    maxWidth: 200,
    minHeight: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '800' },
});
