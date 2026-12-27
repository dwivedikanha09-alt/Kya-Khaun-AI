import { type FormEvent, useState } from 'react';
import { SWAP_OPTIONS } from '../data/kitchenData';
import type { DiaryEntry, GroceryItem } from '../types/kitchen';
import { type EconomyMode, toSamosaCount } from '../utils/economy';

interface KitchenDiarySectionProps {
  cookedCount: number;
  favouritesCount: number;
  savedTotal: number;
  economyMode: EconomyMode;
  attendancePct: number;
  history: DiaryEntry[];
  groceryList: GroceryItem[];
  onToggleGrocery: (id: string) => void;
  onAddGrocery: (label: string) => void;
  onRemoveGrocery: (id: string) => void;
  onOpenRecipe: (recipeId: string) => void;
}

export function KitchenDiarySection({
  cookedCount,
  favouritesCount,
  savedTotal,
  economyMode,
  attendancePct,
  history,
  groceryList,
  onToggleGrocery,
  onAddGrocery,
  onRemoveGrocery,
  onOpenRecipe,
}: KitchenDiarySectionProps) {
  const [swapValue, setSwapValue] = useState(SWAP_OPTIONS[0].value);
  const [newItem, setNewItem] = useState('');

  const activeSwap = SWAP_OPTIONS.find((s) => s.value === swapValue) || SWAP_OPTIONS[0];

  const handleAddItem = (e: FormEvent) => {
    e.preventDefault();
    const val = newItem.trim();
    if (!val) return;
    onAddGrocery(val);
    setNewItem('');
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="diary">
      {/* Diary Stats */}
      <div className="lg:col-span-7 rounded-[26px] bg-surface-container-lowest p-6 md:p-8 glow-plum space-y-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-headline-md text-headline-md text-on-surface">Kitchen Diary</h2>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Attendance Safety: {attendancePct}% {attendancePct >= 75 ? '(Bach Gaye!)' : '(Danger!)'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-[20px] bg-surface-container-low text-center">
            <span className="font-headline-lg text-headline-lg text-primary block tabular-nums">{cookedCount}</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Cooked</span>
          </div>
          <div className="p-4 rounded-[20px] bg-surface-container-low text-center">
            <span className="font-headline-lg text-headline-lg text-secondary block tabular-nums">
              {favouritesCount}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Favourites</span>
          </div>
          <div className="p-4 rounded-[20px] bg-surface-container-low text-center">
            <span className="font-headline-lg text-headline-lg text-tertiary block tabular-nums">
              {economyMode === 'chai-samosa' ? `🥟${toSamosaCount(savedTotal)}` : `₹${savedTotal}`}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {economyMode === 'chai-samosa' ? 'Samosas Saved' : 'Saved vs Order'}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-label-lg text-label-lg text-on-surface">Recent History</h3>
          <ul className="space-y-2 font-body-md text-body-md text-on-surface-variant">
            {history.slice(0, 5).map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => onOpenRecipe(entry.recipeId)}
                  className="sfx-btn w-full flex justify-between items-center p-3 rounded-[16px] bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer text-left"
                >
                  <span className="text-on-surface">
                    {entry.emoji} {entry.title}
                  </span>
                  <span className="font-label-sm text-label-sm text-primary tabular-nums">★ {entry.rating}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Smart Grocery List & Substitution Finder */}
      <div className="lg:col-span-5 rounded-[26px] bg-surface-container-lowest p-6 md:p-8 glow-plum space-y-5">
        <h2 className="font-headline-md text-headline-md text-on-surface">Smart Grocery &amp; Swaps</h2>

        <div className="space-y-2">
          <span className="font-label-sm text-label-sm text-on-surface-variant block">
            Missing Ingredients Checklist
          </span>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {groceryList.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-[14px] bg-surface-container-low"
              >
                <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleGrocery(item.id)}
                    className="rounded text-primary-container focus:ring-primary-container accent-primary-container cursor-pointer shrink-0"
                  />
                  <span
                    className={`font-body-md text-body-md truncate ${
                      item.checked ? 'line-through text-on-surface-variant/60' : 'text-on-surface'
                    }`}
                  >
                    {item.label}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => onRemoveGrocery(item.id)}
                  aria-label={`Remove ${item.label}`}
                  className="text-on-surface-variant/60 hover:text-error p-1 rounded-full cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddItem} className="flex gap-2 pt-1">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add item to list..."
              className="flex-1 px-3.5 py-2 min-h-[40px] rounded-full bg-surface-container text-on-surface placeholder:text-on-surface-variant/60 border-none focus:ring-2 focus:ring-primary-container focus:outline-none font-body-sm text-body-sm"
            />
            <button
              type="submit"
              className="sfx-btn px-4 py-2 min-h-[40px] rounded-full bg-on-surface text-inverse-on-surface font-label-sm text-label-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
            >
              Add
            </button>
          </form>
        </div>

        <div className="p-4 rounded-[20px] bg-surface-container space-y-2">
          <label htmlFor="swap-select" className="font-label-md text-label-md text-on-surface block">
            Quick Swap Finder
          </label>
          <select
            id="swap-select"
            value={swapValue}
            onChange={(e) => setSwapValue(e.target.value)}
            className="w-full rounded-full bg-surface-container-lowest border-none px-4 py-2.5 font-body-sm text-body-sm text-on-surface focus:ring-2 focus:ring-primary-container focus:outline-none cursor-pointer"
          >
            {SWAP_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="font-body-sm text-body-sm text-on-surface-variant pt-1">{activeSwap.tip}</p>
        </div>
      </div>
    </section>
  );
}
