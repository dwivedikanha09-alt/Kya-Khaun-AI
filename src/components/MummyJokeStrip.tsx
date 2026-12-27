import { useEffect, useState } from 'react';
import { MUMMY_JOKES } from '../data/kitchenData';
import { isSpeechSupported, speakJoke, stopSpeaking } from '../utils/voice';

export function MummyJokeStrip() {
  const [jokeIdx, setJokeIdx] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const speakCurrent = (idx: number) => {
    if (!isSpeechSupported()) return;
    speakJoke(MUMMY_JOKES[idx], {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const handleToggleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakCurrent(jokeIdx);
  };

  const nextJoke = () => {
    const nextIdx = (jokeIdx + 1) % MUMMY_JOKES.length;
    setJokeIdx(nextIdx);
    if (speaking) {
      speakCurrent(nextIdx);
    }
  };

  return (
    <section
      aria-label="Mummy and Bhopal says"
      className="rounded-3xl sm:rounded-full border-2 border-dashed border-primary-container/60 bg-surface-container-low px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 text-center sm:text-left">
        <span className="px-3 py-1 rounded-full spice-gradient text-on-secondary-fixed font-label-sm text-label-sm shrink-0">
          Mummy &amp; Bhopal says
        </span>
        <p className="font-body-md text-body-md text-on-surface font-medium">{MUMMY_JOKES[jokeIdx]}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleToggleSpeak}
          aria-label={speaking ? 'Stop speaking joke' : 'Speak joke out loud'}
          className={`sfx-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full font-label-md text-label-md active:scale-95 transition-all cursor-pointer ${
            speaking
              ? 'spice-gradient text-on-secondary-fixed glow-orange'
              : 'bg-on-surface text-inverse-on-surface hover:opacity-90'
          }`}
        >
          <span className={`material-symbols-outlined text-[18px] ${speaking ? 'animate-pulse' : ''}`}>
            {speaking ? 'stop_circle' : 'record_voice_over'}
          </span>
          <span>{speaking ? 'Ruko' : 'Sunao'}</span>
        </button>
        <button
          type="button"
          onClick={nextJoke}
          className="sfx-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-surface-container-highest text-on-surface font-label-md text-label-md hover:bg-primary-fixed active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">refresh</span>
          <span>Ek aur sunao</span>
        </button>
      </div>
    </section>
  );
}
