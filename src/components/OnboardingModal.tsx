import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { calculatePersonalizedTargets } from '../shared/nutritionEngine.ts';
import type { ActivityLevel, DietaryPreference, GoalType } from '../shared/types.ts';

export function OnboardingModal({ onClose }: { onClose: () => void }) {
  const { profile, updateProfile } = useNutrition();
  const [age, setAge] = useState(profile.age);
  const [sex, setSex] = useState<'female' | 'male' | 'other'>(profile.sex);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [goalWeightKg, setGoalWeightKg] = useState(profile.goalWeightKg);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);
  const [goalType, setGoalType] = useState<GoalType>(profile.goalType);
  const [dietaryPreference, setDietaryPreference] = useState<DietaryPreference>(profile.dietaryPreference);
  const [saving, setSaving] = useState(false);

  const preview = calculatePersonalizedTargets({
    age,
    sex,
    heightCm,
    weightKg,
    activityLevel,
    goalType,
  });

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        age,
        sex,
        heightCm,
        weightKg,
        goalWeightKg,
        activityLevel,
        goalType,
        dietaryPreference,
        calorieGoal: preview.calorieGoal,
        proteinGoal: preview.proteinGoal,
        carbsGoal: preview.carbsGoal,
        fatGoal: preview.fatGoal,
        fiberGoal: preview.fiberGoal,
        waterGoalMl: preview.waterGoalMl,
        onboardingCompleted: true,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-lg bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl p-6 shadow-xl border border-black/5 max-h-[92vh] overflow-y-auto safe-bottom">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-xs text-[#9A9288] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#D27E58]" />
              Personalized Nutrition Setup
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#1C1917] mt-0.5">
              Set your daily targets
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-[#F2ECE3]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFinish} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Age</label>
              <input
                type="number"
                min="13"
                max="110"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Sex</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as 'female' | 'male' | 'other')}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Height (cm)</label>
              <input
                type="number"
                min="80"
                max="250"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.5"
                min="25"
                max="300"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Goal weight (kg)</label>
              <input
                type="number"
                step="0.5"
                min="25"
                max="300"
                value={goalWeightKg}
                onChange={(e) => setGoalWeightKg(Number(e.target.value))}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Activity</label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm"
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="active">Active</option>
                <option value="very_active">Very active</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Goal</label>
              <select
                value={goalType}
                onChange={(e) => setGoalType(e.target.value as GoalType)}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm"
              >
                <option value="lose_weight">Lose weight</option>
                <option value="maintain">Maintain weight</option>
                <option value="gain_weight">Gain weight</option>
                <option value="improve_nutrition">Improve nutrition</option>
                <option value="increase_protein">Increase protein</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1">Diet</label>
              <select
                value={dietaryPreference}
                onChange={(e) => setDietaryPreference(e.target.value as DietaryPreference)}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm"
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="eggitarian">Eggitarian</option>
                <option value="non_vegetarian">Non-Vegetarian</option>
              </select>
            </div>
          </div>

          <div className="bg-[#F2ECE3] rounded-2xl p-4 grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-[11px] text-[#6B655E]">Daily Goal</div>
              <div className="font-serif text-xl font-medium tabular-nums">{preview.calorieGoal} kcal</div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B655E]">Protein Target</div>
              <div className="font-serif text-xl font-medium tabular-nums">{preview.proteinGoal}g</div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B655E]">Water Goal</div>
              <div className="font-serif text-xl font-medium tabular-nums">{preview.waterGoalMl} ml</div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[48px] py-3 rounded-2xl bg-[#1C1917] text-white text-sm font-semibold hover:bg-black transition-colors"
          >
            {saving ? 'Saving...' : 'Start tracking with these goals'}
          </button>
        </form>
      </div>
    </div>
  );
}
