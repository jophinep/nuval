const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  build,
  loadContent,
  renderModule,
  main,
  isLocalized,
  MAX_IMAGE_BYTES,
  DEFAULT_OUT_FILE,
} = require('../../scripts/build-content');

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>';
const both = (text) => ({ ta: `த ${text}`, en: text });

function validItem(id = 'hallo') {
  return {
    id,
    kind: 'word',
    dutch: 'Hallo',
    meaning: both('Hello'),
    pronunciation: { ta: 'ஹலோ', latin: 'HAH-loh' },
    image: { file: `${id}.svg`, alt: both('people waving') },
    audio: `${id}.mp3`,
  };
}

function validLesson(id = 'a1-01-greetings', items = [validItem()]) {
  return { id, title: both('Saying hello'), intro: both('Intro'), items };
}

/** Writes a content folder: { courses, course, lessons: { folder: lessonJson } , images, audio }. */
function makeFixture({
  courses = { courses: ['a1'] },
  course,
  lessons = { '01-greetings': validLesson() },
  images = { '01-greetings': { 'hallo.svg': SVG } },
  audio = {},
} = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nuval-content-'));
  const write = (rel, data) => {
    const file = path.join(dir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));
  };
  if (courses !== null) write('courses.json', courses);
  const courseJson = course !== undefined ? course : {
    id: 'a1',
    level: 'A1',
    title: both('Beginner'),
    description: both('First words'),
    lessons: Object.keys(lessons),
  };
  if (courseJson !== null) write('a1/course.json', courseJson);
  for (const [folder, lesson] of Object.entries(lessons)) {
    if (lesson !== null) write(`a1/lessons/${folder}/lesson.json`, lesson);
  }
  for (const [folder, files] of Object.entries(images)) {
    for (const [name, data] of Object.entries(files)) write(`a1/lessons/${folder}/images/${name}`, data);
  }
  for (const [folder, files] of Object.entries(audio)) {
    for (const [name, data] of Object.entries(files)) write(`a1/lessons/${folder}/audio/${name}`, data);
  }
  return dir;
}

const errorsFor = (options) => loadContent(makeFixture(options)).errors.join('\n');

describe('isLocalized', () => {
  it('needs non-empty Tamil and English text', () => {
    expect(isLocalized({ ta: 'அ', en: 'a' })).toBe(true);
    expect(isLocalized({ ta: ' ', en: 'a' })).toBe(false);
    expect(isLocalized({ en: 'a' })).toBe(false);
    expect(isLocalized(null)).toBe(false);
    expect(isLocalized('text')).toBe(false);
  });
});

describe('loadContent', () => {
  it('loads a valid course, inlining the SVG and noting missing audio', () => {
    const { courses, errors, warnings } = loadContent(makeFixture());
    expect(errors).toEqual([]);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/no recording at audio\/hallo\.mp3/);
    const item = courses[0].lessons[0].items[0];
    expect(courses[0].lessons[0].order).toBe(1);
    expect(item.image.svg).toBe(SVG);
    expect(item.audio).toEqual({ file: 'hallo.mp3', path: null });
    expect(item.tip).toBeUndefined();
  });

  it('keeps tips and finds recorded audio', () => {
    const item = { ...validItem(), tip: both('A tip') };
    const dir = makeFixture({
      lessons: { '01-greetings': validLesson('a1-01-greetings', [item]) },
      audio: { '01-greetings': { 'hallo.mp3': 'fake audio' } },
    });
    const { courses, warnings } = loadContent(dir);
    const loaded = courses[0].lessons[0].items[0];
    expect(warnings).toEqual([]);
    expect(loaded.tip).toEqual(item.tip);
    expect(loaded.audio.path).toBe(path.join(dir, 'a1', 'lessons', '01-greetings', 'audio', 'hallo.mp3'));
  });

  it('reports a missing or malformed manifest', () => {
    expect(errorsFor({ courses: null })).toMatch(/courses\.json: cannot read JSON/);
    expect(errorsFor({ courses: { courses: 'a1' } })).toMatch(/"courses" must be a list/);
  });

  it('reports course problems', () => {
    expect(errorsFor({ course: null })).toMatch(/course file not found/);
    const bad = { id: 'other', level: 'C2', title: {}, description: {}, lessons: ['01-greetings'] };
    const errors = errorsFor({ course: bad });
    expect(errors).toMatch(/"id" must be "a1"/);
    expect(errors).toMatch(/"level" must be one of/);
    expect(errors).toMatch(/"title" needs ta and en/);
    expect(errors).toMatch(/"description" needs ta and en/);
    expect(errorsFor({ course: { ...bad, id: 'a1', lessons: 'x' } })).toMatch(/"lessons" must be a list/);
  });

  it('reports a course file that is not valid JSON', () => {
    const dir = makeFixture();
    fs.writeFileSync(path.join(dir, 'a1', 'course.json'), '{ nope');
    expect(loadContent(dir).errors.join('\n')).toMatch(/course\.json: cannot read JSON/);
  });

  it('reports lesson problems', () => {
    expect(errorsFor({ lessons: { '01-greetings': null } })).toMatch(/lesson file not found/);
    const errors = errorsFor({
      lessons: { '01-greetings': { id: 'Bad Id', title: { en: 'x' }, intro: null, items: [] } },
    });
    expect(errors).toMatch(/"id" must be lowercase/);
    expect(errors).toMatch(/"title" needs ta and en/);
    expect(errors).toMatch(/"intro" needs ta and en/);
    expect(errors).toMatch(/"items" must be a non-empty list/);
  });

  it('reports a lesson file that is not valid JSON', () => {
    const dir = makeFixture();
    fs.writeFileSync(path.join(dir, 'a1', 'lessons', '01-greetings', 'lesson.json'), 'nope');
    expect(loadContent(dir).errors.join('\n')).toMatch(/lesson\.json: cannot read JSON/);
  });

  it('reports every kind of item problem', () => {
    const bad = {
      id: 'Not OK',
      kind: 'poem',
      dutch: '',
      meaning: { ta: 'x' },
      pronunciation: { ta: 'x' },
      tip: { en: 'only english' },
      image: { file: 'x.svg' },
      audio: '',
    };
    const errors = errorsFor({ lessons: { '01-greetings': validLesson('a1-01-greetings', [bad, null]) } });
    expect(errors).toMatch(/"id" must be lowercase words/);
    expect(errors).toMatch(/"kind" must be one of/);
    expect(errors).toMatch(/"dutch" is required/);
    expect(errors).toMatch(/"meaning" needs ta and en/);
    expect(errors).toMatch(/"pronunciation" needs ta \(Tamil script\) and latin/);
    expect(errors).toMatch(/"tip" needs ta and en/);
    expect(errors).toMatch(/"image" needs a file and alt text/);
    expect(errors).toMatch(/"audio" file name is required/);
    expect(errors).toMatch(/item 2: item must be an object/);
  });

  it('checks image files: type, presence, size and content', () => {
    const withImage = (file, data) =>
      errorsFor({
        lessons: {
          '01-greetings': validLesson('a1-01-greetings', [
            { ...validItem(), image: { file, alt: both('alt') } },
          ]),
        },
        images: data === undefined ? {} : { '01-greetings': { [file]: data } },
      });
    expect(withImage('photo.png', 'png')).toMatch(/must be an \.svg file/);
    expect(withImage('missing.svg')).toMatch(/image file not found: images\/missing\.svg/);
    expect(withImage('big.svg', `<svg>${'x'.repeat(MAX_IMAGE_BYTES)}</svg>`)).toMatch(/max 12288/);
    expect(withImage('text.svg', 'hello')).toMatch(/is not an SVG document/);
  });

  it('checks audio file types', () => {
    const lesson = validLesson('a1-01-greetings', [{ ...validItem(), audio: 'hallo.ogg' }]);
    expect(errorsFor({ lessons: { '01-greetings': lesson } })).toMatch(/must be one of \.mp3/);
  });

  it('reports duplicate item and lesson ids', () => {
    const twice = validLesson('a1-01-greetings', [validItem(), validItem()]);
    expect(errorsFor({ lessons: { '01-greetings': twice } })).toMatch(/duplicate item id "hallo"/);

    const sameId = validLesson('same-id');
    const errors = errorsFor({
      lessons: { one: sameId, two: sameId },
      images: { one: { 'hallo.svg': SVG }, two: { 'hallo.svg': SVG } },
    });
    expect(errors).toMatch(/duplicate lesson id "same-id"/);
  });

  it('rejects ids that Windows cannot use as file names', () => {
    const lesson = validLesson('a1-01-greetings', [validItem('nul')]);
    expect(errorsFor({ lessons: { '01-greetings': lesson } })).toMatch(/"nul" cannot be a file name on Windows/);
    const fine = validLesson('a1-01-greetings', [validItem('nul-zero')]);
    expect(errorsFor({ lessons: { '01-greetings': fine } })).not.toMatch(/cannot be a file name/);
  });
});

describe('renderModule', () => {
  it('writes recordings as require() calls relative to the output file', () => {
    const dir = makeFixture({ audio: { '01-greetings': { 'hallo.mp3': 'fake' } } });
    const { courses } = loadContent(dir);
    const outFile = path.join(dir, 'out', 'content.ts');
    const source = renderModule(courses, outFile, '<svg/>');
    expect(source).toContain("require('../a1/lessons/01-greetings/audio/hallo.mp3')");
    expect(source).toContain('export const brandMarkSvg = "<svg/>";');
    expect(source).toContain("import type { Course } from '../types';");
  });

  it('prefixes same-folder requires with ./', () => {
    const dir = makeFixture({ audio: { '01-greetings': { 'hallo.mp3': 'fake' } } });
    const { courses } = loadContent(dir);
    const audioDir = path.join(dir, 'a1', 'lessons', '01-greetings', 'audio');
    expect(renderModule(courses, path.join(audioDir, 'content.ts'))).toContain("require('./hallo.mp3')");
  });

  it('writes null for items without a recording', () => {
    const { courses } = loadContent(makeFixture());
    expect(renderModule(courses)).toContain('"source": null');
  });
});

describe('build and main', () => {
  const brandMarkFile = (dir) => {
    const file = path.join(dir, 'mark.svg');
    fs.writeFileSync(file, '<svg>mark</svg>\n');
    return file;
  };

  it('writes the module when content is valid', () => {
    const dir = makeFixture();
    const outFile = path.join(dir, 'generated', 'content.ts');
    const result = build({ contentDir: dir, outFile, brandMarkFile: brandMarkFile(dir) });
    expect(result.ok).toBe(true);
    expect(fs.readFileSync(outFile, 'utf8')).toBe(result.source);
    expect(result.source).toContain('"<svg>mark</svg>"');
  });

  it('can validate without writing', () => {
    const dir = makeFixture();
    const outFile = path.join(dir, 'never.ts');
    expect(build({ contentDir: dir, outFile, brandMarkFile: brandMarkFile(dir), write: false }).ok).toBe(true);
    expect(fs.existsSync(outFile)).toBe(false);
  });

  it('writes nothing when there are errors, including a missing logo', () => {
    const dir = makeFixture();
    const outFile = path.join(dir, 'never.ts');
    const result = build({ contentDir: dir, outFile, brandMarkFile: path.join(dir, 'missing.svg') });
    expect(result.ok).toBe(false);
    expect(result.errors.join('\n')).toMatch(/logo mark not found/);
    expect(fs.existsSync(outFile)).toBe(false);
  });

  it('main logs and returns an exit code', () => {
    const log = { log: jest.fn(), warn: jest.fn(), error: jest.fn() };
    const dir = makeFixture();
    const outFile = path.join(dir, 'generated', 'content.ts');
    expect(main(log, { contentDir: dir, outFile, brandMarkFile: brandMarkFile(dir) })).toBe(0);
    expect(log.warn).toHaveBeenCalledWith(expect.stringMatching(/^warning: .*no recording/));
    expect(log.log).toHaveBeenCalledWith(expect.stringMatching(/^Content OK/));

    const bad = makeFixture({ course: null });
    expect(main(log, { contentDir: bad, outFile, brandMarkFile: brandMarkFile(bad) })).toBe(1);
    expect(log.error).toHaveBeenCalledWith(expect.stringMatching(/course file not found/));
    expect(log.error).toHaveBeenCalledWith(expect.stringMatching(/nothing was written/));
  });

  it('main uses the real content by default', () => {
    const log = { log: jest.fn(), warn: jest.fn(), error: jest.fn() };
    expect(main(log)).toBe(0);
    expect(log.log).toHaveBeenCalledWith('Content OK. Wrote src/content/generated/content.ts');
  });

  it('the committed generated module matches the content files', () => {
    const result = build({ write: false });
    expect(result.errors).toEqual([]);
    const onDisk = fs.readFileSync(DEFAULT_OUT_FILE, 'utf8').replace(/\r\n/g, '\n');
    expect(onDisk).toBe(result.source);
  });
});
