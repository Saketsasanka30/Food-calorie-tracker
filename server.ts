import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { searchIndianFoods } from './src/shared/indianFoodDatabase.ts';
import { RECIPES_DATABASE } from './src/shared/recipesDatabase.ts';
import {
  fetchIndianMealsFromMealDb,
  lookupBarcodeOpenFoodFacts,
  searchOpenFoodFacts,
  searchUsdaFoods,
} from './server/externalApis.ts';
import { analyzeFoodImageWithGemini } from './server/geminiService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Support base64 food image uploads up to 12MB
  app.use(express.json({ limit: '12mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'aahara-api',
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
      ),
    });
  });

  // Curated Indian Food Database + Live External API Search
  app.get('/api/foods/search', async (req, res) => {
    try {
      const q = String(req.query.q ?? '').trim();
      const category = String(req.query.category ?? 'All');
      const dietary = String(req.query.dietary ?? 'all');
      const includeExternal = req.query.external === 'true' && q.length >= 2;

      const localResults = searchIndianFoods(q, category, dietary);

      let externalResults: ReturnType<typeof searchIndianFoods> = [];
      let externalSourceNote: string | null = null;

      if (includeExternal) {
        const [offRes, usdaRes] = await Promise.allSettled([
          searchOpenFoodFacts(q),
          searchUsdaFoods(q),
        ]);
        if (offRes.status === 'fulfilled') {
          externalResults = externalResults.concat(offRes.value);
        }
        if (usdaRes.status === 'fulfilled') {
          externalResults = externalResults.concat(usdaRes.value);
        }
        if (offRes.status === 'rejected' && usdaRes.status === 'rejected') {
          externalSourceNote = 'External food APIs temporarily unreachable; showing Indian database results.';
        }
      }

      res.json({
        results: localResults,
        externalResults,
        externalSourceNote,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to search foods';
      res.status(500).json({ error: message });
    }
  });

  // Barcode Lookup via Open Food Facts
  app.get('/api/foods/barcode/:code', async (req, res) => {
    try {
      const item = await lookupBarcodeOpenFoodFacts(req.params.code);
      if (!item) {
        res.status(404).json({ error: 'Product not found in Open Food Facts for this barcode.' });
        return;
      }
      res.json({ item });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Barcode lookup failed';
      res.status(502).json({ error: message });
    }
  });

  // Recipes (Curated Indian Wellness + TheMealDB Indian Discovery)
  app.get('/api/recipes', async (req, res) => {
    try {
      const includeExternal = req.query.external !== 'false';
      let mealDbRecipes: Awaited<ReturnType<typeof fetchIndianMealsFromMealDb>> = [];
      if (includeExternal) {
        try {
          mealDbRecipes = await fetchIndianMealsFromMealDb();
        } catch {
          mealDbRecipes = [];
        }
      }
      res.json({
        recipes: RECIPES_DATABASE,
        externalIndianMeals: mealDbRecipes,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch recipes';
      res.status(500).json({ error: message });
    }
  });

  // Real AI Food Recognition Endpoint
  app.post('/api/ai/analyze-food', async (req, res) => {
    try {
      const { imageBase64, mimeType, hint } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        hint?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Missing imageBase64 payload.' });
        return;
      }

      const result = await analyzeFoodImageWithGemini({
        imageBase64,
        mimeType: mimeType || 'image/jpeg',
        hint,
      });

      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Food recognition failed.';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aahara server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
