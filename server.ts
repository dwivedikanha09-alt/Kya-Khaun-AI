import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const statusCode =
    typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 500;

  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || statusCode === 403) {
    return {
      status: 403,
      message: 'Chef Tadka could not connect. Please verify your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || statusCode === 429) {
    return {
      status: 429,
      message: 'Chef Tadka is taking a quick chai break (rate limit reached). Please try again shortly.',
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: raw || 'Something went wrong while asking Chef Tadka.',
  };
}

interface ChatTurn {
  role: string;
  text: string;
}

interface KitchenContext {
  ingredients?: string[];
  budget?: number;
  time?: number;
  vegOnly?: boolean;
  mood?: string;
  topDish?: string;
}

app.post('/api/chef/chat', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Chef Tadka needs a Gemini API key configured in Settings > Secrets before answering live questions.',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Please type a cooking question for Chef Tadka.' });
      return;
    }

    const history: ChatTurn[] = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const context: KitchenContext = req.body?.context && typeof req.body.context === 'object' ? req.body.context : {};

    const ingredientsList = Array.isArray(context.ingredients) && context.ingredients.length > 0
      ? context.ingredients.join(', ')
      : 'basic pantry staples';
    const dietLabel = context.vegOnly === false ? 'Veg & Non-Veg allowed' : 'Pure Veg only';
    const budgetLabel = typeof context.budget === 'number' ? `₹${context.budget}` : '₹150';
    const timeLabel = typeof context.time === 'number' ? `${context.time} mins` : '30 mins';
    const moodLabel = typeof context.mood === 'string' ? context.mood : 'Funny';
    const topDishLabel = typeof context.topDish === 'string' ? context.topDish : 'Hyderabadi Veg Biryani';

    const systemInstruction = [
      'You are Chef Tadka, the warm, witty, practical Indian home-cooking companion inside Kya Khaun AI.',
      'Speak in crisp, friendly English sprinkled lightly with warm everyday Hinglish cooking words (like tadka, kasuri methi, malai, mast, jugad, kadai, dum) — keep replies clear, appetizing, and easy to follow.',
      'Keep answers concise (2 to 4 short sentences or a tiny bullet list when giving steps/swaps) so the cook can read them easily next to the stove.',
      'Always tailor suggestions to the user\'s live kitchen state when relevant.',
      `Current kitchen context: Fridge ingredients = [${ingredientsList}], Budget = ${budgetLabel}, Time = ${timeLabel}, Diet = ${dietLabel}, Mood = ${moodLabel}, Top Pick = ${topDishLabel}.`,
    ].join(' ');

    const transcript = history
      .filter((t) => t && typeof t.text === 'string' && (t.role === 'user' || t.role === 'assistant'))
      .map((t) => `${t.role === 'user' ? 'Cook' : 'Chef Tadka'}: ${t.text}`)
      .join('\n');

    const promptInput = transcript
      ? `Recent chat:\n${transcript}\n\nCook: ${message}\nChef Tadka:`
      : `Cook: ${message}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Chef Tadka returned an empty response. Please try asking again.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/chef/pick-insight', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets.',
      });
      return;
    }

    const dishTitle = typeof req.body?.dishTitle === 'string' ? req.body.dishTitle.trim() : '';
    if (!dishTitle) {
      res.status(400).json({ error: 'Missing dish title.' });
      return;
    }

    const ingredients = Array.isArray(req.body?.ingredients) ? req.body.ingredients.join(', ') : 'pantry staples';
    const budget = typeof req.body?.budget === 'number' ? req.body.budget : 150;
    const time = typeof req.body?.time === 'number' ? req.body.time : 30;
    const mood = typeof req.body?.mood === 'string' ? req.body.mood : 'Funny';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Dish: ${dishTitle}. Fridge: ${ingredients}. Budget: ₹${budget}. Time: ${time} mins. Mood: ${mood}. Write three short, fun, practical Indian kitchen notes for this dish.`,
      system_instruction:
        'You are Chef Tadka inside Kya Khaun AI. Return crisp, warm, appetizing notes with light Hinglish flavor. Keep each string under 22 words.',
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            why: { type: 'string', description: 'Why this dish fits the fridge, budget, and mood.' },
            twist: { type: 'string', description: 'One clever restaurant-style Chef Tadka twist or garnish tip.' },
            wait: { type: 'string', description: 'What fun thing to do during simmer/wait time.' },
          },
          required: ['why', 'twist', 'wait'],
        },
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Empty insight returned.' });
      return;
    }

    const parsed = JSON.parse(raw) as { why: string; twist: string; wait: string };
    res.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kya Khaun AI server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
