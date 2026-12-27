export type Mood = 'Funny' | 'Entertainment' | 'Learning' | 'Relaxing';

export interface RecipeStep {
  title: string;
  desc: string;
  durationSec: number;
}

export interface Recipe {
  id: string;
  title: string;
  emoji: string;
  img: string;
  veg: boolean;
  price: number;
  orderPrice: number;
  time: number;
  difficulty: string;
  calories: string;
  protein: string;
  ingredients: string[];
  moods: Mood[];
  chefWhy: string;
  chefTwist: string;
  chefWait: string;
  showcaseNote: string;
  steps: RecipeStep[];
}

export interface ScoredRecipe extends Recipe {
  matchPct: number;
  missing: string[];
}

export interface MoodConfig {
  id: Mood;
  emoji: string;
  subtitle: string;
  trackName: string;
  trackLabel: string;
  bpm: number;
  notes: number[];
}

export interface EntertainmentItem {
  type: string;
  title: string;
  desc: string;
  tip: string;
  duration: string;
}

export interface DiaryEntry {
  id: string;
  recipeId: string;
  title: string;
  emoji: string;
  rating: string;
  cookedAt: string;
  savedAmount: number;
}

export interface GroceryItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
}

export interface ChefPickInsight {
  why: string;
  twist: string;
  wait: string;
}

export interface DishFeedback {
  score: string;
  headline: string;
  funnyFeedback: string;
  mummyReaction: string;
  platingTip: string;
}
