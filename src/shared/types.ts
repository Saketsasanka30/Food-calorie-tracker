export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export type FoodUnit =
  | 'g'
  | 'ml'
  | 'serving'
  | 'piece'
  | 'cup'
  | 'plate'
  | 'bowl'
  | 'katori'
  | 'tbsp'
  | 'tsp';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type GoalType =
  | 'lose_weight'
  | 'maintain'
  | 'gain_weight'
  | 'improve_nutrition'
  | 'increase_protein';

export type DietaryPreference =
  | 'vegetarian'
  | 'vegan'
  | 'eggitarian'
  | 'non_vegetarian';

export type MealSource =
  | 'ai_scan'
  | 'database'
  | 'recipe'
  | 'manual'
  | 'open_food_facts';

export interface MacroPer100g {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodiumMg: number;
}

export interface ServingOption {
  unit: FoodUnit;
  label: string;
  grams: number;
}

export interface FoodDatabaseItem {
  id: string;
  name: string;
  aliases: string[];
  category:
    | 'South Indian'
    | 'North Indian'
    | 'Indian Snacks'
    | 'Indian Desserts'
    | 'Beverages'
    | 'Regional Specialties'
    | 'Fruits & Vegetables'
    | 'Staples & Grains'
    | 'Dairy, Eggs & Meat'
    | 'Packaged Foods';
  region: string;
  cuisine: 'Indian' | 'International';
  dietaryTags: DietaryPreference[];
  per100g: MacroPer100g;
  defaultServing: ServingOption;
  servingOptions: ServingOption[];
  ingredients: string[];
  imageUrl: string;
  sourceLabel: string;
  popular?: boolean;
  trending?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  age: number;
  sex: 'female' | 'male' | 'other';
  heightCm: number;
  weightKg: number;
  goalWeightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  dietaryPreference: DietaryPreference;
  allergies: string[];
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  fiberGoal: number;
  waterGoalMl: number;
  units: 'metric' | 'imperial';
  notificationsEnabled: boolean;
  onboardingCompleted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MealEntry {
  id: string;
  userId: string;
  dateKey: string;
  mealType: MealType;
  name: string;
  indianCategory?: string;
  cuisine?: string;
  portionLabel?: string;
  unit: FoodUnit;
  quantity: number;
  weightGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar?: number;
  sodiumMg?: number;
  confidence?: number;
  ingredients?: string[];
  imageUrl?: string;
  source: MealSource;
  timeLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScanComponent {
  id: string;
  name: string;
  indianAlias?: string;
  category: string;
  cuisine: string;
  portionLabel: string;
  unit: FoodUnit;
  quantity: number;
  estimatedWeightGrams: number;
  per100g: MacroPer100g;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodiumMg: number;
  confidence: number;
  ingredients: string[];
  matchedDbId?: string;
  isEstimateUncertain?: boolean;
  included: boolean;
}

export interface ScanAnalysisResult {
  isFoodDetected: boolean;
  dishTitle: string;
  cuisine: string;
  foodCategory: string;
  overallConfidence: number;
  summary: string;
  warnings: string[];
  modelUsed: string;
  components: ScanComponent[];
}

export interface RecipeItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'South Indian' | 'North Indian' | 'High-Protein' | 'Low-Calorie' | 'Snacks' | 'Breakfast';
  mealTypes: MealType[];
  region: string;
  dietaryTags: DietaryPreference[];
  prepTimeMins: number;
  cookTimeMins: number;
  difficulty: 'Easy' | 'Medium' | 'Chef';
  rating: number;
  servings: number;
  servingWeightGrams: number;
  perServing: MacroPer100g;
  ingredients: Array<{
    item: string;
    amount: string;
  }>;
  instructions: string[];
  imageUrl: string;
  trending?: boolean;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  itemType: 'recipe' | 'food';
  itemId: string;
  title: string;
  calories: number;
  protein: number;
  imageUrl?: string;
  createdAt?: unknown;
}

export interface DailyMetricLog {
  id: string;
  userId: string;
  dateKey: string;
  weightKg?: number;
  waterMl: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScanRecord {
  id: string;
  userId: string;
  dishTitle: string;
  cuisine?: string;
  totalCalories: number;
  componentsCount: number;
  confidence: number;
  createdAt?: unknown;
}
