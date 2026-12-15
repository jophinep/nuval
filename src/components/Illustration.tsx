import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { useTheme } from '../hooks/useTheme';
import { radius } from '../theme/tokens';

export interface IllustrationProps {
  svg: string;
  /** Read aloud by screen readers, in the learner's language. */
  alt: string;
  size?: number;
}

export function Illustration({ svg, alt, size = 240 }: IllustrationProps) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={alt}
      testID="illustration"
      style={[styles.tile, { width: size, height: size, backgroundColor: colors.imageTile }]}
    >
      <SvgXml xml={svg} width="100%" height="100%" />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.lg, overflow: 'hidden', alignSelf: 'center' },
});
