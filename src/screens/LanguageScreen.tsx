import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ChoiceButton } from '../components/ChoiceButton';
import { Logo } from '../components/Logo';
import { Screen } from '../components/Screen';
import type { Language } from '../content/types';
import { useTheme, useThemedStyles } from '../hooks/useTheme';
import { useAppState } from '../state/AppState';
import { spacing, type TypeScale } from '../theme/tokens';

/**
 * First-launch language picker. It is written in both languages because the
 * learner has not chosen one yet.
 */
export default function LanguageScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { settings, setLanguage } = useAppState();

  const choose = (language: Language) => {
    setLanguage(language);
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Screen testID="language-screen">
      <View style={styles.logo}>
        <Logo />
      </View>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
          உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>Choose your language</Text>
      </View>
      <View accessibilityRole="radiogroup" style={styles.choices}>
        <ChoiceButton
          testID="choose-ta"
          label="தமிழ்"
          sublabel="Tamil"
          icon="language"
          selected={settings.language === 'ta'}
          selectedLabel="தேர்ந்தெடுக்கப்பட்டது"
          onPress={() => choose('ta')}
        />
        <ChoiceButton
          testID="choose-en"
          label="English"
          sublabel="ஆங்கிலம்"
          icon="language"
          selected={settings.language === 'en'}
          selectedLabel="Selected"
          onPress={() => choose('en')}
        />
      </View>
      <Text style={[styles.note, { color: colors.textMuted }]}>
        இதைப் பின்னர் அமைப்புகளில் மாற்றலாம்.{'\n'}You can change this later in Settings.
      </Text>
    </Screen>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    logo: { alignItems: 'center', marginTop: spacing.xl },
    heading: { gap: spacing.sm },
    title: { ...t.title, fontWeight: '800', textAlign: 'center' },
    subtitle: { ...t.bodyLarge, textAlign: 'center' },
    choices: { gap: spacing.md },
    note: { ...t.caption, textAlign: 'center' },
  });
