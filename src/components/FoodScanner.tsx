import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  Crop,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useNutrition } from '../context/NutritionContext.tsx';
import { searchIndianFoods } from '../shared/indianFoodDatabase.ts';
import {
  calculateNutritionFromPer100g,
  resolveWeightGrams,
} from '../shared/nutritionEngine.ts';
import type {
  FoodDatabaseItem,
  FoodUnit,
  MealType,
  ScanAnalysisResult,
  ScanComponent,
} from '../shared/types.ts';

interface FoodScannerProps {
  onAddedToDiary: () => void;
}

const UNITS: FoodUnit[] = ['piece', 'katori', 'bowl', 'cup', 'plate', 'serving', 'g', 'ml', 'tbsp'];
const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

export function FoodScanner({ onAddedToDiary }: FoodScannerProps) {
  const { addMeal, recordScanSummary, selectedDateKey, showToast } = useNutrition();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [cropAspect, setCropAspect] = useState<'original' | 'square' | '4:3'>('original');
  const [hintText, setHintText] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanAnalysisResult | null>(null);
  const [mealType, setMealType] = useState<MealType>(() => {
    const h = new Date().getHours();
    if (h < 11) return 'breakfast';
    if (h < 15) return 'lunch';
    if (h < 19) return 'snacks';
    return 'dinner';
  });
  const [addingComponentSearch, setAddingComponentSearch] = useState(false);
  const [componentQuery, setComponentQuery] = useState('');
  const [savingDiary, setSavingDiary] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setResult(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API is unavailable in this browser. Please upload a food photo instead.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      }, 50);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. You can allow camera access in browser settings or upload a photo below.'
          : 'Unable to open device camera. Please upload a food photo from your gallery.';
      setCameraError(msg);
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const vw = video.videoWidth || 1080;
    const vh = video.videoHeight || 1080;

    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    if (cropAspect === 'square') {
      const side = Math.min(vw, vh);
      sx = (vw - side) / 2;
      sy = (vh - side) / 2;
      sw = side;
      sh = side;
    } else if (cropAspect === '4:3') {
      if (vw / vh > 4 / 3) {
        sw = Math.round((vh * 4) / 3);
        sx = (vw - sw) / 2;
      } else {
        sh = Math.round((vw * 3) / 4);
        sy = (vh - sh) / 2;
      }
    }

    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    canvas.width = Math.round(sw * scale);
    canvas.height = Math.round(sh * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setImageDataUrl(dataUrl);
    setImageMimeType('image/jpeg');
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAnalysisError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    stopCamera();
    setResult(null);
    setAnalysisError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (cropAspect === 'square') {
          const side = Math.min(img.width, img.height);
          sx = (img.width - side) / 2;
          sy = (img.height - side) / 2;
          sw = side;
          sh = side;
        } else if (cropAspect === '4:3') {
          if (img.width / img.height > 4 / 3) {
            sw = Math.round((img.height * 4) / 3);
            sx = (img.width - sw) / 2;
          } else {
            sh = Math.round((img.width * 3) / 4);
            sy = (img.height - sh) / 2;
          }
        }

        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        canvas.width = Math.round(sw * scale);
        canvas.height = Math.round(sh * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        setImageDataUrl(canvas.toDataURL('image/jpeg', 0.88));
        setImageMimeType('image/jpeg');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const runAnalysis = async () => {
    if (!imageDataUrl) return;
    setAnalyzing(true);
    setAnalysisError(null);

    try {
      const res = await fetch('/api/ai/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageDataUrl,
          mimeType: imageMimeType,
          hint: hintText,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to analyze food photo.');
      }
      const scanResult = json as ScanAnalysisResult;
      setResult(scanResult);

      if (scanResult.isFoodDetected) {
        const totalCal = scanResult.components.reduce((s, c) => s + c.calories, 0);
        await recordScanSummary({
          dishTitle: scanResult.dishTitle,
          cuisine: scanResult.cuisine,
          totalCalories: totalCal,
          componentsCount: scanResult.components.length,
          confidence: scanResult.overallConfidence,
        });
      }
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Unable to reach AI food recognition service.');
    } finally {
      setAnalyzing(false);
    }
  };

  const updateComponent = (id: string, updater: (prev: ScanComponent) => ScanComponent) => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        components: prev.components.map((c) => (c.id === id ? updater(c) : c)),
      };
    });
  };

  const handleWeightEdit = (id: string, grams: number) => {
    const safeGrams = Math.max(5, Math.round(grams || 5));
    updateComponent(id, (c) => {
      const nextMacros = calculateNutritionFromPer100g(c.per100g, safeGrams);
      return {
        ...c,
        estimatedWeightGrams: safeGrams,
        portionLabel: `${c.quantity} ${c.unit} (~${safeGrams}g)`,
        ...nextMacros,
      };
    });
  };

  const handleQuantityEdit = (id: string, qty: number) => {
    const safeQty = Math.max(0.25, qty || 0.25);
    updateComponent(id, (c) => {
      const perUnit = c.quantity > 0 ? c.estimatedWeightGrams / c.quantity : resolveWeightGrams(c.unit, 1);
      const nextGrams = Math.max(5, Math.round(safeQty * perUnit));
      const nextMacros = calculateNutritionFromPer100g(c.per100g, nextGrams);
      return {
        ...c,
        quantity: safeQty,
        estimatedWeightGrams: nextGrams,
        portionLabel: `${safeQty} ${c.unit} (~${nextGrams}g)`,
        ...nextMacros,
      };
    });
  };

  const handleUnitEdit = (id: string, nextUnit: FoodUnit) => {
    updateComponent(id, (c) => {
      const nextGrams =
        nextUnit === 'g' || nextUnit === 'ml'
          ? c.estimatedWeightGrams
          : resolveWeightGrams(nextUnit, c.quantity);
      const nextMacros = calculateNutritionFromPer100g(c.per100g, nextGrams);
      return {
        ...c,
        unit: nextUnit,
        quantity: nextUnit === 'g' || nextUnit === 'ml' ? nextGrams : c.quantity,
        estimatedWeightGrams: nextGrams,
        portionLabel: `${nextUnit === 'g' || nextUnit === 'ml' ? nextGrams : c.quantity} ${nextUnit} (~${nextGrams}g)`,
        ...nextMacros,
      };
    });
  };

  const addDbComponent = (item: FoodDatabaseItem) => {
    const grams = item.defaultServing.grams;
    const macros = calculateNutritionFromPer100g(item.per100g, grams);
    const comp: ScanComponent = {
      id: `manual_comp_${Date.now()}`,
      name: item.name,
      indianAlias: item.aliases[0],
      category: item.category,
      cuisine: item.cuisine,
      portionLabel: item.defaultServing.label,
      unit: item.defaultServing.unit,
      quantity: 1,
      estimatedWeightGrams: grams,
      per100g: item.per100g,
      ...macros,
      confidence: 1,
      ingredients: item.ingredients,
      matchedDbId: item.id,
      included: true,
    };
    setResult((prev) =>
      prev
        ? { ...prev, isFoodDetected: true, components: [...prev.components, comp] }
        : prev,
    );
    setAddingComponentSearch(false);
    setComponentQuery('');
  };

  const activeComponents = useMemo(
    () => (result?.components ?? []).filter((c) => c.included),
    [result],
  );

  const totalResultNutrition = useMemo(() => {
    return activeComponents.reduce(
      (acc, c) => ({
        calories: acc.calories + c.calories,
        protein: Number((acc.protein + c.protein).toFixed(1)),
        carbs: Number((acc.carbs + c.carbs).toFixed(1)),
        fat: Number((acc.fat + c.fat).toFixed(1)),
        fiber: Number((acc.fiber + c.fiber).toFixed(1)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
    );
  }, [activeComponents]);

  const handleAddAllToDiary = async () => {
    if (!result || activeComponents.length === 0) return;
    setSavingDiary(true);
    try {
      for (const comp of activeComponents) {
        await addMeal({
          dateKey: selectedDateKey,
          mealType,
          name: comp.name,
          indianCategory: comp.category,
          cuisine: comp.cuisine,
          portionLabel: comp.portionLabel,
          unit: comp.unit,
          quantity: comp.quantity,
          weightGrams: comp.estimatedWeightGrams,
          calories: comp.calories,
          protein: comp.protein,
          carbs: comp.carbs,
          fat: comp.fat,
          fiber: comp.fiber,
          sugar: comp.sugar,
          sodiumMg: comp.sodiumMg,
          confidence: comp.confidence,
          ingredients: comp.ingredients,
          imageUrl: '/src/assets/images/indian_thali_meal_1795681405462.jpg',
          source: 'ai_scan',
        });
      }
      showToast(`Logged ${activeComponents.length} item(s) to ${mealType}`);
      onAddedToDiary();
    } finally {
      setSavingDiary(false);
    }
  };

  const filteredAddItems = useMemo(
    () => searchIndianFoods(componentQuery).slice(0, 6),
    [componentQuery],
  );

  // SCREEN 3: FOOD ANALYSIS RESULT
  if (result) {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#9A9288]">AI Food Analysis Result</p>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-0.5">
              {result.dishTitle}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setImageDataUrl(null);
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F2ECE3] text-xs font-medium text-[#1C1917] inline-flex items-center gap-1.5 hover:bg-[#E8DFD3] transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New scan
          </button>
        </div>

        {!result.isFoodDetected && (
          <div className="bg-[#F9EAE1] rounded-2xl p-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#A84A34] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#1C1917]">No recognizable food detected</h3>
              <p className="text-xs text-[#6B655E] mt-1 leading-relaxed">
                {result.warnings[0] || 'Please retake a clearer, well-lit photo of your meal or add items manually below.'}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Photo & Summary */}
          <div className="lg:col-span-5 space-y-4">
            {imageDataUrl && (
              <div className="bg-white rounded-3xl p-3 shadow-xs border border-black/[0.04]">
                <img
                  src={imageDataUrl}
                  alt={result.dishTitle}
                  className="w-full aspect-[4/3] object-cover rounded-2xl"
                />
              </div>
            )}

            <div className="bg-white rounded-3xl p-5 border border-black/[0.04] space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6B655E]">
                <span>{result.cuisine} · {result.foodCategory}</span>
                <span className="tabular-nums font-medium text-[#1C1917]">
                  {Math.round(result.overallConfidence * 100)}% confidence
                </span>
              </div>
              <p className="text-sm text-[#6B655E] leading-relaxed">{result.summary}</p>

              {result.warnings.length > 0 && (
                <div className="bg-[#FAF7F2] rounded-2xl p-3.5 text-xs text-[#6B655E] space-y-1">
                  {result.warnings.map((w, i) => (
                    <p key={i}>• {w}</p>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-black/[0.06]">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-xs text-[#9A9288]">Plate total</span>
                  <span className="font-serif text-3xl font-medium tabular-nums text-[#1C1917]">
                    {totalResultNutrition.calories} kcal
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-[#FAF7F2] rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{totalResultNutrition.protein}g</div>
                    <div className="text-[11px] text-[#6B655E]">Protein</div>
                  </div>
                  <div className="bg-[#FAF7F2] rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{totalResultNutrition.carbs}g</div>
                    <div className="text-[11px] text-[#6B655E]">Carbs</div>
                  </div>
                  <div className="bg-[#FAF7F2] rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{totalResultNutrition.fat}g</div>
                    <div className="text-[11px] text-[#6B655E]">Fat</div>
                  </div>
                  <div className="bg-[#FAF7F2] rounded-xl py-2">
                    <div className="text-xs font-semibold tabular-nums">{totalResultNutrition.fiber}g</div>
                    <div className="text-[11px] text-[#6B655E]">Fiber</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editable Component Breakdown */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                Detected components ({activeComponents.length})
              </h2>
              <button
                type="button"
                onClick={() => setAddingComponentSearch((v) => !v)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F2ECE3] text-xs font-medium text-[#1C1917] inline-flex items-center gap-1.5 hover:bg-[#E8DFD3] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add missing item
              </button>
            </div>

            {addingComponentSearch && (
              <div className="bg-white rounded-2xl p-4 border border-black/10 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#9A9288] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={componentQuery}
                    onChange={(e) => setComponentQuery(e.target.value)}
                    placeholder="Search Indian dish (e.g. Chapati, Dal, Curd, Raita)..."
                    className="w-full rounded-xl bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
                  />
                </div>
                <div className="divide-y divide-black/[0.05]">
                  {filteredAddItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => addDbComponent(item)}
                      className="w-full py-2.5 flex items-center justify-between text-left hover:bg-[#FAF7F2] px-2 rounded-lg transition-colors"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#1C1917]">{item.name}</div>
                        <div className="text-xs text-[#9A9288]">{item.defaultServing.label}</div>
                      </div>
                      <span className="text-xs font-medium text-[#D27E58] tabular-nums">
                        + {Math.round((item.per100g.calories * item.defaultServing.grams) / 100)} kcal
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {result.components.map((comp) => (
                <div
                  key={comp.id}
                  className={`bg-white rounded-3xl p-5 border transition-opacity ${
                    comp.included ? 'border-black/[0.05]' : 'border-black/[0.03] opacity-55'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        value={comp.name}
                        onChange={(e) =>
                          updateComponent(comp.id, (prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="font-medium text-base text-[#1C1917] bg-transparent border-b border-transparent focus:border-[#E69A76] focus:outline-none w-full"
                      />
                      <div className="text-xs text-[#9A9288] mt-1 tabular-nums">
                        {comp.category} · {comp.cuisine} · {Math.round(comp.confidence * 100)}% confidence
                        {comp.isEstimateUncertain ? ' · Approximate portion' : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-serif text-xl font-medium tabular-nums text-[#1C1917]">
                        {comp.calories} kcal
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateComponent(comp.id, (prev) => ({ ...prev, included: !prev.included }))
                        }
                        aria-label={comp.included ? 'Remove component' : 'Include component'}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#FAF7F2] text-[#6B655E] hover:text-[#A84A34]"
                      >
                        {comp.included ? <Trash2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {comp.included && (
                    <>
                      <div className="grid grid-cols-3 gap-2.5 mt-4">
                        <div>
                          <label className="block text-[11px] text-[#9A9288] mb-1">Qty</label>
                          <input
                            type="number"
                            step="0.25"
                            min="0.25"
                            value={comp.quantity}
                            onChange={(e) => handleQuantityEdit(comp.id, parseFloat(e.target.value))}
                            className="w-full rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#9A9288] mb-1">Unit</label>
                          <select
                            value={comp.unit}
                            onChange={(e) => handleUnitEdit(comp.id, e.target.value as FoodUnit)}
                            className="w-full rounded-xl bg-[#FAF7F2] px-2.5 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
                          >
                            {UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#9A9288] mb-1">Weight (g)</label>
                          <input
                            type="number"
                            min="5"
                            step="5"
                            value={comp.estimatedWeightGrams}
                            onChange={(e) => handleWeightEdit(comp.id, Number(e.target.value))}
                            className="w-full rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B655E] mt-3 tabular-nums">
                        <span>Protein {comp.protein}g</span>
                        <span>Carbs {comp.carbs}g</span>
                        <span>Fat {comp.fat}g</span>
                        <span>Fiber {comp.fiber}g</span>
                      </div>

                      {comp.ingredients.length > 0 && (
                        <p className="text-[11px] text-[#9A9288] mt-2">
                          Ingredients: {comp.ingredients.join(', ')}
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* Meal Type + ADD TO FOOD DIARY */}
            <div className="bg-white rounded-3xl p-5 border border-black/[0.05] space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6B655E] mb-2">Log under meal</label>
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
              </div>

              <button
                type="button"
                disabled={savingDiary || activeComponents.length === 0}
                onClick={handleAddAllToDiary}
                className="w-full min-h-[48px] py-3.5 px-6 rounded-2xl bg-[#1C1917] hover:bg-black text-white text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                {savingDiary ? 'SAVING TO DIARY...' : 'ADD TO FOOD DIARY'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 2: AI FOOD SCANNER
  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="text-xs text-[#9A9288]">AI Vision Recognition</p>
        <h1 className="font-serif text-3xl font-medium text-[#1C1917] mt-1">Scan your meal</h1>
        <p className="text-sm text-[#6B655E] mt-1 max-w-2xl">
          Capture or upload an Indian thali, South Indian breakfast, or single dish. Our AI identifies individual plate components, weights, and macros.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Camera / Image Preview Stage */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-4 sm:p-5 border border-black/[0.04] shadow-[0_2px_18px_rgba(28,25,23,0.04)]">
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#F2ECE3] flex items-center justify-center">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : imageDataUrl ? (
              <img
                src={imageDataUrl}
                alt="Selected food for analysis"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-6 max-w-xs">
                <div className="w-14 h-14 rounded-full bg-white mx-auto flex items-center justify-center text-[#D27E58] mb-3 shadow-xs">
                  <Camera className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#1C1917]">Ready to scan</h3>
                <p className="text-xs text-[#6B655E] mt-1 leading-relaxed">
                  Open your camera or upload a photo from gallery for multi-dish Indian food recognition.
                </p>
              </div>
            )}

            {analyzing && (
              <div className="absolute inset-0 bg-[#1C1917]/55 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6">
                <Loader2 className="w-8 h-8 animate-spin text-[#F9EAE1] mb-3" />
                <p className="font-serif text-lg font-medium">Identifying dishes & portions...</p>
                <p className="text-xs text-white/80 mt-1">
                  Decomposing plate components and matching Indian nutrition data
                </p>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div className="flex items-center gap-2">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1C1917] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-black transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  Open camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={captureFromCamera}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#E69A76] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#D27E58] transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  Capture photo
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F2ECE3] text-[#1C1917] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#E8DFD3] transition-colors"
              >
                <ImagePlus className="w-4 h-4" />
                Gallery upload
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {imageDataUrl && !cameraActive && (
              <button
                type="button"
                onClick={() => {
                  setImageDataUrl(null);
                  setAnalysisError(null);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#6B655E] hover:bg-[#F2ECE3] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake
              </button>
            )}
          </div>

          {cameraError && (
            <div className="mt-4 bg-[#F9EAE1] rounded-2xl p-3.5 text-xs text-[#7D3A27] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
          )}

          {analysisError && (
            <div className="mt-4 bg-[#F9EAE1] rounded-2xl p-3.5 text-xs text-[#7D3A27] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{analysisError}</span>
            </div>
          )}
        </div>

        {/* Right: Framing, Hint & Submit */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-black/[0.04] space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#6B655E] mb-2">
              <Crop className="w-3.5 h-3.5" />
              Crop & Framing
            </div>
            <div className="grid grid-cols-3 gap-1.5 bg-[#F2ECE3] p-1 rounded-xl">
              {(['original', '4:3', 'square'] as const).map((aspect) => (
                <button
                  key={aspect}
                  type="button"
                  onClick={() => setCropAspect(aspect)}
                  className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                    cropAspect === aspect ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
                  }`}
                >
                  {aspect}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6B655E] mb-1.5">
              Optional meal context (helps accuracy)
            </label>
            <input
              type="text"
              value={hintText}
              onChange={(e) => setHintText(e.target.value)}
              placeholder="e.g. Homemade ragi mudde with bassaru, less oil"
              className="w-full rounded-xl bg-[#FAF7F2] border border-black/[0.06] px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#E69A76]"
            />
          </div>

          <button
            type="button"
            disabled={!imageDataUrl || analyzing}
            onClick={runAnalysis}
            className="w-full min-h-[48px] py-3.5 px-6 rounded-2xl bg-[#E69A76] hover:bg-[#D27E58] text-white text-sm font-semibold transition-colors disabled:opacity-45"
          >
            {analyzing ? 'Analyzing meal...' : 'Analyze food with AI'}
          </button>

          <div className="bg-[#FAF7F2] rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-semibold text-[#1C1917]">Tips for Indian plates</h3>
            <ul className="text-xs text-[#6B655E] space-y-1.5 leading-relaxed">
              <li>• Hold phone directly above thalis so every katori is visible.</li>
              <li>• Mention homemade vs restaurant ghee/oil in the note above.</li>
              <li>• You can adjust every detected item’s weight and unit before logging.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
