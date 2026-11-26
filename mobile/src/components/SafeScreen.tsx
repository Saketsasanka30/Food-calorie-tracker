import React from 'react';
import { Platform, StatusBar, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/tokens';

interface SafeScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  includeBottomInset?: boolean;
}

/**
 * Redmi Note 13 Pro 5G & Android Punch-Hole Safe Container
 * Uses actual runtime device insets (never hardcoded notch/cutout offsets)
 * so top headers never collide with the center front-camera punch hole
 * and bottom content never clips behind the Android gesture bar.
 */
export function SafeScreen({
  children,
  style,
  includeBottomInset = false,
}: SafeScreenProps) {
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 20,
  );

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: topInset,
          paddingLeft: Math.max(insets.left, 0),
          paddingRight: Math.max(insets.right, 0),
          paddingBottom: includeBottomInset ? insets.bottom : 0,
        },
        style,
      ]}
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
});
