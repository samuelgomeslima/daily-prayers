import { isAuthRetryableFetchError, type AuthError, type Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { eraseDeviceData } from '@/utils/device-data';
import { forgetSavedSession, getSupabase, readSavedUser } from '@/utils/supabase';

export type AuthenticatedUser = {
  id: string;
  email: string;
};

/** `confirm-email` means the account exists but only opens after the link sent by e-mail. */
export type SignUpResult = 'signed-in' | 'confirm-email';

export type AuthContextValue = {
  user: AuthenticatedUser | null;
  /** Supabase access token, renewed automatically. Null while it expired and we are offline. */
  token: string | null;
  /** True until the saved session was checked. `user` may already be known before that. */
  isInitializing: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  /** Deletes the account and all its data, in the database and on this device, for good. */
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
  user_already_exists: 'Já existe uma conta com este e-mail.',
  email_exists: 'Já existe uma conta com este e-mail.',
  email_address_invalid: 'Informe um e-mail válido.',
  validation_failed: 'Informe um e-mail válido.',
  email_address_not_authorized: 'Ainda não é possível criar contas com este e-mail.',
  weak_password: 'Escolha uma senha mais forte.',
  signup_disabled: 'A criação de contas está desativada no momento.',
  over_email_send_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
};

function toAuthError(error: AuthError) {
  if (isAuthRetryableFetchError(error)) {
    return new Error('Sem conexão com o servidor. Verifique sua internet e tente novamente.');
  }

  return new Error(
    AUTH_ERROR_MESSAGES[error.code ?? ''] ?? 'Não foi possível concluir a operação. Tente novamente.',
  );
}

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [savedUser, setSavedUser] = useState<AuthenticatedUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const { auth } = getSupabase();

    let isSettled = false;

    // An expired session takes a while to renew, or cannot be renewed offline. Meanwhile the
    // app already knows whose data is on this device.
    void readSavedUser().then((saved) => {
      if (saved && !isSettled) {
        setSavedUser({ id: saved.id, email: saved.email ?? '' });
      }
    });

    // Fires first with the session saved on the device, then on every change.
    const { data } = auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setIsInitializing(false);

      if (nextSession || event === 'SIGNED_OUT') {
        isSettled = true;
        setSavedUser(null);
      }
    });

    // Browsers pause the renewal by themselves; on phones the app has to do it.
    const appState =
      Platform.OS === 'web'
        ? null
        : AppState.addEventListener('change', (state) => {
            if (state === 'active') {
              void auth.startAutoRefresh();
            } else {
              void auth.stopAutoRefresh();
            }
          });

    return () => {
      isSettled = true;
      data.subscription.unsubscribe();
      appState?.remove();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await getSupabase().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      throw toAuthError(error);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<SignUpResult> => {
    const { data, error } = await getSupabase().auth.signUp({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      throw toAuthError(error);
    }

    return data.session ? 'signed-in' : 'confirm-email';
  }, []);

  const signOut = useCallback(async () => {
    // "local" ends the session on this device only.
    const { error } = await getSupabase().auth.signOut({ scope: 'local' });

    if (error) {
      throw toAuthError(error);
    }
  }, []);

  const accountId = session?.user.id;
  const deleteAccount = useCallback(async () => {
    if (!accountId) {
      throw new Error('Sem conexão com a sua conta. Verifique sua internet e tente novamente.');
    }

    const { error } = await getSupabase().rpc('delete_account');

    if (error) {
      console.warn('Não foi possível excluir a conta.', error);
      throw new Error('Não foi possível excluir a conta. Verifique sua internet e tente novamente.');
    }

    // From here on the account is gone, so a failure on this device must not look like it is not.
    const erase = () =>
      eraseDeviceData(accountId).catch((failure) =>
        console.warn('Não foi possível limpar este aparelho.', failure),
      );

    await erase();
    const { error: signOutError } = await getSupabase().auth.signOut({ scope: 'local' });

    if (signOutError) {
      await forgetSavedSession().catch(() => undefined);
      setSession(null);
      setSavedUser(null);
    }

    // Again, for what a screen was still saving.
    await erase();
  }, [accountId]);

  // Token renewals must not look like a new user to the screens, hence the primitive values.
  const userId = session?.user.id ?? savedUser?.id ?? null;
  const email = session?.user.email ?? savedUser?.email ?? '';
  const token = session?.access_token ?? null;
  const user = useMemo(() => (userId ? { id: userId, email } : null), [email, userId]);

  const value = useMemo(
    () => ({
      user,
      token,
      isInitializing,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
      deleteAccount,
    }),
    [deleteAccount, isInitializing, signIn, signOut, signUp, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider.');
  }

  return context;
}
