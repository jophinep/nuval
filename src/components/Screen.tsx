import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../hooks/useTheme';
import { MAX_CONTENT_WIDTH, spacing } from '../theme/tokens';

export interface ScreenProps {
  children: ReactNode;
  /** Pinned to the bottom of the screen: the one main action lives here. */
  footer?: ReactNode;
  testID?: string;
}

/** Scrollable page in a centred column, with an optional fixed footer. */
export function Screen({ children, footer, testID }: ScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} testID={testID}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.column}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <View style={[styles.column, styles.footerRow]}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.lg, alignItems: 'center' },
  column: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, gap: spacing.lg },
  footer: { borderTopWidth: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.md, alignItems: 'center' },
  footerRow: { flexDirection: 'row', gap: spacing.md },
});
