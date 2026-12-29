import { Platform } from 'react-native';

import { buildApiUrl } from '@/utils/api-endpoint';
import { type Language, SOURCE_LANGUAGE } from '@/utils/languages';

export class SessionExpiredError extends Error {}

let requestLanguage: Language = SOURCE_LANGUAGE;

/** The language in which the AI answers. */
export function setRequestLanguage(language: Language) {
  requestLanguage = language;
}

export function aiEndpoint(path: string) {
  const url = Platform.OS === 'web' ? `/api/${path}` : buildApiUrl(path);

  if (!url) {
    throw new Error('O endereço do servidor não está configurado neste aplicativo.');
  }

  return url;
}

/**
 * Sends JSON, or a file as it is, to the AI. The message of the error is ready to show, in
 * Portuguese: the screens put it in the language of the person.
 */
export async function postToAi<T>(path: string, token: string, body: object): Promise<T> {
  const url = aiEndpoint(path);
  const isFile = body instanceof Blob;
  let response: Response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': isFile ? body.type : 'application/json',
        'X-Session-Token': token,
        'X-Language': requestLanguage,
      },
      body: isFile ? body : JSON.stringify(body),
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Verifique sua internet e tente novamente.');
  }

  const payload = await response.json().catch(() => null);

  if (response.ok && payload) {
    return payload;
  }

  const message =
    payload?.error?.message ?? 'Não foi possível responder agora. Tente novamente em instantes.';
  throw response.status === 401 ? new SessionExpiredError(message) : new Error(message);
}
