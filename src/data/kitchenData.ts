import type { DiaryEntry, EntertainmentItem, GroceryItem, Mood, MoodConfig, Recipe } from '../types/kitchen';

export const HERO_ROTATING_DISHES = ['Dosa?', 'Biryani?', 'Paneer?', 'Maggi?'];

export const MARQUEE_ITEMS = [
  '🍛 Paneer Butter Masala',
  '🍚 Veg Dum Biryani',
  '🥞 Crispy Masala Dosa',
  '🍜 Tadka Masala Maggi',
  '🥘 Bhopal Poha-Jalebi',
  '🥟 New Market Samosa & Chai',
  '🥘 Dal Tadka & Jeera Rice',
  '🍲 Aloo Paratha & Curd',
];

export const MUMMY_JOKES = [
  '"Kuch waste nahi hona chahiye! Kal ki dal se aaj paratha bana lo."',
  '"MP Nagar Zone-II ke traffic se jaldi toh yeh tadka ban jayega!"',
  '"Bahar ka khana mat khao, ghar mein 10 minute mein mast pulao ban jayega!"',
  '"New Market ke samosa ke liye 75% attendance risk kar di? Wah bete!"',
  '"Fridge mein 2 tamatar aur aadha pyaaz hai? Bas, ho gaya dinner!"',
  '"Hostel Wi-Fi aur garam chai dono bharose ke layak nahi hain — khud bana lo!"',
  '"Ghee thoda aur daalo beta, tabhi toh swaad aayega!"',
  '"DB Mall ghoomne jana hai? Pehle bachi hui sabzi khatam karo!"',
];

export const BHOPAL_JOKES: Array<{ tag: string; line: string; trafficNote: string }> = [
  {
    tag: 'MP Nagar Traffic',
    line: 'Jyoti Talkies signal itna lamba hai ki wahan khade-khade Maggi ke 2 packet ubal jaate.',
    trafficNote: 'Signal ETA: 3 Samosas',
  },
  {
    tag: 'Hostel Wi-Fi',
    line: 'Submission ke time Wi-Fi aur mess ki dal — dono bilkul paani jaise gayab ho jaate hain.',
    trafficNote: 'Ping: 404 Roti Not Found',
  },
  {
    tag: 'Boat Club Mood',
    line: 'Subah Boat Club pe Poha-Jalebi aur thandi hawa — uske aage Gordon Ramsay bhi fail hai boss!',
    trafficNote: 'Bhopal Vibe: 100%',
  },
  {
    tag: '75% Attendance',
    line: 'Ek cutting chai aur samosa ke chakkar mein subah ka 8:30 AM lecture phir chhoot gaya.',
    trafficNote: 'Safety Margin: 75.1%',
  },
  {
    tag: '10 No. Market',
    line: 'Weekend plan? "Bhai 10 Number Market chalte hain" — end result: ₹20 ka samosa aur 2 ghante gossip.',
    trafficNote: 'Crowdedness: Full Desi',
  },
  {
    tag: 'Upper Lake Logic',
    line: 'Tadka mein pyaaz ko itna pyar se bhuno jitna Bhopali log apne talab se karte hain.',
    trafficNote: 'Depth: Bhojtal Level',
  },
];

export const CHAOS_STAGES: Array<{ headline: string; sub: string; btnLabel: string }> = [
  {
    headline: 'DO NOT PRESS',
    sub: 'Chef Tadka strictly forbids touching this button.',
    btnLabel: 'DO NOT PRESS 🚨',
  },
  {
    headline: 'ARE YAAR! BOLA THA NA?!',
    sub: 'Tadka jal raha hai aur Mummy dekh rahi hain!',
    btnLabel: 'Still Pressing? Mat Karo! 😱',
  },
  {
    headline: 'MP NAGAR SIREN ACTIVATED!',
    sub: 'Jyoti Talkies se 10 No. Market tak smell fail gayi!',
    btnLabel: 'ONE MORE = FULL CHAOS 🔥',
  },
  {
    headline: 'FULL BHOPAL CHAOS MODE ON!',
    sub: 'Hostel Wi-Fi down, samosas flying, cards tilted! Ab bribe dekar shaant karo.',
    btnLabel: 'Ab Bas Bhi Karo! 😭',
  },
];

export const CURSED_CAPTCHA_OPTIONS = [
  'Eating Maggi at 2:30 AM before exam',
  'Saying "bas 5 minute mein nikal raha hoon" from bed',
  'Going to New Market "sirf dekhne" and eating 3 samosas',
  'Calling 74.8% attendance "basically 75%"',
];

export const BASE_INGREDIENTS = [
  'Paneer',
  'Rice (Chawal)',
  'Potato (Aloo)',
  'Tomato',
  'Onion',
  'Curd (Dahi)',
  'Peas (Matar)',
  'Maggi',
  'Bread',
  'Egg (Anda)',
];

export const DEFAULT_SELECTED_INGREDIENTS = ['Paneer', 'Rice (Chawal)', 'Tomato', 'Onion'];

export const RECIPES: Recipe[] = [
  {
    id: 'biryani',
    title: 'Hyderabadi Veg Biryani',
    emoji: '🍚',
    img: '/src/assets/images/hyderabadi_veg_biryani_1798359248899.jpg',
    veg: true,
    price: 120,
    orderPrice: 320,
    time: 30,
    difficulty: 'Medium',
    calories: '420 kcal',
    protein: '14g',
    ingredients: ['Rice (Chawal)', 'Onion', 'Tomato', 'Curd (Dahi)', 'Peas (Matar)'],
    moods: ['Entertainment', 'Relaxing', 'Funny'],
    chefWhy: 'Matches your rice & veggies, fits your budget, and brings instant comfort.',
    chefTwist: 'Add a pinch of roasted kasuri methi + 1 tsp ghee right before sealing the dum!',
    chefWait: '12 mins dum time — perfect for 1 episode or a quick Tadka Groove jam.',
    showcaseNote: '"Perfectly separated basmati grains!" — Chef Tadka',
    steps: [
      {
        title: 'Prep & Golden Onions',
        desc: 'Slice onions thinly and fry in ghee until crisp and golden brown (birista).',
        durationSec: 300,
      },
      {
        title: 'Spice & Veggie Base',
        desc: 'Sauté peas, carrots, and tomatoes with ginger-garlic paste, curd, and biryani masala.',
        durationSec: 360,
      },
      {
        title: 'Layer & Dum',
        desc: 'Layer 70% cooked basmati rice over veggies, top with mint, kesar milk, and birista. Seal and cook 12 mins.',
        durationSec: 720,
      },
      {
        title: 'Serve Hot',
        desc: 'Fluff gently from the side and serve steaming hot with cool boondi raita!',
        durationSec: 120,
      },
    ],
  },
  {
    id: 'paneer',
    title: 'Paneer Butter Masala',
    emoji: '🍛',
    img: '/src/assets/images/paneer_butter_masala_1798359249127.jpg',
    veg: true,
    price: 160,
    orderPrice: 360,
    time: 25,
    difficulty: 'Easy',
    calories: '480 kcal',
    protein: '18g',
    ingredients: ['Paneer', 'Tomato', 'Onion', 'Curd (Dahi)'],
    moods: ['Funny', 'Entertainment', 'Learning'],
    chefWhy: 'Hits your paneer & tomato-onion combo with restaurant-level makhani richness.',
    chefTwist: 'Crush roasted kasuri methi between your palms and swirl in 1 tbsp cold butter off heat!',
    chefWait: '8 mins gravy simmer — warm up naan or queue up standup comedy.',
    showcaseNote: '"Rich tomato-cashew gravy, restaurant style." — Chef Tadka',
    steps: [
      {
        title: 'Simmer Gravy Base',
        desc: 'Boil tomatoes, onions, cashews, and ginger for 8 mins, then blend smooth.',
        durationSec: 480,
      },
      {
        title: 'Butter Tadka',
        desc: 'Melt butter in a pan, add Kashmiri chilli powder and pour in the strained puree.',
        durationSec: 240,
      },
      {
        title: 'Simmer Paneer',
        desc: 'Add paneer cubes, kasuri methi, and a swirl of cream/malai. Simmer 5 mins.',
        durationSec: 300,
      },
      {
        title: 'Naan Time',
        desc: 'Garnish with coriander and serve with hot butter naan or jeera rice.',
        durationSec: 120,
      },
    ],
  },
  {
    id: 'dosa',
    title: 'Crispy Masala Dosa',
    emoji: '🥞',
    img: '/src/assets/images/crispy_masala_dosa_1798359249561.jpg',
    veg: true,
    price: 80,
    orderPrice: 210,
    time: 20,
    difficulty: 'Easy',
    calories: '340 kcal',
    protein: '9g',
    ingredients: ['Potato (Aloo)', 'Onion', 'Rice (Chawal)'],
    moods: ['Learning', 'Relaxing', 'Funny'],
    chefWhy: 'Light on the pocket, crisp on the edges, and awesome for practicing tawa mastery.',
    chefTwist: 'Sprinkle cold water on a sizzling tawa and wipe dry right before spreading batter for lace-crisp texture!',
    chefWait: '3 mins per golden dosa — listen closely for that crackling edge.',
    showcaseNote: '"Golden crunch with tangy sambar." — Chef Tadka',
    steps: [
      {
        title: 'Aloo Masala',
        desc: 'Temper mustard seeds, curry leaves, and onions. Mash boiled potatoes with turmeric.',
        durationSec: 300,
      },
      {
        title: 'Spread Batter',
        desc: 'Pour ladle of fermented batter on hot tawa and spread in thin outward spirals.',
        durationSec: 120,
      },
      {
        title: 'Crisp & Stuff',
        desc: 'Drizzle ghee/oil, place aloo masala in center, and fold when golden crisp.',
        durationSec: 180,
      },
      {
        title: 'Chutney & Sambar',
        desc: 'Serve immediately with coconut chutney and piping hot sambar!',
        durationSec: 60,
      },
    ],
  },
  {
    id: 'maggi',
    title: 'Tadka Masala Maggi',
    emoji: '🍜',
    img: '/src/assets/images/tadka_masala_maggi_1798359250336.jpg',
    veg: true,
    price: 50,
    orderPrice: 140,
    time: 12,
    difficulty: 'Super Easy',
    calories: '310 kcal',
    protein: '8g',
    ingredients: ['Maggi', 'Onion', 'Tomato', 'Peas (Matar)'],
    moods: ['Funny', 'Entertainment'],
    chefWhy: 'Zero stress, maximum nostalgia — ready faster than any delivery scooter!',
    chefTwist: 'Stir in a cube of Amul butter + a pinch of roasted jeera powder right at the end.',
    chefWait: '2 mins noodle boil — just enough time for one meme reel!',
    showcaseNote: '"Late-night hostel gold, upgraded with desi tadka." — Chef Tadka',
    steps: [
      {
        title: 'Veggie Tadka',
        desc: 'Sauté finely chopped onion, tomato, and green peas in butter.',
        durationSec: 180,
      },
      {
        title: 'Boil & Masala',
        desc: 'Add 1.5 cups water, tastemaker, and a pinch of garam masala.',
        durationSec: 180,
      },
      {
        title: 'Slurp Ready',
        desc: 'Cook noodles 2 mins until saucy. Top with cheese or coriander!',
        durationSec: 120,
      },
    ],
  },
  {
    id: 'egg-bhurji',
    title: 'Street-Style Egg Bhurji',
    emoji: '🍳',
    img: '/src/assets/images/street_style_egg_bhurji_1798359251271.jpg',
    veg: false,
    price: 70,
    orderPrice: 180,
    time: 15,
    difficulty: 'Easy',
    calories: '290 kcal',
    protein: '19g',
    ingredients: ['Egg (Anda)', 'Onion', 'Tomato', 'Bread'],
    moods: ['Funny', 'Learning'],
    chefWhy: 'High protein, super budget-friendly, and tastes straight off a Mumbai corner cart.',
    chefTwist: 'Turn off the heat while eggs are still slightly glossy and squeeze fresh lime on top!',
    chefWait: '4 mins gentle scramble — toast your pav golden right beside it.',
    showcaseNote: '"Fluffy, buttery street-style perfection!" — Chef Tadka',
    steps: [
      {
        title: 'Onion Tomato Masala',
        desc: 'Sauté onions, green chillies, and tomatoes with pav bhaji masala.',
        durationSec: 240,
      },
      {
        title: 'Scramble',
        desc: 'Crack in eggs and scramble gently on medium heat until soft and fluffy.',
        durationSec: 240,
      },
      {
        title: 'Toast Pav/Bread',
        desc: 'Toast buttered bread and serve hot with lemon wedge.',
        durationSec: 180,
      },
    ],
  },
];

export const MOOD_CONFIGS: MoodConfig[] = [
  {
    id: 'Funny',
    emoji: '😂',
    subtitle: 'Tadka Groove & Memes',
    trackName: 'Tadka Groove',
    trackLabel: 'Funny Mood Beat',
    bpm: 142,
    notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
  },
  {
    id: 'Entertainment',
    emoji: '🎬',
    subtitle: 'Party Masala & Reels',
    trackName: 'Party Masala Loop',
    trackLabel: 'Entertainment Beat',
    bpm: 158,
    notes: [293.66, 349.23, 392.0, 440.0, 523.25, 440.0],
  },
  {
    id: 'Learning',
    emoji: '🧠',
    subtitle: 'Focus Raga & Chef Tips',
    trackName: 'Focus Raga Flow',
    trackLabel: 'Learning Mood Beat',
    bpm: 108,
    notes: [220.0, 261.63, 293.66, 329.63, 392.0, 329.63],
  },
  {
    id: 'Relaxing',
    emoji: '☕',
    subtitle: 'Sukoon Strings & Chai',
    trackName: 'Sukoon Strings',
    trackLabel: 'Relaxing Mood Beat',
    bpm: 88,
    notes: [196.0, 220.0, 261.63, 293.66, 329.63, 293.66],
  },
];

export const ENTERTAINMENT_DATA: Record<Mood, EntertainmentItem[]> = {
  Funny: [
    {
      type: 'Standup',
      title: 'Zakir Khan: Kaksha Gyarvi',
      desc: '15 mins of pure relatable hostel & mummy comedy.',
      duration: '15 min',
      tip: 'Best paired with chopping onions so nobody suspects why you are tearing up!',
    },
    {
      type: 'Meme Reel',
      title: 'Indian Kitchen Logic',
      desc: 'Why every dabba has sewing needles instead of biscuits.',
      duration: '6 min',
      tip: 'Bonus laugh: double-check the ice-cream tub in your freezer before announcing dessert.',
    },
    {
      type: 'Podcast',
      title: 'The Desi Tadka Show',
      desc: 'Funny food stories while your onions caramelize.',
      duration: '18 min',
      tip: 'Keep the flame low while laughing — burnt tadka is no joke!',
    },
  ],
  Entertainment: [
    {
      type: 'Movie',
      title: '3 Idiots (Best Scenes)',
      desc: 'Classic comfort watch while biryani is on dum.',
      duration: '20 min',
      tip: 'All is well — especially when the steam rises off that brass handi.',
    },
    {
      type: 'Playlist',
      title: 'Bollywood Tadka Hits',
      desc: 'Upbeat masala tracks to dance around the stove.',
      duration: '25 min',
      tip: 'Spatula doubles as a microphone during every chorus.',
    },
    {
      type: 'Show',
      title: 'MasterChef India Clips',
      desc: 'Get inspired by dramatic plating!',
      duration: '12 min',
      tip: 'A single mint sprig and clean bowl rim immediately adds +2 style points.',
    },
  ],
  Learning: [
    {
      type: 'Chef Tip',
      title: 'Science of Bhuna Masala',
      desc: 'Why slow-cooking onions unlocks natural sweetness.',
      duration: '8 min',
      tip: 'A tiny pinch of salt early draws out moisture so onions brown evenly without scorching.',
    },
    {
      type: 'Podcast',
      title: 'History of Indian Spices',
      desc: 'How black pepper & cardamom shaped world trade.',
      duration: '16 min',
      tip: 'Lightly crushing green cardamom pods unlocks 3x more aroma than dropping them whole.',
    },
    {
      type: 'Skill',
      title: 'Knife Skills 101',
      desc: 'Chop onions in 30 seconds without tears.',
      duration: '5 min',
      tip: 'Keep the root end intact while slicing and curl your fingertips inward like a claw.',
    },
  ],
  Relaxing: [
    {
      type: 'Ambient',
      title: 'Monsoon Chai & Lo-Fi',
      desc: 'Soft acoustic sitar & rain sounds.',
      duration: '30 min',
      tip: 'Switch on Mood Music inside Cooking Mode for gentle Sukoon Strings.',
    },
    {
      type: 'Story',
      title: "Grandma's Rasoi Tales",
      desc: 'Soothing stories of Sunday family lunches.',
      duration: '14 min',
      tip: 'Simmer slowly — comfort food loves patience more than high heat.',
    },
    {
      type: 'Breath',
      title: 'Mindful Cooking',
      desc: 'Slow down, smell the tadka, enjoy the moment.',
      duration: '10 min',
      tip: 'Notice how the aroma shifts from sharp raw spice to warm toasted nuttiness.',
    },
  ],
};

export const SWAP_OPTIONS: Array<{ value: string; label: string; tip: string }> = [
  {
    value: 'cream',
    label: 'No Fresh Cream? → Malai + Milk',
    tip: 'Whisk 2 tbsp homemade malai with 1 tbsp milk for silky gravy!',
  },
  {
    value: 'paneer',
    label: 'No Paneer? → Boiled Egg / Tofu / Potato',
    tip: 'Use boiled cubed potatoes, tofu, or boiled eggs with the same masala.',
  },
  {
    value: 'curd',
    label: 'No Curd? → Lemon Juice + Milk',
    tip: 'Mix 1 tsp lemon juice into 1/2 cup warm milk and rest 5 mins.',
  },
  {
    value: 'ghee',
    label: 'No Ghee? → Butter + 1 drop Oil',
    tip: "Use unsalted butter with 1 drop of neutral oil so it doesn't burn.",
  },
];

export const INITIAL_DIARY_HISTORY: DiaryEntry[] = [
  {
    id: 'hist-1',
    recipeId: 'paneer',
    title: 'Paneer Butter Masala',
    emoji: '🍛',
    rating: '9.5/10',
    cookedAt: '2 days ago',
    savedAmount: 200,
  },
  {
    id: 'hist-2',
    recipeId: 'dosa',
    title: 'Crispy Masala Dosa',
    emoji: '🥞',
    rating: '9.0/10',
    cookedAt: '4 days ago',
    savedAmount: 130,
  },
];

export const INITIAL_GROCERY_LIST: GroceryItem[] = [
  { id: 'groc-1', label: 'Kasuri Methi (1 pack)', checked: false },
  { id: 'groc-2', label: 'Fresh Coriander & Mint', checked: false },
];

export const SHOWCASE_RECIPE_IDS = ['biryani', 'paneer', 'dosa'];
