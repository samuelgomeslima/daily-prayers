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
import { Platform } from 'react-native';

import { setRequestLanguage } from '@/utils/ai-request';
import { logFailure } from '@/utils/error-report';
import { translatorFor } from '@/utils/i18n';
import {
  chooseLanguage,
  isLanguage,
  type Language,
  SOURCE_LANGUAGE,
  type Translate,
} from '@/utils/languages';

const STORAGE_KEY = '@daily-prayers/language';

function deviceLanguage(): Language {
  try {
    return chooseLanguage(
      Platform.OS === 'web'
        ? navigator.languages
        : [Intl.DateTimeFormat().resolvedOptions().locale],
    );
  } catch {
    return SOURCE_LANGUAGE;
  }
}

type LanguageValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Puts a text written in Portuguese in the language of the person. */
  t: Translate;
  isLoading: boolean;
};

const LanguageContext = createContext<LanguageValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // The pages are built ahead in Portuguese, so the first render has to be in Portuguese too.
  const [language, setCurrent] = useState<Language | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .catch(() => null)
      // One chosen while the storage was still being read wins.
      .then((saved) =>
        setCurrent((current) => current ?? (isLanguage(saved) ? saved : deviceLanguage())),
      );
  }, []);

  useEffect(() => {
    if (language) {
      setRequestLanguage(language);

      if (Platform.OS === 'web') {
        document.documentElement.lang = language;
      }
    }
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setCurrent(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((error) =>
      logFailure('Não foi possível guardar o idioma.', error),
    );
  }, []);

  const value = useMemo(
    () => ({
      language: language ?? SOURCE_LANGUAGE,
      setLanguage,
      t: translatorFor(language ?? SOURCE_LANGUAGE),
      isLoading: language === null,
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error('useLanguage deve ser usado dentro de um LanguageProvider.');
  }

  return context;
}
