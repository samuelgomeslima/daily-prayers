import { postToAi } from '@/utils/ai-request';
import { getSupabase } from '@/utils/supabase';

/** Keep in step with api/src/lib/transcription.js. */
export const MAX_RECORDING_SECONDS = 180;
const SAMPLE_RATE = 16000;
/** Quieter than this, from 0 to 1, nobody spoke or the microphone is muted. */
const SILENCE_PEAK = 0.01;

/**
 * Turns what the browser recorded, whose format changes from one to another, into the WAV that
 * the server accepts. Returns null when there is only silence.
 */
export async function toWav(recording: Blob): Promise<Blob | null> {
  // Decoding in this context already converts the audio to its sample rate.
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const decoded = await context.decodeAudioData(await recording.arrayBuffer());
  const length = Math.min(decoded.length, MAX_RECORDING_SECONDS * SAMPLE_RATE);
  const channels = Array.from({ length: decoded.numberOfChannels }, (_, index) =>
    decoded.getChannelData(index),
  );

  const view = new DataView(new ArrayBuffer(44 + length * 2));
  const writeText = (offset: number, text: string) =>
    [...text].forEach((letter, index) => view.setUint8(offset + index, letter.charCodeAt(0)));

  writeText(0, 'RIFF');
  view.setUint32(4, 36 + length * 2, true);
  writeText(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(36, 'data');
  view.setUint32(40, length * 2, true);

  let peak = 0;

  for (let index = 0; index < length; index += 1) {
    let sample = 0;

    for (const channel of channels) {
      sample += channel[index] / channels.length;
    }

    sample = Math.max(-1, Math.min(1, sample));
    peak = Math.max(peak, Math.abs(sample));
    view.setInt16(44 + index * 2, sample * 0x7fff, true);
  }

  return peak < SILENCE_PEAK ? null : new Blob([view.buffer], { type: 'audio/wav' });
}

/** Returns what was said, empty when there is no speech. The error is ready to show. */
export async function transcribe(wav: Blob): Promise<string> {
  // Read now, because the session may have been renewed while the person was speaking.
  const { data } = await getSupabase().auth.getSession();

  if (!data.session) {
    throw new Error('Não foi possível confirmar sua conta. Verifique sua internet e tente novamente.');
  }

  const { text } = await postToAi<{ text: string }>('transcribe', data.session.access_token, wav);
  return text;
}
