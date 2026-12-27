import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AiChefSection } from './components/AiChefSection';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ChaosLabSection } from './components/ChaosLabSection';
import { CookingModeView } from './components/CookingModeView';
import { DishCardsGrid } from './components/DishCardsGrid';
import { EntertainmentDeck } from './components/EntertainmentDeck';
import { Footer } from './components/Footer';
import { FridgeFinderSection } from './components/FridgeFinderSection';
import { HeroSection } from './components/HeroSection';
import { KitchenDiarySection } from './components/KitchenDiarySection';
import { MummyJokeStrip } from './components/MummyJokeStrip';
import { Navbar } from './components/Navbar';
import { RasoiShowcase } from './components/RasoiShowcase';
import { SpiceCursor } from './components/SpiceCursor';
import {
  BASE_INGREDIENTS,
  DEFAULT_SELECTED_INGREDIENTS,
  INITIAL_DIARY_HISTORY,
  INITIAL_GROCERY_LIST,
  RECIPES,
} from './data/kitchenData';
import type { DiaryEntry, GroceryItem, Mood, Recipe, ScoredRecipe } from './types/kitchen';
import { playChaosSiren, playClickSound, playDramaticSfx } from './utils/audio';
import type { EconomyMode } from './utils/economy';

interface EmojiBurstItem {
  id: string;
  emoji: string;
  leftPct: number;
  bottomPx: number;
}

const STORAGE_KEY = 'kya_khaun_ai_state_v1';

interface PersistedState {
  favourites: string[];
  cookedCount: number;
  savedTotal: number;
  history: DiaryEntry[];
  groceryList: GroceryItem[];
  customIngredients: string[];
  soundEnabled: boolean;
  economyMode: EconomyMode;
  chaiBalance: number;
  samosaBalance: number;
  attendancePct: number;
}

function loadPersistedState(): PersistedState {
  const defaults: PersistedState = {
    favourites: ['biryani', 'paneer'],
    cookedCount: 3,
    savedTotal: 420,
    history: INITIAL_DIARY_HISTORY,
    groceryList: INITIAL_GROCERY_LIST,
    customIngredients: [],
    soundEnabled: true,
    economyMode: 'chai-samosa',
    chaiBalance: 12,
    samosaBalance: 6,
    attendancePct: 76,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      favourites: Array.isArray(parsed.favourites) ? parsed.favourites : defaults.favourites,
      cookedCount: typeof parsed.cookedCount === 'number' ? parsed.cookedCount : defaults.cookedCount,
      savedTotal: typeof parsed.savedTotal === 'number' ? parsed.savedTotal : defaults.savedTotal,
      history: Array.isArray(parsed.history) ? parsed.history : defaults.history,
      groceryList: Array.isArray(parsed.groceryList) ? parsed.groceryList : defaults.groceryList,
      customIngredients: Array.isArray(parsed.customIngredients) ? parsed.customIngredients : defaults.customIngredients,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
      economyMode: parsed.economyMode === 'inr' || parsed.economyMode === 'chai-samosa'
        ? parsed.economyMode
        : defaults.economyMode,
      chaiBalance: typeof parsed.chaiBalance === 'number' ? parsed.chaiBalance : defaults.chaiBalance,
      samosaBalance: typeof parsed.samosaBalance === 'number' ? parsed.samosaBalance : defaults.samosaBalance,
      attendancePct: typeof parsed.attendancePct === 'number' ? parsed.attendancePct : defaults.attendancePct,
    };
  } catch {
    return defaults;
  }
}

function getRecipeIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (hash.startsWith('#/cooking/')) {
    return hash.replace('#/cooking/', '') || null;
  }
  return null;
}

export default function App() {
  const initialPersisted = useMemo(() => loadPersistedState(), []);

  const [customIngredients, setCustomIngredients] = useState<string[]>(initialPersisted.customIngredients);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(DEFAULT_SELECTED_INGREDIENTS);
  const [budget, setBudget] = useState(150);
  const [time, setTime] = useState(30);
  const [vegOnly, setVegOnly] = useState(true);
  const [mood, setMood] = useState<Mood>('Funny');

  const [favourites, setFavourites] = useState<string[]>(initialPersisted.favourites);
  const [cookedCount, setCookedCount] = useState<number>(initialPersisted.cookedCount);
  const [savedTotal, setSavedTotal] = useState<number>(initialPersisted.savedTotal);
  const [history, setHistory] = useState<DiaryEntry[]>(initialPersisted.history);
  const [groceryList, setGroceryList] = useState<GroceryItem[]>(initialPersisted.groceryList);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialPersisted.soundEnabled);
  const [economyMode, setEconomyMode] = useState<EconomyMode>(initialPersisted.economyMode);
  const [chaiBalance, setChaiBalance] = useState<number>(initialPersisted.chaiBalance);
  const [samosaBalance, setSamosaBalance] = useState<number>(initialPersisted.samosaBalance);
  const [attendancePct, setAttendancePct] = useState<number>(initialPersisted.attendancePct);

  const [chaosLevel, setChaosLevel] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [emojiBursts, setEmojiBursts] = useState<EmojiBurstItem[]>([]);

  const [scrollPct, setScrollPct] = useState(0);
  const [cookingRecipeId, setCookingRecipeId] = useState<string | null>(() => getRecipeIdFromHash());
  const [toast, setToast] = useState<string | null>(null);

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  // Persist user diary, favourites, grocery list, wallet, economy mode, and sound preference
  useEffect(() => {
    try {
      const payload: PersistedState = {
        favourites,
        cookedCount,
        savedTotal,
        history,
        groceryList,
        customIngredients,
        soundEnabled,
        economyMode,
        chaiBalance,
        samosaBalance,
        attendancePct,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [
    favourites,
    cookedCount,
    savedTotal,
    history,
    groceryList,
    customIngredients,
    soundEnabled,
    economyMode,
    chaiBalance,
    samosaBalance,
    attendancePct,
  ]);

  // Global click sound effect on .sfx-btn elements
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.sfx-btn')) {
        playClickSound(soundRef.current);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  // Scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [cookingRecipeId]);

  // Hash router (#/cooking/:recipeId)
  useEffect(() => {
    const onHashChange = () => {
      const id = getRecipeIdFromHash();
      setCookingRecipeId(id);
      if (id) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const spawnEmojiBurst = useCallback((emojis: string[]) => {
    const now = Date.now();
    const items: EmojiBurstItem[] = Array.from({ length: 10 }, (_, idx) => ({
      id: `${now}-${idx}`,
      emoji: emojis[idx % emojis.length],
      leftPct: 12 + Math.random() * 76,
      bottomPx: 80 + Math.random() * 140,
    }));
    setEmojiBursts((prev) => [...prev, ...items]);
    window.setTimeout(() => {
      setEmojiBursts((prev) => prev.filter((item) => !items.some((n) => n.id === item.id)));
    }, 1400);
  }, []);

  const triggerShake = useCallback(() => {
    setShaking(true);
    window.setTimeout(() => setShaking(false), 480);
  }, []);

  const handlePressDoNotPress = useCallback(() => {
    setChaosLevel((prev) => {
      const next = Math.min(3, prev + 1);
      if (next === 1) showToast('😱 ARE YAAR! Bola tha mat dabao! Tadka jalne laga!');
      else if (next === 2) showToast('🚨 MP Nagar siren ON! Signal pe fas gaye kya?');
      else showToast('🔥 FULL BHOPAL CHAOS! Bribe 1 Samosa to calm down!');
      return next;
    });
    setAttendancePct((prev) => Math.max(68, prev - 1));
    playChaosSiren(soundRef.current);
    triggerShake();
    spawnEmojiBurst(['🚨', '🔥', '🥟', '☕', '🌶️', '🛵']);
  }, [showToast, spawnEmojiBurst, triggerShake]);

  const handleCalmDown = useCallback(() => {
    if (samosaBalance > 0) {
      setSamosaBalance((prev) => prev - 1);
      showToast('🥟 1 Samosa bribe accepted! Kitchen is peaceful again.');
    } else {
      showToast('Udaar pe shaant kar diya — jaldi kuch cook karo!');
    }
    setChaosLevel(0);
    setAttendancePct((prev) => Math.min(92, prev + 2));
  }, [samosaBalance, showToast]);

  const handleReverseCancel = useCallback(() => {
    setChaosLevel((prev) => Math.min(3, prev + 1));
    setChaiBalance((prev) => prev + 1);
    playDramaticSfx(soundRef.current);
    triggerShake();
    spawnEmojiBurst(['☕', '🙃', '🚨']);
    showToast('🙃 Reverse logic! "Cancel" added +1 Chaos AND +1 free Chai!');
  }, [showToast, spawnEmojiBurst, triggerShake]);

  const handleRefuseLogout = useCallback(() => {
    playDramaticSfx(soundRef.current);
    triggerShake();
    showToast('🙅 Log Out denied! Bina khaye kahan ja rahe ho? Mummy ne dekh liya!');
  }, [showToast, triggerShake]);

  const handleClaimBribeBonus = useCallback(() => {
    setSamosaBalance((prev) => prev + 2);
    setChaiBalance((prev) => prev + 1);
    setAttendancePct((prev) => Math.min(95, prev + 1));
    spawnEmojiBurst(['🥟', '☕', '🎉']);
  }, [spawnEmojiBurst]);

  const handleVegToggle = useCallback(() => {
    setVegOnly((prev) => {
      const next = !prev;
      if (!next) {
        playDramaticSfx(soundRef.current);
        showToast('😱 SHARM KARO! Sharma ji ki mummy ko pata chal gaya (Non-Veg unlocked)!');
      } else {
        showToast('😇 Sanskari Pure Veg mode restored!');
      }
      return next;
    });
  }, [showToast]);

  const allIngredients = useMemo(
    () => [...BASE_INGREDIENTS, ...customIngredients.filter((c) => !BASE_INGREDIENTS.includes(c))],
    [customIngredients],
  );

  const scoredDishes: ScoredRecipe[] = useMemo(() => {
    return RECIPES.filter((r) => !vegOnly || r.veg)
      .map((r) => {
        const matches = r.ingredients.filter((i) => selectedIngredients.includes(i)).length;
        const moodBoost = r.moods.includes(mood) ? 18 : 5;
        const budgetBonus = r.price <= budget ? 6 : -6;
        const timeBonus = r.time <= time ? 5 : -4;
        const rawPct = Math.round((matches / r.ingredients.length) * 80 + moodBoost + budgetBonus + timeBonus);
        const matchPct = Math.min(99, Math.max(25, rawPct));
        const missing = r.ingredients.filter((i) => !selectedIngredients.includes(i));
        return { ...r, matchPct, missing };
      })
      .sort((a, b) => b.matchPct - a.matchPct)
      .slice(0, 5);
  }, [selectedIngredients, vegOnly, mood, budget, time]);

  const featuredHeroDish: ScoredRecipe = useMemo(() => {
    const biryani = scoredDishes.find((d) => d.id === 'biryani');
    return biryani ?? scoredDishes[0] ?? { ...RECIPES[0], matchPct: 98, missing: [] };
  }, [scoredDishes]);

  const activeCookingRecipe: Recipe | null = useMemo(() => {
    if (!cookingRecipeId) return null;
    return RECIPES.find((r) => r.id === cookingRecipeId) || RECIPES[0];
  }, [cookingRecipeId]);

  const handleToggleIngredient = (ing: string) => {
    setSelectedIngredients((prev) => (prev.includes(ing) ? prev.filter((item) => item !== ing) : [...prev, ing]));
  };

  const handleAddIngredient = (ing: string) => {
    if (!allIngredients.some((item) => item.toLowerCase() === ing.toLowerCase())) {
      setCustomIngredients((prev) => [...prev, ing]);
    }
    setSelectedIngredients((prev) =>
      prev.some((item) => item.toLowerCase() === ing.toLowerCase()) ? prev : [...prev, ing],
    );
  };

  const handleSurpriseMe = () => {
    const shuffled = [...allIngredients].sort(() => 0.5 - Math.random()).slice(0, 4);
    setSelectedIngredients(shuffled);
    showToast('Fridge shuffled! Check your new top picks.');
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLeftoverChallenge = () => {
    setSelectedIngredients(['Rice (Chawal)', 'Onion', 'Tomato']);
    showToast('Leftover rice mode active — zero food waste!');
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleShowDishes = () => {
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleFavourite = (id: string) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  };

  const handleAddMissingToGrocery = (items: string[]) => {
    setGroceryList((prev) => {
      const existing = new Set(prev.map((g) => g.label.toLowerCase()));
      const additions = items
        .filter((item) => !existing.has(item.toLowerCase()))
        .map((item, idx) => ({ id: `groc-${Date.now()}-${idx}`, label: item, checked: false }));
      if (additions.length === 0) {
        showToast('Already on your Smart Grocery list!');
        return prev;
      }
      showToast(`Added ${additions.length} item${additions.length > 1 ? 's' : ''} to grocery list!`);
      return [...additions, ...prev];
    });
  };

  const handleToggleGrocery = (id: string) => {
    setGroceryList((prev) => prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g)));
  };

  const handleAddGrocery = (label: string) => {
    setGroceryList((prev) => [{ id: `groc-${Date.now()}`, label, checked: false }, ...prev]);
  };

  const handleRemoveGrocery = (id: string) => {
    setGroceryList((prev) => prev.filter((g) => g.id !== id));
  };

  const handleStartCooking = (recipeId: string) => {
    window.location.hash = `#/cooking/${recipeId}`;
    setCookingRecipeId(recipeId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExitCooking = () => {
    window.location.hash = '';
    setCookingRecipeId(null);
  };

  const handleGoHome = () => {
    if (cookingRecipeId) {
      window.location.hash = '';
      setCookingRecipeId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (cookingRecipeId) {
      window.location.hash = '';
      setCookingRecipeId(null);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFinishRecipe = (recipe: Recipe, rating: string) => {
    const saved = Math.max(0, recipe.orderPrice - recipe.price);
    setCookedCount((prev) => prev + 1);
    setSavedTotal((prev) => prev + saved);
    setChaiBalance((prev) => prev + 2);
    setSamosaBalance((prev) => prev + 1);
    setHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        recipeId: recipe.id,
        title: recipe.title,
        emoji: recipe.emoji,
        rating,
        cookedAt: 'Just now',
        savedAmount: saved,
      },
      ...prev,
    ]);
    spawnEmojiBurst(['🎉', '🍛', '☕', '🥟']);
  };

  const handleUpdateLatestRating = useCallback((recipeId: string, rating: string) => {
    setHistory((prev) => {
      const idx = prev.findIndex((item) => item.recipeId === recipeId);
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx] = { ...next[idx], rating };
      return next;
    });
  }, []);

  return (
    <div
      className={`min-h-screen flex flex-col relative overflow-x-clip ${shaking ? 'animate-chaos-shake' : ''} ${
        chaosLevel >= 3 ? 'chaos-tilted-cards' : ''
      }`}
    >
      {/* Matching Animated Spice & Lavender Background */}
      <AmbientBackdrop chaosLevel={chaosLevel} />

      {/* Custom Spicy Cursor Trail & Ring (desktop fine pointers) */}
      <SpiceCursor />

      {/* Flying Emoji Burst Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden" aria-hidden="true">
        {emojiBursts.map((b) => (
          <span
            key={b.id}
            className="absolute text-3xl animate-emoji-burst select-none"
            style={{ left: `${b.leftPct}%`, bottom: `${b.bottomPx}px` }}
          >
            {b.emoji}
          </span>
        ))}
      </div>

      {/* Fixed Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 z-50 bg-surface-container-highest/60 pointer-events-none">
        <div className="h-full spice-gradient transition-[width] duration-150" style={{ width: `${scrollPct}%` }} />
      </div>

      {/* Transient Toast */}
      {toast && (
        <div className="fixed bottom-20 right-5 z-[65] max-w-sm px-4 py-2.5 rounded-2xl bg-on-surface text-inverse-on-surface font-label-sm text-label-sm glow-plum border border-secondary-container/40">
          {toast}
        </div>
      )}

      {/* Fixed Sound Toggle Pill */}
      <button
        type="button"
        aria-label="Toggle sound effects"
        onClick={() => setSoundEnabled((prev) => !prev)}
        className="sfx-btn fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-on-surface text-inverse-on-surface font-label-md text-label-md glow-plum hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        <span className="material-symbols-outlined text-secondary-container">
          {soundEnabled ? 'volume_up' : 'volume_off'}
        </span>
        <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
      </button>

      {/* Full-width Sticky Navbar */}
      <Navbar
        onNavigateSection={handleNavigateSection}
        onStartCooking={() => handleStartCooking(featuredHeroDish.id)}
        onGoHome={handleGoHome}
      />

      {/* Main Content or Cooking Mode View */}
      <div className="w-full flex-1 relative z-10">
        {activeCookingRecipe ? (
          <CookingModeView
            recipe={activeCookingRecipe}
            mood={mood}
            soundEnabled={soundEnabled}
            onExit={handleExitCooking}
            onFinishRecipe={handleFinishRecipe}
            onUpdateLatestRating={handleUpdateLatestRating}
          />
        ) : (
          <main className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-12 pt-5 pb-16 space-y-8 md:space-y-10" id="main-view">
            {/* 1. Hero Section */}
            <HeroSection
              featuredDish={featuredHeroDish}
              economyMode={economyMode}
              onStartCooking={handleStartCooking}
            />

            {/* 2. Mummy & Bhopal Joke Strip */}
            <MummyJokeStrip />

            {/* 2.5 Phase 02 Chaos Lab: Do Not Press + Chai & Samosa Economy + Bhopal Inside Jokes */}
            <ChaosLabSection
              chaosLevel={chaosLevel}
              economyMode={economyMode}
              chaiBalance={chaiBalance}
              samosaBalance={samosaBalance}
              attendancePct={attendancePct}
              onPressDoNotPress={handlePressDoNotPress}
              onCalmDown={handleCalmDown}
              onEconomyModeChange={setEconomyMode}
              onReverseCancel={handleReverseCancel}
              onRefuseLogout={handleRefuseLogout}
              onClaimBribeBonus={handleClaimBribeBonus}
              onBhopalJokeClick={() => spawnEmojiBurst(['☕', '🥟', '🛵'])}
            />

            {/* 3. AI Chef Panel */}
            <AiChefSection
              topDish={scoredDishes[0] || null}
              selectedIngredients={selectedIngredients}
              budget={budget}
              time={time}
              vegOnly={vegOnly}
              mood={mood}
            />

            {/* 4. Fridge Finder Section */}
            <FridgeFinderSection
              allIngredients={allIngredients}
              selectedIngredients={selectedIngredients}
              budget={budget}
              economyMode={economyMode}
              time={time}
              vegOnly={vegOnly}
              mood={mood}
              onToggleIngredient={handleToggleIngredient}
              onAddIngredient={handleAddIngredient}
              onBudgetChange={setBudget}
              onTimeChange={setTime}
              onVegToggle={handleVegToggle}
              onMoodChange={setMood}
              onSurpriseMe={handleSurpriseMe}
              onLeftoverChallenge={handleLeftoverChallenge}
              onShowDishes={handleShowDishes}
            />

            {/* 5. Dish Cards Grid */}
            <DishCardsGrid
              dishes={scoredDishes}
              budget={budget}
              economyMode={economyMode}
              time={time}
              mood={mood}
              favourites={favourites}
              onToggleFavourite={handleToggleFavourite}
              onAddMissingToGrocery={handleAddMissingToGrocery}
              onStartCooking={handleStartCooking}
            />

            {/* 6. Entertainment Deck */}
            <EntertainmentDeck mood={mood} />

            {/* 7. Kitchen Diary & Smart Tools */}
            <KitchenDiarySection
              cookedCount={cookedCount}
              favouritesCount={favourites.length}
              savedTotal={savedTotal}
              economyMode={economyMode}
              attendancePct={attendancePct}
              history={history}
              groceryList={groceryList}
              onToggleGrocery={handleToggleGrocery}
              onAddGrocery={handleAddGrocery}
              onRemoveGrocery={handleRemoveGrocery}
              onOpenRecipe={handleStartCooking}
            />

            {/* 8. Rasoi Showcase & Chef Notes */}
            <RasoiShowcase onStartCooking={handleStartCooking} />
          </main>
        )}
      </div>

      {/* 9. Footer */}
      <div className="relative z-10">
        <Footer onNavigateSection={handleNavigateSection} onStartCooking={handleStartCooking} />
      </div>
    </div>
  );
}
