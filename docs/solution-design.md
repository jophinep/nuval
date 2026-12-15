# நுவல் (Nuval) — Solution design, version 1

Nuval teaches Dutch from zero to B2, with instructions in Tamil or English, on Android, iOS and the web. It is built for learners over 60 in rural Tamil Nadu: they read Tamil fluently, know a few English words, may be new to smartphones and often have slow mobile data.

This document covers the technology choice, the architecture, the lesson data format and how version 1 meets the design rules.

## 1. Version 1 scope

| Requirement | How v1 delivers it |
|---|---|
| Language picker on first launch, changeable later | `/language` screen (bilingual), plus Language in Settings |
| Reading lessons: Dutch, meaning, Tamil-script pronunciation | Lesson player shows one item at a time: picture, Dutch, guide, meaning, tip |
| A picture for every item, with alt text in the chosen language | Validated at build time; inline SVG, under 2 KB each |
| Audio for every Dutch word and sentence | Bundled recording when present; otherwise a Dutch text-to-speech voice picked explicitly (`nl-NL` preferred, 0.8× speed). It never falls back to an English voice; if the device has no Dutch voice, the lesson explains how to add one |
| A1: about 10 short lessons | Lesson 1 (Greetings, 8 items) built end to end; lessons 2–10 planned in section 9 |
| Progress tracking | Completed lessons saved on the device |
| Light and dark mode | Light, Dark or Same as phone, in Settings |
| Adjustable text size | Slider in Settings (body text 14–26px, default 17px) with Smaller / Larger buttons and a live preview; applies to every screen |

## 2. Technology choice: React Native with Expo

**Choice:** Expo SDK 58 (React Native 0.88, React 19), TypeScript, Expo Router.

**Why Expo rather than Flutter:**

1. **Web that suits slow data.** Expo renders the web with real HTML through `react-native-web`; the v1 web bundle is about 1.3 MB before compression. Flutter's web build needs its CanvasKit or Wasm engine, a much larger first download. That is a poor fit for 2G/3G in rural areas.
2. **One codebase, three platforms.** The same screens run on Android, iOS and the web. Expo Router also gives the web real URLs and handles Android's back button.
3. **Tamil text rendering.** Native text rendering uses the system's Tamil shaping (Noto Sans Tamil on Android, Tamil Sangam MN on iOS, the browser's fonts on the web). Flutter-web's canvas renderer has had weaker support for complex scripts.
4. **Audio, speech and storage built in.** `expo-audio`, `expo-speech` and AsyncStorage cover v1 with no custom native code.
5. **Updates without app-store delays.** EAS Update can push new lessons and fixes over the air.
6. **Mature testing.** `jest-expo` and Testing Library cover the whole app, including real navigation.

**Trade-off:** React Native animations are a little less smooth than Flutter's on very cheap phones. v1 uses almost no animation, so this does not matter yet.

## 3. Architecture

```
 content/  (plain JSON + SVG + audio, edited by teachers)
     │
     ▼  npm run content  (scripts/build-content.js: validate → inline SVG → require audio)
 src/content/generated/content.ts   (typed, committed, checked by a test)
     │
     ▼
 src/content (repository: getCourses, findLesson, localize)
     │
 ┌───┴──────────────── React app (Expo Router) ─────────────────────┐
 │ src/app/*            thin route files → src/screens/*            │
 │ src/state            AppStateProvider: settings + progress       │
 │                      (AsyncStorage: device storage / localStorage)│
 │ src/hooks            useTheme (light/dark), useStrings (ta/en)   │
 │ src/audio            usePronunciation: recording → phone voice   │
 │ src/components       AppButton, ChoiceButton, Illustration, ...  │
 │ src/theme, src/i18n  palettes, sizes, UI text                    │
 └──────────────────────────────────────────────────────────────────┘
```

**Key decisions:**

- **Content is data, not code.** Teachers add a folder and one line in `course.json`, then run `npm run content`. The script checks everything, so a missing picture, a missing translation or an oversized image fails the build rather than reaching a learner.
- **Bundled, not downloaded, for v1.** All of A1 ships inside the app, so it works offline from the first launch. Section 8 covers downloadable lesson packs for later levels.
- **Inline SVG illustrations.** The images are tiny, sharp at any size and part of the JavaScript bundle. They need no image cache and make no network requests.
- **No server and no accounts in v1.** Progress stays on the device, so there is no login for an older learner to manage.

## 4. Project structure

```
nuval/
├── app.json                     Expo config: name, icons, splash (light + dark)
├── assets/
│   ├── brand/                   Logo mark (SVG) and README banners
│   └── *.png                    App icon, adaptive icon layers, splash, favicon
├── content/                     ← all lesson content lives here
│   ├── courses.json             List of course folders: ["a1"]
│   └── a1/
│       ├── course.json          Level, titles, ordered lesson folders
│       └── lessons/
│           └── 01-greetings/
│               ├── lesson.json
│               ├── images/*.svg
│               └── audio/*.mp3  (recordings; optional until recorded)
├── scripts/build-content.js     Validator and generator
├── src/
│   ├── app/                     Routes: _layout, index, language, settings, lesson/[id]
│   ├── screens/                 Screen components (Home, Language, Settings, Lesson, RootLayout)
│   ├── components/              AppButton, ChoiceButton, Icon, Illustration, Logo, ProgressBar, Screen
│   ├── content/                 Types, repository, generated/content.ts
│   ├── state/                   AppStateProvider, storage parsing and persistence
│   ├── hooks/                   useTheme, useStrings
│   ├── audio/                   usePronunciation
│   ├── i18n/                    UI strings in Tamil and English
│   └── theme/                   Palettes, contrast maths, sizes
├── __tests__/                   Unit and navigation tests
└── docs/solution-design.md      This document
```

## 5. Lesson data format

### `content/<course>/course.json`

```json
{
  "id": "a1",
  "level": "A1",
  "title": { "ta": "தொடக்க நிலை (A1)", "en": "Beginner (A1)" },
  "description": { "ta": "…", "en": "…" },
  "lessons": ["01-greetings"]
}
```

`lessons` lists folder names in teaching order. A lesson's number is its position in this list.

### `content/<course>/lessons/<folder>/lesson.json`

```json
{
  "id": "a1-01-greetings",
  "title": { "ta": "வணக்கம் சொல்வோம்", "en": "Saying hello" },
  "intro": { "ta": "…", "en": "Learn to say hello, …" },
  "items": [
    {
      "id": "goedemorgen",
      "kind": "word",
      "dutch": "Goedemorgen",
      "meaning": { "ta": "காலை வணக்கம்", "en": "Good morning" },
      "pronunciation": { "ta": "ஃகூ-டெ-மோர்-ஃகென்", "latin": "KHOO-duh-MOR-khun" },
      "tip": { "ta": "டச்சு 'g' ஒலி …", "en": "The Dutch 'g' is …" },
      "image": {
        "file": "goedemorgen.svg",
        "alt": { "ta": "ஓட்டு வீட்டின் முன் கோலம் …", "en": "The sun rises behind a village house …" }
      },
      "audio": "goedemorgen.mp3"
    }
  ]
}
```

| Field | Rule |
|---|---|
| `id` | lowercase-with-dashes; lesson ids unique across all courses, item ids unique within a lesson |
| `kind` | `word`, `phrase` or `sentence` |
| `meaning`, `title`, `intro`, `tip`, `image.alt` | Must have both `ta` and `en` (`tip` is optional) |
| `pronunciation.ta` | Tamil-script guide, always shown. `latin` is also shown when English is chosen |
| `image.file` | SVG in `images/`, at most 12 KB |
| `audio` | `.mp3`, `.m4a`, `.aac` or `.wav` in `audio/`. If the file is missing, the build prints a warning and the app uses the phone's voice |

**Tamil pronunciation conventions:** ஃக for the Dutch g/ch throat sound, ஸ for z/s, hyphens between syllables, and யெ for the unstressed Dutch "e" in *je*.

**To add a lesson:** create the folder, write `lesson.json`, add the SVGs and recordings, append the folder name to `course.json`, then run `npm run content`. No code changes are needed.

## 6. Screens and flow

```
first launch ─► Language (தமிழ் / English) ─► Home
Home ──► Lesson ──► item 1 … item N ──► Lesson complete ──► Next lesson / Back to lessons
Home ──► Settings (Language, Text size slider, Colours: Light / Dark / Same as phone)
```

- **Home:** a pinned header with the logo and Settings. The course title, "N of M lessons done" and a progress bar sit above compact two-line lesson cards: the title, then a status chip (Done, Start here or Start) and the word count. Only the next lesson also shows its intro. The single main action, "Start: <next lesson>", is pinned to the bottom.
- **Lesson:** a pinned header holds Lessons (back), the lesson title and "2 of 8", with a progress bar under it. The card holds the picture (24% of the screen height, 120–220px, so a whole word fits on a phone without scrolling), the Dutch word, a **Listen** button, then "Say it like this" and "Meaning" side by side. A tip stays folded behind a **Show tip** button. Each item plays once automatically. The footer has **Next** (the main action) and **Previous**; the last item's button says **Finish**.
- **Settings:** a pinned header with Back and the title. Language and Colours are single rows of side-by-side options (the chosen one is filled and shows a tick), and text size is a slider with a preview and Smaller / Larger buttons.
- **Complete:** a star and "Well done!". The main action is Next lesson, or Back to lessons after the last lesson, plus Repeat this lesson.

## 7. Design for older learners

| Rule | Implementation |
|---|---|
| Readable, adjustable text | Text size is the learner's choice: a slider sets body text from 14px to 26px (default 17px), and every other size scales from it (the Dutch word is 1.9× body). Smaller / Larger buttons do the same in single steps, so no dragging is required. Tap targets stay at least 64px at every size. This replaces the original fixed 20px minimum, at your request |
| High contrast | Body text is at least 7:1 (WCAG AAA) and buttons at least 4.5:1, in both light and dark mode; tests compute the ratios |
| Big tap targets | Every button is at least 64px tall; lesson cards are at least 128px |
| One main action per screen | A single primary button pinned in the footer |
| No swipe-only gestures | Everything works by tapping; nothing needs a swipe |
| Icons always labelled | `AppButton` and `ChoiceButton` always render text next to the icon; `Icon` is hidden from screen readers |
| Screen readers | Roles (button, radio, header, progressbar, image) and labels in the chosen language |
| Familiar pictures | Saree, kolam, tiled-roof house, banana-leaf meal, filter coffee and jasmine, next to Dutch canal houses |

**Brand and theme:** the logo is three spheres: Tamil அ (pink), English A (blue) and Dutch Ë (orange). The UI uses deep teal `#0B5D5E` for primary actions, Dutch orange `#F26A1B` for highlights and progress, and warm cream `#FFF6E6` for the light background. Dark mode uses a deep teal-black background `#0D1B1E` with cream text. Illustrations stay on a light tile in both modes so they look the same.

## 8. Offline use and slow data

- **Native (v1):** all lesson text, pictures and audio are bundled in the app, so lessons work offline from the first launch.
- **Web (v1):** the bundle is small, with inline SVG and no web fonts or image requests. After the first load the browser serves it from cache, but full offline use on the web needs a service worker (follow-up 1).
- **Later levels (A2 to B2):** downloadable lesson packs, using the same JSON format zipped with its audio and fetched once over any connection. The data format already supports this because each lesson folder is self-contained.

## 9. The A1 plan (about 10 lessons)

| # | Lesson | Example content |
|---|---|---|
| 1 | Greetings ✅ | Hallo, Goedemorgen, Goedemiddag, Goedenavond, Hoe gaat het?, Goed dank je, Dank je wel, Tot ziens |
| 2 | Introducing yourself | Ik heet…, Ik kom uit India, Ik woon in…, Leuk je te ontmoeten |
| 3 | Numbers 1–10 | één … tien, with counting pictures |
| 4 | Numbers 11–100 and prices | elf, twintig, honderd, euro |
| 5 | Family | moeder, vader, zoon, dochter, kleinkind |
| 6 | Food and drink | rijst, brood, melk, koffie, thee, water |
| 7 | At the market | Hoeveel kost het?, Ik wil graag… |
| 8 | Home | huis, keuken, deur, raam, bed |
| 9 | Days and time | maandag … zondag, vandaag, morgen |
| 10 | Everyday phrases | Ja, Nee, Alsjeblieft, Sorry, Ik begrijp het niet |

## 10. Quality

- **Tests:** 101 tests in 10 suites. They cover the content validator, palette contrast, translations, storage, app state, audio fallback and components. They also run full navigation through the real router: first launch in Tamil to lesson finished to marked done, settings, the English lesson, unknown lessons and dark mode.
- **Coverage:** 100% of statements, functions and lines, and 96.8% of branches. The 90% threshold is enforced in `package.json`.
- **Content checks:** `npm run content` runs before `start` and `test`. A test also fails if `src/content/generated/content.ts` is out of date with `content/`.

## 11. Follow-ups after v1

1. **Recordings:** record a native Dutch speaker for every item into `audio/`. The app already prefers recordings. Text-to-speech depends on the device having a Dutch voice: desktop Chrome ("Google Nederlands") and Edge (Microsoft Dutch voices) usually do; many budget Android phones do not until one is installed. Recordings remove that dependency.
2. **Web offline:** add a service worker (for example with Workbox) so the web version works offline after the first visit.
3. **Review the content:** a Tamil speaker should check the pronunciation guides, and a Dutch teacher the phrasing. An illustrator could refine the pictures.
4. **Lessons 2–10** using the format above.
5. **Practice:** picture quizzes (tap the matching picture) to reinforce each lesson. Audio stays output-only.
6. **Fonts:** if some phones show Tamil poorly, bundle a subset of Noto Sans Tamil.
