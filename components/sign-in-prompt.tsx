import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

export function SignInPrompt() {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.text}>Entre na sua conta para conversar com a IA.</ThemedText>
      <Link href="/account" accessibilityRole="button">
        <ThemedText type="link">Entrar ou criar conta gratuita</ThemedText>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  text: {
    textAlign: 'center',
  },
});
