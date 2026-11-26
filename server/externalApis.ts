import type { FoodDatabaseItem } from '../src/shared/types.ts';

interface CachedEntry<T> {
  expiresAt: number;
  data: T;
}

const apiCache = new Map<string, CachedEntry<unknown>>();
const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes

function getCached<T>(key: string): T | null {
  const hit = apiCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    apiCache.delete(key);
    return null;
  }
  return hit.data as T;
}

function setCached<T>(key: string, data: T): void {
  apiCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data,
  });
}

async function fetchWithTimeout(url: string, timeoutMs = 6000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'AaharaNutritionTracker/1.0 (https://aahara.app)',
      },
    });
  } finally {
    clearTimeout(id);
  }
}

/**
 * Open Food Facts API (Free, ODbL license, no API key required)
 * Ideal for packaged Indian & international food products and barcode scanning.
 */
export async function searchOpenFoodFacts(query: string): Promise<FoodDatabaseItem[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const cacheKey = `off_search:${trimmed.toLowerCase()}`;
  const cached = getCached<FoodDatabaseItem[]>(cacheKey);
  if (cached) return cached;

  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
    trimmed,
  )}&search_simple=1&action=process&json=1&page_size=10&fields=code,product_name,brands,nutriments,image_small_url,serving_size,ingredients_text`;

  const res = await fetchWithTimeout(url, 6500);
  if (!res.ok) {
    throw new Error(`Open Food Facts returned status ${res.status}`);
  }

  const json = (await res.json()) as {
    products?: Array<{
      code?: string;
      product_name?: string;
      brands?: string;
      image_small_url?: string;
      ingredients_text?: string;
      nutriments?: Record<string, number | undefined>;
    }>;
  };

  const items: FoodDatabaseItem[] = (json.products ?? [])
    .filter((p) => p.product_name && p.nutriments?.['energy-kcal_100g'] !== undefined)
    .slice(0, 8)
    .map((p, idx) => {
      const n = p.nutriments ?? {};
      const name = p.brands ? `${p.product_name} (${p.brands.split(',')[0]})` : String(p.product_name);
      return {
        id: `off_${p.code || idx}`,
        name,
        aliases: [String(p.product_name).toLowerCase()],
        category: 'Packaged Foods',
        region: 'Packaged / Retail',
        cuisine: 'International',
        dietaryTags: ['vegetarian'],
        per100g: {
          calories: Math.round(Number(n['energy-kcal_100g']) || 0),
          protein: Number((Number(n.proteins_100g) || 0).toFixed(1)),
          carbs: Number((Number(n.carbohydrates_100g) || 0).toFixed(1)),
          fat: Number((Number(n.fat_100g) || 0).toFixed(1)),
          fiber: Number((Number(n.fiber_100g) || 0).toFixed(1)),
          sugar: Number((Number(n.sugars_100g) || 0).toFixed(1)),
          sodiumMg: Math.round((Number(n.sodium_100g) || 0) * 1000),
        },
        defaultServing: { unit: 'serving', label: '1 serving (50g)', grams: 50 },
        servingOptions: [
          { unit: 'serving', label: '1 serving (50g)', grams: 50 },
          { unit: 'g', label: 'Grams', grams: 1 },
        ],
        ingredients: p.ingredients_text
          ? p.ingredients_text
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 8)
          : ['Packaged food product'],
        imageUrl: p.image_small_url || '/src/assets/images/poha_breakfast_bowl_1795681407690.jpg',
        sourceLabel: 'Open Food Facts',
      };
    });

  setCached(cacheKey, items);
  return items;
}

export async function lookupBarcodeOpenFoodFacts(barcode: string): Promise<FoodDatabaseItem | null> {
  const clean = barcode.replace(/[^0-9]/g, '');
  if (!clean) return null;
  const cacheKey = `off_barcode:${clean}`;
  const cached = getCached<FoodDatabaseItem | null>(cacheKey);
  if (cached !== null) return cached;

  const url = `https://world.openfoodfacts.org/api/v2/product/${clean}.json?fields=code,product_name,brands,nutriments,image_small_url,ingredients_text`;
  const res = await fetchWithTimeout(url, 6000);
  if (!res.ok) return null;

  const json = (await res.json()) as {
    status?: number;
    product?: {
      code?: string;
      product_name?: string;
      brands?: string;
      image_small_url?: string;
      ingredients_text?: string;
      nutriments?: Record<string, number | undefined>;
    };
  };

  if (json.status !== 1 || !json.product?.product_name) {
    return null;
  }

  const p = json.product;
  const n = p.nutriments ?? {};
  const productName = String(p.product_name);
  const item: FoodDatabaseItem = {
    id: `off_${p.code || clean}`,
    name: p.brands ? `${productName} (${p.brands.split(',')[0]})` : productName,
    aliases: [productName.toLowerCase(), clean],
    category: 'Packaged Foods',
    region: 'Barcode Product',
    cuisine: 'International',
    dietaryTags: ['vegetarian'],
    per100g: {
      calories: Math.round(Number(n['energy-kcal_100g']) || 0),
      protein: Number((Number(n.proteins_100g) || 0).toFixed(1)),
      carbs: Number((Number(n.carbohydrates_100g) || 0).toFixed(1)),
      fat: Number((Number(n.fat_100g) || 0).toFixed(1)),
      fiber: Number((Number(n.fiber_100g) || 0).toFixed(1)),
      sugar: Number((Number(n.sugars_100g) || 0).toFixed(1)),
      sodiumMg: Math.round((Number(n.sodium_100g) || 0) * 1000),
    },
    defaultServing: { unit: 'serving', label: '1 serving (50g)', grams: 50 },
    servingOptions: [
      { unit: 'serving', label: '1 serving (50g)', grams: 50 },
      { unit: 'g', label: 'Grams', grams: 1 },
    ],
    ingredients: p.ingredients_text
      ? p.ingredients_text.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 8)
      : ['Packaged food item'],
    imageUrl: p.image_small_url || '/src/assets/images/poha_breakfast_bowl_1795681407690.jpg',
    sourceLabel: 'Open Food Facts Barcode',
  };

  setCached(cacheKey, item);
  return item;
}

/**
 * USDA FoodData Central API (Free public domain nutrition database; DEMO_KEY fallback)
 */
export async function searchUsdaFoods(query: string): Promise<FoodDatabaseItem[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const cacheKey = `usda:${trimmed.toLowerCase()}`;
  const cached = getCached<FoodDatabaseItem[]>(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.USDA_API_KEY || 'DEMO_KEY';
  const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(
    apiKey,
  )}&query=${encodeURIComponent(trimmed)}&pageSize=6`;

  const res = await fetchWithTimeout(url, 6000);
  if (!res.ok) {
    throw new Error(`USDA FoodData Central returned status ${res.status}`);
  }

  const json = (await res.json()) as {
    foods?: Array<{
      fdcId: number;
      description: string;
      foodCategory?: string;
      foodNutrients?: Array<{ nutrientName: string; value: number; unitName: string }>;
    }>;
  };

  const items: FoodDatabaseItem[] = (json.foods ?? []).slice(0, 5).map((f) => {
    const findN = (keyword: string) =>
      f.foodNutrients?.find((n) => n.nutrientName.toLowerCase().includes(keyword))?.value ?? 0;

    return {
      id: `usda_${f.fdcId}`,
      name: f.description,
      aliases: [f.description.toLowerCase()],
      category: 'Staples & Grains',
      region: 'USDA Standard Reference',
      cuisine: 'International',
      dietaryTags: ['vegetarian'],
      per100g: {
        calories: Math.round(findN('energy')),
        protein: Number(findN('protein').toFixed(1)),
        carbs: Number(findN('carbohydrate').toFixed(1)),
        fat: Number(findN('total lipid').toFixed(1)),
        fiber: Number(findN('fiber').toFixed(1)),
        sugar: Number(findN('sugars').toFixed(1)),
        sodiumMg: Math.round(findN('sodium')),
      },
      defaultServing: { unit: 'serving', label: '1 serving (100g)', grams: 100 },
      servingOptions: [
        { unit: 'g', label: 'Grams', grams: 1 },
        { unit: 'serving', label: '1 serving (100g)', grams: 100 },
      ],
      ingredients: [f.description],
      imageUrl: '/src/assets/images/paneer_tikka_bowl_1795681407751.jpg',
      sourceLabel: 'USDA FoodData Central',
    };
  });

  setCached(cacheKey, items);
  return items;
}

export interface ExternalMealSummary {
  id: string;
  title: string;
  area: string;
  category: string;
  instructions: string;
  thumbnail: string;
  ingredients: Array<{ item: string; amount: string }>;
}

/**
 * TheMealDB Free API — Indian cuisine recipe discovery
 */
export async function fetchIndianMealsFromMealDb(): Promise<ExternalMealSummary[]> {
  const cacheKey = 'themealdb:indian_list';
  const cached = getCached<ExternalMealSummary[]>(cacheKey);
  if (cached) return cached;

  const listRes = await fetchWithTimeout(
    'https://www.themealdb.com/api/json/v1/1/filter.php?a=Indian',
    6000,
  );
  if (!listRes.ok) {
    throw new Error(`TheMealDB returned status ${listRes.status}`);
  }
  const listJson = (await listRes.json()) as {
    meals?: Array<{ idMeal: string; strMeal: string; strMealThumb: string }>;
  };

  const topMeals = (listJson.meals ?? []).slice(0, 6);
  const detailed = await Promise.all(
    topMeals.map(async (m) => {
      try {
        const dRes = await fetchWithTimeout(
          `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(m.idMeal)}`,
          5000,
        );
        if (!dRes.ok) return null;
        const dJson = (await dRes.json()) as { meals?: Array<Record<string, string | null>> };
        const meal = dJson.meals?.[0];
        if (!meal) return null;
        const ingredients: Array<{ item: string; amount: string }> = [];
        for (let i = 1; i <= 20; i++) {
          const ing = meal[`strIngredient${i}`]?.trim();
          const meas = meal[`strMeasure${i}`]?.trim() ?? '';
          if (ing) ingredients.push({ item: ing, amount: meas || 'to taste' });
        }
        return {
          id: `mealdb_${meal.idMeal}`,
          title: meal.strMeal || m.strMeal,
          area: meal.strArea || 'Indian',
          category: meal.strCategory || 'Indian',
          instructions: meal.strInstructions || '',
          thumbnail: meal.strMealThumb || m.strMealThumb,
          ingredients,
        };
      } catch {
        return null;
      }
    }),
  );

  const valid = detailed.filter((x): x is ExternalMealSummary => x !== null);
  setCached(cacheKey, valid);
  return valid;
}
