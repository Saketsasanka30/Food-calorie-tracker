import React, { createContext, useContext, useState } from 'react';
import * as Haptics from 'expo-haptics';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface MobileMealEntry {
  id: string;
  mealType: MealType;
  name: string;
  portionLabel: string;
  weightGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  timeLabel: string;
}

export interface MobileProfile {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  goalWeightKg: number;
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  waterGoalMl: number;
  dietaryPreference: string;
}

interface MobileNutritionContextValue {
  profile: MobileProfile;
  meals: MobileMealEntry[];
  waterMl: number;
  addWater: (deltaMl: number) => void;
  addMeal: (meal: Omit<MobileMealEntry, 'id' | 'timeLabel'>) => void;
  deleteMeal: (id: string) => void;
  updateProfile: (patch: Partial<MobileProfile>) => void;
}

const MobileNutritionContext = createContext<MobileNutritionContextValue | null>(null);

export function MobileNutritionProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<MobileProfile>({
    name: 'Ananya',
    age: 27,
    heightCm: 165,
    weightKg: 62,
    goalWeightKg: 58,
    calorieGoal: 2000,
    proteinGoal: 85,
    carbsGoal: 240,
    fatGoal: 62,
    waterGoalMl: 2400,
    dietaryPreference: 'Vegetarian',
  });

  const [meals, setMeals] = useState<MobileMealEntry[]>([
    {
      id: 'm1',
      mealType: 'breakfast',
      name: 'Steamed Idli & Sambar',
      portionLabel: '3 idlis + 1 katori sambar',
      weightGrams: 270,
      calories: 278,
      protein: 9.8,
      carbs: 51.6,
      fat: 2.8,
      fiber: 5.4,
      timeLabel: '08:30 AM',
    },
    {
      id: 'm2',
      mealType: 'lunch',
      name: 'Yellow Dal Tadka, 2 Chapatis & Palak Paneer',
      portionLabel: '1 balanced thali',
      weightGrams: 460,
      calories: 562,
      protein: 24.6,
      carbs: 69.4,
      fat: 18.2,
      fiber: 11.8,
      timeLabel: '01:15 PM',
    },
  ]);

  const [waterMl, setWaterMl] = useState(1250);

  const addWater = (deltaMl: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    setWaterMl((prev) => Math.max(0, prev + deltaMl));
  };

  const addMeal = (meal: Omit<MobileMealEntry, 'id' | 'timeLabel'>) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMeals((prev) => [{ ...meal, id: `m_${Date.now()}`, timeLabel }, ...prev]);
  };

  const deleteMeal = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    setMeals((prev) => prev.filter((m) => m.id !== id));
  };

  const updateProfile = (patch: Partial<MobileProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  return (
    <MobileNutritionContext.Provider
      value={{ profile, meals, waterMl, addWater, addMeal, deleteMeal, updateProfile }}
    >
      {children}
    </MobileNutritionContext.Provider>
  );
}

export function useMobileNutrition() {
  const ctx = useContext(MobileNutritionContext);
  if (!ctx) throw new Error('useMobileNutrition must be inside MobileNutritionProvider');
  return ctx;
}
