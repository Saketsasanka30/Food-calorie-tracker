import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { SafeScreen } from '../components/SafeScreen';
import { useMobileNutrition } from '../context/MobileNutritionContext';
import { COLORS, rs } from '../theme/tokens';

export function DiaryScreen() {
  const { meals, profile, deleteMeal } = useMobileNutrition();
  const totalKcal = meals.reduce((s, m) => s + m.calories, 0);

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.subLabel}>Daily Log & Totals</Text>
        <Text style={styles.title}>Food diary</Text>

        <View style={styles.beigeCard}>
          <Text style={styles.meta}>Consumed {totalKcal} kcal · Goal {profile.calorieGoal} kcal</Text>
        </View>

        <View style={{ gap: rs(10) }}>
          {meals.map((m) => (
            <View key={m.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{m.name}</Text>
                <Text style={styles.meta}>
                  {m.mealType} · {m.portionLabel} · {m.calories} kcal
                </Text>
              </View>
              <Pressable onPress={() => deleteMeal(m.id)} style={styles.delBtn}>
                <Trash2 size={18} color="#A84A34" />
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

export function ProfileScreen() {
  const { profile, updateProfile } = useMobileNutrition();
  const [goal, setGoal] = useState(String(profile.calorieGoal));
  const [protein, setProtein] = useState(String(profile.proteinGoal));

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.subLabel}>Personalization</Text>
        <Text style={styles.title}>Profile & goals</Text>

        <View style={styles.cardColumn}>
          <Text style={styles.rowTitle}>{profile.name} · {profile.dietaryPreference}</Text>
          <Text style={styles.meta}>
            {profile.heightCm} cm · {profile.weightKg} kg (Goal {profile.goalWeightKg} kg)
          </Text>

          <Text style={styles.fieldLabel}>Daily calorie goal (kcal)</Text>
          <TextInput
            keyboardType="numeric"
            value={goal}
            onChangeText={setGoal}
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Protein target (g)</Text>
          <TextInput
            keyboardType="numeric"
            value={protein}
            onChangeText={setProtein}
            style={styles.input}
          />

          <Pressable
            style={styles.saveBtn}
            onPress={() =>
              updateProfile({
                calorieGoal: Math.max(1200, Number(goal) || 2000),
                proteinGoal: Math.max(40, Number(protein) || 85),
              })
            }
          >
            <Text style={styles.saveBtnText}>Save targets</Text>
          </Pressable>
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
    gap: rs(12),
  },
  subLabel: {
    fontSize: rs(12),
    color: COLORS.inkSubtle,
  },
  title: {
    fontSize: rs(24),
    fontWeight: '600',
    color: COLORS.ink,
  },
  beigeCard: {
    backgroundColor: COLORS.beige,
    borderRadius: rs(16),
    padding: rs(14),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: rs(18),
    padding: rs(14),
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: rs(10),
  },
  cardColumn: {
    backgroundColor: COLORS.white,
    borderRadius: rs(20),
    padding: rs(18),
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: rs(8),
  },
  rowTitle: {
    fontSize: rs(15),
    fontWeight: '600',
    color: COLORS.ink,
  },
  meta: {
    fontSize: rs(12),
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  delBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    fontSize: rs(12),
    color: COLORS.inkMuted,
    marginTop: rs(8),
  },
  input: {
    backgroundColor: COLORS.cream,
    borderRadius: rs(12),
    paddingHorizontal: rs(12),
    minHeight: 44,
    fontSize: rs(14),
    color: COLORS.ink,
  },
  saveBtn: {
    marginTop: rs(10),
    minHeight: 48,
    borderRadius: rs(14),
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: rs(14),
    fontWeight: '600',
  },
});
