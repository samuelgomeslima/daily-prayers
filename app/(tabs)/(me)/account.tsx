import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { AuthForm } from '@/components/auth-form';
import { DeleteAccountCard } from '@/components/delete-account-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function AccountScreen() {
  const { t } = useLanguage();
  const { user, isInitializing, signOut } = useAuth();
  const [wasDeleted, setWasDeleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const accentColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const handleSignOut = async () => {
    setError(null);
    setWasDeleted(false);

    try {
      await signOut();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível sair da conta.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {isInitializing && !user ? (
          <ActivityIndicator size="large" color={accentColor} />
        ) : user ? (
          <>
            <ThemedView
              style={[styles.card, { borderColor }]}
              lightColor={Colors.light.surface}
              darkColor={Colors.dark.surface}>
              <ThemedText type="subtitle" style={styles.title}>{t('Sua conta')}</ThemedText>
              <ThemedText>{t('Você entrou como {email}.', { email: user.email })}</ThemedText>
              <ThemedText style={styles.hint}>{t('Seus terços e suas anotações ficam salvos na sua conta e aparecem em qualquer aparelho.')}</ThemedText>
              {error ? (
                <ThemedText accessibilityRole="alert" tone="danger" style={styles.error}>
                  {t(error)}
                </ThemedText>
              ) : null}
              <Pressable
                accessibilityRole="button"
                onPress={handleSignOut}
                style={({ pressed }) => [
                  styles.button,
                  { borderColor: accentColor },
                  pressed && styles.pressed,
                ]}>
                <ThemedText style={[styles.buttonLabel, { color: accentColor }]}>{t('Sair da conta')}</ThemedText>
              </Pressable>
            </ThemedView>
            <DeleteAccountCard onDeleted={() => setWasDeleted(true)} />
          </>
        ) : (
          <>
            {wasDeleted ? (
              <ThemedText accessibilityRole="alert" style={styles.notice}>{t('Sua conta e os dados dela foram excluídos.')}</ThemedText>
            ) : null}
            <AuthForm
              title={t('Entre na sua conta')}
              description={t('Salve seus terços e suas anotações e acompanhe tudo em qualquer aparelho.')}
            />
          </>
        )}
        <Link href="/privacy" accessibilityRole="link">
          <ThemedText type="link">{t('Política de privacidade')}</ThemedText>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 20,
  },
  notice: {
    maxWidth: 420,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    gap: 16,
  },
  title: {},
  hint: {
    lineHeight: 20,
    opacity: 0.75,
  },
  error: {
    fontSize: 14,
  },
  button: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 12,
  },
  buttonLabel: {
    fontWeight: '600',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
