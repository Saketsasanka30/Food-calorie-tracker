import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Check, ImagePlus, RotateCcw } from 'lucide-react-native';
import { SafeScreen } from '../components/SafeScreen';
import { useMobileNutrition, type MealType } from '../context/MobileNutritionContext';
import { analyzeFoodPhoto, type MobileScanResult } from '../services/api';
import { COLORS, rs } from '../theme/tokens';

export function ScannerScreen({ navigation }: { navigation: { navigate: (screen: string) => void } }) {
  const { addMeal } = useMobileNutrition();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [hint, setHint] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MobileScanResult | null>(null);
  const [mealType, setMealType] = useState<MealType>('lunch');

  const takePicture = async () => {
    if (!cameraRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    const captured = await cameraRef.current.takePictureAsync({
      base64: true,
      quality: 0.78,
    });
    if (captured?.uri) {
      setPhotoUri(captured.uri);
      setPhotoBase64(captured.base64 ?? null);
      setError(null);
    }
  };

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });
    if (!res.canceled && res.assets[0]) {
      setPhotoUri(res.assets[0].uri);
      setPhotoBase64(res.assets[0].base64 ?? null);
      setError(null);
      setResult(null);
    }
  };

  const runAnalysis = async () => {
    if (!photoBase64) {
      setError('Image base64 unavailable. Please retake or pick from gallery.');
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      const scan = await analyzeFoodPhoto(photoBase64, hint);
      setResult(scan);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze photo.');
    } finally {
      setAnalyzing(false);
    }
  };

  const adjustWeight = (id: string, delta: number) => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        components: prev.components.map((c) => {
          if (c.id !== id) return c;
          const nextGrams = Math.max(15, c.estimatedWeightGrams + delta);
          const mul = nextGrams / 100;
          return {
            ...c,
            estimatedWeightGrams: nextGrams,
            portionLabel: `~${nextGrams}g`,
            calories: Math.round(c.per100g.calories * mul),
            protein: Number((c.per100g.protein * mul).toFixed(1)),
            carbs: Number((c.per100g.carbs * mul).toFixed(1)),
            fat: Number((c.per100g.fat * mul).toFixed(1)),
            fiber: Number((c.per100g.fiber * mul).toFixed(1)),
          };
        }),
      };
    });
  };

  const saveResultToDiary = () => {
    if (!result) return;
    result.components
      .filter((c) => c.included)
      .forEach((c) => {
        addMeal({
          mealType,
          name: c.name,
          portionLabel: c.portionLabel,
          weightGrams: c.estimatedWeightGrams,
          calories: c.calories,
          protein: c.protein,
          carbs: c.carbs,
          fat: c.fat,
          fiber: c.fiber,
        });
      });
    setResult(null);
    setPhotoUri(null);
    navigation.navigate('Home');
  };

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.subLabel}>AI Food Recognition</Text>
          <Text style={styles.title}>{result ? result.dishTitle : 'Scan your meal'}</Text>

          {result ? (
            <View style={{ gap: rs(12) }}>
              {photoUri && <Image source={{ uri: photoUri }} style={styles.previewImage} />}
              <View style={styles.card}>
                <Text style={styles.metaText}>
                  {result.cuisine} · {Math.round(result.overallConfidence * 100)}% confidence
                </Text>
                <Text style={styles.summaryText}>{result.summary}</Text>
              </View>

              {result.components.map((comp) => (
                <View key={comp.id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.compName}>{comp.name}</Text>
                    <Text style={styles.compCal}>{comp.calories} kcal</Text>
                  </View>
                  <Text style={styles.metaText}>
                    {comp.portionLabel} · P {comp.protein}g · C {comp.carbs}g · F {comp.fat}g
                  </Text>
                  <View style={styles.adjustRow}>
                    <Pressable style={styles.stepBtn} onPress={() => adjustWeight(comp.id, -25)}>
                      <Text style={styles.stepText}>- 25g</Text>
                    </Pressable>
                    <Pressable style={styles.stepBtn} onPress={() => adjustWeight(comp.id, 25)}>
                      <Text style={styles.stepText}>+ 25g</Text>
                    </Pressable>
                  </View>
                </View>
              ))}

              <View style={styles.mealTabs}>
                {(['breakfast', 'lunch', 'dinner', 'snacks'] as MealType[]).map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => setMealType(t)}
                    style={[styles.mealTab, mealType === t && styles.mealTabActive]}
                  >
                    <Text style={[styles.mealTabText, mealType === t && { color: COLORS.ink }]}>
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable style={styles.primaryCta} onPress={saveResultToDiary}>
                <Check size={18} color="#FFFFFF" />
                <Text style={styles.primaryCtaText}>ADD TO FOOD DIARY</Text>
              </Pressable>

              <Pressable
                style={styles.secondaryBtn}
                onPress={() => {
                  setResult(null);
                  setPhotoUri(null);
                }}
              >
                <RotateCcw size={16} color={COLORS.ink} />
                <Text style={styles.secondaryBtnText}>Scan another meal</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: rs(14) }}>
              <View style={styles.cameraStage}>
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={styles.cameraFill} />
                ) : permission?.granted ? (
                  <CameraView ref={cameraRef} style={styles.cameraFill} facing="back" />
                ) : (
                  <View style={styles.permBox}>
                    <Camera size={28} color={COLORS.peachDeep} />
                    <Text style={styles.permText}>
                      Allow camera permission to capture Indian thalis or pick a photo from gallery.
                    </Text>
                    <Pressable style={styles.secondaryBtn} onPress={requestPermission}>
                      <Text style={styles.secondaryBtnText}>Enable Camera</Text>
                    </Pressable>
                  </View>
                )}

                {analyzing && (
                  <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color={COLORS.peachSoft} />
                    <Text style={styles.loadingText}>Identifying Indian dishes & macros...</Text>
                  </View>
                )}
              </View>

              <View style={styles.actionRow}>
                {!photoUri && permission?.granted && (
                  <Pressable style={styles.primaryCta} onPress={takePicture}>
                    <Camera size={18} color="#FFFFFF" />
                    <Text style={styles.primaryCtaText}>Capture</Text>
                  </Pressable>
                )}
                <Pressable style={styles.secondaryBtn} onPress={pickImage}>
                  <ImagePlus size={18} color={COLORS.ink} />
                  <Text style={styles.secondaryBtnText}>Gallery</Text>
                </Pressable>
                {photoUri && (
                  <Pressable style={styles.secondaryBtn} onPress={() => setPhotoUri(null)}>
                    <RotateCcw size={16} color={COLORS.ink} />
                    <Text style={styles.secondaryBtnText}>Retake</Text>
                  </Pressable>
                )}
              </View>

              <TextInput
                value={hint}
                onChangeText={setHint}
                placeholder="Optional note (e.g. Ragi mudde & bassaru)"
                placeholderTextColor={COLORS.inkSubtle}
                style={styles.input}
              />

              {error && <Text style={styles.errorText}>{error}</Text>}

              {photoUri && (
                <Pressable
                  style={[styles.primaryCta, { backgroundColor: COLORS.peach }]}
                  onPress={runAnalysis}
                  disabled={analyzing}
                >
                  <Text style={styles.primaryCtaText}>
                    {analyzing ? 'Analyzing...' : 'Analyze Meal with AI'}
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  cameraStage: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: rs(24),
    overflow: 'hidden',
    backgroundColor: COLORS.beige,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraFill: {
    width: '100%',
    height: '100%',
  },
  permBox: {
    padding: rs(24),
    alignItems: 'center',
    gap: rs(12),
  },
  permText: {
    textAlign: 'center',
    fontSize: rs(13),
    color: COLORS.inkMuted,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(28, 25, 23, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: rs(10),
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: rs(14),
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    gap: rs(10),
  },
  primaryCta: {
    flex: 1,
    minHeight: 48,
    borderRadius: rs(16),
    backgroundColor: COLORS.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rs(8),
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontSize: rs(14),
    fontWeight: '600',
  },
  secondaryBtn: {
    minHeight: 48,
    paddingHorizontal: rs(16),
    borderRadius: rs(16),
    backgroundColor: COLORS.beige,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rs(6),
  },
  secondaryBtnText: {
    color: COLORS.ink,
    fontSize: rs(13),
    fontWeight: '600',
  },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: rs(14),
    paddingHorizontal: rs(14),
    minHeight: 46,
    fontSize: rs(14),
    color: COLORS.ink,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  errorText: {
    color: '#A84A34',
    fontSize: rs(12),
    backgroundColor: COLORS.peachSoft,
    padding: rs(12),
    borderRadius: rs(12),
  },
  previewImage: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: rs(20),
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: rs(20),
    padding: rs(16),
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: rs(6),
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compName: {
    fontSize: rs(15),
    fontWeight: '600',
    color: COLORS.ink,
    flex: 1,
  },
  compCal: {
    fontSize: rs(16),
    fontWeight: '600',
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  metaText: {
    fontSize: rs(12),
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  summaryText: {
    fontSize: rs(13),
    color: COLORS.ink,
    lineHeight: rs(19),
  },
  adjustRow: {
    flexDirection: 'row',
    gap: rs(8),
    marginTop: rs(6),
  },
  stepBtn: {
    paddingHorizontal: rs(12),
    minHeight: 36,
    borderRadius: rs(10),
    backgroundColor: COLORS.beige,
    justifyContent: 'center',
  },
  stepText: {
    fontSize: rs(12),
    fontWeight: '600',
    color: COLORS.ink,
  },
  mealTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.beige,
    padding: 4,
    borderRadius: rs(14),
  },
  mealTab: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: rs(10),
  },
  mealTabActive: {
    backgroundColor: COLORS.white,
  },
  mealTabText: {
    fontSize: rs(12),
    fontWeight: '600',
    color: COLORS.inkMuted,
    textTransform: 'capitalize',
  },
});
