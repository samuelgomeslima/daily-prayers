import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/contexts/auth-context';

/** Takes the place of what needs the AI while there is no session to send. */
export function SignInPrompt({ text = 'Entre na sua conta para perguntar.' }: { text?: string }) {
  const { user, isInitializing } = useAuth();

  // Signed in, but the expired session was not renewed yet, usually for lack of internet. The
  // renewal is retried for a while, and isInitializing stays true meanwhile, so check this first.
  if (user) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.text}>
          Reconectando à sua conta. Verifique sua conexão com a internet.
        </ThemedText>
      </View>
    );
  }

  if (isInitializing) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ThemedText style={styles.text}>{text}</ThemedText>
      <Link withAnchor href="/account" accessibilityRole="button">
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
