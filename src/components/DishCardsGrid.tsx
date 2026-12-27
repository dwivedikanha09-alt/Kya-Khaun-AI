import type { Mood, ScoredRecipe } from '../types/kitchen';
import { type EconomyMode, formatPrice, toSamosaCount } from '../utils/economy';
import { DishImage } from './DishImage';

interface DishCardsGridProps {
  dishes: ScoredRecipe[];
  budget: number;
  economyMode: EconomyMode;
  time: number;
  mood: Mood;
  favourites: string[];
  onToggleFavourite: (id: string) => void;
  onAddMissingToGrocery: (items: string[]) => void;
  onStartCooking: (recipeId: string) => void;
}

export function DishCardsGrid({
  dishes,
  budget,
  economyMode,
  time,
  mood,
  favourites,
  onToggleFavourite,
  onAddMissingToGrocery,
  onStartCooking,
}: DishCardsGridProps) {
  const budgetText = economyMode === 'chai-samosa' ? `${toSamosaCount(budget)} Samosas` : `₹${budget}`;
  return (
    <section className="space-y-5" id="dishes">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm mb-1">
            Top {dishes.length} Personalized
          </span>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface">
            Dishes tailored for you
          </h2>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Ranked by your fridge, {budgetText} budget, {time}m &amp; {mood} mood
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {dishes.map((r) => {
          const isFav = favourites.includes(r.id);
          const isMoodPick = r.moods.includes(mood);

          return (
            <div
              key={r.id}
              className="rounded-[24px] bg-surface-container-lowest p-4 glow-plum flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="relative rounded-[18px] overflow-hidden mb-3">
                  <DishImage src={r.img} alt={r.title} fallbackEmoji={r.emoji} className="w-full h-44 object-cover" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full spice-gradient text-on-secondary-fixed font-label-sm text-label-sm tabular-nums">
                    {r.matchPct}% Match
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFavourite(r.id)}
                    aria-label={isFav ? `Remove ${r.title} from favourites` : `Save ${r.title} to favourites`}
                    className="sfx-btn absolute top-3 right-3 w-9 h-9 rounded-full bg-on-surface/75 text-inverse-on-surface flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] ${isFav ? 'material-symbols-filled text-primary-container' : ''}`}
                    >
                      {isFav ? 'favorite' : 'favorite_border'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center flex-wrap gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm">
                    {r.veg ? '🟢 Veg' : '🔴 Non-Veg'}
                  </span>
                  {isMoodPick && (
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm">
                      {mood} Pick
                    </span>
                  )}
                </div>

                <h3 className="font-headline-sm text-headline-sm text-on-surface">{r.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 tabular-nums">
                  {formatPrice(r.price, economyMode)} • {r.time} mins • {r.difficulty} • {r.calories} • {r.protein}{' '}
                  protein
                </p>

                <div className="mt-1 flex items-start justify-between gap-2">
                  <p className="font-body-sm text-body-sm text-primary">
                    {r.missing.length ? `Missing: ${r.missing.join(', ')}` : 'All ingredients ready!'}
                  </p>
                  {r.missing.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onAddMissingToGrocery(r.missing)}
                      title="Add missing items to Smart Grocery list"
                      className="sfx-btn shrink-0 text-primary hover:underline font-label-sm text-label-sm cursor-pointer"
                    >
                      + List
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartCooking(r.id)}
                className="sfx-btn w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-lg text-label-lg glow-orange-hover active:scale-95 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">play_circle</span>
                <span>Start cooking</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
