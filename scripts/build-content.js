#!/usr/bin/env node
/**
 * Builds the app's lesson bundle from the plain data files in /content.
 *
 * - Validates every course and lesson (both languages present, images exist,
 *   images are small, ids are unique, ...).
 * - Inlines SVG illustrations so they ship inside the app and work offline.
 * - Turns audio file names into static require() calls so Metro bundles them.
 * - Writes src/content/generated/content.ts.
 *
 * Adding a lesson never needs code changes: add a folder with lesson.json,
 * images/ and audio/, list it in the course's course.json, then run
 * `npm run content` (it also runs automatically before start and test).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_CONTENT_DIR = path.join(ROOT, 'content');
const DEFAULT_OUT_FILE = path.join(ROOT, 'src', 'content', 'generated', 'content.ts');
const DEFAULT_BRAND_MARK = path.join(ROOT, 'assets', 'brand', 'nuval-mark.svg');

const LANGUAGES = ['ta', 'en'];
const LEVELS = ['A1', 'A2', 'B1', 'B2'];
const ITEM_KINDS = ['word', 'phrase', 'sentence'];
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Item files are named after the id, and Windows cannot create files with these names.
const RESERVED_FILE_NAMES = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/;
const MAX_IMAGE_BYTES = 12 * 1024;
const AUDIO_EXTENSIONS = ['.mp3', '.m4a', '.aac', '.wav'];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isLocalized(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    LANGUAGES.every((lang) => isNonEmptyString(value[lang]))
  );
}

function readJson(file, errors) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    errors.push(`${file}: cannot read JSON (${error.message})`);
    return null;
  }
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function validateItem(item, where, lessonDir, errors, warnings) {
  if (item === null || typeof item !== 'object') {
    errors.push(`${where}: item must be an object`);
    return null;
  }
  const at = `${where} (${item.id || 'no id'})`;
  if (!isNonEmptyString(item.id) || !ID_PATTERN.test(item.id)) {
    errors.push(`${at}: "id" must be lowercase words joined by dashes`);
  } else if (RESERVED_FILE_NAMES.test(item.id)) {
    errors.push(`${at}: "id" "${item.id}" cannot be a file name on Windows; add a word, like "${item.id}-word"`);
  }
  if (!ITEM_KINDS.includes(item.kind)) {
    errors.push(`${at}: "kind" must be one of ${ITEM_KINDS.join(', ')}`);
  }
  if (!isNonEmptyString(item.dutch)) errors.push(`${at}: "dutch" is required`);
  if (!isLocalized(item.meaning)) errors.push(`${at}: "meaning" needs ta and en`);
  const pron = item.pronunciation;
  if (!pron || !isNonEmptyString(pron.ta) || !isNonEmptyString(pron.latin)) {
    errors.push(`${at}: "pronunciation" needs ta (Tamil script) and latin`);
  }
  if (item.tip !== undefined && !isLocalized(item.tip)) {
    errors.push(`${at}: "tip" needs ta and en when present`);
  }

  let svg = null;
  const image = item.image;
  if (!image || !isNonEmptyString(image.file) || !isLocalized(image.alt)) {
    errors.push(`${at}: "image" needs a file and alt text in ta and en`);
  } else if (path.extname(image.file).toLowerCase() !== '.svg') {
    errors.push(`${at}: image "${image.file}" must be an .svg file`);
  } else {
    const imagePath = path.join(lessonDir, 'images', image.file);
    if (!fs.existsSync(imagePath)) {
      errors.push(`${at}: image file not found: images/${image.file}`);
    } else {
      const bytes = fs.statSync(imagePath).size;
      if (bytes > MAX_IMAGE_BYTES) {
        errors.push(`${at}: image ${image.file} is ${bytes} bytes (max ${MAX_IMAGE_BYTES})`);
      }
      svg = fs.readFileSync(imagePath, 'utf8').trim();
      if (!svg.startsWith('<svg')) errors.push(`${at}: ${image.file} is not an SVG document`);
    }
  }

  let audioPath = null;
  if (!isNonEmptyString(item.audio)) {
    errors.push(`${at}: "audio" file name is required`);
  } else if (!AUDIO_EXTENSIONS.includes(path.extname(item.audio).toLowerCase())) {
    errors.push(`${at}: audio "${item.audio}" must be one of ${AUDIO_EXTENSIONS.join(', ')}`);
  } else {
    const candidate = path.join(lessonDir, 'audio', item.audio);
    if (fs.existsSync(candidate)) {
      audioPath = candidate;
    } else {
      warnings.push(`${at}: no recording at audio/${item.audio}; the app will use the phone's Dutch voice`);
    }
  }

  return {
    id: item.id,
    kind: item.kind,
    dutch: item.dutch,
    meaning: item.meaning,
    pronunciation: item.pronunciation,
    ...(item.tip ? { tip: item.tip } : {}),
    image: { svg, alt: image ? image.alt : null },
    audio: { file: item.audio, path: audioPath },
  };
}

function loadLesson(lessonDir, order, errors, warnings) {
  const file = path.join(lessonDir, 'lesson.json');
  const where = toPosix(path.relative(ROOT, file));
  if (!fs.existsSync(file)) {
    errors.push(`${where}: lesson file not found`);
    return null;
  }
  const lesson = readJson(file, errors);
  if (!lesson) return null;
  if (!isNonEmptyString(lesson.id) || !ID_PATTERN.test(lesson.id)) {
    errors.push(`${where}: "id" must be lowercase words joined by dashes`);
  }
  if (!isLocalized(lesson.title)) errors.push(`${where}: "title" needs ta and en`);
  if (!isLocalized(lesson.intro)) errors.push(`${where}: "intro" needs ta and en`);
  if (!Array.isArray(lesson.items) || lesson.items.length === 0) {
    errors.push(`${where}: "items" must be a non-empty list`);
    return null;
  }
  const items = lesson.items.map((item, i) =>
    validateItem(item, `${where} item ${i + 1}`, lessonDir, errors, warnings),
  );
  const seen = new Set();
  for (const item of items) {
    if (!item || !item.id) continue;
    if (seen.has(item.id)) errors.push(`${where}: duplicate item id "${item.id}"`);
    seen.add(item.id);
  }
  return { id: lesson.id, order, title: lesson.title, intro: lesson.intro, items };
}

function loadCourse(contentDir, courseId, errors, warnings) {
  const courseDir = path.join(contentDir, courseId);
  const file = path.join(courseDir, 'course.json');
  const where = toPosix(path.relative(ROOT, file));
  const course = fs.existsSync(file) ? readJson(file, errors) : null;
  if (!course) {
    if (!fs.existsSync(file)) errors.push(`${where}: course file not found`);
    return null;
  }
  if (course.id !== courseId) errors.push(`${where}: "id" must be "${courseId}" (its folder name)`);
  if (!LEVELS.includes(course.level)) errors.push(`${where}: "level" must be one of ${LEVELS.join(', ')}`);
  if (!isLocalized(course.title)) errors.push(`${where}: "title" needs ta and en`);
  if (!isLocalized(course.description)) errors.push(`${where}: "description" needs ta and en`);
  if (!Array.isArray(course.lessons)) {
    errors.push(`${where}: "lessons" must be a list of lesson folder names`);
    return null;
  }
  const lessons = course.lessons
    .map((folder, i) => loadLesson(path.join(courseDir, 'lessons', folder), i + 1, errors, warnings))
    .filter(Boolean);
  return { id: course.id, level: course.level, title: course.title, description: course.description, lessons };
}

function loadContent(contentDir = DEFAULT_CONTENT_DIR) {
  const errors = [];
  const warnings = [];
  const manifest = readJson(path.join(contentDir, 'courses.json'), errors);
  if (manifest && !Array.isArray(manifest.courses)) {
    errors.push('content/courses.json: "courses" must be a list of course folder names');
  }
  const courseIds = manifest && Array.isArray(manifest.courses) ? manifest.courses : [];
  const courses = courseIds.map((id) => loadCourse(contentDir, id, errors, warnings)).filter(Boolean);

  const lessonIds = new Set();
  for (const course of courses) {
    for (const lesson of course.lessons) {
      if (lessonIds.has(lesson.id)) errors.push(`duplicate lesson id "${lesson.id}"`);
      lessonIds.add(lesson.id);
    }
  }
  return { courses, errors, warnings };
}

const REQUIRE_MARKER = '__NUVAL_REQUIRE__';

function renderModule(courses, outFile = DEFAULT_OUT_FILE, brandMarkSvg = '') {
  const outDir = path.dirname(outFile);
  const data = courses.map((course) => ({
    ...course,
    lessons: course.lessons.map((lesson) => ({
      ...lesson,
      items: lesson.items.map((item) => {
        let source = null;
        if (item.audio.path) {
          let rel = toPosix(path.relative(outDir, item.audio.path));
          if (!rel.startsWith('.')) rel = `./${rel}`;
          source = `${REQUIRE_MARKER}${rel}`;
        }
        return { ...item, audio: { file: item.audio.file, source } };
      }),
    })),
  }));
  const json = JSON.stringify(data, null, 2).replace(
    new RegExp(`"${REQUIRE_MARKER}([^"]+)"`, 'g'),
    (_, rel) => `require('${rel}')`,
  );
  return [
    '// AUTO-GENERATED by scripts/build-content.js. Do not edit by hand.',
    '// Edit the files in /content, then run `npm run content`.',
    "import type { Course } from '../types';",
    '',
    `export const courses: Course[] = ${json};`,
    '',
    '/** The Nuval logo mark (assets/brand/nuval-mark.svg). */',
    `export const brandMarkSvg = ${JSON.stringify(brandMarkSvg)};`,
    '',
  ].join('\n');
}

function build({
  contentDir = DEFAULT_CONTENT_DIR,
  outFile = DEFAULT_OUT_FILE,
  brandMarkFile = DEFAULT_BRAND_MARK,
  write = true,
} = {}) {
  const { courses, errors, warnings } = loadContent(contentDir);
  let brandMarkSvg = '';
  if (fs.existsSync(brandMarkFile)) {
    brandMarkSvg = fs.readFileSync(brandMarkFile, 'utf8').trim();
  } else {
    errors.push(`logo mark not found: ${toPosix(path.relative(ROOT, brandMarkFile))}`);
  }
  if (errors.length > 0) return { ok: false, errors, warnings, source: null };
  const source = renderModule(courses, outFile, brandMarkSvg);
  if (write) {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, source, 'utf8');
  }
  return { ok: true, errors, warnings, source };
}

function main(log = console, options = {}) {
  const result = build(options);
  result.warnings.forEach((w) => log.warn(`warning: ${w}`));
  if (!result.ok) {
    result.errors.forEach((e) => log.error(`error: ${e}`));
    log.error(`Content has ${result.errors.length} error(s); nothing was written.`);
    return 1;
  }
  const outFile = options.outFile || DEFAULT_OUT_FILE;
  log.log(`Content OK. Wrote ${toPosix(path.relative(ROOT, outFile))}`);
  return 0;
}

/* istanbul ignore next -- CLI entry point */
if (require.main === module) {
  process.exitCode = main();
}

module.exports = {
  build,
  loadContent,
  renderModule,
  main,
  isLocalized,
  MAX_IMAGE_BYTES,
  DEFAULT_OUT_FILE,
  DEFAULT_BRAND_MARK,
};
