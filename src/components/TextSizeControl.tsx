import Slider from '@react-native-community/slider';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../hooks/useTheme';
import {
  clampTextSize,
  radius,
  spacing,
  TEXT_SIZE_MAX,
  TEXT_SIZE_MIN,
  TEXT_SIZE_STEP,
  typeScale,
  type TextSize,
} from '../theme/tokens';
import { AppButton } from './AppButton';

export interface TextSizeControlProps {
  value: TextSize;
  onChange: (size: TextSize) => void;
  /** Sample text shown at the size being chosen. */
  sample: string;
  sliderLabel: string;
  smallerLabel: string;
  largerLabel: string;
}

/**
 * A slider for text size with a live preview. Smaller / Larger buttons do the
 * same in single steps, so dragging is never required.
 */
export function TextSizeControl({ value, onChange, sample, sliderLabel, smallerLabel, largerLabel }: TextSizeControlProps) {
  const { colors } = useTheme();
  // While dragging only the preview changes; the setting is saved on release.
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const commit = (size: number) => {
    const next = clampTextSize(size);
    setDraft(next);
    if (next !== value) onChange(next);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View testID="text-size-preview" style={[styles.preview, { backgroundColor: colors.background }]}>
        <Text style={[typeScale(draft).body, { color: colors.text }]}>{sample}</Text>
      </View>

      <View style={styles.sliderRow}>
        <Text accessible={false} style={[styles.letter, { fontSize: TEXT_SIZE_MIN, color: colors.text }]}>
          A
        </Text>
        <Slider
          testID="text-size-slider"
          style={styles.slider}
          minimumValue={TEXT_SIZE_MIN}
          maximumValue={TEXT_SIZE_MAX}
          step={TEXT_SIZE_STEP}
          value={value}
          onValueChange={(size) => setDraft(clampTextSize(size))}
          onSlidingComplete={commit}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
          accessibilityLabel={sliderLabel}
          accessibilityValue={{ min: TEXT_SIZE_MIN, max: TEXT_SIZE_MAX, now: draft }}
        />
        <Text accessible={false} style={[styles.letter, { fontSize: TEXT_SIZE_MAX, color: colors.text }]}>
          A
        </Text>
      </View>

      <View style={styles.buttons}>
        <AppButton
          testID="text-size-smaller"
          style={styles.grow}
          variant="secondary"
          icon="remove"
          label={smallerLabel}
          onPress={() => commit(draft - TEXT_SIZE_STEP)}
        />
        <AppButton
          testID="text-size-larger"
          style={styles.grow}
          variant="secondary"
          icon="add"
          label={largerLabel}
          onPress={() => commit(draft + TEXT_SIZE_STEP)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 2, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  preview: { borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, justifyContent: 'center' },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  slider: { flex: 1, height: 48 },
  letter: { fontWeight: '700', width: 28, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  grow: { flex: 1, paddingHorizontal: spacing.sm },
});
