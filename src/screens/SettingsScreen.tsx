import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { ChoiceButton } from '../components/ChoiceButton';
import type { IconName } from '../components/Icon';
import { Screen } from '../components/Screen';
import type { StringKey } from '../i18n/strings';
import { useStrings } from '../hooks/useStrings';
import { useTheme, useThemedStyles } from '../hooks/useTheme';
import { useAppState } from '../state/AppState';
import type { ThemePreference } from '../theme/palette';
import { spacing, typeScale, type TextSize, type TypeScale } from '../theme/tokens';

const TEXT_SIZE_OPTIONS: { value: TextSize; label: StringKey }[] = [
  { value: 'small', label: 'textSmall' },
  { value: 'medium', label: 'textMedium' },
  { value: 'large', label: 'textLarge' },
];

const THEME_OPTIONS: { value: ThemePreference; label: StringKey; icon: IconName }[] = [
  { value: 'light', label: 'themeLight', icon: 'sun' },
  { value: 'dark', label: 'themeDark', icon: 'moon' },
  { value: 'system', label: 'themeSystem', icon: 'phone' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t } = useStrings();
  const { settings, setLanguage, setThemePreference, setTextSize } = useAppState();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Screen testID="settings-screen">
      <View style={styles.topBar}>
        <AppButton testID="settings-back" variant="quiet" icon="arrowBack" label={t('back')} onPress={goBack} />
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
        {t('settings')}
      </Text>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('language')}
        </Text>
        <View accessibilityRole="radiogroup" style={styles.choices}>
          <ChoiceButton
            testID="settings-language-ta"
            label="தமிழ்"
            sublabel="Tamil"
            icon="language"
            selected={settings.language === 'ta'}
            selectedLabel={t('selected')}
            onPress={() => setLanguage('ta')}
          />
          <ChoiceButton
            testID="settings-language-en"
            label="English"
            sublabel="ஆங்கிலம்"
            icon="language"
            selected={settings.language === 'en'}
            selectedLabel={t('selected')}
            onPress={() => setLanguage('en')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('textSize')}
        </Text>
        <View accessibilityRole="radiogroup" style={styles.choices}>
          {TEXT_SIZE_OPTIONS.map((option) => (
            <ChoiceButton
              key={option.value}
              testID={`settings-text-${option.value}`}
              label={t(option.label)}
              labelSize={typeScale(option.value).bodyLarge}
              icon="textSize"
              selected={settings.textSize === option.value}
              selectedLabel={t('selected')}
              onPress={() => setTextSize(option.value)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
          {t('appearance')}
        </Text>
        <View accessibilityRole="radiogroup" style={styles.choices}>
          {THEME_OPTIONS.map((option) => (
            <ChoiceButton
              key={option.value}
              testID={`settings-theme-${option.value}`}
              label={t(option.label)}
              icon={option.icon}
              selected={settings.theme === option.value}
              selectedLabel={t('selected')}
              onPress={() => setThemePreference(option.value)}
            />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row' },
    title: { ...t.hero, fontWeight: '800' },
    section: { gap: spacing.md },
    sectionTitle: { ...t.title, fontWeight: '700' },
    choices: { gap: spacing.md },
  });
