const { callGroq } = require('./groq');

// The cheapest one at Groq: 0.04 dollars per hour of audio in December 2026.
const MODEL = 'whisper-large-v3-turbo';

// The app always sends this format. As it is not compressed, the size tells the real length of
// the audio, which is what Groq charges for: nobody can hide hours of audio in a small file.
const SAMPLE_RATE = 16000;
const BYTES_PER_SECOND = SAMPLE_RATE * 2;
const HEADER_BYTES = 44;
/** Three minutes cost 0.002 dollars. Keep in step with utils/voice.ts. */
const MAX_SECONDS = 180;
const MAX_BYTES = HEADER_BYTES + MAX_SECONDS * BYTES_PER_SECOND;

const VOCABULARY =
  'Plano de vida: Santa Missa, terço, Angelus, Laudes, Vésperas, lectio divina, confissão, adoração ao Santíssimo, exame de consciência.';

/** Tells whether the file is a WAV exactly as the app records it, with up to three minutes. */
function isValidRecording(audio) {
  return (
    audio.length > HEADER_BYTES &&
    audio.length <= MAX_BYTES &&
    audio.toString('latin1', 0, 4) === 'RIFF' &&
    audio.toString('latin1', 8, 16) === 'WAVEfmt ' &&
    audio.readUInt32LE(16) === 16 &&
    audio.readUInt16LE(20) === 1 && // not compressed
    audio.readUInt16LE(22) === 1 && // mono
    audio.readUInt32LE(24) === SAMPLE_RATE &&
    audio.readUInt32LE(28) === BYTES_PER_SECOND &&
    audio.readUInt16LE(32) === 2 &&
    audio.readUInt16LE(34) === 16 &&
    audio.toString('latin1', 36, 40) === 'data' &&
    audio.readUInt32LE(40) === audio.length - HEADER_BYTES
  );
}

/** Whisper makes sentences up when nobody speaks, and says so in these two numbers. */
const isSilence = ({ no_speech_prob: noSpeech, avg_logprob: confidence }) =>
  noSpeech > 0.6 && confidence < -0.5;

/** Returns the text of the recording, empty when nobody speaks in it. */
async function transcribe(audio, apiKey) {
  const form = new FormData();
  form.append('file', new Blob([audio], { type: 'audio/wav' }), 'audio.wav');
  form.append('model', MODEL);
  form.append('language', 'pt');
  form.append('prompt', VOCABULARY);
  form.append('temperature', '0');
  form.append('response_format', 'verbose_json');

  const { text, segments } = await callGroq('audio/transcriptions', { apiKey, body: form });

  if (typeof text !== 'string') {
    throw new Error('Groq sent no transcription.');
  }

  return Array.isArray(segments) && segments.some(isSilence)
    ? segments.filter((segment) => !isSilence(segment)).map((segment) => segment.text).join('').trim()
    : text.trim();
}

module.exports = { MAX_BYTES, isValidRecording, transcribe };
