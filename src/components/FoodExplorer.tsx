import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Clock,
  Heart,
  Plus,
  Star,
} from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { RECIPES_DATABASE } from '../shared/recipesDatabase.ts';
import type { MealType, RecipeItem } from '../shared/types.ts';
import { FoodImage } from './FoodImage.tsx';

interface ExternalMeal {
  id: string;
  title: string;
  area: string;
  category: string;
  instructions: string;
  thumbnail: string;
  ingredients: Array<{ item: string; amount: string }>;
}

const FILTERS = [
  'All',
  'Trending',
  'South Indian',
  'North Indian',
  'High-Protein',
  'Low-Calorie',
  'Vegetarian',
  'Vegan',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Saved',
];

export function FoodExplorer() {
  const { favorites, toggleFavorite, addMeal, selectedDateKey } = useNutrition();
  const [filter, setFilter] = useState('All');
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem | null>(null);
  const [servingsCount, setServingsCount] = useState(1);
  const [logMealType, setLogMealType] = useState<MealType>('lunch');
  const [externalMeals, setExternalMeals] = useState<ExternalMeal[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/recipes')
      .then((r) => r.json())
      .then((json) => {
        if (active && Array.isArray(json.externalIndianMeals)) {
          setExternalMeals(json.externalIndianMeals);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const filteredRecipes = useMemo(() => {
    return RECIPES_DATABASE.filter((r) => {
      if (filter === 'All') return true;
      if (filter === 'Trending') return Boolean(r.trending);
      if (filter === 'Saved') return favorites.some((f) => f.itemId === r.id);
      if (filter === 'Vegan') return r.dietaryTags.includes('vegan');
      if (filter === 'Vegetarian') return r.dietaryTags.includes('vegetarian');
      if (['Breakfast', 'Lunch', 'Dinner', 'Snacks'].includes(filter)) {
        return r.mealTypes.includes(filter.toLowerCase() as MealType);
      }
      return r.category === filter;
    });
  }, [filter, favorites]);

  const isSaved = (id: string) => favorites.some((f) => f.itemId === id);

  const openRecipe = (recipe: RecipeItem) => {
    setSelectedRecipe(recipe);
    setServingsCount(1);
    setLogMealType(recipe.mealTypes[0] ?? 'lunch');
  };

  // SCREEN 6: RECIPE DETAILS
  if (selectedRecipe) {
    const saved = isSaved(selectedRecipe.id);
    const scaledCalories = Math.round(selectedRecipe.perServing.calories * servingsCount);
    const scaledProtein = Number((selectedRecipe.perServing.protein * servingsCount).toFixed(1));
    const scaledCarbs = Number((selectedRecipe.perServing.carbs * servingsCount).toFixed(1));
    const scaledFat = Number((selectedRecipe.perServing.fat * servingsCount).toFixed(1));
    const scaledFiber = Number((selectedRecipe.perServing.fiber * servingsCount).toFixed(1));

    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedRecipe(null)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-black/[0.06] text-xs font-medium text-[#1C1917] inline-flex items-center gap-1.5 hover:bg-[#F2ECE3] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Explorer
          </button>

          <button
            type="button"
            onClick={() =>
              toggleFavorite({
                itemType: 'recipe',
                itemId: selectedRecipe.id,
                title: selectedRecipe.title,
                calories: selectedRecipe.perServing.calories,
                protein: selectedRecipe.perServing.protein,
                imageUrl: selectedRecipe.imageUrl,
              })
            }
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
              saved
                ? 'bg-[#F9EAE1] text-[#D27E58]'
                : 'bg-white border border-black/[0.06] text-[#1C1917] hover:bg-[#F2ECE3]'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-[#D27E58]' : ''}`} />
            {saved ? 'Saved' : 'Save recipe'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl p-3 border border-black/[0.04] shadow-xs">
              <FoodImage
                src={selectedRecipe.imageUrl}
                alt={selectedRecipe.title}
                className="w-full aspect-[4/3] rounded-2xl"
              />
            </div>

            <div className="bg-white rounded-3xl p-5 border border-black/[0.04] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6B655E]">Servings logged</span>
                <div className="inline-flex items-center gap-2 bg-[#F2ECE3] rounded-xl p-1">
                  {[0.5, 1, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setServingsCount(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                        servingsCount === s ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
                      }`}
                    >
                      {s}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-baseline justify-between border-t border-black/[0.06] pt-3">
                <span className="text-xs text-[#9A9288]">Nutrition ({servingsCount} serving)</span>
                <span className="font-serif text-3xl font-medium tabular-nums text-[#1C1917]">
                  {scaledCalories} kcal
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-[#FAF7F2] rounded-xl py-2.5">
                  <div className="text-xs font-semibold tabular-nums">{scaledProtein}g</div>
                  <div className="text-[11px] text-[#6B655E]">Protein</div>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl py-2.5">
                  <div className="text-xs font-semibold tabular-nums">{scaledCarbs}g</div>
                  <div className="text-[11px] text-[#6B655E]">Carbs</div>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl py-2.5">
                  <div className="text-xs font-semibold tabular-nums">{scaledFat}g</div>
                  <div className="text-[11px] text-[#6B655E]">Fat</div>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl py-2.5">
                  <div className="text-xs font-semibold tabular-nums">{scaledFiber}g</div>
                  <div className="text-[11px] text-[#6B655E]">Fiber</div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5 bg-[#F2ECE3] p-1 rounded-xl">
                {(['breakfast', 'lunch', 'dinner', 'snacks'] as MealType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setLogMealType(t)}
                    className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                      logMealType === t ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={async () => {
                  await addMeal({
                    dateKey: selectedDateKey,
                    mealType: logMealType,
                    name: selectedRecipe.title,
                    indianCategory: selectedRecipe.category,
                    cuisine: 'Indian',
                    portionLabel: `${servingsCount} serving`,
                    unit: 'serving',
                    quantity: servingsCount,
                    weightGrams: Math.round(selectedRecipe.servingWeightGrams * servingsCount),
                    calories: scaledCalories,
                    protein: scaledProtein,
                    carbs: scaledCarbs,
                    fat: scaledFat,
                    fiber: scaledFiber,
                    ingredients: selectedRecipe.ingredients.map((i) => i.item),
                    imageUrl: selectedRecipe.imageUrl,
                    source: 'recipe',
                  });
                }}
                className="w-full min-h-[48px] py-3 rounded-2xl bg-[#1C1917] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add to food diary
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-black/[0.04] space-y-6">
            <div>
              <div className="text-xs text-[#9A9288]">
                {selectedRecipe.region} · {selectedRecipe.dietaryTags.join(' / ')} · Prep {selectedRecipe.prepTimeMins}m · Cook {selectedRecipe.cookTimeMins}m
              </div>
              <h1 className="font-serif text-3xl font-medium text-[#1C1917] mt-1">
                {selectedRecipe.title}
              </h1>
              <p className="text-sm text-[#6B655E] mt-2 leading-relaxed">{selectedRecipe.subtitle}</p>
            </div>

            <div className="border-t border-black/[0.06] pt-5">
              <h2 className="font-serif text-xl font-medium text-[#1C1917] mb-3">Ingredients</h2>
              <ul className="divide-y divide-black/[0.05]">
                {selectedRecipe.ingredients.map((ing, idx) => (
                  <li key={idx} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="text-[#1C1917]">{ing.item}</span>
                    <span className="text-[#6B655E] tabular-nums">{ing.amount}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-black/[0.06] pt-5">
              <h2 className="font-serif text-xl font-medium text-[#1C1917] mb-3">Method</h2>
              <ol className="space-y-3">
                {selectedRecipe.instructions.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[#1C1917] leading-relaxed">
                    <span className="w-6 h-6 rounded-full bg-[#F2ECE3] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 5: FOOD EXPLORER
  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="text-xs text-[#9A9288]">Curated Indian Recipes & Saved Favorites</p>
        <h1 className="font-serif text-3xl font-medium text-[#1C1917] mt-1">Explore nourishing meals</h1>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              filter === f
                ? 'bg-[#1C1917] text-white'
                : 'bg-white text-[#6B655E] border border-black/[0.05] hover:bg-[#F2ECE3]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-black/[0.04]">
          <Bookmark className="w-6 h-6 text-[#9A9288] mx-auto mb-2" />
          <p className="text-sm text-[#6B655E]">No recipes match this filter yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRecipes.map((recipe) => {
            const saved = isSaved(recipe.id);
            return (
              <div
                key={recipe.id}
                className="bg-white rounded-3xl overflow-hidden border border-black/[0.04] shadow-[0_2px_16px_rgba(28,25,23,0.03)] flex flex-col"
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => openRecipe(recipe)}
                    className="block w-full text-left"
                  >
                    <FoodImage
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      className="w-full aspect-[4/3]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      toggleFavorite({
                        itemType: 'recipe',
                        itemId: recipe.id,
                        title: recipe.title,
                        calories: recipe.perServing.calories,
                        protein: recipe.perServing.protein,
                        imageUrl: recipe.imageUrl,
                      })
                    }
                    aria-label={saved ? 'Remove from favorites' : 'Save recipe'}
                    className="absolute top-3 right-3 min-h-[40px] min-w-[40px] rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs hover:bg-white transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${saved ? 'fill-[#D27E58] text-[#D27E58]' : 'text-[#1C1917]'}`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openRecipe(recipe)}
                  className="p-5 text-left flex-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs text-[#9A9288] flex items-center gap-1.5">
                      <span>{recipe.category}</span>
                      <span>·</span>
                      <span>{recipe.difficulty}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 tabular-nums">
                        <Star className="w-3 h-3 fill-[#D99B52] text-[#D99B52]" />
                        {recipe.rating}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg font-medium text-[#1C1917] mt-1.5 leading-snug">
                      {recipe.title}
                    </h2>
                    <p className="text-xs text-[#6B655E] mt-1.5 line-clamp-2 leading-relaxed">
                      {recipe.subtitle}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-black/[0.05] flex items-center justify-between text-xs tabular-nums">
                    <span className="font-semibold text-[#1C1917]">
                      {recipe.perServing.calories} kcal · {recipe.perServing.protein}g protein
                    </span>
                    <span className="text-[#9A9288] inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {recipe.prepTimeMins + recipe.cookTimeMins}m
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Live TheMealDB Indian Discovery */}
      {externalMeals.length > 0 && filter === 'All' && (
        <section className="space-y-3 pt-4">
          <div>
            <h2 className="font-serif text-xl font-medium text-[#1C1917]">
              More Traditional Indian Dishes
            </h2>
            <p className="text-xs text-[#9A9288]">Live discovery from TheMealDB open culinary archive</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {externalMeals.map((meal) => (
              <div
                key={meal.id}
                className="bg-white rounded-2xl p-4 border border-black/[0.04] flex items-center gap-3.5"
              >
                <FoodImage src={meal.thumbnail} alt={meal.title} className="w-16 h-16 rounded-2xl shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-[#1C1917] truncate">{meal.title}</h3>
                  <p className="text-xs text-[#9A9288] mt-0.5">
                    {meal.area} · {meal.ingredients.length} ingredients
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
