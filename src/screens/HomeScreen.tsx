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
import { useTheme } from '../hooks/useTheme';
import { useAppState } from '../state/AppState';
import { fontSize, lineHeight, radius, spacing, TAP_TARGET } from '../theme/tokens';

export default function HomeScreen() {
  const { ready, settings, progress } = useAppState();
  const { colors } = useTheme();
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
    <Screen testID="home-screen" footer={footer}>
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
      <Text style={[styles.tagline, { color: colors.textMuted }]}>{t('tagline')}</Text>

      {courses.map((course) => {
        const done = course.lessons.filter((lesson) => progress[lesson.id]).length;
        const summary = t('progressSummary', { done, total: course.lessons.length });
        return (
          <View key={course.id} style={styles.course}>
            <Text accessibilityRole="header" style={[styles.courseTitle, { color: colors.text }]}>
              {localize(course.title, language)}
            </Text>
            <Text style={[styles.body, { color: colors.textMuted }]}>{localize(course.description, language)}</Text>
            <View style={styles.progressRow}>
              <ProgressBar current={done} total={course.lessons.length} label={summary} />
              <Text style={[styles.small, { color: colors.text }]}>{summary}</Text>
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

function LessonCard({ lesson, done, isNext, onPress }: LessonCardProps) {
  const { colors } = useTheme();
  const { t, language } = useStrings();
  const title = localize(lesson.title, language);
  const status = done ? t('done') : isNext ? t('startHere') : t('start');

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
          borderColor: isNext ? colors.accent : colors.border,
          shadowColor: colors.shadow,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={[styles.number, { backgroundColor: done ? colors.success : colors.primary }]}>
        {done ? (
          <Icon name="check" color={colors.surface} size={32} />
        ) : (
          <Text style={[styles.numberText, { color: colors.onPrimary }]}>{lesson.order}</Text>
        )}
      </View>
      <View style={styles.cardText}>
        <Text style={[styles.small, { color: colors.textMuted }]}>{t('lessonNumber', { n: lesson.order })}</Text>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.small, { color: colors.textMuted }]}>{t('itemCount', { n: lesson.items.length })}</Text>
        <View
          style={[
            styles.chip,
            { backgroundColor: done ? colors.surfaceAlt : isNext ? colors.accent : colors.surfaceAlt },
          ]}
        >
          <Icon name={done ? 'check' : 'arrowForward'} size={22} color={isNext && !done ? colors.onAccent : colors.text} />
          <Text style={[styles.chipText, { color: isNext && !done ? colors.onAccent : colors.text }]}>{status}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
  tagline: { fontSize: fontSize.bodyLarge, lineHeight: lineHeight(fontSize.bodyLarge) },
  course: { gap: spacing.md },
  courseTitle: { fontSize: fontSize.title, lineHeight: lineHeight(fontSize.title), fontWeight: '800' },
  body: { fontSize: fontSize.body, lineHeight: lineHeight(fontSize.body) },
  small: { fontSize: fontSize.small, lineHeight: lineHeight(fontSize.small) },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  card: {
    minHeight: TAP_TARGET * 2,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: spacing.md,
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  number: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  numberText: { fontSize: fontSize.title, fontWeight: '800' },
  cardText: { flex: 1, gap: spacing.xs, alignItems: 'flex-start' },
  cardTitle: { fontSize: fontSize.bodyLarge, lineHeight: lineHeight(fontSize.bodyLarge), fontWeight: '700' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.xs,
  },
  chipText: { fontSize: fontSize.small, lineHeight: lineHeight(fontSize.small), fontWeight: '700' },
  grow: { flex: 1 },
});
