import { type FormEvent, useState } from 'react';
import { MOOD_CONFIGS } from '../data/kitchenData';
import type { Mood } from '../types/kitchen';
import { type EconomyMode, toChaiCount, toSamosaCount } from '../utils/economy';

interface FridgeFinderSectionProps {
  allIngredients: string[];
  selectedIngredients: string[];
  budget: number;
  economyMode: EconomyMode;
  time: number;
  vegOnly: boolean;
  mood: Mood;
  onToggleIngredient: (ing: string) => void;
  onAddIngredient: (ing: string) => void;
  onBudgetChange: (budget: number) => void;
  onTimeChange: (time: number) => void;
  onVegToggle: () => void;
  onMoodChange: (mood: Mood) => void;
  onSurpriseMe: () => void;
  onLeftoverChallenge: () => void;
  onShowDishes: () => void;
}

export function FridgeFinderSection({
  allIngredients,
  selectedIngredients,
  budget,
  economyMode,
  time,
  vegOnly,
  mood,
  onToggleIngredient,
  onAddIngredient,
  onBudgetChange,
  onTimeChange,
  onVegToggle,
  onMoodChange,
  onSurpriseMe,
  onLeftoverChallenge,
  onShowDishes,
}: FridgeFinderSectionProps) {
  const [customIng, setCustomIng] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const val = customIng.trim();
    if (!val) return;
    onAddIngredient(val);
    setCustomIng('');
  };

  const budgetTag = budget <= 100 ? 'Hostel' : budget >= 300 ? 'Daawat' : 'Comfort';
  const budgetLabel =
    economyMode === 'chai-samosa'
      ? `🥟 ${toSamosaCount(budget)} • ☕ ${toChaiCount(budget)} • ${budgetTag}`
      : `₹${budget} • ${budgetTag}`;

  return (
    <section className="rounded-[26px] bg-surface-container-lowest p-6 md:p-8 glow-plum space-y-6" id="finder">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm mb-2">
            Fridge Finder
          </span>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface">
            What&apos;s in your fridge today?
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Select ingredients, set your budget &amp; mood — we&apos;ll handle the magic.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSurpriseMe}
            className="sfx-btn inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-primary-fixed active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-primary text-[18px]">casino</span>
            <span>Surprise Me</span>
          </button>
          <button
            type="button"
            onClick={onLeftoverChallenge}
            className="sfx-btn inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-secondary-fixed active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-secondary text-[18px]">eco</span>
            <span>Leftover Challenge</span>
          </button>
        </div>
      </div>

      {/* Ingredient Chips */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {allIngredients.map((ing) => {
            const active = selectedIngredients.includes(ing);
            return (
              <button
                key={ing}
                type="button"
                onClick={() => onToggleIngredient(ing)}
                className={`sfx-btn px-4 py-2 min-h-[44px] rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                  active
                    ? 'spice-gradient text-on-secondary-fixed glow-orange'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
                }`}
              >
                {ing}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2 max-w-md pt-1">
          <input
            type="text"
            value={customIng}
            onChange={(e) => setCustomIng(e.target.value)}
            placeholder="Add custom ingredient (e.g., Bhindi, Cheese)..."
            className="flex-1 px-4 py-2.5 min-h-[44px] rounded-full bg-surface-container text-on-surface placeholder:text-on-surface-variant/60 border-none focus:ring-2 focus:ring-primary-container focus:outline-none font-body-md text-body-md"
          />
          <button
            type="submit"
            className="sfx-btn px-5 py-2.5 min-h-[44px] rounded-full bg-on-surface text-inverse-on-surface font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          >
            Add
          </button>
        </form>
      </div>

      {/* Controls Grid: Budget, Time, Veg-Only */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        {/* Budget Slider */}
        <div className="p-4 rounded-[20px] bg-surface-container-low space-y-2">
          <div className="flex justify-between items-center gap-2">
            <span className="font-label-md text-label-md text-on-surface">Budget</span>
            <span className="px-3 py-0.5 rounded-full spice-gradient text-on-secondary-fixed font-label-sm text-label-sm tabular-nums">
              {budgetLabel}
            </span>
          </div>
          <input
            type="range"
            min={50}
            max={400}
            step={25}
            value={budget}
            onChange={(e) => onBudgetChange(Number(e.target.value))}
            aria-label="Cooking budget"
            className="w-full accent-primary-container cursor-pointer"
          />
          <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
            <span>{economyMode === 'chai-samosa' ? '3 ☕ Hostel' : '₹50 Hostel'}</span>
            <span>{economyMode === 'chai-samosa' ? '20 🥟 Daawat' : '₹400 Daawat'}</span>
          </div>
        </div>

        {/* Time Buttons */}
        <div className="p-4 rounded-[20px] bg-surface-container-low space-y-2">
          <span className="font-label-md text-label-md text-on-surface block">Time Available</span>
          <div className="flex flex-wrap gap-2">
            {[
              { value: 15, label: '15m' },
              { value: 30, label: '30m' },
              { value: 45, label: '45m+' },
            ].map((opt) => {
              const active = time === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onTimeChange(opt.value)}
                  className={`sfx-btn px-3.5 py-2 min-h-[44px] rounded-full font-label-sm text-label-sm transition-all cursor-pointer ${
                    active
                      ? 'spice-gradient text-on-secondary-fixed glow-orange'
                      : 'bg-surface-container-highest text-on-surface hover:bg-primary-fixed'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Veg-Only Switch */}
        <div className="p-4 rounded-[20px] bg-surface-container-low flex items-center justify-between gap-3">
          <div>
            <span className="font-label-md text-label-md text-on-surface block">Pure Veg Only</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">Shudh desi vegetarian</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={vegOnly}
            aria-label="Toggle Pure Veg Only"
            onClick={onVegToggle}
            className={`sfx-btn w-14 h-8 rounded-full p-1 transition-all flex items-center cursor-pointer shrink-0 ${
              vegOnly ? 'spice-gradient justify-end' : 'bg-surface-container-highest justify-start'
            }`}
          >
            <span className="w-6 h-6 rounded-full bg-surface-container-lowest shadow-sm" />
          </button>
        </div>
      </div>

      {/* 4 Mood Cards */}
      <div className="space-y-3">
        <span className="font-label-md text-label-md text-on-surface block">
          Pick your cooking mood (re-ranks dishes &amp; music!)
        </span>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {MOOD_CONFIGS.map((m) => {
            const active = mood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onMoodChange(m.id)}
                className={`sfx-btn relative p-4 rounded-[20px] text-left transition-all cursor-pointer ${
                  active
                    ? 'spice-gradient text-on-secondary-fixed glow-orange'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {active && (
                  <span className="absolute top-3 right-3 material-symbols-outlined text-[20px]">check_circle</span>
                )}
                <span className="text-2xl block mb-1" aria-hidden="true">
                  {m.emoji}
                </span>
                <span className="font-headline-sm text-headline-sm block">{m.id}</span>
                <span
                  className={`font-body-sm text-body-sm ${active ? 'opacity-85' : 'text-on-surface-variant'}`}
                >
                  {m.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={onShowDishes}
          className="sfx-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg glow-orange glow-orange-hover active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined">restaurant_menu</span>
          <span>Show my dish</span>
        </button>
      </div>
    </section>
  );
}
