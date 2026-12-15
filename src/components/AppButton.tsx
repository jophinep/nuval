import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme, useThemedStyles } from '../hooks/useTheme';
import type { Palette } from '../theme/palette';
import { radius, spacing, TAP_TARGET, type TypeScale } from '../theme/tokens';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet';

export interface AppButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** Put the icon after the label, e.g. for "Next →". */
  iconAfter?: boolean;
  variant?: ButtonVariant;
  hint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

function variantColors(colors: Palette, variant: ButtonVariant) {
  switch (variant) {
    case 'primary':
      return { background: colors.primary, foreground: colors.onPrimary, border: colors.primary };
    case 'secondary':
      return { background: colors.surface, foreground: colors.text, border: colors.primary };
    case 'quiet':
      return { background: 'transparent', foreground: colors.text, border: 'transparent' };
  }
}

/** A large, labelled button. The whole button is one tap target. */
export function AppButton({
  label,
  onPress,
  icon,
  iconAfter = false,
  variant = 'primary',
  hint,
  testID,
  style,
}: AppButtonProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const c = variantColors(colors, variant);
  const iconNode = icon ? <Icon name={icon} color={c.foreground} /> : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: c.background, borderColor: c.border, opacity: pressed ? 0.85 : 1 },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={styles.content}>
        {!iconAfter && iconNode}
        <Text style={[styles.label, { color: c.foreground }]}>{label}</Text>
        {iconAfter && iconNode}
      </View>
    </Pressable>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    button: {
      minHeight: TAP_TARGET,
      borderRadius: radius.pill,
      borderWidth: 2,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      justifyContent: 'center',
    },
    pressed: { transform: [{ scale: 0.98 }] },
    content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
    label: { ...t.body, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
  });
