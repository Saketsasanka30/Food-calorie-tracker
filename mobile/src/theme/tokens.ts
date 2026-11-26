import { Dimensions, PixelRatio } from 'react-native';

export const COLORS = {
  cream: '#FAF7F2',
  beige: '#F2ECE3',
  sand: '#E6DDD0',
  white: '#FFFFFF',
  peach: '#E69A76',
  peachDeep: '#D27E58',
  peachSoft: '#F9EAE1',
  ink: '#1C1917',
  inkMuted: '#6B655E',
  inkSubtle: '#9A9288',
  protein: '#5D8B74',
  carbs: '#D99B52',
  fat: '#E69A76',
  fiber: '#7C8A9E',
  border: 'rgba(28, 25, 23, 0.07)',
};

// Baseline: Redmi Note 13 Pro 5G (1080x2400 @ ~2.75x density -> ~393x873 dp)
const BASE_WIDTH = 393;

export function rs(size: number): number {
  const { width } = Dimensions.get('window');
  const clampedWidth = Math.min(480, Math.max(320, width));
  const scaled = (clampedWidth / BASE_WIDTH) * size;
  return Math.round(PixelRatio.roundToNearestPixel(scaled));
}
