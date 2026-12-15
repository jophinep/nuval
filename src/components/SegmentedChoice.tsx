import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme, useThemedStyles } from '../hooks/useTheme';
import { radius, spacing, TAP_TARGET, type TypeScale } from '../theme/tokens';
import { Icon, type IconName } from './Icon';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon: IconName;
  /** Read by screen readers when it differs from the label. */
  accessibilityLabel?: string;
  testID?: string;
}

export interface SegmentedChoiceProps<T extends string> {
  options: SegmentOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

/**
 * Side-by-side options in one row, so a choice takes one line instead of a
 * stack of cards. The selected option is filled and shows a tick instead of
 * its icon, so the choice does not rely on colour alone.
 */
export function SegmentedChoice<T extends string>({ options, value, onChange }: SegmentedChoiceProps<T>) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {options.map((option) => {
        const selected = option.value === value;
        const foreground = selected ? colors.onPrimary : colors.text;
        return (
          <Pressable
            key={option.value}
            testID={option.testID}
            accessibilityRole="radio"
            accessibilityState={{ selected, checked: selected }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected ? colors.primary : colors.surface,
                borderColor: selected ? colors.primary : colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Icon name={selected ? 'check' : option.icon} color={foreground} size={24} />
            <Text style={[styles.label, { color: foreground }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.sm },
    option: {
      flex: 1,
      minHeight: TAP_TARGET,
      borderWidth: 2,
      borderRadius: radius.md,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
    },
    label: { ...t.caption, fontWeight: '700', textAlign: 'center' },
  });
