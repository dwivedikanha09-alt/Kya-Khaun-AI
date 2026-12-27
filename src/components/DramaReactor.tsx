export type DramaKind = 'ROAST' | 'PANIC' | 'CRY' | 'HYPE' | 'SHAME';

export interface DramaEvent {
  id: number;
  kind: DramaKind;
  emoji: string;
  line: string;
  intensity: number; // 1 to 100
}

interface DramaReactorProps {
  event: DramaEvent | null;
  onTriggerRandom: () => void;
  onDismiss: () => void;
}

const KIND_STYLES: Record<DramaKind, string> = {
  ROAST: 'bg-primary-container text-on-secondary-fixed',
  PANIC: 'bg-tertiary text-on-tertiary',
  CRY: 'bg-inverse-surface text-secondary-fixed',
  HYPE: 'bg-secondary-container text-on-secondary-fixed',
  SHAME: 'bg-error text-on-error',
};

export function DramaReactor({ event, onTriggerRandom, onDismiss }: DramaReactorProps) {
  if (!event) {
    return (
      <button
        type="button"
        onClick={onTriggerRandom}
        className="sfx-btn fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-on-surface text-inverse-on-surface font-label-md text-label-md glow-plum border border-secondary-container/30 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        aria-label="Trigger dramatic chef reaction"
      >
        <span className="text-lg" aria-hidden="true">
          🎭
        </span>
        <span className="hidden sm:inline">Drama Mode On</span>
      </button>
    );
  }

  return (
    <div
      key={event.id}
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 w-[min(340px,calc(100vw-160px))] sm:w-[340px] rounded-[22px] bg-on-surface text-inverse-on-surface p-3.5 glow-plum border border-secondary-container/40 animate-drama-pop"
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onTriggerRandom}
          title="Click for another dramatic reaction!"
          className="text-3xl leading-none shrink-0 hover:scale-110 active:scale-90 transition-transform cursor-pointer pt-0.5"
        >
          {event.emoji}
        </button>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className={`px-2 py-0.5 rounded-full font-label-sm text-[11px] font-bold ${KIND_STYLES[event.kind]}`}>
              {event.kind}
            </span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss reaction"
              className="text-inverse-on-surface/60 hover:text-inverse-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
          <p className="font-body-sm text-body-sm text-inverse-on-surface leading-snug">{event.line}</p>
          {/* Mini Drama Meter */}
          <div className="pt-1 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-inverse-surface overflow-hidden">
              <div
                className="h-full spice-gradient transition-all duration-300"
                style={{ width: `${event.intensity}%` }}
              />
            </div>
            <span className="font-label-sm text-[10px] text-secondary-container tabular-nums shrink-0">
              {event.intensity}% Drama
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
