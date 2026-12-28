import type { Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePalette } from '@/hooks/use-palette';

/** A colour of the theme, unless the component brings its own for light or dark. */
export function useThemeColor(props: { light?: string; dark?: string }, colorName: keyof Palette) {
  const theme = useColorScheme();
  const palette = usePalette();
  return props[theme] ?? palette[colorName];
}
