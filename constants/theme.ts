import type { LiturgicalColor } from '@/utils/liturgical-calendar';

export type ColorSchemeName = 'light' | 'dark';

/** Colours that never change with the liturgical day. */
export const Colors = {
  light: {
    text: '#17212E',
    textMuted: '#556173',
    background: '#F4F6F8',
    surface: '#FFFFFF',
    border: '#D5DBE3',
    danger: '#B3261E',
  },
  dark: {
    text: '#EEF1F5',
    textMuted: '#A9B3C0',
    background: '#12161C',
    surface: '#1B212A',
    border: '#353F4C',
    danger: '#FFB4AB',
  },
} as const;

type Accent = {
  /** Buttons, links, icons and whatever is selected. */
  tint: string;
  onTint: string;
  /** Soft background for highlights. */
  surfaceMuted: string;
  /** The band at the top of the main screens and the side menu. */
  header: string;
  onHeader: string;
  onHeaderMuted: string;
  headerSelected: string;
  onHeaderSelected: string;
};

const darkHeader = { onHeader: '#FFFFFF', headerSelected: '#FFFFFF' };

/** One accent for each liturgical colour. White becomes gold, to be seen on a white page. */
export const LiturgicalAccents: Record<LiturgicalColor, Record<ColorSchemeName, Accent>> = {
  green: {
    light: {
      tint: '#1F5A3E',
      onTint: '#FFFFFF',
      surfaceMuted: '#E0EFE7',
      header: '#1F5A3E',
      onHeaderMuted: '#C5E0D2',
      onHeaderSelected: '#1F5A3E',
      ...darkHeader,
    },
    dark: {
      tint: '#8CCBA8',
      onTint: '#14181E',
      surfaceMuted: '#20342B',
      header: '#173D2C',
      onHeaderMuted: '#B4D3C2',
      onHeaderSelected: '#173D2C',
      ...darkHeader,
    },
  },
  purple: {
    light: {
      tint: '#5B2A7A',
      onTint: '#FFFFFF',
      surfaceMuted: '#EFE6F5',
      header: '#4F2569',
      onHeaderMuted: '#DBC6E8',
      onHeaderSelected: '#4F2569',
      ...darkHeader,
    },
    dark: {
      tint: '#CDA9E6',
      onTint: '#14181E',
      surfaceMuted: '#30263A',
      header: '#381D4C',
      onHeaderMuted: '#D3BEE2',
      onHeaderSelected: '#381D4C',
      ...darkHeader,
    },
  },
  white: {
    light: {
      tint: '#7A5206',
      onTint: '#FFFFFF',
      surfaceMuted: '#F8EED8',
      header: '#F3DFA9',
      onHeader: '#33240A',
      onHeaderMuted: '#5E481C',
      headerSelected: '#7A5206',
      onHeaderSelected: '#FFFFFF',
    },
    dark: {
      tint: '#E6C067',
      onTint: '#14181E',
      surfaceMuted: '#352D1C',
      header: '#48370F',
      onHeaderMuted: '#E2D3AC',
      onHeaderSelected: '#48370F',
      ...darkHeader,
    },
  },
  red: {
    light: {
      tint: '#A3201F',
      onTint: '#FFFFFF',
      surfaceMuted: '#FBE7E5',
      header: '#8F1D1D',
      onHeaderMuted: '#F5CFCB',
      onHeaderSelected: '#8F1D1D',
      ...darkHeader,
    },
    dark: {
      tint: '#F2A09A',
      onTint: '#14181E',
      surfaceMuted: '#3B2423',
      header: '#571818',
      onHeaderMuted: '#EFC3BF',
      onHeaderSelected: '#571818',
      ...darkHeader,
    },
  },
  rose: {
    light: {
      tint: '#A03560',
      onTint: '#FFFFFF',
      surfaceMuted: '#FBE6EE',
      header: '#A03560',
      onHeaderMuted: '#FBDCE7',
      onHeaderSelected: '#A03560',
      ...darkHeader,
    },
    dark: {
      tint: '#F0A6C0',
      onTint: '#14181E',
      surfaceMuted: '#392630',
      header: '#5C2440',
      onHeaderMuted: '#F0C6D5',
      onHeaderSelected: '#5C2440',
      ...darkHeader,
    },
  },
};

export type Palette = Record<
  keyof (typeof Colors)['light'] | keyof Accent | 'icon' | 'overlay',
  string
>;

export function getPalette(scheme: ColorSchemeName, color: LiturgicalColor): Palette {
  const accent = LiturgicalAccents[color][scheme];
  return { ...Colors[scheme], ...accent, icon: accent.tint, overlay: `${accent.tint}22` };
}

/** Each weight is a font of its own: iOS and Android do not derive one from the other. */
export const FontFiles = {
  regular: 'Mulish_400Regular',
  semiBold: 'Mulish_600SemiBold',
  bold: 'Mulish_700Bold',
  extraBold: 'Mulish_800ExtraBold',
  prayer: 'Alegreya_400Regular',
} as const;

/** The family for a text without one, from its weight. */
export function fontForWeight(weight: unknown): string {
  const value = weight === 'bold' ? 700 : Number(weight) || 400;
  if (value >= 800) return FontFiles.extraBold;
  if (value >= 700) return FontFiles.bold;
  return value >= 500 ? FontFiles.semiBold : FontFiles.regular;
}

export const Fonts = {
  /** For the text of the prayers. */
  prayer: FontFiles.prayer,
};
