import { courses as generatedCourses } from './generated/content';
import type { Course, Language, Lesson, Localized } from './types';

export * from './types';

export function getCourses(courses: Course[] = generatedCourses): Course[] {
  return courses;
}

export interface LessonLocation {
  course: Course;
  lesson: Lesson;
  /** The lesson that follows this one in the same course, if any. */
  next: Lesson | undefined;
}

export function findLesson(
  lessonId: string | undefined,
  courses: Course[] = generatedCourses,
): LessonLocation | undefined {
  if (!lessonId) return undefined;
  for (const course of courses) {
    const index = course.lessons.findIndex((lesson) => lesson.id === lessonId);
    if (index >= 0) {
      return { course, lesson: course.lessons[index], next: course.lessons[index + 1] };
    }
  }
  return undefined;
}

/** Picks the text for the learner's language. */
export function localize(text: Localized, language: Language): string {
  return text[language];
}
