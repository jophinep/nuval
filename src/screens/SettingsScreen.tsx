import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { Screen } from '../components/Screen';
import { SegmentedChoice, type SegmentOption } from '../components/SegmentedChoice';
import { TextSizeControl } from '../components/TextSizeControl';
import type { Language } from '../content/types';
import { useStrings } from '../hooks/useStrings';
import { useTheme, useThemedStyles } from '../hooks/useTheme';
import { useAppState } from '../state/AppState';
import type { ThemePreference } from '../theme/palette';
import { spacing, type TypeScale } from '../theme/tokens';

const LANGUAGE_OPTIONS: SegmentOption<Language>[] = [
  { value: 'ta', label: 'தமிழ்', icon: 'language', accessibilityLabel: 'தமிழ், Tamil', testID: 'settings-language-ta' },
  { value: 'en', label: 'English', icon: 'language', accessibilityLabel: 'English, ஆங்கிலம்', testID: 'settings-language-en' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t } = useStrings();
  const { settings, setLanguage, setThemePreference, setTextSize } = useAppState();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const themeOptions: SegmentOption<ThemePreference>[] = [
    { value: 'light', label: t('themeLight'), icon: 'sun', testID: 'settings-theme-light' },
    { value: 'dark', label: t('themeDark'), icon: 'moon', testID: 'settings-theme-dark' },
    { value: 'system', label: t('themeSystem'), icon: 'phone', testID: 'settings-theme-system' },
  ];

  const header = (
    <View style={styles.headerRow}>
      <AppButton testID="settings-back" variant="quiet" icon="arrowBack" label={t('back')} onPress={goBack} />
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {t('settings')}
      </Text>
    </View>
  );

  return (
    <Screen testID="settings-screen" header={header}>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('language')}
        </Text>
        <SegmentedChoice options={LANGUAGE_OPTIONS} value={settings.language} onChange={setLanguage} />
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('textSize')}
        </Text>
        <TextSizeControl
          value={settings.textSize}
          onChange={setTextSize}
          sample={t('textSizeSample')}
          sliderLabel={t('textSize')}
          smallerLabel={t('textSmaller')}
          largerLabel={t('textLarger')}
        />
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('appearance')}
        </Text>
        <SegmentedChoice options={themeOptions} value={settings.theme} onChange={setThemePreference} />
      </View>
    </Screen>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { ...t.title, fontWeight: '800', flexShrink: 1 },
    section: { gap: spacing.sm },
    sectionTitle: { ...t.bodyLarge, fontWeight: '700' },
  });
