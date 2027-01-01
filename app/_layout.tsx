import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Alegreya_400Regular } from '@expo-google-fonts/alegreya/400Regular';
import { Mulish_400Regular } from '@expo-google-fonts/mulish/400Regular';
import { Mulish_600SemiBold } from '@expo-google-fonts/mulish/600SemiBold';
import { Mulish_700Bold } from '@expo-google-fonts/mulish/700Bold';
import { Mulish_800ExtraBold } from '@expo-google-fonts/mulish/800ExtraBold';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useEffect } from 'react';
import { Platform } from 'react-native';
import 'react-native-reanimated';

import { AiConsentProvider } from '@/contexts/ai-consent-context';
import { AuthProvider } from '@/contexts/auth-context';
import { DevotionProvider } from '@/contexts/devotion-context';
import { LanguageProvider, useLanguage } from '@/contexts/language-context';
import { LiturgicalProvider } from '@/contexts/liturgical-context';
import { ThemeSettingsProvider, useThemeSettings } from '@/contexts/theme-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePalette } from '@/hooks/use-palette';
import { setReportedScreen } from '@/utils/error-report';
import { watchErrors } from '@/utils/watch-errors';

export const unstable_settings = {
  anchor: '(tabs)',
};

watchErrors();

if (Platform.OS !== 'web') {
  void SplashScreen.preventAutoHideAsync();
}

export default function RootLayout() {
  const segments = useSegments();

  useEffect(() => setReportedScreen(segments), [segments]);

  return (
    <LanguageProvider>
      <ThemeSettingsProvider>
        <LiturgicalProvider>
          <RootLayoutProviders />
        </LiturgicalProvider>
      </ThemeSettingsProvider>
    </LanguageProvider>
  );
}

/** The person and what is saved in their account. */
function AccountProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AiConsentProvider>
        <DevotionProvider>{children}</DevotionProvider>
      </AiConsentProvider>
    </AuthProvider>
  );
}

function RootLayoutProviders() {
  const colorScheme = useColorScheme();
  const palette = usePalette();
  const { isLoading: isThemeLoading } = useThemeSettings();
  const { isLoading: isLanguageLoading } = useLanguage();
  const [fontsLoaded, fontsError] = useFonts({
    // The icons too, or the built pages come without them and React has to draw everything again.
    ...MaterialIcons.font,
    Alegreya_400Regular,
    Mulish_400Regular,
    Mulish_600SemiBold,
    Mulish_700Bold,
    Mulish_800ExtraBold,
  });
  const isAppReady = !isThemeLoading && !isLanguageLoading && (fontsLoaded || fontsError !== null);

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
      <ThemeProvider value={navigationTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style={statusBarStyle} backgroundColor={navigationTheme.colors.background} />
      </ThemeProvider>
    </AccountProviders>
  );
}
