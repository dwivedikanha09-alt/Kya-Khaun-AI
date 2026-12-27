import { RECIPES, SHOWCASE_RECIPE_IDS } from '../data/kitchenData';
import { DishImage } from './DishImage';

interface RasoiShowcaseProps {
  onStartCooking: (recipeId: string) => void;
}

export function RasoiShowcase({ onStartCooking }: RasoiShowcaseProps) {
  const showcaseRecipes = SHOWCASE_RECIPE_IDS.map((id) => RECIPES.find((r) => r.id === id)).filter(
    (r): r is NonNullable<typeof r> => Boolean(r),
  );

  return (
    <section className="space-y-4">
      <h2 className="font-headline-md text-headline-md text-on-surface">Rasoi Showcase &amp; Chef Notes</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {showcaseRecipes.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onStartCooking(r.id)}
            className="sfx-btn text-left rounded-[24px] overflow-hidden bg-surface-container-lowest glow-plum group cursor-pointer hover:-translate-y-0.5 transition-transform"
          >
            <div className="overflow-hidden">
              <DishImage
                src={r.img}
                alt={r.title}
                fallbackEmoji={r.emoji}
                className="w-full h-44 object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <p className="font-headline-sm text-headline-sm text-on-surface">{r.title}</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">{r.showcaseNote}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
