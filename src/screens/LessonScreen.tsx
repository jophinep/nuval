import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { usePronunciation } from '../audio/usePronunciation';
import { AppButton } from '../components/AppButton';
import { Icon } from '../components/Icon';
import { Illustration } from '../components/Illustration';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { findLesson, localize, type LessonItem } from '../content';
import { useStrings } from '../hooks/useStrings';
import { useTheme } from '../hooks/useTheme';
import { useAppState } from '../state/AppState';
import { fontSize, lineHeight, radius, spacing } from '../theme/tokens';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { t, language } = useStrings();
  const { markLessonComplete } = useAppState();
  const pronunciation = usePronunciation();
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  const found = findLesson(id);
  const item = found && !finished ? found.lesson.items[index] : undefined;
  const { play } = pronunciation;

  // Say each new word once when it appears; the Listen button repeats it.
  useEffect(() => {
    if (item) play(item);
  }, [item, play]);

  const toLessons = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const topBar = (
    <View style={styles.topBar}>
      <AppButton testID="lesson-back" variant="quiet" icon="arrowBack" label={t('lessons')} onPress={toLessons} />
    </View>
  );

  if (!found) {
    return (
      <Screen testID="lesson-missing" footer={<AppButton style={styles.grow} label={t('backToLessons')} onPress={() => router.replace('/')} />}>
        {topBar}
        <Text style={[styles.body, { color: colors.text }]}>{t('lessonNotFound')}</Text>
      </Screen>
    );
  }

  const { lesson, next } = found;
  const total = lesson.items.length;

  if (finished) {
    const restart = () => {
      setIndex(0);
      setFinished(false);
    };
    const footer = (
      <>
        <AppButton testID="lesson-repeat" style={styles.grow} variant="secondary" icon="replay" label={t('repeatLesson')} onPress={restart} />
        {next ? (
          <AppButton
            testID="lesson-next-lesson"
            style={styles.grow}
            icon="arrowForward"
            iconAfter
            label={t('nextLesson')}
            onPress={() => router.replace(`/lesson/${next.id}`)}
          />
        ) : (
          <AppButton testID="lesson-to-list" style={styles.grow} icon="book" label={t('backToLessons')} onPress={toLessons} />
        )}
      </>
    );
    return (
      <Screen testID="lesson-complete" footer={footer}>
        {topBar}
        <View style={[styles.celebrate, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
          <View style={[styles.starBubble, { backgroundColor: colors.accent }]}>
            <Icon name="star" color={colors.onAccent} size={64} />
          </View>
          <Text accessibilityRole="header" style={[styles.heroText, { color: colors.text }]}>
            {t('lessonComplete')}
          </Text>
          <Text style={[styles.bodyCenter, { color: colors.textMuted }]}>{t('lessonCompleteBody', { n: total })}</Text>
        </View>
      </Screen>
    );
  }

  const current = item as LessonItem;
  const isLast = index === total - 1;
  const step = t('stepOf', { current: index + 1, total });

  const goNext = () => {
    if (isLast) {
      markLessonComplete(lesson.id);
      setFinished(true);
    } else {
      setIndex(index + 1);
    }
  };

  const footer = (
    <>
      {index > 0 && (
        <AppButton
          testID="lesson-previous"
          variant="secondary"
          icon="arrowBack"
          label={t('previous')}
          onPress={() => setIndex(index - 1)}
        />
      )}
      <AppButton
        testID="lesson-next"
        style={styles.grow}
        icon={isLast ? 'check' : 'arrowForward'}
        iconAfter
        label={isLast ? t('finish') : t('next')}
        onPress={goNext}
      />
    </>
  );

  return (
    <Screen testID="lesson-screen" footer={footer}>
      {topBar}
      <View style={styles.heading}>
        <Text style={[styles.small, { color: colors.textMuted }]}>{t('lessonNumber', { n: lesson.order })}</Text>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
          {localize(lesson.title, language)}
        </Text>
        {index === 0 && <Text style={[styles.body, { color: colors.textMuted }]}>{localize(lesson.intro, language)}</Text>}
      </View>
      <View style={styles.progressRow}>
        <ProgressBar current={index + 1} total={total} label={step} />
        <Text style={[styles.small, { color: colors.text }]}>{step}</Text>
      </View>

      <View
        testID={`lesson-item-${current.id}`}
        style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}
      >
        <Illustration svg={current.image.svg} alt={localize(current.image.alt, language)} />
        <Text style={[styles.dutch, { color: colors.text }]} accessibilityLanguage="nl-NL">
          {current.dutch}
        </Text>
        {pronunciation.canPlay(current) ? (
          <AppButton
            testID="lesson-listen"
            variant="secondary"
            icon="speaker"
            label={t('listen')}
            hint={t('listenHint')}
            onPress={() => play(current)}
          />
        ) : (
          <View testID="no-dutch-voice" style={[styles.tip, { backgroundColor: colors.surfaceAlt }]}>
            <View style={styles.noticeTitle}>
              <Icon name="speaker" color={colors.text} size={24} />
              <Text style={[styles.label, { color: colors.text }]}>{t('noDutchVoiceTitle')}</Text>
            </View>
            <Text style={[styles.body, { color: colors.text }]}>{t('noDutchVoiceBody')}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.textMuted }]}>{t('pronunciation')}</Text>
          <Text style={[styles.pronunciation, { color: colors.text }]}>{current.pronunciation.ta}</Text>
          {language === 'en' && (
            <Text style={[styles.body, { color: colors.textMuted }]}>{current.pronunciation.latin}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.textMuted }]}>{t('meaning')}</Text>
          <Text style={[styles.meaning, { color: colors.text }]}>{localize(current.meaning, language)}</Text>
        </View>

        {current.tip && (
          <View testID="lesson-tip" style={[styles.tip, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.label, { color: colors.text }]}>{t('tip')}</Text>
            <Text style={[styles.body, { color: colors.text }]}>{localize(current.tip, language)}</Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row' },
  heading: { gap: spacing.xs },
  title: { fontSize: fontSize.title, lineHeight: lineHeight(fontSize.title), fontWeight: '800' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.lg,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  dutch: { fontSize: fontSize.dutch, lineHeight: lineHeight(fontSize.dutch), fontWeight: '800', textAlign: 'center' },
  section: { gap: spacing.xs },
  label: { fontSize: fontSize.small, lineHeight: lineHeight(fontSize.small), fontWeight: '700' },
  pronunciation: { fontSize: fontSize.title, lineHeight: lineHeight(fontSize.title), fontWeight: '700' },
  meaning: { fontSize: fontSize.bodyLarge, lineHeight: lineHeight(fontSize.bodyLarge), fontWeight: '600' },
  body: { fontSize: fontSize.body, lineHeight: lineHeight(fontSize.body) },
  bodyCenter: { fontSize: fontSize.body, lineHeight: lineHeight(fontSize.body), textAlign: 'center' },
  small: { fontSize: fontSize.small, lineHeight: lineHeight(fontSize.small) },
  tip: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  noticeTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  celebrate: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.lg,
    alignItems: 'center',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  starBubble: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' },
  heroText: { fontSize: fontSize.hero, lineHeight: lineHeight(fontSize.hero), fontWeight: '800', textAlign: 'center' },
  grow: { flex: 1 },
});
