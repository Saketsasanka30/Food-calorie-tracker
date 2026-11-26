import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Menu,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { formatDateKey } from '../shared/nutritionEngine.ts';
import type { MealEntry, MealType } from '../shared/types.ts';
import { CalorieArcGauge } from './CalorieArcGauge.tsx';
import { EditMealModal } from './EditMealModal.tsx';
import { FoodImage } from './FoodImage.tsx';

interface HomeDashboardProps {
  onOpenScanner: () => void;
  onOpenSearch: (mealType?: MealType) => void;
  onOpenDiary: () => void;
  onOpenMenu: () => void;
  onOpenMobileTransfer: () => void;
}

const DEFAULT_MEAL_TIMES: Record<MealType, string> = {
  breakfast: '11:30 am',
  lunch: '02:30 pm',
  dinner: '08:15 pm',
  snacks: '05:00 pm',
};

export function HomeDashboard({
  onOpenScanner,
  onOpenSearch,
  onOpenDiary,
  onOpenMenu,
  onOpenMobileTransfer,
}: HomeDashboardProps) {
  const {
    profile,
    meals,
    selectedDateKey,
    setSelectedDateKey,
    updateMeal,
    deleteMeal,
  } = useNutrition();

  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const dayMeals = useMemo(
    () => meals.filter((m) => m.dateKey === selectedDateKey),
    [meals, selectedDateKey],
  );

  const totalCalories = useMemo(
    () => dayMeals.reduce((acc, m) => acc + (m.calories || 0), 0),
    [dayMeals],
  );

  const shiftDate = (delta: number) => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + delta);
    setSelectedDateKey(formatDateKey(dt));
  };

  const formattedDateLabel = useMemo(() => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); // e.g. "20 Aug"
  }, [selectedDateKey]);

  return (
    <div className="space-y-5 pb-24">
      {/* Top Header Bar matching Video (Hamburger, Dashboard dropdown, Notification Bell) */}
      <div className="flex items-center justify-between pt-1 pb-1">
        {/* Left: Hamburger menu */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="w-10 h-10 rounded-full bg-white shadow-xs border border-black/[0.06] flex items-center justify-center text-[#18181B] hover:bg-[#F2ECE3] active:scale-95 transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Center: Dashboard with dropdown chevron */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDatePicker(!showDatePicker)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-black/[0.04] transition-colors"
          >
            <h1 className="text-lg font-bold text-[#18181B] tracking-tight">
              Dashboard
            </h1>
            <ChevronDown className="w-4 h-4 text-[#8E877F]" />
          </button>

          {showDatePicker && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white rounded-2xl p-3 shadow-xl border border-black/10 z-30 flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftDate(-1)}
                className="w-8 h-8 rounded-full bg-[#FAF7F2] flex items-center justify-center text-[#18181B] hover:bg-[#F2ECE3]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                value={selectedDateKey}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDateKey(e.target.value);
                    setShowDatePicker(false);
                  }
                }}
                className="text-xs font-semibold text-[#18181B] bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => shiftDate(1)}
                className="w-8 h-8 rounded-full bg-[#FAF7F2] flex items-center justify-center text-[#18181B] hover:bg-[#F2ECE3]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Notification Bell with unread dot */}
        <button
          type="button"
          onClick={onOpenMobileTransfer}
          aria-label="Mobile transfer and alerts"
          className="relative w-10 h-10 rounded-full bg-white shadow-xs border border-black/[0.06] flex items-center justify-center text-[#18181B] hover:bg-[#F2ECE3] active:scale-95 transition-all"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF6A3D] ring-2 ring-white" />
        </button>
      </div>

      {/* Hero Calorie Arc Gauge (240 degree Speedo Gauge matching Video) */}
      <div className="bg-white rounded-[32px] p-5 shadow-xs border border-black/[0.04]">
        <CalorieArcGauge
          consumed={totalCalories}
          goal={profile.calorieGoal || 2000}
          dateLabel={formattedDateLabel}
          size={290}
        />
      </div>

      {/* Logged Meals List matching Video */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-[#18181B]">Today's Meals</h2>
          <button
            type="button"
            onClick={() => onOpenSearch()}
            className="text-xs font-semibold text-[#FF6A3D] hover:underline inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Log meal
          </button>
        </div>

        {dayMeals.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 text-center shadow-xs border border-black/[0.04] space-y-3">
            <p className="text-sm font-semibold text-[#18181B]">No meals logged for {formattedDateLabel}</p>
            <p className="text-xs text-[#8E877F] max-w-xs mx-auto">
              Scan your plate with AI or search recipes to start tracking calories.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={onOpenScanner}
                className="px-4 py-2 rounded-full bg-[#FF6A3D] text-white text-xs font-semibold shadow-xs hover:bg-[#E9592C] transition-colors"
              >
                Scan with AI
              </button>
              <button
                type="button"
                onClick={() => onOpenSearch()}
                className="px-4 py-2 rounded-full bg-[#F2ECE3] text-[#18181B] text-xs font-semibold hover:bg-[#EAE2D7] transition-colors"
              >
                Search Foods
              </button>
            </div>
          </div>
        ) : (
          dayMeals.map((meal) => {
            const goalFraction = profile.calorieGoal ? Math.round((meal.calories / profile.calorieGoal) * 100) : 0;
            const timeString = meal.timeLabel || (meal as any).time || DEFAULT_MEAL_TIMES[meal.mealType] || '12:00 pm';
            const dishTitle = meal.name || (meal as any).dishName || 'Nutritious Meal';

            return (
              <div
                key={meal.id}
                className="bg-white rounded-[26px] p-4 shadow-xs border border-black/[0.04] transition-all hover:shadow-sm"
              >
                {/* Top Row: Thumbnail + Title/Time + Calories/% of goal */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-13 h-13 rounded-2xl overflow-hidden bg-[#FAF7F2] shrink-0 border border-black/[0.05]">
                      <FoodImage
                        src={meal.imageUrl}
                        alt={dishTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#18181B] capitalize leading-snug">
                        {meal.mealType}
                      </h3>
                      <p className="text-[12px] font-medium text-[#9E978F] mt-0.5">
                        {timeString} · <span className="text-[#18181B] font-semibold">{dishTitle}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[17px] font-extrabold text-[#18181B] tabular-nums leading-snug">
                      {meal.calories} <span className="text-xs font-medium text-[#8E877F]">kcal</span>
                    </p>
                    <p className="text-[11px] font-medium text-[#9E978F] mt-0.5">
                      {goalFraction}% of goal
                    </p>
                  </div>
                </div>

                {/* Bottom Row: Macro breakdown pills matching Video */}
                <div className="mt-3.5 pt-3 border-t border-black/[0.04] flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {/* Protein */}
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#EBE6DE] text-[11px] font-semibold text-[#18181B]">
                      <span className="w-2 h-2 rounded-full bg-[#B85C38]" />
                      <span>Protein {meal.protein}g</span>
                    </div>

                    {/* Carbs */}
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#EBE6DE] text-[11px] font-semibold text-[#18181B]">
                      <span className="w-2 h-2 rounded-full bg-[#FF8C38]" />
                      <span>Carbs {meal.carbs}g</span>
                    </div>

                    {/* Fat */}
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#EBE6DE] text-[11px] font-semibold text-[#18181B]">
                      <span className="w-2 h-2 rounded-full bg-[#E5B235]" />
                      <span>Fat {meal.fat}g</span>
                    </div>
                  </div>

                  {/* Edit action */}
                  <button
                    type="button"
                    onClick={() => setEditingMeal(meal)}
                    aria-label={`Edit ${dishTitle}`}
                    className="w-7 h-7 rounded-full bg-[#F2ECE3] hover:bg-[#EAE2D7] text-[#18181B] flex items-center justify-center transition-colors shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Edit Modal */}
      {editingMeal && (
        <EditMealModal
          meal={editingMeal}
          onClose={() => setEditingMeal(null)}
          onSave={async (mealId, updates) => {
            await updateMeal(mealId, updates);
            setEditingMeal(null);
          }}
          onDelete={async (mealId) => {
            await deleteMeal(mealId);
            setEditingMeal(null);
          }}
        />
      )}
    </div>
  );
}
