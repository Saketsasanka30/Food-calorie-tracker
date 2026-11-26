import React, { useMemo, useState } from 'react';
import { Scale } from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { formatDateKey } from '../shared/nutritionEngine.ts';

export function NutritionAnalytics() {
  const { profile, meals, dailyMetrics, selectedDateKey, updateWaterOrWeight, showToast } = useNutrition();
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const [weightInput, setWeightInput] = useState<string>(String(profile.weightKg));

  const series = useMemo(() => {
    const out: Array<{
      dateKey: string;
      label: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
      weightKg?: number;
    }> = [];

    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = formatDateKey(d);
      const dayMeals = meals.filter((m) => m.dateKey === key);
      const sums = dayMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.protein,
          carbs: acc.carbs + m.carbs,
          fat: acc.fat + m.fat,
          fiber: acc.fiber + m.fiber,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
      );
      out.push({
        dateKey: key,
        label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
        calories: Math.round(sums.calories),
        protein: Number(sums.protein.toFixed(1)),
        carbs: Number(sums.carbs.toFixed(1)),
        fat: Number(sums.fat.toFixed(1)),
        fiber: Number(sums.fiber.toFixed(1)),
        weightKg: dailyMetrics[key]?.weightKg,
      });
    }
    return out;
  }, [meals, dailyMetrics, rangeDays]);

  const activeDays = series.filter((d) => d.calories > 0);
  const avgCalories = activeDays.length
    ? Math.round(activeDays.reduce((s, d) => s + d.calories, 0) / activeDays.length)
    : 0;
  const avgProtein = activeDays.length
    ? Number((activeDays.reduce((s, d) => s + d.protein, 0) / activeDays.length).toFixed(1))
    : 0;
  const avgFiber = activeDays.length
    ? Number((activeDays.reduce((s, d) => s + d.fiber, 0) / activeDays.length).toFixed(1))
    : 0;
  const goalCompletionPct = activeDays.length
    ? Math.min(100, Math.round((avgCalories / Math.max(1, profile.calorieGoal)) * 100))
    : 0;

  const macroTotals = activeDays.reduce(
    (acc, d) => ({
      protein: acc.protein + d.protein,
      carbs: acc.carbs + d.carbs,
      fat: acc.fat + d.fat,
    }),
    { protein: 0, carbs: 0, fat: 0 },
  );
  const totalMacroGrams = Math.max(1, macroTotals.protein + macroTotals.carbs + macroTotals.fat);

  const maxCalorieScale = Math.max(
    profile.calorieGoal * 1.15,
    ...series.map((d) => d.calories),
    1000,
  );

  const weightPoints = series.filter((d) => d.weightKg !== undefined);

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(weightInput);
    if (!Number.isFinite(val) || val < 25 || val > 300) return;
    await updateWaterOrWeight(selectedDateKey, { weightKg: Number(val.toFixed(1)) });
    showToast(`Weight updated to ${val.toFixed(1)} kg`);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#9A9288]">Trends & Progress</p>
          <h1 className="font-serif text-3xl font-medium text-[#1C1917] mt-1">Nutrition analytics</h1>
        </div>
        <div className="inline-flex items-center bg-[#F2ECE3] p-1 rounded-xl self-start sm:self-auto">
          {([7, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRangeDays(days)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                rangeDays === days ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
              }`}
            >
              {days} days
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Avg daily calories" value={`${avgCalories.toLocaleString()} kcal`} sub={`Goal ${profile.calorieGoal} kcal`} />
        <KpiCard label="Goal completion" value={`${goalCompletionPct}%`} sub={`${activeDays.length} active days logged`} />
        <KpiCard label="Avg protein intake" value={`${avgProtein}g`} sub={`Target ${profile.proteinGoal}g / day`} />
        <KpiCard label="Avg fiber intake" value={`${avgFiber}g`} sub={`Target ${profile.fiberGoal}g / day`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Calorie Trend Chart */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-black/[0.04] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-xl font-medium text-[#1C1917]">Calorie trend</h2>
              <p className="text-xs text-[#9A9288] mt-0.5">Daily intake compared against your {profile.calorieGoal} kcal goal</p>
            </div>
          </div>

          <div className="relative h-56 flex items-end gap-2 pt-6">
            {/* Goal reference line */}
            <div
              className="absolute left-0 right-0 border-t border-dashed border-[#D27E58]/60 pointer-events-none"
              style={{ bottom: `${(profile.calorieGoal / maxCalorieScale) * 100}%` }}
            >
              <span className="text-[10px] text-[#D27E58] bg-white px-1 -mt-2.5 inline-block tabular-nums">
                Goal {profile.calorieGoal}
              </span>
            </div>

            {series.map((d) => {
              const heightPct = Math.max(3, Math.round((d.calories / maxCalorieScale) * 100));
              const isToday = d.dateKey === formatDateKey(new Date());
              return (
                <div key={d.dateKey} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      title={`${d.label}: ${d.calories} kcal`}
                      className={`w-full max-w-[34px] rounded-t-xl transition-all duration-300 ${
                        d.calories === 0
                          ? 'bg-[#F2ECE3]'
                          : isToday
                            ? 'bg-[#E69A76]'
                            : 'bg-[#1C1917]/80'
                      }`}
                      style={{ height: `${d.calories === 0 ? 6 : heightPct}%` }}
                    />
                  </div>
                  {rangeDays === 7 && (
                    <span className="text-[10px] text-[#9A9288] mt-2 truncate w-full text-center tabular-nums">
                      {d.label.split(' ')[0]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Macro Balance & Weight Tracking */}
        <div className="lg:col-span-4 space-y-5 flex flex-col">
          <div className="bg-white rounded-3xl p-6 border border-black/[0.04] space-y-4">
            <h2 className="font-serif text-xl font-medium text-[#1C1917]">Macro balance</h2>
            <div className="h-3 rounded-full overflow-hidden flex bg-[#F2ECE3]">
              <div
                style={{ width: `${(macroTotals.protein / totalMacroGrams) * 100}%` }}
                className="bg-[#5D8B74]"
              />
              <div
                style={{ width: `${(macroTotals.carbs / totalMacroGrams) * 100}%` }}
                className="bg-[#D99B52]"
              />
              <div
                style={{ width: `${(macroTotals.fat / totalMacroGrams) * 100}%` }}
                className="bg-[#E69A76]"
              />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6B655E]">Protein</span>
                <span className="font-medium tabular-nums">
                  {Math.round((macroTotals.protein / totalMacroGrams) * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B655E]">Carbohydrates</span>
                <span className="font-medium tabular-nums">
                  {Math.round((macroTotals.carbs / totalMacroGrams) * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B655E]">Fat</span>
                <span className="font-medium tabular-nums">
                  {Math.round((macroTotals.fat / totalMacroGrams) * 100)}%
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#F2ECE3] rounded-3xl p-6 space-y-4 flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-medium text-[#1C1917]">Weight tracking</h2>
                <p className="text-xs text-[#6B655E] tabular-nums">
                  Current {profile.weightKg} kg · Goal {profile.goalWeightKg} kg
                </p>
              </div>
              <Scale className="w-5 h-5 text-[#6B655E]" />
            </div>

            {weightPoints.length > 0 && (
              <div className="flex items-end gap-2 h-16 pt-2">
                {weightPoints.slice(-6).map((wp) => (
                  <div key={wp.dateKey} className="flex-1 bg-white/80 rounded-xl p-2 text-center">
                    <div className="text-xs font-semibold tabular-nums text-[#1C1917]">{wp.weightKg}</div>
                    <div className="text-[10px] text-[#9A9288] truncate">{wp.label.split(' ')[1]}</div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleLogWeight} className="flex items-center gap-2 pt-1">
              <input
                type="number"
                step="0.1"
                min="25"
                max="300"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="flex-1 rounded-xl bg-white px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1C1917] text-white text-xs font-medium hover:bg-black transition-colors shrink-0"
              >
                Log kg
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white rounded-3xl p-5 border border-black/[0.04]">
      <div className="text-xs text-[#9A9288]">{label}</div>
      <div className="font-serif text-2xl font-medium tabular-nums text-[#1C1917] mt-1">{value}</div>
      <div className="text-[11px] text-[#6B655E] mt-1 tabular-nums">{sub}</div>
    </div>
  );
}
