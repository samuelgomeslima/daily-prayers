import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAuth } from '@/contexts/auth-context';
import { saveOnDevice } from '@/utils/device-data';
import { logFailure } from '@/utils/error-report';

const consentKey = (userId: string) => `@daily-prayers/ai-consent/${userId}`;

type AiConsentValue = {
  hasConsent: boolean;
  allow: () => void;
  withdraw: () => void;
};

const AiConsentContext = createContext<AiConsentValue | undefined>(undefined);

/**
 * Whether the person agreed to send what they ask to the AI, which belongs to another company.
 * Each account answers once per device. The App Store requires this permission.
 */
export function AiConsentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [allowedBy, setAllowedBy] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      return;
    }

    AsyncStorage.getItem(consentKey(userId)).then(
      (saved) => saved && setAllowedBy(userId),
      // Without the answer, the app asks again.
      () => undefined,
    );
  }, [userId]);

  const allow = useCallback(() => {
    if (userId) {
      setAllowedBy(userId);
      saveOnDevice(consentKey(userId), new Date().toISOString()).catch((error) =>
        logFailure('Não foi possível guardar a permissão da IA.', error),
      );
    }
  }, [userId]);

  const withdraw = useCallback(() => {
    if (userId) {
      setAllowedBy(null);
      AsyncStorage.removeItem(consentKey(userId)).catch((error) =>
        logFailure('Não foi possível retirar a permissão da IA.', error),
      );
    }
  }, [userId]);

  const value = useMemo(
    () => ({ hasConsent: userId !== null && allowedBy === userId, allow, withdraw }),
    [allow, allowedBy, userId, withdraw],
  );

  return <AiConsentContext.Provider value={value}>{children}</AiConsentContext.Provider>;
}

export function useAiConsent() {
  const context = useContext(AiConsentContext);

  if (!context) {
    throw new Error('useAiConsent deve ser usado dentro de um AiConsentProvider.');
  }

  return context;
}
