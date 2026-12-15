# நுவல் (Nuval)

![Nuval](assets/brand/banner-light.png)

நுவல் (Nuval) teaches Dutch up to B2 in Tamil or English, on phone and web. I built it for my mom, a native Tamil speaker who knows a few English words, so she can share my life in the Netherlands. Made for older learners in rural Tamil Nadu: reading lessons, audio pronunciation, large clear text. Learning a language gives new eyes.

## Run it

Requires Node 20 or later.

```bash
npm install
npm start          # then press a (Android), i (iOS) or w (web)
npm run web        # web only
```

`npm start` first rebuilds lesson content from `content/` (`npm run content`).

## Test

```bash
npm test           # all tests with coverage (fails below 90%)
npm run typecheck
```

## Add or edit lessons

All lessons are plain files in [`content/`](content/): JSON for text, SVG for pictures and MP3 for recordings. Add a lesson folder, list it in the course's `course.json`, then run `npm run content`. No code changes are needed. The format is described in the [solution design](docs/solution-design.md#5-lesson-data-format).

## Design

See [docs/solution-design.md](docs/solution-design.md).
