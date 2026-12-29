import { Platform } from 'react-native';

import { buildApiUrl } from '@/utils/api-endpoint';

export const MAX_QUESTION_LENGTH = 500;

export type DoctrineDocument = {
  id: string;
  title: string;
  author?: string;
  year?: number;
  /** Who translated the text, and what was left out of it. */
  translation?: string;
  omitted?: string;
  source: `https://${string}`;
};

export type DoctrineAnswer = {
  answer: string;
  sources: {
    title: string;
    ref: string;
    text: string;
    /** What changed in the Church since the document was written. */
    note?: string;
    source: `https://${string}`;
  }[];
};

export class SessionExpiredError extends Error {}

function endpoint() {
  const url = Platform.OS === 'web' ? '/api/doctrine' : buildApiUrl('doctrine');

  if (!url) {
    throw new Error('O endereço do servidor não está configurado neste aplicativo.');
  }

  return url;
}

export async function loadDoctrineLibrary(): Promise<DoctrineDocument[]> {
  const response = await fetch(endpoint());

  if (!response.ok) {
    throw new Error(`The library answered ${response.status}.`);
  }

  return (await response.json()).documents;
}

/** Asks one question. The message of the error is ready to show. */
export async function askDoctrine(question: string, token: string): Promise<DoctrineAnswer> {
  const url = endpoint();
  let response: Response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Session-Token': token },
      body: JSON.stringify({ question }),
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Verifique sua internet e tente novamente.');
  }

  const payload = await response.json().catch(() => null);

  if (response.ok && payload) {
    return payload;
  }

  const message = payload?.error?.message ?? 'Não foi possível responder agora. Tente novamente em instantes.';
  throw response.status === 401 ? new SessionExpiredError(message) : new Error(message);
}
