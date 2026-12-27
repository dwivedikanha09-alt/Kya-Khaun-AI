import { useEffect, useRef, useState } from 'react';
import { MOOD_CONFIGS } from '../data/kitchenData';
import type { Mood, Recipe } from '../types/kitchen';
import { playTimerChime, startMoodMusicLoop, stopMoodMusicLoop } from '../utils/audio';
import { DishImage } from './DishImage';

interface CookingModeViewProps {
  recipe: Recipe;
  mood: Mood;
  soundEnabled: boolean;
  onExit: () => void;
  onFinishRecipe: (recipe: Recipe, rating: string) => void;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function CookingModeView({ recipe, mood, soundEnabled, onExit, onFinishRecipe }: CookingModeViewProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const currentStep = recipe.steps[stepIdx];
  const [secondsLeft, setSecondsLeft] = useState(currentStep.durationSec);
  const [timerRunning, setTimerRunning] = useState(false);

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  // Reset state when switching recipe
  useEffect(() => {
    setStepIdx(0);
    setFinished(false);
    setSecondsLeft(recipe.steps[0].durationSec);
    setTimerRunning(false);
  }, [recipe]);

  // Reset timer & stop speech when changing step
  useEffect(() => {
    setSecondsLeft(recipe.steps[stepIdx].durationSec);
    setTimerRunning(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, [stepIdx, recipe]);

  // Countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playTimerChime(soundRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Mood music cleanup & sync
  useEffect(() => {
    if (musicPlaying) {
      startMoodMusicLoop(mood, () => soundRef.current);
    } else {
      stopMoodMusicLoop();
    }
    return () => stopMoodMusicLoop();
  }, [musicPlaying, mood]);

  // Cancel speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      stopMoodMusicLoop();
    };
  }, []);

  const moodCfg = MOOD_CONFIGS.find((m) => m.id === mood) || MOOD_CONFIGS[0];
  const totalSteps = recipe.steps.length;
  const progressPct = ((stepIdx + 1) / totalSteps) * 100;

  const handleToggleVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${currentStep.title}. ${currentStep.desc}`);
    utter.rate = 0.98;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleToggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(currentStep.durationSec);
      setTimerRunning(true);
    } else {
      setTimerRunning((prev) => !prev);
    }
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(currentStep.durationSec);
  };

  const chefScore = recipe.id === 'biryani' ? '9.6' : recipe.id === 'paneer' ? '9.5' : '9.4';

  const handleFinish = () => {
    setFinished(true);
    setTimerRunning(false);
    playTimerChime(soundRef.current);
    onFinishRecipe(recipe, `${chefScore}/10`);
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 md:px-6 pt-8 pb-20 space-y-6" id="cooking-view">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="sfx-btn inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-surface-container-highest text-on-surface font-label-md text-label-md hover:bg-primary-fixed active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span>Back to Rasoi</span>
        </button>
        <span className="px-4 py-1.5 rounded-full spice-gradient text-on-secondary-fixed font-label-md text-label-md tabular-nums">
          Step {stepIdx + 1} of {totalSteps}
        </span>
      </div>

      {/* Recipe Header + Music Player */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 rounded-[24px] bg-surface-container-lowest p-5 glow-plum flex gap-4 items-center">
          <DishImage
            src={recipe.img}
            alt={recipe.title}
            fallbackEmoji={recipe.emoji}
            className="w-24 h-24 rounded-[18px] object-cover shrink-0"
          />
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface">{recipe.title}</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {recipe.time} mins • {recipe.difficulty} • {recipe.calories}
            </p>
          </div>
        </div>

        {/* Mood Music Player (Always-Dark) */}
        <div className="md:col-span-5 rounded-[24px] bg-on-surface text-inverse-on-surface p-5 glow-plum flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-12 h-12 rounded-full spice-gradient flex items-center justify-center text-on-secondary-fixed shrink-0 ${
                musicPlaying ? 'animate-spin-slow' : ''
              }`}
            >
              <span className="material-symbols-outlined">album</span>
            </div>
            <div className="min-w-0">
              <p className="font-label-md text-label-md truncate">{moodCfg.trackName}</p>
              <p className="font-label-sm text-label-sm text-inverse-on-surface/70 truncate">{moodCfg.trackLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMusicPlaying((prev) => !prev)}
            aria-label={musicPlaying ? 'Pause mood music' : 'Play mood music'}
            className="sfx-btn w-11 h-11 rounded-full spice-gradient text-on-secondary-fixed flex items-center justify-center active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined">{musicPlaying ? 'pause' : 'play_arrow'}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-3 rounded-full bg-surface-container-highest overflow-hidden">
        <div
          className="h-full spice-gradient transition-all duration-300"
          style={{ width: `${finished ? 100 : progressPct}%` }}
        />
      </div>

      {/* Active Step Card OR Finish Success Card */}
      {!finished ? (
        <div className="rounded-[26px] bg-surface-container-lowest p-6 md:p-8 glow-plum space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-headline-md text-headline-md text-on-surface">{currentStep.title}</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleVoice}
                className={`sfx-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full font-label-sm text-label-sm transition-colors cursor-pointer ${
                  speaking
                    ? 'bg-primary-fixed text-on-primary-fixed-variant'
                    : 'bg-surface-container text-on-surface hover:bg-primary-fixed'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {speaking ? 'stop_circle' : 'record_voice_over'}
                </span>
                <span>{speaking ? 'Stop' : 'Read Step'}</span>
              </button>

              <div className="inline-flex items-center rounded-full bg-on-surface text-inverse-on-surface overflow-hidden">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="sfx-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] font-label-sm text-label-sm tabular-nums cursor-pointer hover:bg-inverse-surface transition-colors"
                  aria-label={timerRunning ? 'Pause step timer' : 'Start step timer'}
                >
                  <span className="material-symbols-outlined text-secondary-container text-[18px]">
                    {timerRunning ? 'pause' : secondsLeft === 0 ? 'alarm_on' : 'timer'}
                  </span>
                  <span>{formatSeconds(secondsLeft)}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  aria-label="Reset timer"
                  className="sfx-btn pr-3 pl-1 min-h-[44px] hover:text-secondary-container transition-colors cursor-pointer flex items-center"
                >
                  <span className="material-symbols-outlined text-[16px]">replay</span>
                </button>
              </div>
            </div>
          </div>

          <p className="font-body-lg text-body-lg text-on-surface-variant">{currentStep.desc}</p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-surface-container-highest">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
              className="sfx-btn px-5 py-2.5 min-h-[44px] rounded-full bg-surface-container-highest text-on-surface font-label-md text-label-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <div className="flex gap-2">
              {stepIdx < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1))}
                  className="sfx-btn px-6 py-2.5 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg glow-orange cursor-pointer active:scale-95 transition-all"
                >
                  Next Step
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="sfx-btn px-6 py-2.5 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg glow-orange cursor-pointer active:scale-95 transition-all"
                >
                  Finish Cooking 🎉
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-[26px] bg-on-surface text-inverse-on-surface p-8 text-center space-y-4 glow-plum">
          <div className="text-5xl">🎉🍛✨</div>
          <h3 className="font-headline-lg text-headline-lg">Wah! Kya Baat Hai!</h3>
          <p className="font-body-lg text-body-lg text-inverse-on-surface/85">
            {recipe.title} saved to your Kitchen Diary. AI Chef Score:{' '}
            <span className="text-secondary-container font-bold tabular-nums">{chefScore} / 10</span>
          </p>
          <p className="font-body-sm text-body-sm text-inverse-on-surface/75">
            You saved about ₹{Math.max(0, recipe.orderPrice - recipe.price)} vs ordering in!
          </p>
          <button
            type="button"
            onClick={onExit}
            className="sfx-btn px-8 py-3 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg cursor-pointer active:scale-95 transition-all"
          >
            Back to Rasoi
          </button>
        </div>
      )}
    </section>
  );
}
