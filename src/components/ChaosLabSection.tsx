import { useEffect, useState } from 'react';
import { BHOPAL_JOKES, CHAOS_STAGES, CURSED_CAPTCHA_OPTIONS } from '../data/kitchenData';
import type { EconomyMode } from '../utils/economy';
import { isSpeechSupported, speakJoke, stopSpeaking } from '../utils/voice';

interface ChaosLabSectionProps {
  chaosLevel: number;
  economyMode: EconomyMode;
  chaiBalance: number;
  samosaBalance: number;
  attendancePct: number;
  onPressDoNotPress: () => void;
  onCalmDown: () => void;
  onEconomyModeChange: (mode: EconomyMode) => void;
  onReverseCancel: () => void;
  onRefuseLogout: () => void;
  onClaimBribeBonus: () => void;
  onBhopalJokeClick: () => void;
}

export function ChaosLabSection({
  chaosLevel,
  economyMode,
  chaiBalance,
  samosaBalance,
  attendancePct,
  onPressDoNotPress,
  onCalmDown,
  onEconomyModeChange,
  onReverseCancel,
  onRefuseLogout,
  onClaimBribeBonus,
  onBhopalJokeClick,
}: ChaosLabSectionProps) {
  const [jokeIdx, setJokeIdx] = useState(0);
  const [speakingJoke, setSpeakingJoke] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [captchaOpen, setCaptchaOpen] = useState(false);
  const [checkedBoxes, setCheckedBoxes] = useState<string[]>([]);
  const [bribing, setBribing] = useState(false);
  const [bribePct, setBribePct] = useState(0);
  const [bribeDone, setBribeDone] = useState(false);

  const stage = CHAOS_STAGES[Math.min(chaosLevel, CHAOS_STAGES.length - 1)];
  const bhopalJoke = BHOPAL_JOKES[jokeIdx];

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!bribing) return;
    const id = window.setInterval(() => {
      setBribePct((prev) => {
        if (prev >= 99) {
          window.clearInterval(id);
          window.setTimeout(() => {
            setBribing(false);
            setBribeDone(true);
            onClaimBribeBonus();
          }, 500);
          return 99;
        }
        return prev + 11;
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [bribing, onClaimBribeBonus]);

  const speakCurrentJoke = (idx: number) => {
    if (!isSpeechSupported()) {
      setVoiceNote('Is browser mein voice support nahi hai.');
      return;
    }
    setVoiceNote(null);
    const j = BHOPAL_JOKES[idx];
    speakJoke(`${j.tag}! ${j.line} ${j.trafficNote}.`, {
      onStart: () => setSpeakingJoke(true),
      onEnd: () => setSpeakingJoke(false),
      onError: () => {
        setSpeakingJoke(false);
        setVoiceNote('Voice play nahi ho paayi — browser sound check karein.');
      },
    });
  };

  const handleToggleSpeakJoke = () => {
    if (speakingJoke) {
      stopSpeaking();
      setSpeakingJoke(false);
      return;
    }
    speakCurrentJoke(jokeIdx);
  };

  const handleNextBhopal = () => {
    const nextIdx = (jokeIdx + 1) % BHOPAL_JOKES.length;
    setJokeIdx(nextIdx);
    onBhopalJokeClick();
    if (speakingJoke) {
      speakCurrentJoke(nextIdx);
    }
  };

  const toggleCaptchaBox = (label: string) => {
    setCheckedBoxes((prev) => (prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]));
  };

  const handleOpenCaptcha = () => {
    setCaptchaOpen(true);
    setCheckedBoxes([]);
    setBribing(false);
    setBribePct(0);
    setBribeDone(false);
  };

  const handleStartBribe = () => {
    if (checkedBoxes.length < 2) return;
    setBribing(true);
    setBribePct(12);
  };

  return (
    <section
      id="do-not-press"
      className="rounded-[26px] bg-on-surface text-inverse-on-surface p-6 md:p-8 glow-plum space-y-6 relative overflow-hidden"
    >
      {/* Subtle hazard header accent */}
      <div className="hazard-stripe rounded-[18px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-secondary-container/30">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 font-label-sm text-label-sm text-secondary-container">
            <span className="material-symbols-outlined text-[18px]">warning</span>
            <span>Phase 02: Maximum Chaos • Hostel &amp; Bhopal Edition</span>
          </div>
          <h2 className="font-headline-md text-headline-md text-inverse-on-surface">{stage.headline}</h2>
          <p className="font-body-sm text-body-sm text-inverse-on-surface/80">{stage.sub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPressDoNotPress}
            className={`sfx-btn px-7 py-3.5 min-h-[52px] rounded-full font-headline-sm text-headline-sm text-on-tertiary bg-gradient-to-r from-[#ff4d2e] via-[#ba1b00] to-[#ff7a3d] hover:scale-105 active:scale-95 transition-transform cursor-pointer animate-chaos-pulse`}
          >
            {stage.btnLabel}
          </button>

          {chaosLevel > 0 && (
            <button
              type="button"
              onClick={onCalmDown}
              className="sfx-btn px-4 py-2.5 min-h-[44px] rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-secondary-fixed transition-colors cursor-pointer"
            >
              Calm Down (Bribe 1 🥟)
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Row: Chai & Samosa Economy Wallet + Bhopal Inside Joke */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chai & Samosa Economy Card */}
        <div className="lg:col-span-6 rounded-[22px] bg-inverse-surface/75 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="font-label-sm text-label-sm text-secondary-container block">Chai &amp; Samosa Economy</span>
              <h3 className="font-headline-sm text-headline-sm text-inverse-on-surface">Hostel Currency Wallet</h3>
            </div>

            <div className="inline-flex rounded-full bg-on-surface p-1 gap-1">
              <button
                type="button"
                onClick={() => onEconomyModeChange('chai-samosa')}
                className={`sfx-btn px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer ${
                  economyMode === 'chai-samosa'
                    ? 'spice-gradient text-on-secondary-fixed'
                    : 'text-inverse-on-surface/75 hover:text-inverse-on-surface'
                }`}
              >
                ☕/🥟 Mode
              </button>
              <button
                type="button"
                onClick={() => onEconomyModeChange('inr')}
                className={`sfx-btn px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer ${
                  economyMode === 'inr'
                    ? 'spice-gradient text-on-secondary-fixed'
                    : 'text-inverse-on-surface/75 hover:text-inverse-on-surface'
                }`}
              >
                ₹ INR
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-[16px] bg-on-surface/70 p-3">
              <span className="font-headline-md text-headline-md text-secondary-container block tabular-nums">
                ☕ {chaiBalance}
              </span>
              <span className="font-label-sm text-label-sm text-inverse-on-surface/70">Chai Cups</span>
            </div>
            <div className="rounded-[16px] bg-on-surface/70 p-3">
              <span className="font-headline-md text-headline-md text-primary-container block tabular-nums">
                🥟 {samosaBalance}
              </span>
              <span className="font-label-sm text-label-sm text-inverse-on-surface/70">Samosas</span>
            </div>
            <div className="rounded-[16px] bg-on-surface/70 p-3">
              <span
                className={`font-headline-md text-headline-md block tabular-nums ${
                  attendancePct >= 75 ? 'text-secondary-fixed' : 'text-tertiary-fixed-dim'
                }`}
              >
                {attendancePct}%
              </span>
              <span className="font-label-sm text-label-sm text-inverse-on-surface/70">Attendance</span>
            </div>
          </div>

          <p className="font-body-sm text-body-sm text-inverse-on-surface/75">
            Exchange rate: <strong className="text-secondary-fixed">1 ☕ Chai = ₹15</strong> •{' '}
            <strong className="text-primary-fixed">1 🥟 Samosa = ₹20</strong>. Prices across dishes &amp; budget follow
            your selected mode!
          </p>
        </div>

        {/* Bhopal Inside Joke Card */}
        <div className="lg:col-span-6 rounded-[22px] bg-inverse-surface/75 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-3 py-0.5 rounded-full bg-secondary-container/20 text-secondary-container font-label-sm text-label-sm">
                Bhopal Inside Joke • {bhopalJoke.tag}
              </span>
              <span className="font-label-sm text-label-sm text-inverse-on-surface/65">{bhopalJoke.trafficNote}</span>
            </div>
            <p className="font-body-lg text-body-lg text-inverse-on-surface leading-snug pt-1">
              &ldquo;{bhopalJoke.line}&rdquo;
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleToggleSpeakJoke}
              className={`sfx-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full font-label-md text-label-md active:scale-95 transition-all cursor-pointer ${
                speakingJoke
                  ? 'bg-secondary-container text-on-secondary-fixed glow-orange'
                  : 'bg-on-surface text-inverse-on-surface hover:opacity-90 border border-secondary-container/40'
              }`}
            >
              <span className={`material-symbols-outlined text-[18px] ${speakingJoke ? 'animate-pulse' : ''}`}>
                {speakingJoke ? 'stop_circle' : 'record_voice_over'}
              </span>
              <span>{speakingJoke ? 'Ruko' : 'Bol Ke Sunao'}</span>
            </button>
            <button
              type="button"
              onClick={handleNextBhopal}
              className="sfx-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-md text-label-md active:scale-95 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">shuffle</span>
              <span>Ek Aur Bhopal Joke</span>
            </button>
          </div>
          {voiceNote && (
            <p className="font-body-sm text-body-sm text-secondary-fixed pt-1">{voiceNote}</p>
          )}
        </div>
      </div>

      {/* Reverse Logic + Cursed Captcha Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-inverse-surface">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReverseCancel}
            className="sfx-btn px-4 py-2 min-h-[40px] rounded-full bg-inverse-surface hover:bg-inverse-surface/80 text-inverse-on-surface font-label-sm text-label-sm cursor-pointer"
            title="Reverse logic: Cancel actually adds chaos & a Chai!"
          >
            Cancel Chaos (Definitely Safe)
          </button>
          <button
            type="button"
            onClick={onRefuseLogout}
            className="sfx-btn px-4 py-2 min-h-[40px] rounded-full bg-inverse-surface hover:bg-inverse-surface/80 text-tertiary-fixed-dim font-label-sm text-label-sm cursor-pointer"
          >
            Log Out
          </button>
        </div>

        <button
          type="button"
          onClick={handleOpenCaptcha}
          className="sfx-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm hover:opacity-90 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">verified_user</span>
          <span>Claim Free Samosa Coupon</span>
        </button>
      </div>

      {/* Hostile / Sabotage UX: Cursed Captcha + Bribery Loading Bar Modal */}
      {captchaOpen && (
        <div
          className="fixed inset-0 z-[70] bg-on-surface/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cursed-captcha-title"
        >
          <div className="w-full max-w-md rounded-[26px] bg-surface-container-lowest text-on-surface p-6 glow-plum space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-label-sm text-label-sm text-primary block">Security Check • Not Suspicious</span>
                <h3 id="cursed-captcha-title" className="font-headline-md text-headline-md text-on-surface">
                  Confirm Your Bad Life Decisions
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCaptchaOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-full hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {!bribing && !bribeDone && (
              <>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Select at least <strong>2 relatable truths</strong> to prove you belong in a Bhopal hostel kitchen:
                </p>
                <div className="space-y-2">
                  {CURSED_CAPTCHA_OPTIONS.map((opt) => {
                    const checked = checkedBoxes.includes(opt);
                    return (
                      <label
                        key={opt}
                        className={`flex items-start gap-2.5 p-3 rounded-[16px] cursor-pointer transition-colors ${
                          checked ? 'bg-primary-fixed text-on-primary-fixed-variant' : 'bg-surface-container-low'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCaptchaBox(opt)}
                          className="mt-1 rounded accent-primary-container cursor-pointer"
                        />
                        <span className="font-body-sm text-body-sm">{opt}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCaptchaOpen(false)}
                    className="sfx-btn px-4 py-2 min-h-[44px] rounded-full bg-surface-container-highest text-on-surface font-label-md text-label-md cursor-pointer"
                  >
                    I Am Innocent (Lie)
                  </button>
                  <button
                    type="button"
                    disabled={checkedBoxes.length < 2}
                    onClick={handleStartBribe}
                    className="sfx-btn px-5 py-2 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-md text-label-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Verify &amp; Bribe Uncle
                  </button>
                </div>
              </>
            )}

            {bribing && (
              <div className="py-4 space-y-3">
                <p className="font-label-md text-label-md text-primary text-center">
                  Bribing hostel mess uncle with 1 hot cutting chai… {bribePct}%
                </p>
                <div className="w-full h-3 rounded-full bg-surface-container-highest overflow-hidden">
                  <div className="h-full spice-gradient transition-all duration-200" style={{ width: `${bribePct}%` }} />
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
                  (Progress legally stuck at 99% for authentic government office vibes)
                </p>
              </div>
            )}

            {bribeDone && (
              <div className="py-3 text-center space-y-3">
                <div className="text-4xl">🥟☕🎉</div>
                <p className="font-headline-sm text-headline-sm text-on-surface">Deal Approved!</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  +2 Bonus Samosas &amp; +1 Chai added to your Hostel Wallet. Attendance safely nudged up by +1%!
                </p>
                <button
                  type="button"
                  onClick={() => setCaptchaOpen(false)}
                  className="sfx-btn px-6 py-2.5 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-md text-label-md cursor-pointer"
                >
                  Arrey Shukriya!
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
