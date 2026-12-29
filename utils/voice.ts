import { postToAi } from '@/utils/ai-request';
import { getSupabase } from '@/utils/supabase';

/** The longest audio of one request. Keep in step with api/src/lib/transcription.js. */
const MAX_PART_SECONDS = 180;
const SAMPLE_RATE = 16000;
/** Quieter than this, from 0 to 1, nobody spoke or the microphone is muted. */
const SILENCE_PEAK = 0.01;
/** A long recording is cut at the quietest moment of the last seconds of each part. */
const CUT_SEARCH_SECONDS = 20;
const CUT_WINDOW = SAMPLE_RATE / 5;

/** Where to end the part that begins at "start", in a pause, so as not to split a word. */
export function findCut(samples: Float32Array, start: number): number {
  const limit = start + MAX_PART_SECONDS * SAMPLE_RATE;

  if (samples.length <= limit) {
    return samples.length;
  }

  let cut = limit;
  let quietest = Infinity;

  for (
    let from = limit - CUT_WINDOW;
    from >= limit - CUT_SEARCH_SECONDS * SAMPLE_RATE;
    from -= CUT_WINDOW
  ) {
    let volume = 0;

    for (let index = from; index < from + CUT_WINDOW; index += 1) {
      volume += Math.abs(samples[index]);
    }

    if (volume < quietest) {
      quietest = volume;
      cut = from + CUT_WINDOW / 2;
    }
  }

  return cut;
}

/** Returns null when there is only silence. */
function encodeWav(samples: Float32Array): Blob | null {
  const size = samples.length * 2;
  const view = new DataView(new ArrayBuffer(44 + size));
  const writeText = (offset: number, text: string) =>
    [...text].forEach((letter, index) => view.setUint8(offset + index, letter.charCodeAt(0)));

  writeText(0, 'RIFF');
  view.setUint32(4, 36 + size, true);
  writeText(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(36, 'data');
  view.setUint32(40, size, true);

  let peak = 0;

  samples.forEach((value, index) => {
    const sample = Math.max(-1, Math.min(1, value));
    peak = Math.max(peak, Math.abs(sample));
    view.setInt16(44 + index * 2, sample * 0x7fff, true);
  });

  return peak < SILENCE_PEAK ? null : new Blob([view.buffer], { type: 'audio/wav' });
}

/**
 * Turns what the browser recorded, whose format changes from one to another, into the WAV files
 * that the server accepts, one for each three minutes. Parts with only silence are left out.
 */
export async function toWavParts(recording: Blob): Promise<Blob[]> {
  // Decoding in this context already converts the audio to its sample rate.
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const decoded = await context.decodeAudioData(await recording.arrayBuffer());
  const samples = decoded.getChannelData(0);

  for (let channel = 1; channel < decoded.numberOfChannels; channel += 1) {
    const other = decoded.getChannelData(channel);

    for (let index = 0; index < samples.length; index += 1) {
      // The running average of the channels.
      samples[index] += (other[index] - samples[index]) / (channel + 1);
    }
  }

  const parts: Blob[] = [];

  for (let start = 0; start < samples.length; ) {
    const end = findCut(samples, start);
    const part = encodeWav(samples.subarray(start, end));

    if (part) {
      parts.push(part);
    }

    start = end;
  }

  return parts;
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
