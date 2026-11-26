import type {
  ActivityLevel,
  FoodUnit,
  GoalType,
  MacroPer100g,
  ServingOption,
} from './types.ts';

export const STANDARD_UNIT_GRAMS: Record<FoodUnit, number> = {
  g: 1,
  ml: 1,
  serving: 150,
  piece: 45,
  cup: 180,
  plate: 320,
  bowl: 220,
  katori: 150,
  tbsp: 15,
  tsp: 5,
};

export function roundMacro(val: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round((Number.isFinite(val) ? val : 0) * factor) / factor;
}

export function resolveWeightGrams(
  unit: FoodUnit,
  quantity: number,
  servingOptions?: ServingOption[],
): number {
  const safeQty = Math.max(0.05, Number.isFinite(quantity) ? quantity : 1);
  if (unit === 'g' || unit === 'ml') {
    return roundMacro(safeQty, 1);
  }
  const matchedOption = servingOptions?.find((opt) => opt.unit === unit);
  const unitWeight = matchedOption ? matchedOption.grams : STANDARD_UNIT_GRAMS[unit] ?? 100;
  return roundMacro(safeQty * unitWeight, 1);
}

export function calculateNutritionFromPer100g(
  per100g: MacroPer100g,
  weightGrams: number,
): MacroPer100g {
  const safeGrams = Math.max(1, Number.isFinite(weightGrams) ? weightGrams : 100);
  const multiplier = safeGrams / 100;
  return {
    calories: Math.round(per100g.calories * multiplier),
    protein: roundMacro(per100g.protein * multiplier, 1),
    carbs: roundMacro(per100g.carbs * multiplier, 1),
    fat: roundMacro(per100g.fat * multiplier, 1),
    fiber: roundMacro(per100g.fiber * multiplier, 1),
    sugar: roundMacro((per100g.sugar ?? 0) * multiplier, 1),
    sodiumMg: Math.round((per100g.sodiumMg ?? 0) * multiplier),
  };
}

export function derivePer100gFromMeasured(
  measured: MacroPer100g,
  weightGrams: number,
): MacroPer100g {
  const safeGrams = Math.max(1, Number.isFinite(weightGrams) ? weightGrams : 100);
  const factor = 100 / safeGrams;
  return {
    calories: roundMacro(measured.calories * factor, 1),
    protein: roundMacro(measured.protein * factor, 2),
    carbs: roundMacro(measured.carbs * factor, 2),
    fat: roundMacro(measured.fat * factor, 2),
    fiber: roundMacro(measured.fiber * factor, 2),
    sugar: roundMacro((measured.sugar ?? 0) * factor, 2),
    sodiumMg: roundMacro((measured.sodiumMg ?? 0) * factor, 1),
  };
}

export interface PersonalizedTargets {
  bmr: number;
  tdee: number;
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  fiberGoal: number;
  waterGoalMl: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculatePersonalizedTargets(params: {
  age: number;
  sex: 'female' | 'male' | 'other';
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
}): PersonalizedTargets {
  const age = Math.min(100, Math.max(15, params.age || 28));
  const heightCm = Math.min(230, Math.max(120, params.heightCm || 168));
  const weightKg = Math.min(220, Math.max(35, params.weightKg || 65));

  // Mifflin-St Jeor Equation
  const sexOffset = params.sex === 'male' ? 5 : params.sex === 'female' ? -161 : -78;
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + sexOffset);
  const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[params.activityLevel] ?? 1.55));

  let delta = 0;
  if (params.goalType === 'lose_weight') delta = -420;
  else if (params.goalType === 'gain_weight') delta = 350;
  else if (params.goalType === 'increase_protein') delta = 0;
  else if (params.goalType === 'improve_nutrition') delta = -100;

  // Enforce safe physiological calorie floor
  const minSafeCalories = params.sex === 'male' ? 1450 : 1250;
  const calorieGoal = Math.max(minSafeCalories, Math.min(4500, Math.round((tdee + delta) / 10) * 10));

  const proteinPerKg =
    params.goalType === 'increase_protein'
      ? 1.7
      : params.goalType === 'lose_weight'
        ? 1.5
        : params.goalType === 'gain_weight'
          ? 1.6
          : 1.25;

  const proteinGoal = Math.max(45, Math.round(weightKg * proteinPerKg));
  const fatCalories = calorieGoal * 0.27;
  const fatGoal = Math.max(35, Math.round(fatCalories / 9));
  const remainingCalories = Math.max(200, calorieGoal - proteinGoal * 4 - fatGoal * 9);
  const carbsGoal = Math.round(remainingCalories / 4);
  const fiberGoal = Math.max(24, Math.round((calorieGoal / 1000) * 14));
  const waterGoalMl = Math.max(2000, Math.min(4500, Math.round((weightKg * 35) / 50) * 50));

  return {
    bmr,
    tdee,
    calorieGoal,
    proteinGoal,
    carbsGoal,
    fatGoal,
    fiberGoal,
    waterGoalMl,
  };
}

export function formatDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getGreetingForHour(hour: number = new Date().getHours()): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
