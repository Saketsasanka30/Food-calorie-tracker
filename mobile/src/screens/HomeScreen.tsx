import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Camera, Droplets, Plus } from 'lucide-react-native';
import { CalorieRing } from '../components/CalorieRing';
import { SafeScreen } from '../components/SafeScreen';
import { useMobileNutrition, type MealType } from '../context/MobileNutritionContext';
import { COLORS, rs } from '../theme/tokens';

const SECTIONS: Array<{ key: MealType; title: string }> = [
  { key: 'breakfast', title: 'Breakfast' },
  { key: 'lunch', title: 'Lunch' },
  { key: 'dinner', title: 'Dinner' },
  { key: 'snacks', title: 'Snacks' },
];

export function HomeScreen({ navigation }: { navigation: { navigate: (screen: string) => void } }) {
  const { profile, meals, waterMl, addWater } = useMobileNutrition();

  const totals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: Number((acc.protein + m.protein).toFixed(1)),
      carbs: Number((acc.carbs + m.carbs).toFixed(1)),
      fat: Number((acc.fat + m.fat).toFixed(1)),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerTextWrap}>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'long',
              })}
            </Text>
            <Text style={styles.greeting} numberOfLines={1}>
              Good morning, {profile.name}
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Scan')}
            style={styles.scanButton}
            accessibilityLabel="Scan meal"
          >
            <Camera size={18} color="#FFFFFF" />
            <Text style={styles.scanButtonText}>Scan</Text>
          </Pressable>
        </View>

        {/* Calorie Ring Card */}
        <View style={styles.card}>
          <View style={styles.ringRow}>
            <CalorieRing consumed={totals.calories} goal={profile.calorieGoal} />
          </View>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Consumed</Text>
              <Text style={styles.summaryNum}>{totals.calories.toLocaleString()}</Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Goal</Text>
              <Text style={styles.summaryNum}>{profile.calorieGoal.toLocaleString()}</Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Remaining</Text>
              <Text style={[styles.summaryNum, { color: COLORS.peachDeep }]}>
                {Math.max(0, profile.calorieGoal - totals.calories).toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.macroList}>
            <MacroRow label="Protein" value={totals.protein} goal={profile.proteinGoal} color={COLORS.protein} />
            <MacroRow label="Carbs" value={totals.carbs} goal={profile.carbsGoal} color={COLORS.carbs} />
            <MacroRow label="Fat" value={totals.fat} goal={profile.fatGoal} color={COLORS.fat} />
          </View>
        </View>

        {/* Hydration Card */}
        <View style={styles.beigeCard}>
          <View style={styles.hydrationHeader}>
            <View>
              <Text style={styles.sectionTitle}>Hydration</Text>
              <Text style={styles.mutedSub}>
                {waterMl} ml · Goal {profile.waterGoalMl} ml
              </Text>
            </View>
            <Droplets size={20} color={COLORS.protein} />
          </View>
          <View style={styles.waterActions}>
            <Pressable style={styles.waterBtn} onPress={() => addWater(250)}>
              <Text style={styles.waterBtnText}>+ 250 ml</Text>
            </Pressable>
            <Pressable style={styles.waterBtn} onPress={() => addWater(500)}>
              <Text style={styles.waterBtnText}>+ 500 ml</Text>
            </Pressable>
          </View>
        </View>

        {/* Meal Groups */}
        {SECTIONS.map((sec) => {
          const items = meals.filter((m) => m.mealType === sec.key);
          const secKcal = items.reduce((s, i) => s + i.calories, 0);
          return (
            <View key={sec.key} style={styles.card}>
              <View style={styles.mealHeader}>
                <View>
                  <Text style={styles.sectionTitle}>{sec.title}</Text>
                  <Text style={styles.mutedSub}>{secKcal} kcal</Text>
                </View>
                <Pressable
                  onPress={() => navigation.navigate('Explore')}
                  style={styles.addMiniBtn}
                >
                  <Plus size={16} color={COLORS.ink} />
                </Pressable>
              </View>
              {items.length === 0 ? (
                <Text style={styles.emptyText}>No items logged yet.</Text>
              ) : (
                items.map((item) => (
                  <View key={item.id} style={styles.mealRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.mealName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.mealMeta}>
                        {item.timeLabel} · {item.portionLabel}
                      </Text>
                      <Text style={styles.mealMacros}>
                        P {item.protein}g · C {item.carbs}g · F {item.fat}g
                      </Text>
                    </View>
                    <Text style={styles.mealCalories}>{item.calories} kcal</Text>
                  </View>
                ))
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeScreen>
  );
}

function MacroRow({
  label,
  value,
  goal,
  color,
}: {
  label: string;
  value: number;
  goal: number;
  color: string;
}) {
  const pct = Math.min(100, Math.round((value / Math.max(1, goal)) * 100));
  return (
    <View style={{ marginBottom: rs(10) }}>
      <View style={styles.macroLabelRow}>
        <Text style={styles.macroName}>{label}</Text>
        <Text style={styles.macroNums}>
          {value}g / {goal}g
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: rs(16),
    paddingTop: rs(10),
    paddingBottom: rs(104),
    gap: rs(14),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rs(12),
  },
  headerTextWrap: {
    flex: 1,
  },
  dateText: {
    fontSize: rs(12),
    color: COLORS.inkSubtle,
  },
  greeting: {
    fontSize: rs(24),
    fontWeight: '600',
    color: COLORS.ink,
    marginTop: rs(2),
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs(6),
    backgroundColor: COLORS.peach,
    paddingHorizontal: rs(14),
    minHeight: 44,
    borderRadius: rs(14),
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: rs(13),
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: rs(22),
    padding: rs(18),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  beigeCard: {
    backgroundColor: COLORS.beige,
    borderRadius: rs(22),
    padding: rs(18),
  },
  ringRow: {
    alignItems: 'center',
    marginBottom: rs(16),
  },
  summaryRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: rs(14),
    marginBottom: rs(14),
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: rs(11),
    color: COLORS.inkSubtle,
  },
  summaryNum: {
    fontSize: rs(17),
    fontWeight: '600',
    color: COLORS.ink,
    marginTop: rs(2),
    fontVariant: ['tabular-nums'],
  },
  macroList: {
    marginTop: rs(2),
  },
  macroLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: rs(4),
  },
  macroName: {
    fontSize: rs(12),
    fontWeight: '500',
    color: COLORS.ink,
  },
  macroNums: {
    fontSize: rs(12),
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 7,
    backgroundColor: COLORS.beige,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
  hydrationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: rs(17),
    fontWeight: '600',
    color: COLORS.ink,
  },
  mutedSub: {
    fontSize: rs(12),
    color: COLORS.inkMuted,
    marginTop: rs(2),
    fontVariant: ['tabular-nums'],
  },
  waterActions: {
    flexDirection: 'row',
    gap: rs(10),
    marginTop: rs(12),
  },
  waterBtn: {
    flex: 1,
    minHeight: 42,
    backgroundColor: COLORS.white,
    borderRadius: rs(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterBtnText: {
    fontSize: rs(13),
    fontWeight: '600',
    color: COLORS.ink,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: rs(10),
  },
  addMiniBtn: {
    minWidth: 40,
    minHeight: 40,
    borderRadius: rs(12),
    backgroundColor: COLORS.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: rs(12),
    color: COLORS.inkSubtle,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: rs(10),
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: rs(10),
  },
  mealName: {
    fontSize: rs(14),
    fontWeight: '500',
    color: COLORS.ink,
  },
  mealMeta: {
    fontSize: rs(11),
    color: COLORS.inkSubtle,
    marginTop: rs(2),
  },
  mealMacros: {
    fontSize: rs(11),
    color: COLORS.inkMuted,
    marginTop: rs(2),
    fontVariant: ['tabular-nums'],
  },
  mealCalories: {
    fontSize: rs(14),
    fontWeight: '600',
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
});
