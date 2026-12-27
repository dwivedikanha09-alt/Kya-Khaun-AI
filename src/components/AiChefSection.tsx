import { type FormEvent, useEffect, useRef, useState } from 'react';
import type { ChatMessage, ChefPickInsight, Mood, ScoredRecipe } from '../types/kitchen';

interface AiChefSectionProps {
  topDish: ScoredRecipe | null;
  selectedIngredients: string[];
  budget: number;
  time: number;
  vegOnly: boolean;
  mood: Mood;
}

const QUICK_PROMPTS = ['No cream for Paneer?', 'Leftover rice ideas?', 'Crispy dosa hack?'];

export function AiChefSection({
  topDish,
  selectedIngredients,
  budget,
  time,
  vegOnly,
  mood,
}: AiChefSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaste! 🙏 Ask me anything — "No cream for Paneer?", "Leftover rice ideas?", or "How to make crispy dosa?"',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const [insightOverride, setInsightOverride] = useState<Record<string, ChefPickInsight>>({});
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  const scrollBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollBoxRef.current) {
      scrollBoxRef.current.scrollTop = scrollBoxRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const dishKey = topDish ? `${topDish.id}-${mood}` : 'none';
  const activeInsight: ChefPickInsight = (topDish && insightOverride[dishKey]) || {
    why: topDish?.chefWhy ?? 'Add a few fridge ingredients below and I will pick the tastiest match.',
    twist: topDish?.chefTwist ?? 'Finish with a pinch of roasted kasuri methi + 1 tsp ghee right off the flame!',
    wait: topDish?.chefWait ?? '20 mins cooking time — perfect for 1 episode or a quick Tadka Groove jam.',
  };

  const refreshInsight = async () => {
    if (!topDish || loadingInsight) return;
    setLoadingInsight(true);
    setInsightError(null);
    try {
      const res = await fetch('/api/chef/pick-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dishTitle: topDish.title,
          ingredients: selectedIngredients,
          budget,
          time,
          mood,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInsightError(data?.error || 'Could not refresh chef note right now.');
        return;
      }
      setInsightOverride((prev) => ({
        ...prev,
        [dishKey]: { why: data.why, twist: data.twist, wait: data.wait },
      }));
    } catch {
      setInsightError('Network error while contacting Chef Tadka.');
    } finally {
      setLoadingInsight(false);
    }
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chef/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(0, -1),
          context: {
            ingredients: selectedIngredients,
            budget,
            time,
            vegOnly,
            mood,
            topDish: topDish?.title,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text: data?.error || 'Chef Tadka could not answer right now. Please try again.',
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Connection hiccup! Please make sure the app server is running and try again.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <section
      className="rounded-[26px] bg-on-surface text-inverse-on-surface p-6 md:p-8 glow-plum grid grid-cols-1 lg:grid-cols-12 gap-6"
      id="ai-chef"
    >
      {/* AI Chef's Pick Left */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-inverse-surface text-secondary-container font-label-sm text-label-sm">
            <span className="material-symbols-outlined text-[16px]">psychology</span>
            <span>AI Chef&apos;s Pick</span>
          </div>
          {topDish && (
            <button
              type="button"
              onClick={refreshInsight}
              disabled={loadingInsight}
              className="sfx-btn inline-flex items-center gap-1 px-3 py-1 rounded-full bg-inverse-surface/80 hover:bg-inverse-surface text-inverse-on-surface/90 font-label-sm text-label-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[15px] ${loadingInsight ? 'animate-spin' : ''}`}>
                refresh
              </span>
              <span>{loadingInsight ? 'Thinking…' : 'Fresh tip'}</span>
            </button>
          )}
        </div>

        <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg">
          {topDish ? topDish.title : 'Pick Your Ingredients'}
        </h2>

        {insightError && (
          <p className="text-body-sm font-body-sm text-tertiary-fixed-dim bg-inverse-surface/80 px-3 py-2 rounded-[14px]">
            {insightError}
          </p>
        )}

        <div className="space-y-3 text-inverse-on-surface/85 font-body-md text-body-md">
          <div className="p-3.5 rounded-[18px] bg-inverse-surface/70">
            <span className="font-label-sm text-label-sm text-secondary-container block">Why this?</span>
            <p>{activeInsight.why}</p>
          </div>
          <div className="p-3.5 rounded-[18px] bg-inverse-surface/70">
            <span className="font-label-sm text-label-sm text-primary-container block">Chef&apos;s Twist</span>
            <p>{activeInsight.twist}</p>
          </div>
          <div className="p-3.5 rounded-[18px] bg-inverse-surface/70">
            <span className="font-label-sm text-label-sm text-secondary-fixed block">While you wait</span>
            <p>{activeInsight.wait}</p>
          </div>
        </div>
      </div>

      {/* Chat with Chef Tadka Right */}
      <div className="lg:col-span-7 flex flex-col rounded-[22px] bg-inverse-surface/60 p-4 md:p-5 h-[400px]">
        <div className="flex items-center justify-between pb-3 border-b border-inverse-surface gap-2">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-secondary-container shrink-0" />
            <span className="font-label-lg text-label-lg">Chat with Chef Tadka</span>
          </div>
          <span className="font-label-sm text-label-sm text-inverse-on-surface/60 hidden sm:inline">
            Substitutions • Leftovers • Tips
          </span>
        </div>

        <div ref={scrollBoxRef} className="chat-scroll flex-1 overflow-y-auto py-3 space-y-3 pr-1">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div
                  key={msg.id}
                  className="p-3 rounded-[16px] spice-gradient text-on-secondary-fixed font-body-sm text-body-sm max-w-[85%] ml-auto whitespace-pre-wrap"
                >
                  {msg.text}
                </div>
              );
            }
            if (msg.role === 'error') {
              return (
                <div
                  key={msg.id}
                  className="p-3 rounded-[16px] bg-error-container/20 border border-tertiary-fixed-dim/40 text-tertiary-fixed font-body-sm text-body-sm max-w-[90%]"
                >
                  {msg.text}
                </div>
              );
            }
            return (
              <div
                key={msg.id}
                className="p-3 rounded-[16px] bg-inverse-surface text-inverse-on-surface font-body-sm text-body-sm max-w-[85%] whitespace-pre-wrap"
              >
                {msg.text}
              </div>
            );
          })}

          {sending && (
            <div className="p-3 rounded-[16px] bg-inverse-surface/90 text-inverse-on-surface/75 font-body-sm text-body-sm max-w-[65%] inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-secondary-container animate-spin">
                progress_activity
              </span>
              <span>Chef Tadka is stirring up a tip…</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pb-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={sending}
              onClick={() => sendMessage(q)}
              className="sfx-btn px-3 py-1 rounded-full bg-on-surface/70 hover:bg-on-surface text-inverse-on-surface/85 font-label-sm text-label-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form className="flex gap-2 pt-1" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Chef Tadka..."
            disabled={sending}
            className="flex-1 px-4 py-2.5 min-h-[44px] rounded-full bg-on-surface text-inverse-on-surface placeholder:text-inverse-on-surface/50 border-none focus:ring-2 focus:ring-primary-container focus:outline-none font-body-md text-body-md"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="sfx-btn px-5 py-2.5 min-h-[44px] rounded-full spice-gradient text-on-secondary-fixed font-label-md text-label-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </section>
  );
}
