import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from '../firebase.ts';
import {
  calculatePersonalizedTargets,
  formatDateKey,
} from '../shared/nutritionEngine.ts';
import type {
  DailyMetricLog,
  FavoriteItem,
  MealEntry,
  MealType,
  ScanRecord,
  UserProfile,
} from '../shared/types.ts';

const DEMO_STORAGE_KEY = 'aahara_demo_state_v1';

const IMG_THALI = '/src/assets/images/indian_thali_meal_1795681405462.jpg';
const IMG_IDLI = '/src/assets/images/idli_sambar_morning_1795681408135.jpg';
const IMG_POHA = '/src/assets/images/poha_breakfast_bowl_1795681407690.jpg';
const IMG_PANEER = '/src/assets/images/paneer_tikka_bowl_1795681407751.jpg';

function buildDefaultProfile(uid: string, displayName: string, email?: string, photoURL?: string): UserProfile {
  const targets = calculatePersonalizedTargets({
    age: 27,
    sex: 'female',
    heightCm: 165,
    weightKg: 62,
    activityLevel: 'moderate',
    goalType: 'improve_nutrition',
  });
  return {
    uid,
    displayName: displayName || 'Ananya',
    email: email || '',
    photoURL: photoURL || '',
    age: 27,
    sex: 'female',
    heightCm: 165,
    weightKg: 62,
    goalWeightKg: 58,
    activityLevel: 'moderate',
    goalType: 'improve_nutrition',
    dietaryPreference: 'vegetarian',
    allergies: [],
    calorieGoal: targets.calorieGoal,
    proteinGoal: targets.proteinGoal,
    carbsGoal: targets.carbsGoal,
    fatGoal: targets.fatGoal,
    fiberGoal: targets.fiberGoal,
    waterGoalMl: targets.waterGoalMl,
    units: 'metric',
    notificationsEnabled: true,
    onboardingCompleted: false,
  };
}

function buildSeedDemoData(todayKey: string): {
  profile: UserProfile;
  meals: MealEntry[];
  favorites: FavoriteItem[];
  dailyMetrics: Record<string, DailyMetricLog>;
} {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const twoDaysAgo = new Date();
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  const profile = buildDefaultProfile('demo-user', 'Ananya', '', '');
  profile.calorieGoal = 2000;
  profile.proteinGoal = 85;
  profile.carbsGoal = 240;
  profile.fatGoal = 62;
  profile.fiberGoal = 30;
  profile.waterGoalMl = 2400;
  profile.onboardingCompleted = true;

  const meals: MealEntry[] = [
    {
      id: 'demo_m1',
      userId: 'demo-user',
      dateKey: todayKey,
      mealType: 'breakfast',
      name: 'Steamed Idli & Vegetable Sambar',
      indianCategory: 'South Indian',
      cuisine: 'Indian',
      portionLabel: '3 idlis + 1 katori sambar',
      unit: 'plate',
      quantity: 1,
      weightGrams: 270,
      calories: 278,
      protein: 9.8,
      carbs: 51.6,
      fat: 2.8,
      fiber: 5.4,
      sugar: 3.3,
      sodiumMg: 465,
      ingredients: ['Parboiled rice', 'Urad dal', 'Toor dal', 'Drumstick', 'Tamarind'],
      imageUrl: IMG_IDLI,
      source: 'database',
      timeLabel: '08:30 AM',
    },
    {
      id: 'demo_m2',
      userId: 'demo-user',
      dateKey: todayKey,
      mealType: 'lunch',
      name: 'Yellow Dal Tadka, 2 Chapatis & Palak Paneer',
      indianCategory: 'North Indian',
      cuisine: 'Indian',
      portionLabel: '1 balanced thali',
      unit: 'plate',
      quantity: 1,
      weightGrams: 460,
      calories: 562,
      protein: 24.6,
      carbs: 69.4,
      fat: 18.2,
      fiber: 11.8,
      sugar: 4.5,
      sodiumMg: 540,
      ingredients: ['Toor dal', 'Whole wheat atta', 'Spinach', 'Paneer', 'Cumin'],
      imageUrl: IMG_THALI,
      source: 'database',
      timeLabel: '01:15 PM',
    },
    {
      id: 'demo_m3',
      userId: 'demo-user',
      dateKey: todayKey,
      mealType: 'snacks',
      name: 'Kanda Poha with Roasted Peanuts',
      indianCategory: 'Regional Specialties',
      cuisine: 'Indian',
      portionLabel: '1 small bowl (150g)',
      unit: 'bowl',
      quantity: 1,
      weightGrams: 150,
      calories: 237,
      protein: 5.1,
      carbs: 41.4,
      fat: 5.7,
      fiber: 3.0,
      sugar: 2.2,
      sodiumMg: 310,
      ingredients: ['Flattened rice', 'Onions', 'Peanuts', 'Pomegranate'],
      imageUrl: IMG_POHA,
      source: 'database',
      timeLabel: '04:45 PM',
    },
    {
      id: 'demo_m4',
      userId: 'demo-user',
      dateKey: formatDateKey(yesterday),
      mealType: 'lunch',
      name: 'Grilled Paneer Tikka Wellness Bowl',
      indianCategory: 'Dairy, Eggs & Meat',
      cuisine: 'Indian',
      portionLabel: '1 bowl (280g)',
      unit: 'bowl',
      quantity: 1,
      weightGrams: 280,
      calories: 454,
      protein: 31.4,
      carbs: 26.3,
      fat: 24.1,
      fiber: 7.8,
      imageUrl: IMG_PANEER,
      source: 'database',
      timeLabel: '01:30 PM',
    },
    {
      id: 'demo_m5',
      userId: 'demo-user',
      dateKey: formatDateKey(yesterday),
      mealType: 'dinner',
      name: 'Balanced Homestyle Thali',
      indianCategory: 'North Indian',
      cuisine: 'Indian',
      portionLabel: '1 plate (420g)',
      unit: 'plate',
      quantity: 1,
      weightGrams: 420,
      calories: 510,
      protein: 20.1,
      carbs: 68.0,
      fat: 14.5,
      fiber: 9.6,
      imageUrl: IMG_THALI,
      source: 'database',
      timeLabel: '08:10 PM',
    },
    {
      id: 'demo_m6',
      userId: 'demo-user',
      dateKey: formatDateKey(twoDaysAgo),
      mealType: 'breakfast',
      name: 'Masala Dosa & Sambar',
      indianCategory: 'South Indian',
      cuisine: 'Indian',
      portionLabel: '1 dosa (220g)',
      unit: 'piece',
      quantity: 1,
      weightGrams: 220,
      calories: 410,
      protein: 10.2,
      carbs: 62.4,
      fat: 12.1,
      fiber: 5.2,
      imageUrl: IMG_IDLI,
      source: 'database',
      timeLabel: '09:00 AM',
    },
    {
      id: 'demo_m7',
      userId: 'demo-user',
      dateKey: formatDateKey(threeDaysAgo),
      mealType: 'lunch',
      name: 'Kanda Poha & Sprouts Chaat',
      indianCategory: 'Regional Specialties',
      cuisine: 'Indian',
      portionLabel: '1 bowl',
      unit: 'bowl',
      quantity: 1,
      weightGrams: 300,
      calories: 385,
      protein: 15.8,
      carbs: 59.0,
      fat: 7.4,
      fiber: 8.9,
      imageUrl: IMG_POHA,
      source: 'database',
      timeLabel: '01:05 PM',
    },
  ];

  const favorites: FavoriteItem[] = [
    {
      id: 'fav_rec_masala_dosa',
      userId: 'demo-user',
      itemType: 'recipe',
      itemId: 'rec_masala_dosa',
      title: 'Crisp Golden Masala Dosa with Sambar',
      calories: 385,
      protein: 10.6,
      imageUrl: '/src/assets/images/masala_dosa_breakfast_1795681406172.jpg',
    },
    {
      id: 'fav_rec_paneer_tikka_bowl',
      userId: 'demo-user',
      itemType: 'recipe',
      itemId: 'rec_paneer_tikka_bowl',
      title: 'High-Protein Paneer Tikka & Sprouts Bowl',
      calories: 418,
      protein: 28.4,
      imageUrl: IMG_PANEER,
    },
  ];

  const dailyMetrics: Record<string, DailyMetricLog> = {
    [todayKey]: { id: todayKey, userId: 'demo-user', dateKey: todayKey, weightKg: 62.0, waterMl: 1500 },
    [formatDateKey(yesterday)]: { id: formatDateKey(yesterday), userId: 'demo-user', dateKey: formatDateKey(yesterday), weightKg: 62.2, waterMl: 2100 },
    [formatDateKey(twoDaysAgo)]: { id: formatDateKey(twoDaysAgo), userId: 'demo-user', dateKey: formatDateKey(twoDaysAgo), weightKg: 62.4, waterMl: 1900 },
    [formatDateKey(threeDaysAgo)]: { id: formatDateKey(threeDaysAgo), userId: 'demo-user', dateKey: formatDateKey(threeDaysAgo), weightKg: 62.5, waterMl: 2250 },
  };

  return { profile, meals, favorites, dailyMetrics };
}

function makeDocId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeString(val: string | undefined, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

interface NutritionContextValue {
  user: User | null;
  authReady: boolean;
  isDemoMode: boolean;
  profile: UserProfile;
  meals: MealEntry[];
  favorites: FavoriteItem[];
  scans: ScanRecord[];
  dailyMetrics: Record<string, DailyMetricLog>;
  selectedDateKey: string;
  setSelectedDateKey: (dateKey: string) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addMeal: (meal: Omit<MealEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMeal: (mealId: string, updates: Partial<MealEntry>) => Promise<void>;
  deleteMeal: (mealId: string) => Promise<void>;
  recordScanSummary: (scan: Omit<ScanRecord, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  toggleFavorite: (item: Omit<FavoriteItem, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  updateWaterOrWeight: (dateKey: string, patch: { waterMl?: number; weightKg?: number }) => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const NutritionContext = createContext<NutritionContextValue | null>(null);

export function NutritionProvider({ children }: { children: React.ReactNode }) {
  const todayKey = formatDateKey(new Date());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [demoState, setDemoState] = useState(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as {
          profile: UserProfile;
          meals: MealEntry[];
          favorites: FavoriteItem[];
          dailyMetrics: Record<string, DailyMetricLog>;
          scans?: ScanRecord[];
        };
      }
    } catch {
      // ignore parse errors
    }
    return { ...buildSeedDemoData(todayKey), scans: [] as ScanRecord[] };
  });

  const [cloudProfile, setCloudProfile] = useState<UserProfile | null>(null);
  const [cloudMeals, setCloudMeals] = useState<MealEntry[]>([]);
  const [cloudFavorites, setCloudFavorites] = useState<FavoriteItem[]>([]);
  const [cloudScans, setCloudScans] = useState<ScanRecord[]>([]);
  const [cloudMetrics, setCloudMetrics] = useState<Record<string, DailyMetricLog>>({});
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aahara_recent_searches');
      return saved ? (JSON.parse(saved) as string[]) : ['Masala Dosa', 'Idli', 'Chapati', 'Poha', 'Dal Tadka'];
    } catch {
      return ['Masala Dosa', 'Idli', 'Chapati', 'Poha', 'Dal Tadka'];
    }
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Persist demo state safely
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoState));
      } catch {
        // ignore quota errors
      }
    }
  }, [demoState, user]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userDocRef);
          if (!snap.exists()) {
            const fresh = buildDefaultProfile(
              firebaseUser.uid,
              firebaseUser.displayName || 'Friend',
              firebaseUser.email || '',
              firebaseUser.photoURL || '',
            );
            await setDoc(userDocRef, {
              ...fresh,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
        }
      } else {
        setCloudProfile(null);
        setCloudMeals([]);
        setCloudFavorites([]);
        setCloudScans([]);
        setCloudMetrics({});
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Attach real-time Firestore listeners only when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setCloudProfile(snap.data() as UserProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`),
    );

    const unsubMeals = onSnapshot(
      query(collection(db, 'users', uid, 'meals'), orderBy('createdAt', 'desc')),
      (snap) => {
        setCloudMeals(snap.docs.map((d) => d.data() as MealEntry));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/meals`),
    );

    const unsubFavs = onSnapshot(
      query(collection(db, 'users', uid, 'favorites'), orderBy('createdAt', 'desc')),
      (snap) => {
        setCloudFavorites(snap.docs.map((d) => d.data() as FavoriteItem));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/favorites`),
    );

    const unsubScans = onSnapshot(
      query(collection(db, 'users', uid, 'scans'), orderBy('createdAt', 'desc')),
      (snap) => {
        setCloudScans(snap.docs.map((d) => d.data() as ScanRecord));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/scans`),
    );

    const unsubMetrics = onSnapshot(
      collection(db, 'users', uid, 'dailyMetrics'),
      (snap) => {
        const next: Record<string, DailyMetricLog> = {};
        snap.docs.forEach((d) => {
          const item = d.data() as DailyMetricLog;
          next[item.dateKey] = item;
        });
        setCloudMetrics(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/dailyMetrics`),
    );

    return () => {
      unsubProfile();
      unsubMeals();
      unsubFavs();
      unsubScans();
      unsubMetrics();
    };
  }, [authReady, user]);

  const isDemoMode = !user;
  const profile = useMemo(() => {
    if (user) {
      return (
        cloudProfile ??
        buildDefaultProfile(
          user.uid,
          user.displayName || 'Friend',
          user.email || '',
          user.photoURL || '',
        )
      );
    }
    return demoState.profile;
  }, [user, cloudProfile, demoState.profile]);

  const meals = user ? cloudMeals : demoState.meals;
  const favorites = user ? cloudFavorites : demoState.favorites;
  const scans = user ? cloudScans : (demoState.scans ?? []);
  const dailyMetrics = user ? cloudMetrics : demoState.dailyMetrics;

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      try {
        localStorage.setItem('aahara_recent_searches', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in with Google. Your diary is synced.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled';
      showToast(msg);
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    await signOutUser();
    showToast('Signed out.');
  }, [showToast]);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          profile: { ...prev.profile, ...updates },
        }));
        showToast('Nutrition profile updated');
        return;
      }
      const path = `users/${user.uid}`;
      const allowed: Record<string, unknown> = {};
      if (updates.displayName !== undefined) allowed.displayName = sanitizeString(updates.displayName, 120) || 'Friend';
      if (updates.age !== undefined) allowed.age = Math.min(110, Math.max(13, Math.round(updates.age)));
      if (updates.sex !== undefined) allowed.sex = updates.sex;
      if (updates.heightCm !== undefined) allowed.heightCm = Math.min(250, Math.max(80, Number(updates.heightCm)));
      if (updates.weightKg !== undefined) allowed.weightKg = Math.min(300, Math.max(25, Number(updates.weightKg)));
      if (updates.goalWeightKg !== undefined) allowed.goalWeightKg = Math.min(300, Math.max(25, Number(updates.goalWeightKg)));
      if (updates.activityLevel !== undefined) allowed.activityLevel = updates.activityLevel;
      if (updates.goalType !== undefined) allowed.goalType = updates.goalType;
      if (updates.dietaryPreference !== undefined) allowed.dietaryPreference = updates.dietaryPreference;
      if (updates.allergies !== undefined) allowed.allergies = updates.allergies.slice(0, 15).map((a) => sanitizeString(a, 40));
      if (updates.calorieGoal !== undefined) allowed.calorieGoal = Math.min(6000, Math.max(900, Math.round(updates.calorieGoal)));
      if (updates.proteinGoal !== undefined) allowed.proteinGoal = Math.min(400, Math.max(20, Math.round(updates.proteinGoal)));
      if (updates.carbsGoal !== undefined) allowed.carbsGoal = Math.min(800, Math.max(20, Math.round(updates.carbsGoal)));
      if (updates.fatGoal !== undefined) allowed.fatGoal = Math.min(300, Math.max(10, Math.round(updates.fatGoal)));
      if (updates.fiberGoal !== undefined) allowed.fiberGoal = Math.min(120, Math.max(5, Math.round(updates.fiberGoal)));
      if (updates.waterGoalMl !== undefined) allowed.waterGoalMl = Math.min(8000, Math.max(500, Math.round(updates.waterGoalMl)));
      if (updates.units !== undefined) allowed.units = updates.units;
      if (updates.notificationsEnabled !== undefined) allowed.notificationsEnabled = Boolean(updates.notificationsEnabled);
      if (updates.onboardingCompleted !== undefined) allowed.onboardingCompleted = Boolean(updates.onboardingCompleted);

      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...allowed,
          updatedAt: serverTimestamp(),
        });
        showToast('Profile & goals saved');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, showToast],
  );

  const addMeal = useCallback(
    async (meal: Omit<MealEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      const mealId = makeDocId('meal');
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (!user) {
        const entry: MealEntry = {
          ...meal,
          id: mealId,
          userId: 'demo-user',
          timeLabel: meal.timeLabel || nowTime,
        };
        setDemoState((prev) => ({
          ...prev,
          meals: [entry, ...prev.meals],
        }));
        showToast(`Added ${meal.name} to ${meal.mealType}`);
        return;
      }

      const path = `users/${user.uid}/meals/${mealId}`;
      const payload: Record<string, unknown> = {
        id: mealId,
        userId: user.uid,
        dateKey: meal.dateKey,
        mealType: meal.mealType,
        name: sanitizeString(meal.name, 160) || 'Food item',
        indianCategory: sanitizeString(meal.indianCategory, 80),
        cuisine: sanitizeString(meal.cuisine || 'Indian', 80),
        portionLabel: sanitizeString(meal.portionLabel, 80),
        unit: meal.unit,
        quantity: Math.min(2000, Math.max(0.05, Number(meal.quantity) || 1)),
        weightGrams: Math.min(10000, Math.max(1, Number(meal.weightGrams) || 100)),
        calories: Math.min(10000, Math.max(0, Math.round(meal.calories))),
        protein: Math.min(1000, Math.max(0, Number(meal.protein) || 0)),
        carbs: Math.min(2000, Math.max(0, Number(meal.carbs) || 0)),
        fat: Math.min(1000, Math.max(0, Number(meal.fat) || 0)),
        fiber: Math.min(500, Math.max(0, Number(meal.fiber) || 0)),
        sugar: Math.min(1000, Math.max(0, Number(meal.sugar ?? 0))),
        sodiumMg: Math.min(30000, Math.max(0, Math.round(meal.sodiumMg ?? 0))),
        ingredients: (meal.ingredients ?? []).slice(0, 20).map((i) => sanitizeString(i, 60)),
        imageUrl: sanitizeString(meal.imageUrl, 500),
        source: meal.source,
        timeLabel: sanitizeString(meal.timeLabel || nowTime, 20),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (meal.confidence !== undefined) {
        payload.confidence = Math.min(1, Math.max(0, Number(meal.confidence)));
      }

      try {
        await setDoc(doc(db, 'users', user.uid, 'meals', mealId), payload);
        showToast(`Added ${meal.name} to ${meal.mealType}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, showToast],
  );

  const updateMeal = useCallback(
    async (mealId: string, updates: Partial<MealEntry>) => {
      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          meals: prev.meals.map((m) => (m.id === mealId ? { ...m, ...updates } : m)),
        }));
        showToast('Meal updated');
        return;
      }

      const path = `users/${user.uid}/meals/${mealId}`;
      const allowed: Record<string, unknown> = {};
      if (updates.dateKey !== undefined) allowed.dateKey = updates.dateKey;
      if (updates.mealType !== undefined) allowed.mealType = updates.mealType;
      if (updates.name !== undefined) allowed.name = sanitizeString(updates.name, 160);
      if (updates.portionLabel !== undefined) allowed.portionLabel = sanitizeString(updates.portionLabel, 80);
      if (updates.unit !== undefined) allowed.unit = updates.unit;
      if (updates.quantity !== undefined) allowed.quantity = Math.min(2000, Math.max(0.05, Number(updates.quantity)));
      if (updates.weightGrams !== undefined) allowed.weightGrams = Math.min(10000, Math.max(1, Number(updates.weightGrams)));
      if (updates.calories !== undefined) allowed.calories = Math.min(10000, Math.max(0, Math.round(updates.calories)));
      if (updates.protein !== undefined) allowed.protein = Math.min(1000, Math.max(0, Number(updates.protein)));
      if (updates.carbs !== undefined) allowed.carbs = Math.min(2000, Math.max(0, Number(updates.carbs)));
      if (updates.fat !== undefined) allowed.fat = Math.min(1000, Math.max(0, Number(updates.fat)));
      if (updates.fiber !== undefined) allowed.fiber = Math.min(500, Math.max(0, Number(updates.fiber)));
      if (updates.sugar !== undefined) allowed.sugar = Math.min(1000, Math.max(0, Number(updates.sugar)));
      if (updates.sodiumMg !== undefined) allowed.sodiumMg = Math.min(30000, Math.max(0, Math.round(updates.sodiumMg)));
      if (updates.timeLabel !== undefined) allowed.timeLabel = sanitizeString(updates.timeLabel, 20);

      try {
        await updateDoc(doc(db, 'users', user.uid, 'meals', mealId), {
          ...allowed,
          updatedAt: serverTimestamp(),
        });
        showToast('Meal updated');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, showToast],
  );

  const deleteMeal = useCallback(
    async (mealId: string) => {
      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          meals: prev.meals.filter((m) => m.id !== mealId),
        }));
        showToast('Removed from diary');
        return;
      }

      const path = `users/${user.uid}/meals/${mealId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'meals', mealId));
        showToast('Removed from diary');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, showToast],
  );

  const recordScanSummary = useCallback(
    async (scan: Omit<ScanRecord, 'id' | 'userId' | 'createdAt'>) => {
      const scanId = makeDocId('scan');
      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          scans: [{ ...scan, id: scanId, userId: 'demo-user' }, ...(prev.scans ?? [])].slice(0, 20),
        }));
        return;
      }
      const path = `users/${user.uid}/scans/${scanId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'scans', scanId), {
          id: scanId,
          userId: user.uid,
          dishTitle: sanitizeString(scan.dishTitle, 160) || 'Scanned Meal',
          cuisine: sanitizeString(scan.cuisine || 'Indian', 80),
          totalCalories: Math.max(0, Math.min(15000, Math.round(scan.totalCalories))),
          componentsCount: Math.max(1, Math.min(30, Math.round(scan.componentsCount))),
          confidence: Math.min(1, Math.max(0, Number(scan.confidence))),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user],
  );

  const toggleFavorite = useCallback(
    async (item: Omit<FavoriteItem, 'id' | 'userId' | 'createdAt'>) => {
      const favId = `fav_${item.itemId.replace(/[^a-zA-Z0-9_-]/g, '_')}`.slice(0, 120);
      const exists = favorites.some((f) => f.id === favId || f.itemId === item.itemId);

      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          favorites: exists
            ? prev.favorites.filter((f) => f.id !== favId && f.itemId !== item.itemId)
            : [{ ...item, id: favId, userId: 'demo-user' }, ...prev.favorites],
        }));
        showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
        return;
      }

      const path = `users/${user.uid}/favorites/${favId}`;
      try {
        if (exists) {
          await deleteDoc(doc(db, 'users', user.uid, 'favorites', favId));
          showToast('Removed from favorites');
        } else {
          await setDoc(doc(db, 'users', user.uid, 'favorites', favId), {
            id: favId,
            userId: user.uid,
            itemType: item.itemType,
            itemId: sanitizeString(item.itemId, 128),
            title: sanitizeString(item.title, 160),
            calories: Math.max(0, Math.min(5000, Math.round(item.calories))),
            protein: Math.max(0, Math.min(500, Number(item.protein))),
            imageUrl: sanitizeString(item.imageUrl, 500),
            createdAt: serverTimestamp(),
          });
          showToast('Saved to favorites');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, favorites, showToast],
  );

  const updateWaterOrWeight = useCallback(
    async (dateKey: string, patch: { waterMl?: number; weightKg?: number }) => {
      const current = dailyMetrics[dateKey];
      const nextWater = Math.max(0, Math.min(15000, Math.round(patch.waterMl ?? current?.waterMl ?? 0)));
      const nextWeight = patch.weightKg ?? current?.weightKg;

      if (!user) {
        setDemoState((prev) => ({
          ...prev,
          dailyMetrics: {
            ...prev.dailyMetrics,
            [dateKey]: {
              id: dateKey,
              userId: 'demo-user',
              dateKey,
              waterMl: nextWater,
              ...(nextWeight !== undefined ? { weightKg: nextWeight } : {}),
            },
          },
          ...(patch.weightKg !== undefined
            ? { profile: { ...prev.profile, weightKg: patch.weightKg } }
            : {}),
        }));
        return;
      }

      const path = `users/${user.uid}/dailyMetrics/${dateKey}`;
      try {
        const ref = doc(db, 'users', user.uid, 'dailyMetrics', dateKey);
        if (current) {
          await updateDoc(ref, {
            waterMl: nextWater,
            ...(nextWeight !== undefined ? { weightKg: Number(nextWeight) } : {}),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: dateKey,
            userId: user.uid,
            dateKey,
            waterMl: nextWater,
            ...(nextWeight !== undefined ? { weightKg: Number(nextWeight) } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        if (patch.weightKg !== undefined) {
          await updateProfile({ weightKg: patch.weightKg });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, dailyMetrics, updateProfile],
  );

  const value: NutritionContextValue = {
    user,
    authReady,
    isDemoMode,
    profile,
    meals,
    favorites,
    scans,
    dailyMetrics,
    selectedDateKey,
    setSelectedDateKey,
    recentSearches,
    addRecentSearch,
    signIn,
    signOut,
    updateProfile,
    addMeal,
    updateMeal,
    deleteMeal,
    recordScanSummary,
    toggleFavorite,
    updateWaterOrWeight,
    toastMessage,
    showToast,
  };

  return <NutritionContext.Provider value={value}>{children}</NutritionContext.Provider>;
}

export function useNutrition() {
  const ctx = useContext(NutritionContext);
  if (!ctx) throw new Error('useNutrition must be used within NutritionProvider');
  return ctx;
}
