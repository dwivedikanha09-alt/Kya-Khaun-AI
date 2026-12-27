import { useEffect, useState } from 'react';
import { isSpeechSupported, speakJoke, stopSpeaking } from '../utils/voice';
import { BrandLogo } from './BrandLogo';

interface WelcomePurposeModalProps {
  open: boolean;
  onClose: () => void;
}

const PURPOSE_POINTS = [
  {
    icon: 'psychology',
    title: 'Decision Fatigue Khatam',
    desc: 'Fridge ke available items, budget, time aur mood ke hisaab se instantly best dish batati hai.',
  },
  {
    icon: 'eco',
    title: 'Zero Food Waste & Savings',
    desc: 'Bache hue khane ko tasty meal banati hai aur track karti hai kitne ₹ / Samosas bache vs delivery.',
  },
  {
    icon: 'celebration',
    title: 'Boring Cooking → Full Fun',
    desc: 'AI Chef Tadka chat, photo roast, Bhopal jokes with voice, mood beats aur dramatic reactions!',
  },
];

export function WelcomePurposeModal({ open, onClose }: WelcomePurposeModalProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopSpeaking();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    stopSpeaking();
    setSpeaking(false);
    onClose();
  };

  const handleSpeakPurpose = () => {
    if (!isSpeechSupported()) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakJoke(
      'Namaste! Kya Khaun AI isliye banayi hai taki roz ka sawaal, aaj kya khaun, ek second mein solve ho sake. Fridge mein jo hai usse mast khana banao, food waste roko, paise bachao, aur Chef Tadka, Bhopal jokes, voice guide aur funny photo roast ke saath cooking enjoy karo!',
      {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-on-surface/75 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-purpose-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[28px] bg-on-surface text-inverse-on-surface p-6 md:p-8 glow-plum border border-secondary-container/35 animate-drama-pop space-y-6">
        {/* Decorative top spice wave glow */}
        <div
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #ffb020 0%, #ff4d2e 70%, transparent 100%)' }}
          aria-hidden="true"
        />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close welcome popup"
          className="sfx-btn absolute top-5 right-5 w-10 h-10 rounded-full bg-inverse-surface/90 hover:bg-inverse-surface text-inverse-on-surface flex items-center justify-center cursor-pointer transition-colors z-10"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Header */}
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4 pr-10">
          <BrandLogo size={56} />
          <div className="space-y-1">
            <span className="inline-block px-3 py-0.5 rounded-full bg-inverse-surface text-secondary-container font-label-sm text-label-sm">
              Welcome to Kya Khaun AI • Our Purpose
            </span>
            <h2 id="welcome-purpose-title" className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-md md:text-headline-md text-inverse-on-surface leading-tight">
              Kyun banayi hai yeh website?
            </h2>
          </div>
        </div>

        {/* Main Purpose Story */}
        <p className="relative font-body-lg text-body-lg text-inverse-on-surface/90 leading-relaxed">
          Har hostel student, bachelor aur food lover ka roz ka sabse bada tension hota hai —{' '}
          <strong className="text-secondary-container">&ldquo;Aaj kya khaun?&rdquo;</strong> Yeh app isliye banayi hai
          taki aap apne fridge ke bache hue saaman se <strong className="text-primary-fixed">tasty khana bana sako</strong>,
          food waste kam karo, Swiggy/Zomato ke paise bachao — aur cooking ko bore hone ki jagah{' '}
          <strong className="text-secondary-fixed">full fun experience</strong> bana sako!
        </p>

        {/* 3 Key Purpose Cards */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-3">
          {PURPOSE_POINTS.map((p) => (
            <div key={p.title} className="rounded-[20px] bg-inverse-surface/80 p-4 space-y-1.5 border border-inverse-on-surface/5">
              <span className="material-symbols-outlined text-secondary-container text-[24px]">{p.icon}</span>
              <h3 className="font-label-lg text-label-lg text-inverse-on-surface">{p.title}</h3>
              <p className="font-body-sm text-body-sm text-inverse-on-surface/75 leading-snug">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-inverse-surface">
          <button
            type="button"
            onClick={handleSpeakPurpose}
            className={`sfx-btn inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full font-label-md text-label-md transition-all cursor-pointer ${
              speaking
                ? 'bg-secondary-container text-on-secondary-fixed glow-orange'
                : 'bg-inverse-surface hover:bg-inverse-surface/75 text-inverse-on-surface'
            }`}
          >
            <span className={`material-symbols-outlined text-[18px] ${speaking ? 'animate-pulse' : ''}`}>
              {speaking ? 'stop_circle' : 'record_voice_over'}
            </span>
            <span>{speaking ? 'Ruko' : 'Bol Ke Sunao'}</span>
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="sfx-btn inline-flex items-center gap-2 px-7 py-3 min-h-[46px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg glow-orange glow-orange-hover active:scale-95 transition-all cursor-pointer"
          >
            <span>Chalo Kitchen Chalein!</span>
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
