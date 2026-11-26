import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { formatDateKey } from '../shared/nutritionEngine.ts';
import type { MealEntry, MealType } from '../shared/types.ts';
import { EditMealModal } from './EditMealModal.tsx';
import { FoodImage } from './FoodImage.tsx';

interface FoodDiaryProps {
  onAddFood: (mealType: MealType) => void;
}

const CATEGORIES: Array<{ key: MealType; title: string }> = [
  { key: 'breakfast', title: 'Breakfast' },
  { key: 'lunch', title: 'Lunch' },
  { key: 'dinner', title: 'Dinner' },
  { key: 'snacks', title: 'Snacks' },
];

export function FoodDiary({ onAddFood }: FoodDiaryProps) {
  const {
    profile,
    meals,
    selectedDateKey,
    setSelectedDateKey,
    updateMeal,
    deleteMeal,
  } = useNutrition();
  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null);

  const dayMeals = useMemo(
    () => meals.filter((m) => m.dateKey === selectedDateKey),
    [meals, selectedDateKey],
  );

  const totals = useMemo(() => {
    return dayMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: Number((acc.protein + m.protein).toFixed(1)),
        carbs: Number((acc.carbs + m.carbs).toFixed(1)),
        fat: Number((acc.fat + m.fat).toFixed(1)),
        fiber: Number((acc.fiber + m.fiber).toFixed(1)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
    );
  }, [dayMeals]);

  const shiftDate = (delta: number) => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + delta);
    setSelectedDateKey(formatDateKey(dt));
  };

  const remaining = Math.max(0, profile.calorieGoal - totals.calories);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#9A9288]">Daily Nutrition Log</p>
          <h1 className="font-serif text-3xl font-medium text-[#1C1917] mt-1">Food diary</h1>
        </div>
        <div className="inline-flex items-center bg-[#F2ECE3] rounded-xl p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            aria-label="Previous day"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/80"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDateKey}
            onChange={(e) => e.target.value && setSelectedDateKey(e.target.value)}
            className="bg-transparent px-2 text-xs font-medium text-[#1C1917] focus:outline-none tabular-nums"
          />
          <button
            type="button"
            onClick={() => shiftDate(1)}
            aria-label="Next day"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/80"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Daily Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <SummaryTile label="Consumed" value={`${totals.calories} kcal`} highlight />
        <SummaryTile label="Remaining" value={`${remaining} kcal`} />
        <SummaryTile label="Protein" value={`${totals.protein}g`} />
        <SummaryTile label="Carbs" value={`${totals.carbs}g`} />
        <SummaryTile label="Fat" value={`${totals.fat}g`} />
        <SummaryTile label="Fiber" value={`${totals.fiber}g`} />
      </div>

      {/* Categories */}
      <div className="space-y-4">
        {CATEGORIES.map((cat) => {
          const items = dayMeals.filter((m) => m.mealType === cat.key);
          const catCalories = items.reduce((s, i) => s + i.calories, 0);

          return (
            <section
              key={cat.key}
              className="bg-white rounded-3xl p-5 border border-black/[0.04] shadow-[0_2px_14px_rgba(28,25,23,0.03)]"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">{cat.title}</h2>
                  <p className="text-xs text-[#9A9288] tabular-nums">
                    {catCalories} kcal · {items.length} item{items.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAddFood(cat.key)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#F2ECE3] hover:bg-[#F9EAE1] text-xs font-medium text-[#1C1917] inline-flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-[#9A9288] py-2">No entries logged.</p>
              ) : (
                <div className="divide-y divide-black/[0.05]">
                  {items.map((item) => (
                    <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3.5">
                      <FoodImage src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-sm font-medium text-[#1C1917] truncate">{item.name}</h3>
                          <span className="text-sm font-semibold tabular-nums text-[#1C1917] shrink-0">
                            {item.calories} kcal
                          </span>
                        </div>
                        <div className="text-xs text-[#9A9288] mt-0.5 tabular-nums truncate">
                          {item.quantity} {item.unit} ({Math.round(item.weightGrams)}g) · {item.timeLabel || 'Logged'}
                        </div>
                        <div className="text-[11px] text-[#6B655E] mt-1 tabular-nums">
                          Protein {item.protein}g · Carbs {item.carbs}g · Fat {item.fat}g · Fiber {item.fiber}g
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingMeal(item)}
                          aria-label={`Edit ${item.name}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6B655E] hover:bg-[#F2ECE3] hover:text-[#1C1917]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMeal(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6B655E] hover:bg-[#F9EAE1] hover:text-[#A84A34]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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

function SummaryTile({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 border border-black/[0.04] ${highlight ? 'bg-[#F9EAE1]' : 'bg-white'}`}>
      <div className="text-[11px] text-[#6B655E]">{label}</div>
      <div className="font-serif text-xl font-medium tabular-nums text-[#1C1917] mt-0.5">{value}</div>
    </div>
  );
}
