const DEFAULT_API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000';

export interface MobileScanComponent {
  id: string;
  name: string;
  category: string;
  cuisine: string;
  portionLabel: string;
  unit: string;
  quantity: number;
  estimatedWeightGrams: number;
  per100g: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  confidence: number;
  ingredients: string[];
  included: boolean;
}

export interface MobileScanResult {
  isFoodDetected: boolean;
  dishTitle: string;
  cuisine: string;
  overallConfidence: number;
  summary: string;
  warnings: string[];
  components: MobileScanComponent[];
}

export async function analyzeFoodPhoto(
  imageBase64: string,
  hint?: string,
): Promise<MobileScanResult> {
  const response = await fetch(`${DEFAULT_API_BASE}/api/ai/analyze-food`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64,
      mimeType: 'image/jpeg',
      hint,
    }),
  });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.error || 'AI food recognition failed.');
  }
  return json as MobileScanResult;
}

export async function searchFoodsApi(query: string) {
  const response = await fetch(
    `${DEFAULT_API_BASE}/api/foods/search?q=${encodeURIComponent(query)}&external=true`,
  );
  if (!response.ok) {
    throw new Error('Failed to search food database');
  }
  return response.json();
}
