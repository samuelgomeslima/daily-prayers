import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { fontForWeight } from '@/constants/theme';
import { usePalette } from '@/hooks/use-palette';
import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
  /** Where the text sits: on the page, or over a button in the main colour. */
  tone?: 'text' | 'textMuted' | 'tint' | 'onTint' | 'danger';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  tone,
  ...rest
}: ThemedTextProps) {
  const palette = usePalette();
  const color = useThemeColor(
    { light: lightColor, dark: darkColor },
    type === 'link' ? 'tint' : 'text',
  );
  const flat: TextStyle = StyleSheet.flatten([
    styles[type],
    { color: tone ? palette[tone] : color },
    style,
  ]);

  // The weight is in the font file; asking for it again would thicken the letters twice.
  return (
    <Text
      style={
        flat.fontFamily
          ? flat
          : { ...flat, fontFamily: fontForWeight(flat.fontWeight), fontWeight: 'normal' }
      }
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: 16,
    lineHeight: 24,
  },
  defaultSemiBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  link: {
    lineHeight: 30,
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});
