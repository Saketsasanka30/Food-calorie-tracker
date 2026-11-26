import React, { useMemo, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import {
  calculateNutritionFromPer100g,
  derivePer100gFromMeasured,
  resolveWeightGrams,
} from '../shared/nutritionEngine.ts';
import type { FoodUnit, MealEntry, MealType } from '../shared/types.ts';

interface EditMealModalProps {
  meal: MealEntry;
  onClose: () => void;
  onSave: (mealId: string, updates: Partial<MealEntry>) => Promise<void>;
  onDelete: (mealId: string) => Promise<void>;
}

const UNITS: FoodUnit[] = ['g', 'ml', 'serving', 'piece', 'cup', 'plate', 'bowl', 'katori', 'tbsp', 'tsp'];
const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

export function EditMealModal({ meal, onClose, onSave, onDelete }: EditMealModalProps) {
  const basePer100g = useMemo(
    () =>
      derivePer100gFromMeasured(
        {
          calories: meal.calories,
          protein: meal.protein,
          carbs: meal.carbs,
          fat: meal.fat,
          fiber: meal.fiber,
          sugar: meal.sugar ?? 0,
          sodiumMg: meal.sodiumMg ?? 0,
        },
        meal.weightGrams,
      ),
    [meal],
  );

  const [name, setName] = useState(meal.name);
  const [mealType, setMealType] = useState<MealType>(meal.mealType);
  const [unit, setUnit] = useState<FoodUnit>(meal.unit);
  const [quantity, setQuantity] = useState<number>(meal.quantity);
  const [weightGrams, setWeightGrams] = useState<number>(meal.weightGrams);
  const [saving, setSaving] = useState(false);

  const liveMacros = useMemo(
    () => calculateNutritionFromPer100g(basePer100g, weightGrams),
    [basePer100g, weightGrams],
  );

  const handleQuantityChange = (val: number) => {
    const safe = Math.max(0.25, val || 0.25);
    setQuantity(safe);
    if (unit === 'g' || unit === 'ml') {
      setWeightGrams(Math.round(safe));
    } else {
      const perUnit = meal.unit === unit && meal.quantity > 0 ? meal.weightGrams / meal.quantity : resolveWeightGrams(unit, 1);
      setWeightGrams(Math.round(safe * perUnit));
    }
  };

  const handleUnitChange = (nextUnit: FoodUnit) => {
    setUnit(nextUnit);
    if (nextUnit === 'g' || nextUnit === 'ml') {
      setQuantity(weightGrams);
    } else {
      const nextGrams = resolveWeightGrams(nextUnit, quantity);
      setWeightGrams(nextGrams);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(meal.id, {
        name: name.trim() || meal.name,
        mealType,
        unit,
        quantity,
        weightGrams,
        portionLabel: `${quantity} ${unit} (~${Math.round(weightGrams)}g)`,
        calories: liveMacros.calories,
        protein: liveMacros.protein,
        carbs: liveMacros.carbs,
        fat: liveMacros.fat,
        fiber: liveMacros.fiber,
        sugar: liveMacros.sugar,
        sodiumMg: liveMacros.sodiumMg,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl p-6 shadow-xl border border-black/5 max-h-[90vh] overflow-y-auto safe-bottom">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-serif text-xl font-medium text-[#1C1917]">Edit logged food</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#F2ECE3] text-[#6B655E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#6B655E] mb-1.5">Food name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl bg-white border border-black/10 px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6B655E] mb-1.5">Meal category</label>
            <div className="grid grid-cols-4 gap-1.5 bg-[#F2ECE3] p-1 rounded-xl">
              {MEAL_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMealType(t)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                    mealType === t ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B655E] mb-1.5">Quantity</label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                value={quantity}
                onChange={(e) => handleQuantityChange(parseFloat(e.target.value))}
                className="w-full rounded-xl bg-white border border-black/10 px-3.5 py-2.5 text-sm tabular-nums text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B655E] mb-1.5">Unit</label>
              <select
                value={unit}
                onChange={(e) => handleUnitChange(e.target.value as FoodUnit)}
                className="w-full rounded-xl bg-white border border-black/10 px-3 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6B655E] mb-1.5">
              Total weight (grams)
            </label>
            <input
              type="number"
              min="5"
              step="5"
              value={weightGrams}
              onChange={(e) => setWeightGrams(Math.max(5, Number(e.target.value) || 5))}
              className="w-full rounded-xl bg-white border border-black/10 px-3.5 py-2.5 text-sm tabular-nums text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
            />
          </div>

          <div className="bg-[#F2ECE3] rounded-2xl p-4">
            <div className="flex items-baseline justify-between mb-3">
              <span className="text-xs text-[#6B655E]">Recalculated nutrition</span>
              <span className="font-serif text-2xl font-medium tabular-nums text-[#1C1917]">
                {liveMacros.calories} kcal
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-white/80 rounded-xl py-2 px-1">
                <div className="text-xs font-semibold tabular-nums text-[#1C1917]">{liveMacros.protein}g</div>
                <div className="text-[11px] text-[#6B655E]">Protein</div>
              </div>
              <div className="bg-white/80 rounded-xl py-2 px-1">
                <div className="text-xs font-semibold tabular-nums text-[#1C1917]">{liveMacros.carbs}g</div>
                <div className="text-[11px] text-[#6B655E]">Carbs</div>
              </div>
              <div className="bg-white/80 rounded-xl py-2 px-1">
                <div className="text-xs font-semibold tabular-nums text-[#1C1917]">{liveMacros.fat}g</div>
                <div className="text-[11px] text-[#6B655E]">Fat</div>
              </div>
              <div className="bg-white/80 rounded-xl py-2 px-1">
                <div className="text-xs font-semibold tabular-nums text-[#1C1917]">{liveMacros.fiber}g</div>
                <div className="text-[11px] text-[#6B655E]">Fiber</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={async () => {
                await onDelete(meal.id);
                onClose();
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F2ECE3] text-[#A84A34] text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#E8DFD3] transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[44px] py-2.5 px-5 rounded-xl bg-[#1C1917] text-white text-sm font-medium hover:bg-black transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
