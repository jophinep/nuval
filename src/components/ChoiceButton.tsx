import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../hooks/useTheme';
import { fontSize, lineHeight, radius, spacing, TAP_TARGET } from '../theme/tokens';
import { Icon, type IconName } from './Icon';

export interface ChoiceButtonProps {
  label: string;
  /** A second line, e.g. the language name written in the other language. */
  sublabel?: string;
  icon?: IconName;
  selected: boolean;
  selectedLabel: string;
  onPress: () => void;
  testID?: string;
}

/** One option in a list of choices, like a large radio button. */
export function ChoiceButton({
  label,
  sublabel,
  icon,
  selected,
  selectedLabel,
  onPress,
  testID,
}: ChoiceButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={sublabel ? `${label}, ${sublabel}` : label}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: selected ? colors.surfaceAlt : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {icon && (
        <View style={[styles.iconBubble, { backgroundColor: colors.background }]}>
          <Icon name={icon} color={colors.primary} />
        </View>
      )}
      <View style={styles.text}>
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        {sublabel ? <Text style={[styles.sublabel, { color: colors.textMuted }]}>{sublabel}</Text> : null}
      </View>
      {selected && (
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Icon name="check" color={colors.onPrimary} size={22} />
          <Text style={[styles.badgeText, { color: colors.onPrimary }]}>{selectedLabel}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    minHeight: TAP_TARGET + 16,
    borderRadius: radius.lg,
    borderWidth: 3,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  iconBubble: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 140 },
  label: { fontSize: fontSize.bodyLarge, lineHeight: lineHeight(fontSize.bodyLarge), fontWeight: '700' },
  sublabel: { fontSize: fontSize.small, lineHeight: lineHeight(fontSize.small) },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  badgeText: { fontSize: fontSize.small, lineHeight: lineHeight(fontSize.small), fontWeight: '700' },
});
