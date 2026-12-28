import { Link } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { useThemeColor } from '@/hooks/use-theme-color';

/** Says where the marks are being saved when it is not in the person's account. */
export function DevotionNotice() {
  const { isReady, isSignedIn, problem, refresh } = useDevotion();
  const accentColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  if (!isReady || (isSignedIn && !problem)) {
    return null;
  }

  return (
    <ThemedView
      style={[styles.box, { borderColor }]}
      lightColor={Colors.light.surfaceMuted}
      darkColor={Colors.dark.surfaceMuted}>
      <ThemedText accessibilityRole={problem ? 'alert' : undefined} style={styles.text}>
        {problem === 'storage'
          ? 'Não foi possível guardar a última marcação neste aparelho. Ela pode se perder.'
          : problem === 'offline'
            ? 'Sem conexão com o servidor. Suas marcações estão guardadas neste aparelho e serão enviadas depois.'
            : 'Suas marcações estão só neste aparelho. Entre na sua conta para não perdê-las.'}
      </ThemedText>
      {!isSignedIn ? (
        <Link href="/account">
          <ThemedText style={[styles.link, { color: accentColor }]}>Entrar ou criar conta</ThemedText>
        </Link>
      ) : problem === 'offline' ? (
        <Pressable accessibilityRole="button" onPress={() => void refresh()}>
          <ThemedText style={[styles.link, { color: accentColor }]}>Tentar de novo</ThemedText>
        </Pressable>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
  },
  link: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
});
