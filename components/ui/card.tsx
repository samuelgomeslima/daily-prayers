import { StyleSheet, View, type ViewProps } from 'react-native';

import { usePalette } from '@/hooks/use-palette';

export function Card({ style, ...rest }: ViewProps) {
  const palette = usePalette();
  return (
    <View
      style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
});
