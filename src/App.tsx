import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AiChefSection } from './components/AiChefSection';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ChaosLabSection } from './components/ChaosLabSection';
import { CookingModeView } from './components/CookingModeView';
import { DishCardsGrid } from './components/DishCardsGrid';
import { DramaReactor, type DramaEvent, type DramaKind } from './components/DramaReactor';
import { EntertainmentDeck } from './components/EntertainmentDeck';
import { Footer } from './components/Footer';
import { FridgeFinderSection } from './components/FridgeFinderSection';
import { HeroSection } from './components/HeroSection';
import { KitchenDiarySection } from './components/KitchenDiarySection';
import { MummyJokeStrip } from './components/MummyJokeStrip';
import { Navbar } from './components/Navbar';
import { RasoiShowcase } from './components/RasoiShowcase';
import { SpiceCursor } from './components/SpiceCursor';
import { WelcomePurposeModal } from './components/WelcomePurposeModal';
import {
  BASE_INGREDIENTS,
  DEFAULT_SELECTED_INGREDIENTS,
  INITIAL_DIARY_HISTORY,
  INITIAL_GROCERY_LIST,
  RECIPES,
} from './data/kitchenData';
import type { DiaryEntry, GroceryItem, Mood, Recipe, ScoredRecipe } from './types/kitchen';
import {
  playChaosSiren,
  playClickSound,
  playCryViolin,
  playDramaticSfx,
  playHypePop,
  playPanicBeep,
  playRoastBuzz,
} from './utils/audio';
import type { EconomyMode } from './utils/economy';

const RANDOM_DRAMAS: Array<{ kind: DramaKind; emoji: string; line: string; intensity: number }> = [
  { kind: 'ROAST', emoji: '🤦', line: 'Fridge 10 baar kholne se Paneer khud spawn nahi hoga bhai!', intensity: 74 },
  { kind: 'CRY', emoji: '😭', line: 'Swiggy ka cart dekh ke mere aasu nikal aaye — ghar pe banao na!', intensity: 88 },
  { kind: 'PANIC', emoji: '🚨', line: 'BHAI GAS BAND HAI NA?! Mujhe jalne ki smell aa rahi hai!', intensity: 95 },
  { kind: 'SHAME', emoji: '👀', line: 'Sharma ji ke bete ne 15 min mein Dal Makhani seekh li — aur tum?', intensity: 81 },
  { kind: 'HYPE', emoji: '🔥', line: 'OH BHAI! Aaj toh 10 No. Market ka chef bhi tumse tips lega!', intensity: 67 },
];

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
  const [dramaEvent, setDramaEvent] = useState<DramaEvent | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(true);
  const dramaTimerRef = useRef<number | null>(null);
  const budgetDramaTimerRef = useRef<number | null>(null);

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

  const triggerDrama = useCallback(
    (kind: DramaKind, emoji: string, line: string, intensity = 72, playSound = true) => {
      const next: DramaEvent = { id: Date.now() + Math.random(), kind, emoji, line, intensity };
      setDramaEvent(next);
      if (dramaTimerRef.current) window.clearTimeout(dramaTimerRef.current);
      dramaTimerRef.current = window.setTimeout(() => {
        setDramaEvent((curr) => (curr && curr.id === next.id ? null : curr));
      }, 4200);

      if (playSound) {
        if (kind === 'CRY') playCryViolin(soundRef.current);
        else if (kind === 'ROAST' || kind === 'SHAME') playRoastBuzz(soundRef.current);
        else if (kind === 'PANIC') playPanicBeep(soundRef.current);
        else playHypePop(soundRef.current);
      }
    },
    [],
  );

  const triggerRandomDrama = useCallback(() => {
    const pick = RANDOM_DRAMAS[Math.floor(Math.random() * RANDOM_DRAMAS.length)];
    triggerDrama(pick.kind, pick.emoji, pick.line, pick.intensity);
    if (pick.kind === 'PANIC') triggerShake();
  }, [triggerDrama, triggerShake]);

  const handlePressDoNotPress = useCallback(() => {
    setChaosLevel((prev) => {
      const next = Math.min(3, prev + 1);
      if (next === 1) {
        triggerDrama('PANIC', '😱', 'ARE YAAR! Bola tha mat dabao! Tadka jal raha hai!', 84, false);
      } else if (next === 2) {
        triggerDrama('PANIC', '🚨', 'MP Nagar siren ON! Jyoti Talkies se smokeee dikh raha!', 92, false);
      } else {
        triggerDrama('CRY', '😭', 'FULL BHOPAL CHAOS! Ab 1 Samosa bribe deke shaant karo!', 100, false);
      }
      return next;
    });
    setAttendancePct((prev) => Math.max(68, prev - 1));
    playChaosSiren(soundRef.current);
    triggerShake();
    spawnEmojiBurst(['🚨', '🔥', '🥟', '☕', '🌶️', '🛵']);
  }, [triggerDrama, spawnEmojiBurst, triggerShake]);

  const handleCalmDown = useCallback(() => {
    if (samosaBalance > 0) {
      setSamosaBalance((prev) => prev - 1);
      triggerDrama('HYPE', '🥟', '1 Samosa bribe accepted! Chef Tadka wapas shaant ho gaya!', 35);
    } else {
      triggerDrama('ROAST', '🤨', 'Udaar pe shaant kar raha hoon — jaldi kuch cook karo!', 58);
    }
    setChaosLevel(0);
    setAttendancePct((prev) => Math.min(92, prev + 2));
  }, [samosaBalance, triggerDrama]);

  const handleReverseCancel = useCallback(() => {
    setChaosLevel((prev) => Math.min(3, prev + 1));
    setChaiBalance((prev) => prev + 1);
    playDramaticSfx(soundRef.current);
    triggerShake();
    spawnEmojiBurst(['☕', '🙃', '🚨']);
    triggerDrama('ROAST', '🙃', 'Reverse logic! "Cancel" ne +1 Chaos AND +1 free Chai de di!', 89, false);
  }, [triggerDrama, spawnEmojiBurst, triggerShake]);

  const handleRefuseLogout = useCallback(() => {
    playDramaticSfx(soundRef.current);
    triggerShake();
    triggerDrama('SHAME', '🙅', 'Log Out denied! Bina khaye kahan ja rahe ho? Mummy dekh rahi hain!', 96, false);
  }, [triggerDrama, triggerShake]);

  const handleClaimBribeBonus = useCallback(() => {
    setSamosaBalance((prev) => prev + 2);
    setChaiBalance((prev) => prev + 1);
    setAttendancePct((prev) => Math.min(95, prev + 1));
    spawnEmojiBurst(['🥟', '☕', '🎉']);
    triggerDrama('HYPE', '🎉', 'Mess uncle ko chai se patta liya! +2 Samosas credited!', 72);
  }, [spawnEmojiBurst, triggerDrama]);

  const handleVegToggle = useCallback(() => {
    setVegOnly((prev) => {
      const next = !prev;
      if (!next) {
        playDramaticSfx(soundRef.current);
        triggerShake();
        triggerDrama('SHAME', '😱', 'SHARM KARO! Sharma ji ki mummy ko pata chal gaya (Non-Veg ON)!', 94, false);
      } else {
        triggerDrama('HYPE', '😇', 'Sanskari Pure Veg mode restored! Mummy proud hai!', 30);
      }
      return next;
    });
  }, [triggerDrama, triggerShake]);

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
    const removing = selectedIngredients.includes(ing);
    setSelectedIngredients((prev) => (removing ? prev.filter((item) => item !== ing) : [...prev, ing]));

    if (removing) {
      if (ing.includes('Onion')) {
        triggerDrama('CRY', '😭', 'Bina Pyaaz ke?! Indian kitchen mein ispe FIR hoti hai!', 86);
      } else if (ing.includes('Paneer')) {
        triggerDrama('CRY', '💔', 'Paneer hata diya? Hostel wali garibi wapas aa gayi!', 82);
      } else {
        triggerDrama('ROAST', '😒', `${ing} ko fridge mein wapas fek diya? Himmat dekho!`, 58);
      }
    } else {
      if (ing.includes('Maggi')) {
        triggerDrama('PANIC', '🚨', '2:30 AM B.Tech survival mode activated! Paani ubaalo!', 85);
      } else if (ing.includes('Paneer')) {
        triggerDrama('HYPE', '💎', 'OHO AMEER LOG! Paneer aa gaya toh party pakki!', 76);
      } else if (ing.includes('Egg')) {
        triggerDrama('SHAME', '🫣', 'Darwaza band kar lo, padosi ko Anda fry ki smell aayegi!', 78);
      } else {
        triggerDrama('HYPE', '✨', `Wah! ${ing} se aaj zindagi chamakne wali hai!`, 52);
      }
    }
  };

  const handleAddIngredient = (ing: string) => {
    if (!allIngredients.some((item) => item.toLowerCase() === ing.toLowerCase())) {
      setCustomIngredients((prev) => [...prev, ing]);
    }
    setSelectedIngredients((prev) =>
      prev.some((item) => item.toLowerCase() === ing.toLowerCase()) ? prev : [...prev, ing],
    );
    triggerDrama('PANIC', '🤯', `ARREY "${ing}"?! Yeh kaunsi nayi MasterChef invention aa gayi!`, 84);
  };

  const handleBudgetChange = (nextBudget: number) => {
    setBudget(nextBudget);
    if (budgetDramaTimerRef.current) window.clearTimeout(budgetDramaTimerRef.current);
    budgetDramaTimerRef.current = window.setTimeout(() => {
      if (nextBudget <= 75) {
        triggerDrama('CRY', '😭', `Sirf ₹${nextBudget}?! Isme toh sirf garam paani aur umeed milegi!`, 91);
      } else if (nextBudget >= 325) {
        triggerDrama('HYPE', '🤑', `₹${nextBudget}!! Ambani ji ko bhi bula lein kya dinner pe?!`, 88);
      }
    }, 280);
  };

  const handleTimeChange = (nextTime: number) => {
    setTime(nextTime);
    if (nextTime === 15) {
      triggerDrama('PANIC', '⚡', '15 min?! Itni jaldi toh chai bhi offend ho jaati hai!', 83);
    } else if (nextTime >= 45) {
      triggerDrama('ROAST', '😴', '45+ min? Itne der mein MP Nagar ka traffic bhi khul jaata!', 64);
    } else {
      triggerDrama('HYPE', '👌', '30 min — bilkul balanced Bhopali cooking pace!', 48);
    }
  };

  const handleMoodChange = (nextMood: Mood) => {
    setMood(nextMood);
    if (nextMood === 'Funny') triggerDrama('HYPE', '😂', 'Funny mode ON — haso, par pyaaz mat jala dena!', 62);
    else if (nextMood === 'Entertainment') triggerDrama('HYPE', '🎬', 'Popcorn chhodo, tadka aur beats chalao!', 66);
    else if (nextMood === 'Learning') triggerDrama('ROAST', '🤓', 'Achanak padhai yaad aa gayi? Aaj Michelin banoge!', 55);
    else triggerDrama('HYPE', '☕', 'Sukoon mode ON — bilkul Boat Club ki shaam!', 40);
  };

  const handleEconomyModeChange = (mode: EconomyMode) => {
    setEconomyMode(mode);
    if (mode === 'chai-samosa') {
      triggerDrama('HYPE', '🥟', 'True hostel economics activated: Chai & Samosa ONLY!', 70);
    } else {
      triggerDrama('ROAST', '💸', '₹ INR pe wapas? Bade boring bade log ho gaye ho!', 60);
    }
  };

  const handleSurpriseMe = () => {
    const shuffled = [...allIngredients].sort(() => 0.5 - Math.random()).slice(0, 4);
    setSelectedIngredients(shuffled);
    triggerDrama('PANIC', '🎰', 'Fridge roulette chal gaya! Jo nikla wahi khana padega!', 82);
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLeftoverChallenge = () => {
    setSelectedIngredients(['Rice (Chawal)', 'Onion', 'Tomato']);
    triggerDrama('HYPE', '♻️', 'Mummy khush hui! Kal ke chawal se aaj bacha lo izzat!', 68);
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleShowDishes = () => {
    triggerDrama('HYPE', '🍽️', 'Lo ji! Chef Tadka ka VIP menu haazir hai!', 58);
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleFavourite = (id: string) => {
    const isRemoving = favourites.includes(id);
    setFavourites((prev) => (isRemoving ? prev.filter((f) => f !== id) : [...prev, id]));
    if (isRemoving) {
      triggerDrama('CRY', '💔', 'DHOKHA! Dil tod diya bechaari dish ka!', 87);
    } else {
      triggerDrama('HYPE', '❤️', 'Dil aa gaya dish par! Ab jaldi bana bhi lena!', 65);
    }
  };

  const handleAddMissingToGrocery = (items: string[]) => {
    setGroceryList((prev) => {
      const existing = new Set(prev.map((g) => g.label.toLowerCase()));
      const additions = items
        .filter((item) => !existing.has(item.toLowerCase()))
        .map((item, idx) => ({ id: `groc-${Date.now()}-${idx}`, label: item, checked: false }));
      if (additions.length === 0) {
        triggerDrama('ROAST', '🙄', 'Pehle se list mein likha hai — kirana store jao bas!', 54);
        return prev;
      }
      triggerDrama('HYPE', '📝', `${additions.length} item list mein daal diye — bhoolna mat!`, 50);
      return [...additions, ...prev];
    });
  };

  const handleToggleGrocery = (id: string) => {
    setGroceryList((prev) => prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g)));
    triggerDrama('HYPE', '🫡', 'Ek item done! Adulting level +10!', 45);
  };

  const handleAddGrocery = (label: string) => {
    setGroceryList((prev) => [{ id: `groc-${Date.now()}`, label, checked: false }, ...prev]);
    triggerDrama('HYPE', '🛒', `"${label}" note kar liya! Dhaniya free maangna mat bhoolna!`, 56);
  };

  const handleRemoveGrocery = (id: string) => {
    setGroceryList((prev) => prev.filter((g) => g.id !== id));
    triggerDrama('ROAST', '😤', 'List se hata diya? Fridge mein jaadu se aayega kya?!', 76);
  };

  const handleStartCooking = (recipeId: string) => {
    window.location.hash = `#/cooking/${recipeId}`;
    setCookingRecipeId(recipeId);
    triggerDrama('PANIC', '🔥', 'Apron baandho! Gas jalao! Kitchen war zone shuru!', 88);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExitCooking = () => {
    window.location.hash = '';
    setCookingRecipeId(null);
    triggerDrama('HYPE', '🏠', 'Wapas Rasoi mein swagat hai — pet bhar gaya na?', 46);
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
    triggerDrama('HYPE', '🏆', `ZINDA HAI ${recipe.title}! Photo upload karo — ab asli roast hoga!`, 95);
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

      {/* Welcome Purpose Popup shown on screen open */}
      <WelcomePurposeModal
        open={showWelcomeModal}
        onClose={() => {
          setShowWelcomeModal(false);
          triggerDrama('HYPE', '🔥', 'Swagat hai Rasoi mein! Chalo kuch mast banate hain!', 60);
        }}
      />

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

      {/* Live Dramatic Overreaction Card (bottom-left) */}
      <DramaReactor
        event={dramaEvent}
        onTriggerRandom={triggerRandomDrama}
        onDismiss={() => setDramaEvent(null)}
      />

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
              onEconomyModeChange={handleEconomyModeChange}
              onReverseCancel={handleReverseCancel}
              onRefuseLogout={handleRefuseLogout}
              onClaimBribeBonus={handleClaimBribeBonus}
              onBhopalJokeClick={() => {
                spawnEmojiBurst(['☕', '🥟', '🛵']);
                triggerDrama('ROAST', '🛵', 'MP Nagar traffic joke load hua — horn baja diya!', 62);
              }}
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
              onBudgetChange={handleBudgetChange}
              onTimeChange={handleTimeChange}
              onVegToggle={handleVegToggle}
              onMoodChange={handleMoodChange}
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
