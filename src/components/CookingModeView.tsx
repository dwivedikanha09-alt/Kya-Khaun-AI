import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { MOOD_CONFIGS } from '../data/kitchenData';
import type { DishFeedback, Mood, Recipe } from '../types/kitchen';
import { playDramaticSfx, playTimerChime, startMoodMusicLoop, stopMoodMusicLoop } from '../utils/audio';
import { isSpeechSupported, speakJoke, stopSpeaking } from '../utils/voice';
import { DishImage } from './DishImage';

interface CookingModeViewProps {
  recipe: Recipe;
  mood: Mood;
  soundEnabled: boolean;
  onExit: () => void;
  onFinishRecipe: (recipe: Recipe, rating: string) => void;
  onUpdateLatestRating: (recipeId: string, rating: string) => void;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function CookingModeView({
  recipe,
  mood,
  soundEnabled,
  onExit,
  onFinishRecipe,
  onUpdateLatestRating,
}: CookingModeViewProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<DishFeedback | null>(null);
  const [speakingFeedback, setSpeakingFeedback] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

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
    setPhotoDataUrl(null);
    setFeedback(null);
    setRatingError(null);
    setSpeakingFeedback(false);
  }, [recipe]);

  // Reset timer & stop speech when changing step
  useEffect(() => {
    setSecondsLeft(recipe.steps[stepIdx].durationSec);
    setTimerRunning(false);
    stopSpeaking();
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
      stopSpeaking();
      stopMoodMusicLoop();
    };
  }, []);

  const moodCfg = MOOD_CONFIGS.find((m) => m.id === mood) || MOOD_CONFIGS[0];
  const totalSteps = recipe.steps.length;
  const progressPct = ((stepIdx + 1) / totalSteps) * 100;

  const handleToggleVoice = () => {
    if (!isSpeechSupported()) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakJoke(`${currentStep.title}. ${currentStep.desc}`, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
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

  const defaultScore = recipe.id === 'biryani' ? '9.6' : recipe.id === 'paneer' ? '9.5' : '9.4';

  const handleFinish = () => {
    setFinished(true);
    setTimerRunning(false);
    playTimerChime(soundRef.current);
    onFinishRecipe(recipe, `${defaultScore}/10`);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setRatingError('Arrey photo chahiye — JPG, PNG, ya WebP select karo!');
      return;
    }
    setRatingError(null);
    setFeedback(null);
    setSpeakingFeedback(false);
    try {
      const compressed = await compressImageFile(file);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setRatingError(err instanceof Error ? err.message : 'Photo load nahi ho paayi.');
    }
  };

  const handleRateDish = async () => {
    if (!photoDataUrl || ratingLoading) return;
    setRatingLoading(true);
    setRatingError(null);
    stopSpeaking();
    setSpeakingFeedback(false);

    try {
      const res = await fetch('/api/chef/rate-dish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: photoDataUrl,
          dishTitle: recipe.title,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRatingError(data?.error || 'Chef Tadka abhi photo judge nahi kar paaya.');
        return;
      }

      const result = data as DishFeedback;
      setFeedback(result);
      onUpdateLatestRating(recipe.id, result.score);
      playDramaticSfx(soundRef.current);
    } catch {
      setRatingError('Connection toot gaya! Server chal raha hai kya check karo.');
    } finally {
      setRatingLoading(false);
    }
  };

  const handleSpeakFeedback = () => {
    if (!feedback || !isSpeechSupported()) return;
    if (speakingFeedback) {
      stopSpeaking();
      setSpeakingFeedback(false);
      return;
    }
    speakJoke(`${feedback.headline}! Score ${feedback.score}. ${feedback.funnyFeedback} Mummy kahegi: ${feedback.mummyReaction}`, {
      onStart: () => setSpeakingFeedback(true),
      onEnd: () => setSpeakingFeedback(false),
      onError: () => setSpeakingFeedback(false),
    });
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
          {finished ? 'Dish Ready!' : `Step ${stepIdx + 1} of ${totalSteps}`}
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

      {/* Active Step Card OR Finish Success + Photo Roast Card */}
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
        <div className="rounded-[26px] bg-on-surface text-inverse-on-surface p-6 md:p-8 text-center space-y-6 glow-plum">
          <div className="space-y-2">
            <div className="text-5xl">🎉🍛✨</div>
            <h3 className="font-headline-lg text-headline-lg">Wah! Kya Baat Hai!</h3>
            <p className="font-body-lg text-body-lg text-inverse-on-surface/85">
              {recipe.title} saved to your Kitchen Diary — saved ₹{Math.max(0, recipe.orderPrice - recipe.price)} vs
              ordering in!
            </p>
          </div>

          {/* Photo Upload & Funny Chef Feedback Box */}
          <div className="rounded-[22px] bg-inverse-surface/80 p-5 md:p-6 text-left space-y-4 max-w-2xl mx-auto">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="font-label-sm text-label-sm text-secondary-container block">
                  Chef Tadka Inspection Room
                </span>
                <h4 className="font-headline-sm text-headline-sm text-inverse-on-surface">
                  Apni dish ki photo dikhao — funny feedback paao!
                </h4>
              </div>
              {feedback && (
                <span className="px-4 py-1 rounded-full spice-gradient text-on-secondary-fixed font-headline-sm text-headline-sm tabular-nums">
                  {feedback.score}
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />

            {!photoDataUrl ? (
              <div className="rounded-[18px] border-2 border-dashed border-secondary-container/40 bg-on-surface/50 p-6 text-center space-y-4">
                <span className="material-symbols-outlined text-4xl text-secondary-container">add_a_photo</span>
                <p className="font-body-sm text-body-sm text-inverse-on-surface/80">
                  Jali hui roti ho ya restaurant-level biryani — daro mat, Chef Tadka pyaar se roast karega!
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="sfx-btn inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-md text-label-md glow-orange cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                    <span>Take Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="sfx-btn inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-secondary-fixed cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className="material-symbols-outlined text-[18px]">upload</span>
                    <span>Upload Photo</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative rounded-[18px] overflow-hidden bg-on-surface">
                  <img
                    src={photoDataUrl}
                    alt={`Uploaded photo of ${recipe.title}`}
                    className="w-full max-h-72 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(null);
                      setFeedback(null);
                      setRatingError(null);
                      stopSpeaking();
                      setSpeakingFeedback(false);
                    }}
                    className="sfx-btn absolute top-3 right-3 px-3 py-1.5 rounded-full bg-on-surface/85 text-inverse-on-surface font-label-sm text-label-sm hover:bg-on-surface cursor-pointer"
                  >
                    Change Photo
                  </button>
                </div>

                {!feedback && (
                  <button
                    type="button"
                    disabled={ratingLoading}
                    onClick={handleRateDish}
                    className="sfx-btn w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg glow-orange cursor-pointer disabled:opacity-60 active:scale-95 transition-all"
                  >
                    <span className={`material-symbols-outlined ${ratingLoading ? 'animate-spin' : ''}`}>
                      {ratingLoading ? 'progress_activity' : 'local_fire_department'}
                    </span>
                    <span>
                      {ratingLoading
                        ? 'Chef Tadka chashma laga ke inspect kar raha hai…'
                        : 'Roast & Rate My Dish'}
                    </span>
                  </button>
                )}
              </div>
            )}

            {ratingError && (
              <p className="font-body-sm text-body-sm text-tertiary-fixed bg-error-container/20 border border-tertiary-fixed-dim/40 rounded-[14px] px-4 py-2.5">
                {ratingError}
              </p>
            )}

            {feedback && (
              <div className="rounded-[18px] bg-on-surface/80 p-5 space-y-3 border border-secondary-container/30">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <h5 className="font-headline-sm text-headline-sm text-secondary-container">{feedback.headline}</h5>
                  <button
                    type="button"
                    onClick={handleSpeakFeedback}
                    className="sfx-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-inverse-surface hover:bg-inverse-surface/75 text-inverse-on-surface font-label-sm text-label-sm cursor-pointer"
                  >
                    <span className={`material-symbols-outlined text-[16px] ${speakingFeedback ? 'animate-pulse text-secondary-container' : ''}`}>
                      {speakingFeedback ? 'stop_circle' : 'record_voice_over'}
                    </span>
                    <span>{speakingFeedback ? 'Ruko' : 'Bol Ke Sunao'}</span>
                  </button>
                </div>

                <p className="font-body-md text-body-md text-inverse-on-surface/95">{feedback.funnyFeedback}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-[14px] bg-inverse-surface/70">
                    <span className="font-label-sm text-label-sm text-primary-container block">Mummy Reaction</span>
                    <p className="font-body-sm text-body-sm text-inverse-on-surface/90">{feedback.mummyReaction}</p>
                  </div>
                  <div className="p-3 rounded-[14px] bg-inverse-surface/70">
                    <span className="font-label-sm text-label-sm text-secondary-fixed block">Plating Tip</span>
                    <p className="font-body-sm text-body-sm text-inverse-on-surface/90">{feedback.platingTip}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onExit}
            className="sfx-btn px-8 py-3 min-h-[44px] rounded-full bg-surface text-on-surface font-label-lg text-label-lg hover:bg-secondary-fixed cursor-pointer active:scale-95 transition-all"
          >
            Back to Rasoi
          </button>
        </div>
      )}
    </section>
  );
}
