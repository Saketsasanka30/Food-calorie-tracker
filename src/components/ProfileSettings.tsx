import React, { useEffect, useState } from 'react';
import { Check, KeyRound, LogOut, Smartphone, Sparkles } from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { calculatePersonalizedTargets } from '../shared/nutritionEngine.ts';
import type { ActivityLevel, DietaryPreference, GoalType } from '../shared/types.ts';
import { ApiKeysModal } from './ApiKeysModal.tsx';
import { MobileTransferModal } from './MobileTransferModal.tsx';

export function ProfileSettings() {
  const { user, profile, isDemoMode, signIn, signOut, updateProfile } = useNutrition();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [age, setAge] = useState(profile.age);
  const [sex, setSex] = useState<'female' | 'male' | 'other'>(profile.sex);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [goalWeightKg, setGoalWeightKg] = useState(profile.goalWeightKg);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);
  const [goalType, setGoalType] = useState<GoalType>(profile.goalType);
  const [dietaryPreference, setDietaryPreference] = useState<DietaryPreference>(profile.dietaryPreference);
  const [allergiesText, setAllergiesText] = useState(profile.allergies.join(', '));
  const [calorieGoal, setCalorieGoal] = useState(profile.calorieGoal);
  const [proteinGoal, setProteinGoal] = useState(profile.proteinGoal);
  const [waterGoalMl, setWaterGoalMl] = useState(profile.waterGoalMl);
  const [units, setUnits] = useState<'metric' | 'imperial'>(profile.units);
  const [notificationsEnabled, setNotificationsEnabled] = useState(profile.notificationsEnabled);
  const [saving, setSaving] = useState(false);
  const [mobileTransferOpen, setMobileTransferOpen] = useState(false);
  const [apiKeysOpen, setApiKeysOpen] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setAge(profile.age);
    setSex(profile.sex);
    setHeightCm(profile.heightCm);
    setWeightKg(profile.weightKg);
    setGoalWeightKg(profile.goalWeightKg);
    setActivityLevel(profile.activityLevel);
    setGoalType(profile.goalType);
    setDietaryPreference(profile.dietaryPreference);
    setAllergiesText(profile.allergies.join(', '));
    setCalorieGoal(profile.calorieGoal);
    setProteinGoal(profile.proteinGoal);
    setWaterGoalMl(profile.waterGoalMl);
    setUnits(profile.units);
    setNotificationsEnabled(profile.notificationsEnabled);
  }, [profile]);

  const computed = calculatePersonalizedTargets({
    age,
    sex,
    heightCm,
    weightKg,
    activityLevel,
    goalType,
  });

  const applyRecommendedTargets = () => {
    setCalorieGoal(computed.calorieGoal);
    setProteinGoal(computed.proteinGoal);
    setWaterGoalMl(computed.waterGoalMl);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const allergies = allergiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 15);
      await updateProfile({
        displayName: displayName.trim() || 'Friend',
        age,
        sex,
        heightCm,
        weightKg,
        goalWeightKg,
        activityLevel,
        goalType,
        dietaryPreference,
        allergies,
        calorieGoal,
        proteinGoal,
        carbsGoal: computed.carbsGoal,
        fatGoal: computed.fatGoal,
        fiberGoal: computed.fiberGoal,
        waterGoalMl,
        units,
        notificationsEnabled,
        onboardingCompleted: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#9A9288]">Personalization & Account</p>
          <h1 className="font-serif text-3xl font-medium text-[#1C1917] mt-1">Profile & settings</h1>
        </div>
        {isDemoMode ? (
          <button
            type="button"
            onClick={signIn}
            className="self-start sm:self-auto min-h-[44px] px-5 py-2 rounded-xl bg-[#1C1917] text-white text-sm font-medium hover:bg-black transition-colors"
          >
            Sign in with Google
          </button>
        ) : (
          <button
            type="button"
            onClick={signOut}
            className="self-start sm:self-auto min-h-[44px] px-4 py-2 rounded-xl bg-[#F2ECE3] text-[#1C1917] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#E8DFD3] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out ({user?.email})
          </button>
        )}
      </div>

      {/* Quick Setup Cards for Mobile Transfer & APIs */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setMobileTransferOpen(true)}
          className="p-3.5 bg-white rounded-2xl border border-black/[0.05] shadow-xs text-left hover:shadow-sm transition-all group"
        >
          <div className="w-8 h-8 rounded-xl bg-orange-50 text-[#FF6A3D] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
            <Smartphone className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold text-[#18181B]">Redmi Note 13 Pro</p>
          <p className="text-[10px] text-[#8E877F]">Transfer & PWA Install</p>
        </button>

        <button
          type="button"
          onClick={() => setApiKeysOpen(true)}
          className="p-3.5 bg-white rounded-2xl border border-black/[0.05] shadow-xs text-left hover:shadow-sm transition-all group"
        >
          <div className="w-8 h-8 rounded-xl bg-gray-100 text-[#18181B] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
            <KeyRound className="w-4 h-4 text-[#FF6A3D]" />
          </div>
          <p className="text-xs font-bold text-[#18181B]">API Keys & Public APIs</p>
          <p className="text-[10px] text-[#8E877F]">OpenFood, USDA, Gemini</p>
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-black/[0.04] space-y-5">
          <h2 className="font-serif text-xl font-medium text-[#1C1917]">Body metrics & preferences</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Display name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Sex (for BMR calculation)</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as 'female' | 'male' | 'other')}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3 py-2.5 text-sm"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Age (years)</label>
              <input
                type="number"
                min="13"
                max="110"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Height (cm)</label>
              <input
                type="number"
                min="80"
                max="250"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Current weight (kg)</label>
              <input
                type="number"
                step="0.5"
                min="25"
                max="300"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Goal weight (kg)</label>
              <input
                type="number"
                step="0.5"
                min="25"
                max="300"
                value={goalWeightKg}
                onChange={(e) => setGoalWeightKg(Number(e.target.value))}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Activity level</label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3 py-2.5 text-sm"
              >
                <option value="sedentary">Sedentary (desk work)</option>
                <option value="light">Light (1-3 workouts/wk)</option>
                <option value="moderate">Moderate (3-5 workouts/wk)</option>
                <option value="active">Active (6-7 workouts/wk)</option>
                <option value="very_active">Very active (athlete / physical job)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#6B655E] mb-1.5">Primary goal</label>
              <select
                value={goalType}
                onChange={(e) => setGoalType(e.target.value as GoalType)}
                className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3 py-2.5 text-sm"
              >
                <option value="lose_weight">Lose weight (safe deficit)</option>
                <option value="maintain">Maintain weight</option>
                <option value="gain_weight">Gain weight</option>
                <option value="improve_nutrition">Improve nutrition</option>
                <option value="increase_protein">Increase protein</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#6B655E] mb-1.5">Dietary preference</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-[#F2ECE3] p-1 rounded-xl">
              {(
                [
                  { id: 'vegetarian', label: 'Vegetarian' },
                  { id: 'vegan', label: 'Vegan' },
                  { id: 'eggitarian', label: 'Eggitarian' },
                  { id: 'non_vegetarian', label: 'Non-Veg' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDietaryPreference(opt.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors ${
                    dietaryPreference === opt.id ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#6B655E] mb-1.5">Allergies (comma separated)</label>
            <input
              type="text"
              value={allergiesText}
              onChange={(e) => setAllergiesText(e.target.value)}
              placeholder="e.g. Peanuts, Shellfish, Lactose"
              className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Right: Calculated BMR/TDEE & Manual Target Overrides */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#F2ECE3] rounded-3xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-medium text-[#1C1917]">Smart calorie planner</h2>
                <p className="text-xs text-[#6B655E] mt-0.5 tabular-nums">
                  Estimated BMR {computed.bmr} kcal · TDEE {computed.tdee} kcal
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-[#D27E58] shrink-0" />
            </div>

            <button
              type="button"
              onClick={applyRecommendedTargets}
              className="w-full min-h-[40px] py-2 px-3.5 rounded-xl bg-white text-xs font-medium text-[#1C1917] hover:bg-white/80 transition-colors"
            >
              Apply recommended ({computed.calorieGoal} kcal · {computed.proteinGoal}g protein)
            </button>

            <div className="space-y-3 pt-2 border-t border-black/[0.06]">
              <div>
                <label className="block text-xs text-[#6B655E] mb-1">Daily calorie goal (kcal)</label>
                <input
                  type="number"
                  min="900"
                  max="6000"
                  value={calorieGoal}
                  onChange={(e) => setCalorieGoal(Number(e.target.value))}
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6B655E] mb-1">Daily protein target (g)</label>
                <input
                  type="number"
                  min="20"
                  max="400"
                  value={proteinGoal}
                  onChange={(e) => setProteinGoal(Number(e.target.value))}
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6B655E] mb-1">Daily water goal (ml)</label>
                <input
                  type="number"
                  step="100"
                  min="500"
                  max="8000"
                  value={waterGoalMl}
                  onChange={(e) => setWaterGoalMl(Number(e.target.value))}
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-black/[0.04] space-y-4">
            <h2 className="font-serif text-lg font-medium text-[#1C1917]">App settings</h2>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#1C1917]">Measurement units</span>
              <div className="inline-flex bg-[#F2ECE3] p-1 rounded-xl">
                {(['metric', 'imperial'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnits(u)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
                      units === u ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-[#1C1917]">Meal & hydration reminders</span>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="w-5 h-5 accent-[#E69A76]"
              />
            </label>

            <p className="text-xs text-[#9A9288] leading-relaxed">
              Privacy: All meals, AI scans, and biometrics are stored isolated under your verified account.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[48px] py-3 rounded-2xl bg-[#1C1917] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Check className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save profile & targets'}
            </button>
          </div>
        </div>
      </form>

      <MobileTransferModal
        isOpen={mobileTransferOpen}
        onClose={() => setMobileTransferOpen(false)}
      />

      <ApiKeysModal
        isOpen={apiKeysOpen}
        onClose={() => setApiKeysOpen(false)}
      />
    </div>
  );
}
