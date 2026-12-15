import { StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { brandMarkSvg } from '../content/generated/content';
import { useTheme, useThemedStyles } from '../hooks/useTheme';
import { spacing, type TypeScale } from '../theme/tokens';

/**
 * Nuval logo: the three-sphere mark (Tamil அ, English A, Dutch Ë) next to the
 * name in Tamil and Latin script.
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  const { colors, text } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const markWidth = compact ? 56 : 96;
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel="நுவல் Nuval">
      <View testID="logo-mark" style={{ width: markWidth, height: markWidth * 0.95 }}>
        <SvgXml xml={brandMarkSvg} width="100%" height="100%" />
      </View>
      <View>
        <Text style={[styles.tamil, { color: colors.text, ...(compact ? text.title : text.hero) }]}>
          நுவல்
        </Text>
        <Text style={[styles.latin, { color: colors.textMuted }]}>Nuval</Text>
      </View>
    </View>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    tamil: { fontWeight: '800' },
    latin: { ...t.caption, fontWeight: '600', letterSpacing: 2 },
  });
