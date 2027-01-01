import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { logFailure } from '@/utils/error-report';
import { toWavParts, transcribe } from '@/utils/voice';

export type VoiceStatus = 'idle' | 'starting' | 'recording' | 'transcribing' | 'failed';

const NO_SPEECH = 'Não ouvi nenhuma fala. Confira o microfone e grave de novo.';

function describeMicrophoneError(error: unknown) {
  const name = error instanceof Error ? error.name : '';

  if (name === 'NotAllowedError') {
    return 'O microfone está bloqueado. Libere o acesso nas configurações do navegador e tente de novo.';
  }

  return name === 'NotFoundError'
    ? 'Nenhum microfone foi encontrado neste aparelho.'
    : 'Não foi possível usar o microfone. Feche outros aplicativos que o estejam usando e tente de novo.';
}

/** Records in the browser and transcribes. The audio only lives in memory, until it is text. */
export function useVoiceRecorder(maxSeconds: number, onText: (text: string) => void) {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [progress, setProgress] = useState({ part: 1, total: 1 });
  const [error, setError] = useState<string | null>(null);

  const onTextRef = useRef(onText);
  const recorderRef = useRef<MediaRecorder | null>(null);
  // The parts still to be transcribed, and the text of those already done.
  const audioRef = useRef<Blob[]>([]);
  const textsRef = useRef<string[]>([]);
  // Changes when the recording is discarded or the screen closes: older answers are ignored.
  const attemptRef = useRef(0);
  const leftScreenRef = useRef(false);

  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  const send = useCallback(async () => {
    const attempt = attemptRef.current;
    const isCurrent = () => attemptRef.current === attempt;
    setStatus('transcribing');
    setError(null);

    try {
      while (audioRef.current.length > 0) {
        const done = textsRef.current.length;
        setProgress({ part: done + 1, total: done + audioRef.current.length });
        const partText = await transcribe(audioRef.current[0]);

        if (!isCurrent()) {
          return;
        }

        textsRef.current.push(partText);
        audioRef.current.shift();
      }

      const text = textsRef.current.filter(Boolean).join(' ');
      textsRef.current = [];
      setStatus('idle');

      if (text) {
        onTextRef.current(text);
      } else {
        setError(NO_SPEECH);
      }
    } catch (failure) {
      if (isCurrent()) {
        // What is missing is kept, so that nobody has to say everything again.
        setStatus('failed');
        setError(failure instanceof Error ? failure.message : 'Não foi possível transcrever agora.');
      }
    }
  }, []);

  const discard = useCallback(() => {
    attemptRef.current += 1;
    audioRef.current = [];
    textsRef.current = [];

    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    }

    setStatus('idle');
    setError(null);
  }, []);

  const start = useCallback(async () => {
    const attempt = (attemptRef.current += 1);
    const isCurrent = () => attemptRef.current === attempt;
    setError(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Este navegador não grava áudio. Abra o app no Chrome, no Safari ou no Edge.');
      return;
    }

    setStatus('starting');
    let stream: MediaStream | null = null;

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tracks = stream.getTracks();

      if (!isCurrent() || leftScreenRef.current) {
        tracks.forEach((track) => track.stop());

        if (isCurrent()) {
          setStatus('idle');
        }
        return;
      }

      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      // Without this, phones turn the screen off and stop the recording.
      const screenLock = navigator.wakeLock?.request('screen').catch(() => null);

      recorder.ondataavailable = ({ data }) => chunks.push(data);
      // Also runs when the browser ends the recording by itself, as in a phone call.
      recorder.onstop = async () => {
        tracks.forEach((track) => track.stop());
        void screenLock?.then((lock) => lock?.release());

        if (!isCurrent()) {
          return;
        }

        setStatus('transcribing');

        try {
          const parts = await toWavParts(new Blob(chunks, { type: recorder.mimeType }));

          if (!isCurrent()) {
            return;
          }

          if (parts.length === 0) {
            setStatus('idle');
            setError(NO_SPEECH);
            return;
          }

          audioRef.current = parts;
          textsRef.current = [];

          if (leftScreenRef.current) {
            // Nobody asked to send it: wait for the person to come back and decide.
            setStatus('failed');
            setError('A gravação parou porque você saiu da tela. O áudio ainda não foi enviado.');
            return;
          }
        } catch (failure) {
          logFailure('Não foi possível ler a gravação.', failure);

          if (isCurrent()) {
            setStatus('idle');
            setError('Não foi possível ler a gravação. Grave de novo.');
          }
          return;
        }

        void send();
      };

      recorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setStatus('recording');
    } catch (failure) {
      stream?.getTracks().forEach((track) => track.stop());

      if (isCurrent()) {
        setStatus('idle');
        setError(describeMicrophoneError(failure));
      }
    }
  }, [send]);

  const stop = useCallback(() => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    }
  }, []);

  useEffect(() => {
    if (status !== 'recording') {
      return;
    }

    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(Math.min(elapsed, maxSeconds));

      if (elapsed >= maxSeconds) {
        stop();
      }
    }, 250);

    return () => clearInterval(timer);
  }, [maxSeconds, status, stop]);

  // The tabs keep their screens open, so going to another one does not close this.
  useFocusEffect(
    useCallback(() => {
      leftScreenRef.current = false;

      return () => {
        leftScreenRef.current = true;

        if (recorderRef.current?.state === 'recording') {
          recorderRef.current.stop();
        }
      };
    }, []),
  );

  // Closing the screen turns the microphone off and forgets the audio.
  useEffect(
    () => () => {
      attemptRef.current += 1;
      audioRef.current = [];
      textsRef.current = [];

      if (recorderRef.current?.state === 'recording') {
        recorderRef.current.stop();
      }
    },
    [],
  );

  return { status, seconds, progress, error, start, stop, retry: send, discard };
}
