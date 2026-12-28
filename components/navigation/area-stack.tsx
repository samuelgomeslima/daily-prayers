import { Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { FontFiles } from '@/constants/theme';
import { usePalette } from '@/hooks/use-palette';

/** The screens of one area. The first one draws its own title; the others get a bar to go back. */
export function AreaStack({ children }: { children: ReactNode }) {
  const palette = usePalette();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: palette.surface },
        headerTintColor: palette.tint,
        headerTitleStyle: { color: palette.text, fontFamily: FontFiles.extraBold, fontSize: 18 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: palette.background },
      }}>
      {children}
    </Stack>
  );
}
