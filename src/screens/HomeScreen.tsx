import { Redirect, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { getCourses, localize, type Lesson } from '../content';
import { useStrings } from '../hooks/useStrings';
import { useTheme, useThemedStyles } from '../hooks/useTheme';
import { useAppState } from '../state/AppState';
import { radius, spacing, TAP_TARGET, type TypeScale } from '../theme/tokens';

export default function HomeScreen() {
  const { ready, settings, progress } = useAppState();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t, language } = useStrings();
  const router = useRouter();

  if (!ready) {
    return (
      <SafeAreaView style={[styles.loading, { backgroundColor: colors.background }]} testID="loading-screen">
        <Logo />
        <ActivityIndicator size="large" color={colors.primary} accessibilityLabel={t('loading')} />
      </SafeAreaView>
    );
  }

  if (!settings.language) return <Redirect href="/language" />;

  const courses = getCourses();
  const allLessons = courses.flatMap((course) => course.lessons);
  const nextLesson = allLessons.find((lesson) => !progress[lesson.id]);
  const openLesson = (lesson: Lesson) => router.push(`/lesson/${lesson.id}`);

  const header = (
    <View style={styles.header}>
      <Logo compact />
      <AppButton
        testID="open-settings"
        variant="quiet"
        icon="settings"
        label={t('settings')}
        onPress={() => router.push('/settings')}
      />
    </View>
  );

  const footer = nextLesson ? (
    <AppButton
      testID="start-next"
      style={styles.grow}
      icon="play"
      label={`${t('start')}: ${localize(nextLesson.title, language)}`}
      onPress={() => openLesson(nextLesson)}
    />
  ) : undefined;

  return (
    <Screen testID="home-screen" header={header} footer={footer}>
      {courses.map((course) => {
        const done = course.lessons.filter((lesson) => progress[lesson.id]).length;
        const summary = t('progressSummary', { done, total: course.lessons.length });
        return (
          <View key={course.id} style={styles.course}>
            <Text accessibilityRole="header" style={[styles.courseTitle, { color: colors.text }]}>
              {localize(course.title, language)}
            </Text>
            <View style={styles.progressRow}>
              <ProgressBar current={done} total={course.lessons.length} label={summary} />
              <Text style={[styles.caption, { color: colors.text }]}>{summary}</Text>
            </View>
            {course.lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                done={Boolean(progress[lesson.id])}
                isNext={lesson.id === nextLesson?.id}
                onPress={() => openLesson(lesson)}
              />
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

interface LessonCardProps {
  lesson: Lesson;
  done: boolean;
  isNext: boolean;
  onPress: () => void;
}

/** Two lines: the title, then status and size. Only the next lesson also shows its intro. */
function LessonCard({ lesson, done, isNext, onPress }: LessonCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t, language } = useStrings();
  const title = localize(lesson.title, language);
  const status = done ? t('done') : isNext ? t('startHere') : t('start');
  const highlight = isNext && !done;
  const chipForeground = highlight ? colors.onAccent : colors.text;

  return (
    <Pressable
      testID={`lesson-card-${lesson.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${t('lessonNumber', { n: lesson.order })}: ${title}. ${status}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: highlight ? colors.accent : colors.border,
          shadowColor: colors.shadow,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={[styles.number, { backgroundColor: done ? colors.success : colors.primary }]}>
        {done ? (
          <Icon name="check" color={colors.surface} size={28} />
        ) : (
          <Text style={[styles.numberText, { color: colors.onPrimary }]}>{lesson.order}</Text>
        )}
      </View>
      <View style={styles.cardText}>
        <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
          {title}
        </Text>
        {highlight && (
          <Text style={[styles.caption, { color: colors.textMuted }]} numberOfLines={2}>
            {localize(lesson.intro, language)}
          </Text>
        )}
        <View style={styles.metaRow}>
          <View style={[styles.chip, { backgroundColor: highlight ? colors.accent : colors.surfaceAlt }]}>
            <Icon name={done ? 'check' : 'arrowForward'} size={20} color={chipForeground} />
            <Text style={[styles.chipText, { color: chipForeground }]}>{status}</Text>
          </View>
          <Text style={[styles.caption, { color: colors.textMuted }]}>
            {t('itemCount', { n: lesson.items.length })}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (t: TypeScale) =>
  StyleSheet.create({
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    course: { gap: spacing.sm },
    courseTitle: { ...t.title, fontWeight: '800' },
    caption: { ...t.caption },
    progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
    card: {
      minHeight: TAP_TARGET + 16,
      borderRadius: radius.lg,
      borderWidth: 2,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      flexDirection: 'row',
      gap: spacing.md,
      alignItems: 'center',
      shadowOpacity: 0.1,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
      elevation: 2,
    },
    number: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
    numberText: { ...t.bodyLarge, fontWeight: '800' },
    cardText: { flex: 1, gap: spacing.xs },
    cardTitle: { ...t.bodyLarge, fontWeight: '700' },
    metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    chipText: { ...t.caption, fontWeight: '700' },
    grow: { flex: 1 },
  });
