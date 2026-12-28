import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useThemeColor } from '@/hooks/use-theme-color';

const MIN_PASSWORD_LENGTH = 8;

type AuthFormProps = {
  title: string;
  description: string;
};

/** Sign-in and sign-up card. The screen around it reacts to `useAuth().user`. */
export function AuthForm({ title, description }: AuthFormProps) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const surface = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  const inputText = useThemeColor({}, 'text');
  const accentColor = useThemeColor({}, 'tint');
  const onTintColor = useThemeColor({}, 'onTint');
  const placeholderColor = useThemeColor({}, 'textMuted');
  const mutedText = useThemeColor({}, 'textMuted');

  const isRegister = mode === 'register';

  const toggleMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setError(null);
    setNotice(null);
  };

  const submit = async () => {
    if (isSubmitting) {
      return;
    }

    setNotice(null);

    if (!email.trim() || !password) {
      setError('Informe e-mail e senha para continuar.');
      return;
    }

    if (isRegister && password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      if (!isRegister) {
        await signIn(email, password);
      } else if ((await signUp(email, password)) === 'confirm-email') {
        setMode('login');
        setPassword('');
        setNotice('Conta criada. Abra o link que enviamos para o seu e-mail e depois entre aqui.');
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível concluir a operação.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = [styles.input, { backgroundColor: surface, borderColor, color: inputText }];

  return (
    <ThemedView
      style={[styles.card, { borderColor: `${borderColor}80` }]}
      lightColor={Colors.light.surface}
      darkColor={Colors.dark.surface}>
      <ThemedText type="subtitle" style={styles.title}>
        {isRegister ? 'Crie sua conta gratuita' : title}
      </ThemedText>
      <ThemedText style={[styles.description, { color: mutedText }]}>{description}</ThemedText>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Seu e-mail"
        accessibilityLabel="E-mail"
        placeholderTextColor={placeholderColor}
        style={inputStyle}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
        placeholder={isRegister ? `Senha (mínimo de ${MIN_PASSWORD_LENGTH} caracteres)` : 'Senha'}
        accessibilityLabel="Senha"
        placeholderTextColor={placeholderColor}
        style={inputStyle}
        secureTextEntry
        autoCapitalize="none"
        autoComplete={isRegister ? 'new-password' : 'current-password'}
        textContentType={isRegister ? 'newPassword' : 'password'}
      />
      {error ? (
        <ThemedText accessibilityRole="alert" tone="danger" style={styles.error}>
          {error}
        </ThemedText>
      ) : null}
      {notice ? <ThemedText style={styles.description}>{notice}</ThemedText> : null}
      <Pressable
        accessibilityRole="button"
        onPress={submit}
        disabled={isSubmitting}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: accentColor },
          (pressed || isSubmitting) && styles.buttonDimmed,
        ]}>
        {isSubmitting ? (
          <ActivityIndicator color={onTintColor} />
        ) : (
          <ThemedText tone="onTint" style={styles.buttonLabel}>{isRegister ? 'Criar conta' : 'Entrar'}</ThemedText>
        )}
      </Pressable>
      <Pressable accessibilityRole="button" onPress={toggleMode}>
        <ThemedText style={[styles.toggle, { color: accentColor }]}>
          {isRegister ? 'Já tenho conta' : 'Criar uma conta gratuita'}
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    padding: 24,
    gap: 16,
    borderWidth: 1,
  },
  title: {
  },
  description: {
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  error: {
    fontSize: 14,
  },
  button: {
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonDimmed: {
    opacity: 0.7,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  toggle: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
