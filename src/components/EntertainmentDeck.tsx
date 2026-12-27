import { useState } from 'react';
import { ENTERTAINMENT_DATA } from '../data/kitchenData';
import type { EntertainmentItem, Mood } from '../types/kitchen';

interface EntertainmentDeckProps {
  mood: Mood;
}

export function EntertainmentDeck({ mood }: EntertainmentDeckProps) {
  const items = ENTERTAINMENT_DATA[mood] || ENTERTAINMENT_DATA.Funny;
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  const handleCardClick = (item: EntertainmentItem) => {
    setSelectedTitle((prev) => (prev === item.title ? null : item.title));
  };

  return (
    <section className="rounded-[26px] bg-surface-container-low p-6 md:p-8 space-y-4" id="entertainment">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm mb-1">
            While Food Cooks
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface">Mood Entertainment Deck</h2>
        </div>
        <span className="px-3.5 py-1 rounded-full spice-gradient text-on-secondary-fixed font-label-sm text-label-sm">
          {mood} Mode
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {items.map((item) => {
          const expanded = selectedTitle === item.title;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => handleCardClick(item)}
              className="sfx-btn text-left p-4 rounded-[20px] bg-surface-container-lowest glow-plum space-y-1.5 hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm">
                    {item.type}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{item.duration}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface pt-1">{item.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{item.desc}</p>
              </div>
              {expanded && (
                <p className="pt-2 mt-2 border-t border-surface-container-highest font-body-sm text-body-sm text-primary">
                  Chef tip: {item.tip}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
