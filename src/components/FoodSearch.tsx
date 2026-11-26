import React, { useEffect, useMemo, useState } from 'react';
import {
  Barcode,
  Globe,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { INDIAN_FOOD_DATABASE, searchIndianFoods } from '../shared/indianFoodDatabase.ts';
import {
  calculateNutritionFromPer100g,
  resolveWeightGrams,
} from '../shared/nutritionEngine.ts';
import type { FoodDatabaseItem, FoodUnit, MealType } from '../shared/types.ts';
import { FoodImage } from './FoodImage.tsx';

interface FoodSearchProps {
  initialMealType?: MealType;
  onFoodLogged?: () => void;
}

const CATEGORIES = [
  'All',
  'South Indian',
  'North Indian',
  'Indian Snacks',
  'Indian Desserts',
  'Regional Specialties',
  'Beverages',
  'Dairy, Eggs & Meat',
  'Fruits & Vegetables',
  'Staples & Grains',
];

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
const UNITS: FoodUnit[] = ['g', 'ml', 'serving', 'piece', 'cup', 'plate', 'bowl', 'katori', 'tbsp', 'tsp'];

export function FoodSearch({ initialMealType = 'lunch', onFoodLogged }: FoodSearchProps) {
  const { addMeal, recentSearches, addRecentSearch, selectedDateKey } = useNutrition();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [mealType, setMealType] = useState<MealType>(initialMealType);
  const [searchExternal, setSearchExternal] = useState(false);
  const [externalResults, setExternalResults] = useState<FoodDatabaseItem[]>([]);
  const [loadingExternal, setLoadingExternal] = useState(false);
  const [externalNote, setExternalNote] = useState<string | null>(null);

  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeLoading, setBarcodeLoading] = useState(false);
  const [barcodeError, setBarcodeError] = useState<string | null>(null);

  const [selectedFood, setSelectedFood] = useState<FoodDatabaseItem | null>(null);
  const [qty, setQty] = useState(1);
  const [unit, setUnit] = useState<FoodUnit>('serving');
  const [grams, setGrams] = useState(100);

  const [showManualModal, setShowManualModal] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualCalories, setManualCalories] = useState(220);
  const [manualProtein, setManualProtein] = useState(8);
  const [manualCarbs, setManualCarbs] = useState(32);
  const [manualFat, setManualFat] = useState(6);
  const [manualFiber, setManualFiber] = useState(3);
  const [manualGrams, setManualGrams] = useState(150);

  const localResults = useMemo(
    () => searchIndianFoods(query, category),
    [query, category],
  );

  const popularFoods = useMemo(
    () => INDIAN_FOOD_DATABASE.filter((f) => f.popular).slice(0, 6),
    [],
  );

  useEffect(() => {
    if (!searchExternal || query.trim().length < 2) {
      setExternalResults([]);
      setExternalNote(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoadingExternal(true);
      setExternalNote(null);
      try {
        const res = await fetch(
          `/api/foods/search?q=${encodeURIComponent(query.trim())}&external=true`,
        );
        const json = await res.json();
        setExternalResults(json.externalResults ?? []);
        setExternalNote(json.externalSourceNote ?? null);
      } catch {
        setExternalNote('Could not reach Open Food Facts / USDA right now.');
      } finally {
        setLoadingExternal(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query, searchExternal]);

  const handleOpenFood = (item: FoodDatabaseItem) => {
    if (query.trim()) addRecentSearch(query.trim());
    setSelectedFood(item);
    setQty(1);
    setUnit(item.defaultServing.unit);
    setGrams(item.defaultServing.grams);
  };

  const handleBarcodeLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    setBarcodeLoading(true);
    setBarcodeError(null);
    try {
      const res = await fetch(`/api/foods/barcode/${encodeURIComponent(barcodeInput.trim())}`);
      const json = await res.json();
      if (!res.ok || !json.item) {
        setBarcodeError(json.error || 'Barcode product not found.');
      } else {
        handleOpenFood(json.item as FoodDatabaseItem);
      }
    } catch {
      setBarcodeError('Unable to reach Open Food Facts barcode service.');
    } finally {
      setBarcodeLoading(false);
    }
  };

  const selectedLiveMacros = useMemo(() => {
    if (!selectedFood) return null;
    return calculateNutritionFromPer100g(selectedFood.per100g, grams);
  }, [selectedFood, grams]);

  const handleLogSelectedFood = async () => {
    if (!selectedFood || !selectedLiveMacros) return;
    await addMeal({
      dateKey: selectedDateKey,
      mealType,
      name: selectedFood.name,
      indianCategory: selectedFood.category,
      cuisine: selectedFood.cuisine,
      portionLabel: `${qty} ${unit} (~${Math.round(grams)}g)`,
      unit,
      quantity: qty,
      weightGrams: grams,
      calories: selectedLiveMacros.calories,
      protein: selectedLiveMacros.protein,
      carbs: selectedLiveMacros.carbs,
      fat: selectedLiveMacros.fat,
      fiber: selectedLiveMacros.fiber,
      sugar: selectedLiveMacros.sugar,
      sodiumMg: selectedLiveMacros.sodiumMg,
      ingredients: selectedFood.ingredients,
      imageUrl: selectedFood.imageUrl,
      source: selectedFood.id.startsWith('off_') ? 'open_food_facts' : 'database',
    });
    setSelectedFood(null);
    onFoodLogged?.();
  };

  const handleLogManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;
    await addMeal({
      dateKey: selectedDateKey,
      mealType,
      name: manualName.trim(),
      indianCategory: 'Custom Entry',
      cuisine: 'Indian',
      portionLabel: `1 serving (${manualGrams}g)`,
      unit: 'serving',
      quantity: 1,
      weightGrams: manualGrams,
      calories: manualCalories,
      protein: manualProtein,
      carbs: manualCarbs,
      fat: manualFat,
      fiber: manualFiber,
      source: 'manual',
    });
    setShowManualModal(false);
    setManualName('');
    onFoodLogged?.();
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#9A9288]">Indian Food & Packaged Database</p>
          <h1 className="font-serif text-3xl font-medium text-[#1C1917] mt-1">Search foods</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowManualModal(true)}
          className="self-start sm:self-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#F2ECE3] hover:bg-[#E8DFD3] text-xs font-medium text-[#1C1917] inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add custom food
        </button>
      </div>

      {/* Search & Barcode Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-2xl p-2 border border-black/[0.06] flex items-center gap-2 shadow-xs">
          <Search className="w-4 h-4 text-[#9A9288] ml-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search idli, chapati, roti, poha, aval, upma, uppittu, pesarattu, akki rotti..."
            className="flex-1 bg-transparent py-2 text-sm text-[#1C1917] focus:outline-none min-w-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-2 text-[#9A9288] hover:text-[#1C1917]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchExternal((v) => !v)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              searchExternal
                ? 'bg-[#1C1917] text-white'
                : 'bg-[#FAF7F2] text-[#6B655E] hover:bg-[#F2ECE3]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Global APIs
          </button>
        </div>

        <form
          onSubmit={handleBarcodeLookup}
          className="lg:col-span-4 bg-white rounded-2xl p-2 border border-black/[0.06] flex items-center gap-2 shadow-xs"
        >
          <Barcode className="w-4 h-4 text-[#9A9288] ml-3 shrink-0" />
          <input
            type="text"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            placeholder="Barcode (e.g. 8901058851229)"
            className="flex-1 bg-transparent py-2 text-sm text-[#1C1917] focus:outline-none min-w-0 tabular-nums"
          />
          <button
            type="submit"
            disabled={barcodeLoading}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#E69A76] text-white text-xs font-medium hover:bg-[#D27E58] transition-colors shrink-0"
          >
            {barcodeLoading ? '...' : 'Lookup'}
          </button>
        </form>
      </div>

      {barcodeError && (
        <div className="text-xs text-[#A84A34] bg-[#F9EAE1] rounded-xl px-4 py-2.5">{barcodeError}</div>
      )}

      {/* Recent Searches */}
      {!query && recentSearches.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#9A9288]">Recent:</span>
          {recentSearches.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-3 py-1.5 rounded-xl bg-[#F2ECE3] hover:bg-[#E8DFD3] text-xs font-medium text-[#1C1917] transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              category === cat
                ? 'bg-[#1C1917] text-white'
                : 'bg-white text-[#6B655E] border border-black/[0.05] hover:bg-[#F2ECE3]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Popular Foods Strip when no query */}
      {!query && category === 'All' && (
        <section className="space-y-3">
          <h2 className="font-serif text-lg font-medium text-[#1C1917]">Popular Indian staples</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {popularFoods.map((food) => {
              const defCal = Math.round((food.per100g.calories * food.defaultServing.grams) / 100);
              return (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => handleOpenFood(food)}
                  className="bg-white rounded-2xl p-3 text-left border border-black/[0.04] hover:shadow-sm transition-shadow"
                >
                  <FoodImage src={food.imageUrl} alt={food.name} className="w-full aspect-[4/3] rounded-xl mb-2.5" />
                  <div className="text-xs font-medium text-[#1C1917] line-clamp-1">{food.name}</div>
                  <div className="text-[11px] text-[#9A9288] mt-0.5 tabular-nums">{defCal} kcal</div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search Results List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-medium text-[#1C1917]">
            Indian & Regional Database ({localResults.length})
          </h2>
          <span className="text-xs text-[#9A9288]">Includes regional aliases</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {localResults.map((food) => {
            const defCal = Math.round((food.per100g.calories * food.defaultServing.grams) / 100);
            const defProt = ((food.per100g.protein * food.defaultServing.grams) / 100).toFixed(1);
            return (
              <button
                key={food.id}
                type="button"
                onClick={() => handleOpenFood(food)}
                className="bg-white rounded-2xl p-3.5 border border-black/[0.04] hover:border-[#E69A76] text-left flex items-center gap-3.5 transition-colors"
              >
                <FoodImage src={food.imageUrl} alt={food.name} className="w-16 h-16 rounded-2xl shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-[#1C1917] truncate">{food.name}</h3>
                    <span className="text-sm font-semibold tabular-nums text-[#1C1917] shrink-0">
                      {defCal} kcal
                    </span>
                  </div>
                  <p className="text-xs text-[#9A9288] mt-0.5 truncate">
                    {food.category} · {food.region}
                  </p>
                  <p className="text-[11px] text-[#6B655E] mt-1 tabular-nums">
                    {food.defaultServing.label} · {defProt}g protein
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* External API Results (Open Food Facts + USDA) */}
      {searchExternal && query.trim().length >= 2 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D27E58]" />
            <h2 className="font-serif text-lg font-medium text-[#1C1917]">
              Open Food Facts & USDA ({loadingExternal ? 'Searching...' : externalResults.length})
            </h2>
          </div>
          {externalNote && <p className="text-xs text-[#9A9288]">{externalNote}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {externalResults.map((food) => (
              <button
                key={food.id}
                type="button"
                onClick={() => handleOpenFood(food)}
                className="bg-white rounded-2xl p-3.5 border border-black/[0.04] hover:border-[#E69A76] text-left flex items-center gap-3.5 transition-colors"
              >
                <FoodImage src={food.imageUrl} alt={food.name} className="w-14 h-14 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-[#1C1917] truncate">{food.name}</h3>
                    <span className="text-sm font-semibold tabular-nums text-[#1C1917] shrink-0">
                      {food.per100g.calories} kcal/100g
                    </span>
                  </div>
                  <p className="text-xs text-[#9A9288] mt-0.5">{food.sourceLabel}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Quantity-Aware Add Food Modal */}
      {selectedFood && selectedLiveMacros && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl p-6 shadow-xl border border-black/5 max-h-[92vh] overflow-y-auto safe-bottom">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-[#9A9288]">{selectedFood.category} · {selectedFood.sourceLabel}</p>
                <h3 className="font-serif text-xl font-medium text-[#1C1917] mt-0.5">{selectedFood.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFood(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-[#F2ECE3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-1.5 bg-[#F2ECE3] p-1 rounded-xl">
                {MEAL_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMealType(t)}
                    className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                      mealType === t ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Quantity</label>
                  <input
                    type="number"
                    step="0.25"
                    min="0.25"
                    value={qty}
                    onChange={(e) => {
                      const nextQty = Math.max(0.25, parseFloat(e.target.value) || 0.25);
                      setQty(nextQty);
                      setGrams(resolveWeightGrams(unit, nextQty, selectedFood.servingOptions));
                    }}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Unit</label>
                  <select
                    value={unit}
                    onChange={(e) => {
                      const nextUnit = e.target.value as FoodUnit;
                      setUnit(nextUnit);
                      const nextGrams = resolveWeightGrams(nextUnit, qty, selectedFood.servingOptions);
                      setGrams(nextGrams);
                    }}
                    className="w-full rounded-xl bg-white border border-black/10 px-2.5 py-2.5 text-sm"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Grams</label>
                  <input
                    type="number"
                    min="5"
                    step="5"
                    value={grams}
                    onChange={(e) => setGrams(Math.max(5, Number(e.target.value) || 5))}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="bg-[#F2ECE3] rounded-2xl p-4">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-xs text-[#6B655E]">Nutrition for {Math.round(grams)}g</span>
                  <span className="font-serif text-2xl font-medium tabular-nums text-[#1C1917]">
                    {selectedLiveMacros.calories} kcal
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-white/80 rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{selectedLiveMacros.protein}g</div>
                    <div className="text-[11px] text-[#6B655E]">Protein</div>
                  </div>
                  <div className="bg-white/80 rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{selectedLiveMacros.carbs}g</div>
                    <div className="text-[11px] text-[#6B655E]">Carbs</div>
                  </div>
                  <div className="bg-white/80 rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{selectedLiveMacros.fat}g</div>
                    <div className="text-[11px] text-[#6B655E]">Fat</div>
                  </div>
                  <div className="bg-white/80 rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{selectedLiveMacros.fiber}g</div>
                    <div className="text-[11px] text-[#6B655E]">Fiber</div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogSelectedFood}
                className="w-full min-h-[48px] py-3 rounded-2xl bg-[#1C1917] text-white text-sm font-semibold hover:bg-black transition-colors"
              >
                Add to {mealType}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Custom Food Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl p-6 shadow-xl border border-black/5 max-h-[90vh] overflow-y-auto safe-bottom">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-medium">Add custom food</h3>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-[#F2ECE3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogManual} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[#6B655E] mb-1">Dish name</label>
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="e.g. Homemade Methi Thepla"
                  className="w-full rounded-xl bg-white border border-black/10 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Calories (kcal)</label>
                  <input
                    type="number"
                    min="0"
                    value={manualCalories}
                    onChange={(e) => setManualCalories(Number(e.target.value))}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Weight (g)</label>
                  <input
                    type="number"
                    min="5"
                    value={manualGrams}
                    onChange={(e) => setManualGrams(Number(e.target.value))}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Protein (g)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={manualProtein}
                    onChange={(e) => setManualProtein(Number(e.target.value))}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={manualCarbs}
                    onChange={(e) => setManualCarbs(Number(e.target.value))}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Fat (g)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={manualFat}
                    onChange={(e) => setManualFat(Number(e.target.value))}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B655E] mb-1">Fiber (g)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={manualFiber}
                    onChange={(e) => setManualFiber(Number(e.target.value))}
                    className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] py-3 rounded-2xl bg-[#1C1917] text-white text-sm font-semibold hover:bg-black transition-colors"
              >
                Save to {mealType}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
