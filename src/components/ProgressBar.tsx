import { StyleSheet, View } from 'react-native';

import { useTheme } from '../hooks/useTheme';
import { radius } from '../theme/tokens';

export interface ProgressBarProps {
  current: number;
  total: number;
  label: string;
}

export function ProgressBar({ current, total, label }: ProgressBarProps) {
  const { colors } = useTheme();
  const fraction = total > 0 ? Math.min(Math.max(current / total, 0), 1) : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now: current }}
      style={[styles.track, { backgroundColor: colors.surfaceAlt }]}
    >
      <View testID="progress-fill" style={[styles.fill, { width: `${fraction * 100}%`, backgroundColor: colors.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 14, borderRadius: radius.pill, overflow: 'hidden', flex: 1 },
  fill: { height: '100%', borderRadius: radius.pill },
});
