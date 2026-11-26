import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Heart,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { RECIPES_DATABASE } from '../shared/recipesDatabase.ts';
import type { MealType, RecipeItem } from '../shared/types.ts';
import { FoodImage } from './FoodImage.tsx';

const CATEGORIES = [
  { id: 'All', label: 'All', icon: '✨' },
  { id: 'Vegan', label: 'Vegan', icon: '🥗' },
  { id: 'Protein', label: 'Protein', icon: '🍗' },
  { id: 'Snacks', label: 'Snacks', icon: '🥐' },
  { id: 'Keto', label: 'Keto', icon: '🥑' },
  { id: 'Breakfast', label: 'Breakfast', icon: '🍳' },
];

export function FoodExplorer() {
  const { favorites, toggleFavorite, addMeal, selectedDateKey, showToast } = useNutrition();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem | null>(null);

  const isSaved = (id: string) => favorites.some((f) => f.itemId === id);

  const filteredRecipes = useMemo(() => {
    return RECIPES_DATABASE.filter((r) => {
      // Category filter
      if (activeCategory === 'Vegan' && !r.dietaryTags.includes('vegan')) return false;
      if (activeCategory === 'Protein' && r.perServing.protein < 18) return false;
      if (activeCategory === 'Snacks' && !r.mealTypes.includes('snacks')) return false;
      if (activeCategory === 'Breakfast' && !r.mealTypes.includes('breakfast')) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.subtitle.toLowerCase().includes(q) ||
          r.ingredients.some((i) => i.item.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [activeCategory, searchQuery]);

  // Featured Trending Recipe matching the video (750 kcal, 48 min, Easy)
  const featuredTrending = useMemo(() => {
    return (
      filteredRecipes.find((r) => r.trending) ||
      filteredRecipes[0] ||
      RECIPES_DATABASE[0]
    );
  }, [filteredRecipes]);

  const handleQuickAdd = (recipe: RecipeItem) => {
    const mealHour = new Date().getHours();
    const mealType: MealType =
      recipe.mealTypes[0] ||
      (mealHour < 11 ? 'breakfast' : mealHour < 15 ? 'lunch' : mealHour < 18 ? 'snacks' : 'dinner');

    addMeal({
      dateKey: selectedDateKey,
      mealType,
      name: recipe.title,
      unit: 'serving',
      quantity: 1,
      weightGrams: recipe.servingWeightGrams || 380,
      calories: recipe.perServing.calories,
      protein: recipe.perServing.protein,
      carbs: recipe.perServing.carbs,
      fat: recipe.perServing.fat,
      fiber: recipe.perServing.fiber,
      imageUrl: recipe.imageUrl,
      source: 'recipe',
      timeLabel: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase(),
    });

    showToast(`Added ${recipe.title} (${recipe.perServing.calories} kcal) to today's ${mealType}!`);
  };

  const handleToggleFavorite = (recipe: RecipeItem) => {
    toggleFavorite({
      itemId: recipe.id,
      title: recipe.title,
      calories: recipe.perServing.calories,
      protein: recipe.perServing.protein,
      imageUrl: recipe.imageUrl,
      itemType: 'recipe',
    });
  };

  // Recipe Detail View
  if (selectedRecipe) {
    const saved = isSaved(selectedRecipe.id);
    return (
      <div className="space-y-5 pb-28">
        <button
          type="button"
          onClick={() => setSelectedRecipe(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18181B] hover:text-[#FF6A3D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to recipes</span>
        </button>

        <div className="relative aspect-[4/3] rounded-[32px] overflow-hidden bg-black/5 shadow-md">
          <FoodImage
            src={selectedRecipe.imageUrl}
            alt={selectedRecipe.title}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => handleToggleFavorite(selectedRecipe)}
            className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md shadow-md transition-all ${
              saved
                ? 'bg-[#FF6A3D] text-white'
                : 'bg-white/80 text-[#18181B] hover:bg-white'
            }`}
          >
            <Heart className={`w-5 h-5 ${saved ? 'fill-white' : ''}`} />
          </button>
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs text-[#8E877F] mb-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {selectedRecipe.prepTimeMins + selectedRecipe.cookTimeMins} min
            </span>
            <span>·</span>
            <span>{selectedRecipe.difficulty}</span>
          </div>
          <h1 className="text-2xl font-bold text-[#18181B] tracking-tight">{selectedRecipe.title}</h1>
          <p className="text-xs text-[#8E877F] mt-1">{selectedRecipe.subtitle}</p>
        </div>

        {/* Nutritional Stats */}
        <div className="grid grid-cols-4 gap-2 bg-white rounded-2xl p-3 border border-black/[0.04]">
          <div className="text-center">
            <p className="text-[10px] text-[#8E877F] font-medium">Calories</p>
            <p className="text-base font-bold text-[#18181B]">{selectedRecipe.perServing.calories}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-[#8E877F] font-medium">Protein</p>
            <p className="text-base font-bold text-[#B85C38]">{selectedRecipe.perServing.protein}g</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-[#8E877F] font-medium">Carbs</p>
            <p className="text-base font-bold text-[#FF8C38]">{selectedRecipe.perServing.carbs}g</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-[#8E877F] font-medium">Fat</p>
            <p className="text-base font-bold text-[#E5B235]">{selectedRecipe.perServing.fat}g</p>
          </div>
        </div>

        {/* Ingredients */}
        <div className="bg-white rounded-3xl p-5 border border-black/[0.04] space-y-2">
          <h3 className="text-sm font-bold text-[#18181B]">Ingredients</h3>
          <ul className="space-y-1.5 text-xs text-[#52525B]">
            {selectedRecipe.ingredients.map((ing, i) => (
              <li key={i} className="flex items-center justify-between gap-2 border-b border-black/[0.03] pb-1">
                <span className="font-medium text-[#18181B]">{ing.item}</span>
                <span className="text-[#8E877F]">{ing.amount}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => {
            handleQuickAdd(selectedRecipe);
            setSelectedRecipe(null);
          }}
          className="w-full py-3.5 rounded-full bg-[#18181B] hover:bg-black text-white text-sm font-bold shadow-lg transition-transform active:scale-[0.98]"
        >
          Add to Today's Diary
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-28">
      {/* Search Bar matching Video with filter sliders button */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8E877F] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="w-full pl-10 pr-4 py-3 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-[#18181B] placeholder-[#8E877F] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#FF6A3D]"
          />
        </div>
        <button
          type="button"
          aria-label="Filter options"
          className="w-11 h-11 rounded-full bg-white border border-black/[0.06] flex items-center justify-center text-[#18181B] shadow-xs hover:bg-[#F2ECE3] active:scale-95 transition-colors shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Category Pills matching Video */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 shadow-xs ${
                isActive
                  ? 'bg-[#18181B] text-white shadow-sm'
                  : 'bg-white text-[#52525B] hover:bg-[#F2ECE3] border border-black/[0.05]'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Trending Recipes Header matching Video */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-bold text-[#18181B] tracking-tight">
          Trending Recipes
        </h2>
        <button
          type="button"
          onClick={() => setActiveCategory('All')}
          className="text-xs font-semibold text-[#8E877F] hover:text-[#18181B] transition-colors"
        >
          See All &gt;
        </button>
      </div>

      {/* Featured Recipe Card matching Video */}
      {featuredTrending && (
        <div className="bg-white rounded-[32px] p-4 shadow-xs border border-black/[0.04] transition-all hover:shadow-md">
          {/* Large Image with duration badge and heart */}
          <div
            onClick={() => setSelectedRecipe(featuredTrending)}
            className="relative aspect-[4/3] rounded-[26px] overflow-hidden bg-black/5 cursor-pointer group"
          >
            <FoodImage
              src={featuredTrending.imageUrl}
              alt={featuredTrending.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />

            {/* Duration Badge matching Video ("48 min" with clock) */}
            <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#18181B] text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <Clock className="w-3.5 h-3.5 text-[#FF6A3D]" />
              <span>{featuredTrending.prepTimeMins + featuredTrending.cookTimeMins} min</span>
            </div>

            {/* Heart Favorite Button matching Video */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleFavorite(featuredTrending);
              }}
              className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-all ${
                isSaved(featuredTrending.id)
                  ? 'bg-[#FF6A3D] text-white'
                  : 'bg-white/90 text-[#18181B] hover:bg-white'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  isSaved(featuredTrending.id) ? 'fill-white' : ''
                }`}
              />
            </button>
          </div>

          {/* Bottom Info Strip matching Video */}
          <div className="mt-3.5 px-1 flex items-center justify-between">
            {/* Left: Difficulty with 3 level bars */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#8E877F] capitalize">
                {featuredTrending.difficulty}
              </span>
              <div className="flex items-center gap-0.5">
                <span className="w-3 h-1 rounded-full bg-[#FF6A3D]" />
                <span
                  className={`w-3 h-1 rounded-full ${
                    featuredTrending.difficulty !== 'Easy'
                      ? 'bg-[#FF6A3D]'
                      : 'bg-[#E5DFD7]'
                  }`}
                />
                <span
                  className={`w-3 h-1 rounded-full ${
                    featuredTrending.difficulty === 'Chef'
                      ? 'bg-[#FF6A3D]'
                      : 'bg-[#E5DFD7]'
                  }`}
                />
              </div>
            </div>

            {/* Right: Calories matching Video ("750 kcal" bold) */}
            <div className="flex items-center gap-3">
              <p className="text-lg font-extrabold text-[#18181B] tabular-nums">
                {featuredTrending.perServing.calories}{' '}
                <span className="text-xs font-medium text-[#8E877F]">kcal</span>
              </p>
              <button
                type="button"
                onClick={() => handleQuickAdd(featuredTrending)}
                aria-label="Add to diary"
                className="w-8 h-8 rounded-full bg-[#18181B] hover:bg-black text-white flex items-center justify-center transition-transform active:scale-90 shadow-sm"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Other Recipes */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[#18181B] px-1">More Healthy Choices</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredRecipes.slice(1, 7).map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className="bg-white rounded-2xl p-3 border border-black/[0.04] shadow-xs hover:shadow-sm cursor-pointer flex items-center justify-between gap-3 group transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-13 h-13 rounded-xl overflow-hidden bg-[#FAF7F2] shrink-0">
                  <FoodImage
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#18181B] line-clamp-1">{recipe.title}</h4>
                  <p className="text-[11px] text-[#8E877F] mt-0.5">
                    {recipe.prepTimeMins + recipe.cookTimeMins} min · {recipe.difficulty}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xs font-extrabold text-[#18181B]">
                  {recipe.perServing.calories} <span className="text-[10px] font-normal text-[#8E877F]">kcal</span>
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleQuickAdd(recipe);
                  }}
                  className="text-[11px] font-semibold text-[#FF6A3D] hover:underline mt-0.5 inline-flex items-center"
                >
                  + Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
