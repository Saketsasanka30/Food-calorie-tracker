import React, { useMemo, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Pencil,
  Plus,
} from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { formatDateKey, getGreetingForHour } from '../shared/nutritionEngine.ts';
import type { MealEntry, MealType } from '../shared/types.ts';
import { CalorieRing } from './CalorieRing.tsx';
import { EditMealModal } from './EditMealModal.tsx';
import { FoodImage } from './FoodImage.tsx';

interface HomeDashboardProps {
  onOpenScanner: () => void;
  onOpenSearch: (mealType?: MealType) => void;
  onOpenDiary: () => void;
}

const MEAL_SECTIONS: Array<{ key: MealType; label: string; hint: string }> = [
  { key: 'breakfast', label: 'Breakfast', hint: 'Morning fuel' },
  { key: 'lunch', label: 'Lunch', hint: 'Midday nourishment' },
  { key: 'dinner', label: 'Dinner', hint: 'Evening balance' },
  { key: 'snacks', label: 'Snacks', hint: 'Between meals' },
];

export function HomeDashboard({
  onOpenScanner,
  onOpenSearch,
  onOpenDiary,
}: HomeDashboardProps) {
  const {
    profile,
    meals,
    dailyMetrics,
    selectedDateKey,
    setSelectedDateKey,
    updateMeal,
    deleteMeal,
    updateWaterOrWeight,
    isDemoMode,
    signIn,
  } = useNutrition();

  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null);

  const dayMeals = useMemo(
    () => meals.filter((m) => m.dateKey === selectedDateKey),
    [meals, selectedDateKey],
  );

  const totals = useMemo(() => {
    return dayMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: Number((acc.protein + (m.protein || 0)).toFixed(1)),
        carbs: Number((acc.carbs + (m.carbs || 0)).toFixed(1)),
        fat: Number((acc.fat + (m.fat || 0)).toFixed(1)),
        fiber: Number((acc.fiber + (m.fiber || 0)).toFixed(1)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
    );
  }, [dayMeals]);

  const waterMl = dailyMetrics[selectedDateKey]?.waterMl ?? 0;

  const shiftDate = (delta: number) => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + delta);
    setSelectedDateKey(formatDateKey(dt));
  };

  const formattedDate = useMemo(() => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const today = formatDateKey(new Date());
    const prefix = selectedDateKey === today ? 'Today · ' : '';
    return (
      prefix +
      dt.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
      })
    );
  }, [selectedDateKey]);

  const greeting = getGreetingForHour();
  const firstName = profile.displayName.split(' ')[0] || 'Friend';

  return (
    <div className="space-y-6 pb-8">
      {/* Greeting + Date Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9A9288]">{formattedDate}</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917] tracking-tight mt-1">
            {greeting}, {firstName}
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center bg-[#F2ECE3] rounded-xl p-1">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              aria-label="Previous day"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/80 text-[#6B655E] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDateKey(formatDateKey(new Date()))}
              className="px-3 py-1.5 text-xs font-medium text-[#1C1917] whitespace-nowrap"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              aria-label="Next day"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/80 text-[#6B655E] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#E69A76] hover:bg-[#D27E58] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Camera className="w-4 h-4" />
            Scan meal
          </button>
        </div>
      </div>

      {isDemoMode && (
        <div className="bg-[#F9EAE1] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[#5A4235] leading-relaxed">
            Exploring with sample Indian meals. Sign in with Google to save your personal diary and sync across devices.
          </p>
          <button
            type="button"
            onClick={signIn}
            className="self-start sm:self-auto min-h-[38px] px-4 py-1.5 rounded-xl bg-[#1C1917] text-white text-xs font-medium whitespace-nowrap shrink-0 hover:bg-black transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      )}

      {/* Primary Hero Card: Calorie Progress + Macro Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-[0_2px_18px_rgba(28,25,23,0.04)] border border-black/[0.04] flex flex-col sm:flex-row items-center gap-6 justify-between">
          <div className="shrink-0">
            <CalorieRing consumed={totals.calories} goal={profile.calorieGoal} />
          </div>

          <div className="flex-1 w-full space-y-5">
            <div className="grid grid-cols-3 gap-3 border-b border-black/[0.06] pb-4">
              <div>
                <div className="text-xs text-[#9A9288]">Consumed</div>
                <div className="text-lg font-semibold tabular-nums text-[#1C1917] mt-0.5">
                  {totals.calories.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#6B655E]">kcal</div>
              </div>
              <div>
                <div className="text-xs text-[#9A9288]">Goal</div>
                <div className="text-lg font-semibold tabular-nums text-[#1C1917] mt-0.5">
                  {profile.calorieGoal.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#6B655E]">kcal</div>
              </div>
              <div>
                <div className="text-xs text-[#9A9288]">Remaining</div>
                <div className="text-lg font-semibold tabular-nums text-[#D27E58] mt-0.5">
                  {Math.max(0, profile.calorieGoal - totals.calories).toLocaleString()}
                </div>
                <div className="text-[11px] text-[#6B655E]">kcal</div>
              </div>
            </div>

            <div className="space-y-3">
              <MacroBar label="Protein" value={totals.protein} goal={profile.proteinGoal} color="#5D8B74" />
              <MacroBar label="Carbs" value={totals.carbs} goal={profile.carbsGoal} color="#D99B52" />
              <MacroBar label="Fat" value={totals.fat} goal={profile.fatGoal} color="#E69A76" />
              <MacroBar label="Fiber" value={totals.fiber} goal={profile.fiberGoal} color="#7C8A9E" />
            </div>
          </div>
        </div>

        {/* Quick Actions & Hydration Card */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[#F2ECE3] rounded-3xl p-6">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-medium text-[#1C1917]">Hydration & Quick Log</h2>
                <p className="text-xs text-[#6B655E] mt-0.5 tabular-nums">
                  {waterMl} ml · Goal {profile.waterGoalMl} ml
                </p>
              </div>
              <Droplets className="w-5 h-5 text-[#5D8B74]" />
            </div>

            <div className="w-full h-2.5 bg-white/80 rounded-full overflow-hidden mt-4">
              <div
                className="h-full bg-[#5D8B74] rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((waterMl / Math.max(1, profile.waterGoalMl)) * 100))}%` }}
              />
            </div>

            <div className="flex items-center gap-2 mt-3">
              {[250, 500].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => updateWaterOrWeight(selectedDateKey, { waterMl: waterMl + ml })}
                  className="flex-1 min-h-[40px] py-2 px-3 rounded-xl bg-white text-xs font-medium text-[#1C1917] hover:bg-white/80 transition-colors tabular-nums"
                >
                  + {ml} ml
                </button>
              ))}
              {waterMl > 0 && (
                <button
                  type="button"
                  onClick={() => updateWaterOrWeight(selectedDateKey, { waterMl: Math.max(0, waterMl - 250) })}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-white/60 text-xs font-medium text-[#6B655E] hover:bg-white transition-colors"
                >
                  - 250
                </button>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-black/[0.06] flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenSearch()}
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-[#1C1917] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-black transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add food
            </button>
            <button
              type="button"
              onClick={onOpenDiary}
              className="min-h-[44px] py-2.5 px-4 rounded-xl bg-white text-[#1C1917] text-sm font-medium hover:bg-white/80 transition-colors"
            >
              Full diary
            </button>
          </div>
        </div>
      </div>

      {/* Meal Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {MEAL_SECTIONS.map((section) => {
          const items = dayMeals.filter((m) => m.mealType === section.key);
          const sectionCalories = items.reduce((sum, item) => sum + item.calories, 0);

          return (
            <section
              key={section.key}
              className="bg-white rounded-3xl p-5 shadow-[0_2px_16px_rgba(28,25,23,0.03)] border border-black/[0.04]"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-serif text-lg font-medium text-[#1C1917]">{section.label}</h2>
                  <p className="text-xs text-[#9A9288] tabular-nums">
                    {items.length > 0 ? `${sectionCalories} kcal · ${items.length} item${items.length > 1 ? 's' : ''}` : section.hint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenSearch(section.key)}
                  aria-label={`Add food to ${section.label}`}
                  className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-[#F2ECE3] hover:bg-[#F9EAE1] text-[#1C1917] text-xs font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {items.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF7F2] px-4 py-5 text-center">
                  <p className="text-xs text-[#9A9288]">Nothing logged for {section.label.toLowerCase()} yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-black/[0.05]">
                  {items.map((item) => (
                    <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3.5">
                      <FoodImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-14 h-14 rounded-2xl shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-sm font-medium text-[#1C1917] truncate">{item.name}</h3>
                          <span className="text-sm font-semibold tabular-nums text-[#1C1917] shrink-0">
                            {item.calories} kcal
                          </span>
                        </div>
                        <div className="text-xs text-[#9A9288] mt-0.5 truncate tabular-nums">
                          {item.timeLabel || 'Logged'} · {item.portionLabel || `${item.weightGrams}g`}
                        </div>
                        <div className="text-[11px] text-[#6B655E] mt-1 tabular-nums">
                          P {item.protein}g · C {item.carbs}g · F {item.fat}g
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingMeal(item)}
                        aria-label={`Edit ${item.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6B655E] hover:bg-[#F2ECE3] hover:text-[#1C1917] transition-colors shrink-0"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {editingMeal && (
        <EditMealModal
          meal={editingMeal}
          onClose={() => setEditingMeal(null)}
          onSave={updateMeal}
          onDelete={deleteMeal}
        />
      )}
    </div>
  );
}

function MacroBar({
  label,
  value,
  goal,
  color,
}: {
  label: string;
  value: number;
  goal: number;
  color: string;
}) {
  const pct = Math.min(100, Math.round((value / Math.max(1, goal)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium text-[#1C1917]">{label}</span>
        <span className="text-[#6B655E] tabular-nums">
          {value}g / {goal}g
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-[#F2ECE3] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
