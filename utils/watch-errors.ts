import { Platform } from 'react-native';

import { reportError } from './error-report';

const LABEL = 'Erro inesperado.';

type GlobalErrorHandler = (error: unknown, isFatal?: boolean) => void;

/** React Native keeps it in the global scope, without types. */
type NativeErrors = {
  getGlobalHandler: () => GlobalErrorHandler;
  setGlobalHandler: (handler: GlobalErrorHandler) => void;
};

/** Reports the errors that no screen dealt with. Call it once, before the app is drawn. */
export function watchErrors() {
  if (Platform.OS !== 'web') {
    const errors = (globalThis as { ErrorUtils?: NativeErrors }).ErrorUtils;
    const previous = errors?.getGlobalHandler();

    errors?.setGlobalHandler((error, isFatal) => {
      reportError(LABEL, error);
      previous?.(error, isFatal);
    });
    return;
  }

  if (typeof window === 'undefined') {
    return;
  }

  const report = (error: unknown) => {
    const stack = error instanceof Error ? error.stack : undefined;

    // The errors of other sites come without the error, and the ones of extensions are not ours.
    if (error && !stack?.includes('-extension://')) {
      reportError(LABEL, error);
    }
  };

  window.addEventListener('error', (event) => report(event.error));
  window.addEventListener('unhandledrejection', (event) => report(event.reason));
}
