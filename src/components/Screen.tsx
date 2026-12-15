import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../hooks/useTheme';
import { MAX_CONTENT_WIDTH, spacing } from '../theme/tokens';

export interface ScreenProps {
  children: ReactNode;
  /** Pinned to the top, e.g. back button and progress. Stays visible while scrolling. */
  header?: ReactNode;
  /** Pinned to the bottom: the one main action lives here. */
  footer?: ReactNode;
  testID?: string;
}

/** Page in a centred column, with optional pinned header and footer. Spacing is kept tight for phones. */
export function Screen({ children, header, footer, testID }: ScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} testID={testID}>
      {header ? (
        <View style={[styles.bar, styles.header, { borderBottomColor: colors.border }]}>
          <View style={styles.column}>{header}</View>
        </View>
      ) : null}
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.column}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={[styles.bar, styles.footer, { borderTopColor: colors.border }]}>
          <View style={[styles.column, styles.footerRow]}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.md, alignItems: 'center' },
  column: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, gap: spacing.md },
  bar: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, alignItems: 'center' },
  header: { borderBottomWidth: 1 },
  footer: { borderTopWidth: 1 },
  footerRow: { flexDirection: 'row', gap: spacing.sm },
});
