import { type Href, Link } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { usePalette } from '@/hooks/use-palette';

type ButtonProps = {
  label: string;
  /** For a screen reader, when the label alone does not say enough. */
  accessibilityLabel?: string;
  variant?: 'filled' | 'outline';
  /** Large for the one action that is pressed over and over. */
  size?: 'default' | 'large';
  /** The screen is in another area: opens it over the first screen there, to have a way back. */
  leavesArea?: boolean;
} & ({ href: Href; onPress?: never } | { href?: never; onPress: () => void });

export function Button({
  label,
  accessibilityLabel,
  variant = 'filled',
  size = 'default',
  leavesArea,
  href,
  onPress,
}: ButtonProps) {
  const palette = usePalette();
  const isFilled = variant === 'filled';
  // Link passes the style on to the page, which takes an object and not a function.
  const button = (
    <Pressable
      accessibilityRole={href ? 'link' : 'button'}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={StyleSheet.flatten([
        styles.button,
        size === 'large' && styles.large,
        { borderColor: palette.tint, backgroundColor: isFilled ? palette.tint : 'transparent' },
      ])}>
      <ThemedText tone={isFilled ? 'onTint' : 'tint'} style={styles.label}>
        {label}
      </ThemedText>
    </Pressable>
  );

  return href ? (
    <Link href={href} withAnchor={leavesArea} asChild>
      {button}
    </Link>
  ) : (
    button
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { minHeight: 56, borderRadius: 28 },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '800' },
});
