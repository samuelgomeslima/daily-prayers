import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Alegreya_400Regular } from '@expo-google-fonts/alegreya/400Regular';
import { Mulish_400Regular } from '@expo-google-fonts/mulish/400Regular';
import { Mulish_600SemiBold } from '@expo-google-fonts/mulish/600SemiBold';
import { Mulish_700Bold } from '@expo-google-fonts/mulish/700Bold';
import { Mulish_800ExtraBold } from '@expo-google-fonts/mulish/800ExtraBold';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useEffect } from 'react';
import { Platform } from 'react-native';
import 'react-native-reanimated';

import { AuthProvider } from '@/contexts/auth-context';
import { DevotionProvider } from '@/contexts/devotion-context';
import { ModelSettingsProvider } from '@/contexts/model-settings-context';
import { LiturgicalProvider } from '@/contexts/liturgical-context';
import { ThemeSettingsProvider, useThemeSettings } from '@/contexts/theme-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePalette } from '@/hooks/use-palette';

export const unstable_settings = {
  anchor: '(tabs)',
};

if (Platform.OS !== 'web') {
  void SplashScreen.preventAutoHideAsync();
}

export default function RootLayout() {
  return (
    <ThemeSettingsProvider>
      <LiturgicalProvider>
        <RootLayoutProviders />
      </LiturgicalProvider>
    </ThemeSettingsProvider>
  );
}

/** The person and what is saved in their account. */
function AccountProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <DevotionProvider>{children}</DevotionProvider>
    </AuthProvider>
  );
}

function RootLayoutProviders() {
  const colorScheme = useColorScheme();
  const palette = usePalette();
  const { isLoading: isThemeLoading } = useThemeSettings();
  const [fontsLoaded, fontsError] = useFonts({
    // The icons too, or the built pages come without them and React has to draw everything again.
    ...MaterialIcons.font,
    Alegreya_400Regular,
    Mulish_400Regular,
    Mulish_600SemiBold,
    Mulish_700Bold,
    Mulish_800ExtraBold,
  });
  const isAppReady = !isThemeLoading && (fontsLoaded || fontsError !== null);

  useEffect(() => {
    if (!isAppReady) {
      return;
    }

    if (Platform.OS === 'web') {
      // Removes the opening screen of app/+html.tsx, once the colours of the day are painted.
      requestAnimationFrame(() => document.documentElement.classList.add('app-ready'));
    } else {
      SplashScreen.hide();
    }
  }, [isAppReady]);

  const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: palette.background,
      primary: palette.tint,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
    },
  };
  const statusBarStyle = colorScheme === 'dark' ? 'light' : 'dark';

  return (
    <AccountProviders>
      <ModelSettingsProvider>
        <ThemeProvider value={navigationTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </Stack>
          <StatusBar style={statusBarStyle} backgroundColor={navigationTheme.colors.background} />
        </ThemeProvider>
      </ModelSettingsProvider>
    </AccountProviders>
  );
}
