import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, rs } from '../theme/tokens';

interface CalorieRingProps {
  consumed: number;
  goal: number;
  size?: number;
}

export function CalorieRing({ consumed, goal, size = rs(168) }: CalorieRingProps) {
  const strokeWidth = rs(13);
  const safeGoal = Math.max(1, goal);
  const ratio = Math.min(1, Math.max(0, consumed / safeGoal));
  const remaining = Math.max(0, safeGoal - consumed);
  const pct = Math.round((consumed / safeGoal) * 100);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#EFE8DD"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={consumed > safeGoal ? '#C96B52' : COLORS.peach}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
          fill="none"
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.label}>Remaining</Text>
        <Text style={styles.value}>{remaining.toLocaleString()}</Text>
        <Text style={styles.sub}>kcal · {pct}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
  },
  label: {
    fontSize: rs(11),
    color: COLORS.inkSubtle,
  },
  value: {
    fontSize: rs(28),
    fontWeight: '600',
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  sub: {
    fontSize: rs(11),
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
  },
});
