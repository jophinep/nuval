import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { usePronunciation } from '../audio/usePronunciation';
import { AppButton } from '../components/AppButton';
import { Icon } from '../components/Icon';
import { Illustration } from '../components/Illustration';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { findLesson, localize, type LessonItem } from '../content';
import { useStrings } from '../hooks/useStrings';
import { useTheme, useThemedStyles } from '../hooks/useTheme';
import { useAppState } from '../state/AppState';
import { radius, spacing, type TypeScale } from '../theme/tokens';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t, language } = useStrings();
  const { markLessonComplete } = useAppState();
  const pronunciation = usePronunciation();
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();

  const found = findLesson(id);
  const item = found && !finished ? found.lesson.items[index] : undefined;
  const { play } = pronunciation;

  // Say each new word once when it appears; the Listen button repeats it.
  useEffect(() => {
    if (item) play(item);
    setShowTip(false);
  }, [item, play]);

  const toLessons = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const backButton = (
    <AppButton testID="lesson-back" variant="quiet" icon="arrowBack" label={t('lessons')} onPress={toLessons} />
  );

  if (!found) {
    return (
      <Screen
        testID="lesson-missing"
        header={backButton}
        footer={<AppButton style={styles.grow} label={t('backToLessons')} onPress={() => router.replace('/')} />}
      >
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
      <Screen testID="lesson-complete" header={backButton} footer={footer}>
        <View style={[styles.celebrate, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
          <View style={[styles.starBubble, { backgroundColor: colors.accent }]}>
            <Icon name="star" color={colors.onAccent} size={56} />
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

  // The picture shrinks on short screens so a whole word fits without scrolling.
  const imageSize = Math.round(Math.min(windowWidth - 64, Math.max(120, Math.min(220, windowHeight * 0.24))));

  const header = (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        {backButton}
        <Text accessibilityRole="header" style={[styles.lessonTitle, { color: colors.text }]} numberOfLines={1}>
          {localize(lesson.title, language)}
        </Text>
        <Text style={[styles.caption, { color: colors.text }]}>{step}</Text>
      </View>
      <ProgressBar current={index + 1} total={total} label={step} />
    </View>
  );

  return (
    <Screen testID="lesson-screen" header={header} footer={footer}>
      <View
        testID={`lesson-item-${current.id}`}
        style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}
      >
        <Illustration svg={current.image.svg} alt={localize(current.image.alt, language)} size={imageSize} />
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
          <View testID="no-dutch-voice" style={[styles.notice, { backgroundColor: colors.surfaceAlt }]}>
            <View style={styles.noticeTitle}>
              <Icon name="speaker" color={colors.text} size={24} />
              <Text style={[styles.label, { color: colors.text }]}>{t('noDutchVoiceTitle')}</Text>
            </View>
            <Text style={[styles.caption, { color: colors.text }]}>{t('noDutchVoiceBody')}</Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <View style={styles.info}>
            <Text style={[styles.label, { color: colors.textMuted }]}>{t('pronunciation')}</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{current.pronunciation.ta}</Text>
            {language === 'en' && (
              <Text style={[styles.caption, { color: colors.textMuted }]}>{current.pronunciation.latin}</Text>
            )}
          </View>
          <View style={styles.info}>
            <Text style={[styles.label, { color: colors.textMuted }]}>{t('meaning')}</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{localize(current.meaning, language)}</Text>
          </View>
        </View>

        {current.tip &&
          (showTip ? (
            <View testID="lesson-tip" style={[styles.notice, { backgroundColor: colors.surfaceAlt }]}>
              <View style={styles.noticeTitle}>
                <Icon name="tip" color={colors.text} size={24} />
                <Text style={[styles.label, { color: colors.text }]}>{t('tip')}</Text>
              </View>
              <Text style={[styles.body, { color: colors.text }]}>{localize(current.tip, language)}</Text>
            </View>
          ) : (
            <AppButton
              testID="lesson-show-tip"
              variant="quiet"
              icon="tip"
              label={t('showTip')}
              onPress={() => setShowTip(true)}
            />
          ))}
      </View>
    </Screen>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    header: { gap: spacing.xs },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    lessonTitle: { ...t.body, fontWeight: '700', flex: 1 },
    card: {
      borderRadius: radius.lg,
      padding: spacing.md,
      gap: spacing.sm,
      shadowOpacity: 0.1,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    dutch: { ...t.dutch, fontWeight: '800', textAlign: 'center' },
    infoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    info: { flex: 1, minWidth: 130, gap: 2 },
    label: { ...t.caption, fontWeight: '700' },
    infoValue: { ...t.bodyLarge, fontWeight: '700' },
    body: { ...t.body },
    bodyCenter: { ...t.body, textAlign: 'center' },
    caption: { ...t.caption },
    notice: { borderRadius: radius.md, padding: spacing.sm, gap: spacing.xs },
    noticeTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    celebrate: {
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.md,
      alignItems: 'center',
      shadowOpacity: 0.1,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    starBubble: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
    heroText: { ...t.hero, fontWeight: '800', textAlign: 'center' },
    grow: { flex: 1 },
  });
