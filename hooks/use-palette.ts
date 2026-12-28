import { getPalette, type Palette } from '@/constants/theme';
import { useLiturgicalDay } from '@/contexts/liturgical-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** The colours of the app for the liturgical day, in light or dark. */
export function usePalette(): Palette {
  return getPalette(useColorScheme(), useLiturgicalDay().color);
}
