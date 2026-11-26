import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Plus, Search } from 'lucide-react-native';
import { SafeScreen } from '../components/SafeScreen';
import { useMobileNutrition } from '../context/MobileNutritionContext';
import { COLORS, rs } from '../theme/tokens';

const INDIAN_QUICK_DB = [
  { name: 'Steamed Idli (2 pcs)', aliases: 'idli idly', cal: 117, p: 3.4, c: 23.8, f: 0.5, fib: 1.1, grams: 80 },
  { name: 'Masala Dosa (1 pc)', aliases: 'dosa dosai masala', cal: 369, p: 8.3, c: 56.2, f: 12.2, fib: 4.1, grams: 180 },
  { name: 'Whole Wheat Chapati (2 pcs)', aliases: 'chapati roti phulka', cal: 169, p: 5.7, c: 32.8, f: 1.7, fib: 4.3, grams: 70 },
  { name: 'Kanda Poha (1 bowl)', aliases: 'poha aval avalakki', cal: 284, p: 6.1, c: 49.7, f: 6.8, fib: 3.6, grams: 180 },
  { name: 'Rava Upma / Uppittu (1 bowl)', aliases: 'upma uppittu', cal: 266, p: 7.0, c: 42.1, f: 7.7, fib: 3.8, grams: 180 },
  { name: 'Pesarattu Moong Dosa (1 pc)', aliases: 'pesarattu moong dosa', cal: 174, p: 9.5, c: 24.6, f: 4.0, fib: 4.6, grams: 110 },
  { name: 'Akki Rotti (1 pc)', aliases: 'akki rotti rice roti', cal: 183, p: 3.2, c: 30.8, f: 5.2, fib: 2.0, grams: 85 },
  { name: 'Yellow Dal Tadka (1 katori)', aliases: 'dal toor dal', cal: 162, p: 8.4, c: 22.2, f: 4.4, fib: 5.1, grams: 150 },
  { name: 'Palak Paneer (1 katori)', aliases: 'palak paneer', cal: 227, p: 11.8, c: 9.3, f: 16.2, fib: 3.5, grams: 160 },
  { name: 'Ragi Mudde (1 ball)', aliases: 'ragi mudde millet', cal: 202, p: 4.7, c: 42.8, f: 0.9, fib: 7.0, grams: 180 },
];

export function ExploreScreen() {
  const { addMeal } = useMobileNutrition();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIAN_QUICK_DB;
    return INDIAN_QUICK_DB.filter(
      (i) => i.name.toLowerCase().includes(q) || i.aliases.includes(q),
    );
  }, [query]);

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.subLabel}>Indian Foods & Recipes</Text>
        <Text style={styles.title}>Search & explore</Text>

        <View style={styles.searchBar}>
          <Search size={18} color={COLORS.inkSubtle} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search idli, chapati, roti, poha, aval, upma..."
            placeholderTextColor={COLORS.inkSubtle}
            style={styles.searchInput}
          />
        </View>

        <View style={{ gap: rs(10) }}>
          {filtered.map((item) => (
            <View key={item.name} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.foodName}>{item.name}</Text>
                <Text style={styles.foodMeta}>
                  {item.cal} kcal · P {item.p}g · C {item.c}g · F {item.f}g
                </Text>
              </View>
              <Pressable
                style={styles.addBtn}
                onPress={() =>
                  addMeal({
                    mealType: 'lunch',
                    name: item.name,
                    portionLabel: `${item.grams}g`,
                    weightGrams: item.grams,
                    calories: item.cal,
                    protein: item.p,
                    carbs: item.c,
                    fat: item.f,
                    fiber: item.fib,
                  })
                }
              >
                <Plus size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: rs(16),
    paddingTop: rs(10),
    paddingBottom: rs(110),
  },
  subLabel: {
    fontSize: rs(12),
    color: COLORS.inkSubtle,
  },
  title: {
    fontSize: rs(24),
    fontWeight: '600',
    color: COLORS.ink,
    marginBottom: rs(14),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs(8),
    backgroundColor: COLORS.white,
    borderRadius: rs(16),
    paddingHorizontal: rs(14),
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: rs(16),
  },
  searchInput: {
    flex: 1,
    fontSize: rs(14),
    color: COLORS.ink,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: rs(18),
    padding: rs(14),
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: rs(12),
  },
  foodName: {
    fontSize: rs(14),
    fontWeight: '600',
    color: COLORS.ink,
  },
  foodMeta: {
    fontSize: rs(12),
    color: COLORS.inkMuted,
    marginTop: rs(3),
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: rs(14),
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
