import { aiEndpoint, postToAi } from '@/utils/ai-request';

export const MAX_QUESTION_LENGTH = 1000;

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
  /** The passages were put by the AI in the language of the person. */
  isTranslated?: boolean;
  sources: {
    title: string;
    ref: string;
    text: string;
    /** What changed in the Church since the document was written. */
    note?: string;
    source: `https://${string}`;
  }[];
};

export async function loadDoctrineLibrary(): Promise<DoctrineDocument[]> {
  const response = await fetch(aiEndpoint('doctrine'));

  if (!response.ok) {
    throw new Error(`The library answered ${response.status}.`);
  }

  return (await response.json()).documents;
}

/** Asks one question. The message of the error is ready to show. */
export function askDoctrine(question: string, token: string): Promise<DoctrineAnswer> {
  return postToAi('doctrine', token, { question });
}
