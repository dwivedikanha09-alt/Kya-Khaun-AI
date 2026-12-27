import { useEffect, useState } from 'react';
import { HERO_ROTATING_DISHES, MARQUEE_ITEMS } from '../data/kitchenData';
import type { ScoredRecipe } from '../types/kitchen';
import { formatCompactPrice, type EconomyMode } from '../utils/economy';
import { DishImage } from './DishImage';

interface HeroSectionProps {
  featuredDish: ScoredRecipe;
  economyMode: EconomyMode;
  onStartCooking: (recipeId: string) => void;
}

export function HeroSection({ featuredDish, economyMode, onStartCooking }: HeroSectionProps) {
  const [dishIdx, setDishIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setVisible(false);
      window.setTimeout(() => {
        setDishIdx((prev) => (prev + 1) % HERO_ROTATING_DISHES.length);
        setVisible(true);
      }, 200);
    }, 2400);

    return () => window.clearInterval(timer);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="relative overflow-hidden rounded-[26px] bg-on-surface text-inverse-on-surface p-6 md:p-10 glow-plum"
      id="hero"
    >
      {/* Animated Flavour Waves SVG */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 1200 600"
        aria-hidden="true"
      >
        <defs>
          <linearGradient gradientUnits="userSpaceOnUse" id="wave1" x1="0" x2="1200" y1="0" y2="0">
            <stop offset="0%" stopColor="#ffb020" />
            <stop offset="100%" stopColor="#ff4d2e" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="wave2" x1="0" x2="1200" y1="0" y2="0">
            <stop offset="0%" stopColor="#80cbc4" />
            <stop offset="100%" stopColor="#ffb020" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="wave3" x1="0" x2="1200" y1="0" y2="0">
            <stop offset="0%" stopColor="#ce93d8" />
            <stop offset="100%" stopColor="#ff4d2e" />
          </linearGradient>
        </defs>
        <path className="animate-wave-dash" d="M-50 180 Q 300 60 600 200 T 1250 160" stroke="url(#wave1)" strokeWidth="3" />
        <path className="animate-wave-dash" d="M-50 320 Q 350 440 700 290 T 1250 340" stroke="url(#wave2)" strokeWidth="2.5" />
        <path className="animate-wave-dash" d="M-50 470 Q 400 350 800 490 T 1250 420" stroke="url(#wave3)" strokeWidth="2" />
      </svg>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Hero Left */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-inverse-surface/90 text-secondary-fixed font-label-md text-label-md">
            <span className="material-symbols-outlined text-secondary-container text-[18px]">auto_awesome</span>
            <span>Kya Khaun AI • Garam Tadka &amp; Smart Rasoi</span>
          </div>

          <h1 className="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg leading-tight">
            Aaj kya khaun? <br className="hidden sm:block" />
            <span
              className="spice-text-gradient inline-block transition-opacity duration-200"
              style={{ opacity: visible ? 1 : 0 }}
            >
              {HERO_ROTATING_DISHES[dishIdx]}
            </span>
          </h1>

          <p className="font-body-lg text-body-lg text-inverse-on-surface/85 max-w-xl">
            Decide what to eat, discover what to cook, and never get bored while cooking! Fridge mein jo hai, usse mast
            khana banao.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollTo('finder')}
              className="sfx-btn inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg glow-orange glow-orange-hover active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined">kitchen</span>
              <span>Find my dish</span>
            </button>
            <button
              type="button"
              onClick={() => scrollTo('ai-chef')}
              className="sfx-btn inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-inverse-surface text-inverse-on-surface font-label-lg text-label-lg hover:bg-inverse-surface/80 active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-secondary-container">smart_toy</span>
              <span>Ask the AI Chef</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-inverse-surface/80 font-label-sm text-label-sm text-inverse-on-surface/90">
              <span className="material-symbols-outlined text-secondary-container text-[16px]">bolt</span> 15-min Hostel Hacks
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-inverse-surface/80 font-label-sm text-label-sm text-inverse-on-surface/90">
              <span className="material-symbols-outlined text-primary-container text-[16px]">music_note</span> Mood-Synced Beats
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-inverse-surface/80 font-label-sm text-label-sm text-inverse-on-surface/90">
              <span className="material-symbols-outlined text-secondary-fixed text-[16px]">mic</span> Voice Cooking Mode
            </span>
          </div>
        </div>

        {/* Hero Right: Featured Dish Photo with Glass Overlay & Floating Chips */}
        <div className="lg:col-span-5 relative">
          <button
            type="button"
            onClick={() => onStartCooking(featuredDish.id)}
            className="sfx-btn relative w-full text-left rounded-[24px] overflow-hidden glow-plum block group cursor-pointer focus-visible:outline-2 focus-visible:outline-secondary-container"
            aria-label={`Open cooking mode for ${featuredDish.title}`}
          >
            <DishImage
              src={featuredDish.img}
              alt={featuredDish.title}
              fallbackEmoji={featuredDish.emoji}
              className="w-full h-72 md:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-[20px] bg-on-surface/75 backdrop-blur-md flex items-center justify-between gap-3">
              <div>
                <p className="font-label-sm text-label-sm text-secondary-container">Chef&apos;s Top Pick</p>
                <p className="font-headline-sm text-headline-sm text-inverse-on-surface">{featuredDish.title}</p>
              </div>
              <span className="px-3 py-1 rounded-full spice-gradient text-on-secondary-fixed font-label-sm text-label-sm shrink-0">
                {featuredDish.matchPct}% Match
              </span>
            </div>
          </button>

          {/* Floating Ingredient Chips */}
          <div className="hidden sm:flex absolute -top-3 -left-3 px-3.5 py-1.5 rounded-full bg-surface text-on-surface font-label-sm text-label-sm glow-plum animate-float pointer-events-none">
            🌿 Fresh Mint &amp; Kesar
          </div>
          <div className="hidden sm:flex absolute top-8 -right-3 px-3.5 py-1.5 rounded-full spice-gradient text-on-secondary-fixed font-label-sm text-label-sm glow-orange animate-float-delayed pointer-events-none">
            🔥 {featuredDish.time} mins • {formatCompactPrice(featuredDish.price, economyMode)}
          </div>
        </div>
      </div>

      {/* Dish-Name Marquee */}
      <div className="relative z-10 mt-8 pt-4 border-t border-inverse-surface overflow-hidden">
        <div className="animate-marquee gap-6 font-label-md text-label-md text-inverse-on-surface/70">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-6 shrink-0">
              <span>{item}</span>
              <span aria-hidden="true">•</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
